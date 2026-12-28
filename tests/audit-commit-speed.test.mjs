// 編集のあとの監査・テスト・commit・push にかかる時間を短くした仕組みの確認（requests/2026-12-08-audit-commit-speed.json）。
// 2026-12-08 に測ると、全教材監査のテストの段は880〜1,243秒で、重いテストの組（3レーン）は最長1,289秒の見込み、
// そのうち中学の社会・理科の画面テスト4本が2,295秒を使っていた。commit・push の前の確認は、全セッションの依頼の done を
// commit のたびに流し（約8分）、控えで8秒で済む確認もほかのセッションの全教材監査を最長54分待っていた。
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { pagePool } from './parallel-pages.mjs'
import { CACHE_DIR, HEAVY_CONCURRENCY, lanes, testGroups } from '../scripts/run-tests.mjs'
import { currentRecord, lastDurationMs } from '../scripts/test-cache/store.mjs'
import { LOCK_HELD_ENV } from '../scripts/test-cache/lock.mjs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const GIANTS = [
  'tests/junior-exam-screens.test.mjs',
  'tests/junior-social-science-screens.test.mjs',
  'tests/junior-social-science-figure-zoom.test.mjs',
  'tests/junior-social-science-figure-layout.test.mjs',
]
// 同じ形で全件を1つずつ開く、次に長かった2本（158秒・67秒）も分ける。
const SPLIT = [...GIANTS, 'tests/basic-reading-top-bar.test.mjs', 'tests/junior-social-material-sets-screen.test.mjs']

test('ページの組：items を空いたページへ1つずつ渡し、作業の中の page はそのページを指す', async () => {
  const pool = pagePool()
  const seen = []
  for (const name of ['p1', 'p2', 'p3']) pool.add({ name, label() { return this.name } })
  await pool.each([1, 2, 3, 4, 5, 6, 7], async (item) => {
    const before = pool.page.label()
    await new Promise((resolve) => setTimeout(resolve, item % 3))
    // 待っている間にほかの作業が動いても、この作業の page は同じページのまま。
    assert.equal(pool.page.label(), before)
    seen.push([item, before])
  })
  assert.deepEqual(seen.map(([item]) => item).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7])
  assert.deepEqual([...new Set(seen.map(([, name]) => name))].sort(), ['p1', 'p2', 'p3'])
  // 作業の外では1枚目。
  assert.equal(pool.page.label(), 'p1')
  const prepared = []
  await pool.onEach((index) => prepared.push([index, pool.page.name]))
  assert.deepEqual(prepared.sort(), [[0, 'p1'], [1, 'p2'], [2, 'p3']])
})

test('ページの組：どれかが失敗したら、ほかのページは次を取らずに止まり、失敗を投げる', async () => {
  const pool = pagePool()
  pool.add({})
  pool.add({})
  const done = []
  await assert.rejects(pool.each([1, 2, 3, 4, 5, 6], async (item) => {
    if (item === 2) throw new Error('2で失敗')
    await new Promise((resolve) => setTimeout(resolve, 5))
    done.push(item)
  }), /2で失敗/)
  assert.ok(done.length < 5, `失敗のあとも次を取り続けた（${done.join(',')}）`)
})

test('時間を使う画面テスト6本は、全単元・全問のループを何枚かのページで分けて流す', () => {
  for (const file of SPLIT) {
    const source = read(file)
    assert.match(source, /import \{ PAGE_COUNT, pagePool \} from '\.\/parallel-pages\.mjs'/, file)
    assert.match(source, /const page = pool\.page/, file)
    assert.match(source, /for \(let index = 0; index < PAGE_COUNT; index \+= 1\) \{\n\s+const context = await browser\.newContext/, file)
    assert.match(source, /await pool\.each\(/, file)
    // 1枚だけで作るページが残っていない。
    assert.doesNotMatch(source, /^\s*page = await/m, file)
  }
})

// 2026-12-08 に同じ道具で重いテストの組だけを全部流して測ると、元の形（3レーン・1ページ）1,383秒、直した形（4レーン・3ページ）848秒。
// 全部流すときは CPU が埋まり、1本ずつ流すときほどは縮まない（入試の段のテストは1本だけなら約210秒、全部の中では約410秒）。
// 時間は機械の混み具合で揺れる（入試の段のテストは、全部流す回で410〜466秒）。恒久の確認は「直す前より短い」だけを見る。
test('全部流したときの重いテストの組は、前回の時間で見積もると、直す前の見込み1,289秒より短い（時間の控えがあるとき）', (t) => {
  const { heavy } = testGroups()
  const duration = (file) => lastDurationMs(CACHE_DIR, file)
  const known = heavy.filter((file) => duration(file) != null)
  if (known.length < heavy.length) {
    t.skip(`時間の控えがないテストがある（${heavy.length - known.length}本）`)
    return
  }
  // 4本の時間は、テストのファイルを今の形にしたあとに流して控えたものだけで見る（軽いテストの組は重いテストより先に流れる）。
  const stale = GIANTS.filter((file) => {
    const record = currentRecord(CACHE_DIR, file).find((item) => Number.isFinite(item.durationMs))
    return !record || record.passedAt < statSync(new URL(`../${file}`, import.meta.url)).mtimeMs
  })
  if (stale.length) {
    t.skip(`今の形で流した時間の控えがない（${stale.join('・')}）`)
    return
  }
  const longest = Math.max(...lanes(heavy, duration, HEAVY_CONCURRENCY).map((lane) => lane.reduce((sum, file) => sum + duration(file), 0)))
  assert.ok(longest < 1_289_000, `いちばん長いレーンの見込み ${Math.round(longest / 1000)}秒`)
})

// 控えの仕組み（preload）を、使い捨てのフォルダの小さなテストで動かす。
function sandbox() {
  const root = mkdtempSync(join(tmpdir(), 'study-app-lazy-lock-'))
  mkdirSync(join(root, 'tests'))
  writeFileSync(join(root, 'package-lock.json'), '{}')
  // 重いテストの印（playwright の語）を入れる。順番を待つのは重いテストだけ（scripts/test-cache/lock.mjs の HEAVY_TEST）。
  writeFileSync(join(root, 'tests', 'a.test.mjs'), "// playwright を使う重いテストの代わり\nimport test from 'node:test'\ntest('a', () => {})\n")
  writeFileSync(join(root, 'tests', 'light.test.mjs'), "import test from 'node:test'\ntest('light', () => {})\n")
  return root
}
function runCheck(root, timeout = 20_000, file = 'tests/a.test.mjs') {
  const env = { ...process.env }
  delete env[LOCK_HELD_ENV]
  delete env.AUDIT_TEST_OWNER
  delete env.AUDIT_TEST_TRACE_DIR
  delete env.NODE_TEST_CONTEXT
  Object.assign(env, {
    NODE_OPTIONS: `--import=${pathToFileURL(new URL('../scripts/test-cache/preload.mjs', import.meta.url).pathname).href}`,
    AUDIT_TEST_ROOT: root,
    AUDIT_TEST_CACHE_DIR: join(root, 'cache'),
    AUDIT_TEST_USE_CACHE: '1',
    AUDIT_TEST_HIT_LOG: join(root, 'hits'),
    AUDIT_TEST_MISS_LOG: join(root, 'misses'),
    STUDY_APP_TEST_LOCK_DIR: join(root, 'lock'),
  })
  return spawnSync(process.execPath, ['--test', file], { cwd: root, env, encoding: 'utf8', timeout })
}
const holdLock = (root) => {
  mkdirSync(join(root, 'lock'))
  // 生きている処理（このテスト）が順番を持っている形にする。
  writeFileSync(join(root, 'lock', 'owner.json'), JSON.stringify({ pid: process.pid, label: 'ほかのセッションの全教材監査', cwd: root, at: Date.now() }))
}

// 2026-12-28 より前は、重いテストを実際に流す確認のテストが機械全体の順番を待っていた。順番は重いテストの組の全部（1回 最長35分）を
// 持ち主が流し終えるまで渡らないので、1本の確認がほかのセッションの組を待つ。確認のテストは1本ずつなので順番を取らず、
// メモリの枠だけで流す（requests/2026-12-28-queue-wait-defects.json）。
test('commit・push の前の確認のテストは、控えで済むときも、軽いテストも、重いテストを実際に流すときも、機械全体の順番を待たない', () => {
  const root = sandbox()
  try {
    // 1回目：控えがないので流す（順番はだれも持っていないので、すぐ取れる）。
    assert.equal(runCheck(root).status, 0)
    // ほかの処理が順番を持っている間でも、控えで済むテストは待たずに終わる。
    holdLock(root)
    const started = Date.now()
    const hit = runCheck(root)
    assert.equal(hit.status, 0, hit.stderr)
    assert.ok(Date.now() - started < 15_000, `控えで済むのに ${Date.now() - started}ms かかった`)
    assert.match(readFileSync(join(root, 'hits'), 'utf8'), /tests\/a\.test\.mjs/)
    assert.doesNotMatch(`${hit.stdout}${hit.stderr}`, /順番待ち/)
    // 軽いテスト（ブラウザも開発サーバーも使わない）は、控えがなくて流すときも待たない。
    const light = runCheck(root, 15_000, 'tests/light.test.mjs')
    assert.equal(light.status, 0, light.stderr)
    assert.match(readFileSync(join(root, 'misses'), 'utf8'), /tests\/light\.test\.mjs/)
    writeFileSync(join(root, 'tests', 'a.test.mjs'), "// playwright を使う重いテストの代わり\nimport test from 'node:test'\ntest('a2', () => {})\n")
    // テストを変えると流すことになる。重いテストでも、ほかの処理が持っている順番を待たずに流れて通る。
    const miss = runCheck(root, 15_000)
    assert.equal(miss.status, 0, miss.stderr)
    assert.match(readFileSync(join(root, 'misses'), 'utf8'), /tests\/a\.test\.mjs/)
    assert.doesNotMatch(`${miss.stdout}${miss.stderr}`, /順番待ち/)
    // ほかの処理が持っている順番には触れていない。
    assert.equal(JSON.parse(readFileSync(join(root, 'lock', 'owner.json'), 'utf8')).label, 'ほかのセッションの全教材監査')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('commit・push の前の確認は、最初に機械全体の順番を取らない', () => {
  const source = read('scripts/check-requests.mjs')
  assert.doesNotMatch(source, /acquireTestLock\(/)
  assert.match(source, /failures\.push\(\.\.\.doneCheckFailures\(staged \? committedRequests\(requests, staged\) : requests\)\)/)
})

test('測った時間の記録に、どこに時間を使ったかと、直す前と後の数字がある', () => {
  const record = read('docs/audits/audit-commit-speed-2026-12-08.md')
  for (const line of [
    '| junior-exam-screens | 669 |',
    '| 3 | 1（元の形） | 1,383秒 | 6.1GB |',
    '| 4 | 3（採用） | 848秒 | 8.5GB |',
    '| commit の前の確認 | 483秒・601秒（1回のコミットごと）',
    '目標にした半分以下には届かなかった。',
  ]) assert.ok(record.includes(line), line)
})
