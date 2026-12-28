// テストが使うメモリを、機械全体で物理メモリに収める（依頼台帳 requests/2026-12-27-memory-shortage.json）。
// 2026-12-27 利用者「至急現在の作業で生じているメモリ不足問題を解決しなさい。」
// そのときの実測：物理メモリ 16GB・スワップ 5,059MB／6,144MB・圧縮メモリ 7,346MB・空き 87MB・負荷 88。テストのプロセスの
// 使用量の合計は 18GB をこえた。原因は (1) tests/ の部品経由でブラウザや開発サーバーを使うテスト17本（ブラウザを開く
// 画面テスト7本・開発サーバーだけの10本）が重いテストの判定をすり抜けて、順番の外で流れていた、(2) 同時に流れるテストの
// 使用量の合計を、どこも数えていなかった、の2つ。
//   heavy-tests-all-under-lock：ブラウザ・開発サーバー・ビルドを使うテストは、部品経由のものも全件が重いテストの組に入る。
//   parallel-fits-memory：実際に流すテストは、使う見込みのメモリの分だけ機械全体の枠を取り、足りなければ並んで待つ。
//   measured-after-fix：直した道具で流した全教材監査の実測が、枠に収まっている。
// 2026-12-28 利用者「直せるなら直しなさい」（依頼台帳 requests/2026-12-28-memory-pool-overtake.json）。枠を並んだ順に厳密に
// 渡していて、先頭の大きいテストが空くのを待つ間、空きに入る後ろのテストも待っていた（全部流す監査1回で、10秒以上の枠待ちが
// 65〜71回・合計 3,375〜3,797秒）。
//   overtake-when-fits：先に並んだテストが入らない間、空きに入る後ろのテストは待たずに流れる。
//   head-not-starved：追い越されるのは並んでから60秒まで。60秒待ったテストより後ろは、空きがあっても追い越さない。
//   big-tests-first：ふつうの重いテスト（3,000MB）と並んで枠に入らない大きいテストは、重い組の最初に1本ずつ流し、レーンの途中に挟まない。
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { bigFirst, GROUP_TIMEOUT_MS, HEAVY_CONCURRENCY, heavyMemoryMb, leftAfterBig, LIGHT_CONCURRENCY, testGroups } from '../scripts/run-tests.mjs'
import { HEAVY_TEST, isHeavyTest } from '../scripts/test-cache/lock.mjs'
import {
  capacityMb, fromMeasured, grantable, HEAVY_MB, holders, LIGHT_MB, MAX_WAIT_MS, MEASURED_FILE, MEASURED_MARGIN, measuredMb, measuredTable,
  MEMORY_HELD_ENV, memoryReport, memoryWaitingPids, MIN_SAMPLES, OVERTAKE_MS, PAGE_MB, pageCount, parseTop, RESERVED_MB, STALE_MS, TEST_MB,
  testMemoryMb, tickets, treeMb,
} from '../scripts/test-cache/memory.mjs'
import { stallWatcher } from '../scripts/test-cache/deadline.mjs'
import { TOOL_FILES } from '../scripts/checks/tool-health.mjs'
import { PAGE_COUNT } from './parallel-pages.mjs'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const MEMORY = pathToFileURL(join(ROOT, 'scripts/test-cache/memory.mjs')).href
const PRELOAD = pathToFileURL(join(ROOT, 'scripts/test-cache/preload.mjs')).href
const read = (file) => readFileSync(join(ROOT, file), 'utf8')
const testFiles = () => readdirSync(join(ROOT, 'tests')).filter((name) => name.endsWith('.test.mjs')).sort().map((name) => `tests/${name}`)

// ───────── 重いテストの判定 ─────────

// 道具とは別の書き方で、tests/ の中の読み込みをたどる（道具の判定をそのまま写さない）。
function reachesHeavyPart(file) {
  const parts = new Set()
  const walk = (path) => {
    for (const [, target] of readFileSync(path, 'utf8').matchAll(/['"](\.\/[\w.-]+\.mjs)['"]/g)) {
      const next = join(dirname(path), target)
      if (parts.has(next) || !existsSync(next)) continue
      parts.add(next)
      walk(next)
    }
  }
  walk(join(ROOT, file))
  return [...parts].filter((path) => HEAVY_TEST.test(readFileSync(path, 'utf8'))).map((path) => path.slice(ROOT.length + 1))
}

test('ブラウザ・開発サーバー・ビルドを使うテストは、tests/ の部品経由のものも全件が重いテストの組に入る', () => {
  const { light, heavy } = testGroups()
  const files = testFiles()
  assert.deepEqual([...light, ...heavy].sort(), files)
  // 本体に印のあるテストと、印のある部品を読み込むテストが、1本も軽い組に残っていない。
  const direct = files.filter((file) => HEAVY_TEST.test(read(file)))
  const viaPart = files.filter((file) => !direct.includes(file) && reachesHeavyPart(file).length)
  assert.deepEqual(light.filter((file) => direct.includes(file) || viaPart.includes(file)), [], '重いテストが軽い組（順番を待たない）にいる')
  assert.deepEqual(heavy, [...direct, ...viaPart].sort())
  // 2026-12-27 にすり抜けていた17本：tests/subject-screen-harness.mjs（ブラウザと開発サーバーを起こす）を読み込む画面テスト7本と、
  // tests/gendai-ssr.mjs（開発サーバーを起こす）を読み込む現代文のテスト10本。
  const leaked = {
    'tests/subject-screen-harness.mjs': [
      'english-text-size-screen', 'social-term-furigana-screen', 'subject-diagnostic-screen', 'subject-point-blackout-screen',
      'subject-stage-labels', 'subject-term-write', 'subject-written-kind',
    ],
    'tests/gendai-ssr.mjs': [
      'gendai-entry-cards', 'gendai-key-points', 'gendai-logic-figures', 'gendai-plain-text', 'gendai-question-guide',
      'gendai-rules-figures', 'gendai-steps', 'gendai-structure-diagrams', 'gendai-structure-readings', 'gendai-word-taps',
    ],
  }
  for (const [part, names] of Object.entries(leaked)) {
    for (const name of names) {
      const file = `tests/${name}.test.mjs`
      assert.ok(!HEAVY_TEST.test(read(file)), `${file} は本体に印の語がない（部品経由）`)
      assert.ok(reachesHeavyPart(file).includes(part), `${file} が ${part} を読み込んでいない`)
      assert.ok(heavy.includes(file), `${file} が重いテストの組にいない`)
    }
  }
  assert.ok(viaPart.length >= 17, `部品経由の重いテスト ${viaPart.length}本`)
  // 道具の説明や判定の式として印の語を持つだけの scripts/ の道具は、たどらない（道具のテストまで重い組に入れない）。
  assert.ok(light.includes('tests/test-lock-queue.test.mjs'))
})

test('重いテストの判定は1つで、全教材監査の組分け・確認のテストの枠の見込み・origin での流し直しが同じものを使う', () => {
  for (const file of ['scripts/run-tests.mjs', 'scripts/test-cache/preload.mjs', 'scripts/checks/tool-health.mjs']) {
    const source = read(file)
    assert.match(source, /isHeavyTest\(/, file)
    assert.doesNotMatch(source, /HEAVY_TEST\.test\(/, `${file} がテストの本体の文字だけで判定している`)
  }
  // 確認のテスト（commit・push の前）は、部品経由の重いテストでも、重いテストの見込みでメモリの枠を取る。
  // 機械全体の順番は取らない（2026-12-28。1本ずつなので、ほかのセッションの重いテストの組を待たせない・待たない）。
  assert.match(read('scripts/test-cache/preload.mjs'), /const heavy = isHeavyTest\(process\.argv\[1\], source\)\n[\s\S]{0,400}acquireMemory\(owner, testMemoryMb\(owner, source, heavy\)\)/)
  assert.doesNotMatch(read('scripts/test-cache/preload.mjs'), /acquireTestLock/)
})

// このテスト自身は軽いテスト（依頼台帳の check として commit・push の前にも流れるので、機械全体の順番を待たせない）。
// 重いテストの印の語は、つなげて作る（そのまま書くと、このファイルが重いテストに判定される）。
const BROWSER_PACKAGE = ['play', 'wright'].join('')
const SERVER_CALL = ['createServer', '({'].join('')

test('部品をたどる判定：ない部品・輪になった読み込み・tests/ の外の道具で止まらない', () => {
  assert.equal(isHeavyTest(fileURLToPath(import.meta.url)), false, 'このテスト自身が重いテストに判定されている')
  const root = mkdtempSync(join(tmpdir(), 'study-app-heavy-'))
  try {
    mkdirSync(join(root, 'tests'))
    mkdirSync(join(root, 'scripts'))
    const put = (file, text) => writeFileSync(join(root, file), text)
    put('tests/part-a.mjs', "import './part-b.mjs'\nexport const a = 1\n")
    put('tests/part-b.mjs', `import './part-a.mjs'\nimport { chromium } from '${BROWSER_PACKAGE}'\nexport const b = chromium\n`)
    put('tests/plain.mjs', "export const plain = 1\n")
    put('scripts/tool.mjs', `// ${BROWSER_PACKAGE} の語を説明に持つだけの道具\nexport const tool = 1\n`)
    put('tests/via-part.test.mjs', "import { a } from './part-a.mjs'\n")
    put('tests/dynamic.test.mjs', "const { b } = await import('./part-b.mjs')\n")
    put('tests/light.test.mjs', "import { plain } from './plain.mjs'\nimport { tool } from '../scripts/tool.mjs'\nimport { gone } from './gone.mjs'\n")
    put('tests/direct.test.mjs', `import { createServer } from 'vite'\nawait ${SERVER_CALL} root: '.' })\n`)
    assert.deepEqual(testGroups(root), {
      light: ['tests/light.test.mjs'],
      heavy: ['tests/direct.test.mjs', 'tests/dynamic.test.mjs', 'tests/via-part.test.mjs'],
    })
    // 中身を渡しても、渡さなくても同じ。
    assert.equal(isHeavyTest(join(root, 'tests/via-part.test.mjs'), "import { a } from './part-a.mjs'\n"), true)
    assert.equal(isHeavyTest(join(root, 'tests/light.test.mjs')), false)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

// ───────── テストごとの見込みと、枠の大きさ ─────────

test('テストごとのメモリの見込み：実測の表にあればその値に余裕を足し、なければ軽い・重い・ページを並べるテストで決める', () => {
  const { light, heavy } = testGroups()
  const files = [...light, ...heavy]
  const measured = measuredMb()
  const mb = (file) => testMemoryMb(file, read(file), heavy.includes(file))
  const paged = heavy.filter((file) => /from '\.\/parallel-pages\.mjs'/.test(read(file)))
  // 並べるページの数は部品と同じ。
  assert.equal(pageCount(), PAGE_COUNT)
  assert.ok(paged.length >= 6, `ページを並べるテスト ${paged.length}本`)
  for (const file of files) {
    if (TEST_MB[file]) assert.equal(mb(file), TEST_MB[file], file)
    // 表にあるテストは、実測の最大より大きく（余裕1割）、軽いテスト1本分より小さくはしない。
    else if (file in measured) assert.ok(mb(file) === fromMeasured(measured[file]) && mb(file) >= measured[file] && mb(file) >= LIGHT_MB, file)
    else if (light.includes(file)) assert.equal(mb(file), LIGHT_MB, file)
    else assert.equal(mb(file), HEAVY_MB + (paged.includes(file) ? (PAGE_COUNT - 1) * PAGE_MB : 0), file)
  }
  assert.equal(fromMeasured(2989), 3300)
  assert.equal(fromMeasured(17), LIGHT_MB)
  assert.ok(MEASURED_MARGIN >= 1.1 && MIN_SAMPLES >= 3)
  // 実測の表と名指しのテストは、今もあるテストだけ（消えた・名前の変わったテストを残さない）。名指しは重いテスト。
  assert.equal(MEASURED_FILE, join(ROOT, 'scripts/test-cache/memory-measured.json'))
  assert.deepEqual(Object.keys(measured).filter((file) => !files.includes(file)), [], '実測の表に、今はないテストがある')
  assert.deepEqual(Object.keys(measured), Object.keys(measured).sort(), '実測の表は名前の順')
  for (const [file, value] of Object.entries(measured)) assert.ok(Number.isFinite(value) && value > 0, file)
  assert.ok(Object.keys(measured).length >= 50, `実測の表 ${Object.keys(measured).length}本`)
  for (const file of Object.keys(TEST_MB)) assert.ok(heavy.includes(file), `${file} がない・重いテストでない`)

  const GB = 1024 ** 3
  // 16GB：表にない重いテストは3本まで並び、4本目は待つ（2026-12-27 の実測でも、重い3本の合計は最大 8,776MB）。
  const capacity = capacityMb(16 * GB)
  assert.equal(capacity, 16 * 1024 - RESERVED_MB)
  assert.ok(3 * HEAVY_MB <= capacity && 4 * HEAVY_MB > capacity, `枠 ${capacity}MB`)
  // いちばん重いテストも、枠が空くのを待てば入る（だれも持っていないときの特例に頼らない）。重い4レーンの最初の山は入らない。
  const largest = heavy.map(mb).sort((a, b) => b - a)
  assert.ok(largest[0] <= capacity, `いちばん重いテスト ${largest[0]}MB が枠より大きい`)
  assert.ok(largest.slice(0, HEAVY_CONCURRENCY).reduce((sum, value) => sum + value, 0) > capacity)
  // 軽いテストだけなら、3セッション分（公開の道具が同時に動く数）の半分以上が同時に流れる。
  assert.ok(Math.floor(capacity / LIGHT_MB) >= (LIGHT_CONCURRENCY * 3) / 2)
  // どの機械でも、枠＋テストの外の分が物理メモリをこえない（重いテスト1本分より小さい機械は、1本ずつ流す）。
  for (const gb of [8, 16, 24, 32, 64]) {
    const size = capacityMb(gb * GB)
    assert.ok(size + RESERVED_MB <= gb * 1024 || size === HEAVY_MB, `${gb}GB の機械の枠 ${size}MB`)
    assert.ok(size >= HEAVY_MB)
  }
  assert.equal(capacityMb(8 * GB), HEAVY_MB)
  // 枠を待つのは長くて20分（固まり続けない）。消えた持ち主の札は、テストのファイルの上限（30分）より長く残してから取り上げる。
  assert.ok(MAX_WAIT_MS <= 20 * 60 * 1000 && STALE_MS > 30 * 60 * 1000)
})

test('実測の道具：top の出力からテストごとの使用量（子・孫のブラウザを合わせる）を出し、記録から実測の表を作る', () => {
  const top = [
    'Processes: 519 total, 15 running, 504 sleeping, 3436 threads ',
    'PhysMem: 15G used (2430M wired, 7346M compressor), 87M unused.',
    '',
    'PID    PPID  MEM  ',
    '100    1     934M ',
    '101    100   60M+ ',
    '102    101   1604M-',
    '103    101   512K ',
    '200    1     1G   ',
    '201    200   0B   ',
  ].join('\n')
  const rows = parseTop(top)
  assert.deepEqual(rows.map((row) => row.pid), [100, 101, 102, 103, 200, 201])
  // テストの node（100）＋ブラウザの本体（101）＋ページ（102）＋小さい子（103）。
  assert.deepEqual(treeMb(rows, 100), { mb: 2599, count: 4 })
  assert.deepEqual(treeMb(rows, 200), { mb: 1024, count: 2 })
  assert.equal(treeMb(rows, 999), null)

  const tsv = [
    'time\tlabel\testimate\tactual\tprocs',
    '23:21:48\ttests/a.test.mjs\t3000\t2100\t5',
    '23:21:56\ttests/a.test.mjs\t3000\t3351\t5',
    '23:22:04\ttests/a.test.mjs\t3000\t2800\t5',
    '23:21:48\ttests/short.test.mjs\t3000\t160\t1',
    '23:21:56\ttests/short.test.mjs\t3000\t170\t1',
    '23:21:48\ttests/lighter.test.mjs\t700\t300\t1',
    '23:21:56\ttests/lighter.test.mjs\t700\t320\t1',
    '23:22:04\ttests/lighter.test.mjs\t700\t310\t1',
    '23:21:48\ttests/gone.test.mjs\t700\t900\t1',
    '23:21:56\ttests/gone.test.mjs\t700\t900\t1',
    '23:22:04\ttests/gone.test.mjs\t700\t900\t1',
    '23:21:48\ttests/once-over.test.mjs\t700\t1236\t1',
    '',
  ].join('\n')
  const previous = { 'tests/lighter.test.mjs': 500, 'tests/kept.test.mjs': 1200, 'tests/removed.test.mjs': 800 }
  const exists = (file) => !['tests/gone.test.mjs', 'tests/removed.test.mjs'].includes(file)
  // 3回以上測れたテストと、1回でも見込みをこえたテスト（once-over）を入れる・前の値より小さくはしない・今回測れなかったテストは
  // 前の値を残す・消えたテストは外す・名前の順。2回しか測れず見込みの中だったテスト（short）は入れない。
  const table = measuredTable(tsv, previous, { exists })
  assert.deepEqual(table, { 'tests/a.test.mjs': 3351, 'tests/kept.test.mjs': 1200, 'tests/lighter.test.mjs': 500, 'tests/once-over.test.mjs': 1236 })
  assert.deepEqual(Object.keys(table), ['tests/a.test.mjs', 'tests/kept.test.mjs', 'tests/lighter.test.mjs', 'tests/once-over.test.mjs'])
  // 道具の使い方（測る・表を作る）が、道具の先頭に書いてある。
  const source = read('scripts/test-cache/memory.mjs')
  assert.match(source, /memory\.mjs --sample <記録\.tsv>/)
  assert.match(source, /memory\.mjs --table <記録\.tsv>/)
  // 測る道具の子（top）にも時間切れがある。
  assert.match(source, /spawnSync\('top', \[[^\]]+\], \{ encoding: 'utf8', timeout: 30_000/)
})

// ───────── 枠の動き（本物のプロセスを並べる） ─────────

// 枠を取って、持っている間の時刻を記録に書き、少し持ってから手放す子。
const WORKER = `
import { appendFileSync } from 'node:fs'
import { acquireMemory } from ${JSON.stringify(MEMORY)}
const [name, mb, holdMs, log] = process.argv.slice(2)
const lines = []
const release = acquireMemory(name, Number(mb), { log: (line) => lines.push(line) })
appendFileSync(log, JSON.stringify({ name, event: 'start', at: Date.now(), said: lines }) + '\\n')
await new Promise((done) => setTimeout(done, Number(holdMs)))
appendFileSync(log, JSON.stringify({ name, event: 'end', at: Date.now() }) + '\\n')
release()
`

function sandbox(capacity) {
  const root = mkdtempSync(join(tmpdir(), 'study-app-memory-'))
  writeFileSync(join(root, 'worker.mjs'), WORKER)
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(NODE_OPTIONS|NODE_TEST_|AUDIT_TEST_|STUDY_APP_TEST_)/.test(key)))
  Object.assign(env, {
    STUDY_APP_TEST_MEMORY_DIR: join(root, 'memory'),
    STUDY_APP_TEST_MEMORY_MB: String(capacity),
    STUDY_APP_TEST_MEMORY_POLL_MS: '30',
  })
  return { root, env, dir: join(root, 'memory'), log: join(root, 'log.jsonl') }
}
const events = (box) => (existsSync(box.log) ? readFileSync(box.log, 'utf8').trim().split('\n').filter(Boolean).map((line) => JSON.parse(line)) : [])
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
async function until(condition, label, ms = 15_000) {
  const startedAt = Date.now()
  while (!condition()) {
    assert.ok(Date.now() - startedAt < ms, `${label} を ${ms}ミリ秒待っても起きない`)
    await sleep(20)
  }
}
/** 子を流す。時間切れで止める（固まった子を残さない）。 */
function start(box, name, mb, holdMs, env = {}) {
  const child = spawn(process.execPath, [join(box.root, 'worker.mjs'), name, String(mb), String(holdMs), box.log], { env: { ...box.env, ...env }, stdio: 'ignore' })
  const timer = setTimeout(() => child.kill('SIGKILL'), 60_000)
  const done = new Promise((finish) => child.on('exit', (code, signal) => {
    clearTimeout(timer)
    finish({ code, signal })
  }))
  return { child, done }
}
/** 記録から、同時に持っていた見込みの合計の最大を出す。 */
function peak(list, weights) {
  let used = 0
  let max = 0
  for (const item of [...list].sort((a, b) => a.at - b.at || (a.event === 'end' ? -1 : 1))) {
    used += (item.event === 'start' ? 1 : -1) * weights[item.name]
    max = Math.max(max, used)
  }
  return max
}

test('枠：同時に持つ見込みの合計は枠をこえず、足りなければ並んで待ち、全部が流れる', async () => {
  const box = sandbox(1000)
  try {
    const weights = { a: 400, b: 400, c: 400, d: 400, e: 400, f: 400 }
    const runs = Object.keys(weights).map((name) => start(box, name, 400, 300))
    for (const run of runs) assert.deepEqual(await run.done, { code: 0, signal: null })
    const list = events(box)
    assert.equal(list.filter((item) => item.event === 'end').length, 6)
    // 400MB が6本・枠 1,000MB：同時に流れるのは2本まで。
    assert.equal(peak(list, weights), 800)
    // 終わったら、札は残らない。
    assert.deepEqual(holders(box.dir), [])
    assert.deepEqual(tickets(box.dir), [])
  } finally {
    rmSync(box.root, { recursive: true, force: true })
  }
})

test('枠の渡し方：入らないテストは60秒まで追い越され、60秒待ったテストより後ろは空きがあっても待つ', () => {
  const now = 1_000_000_000
  const capacity = 9084
  // [見込み MB, 並んでからの秒] の並び（並んだ順）。
  const line = (...items) => items.map(([mb, waited]) => ({ mb, at: now - waited * 1000 }))
  const take = (list, used, limit) => grantable(list, used, used ? 1 : 0, capacity, now, limit)
  assert.equal(OVERTAKE_MS, 60_000)
  // 先頭の大きいテスト（7,700MB）は入らない。後ろの2本は空き（6,084MB）に入るので、待たずに流れる。
  assert.deepEqual(take(line([7700, 10], [2000, 5], [3000, 1]), 3000), [1, 2])
  // 追い越せても、空きに入らない分は流れない（3本目の 3,000MB を足すと 12,000MB）。
  assert.deepEqual(take(line([7700, 10], [3000, 5], [3000, 3], [3000, 1]), 3000), [1, 2])
  // 先頭が入るなら、後ろはその分を残して数える（入る先頭を、後ろが先に取って入らなくしない）。
  assert.deepEqual(take(line([4000, 1], [3000, 1]), 3000), [0])
  // 60秒待っても入らないテストがいたら、その後ろは空きがあっても追い越さない。59秒までは追い越す。
  assert.deepEqual(take(line([7700, 60], [700, 1]), 3000), [])
  assert.deepEqual(take(line([7700, 59], [700, 1]), 3000), [1])
  // 止めるのは「60秒待って、いま入らない」テスト。その前の入るテストには渡し、60秒待ったテストも入るなら流れて後ろが続く。
  assert.deepEqual(take(line([2000, 90], [7700, 70], [700, 1]), 3000), [0])
  assert.deepEqual(take(line([2000, 90], [700, 1]), 3000), [0, 1])
  // 枠が空いたら、60秒待った大きいテストが流れる（後ろは、残りに入らなければ待つ）。
  assert.deepEqual(take(line([7700, 300], [700, 1]), 1300), [0])
  // だれも持っていなければ、枠より大きいテストも流す（その後ろは入らないので待つ）。
  assert.deepEqual(take(line([12000, 1], [700, 1]), 0), [0])
  // 上限は変えられる（道具は STUDY_APP_TEST_MEMORY_OVERTAKE_MS で渡す）。
  assert.deepEqual(take(line([7700, 10], [700, 1]), 3000, 5000), [])
  // どんな並びでも：渡す見込みの合計は枠をこえない・入るテストは並んだ順に取りこぼさない・60秒待って入らないテストの後ろには渡さない。
  let seed = 20261228
  const random = (max) => ((seed = (seed * 1103515245 + 12345) % 2147483648) % max)
  const sizes = [700, 900, 2000, 2400, 3000, 3500, 5400, 6100, 7000, 7700]
  for (let round = 0; round < 2000; round += 1) {
    const used = [0, 700, 3000, 5400, 7700, 9000][random(6)]
    const list = line(...Array.from({ length: 1 + random(7) }, () => [sizes[random(sizes.length)], random(120)])).sort((a, b) => a.at - b.at)
    const granted = take(list, used)
    let sum = used
    let stopped = false
    for (const [index, ticket] of list.entries()) {
      const fits = sum + ticket.mb <= capacity || (used === 0 && sum === 0)
      assert.equal(granted.includes(index), fits && !stopped, `回 ${round}・${index}番目（使っている ${used}MB・${JSON.stringify(list.map((item) => [item.mb, (now - item.at) / 1000]))}）`)
      if (fits && !stopped) sum += ticket.mb
      else if (now - ticket.at >= OVERTAKE_MS) stopped = true
    }
    assert.ok(sum <= capacity || (used === 0 && granted.length === 1), `回 ${round}：渡した合計 ${sum}MB`)
  }
})

test('枠：先に並んだ重いテストが入らない間、空きに入る軽いテストは待たずに流れる（合計は枠をこえない）', async () => {
  const box = sandbox(1000)
  try {
    const first = start(box, 'first', 700, 3000)
    await until(() => events(box).some((item) => item.name === 'first'), 'first が枠を取る')
    // 重いテスト（600MB）は入らないので並ぶ。そのあとの軽いテスト（200MB）は空きに入るので、重いテストを待たずに流れる。
    const big = start(box, 'big', 600, 100)
    await until(() => tickets(box.dir).some((ticket) => ticket.label === 'big'), 'big が並ぶ')
    const small = start(box, 'small', 200, 100)
    for (const run of [first, big, small]) assert.deepEqual(await run.done, { code: 0, signal: null })
    const list = events(box)
    const at = (name, event) => list.find((item) => item.name === name && item.event === event).at
    assert.deepEqual(list.filter((item) => item.event === 'start').map((item) => item.name), ['first', 'small', 'big'])
    assert.ok(at('small', 'end') < at('first', 'end'), 'small は、first が持っている間に流れ終わる')
    assert.ok(at('big', 'start') >= at('first', 'end'), 'big は、first が手放してから流れる')
    // 追い越したことを記録に残す（監査の記録から数えられる）。
    assert.match(list.find((item) => item.name === 'small').said.join('\n'), /⏩ メモリの枠：入らない 1件（先頭は big・600MB）より先に流す（small・200MB）/)
    assert.equal(peak(list, { first: 700, big: 600, small: 200 }), 900)
    assert.deepEqual(holders(box.dir), [])
    assert.deepEqual(tickets(box.dir), [])
  } finally {
    rmSync(box.root, { recursive: true, force: true })
  }
})

test('枠：決めた時間を待った重いテストは、もう追い越されない（軽いテストに追い越され続けて流れないことがない）', async () => {
  const box = sandbox(1000)
  // 追い越しの上限を 1.5秒にして確かめる（道具の上限は60秒）。
  const limit = { STUDY_APP_TEST_MEMORY_OVERTAKE_MS: '1500' }
  try {
    const first = start(box, 'first', 700, 7000, limit)
    await until(() => events(box).some((item) => item.name === 'first'), 'first が枠を取る')
    const big = start(box, 'big', 600, 300, limit)
    await until(() => tickets(box.dir).some((ticket) => ticket.label === 'big'), 'big が並ぶ')
    // 上限の前に来た軽いテストは、追い越して流れる。
    const early = start(box, 'early', 200, 100, limit)
    assert.deepEqual(await early.done, { code: 0, signal: null })
    const bigAt = tickets(box.dir).find((ticket) => ticket.label === 'big').at
    await until(() => Date.now() - bigAt >= 1700, 'big が上限より長く待つ')
    // 上限のあとに来た軽いテストは、空き（300MB）に入る大きさでも追い越さない。
    const late = start(box, 'late', 200, 100, limit)
    await until(() => tickets(box.dir).some((ticket) => ticket.label === 'late'), 'late が並ぶ')
    await sleep(500)
    assert.deepEqual(tickets(box.dir).map((ticket) => ticket.label), ['big', 'late'], 'late が、上限より長く待った big を追い越した')
    assert.equal(holders(box.dir).reduce((sum, holder) => sum + holder.mb, 0), 700)
    // 並んでいる処理の pid が、固まりの見張りに渡る（並んでいるだけのテストを止めない）。
    assert.deepEqual([...memoryWaitingPids(box.dir)].sort(), [big.child.pid, late.child.pid].sort())
    // 見張り用の表示で、もう追い越されないテストが分かる（道具の上限の60秒がたった時刻で見る）。
    assert.match(memoryReport(box.dir, Date.now() + OVERTAKE_MS).join('\n'), /並んでいる（1番目）：pid \d+・600MB・big・.*・もう追い越されない/)
    assert.doesNotMatch(memoryReport(box.dir, bigAt + 1000).join('\n'), /もう追い越されない/)
    for (const run of [first, big, late]) assert.deepEqual(await run.done, { code: 0, signal: null })
    const list = events(box)
    const at = (name, event) => list.find((item) => item.name === name && item.event === event).at
    assert.ok(at('early', 'end') < at('first', 'end'), 'early は、first が持っている間に流れ終わる')
    assert.ok(at('big', 'start') >= at('first', 'end'), 'big は、first が手放してから流れる')
    assert.ok(at('late', 'start') >= at('first', 'end'), 'late は、first が持っている間は流れない')
    assert.ok(peak(list, { first: 700, big: 600, early: 200, late: 200 }) <= 1000)
  } finally {
    rmSync(box.root, { recursive: true, force: true })
  }
})

test('枠：消えた持ち主の札は取り上げ、だれも持っていなければ枠より大きいテストも流し、持っている処理の子は待たない', async () => {
  const box = sandbox(1000)
  try {
    // 止められた（kill）持ち主は手放せない。札だけが残る。
    const killed = start(box, 'killed', 900, 60_000)
    await until(() => holders(box.dir).length === 1, 'killed が枠を取る')
    killed.child.kill('SIGKILL')
    await killed.done
    assert.equal(readdirSync(join(box.dir, 'holders')).length, 1, '止められた持ち主の札が残っている')
    // 次に来たテストが、消えた持ち主の札を取り除いて流れる。枠（1,000MB）より大きくても、だれも持っていなければ流す。
    const huge = start(box, 'huge', 5000, 600)
    await until(() => events(box).some((item) => item.name === 'huge'), 'huge が流れる')
    assert.deepEqual(holders(box.dir).map((holder) => [holder.label, holder.mb]), [['huge', 5000]])
    // 枠を持っている処理の子（テストが子として流す node）は、親の枠の中で動く。枠がいっぱいでも待たない。
    const nested = start(box, 'nested', 400, 10, { [MEMORY_HELD_ENV]: '1' })
    assert.deepEqual(await nested.done, { code: 0, signal: null })
    assert.ok(events(box).some((item) => item.name === 'nested' && item.event === 'end'))
    assert.ok(!events(box).some((item) => item.name === 'huge' && item.event === 'end'), 'nested は huge が持っている間に終わる')
    assert.deepEqual(await huge.done, { code: 0, signal: null })
    // 今の枠を読める形で出す（見張り用）。
    assert.match(memoryReport(box.dir)[0], /^メモリの枠：使っている 0MB／/)
  } finally {
    rmSync(box.root, { recursive: true, force: true })
  }
})

test('枠：持っている処理の子・孫は、目印の環境変数がなくても、枠が混んでいて待たない（道具のテストの中の小さな監査）', async () => {
  const box = sandbox(1000)
  try {
    // 枠を 900MB 取り、目印の環境変数を消して子を起こす親（道具のテストが、使い捨てのフォルダで監査を流すときと同じ形）。
    // 子は孫を起こし、孫が 400MB を取りに行く（空きは 100MB）。
    writeFileSync(join(box.root, 'parent.mjs'), `
import { spawn } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { acquireMemory } from ${JSON.stringify(MEMORY)}
const [worker, log] = process.argv.slice(2)
const release = acquireMemory('parent', 900, { log: () => {} })
appendFileSync(log, JSON.stringify({ name: 'parent', event: 'start', at: Date.now() }) + '\\n')
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => key !== ${JSON.stringify(MEMORY_HELD_ENV)}))
const child = spawn(process.execPath, ['-e', 'require("node:child_process").spawnSync(process.execPath, process.argv.slice(1), { stdio: "inherit", timeout: 30000 })', worker, 'grandchild', '400', '10', log], { env, stdio: 'ignore' })
child.on('exit', () => {
  appendFileSync(log, JSON.stringify({ name: 'parent', event: 'end', at: Date.now() }) + '\\n')
  release()
})
`)
    const child = spawn(process.execPath, [join(box.root, 'parent.mjs'), join(box.root, 'worker.mjs'), box.log], { env: box.env, stdio: 'ignore' })
    const timer = setTimeout(() => child.kill('SIGKILL'), 60_000)
    const code = await new Promise((finish) => child.on('exit', finish))
    clearTimeout(timer)
    assert.equal(code, 0)
    const list = events(box)
    const at = (name, event) => list.find((item) => item.name === name && item.event === event)?.at
    assert.ok(at('grandchild', 'end'), '孫が流れていない')
    // 孫は、親が持っている間に流れ終わる（待っていたら、親が手放すまで流れない）。待ちの行も出さない。
    assert.ok(at('grandchild', 'end') <= at('parent', 'end'))
    assert.deepEqual(list.find((item) => item.name === 'grandchild').said, [])
    assert.deepEqual(holders(box.dir), [])
    assert.deepEqual(tickets(box.dir), [])
    // 親でも祖先でもない処理は、枠が混んでいれば待つ（上の「先に並んだ重いテストが入らない間…」のテストの big）。
    // 道具のテストが流す小さな監査は、順番のフォルダだけを分けて、枠は機械全体のものを使う。その形でも待たないことを、ここで守る。
    assert.match(read('tests/audit-hang-guard.test.mjs'), /STUDY_APP_\)\/\.test\(key\)/)
    assert.doesNotMatch(read('tests/audit-hang-guard.test.mjs'), /STUDY_APP_TEST_MEMORY_DIR/)
  } finally {
    rmSync(box.root, { recursive: true, force: true })
  }
})

test('枠：決めた時間を待っても空かなければ、待つのをやめて流す（枠の数えまちがいで監査が止まり続けない）', async () => {
  const box = sandbox(1000)
  try {
    const holder = start(box, 'holder', 1000, 3000)
    await until(() => holders(box.dir).length === 1, 'holder が枠を取る')
    const waiter = start(box, 'waiter', 800, 10, { STUDY_APP_TEST_MEMORY_MAX_WAIT_MS: '400' })
    assert.deepEqual(await waiter.done, { code: 0, signal: null })
    const list = events(box)
    const began = list.find((item) => item.name === 'waiter' && item.event === 'start')
    assert.ok(began.at - list.find((item) => item.name === 'holder').at >= 300, '決めた時間は待つ')
    assert.ok(!list.some((item) => item.name === 'holder' && item.event === 'end'), 'holder が持っている間に流れ始める')
    assert.match(began.said.join('\n'), /⚠ メモリの枠が .* 待っても空かないので、待つのをやめて流す（waiter・800MB）/)
    assert.deepEqual(await holder.done, { code: 0, signal: null })
  } finally {
    rmSync(box.root, { recursive: true, force: true })
  }
})

// ───────── テストの道具とのつなぎ ─────────

test('実際に流すテストは枠を取ってから流れ、控えで済むテストは枠を待たない', async () => {
  const box = sandbox(1000)
  let other
  try {
    mkdirSync(join(box.root, 'tests'))
    writeFileSync(join(box.root, 'package-lock.json'), '{}')
    writeFileSync(join(box.root, 'tests', 'light.test.mjs'), "import test from 'node:test'\ntest('light', () => {})\n")
    const env = {
      ...box.env,
      NODE_OPTIONS: `--import=${PRELOAD}`,
      AUDIT_TEST_ROOT: box.root,
      AUDIT_TEST_CACHE_DIR: join(box.root, 'cache'),
      AUDIT_TEST_USE_CACHE: '1',
      AUDIT_TEST_HIT_LOG: join(box.root, 'hits'),
      AUDIT_TEST_MISS_LOG: join(box.root, 'misses'),
      STUDY_APP_TEST_LOCK_DIR: join(box.root, 'lock'),
    }
    const run = () => {
      const child = spawn(process.execPath, ['--test', 'tests/light.test.mjs'], { cwd: box.root, env, stdio: 'ignore' })
      const timer = setTimeout(() => child.kill('SIGKILL'), 60_000)
      return new Promise((finish) => child.on('exit', (code) => {
        clearTimeout(timer)
        finish(code)
      }))
    }
    // ほかのセッションのテスト（生きている別の処理）が、枠を全部持っている形にする。このテスト自身の pid は使わない
    // （流すテストはこのテストの子なので、親が枠を持っていると「持っている処理の子」として待たない）。
    other = spawn('sleep', ['120'], { stdio: 'ignore' })
    mkdirSync(join(box.dir, 'holders'), { recursive: true })
    const held = join(box.dir, 'holders', 'other.json')
    writeFileSync(held, JSON.stringify({ pid: other.pid, mb: 1000, label: 'ほかのセッションの重いテスト', cwd: box.root, at: Date.now() }))
    // 控えがないので流す → 枠が空くまで並んで待つ。
    const first = run()
    await until(() => tickets(box.dir).length === 1, 'テストが枠を待って並ぶ')
    const [ticket] = tickets(box.dir)
    assert.equal(ticket.label, 'tests/light.test.mjs')
    assert.equal(ticket.mb, LIGHT_MB)
    await sleep(300)
    assert.equal(tickets(box.dir).length, 1, '枠が空くまで流れない')
    rmSync(held)
    assert.equal(await first, 0)
    assert.deepEqual(holders(box.dir), [])
    // 2回目は控えで済む。枠がいっぱいでも待たずに終わる。
    writeFileSync(held, JSON.stringify({ pid: other.pid, mb: 1000, label: 'ほかのセッションの重いテスト', cwd: box.root, at: Date.now() }))
    assert.equal(await run(), 0)
    assert.equal(readFileSync(join(box.root, 'hits'), 'utf8').trim(), 'tests/light.test.mjs')
    assert.deepEqual(tickets(box.dir), [])
  } finally {
    other?.kill('SIGKILL')
    rmSync(box.root, { recursive: true, force: true })
  }
})

test('枠を待って並んでいるテストは、固まりの見張りが止めない', () => {
  // 見張りは、順番（lock.mjs）と枠（memory.mjs）の両方の列を見る。
  assert.match(read('scripts/test-cache/deadline.mjs'), /const waitingPids = \(\) => new Set\(\[\.\.\.lockWaitingPids\(\), \.\.\.memoryWaitingPids\(\)\]\)/)
  const table = [
    { pid: 10, ppid: 1, cpu: 0, command: 'node --test' },
    { pid: 11, ppid: 10, cpu: 5, command: 'node tests/waiting.test.mjs' },
    { pid: 12, ppid: 10, cpu: 5, command: 'node tests/stuck.test.mjs' },
  ]
  const watch = stallWatcher({ pick: (row) => row.command.match(/(tests\/\S+)$/)?.[1] ?? null, idleMs: 1000, maxMs: 60_000, waiting: () => new Set([11]) })
  assert.deepEqual(watch(table, 10, 0), [])
  // CPU が動かないまま時間がたつ：並んでいる 11 は止めず、並んでいない 12 だけを止める。
  assert.deepEqual(watch(table, 10, 5000).map((found) => found.name), ['tests/stuck.test.mjs'])
})

// ───────── 大きいテストを先に流す ─────────

test('ふつうの重いテストと並んで枠に入らない大きいテストは組の最初に1本ずつ流し、残りをレーンに分ける（どの重いテストも、どちらか1つに入る）', () => {
  // 枠 9,084MB：表にない重いテスト（3,000MB）と並んで入らないのは、6,084MB より大きいテスト。
  const mb = { 'tests/a.test.mjs': 7700, 'tests/b.test.mjs': 6085, 'tests/c.test.mjs': 6084, 'tests/d.test.mjs': 4700, 'tests/e.test.mjs': 700 }
  const all = Object.keys(mb)
  assert.equal(HEAVY_MB, 3000)
  assert.deepEqual(bigFirst(all, (file) => mb[file], 9084), { big: all.slice(0, 2), rest: all.slice(2) })
  // 枠の半分（4,542MB）を少しこえるだけのテストは、ほかの重いテストと並んで流れるので、レーンに入れる（上の 4,700MB）。
  // 枠の大きい機械では、先に流す分は空になり、全部がレーンに入る。
  assert.deepEqual(bigFirst(all, (file) => mb[file], 25000), { big: [], rest: all })
  // 今の重いテスト全部を、16GB の機械の枠で分ける。
  const { heavy } = testGroups()
  const capacity = capacityMb(16 * 1024 * 1024 * 1024)
  const { big, rest } = bigFirst(heavy, (file) => heavyMemoryMb(file), capacity)
  assert.deepEqual([...big, ...rest].sort(), heavy, '重いテストは、先に流す分かレーンのどちらか1つに入る')
  // 分けるときの見込みは、テストが枠を取るときの見込みと同じ。
  for (const file of heavy) assert.equal(heavyMemoryMb(file), testMemoryMb(file, read(file), true), file)
  // 先に流す分は、ふつうの重いテストと並んで入らない（どの2本も同時には入らない）。レーンに入る分は、ふつうの重いテストと並んで入る。
  for (const file of big) assert.ok(heavyMemoryMb(file) + HEAVY_MB > capacity && heavyMemoryMb(file) > capacity / 2, file)
  for (const file of rest) assert.ok(heavyMemoryMb(file) + HEAVY_MB <= capacity, file)
  // 道具：先に流す分を1本ずつ流してから、残りをレーンで流す。時間切れ（35分）は合わせて数える。
  const source = read('scripts/run-tests.mjs')
  assert.match(source, /const startedAt = Date\.now\(\)\n\s+const waited = \{ ms: 0 \}/)
  assert.match(source, /const \{ big, rest \} = bigFirst\(files, \(file\) => heavyMemoryMb\(file\), capacityMb\(\)\)/)
  const first = source.indexOf("await runFiles(group, '重いテストの組（大きいテスト）', big, 1, env, groupTimeoutMs(group), waited)")
  const lanes = source.indexOf('runLanes(group, rest, concurrency, env, left)')
  assert.ok(first > 0 && lanes > first, '先に流す分のあとに、残りをレーンで流す')
  assert.match(source, /const left = leftAfterBig\(groupTimeoutMs\(group\), Date\.now\(\) - startedAt, waited\.ms\)\n[^\n]*\n\s+if \(left <= 0\) return first \|\| 124/)
  // 残りの時間は、先に流す分が実際に動いていた時間だけを引く。メモリの枠を待って並んでいた時間は引かない（2026-12-28、
  // 時計の時刻で引いていて、機械が混んで大きいテストが合わせて10分並ぶと、レーンは35分でなく25分で「固まった」と止められた）。
  const minute = 60 * 1000
  assert.equal(leftAfterBig(35 * minute, 12 * minute, 10 * minute), 33 * minute)
  assert.equal(leftAfterBig(35 * minute, 4 * minute, 0), 31 * minute)
  assert.equal(leftAfterBig(35 * minute, 50 * minute, 20 * minute), 5 * minute)
  assert.ok(leftAfterBig(35 * minute, 40 * minute, 0) <= 0, '動いていた時間だけで時間切れなら、残りは始めない')
  // 並んでいた時間が、たった時間より大きく出ても（測る間隔のずれ）、決めた時間より長くはしない。
  assert.equal(leftAfterBig(35 * minute, 1 * minute, 2 * minute), 35 * minute)
  assert.match(source, /if \(waited\) waited\.ms \+= linedMs/)
  assert.ok(GROUP_TIMEOUT_MS.light + GROUP_TIMEOUT_MS.heavy < 60 * 60 * 1000, '軽い組と重い組の時間切れの合計が、テストの段の60分より短い')
})

// 使い捨てのフォルダに道具を写して、作ったテストを本当に流す。
function toolRepo(tests, measured) {
  const dir = mkdtempSync(join(tmpdir(), 'study-app-big-first-'))
  for (const path of ['tests', 'scripts/test-cache', 'out']) mkdirSync(join(dir, path), { recursive: true })
  copyFileSync(join(ROOT, 'scripts/run-tests.mjs'), join(dir, 'scripts/run-tests.mjs'))
  for (const name of readdirSync(join(ROOT, 'scripts/test-cache'))) copyFileSync(join(ROOT, 'scripts/test-cache', name), join(dir, 'scripts/test-cache', name))
  writeFileSync(join(dir, 'scripts/test-cache/memory-measured.json'), JSON.stringify(measured))
  for (const [name, body] of Object.entries(tests)) writeFileSync(join(dir, 'tests', name), body)
  writeFileSync(join(dir, 'package-lock.json'), '{}')
  return dir
}
function runTool(dir, extraEnv = {}) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(NODE_OPTIONS$|NODE_TEST_|AUDIT_TEST_|STUDY_APP_)/.test(key)))
  Object.assign(env, {
    AUDIT_TEST_CACHE_DIR: join(dir, 'out/cache'),
    STUDY_APP_TEST_LOCK_DIR: join(dir, 'out/lock'),
    STUDY_APP_TEST_MEMORY_DIR: join(dir, 'out/memory'),
    STUDY_APP_TEST_MEMORY_POLL_MS: '30',
    RAN_LOG: join(dir, 'out/ran.jsonl'),
    TMPDIR: `${join(dir, 'out')}/`,
    ...extraEnv,
  })
  rmSync(env.RAN_LOG, { force: true })
  const child = spawn(process.execPath, ['scripts/run-tests.mjs', '--full'], { cwd: dir, env, stdio: ['ignore', 'pipe', 'pipe'] })
  let output = ''
  child.stdout.on('data', (chunk) => (output += chunk))
  child.stderr.on('data', (chunk) => (output += chunk))
  const timer = setTimeout(() => child.kill('SIGKILL'), 120_000)
  return new Promise((finish) => child.on('exit', (code) => {
    clearTimeout(timer)
    const ran = existsSync(env.RAN_LOG) ? readFileSync(env.RAN_LOG, 'utf8').trim().split('\n').filter(Boolean).map((line) => JSON.parse(line)) : []
    finish({ code, output, ran })
  }))
}
// 始まりと終わりの時刻を記録に書く、重いテストの代わり（本体に重いテストの印の語を持つ）。
const stamped = (name, heavy) => `${heavy ? `// ${BROWSER_PACKAGE} を使う重いテストの代わり\n` : ''}import test from 'node:test'
import { appendFileSync } from 'node:fs'
const say = (event) => appendFileSync(process.env.RAN_LOG, JSON.stringify({ name: '${name}', event, at: Date.now() }) + '\\n')
test('${name}', async () => {
  say('start')
  await new Promise((done) => setTimeout(done, 400))
  if (process.env.FAIL_TEST === '${name}') throw new Error('わざと落とす')
  say('end')
})
`

test('テストを流す道具：大きいテストは組の最初に1本ずつ流れ、終わってから残りがレーンで並んで流れる。大きいテストが落ちても残りは流れる', async () => {
  // 枠 8,000MB：表の 5,000MB（見込み 5,500MB）の2本は、ふつうの重いテスト（3,000MB）と並んで入らない。800MB（見込み 900MB）の3本はレーンへ。
  const names = ['big-a', 'big-b', 'lane-a', 'lane-b', 'lane-c']
  const dir = toolRepo(
    { ...Object.fromEntries(names.map((name) => [`${name}.test.mjs`, stamped(name, true)])), 'light.test.mjs': stamped('light', false) },
    { 'tests/big-a.test.mjs': 5000, 'tests/big-b.test.mjs': 5000, 'tests/lane-a.test.mjs': 800, 'tests/lane-b.test.mjs': 800, 'tests/lane-c.test.mjs': 800 },
  )
  try {
    const passed = await runTool(dir, { STUDY_APP_TEST_MEMORY_MB: '8000' })
    assert.equal(passed.code, 0, passed.output)
    assert.match(passed.output, /テスト 6 ファイルのうち 6 ファイルを流した/)
    const at = (run, name, event) => run.ran.find((item) => item.name === name && item.event === event)?.at
    for (const name of [...names, 'light']) assert.ok(at(passed, name, 'end'), `${name} が流れていない`)
    // 軽い組 → 大きいテスト（1本ずつ）→ 残り。
    assert.ok(at(passed, 'light', 'end') <= at(passed, 'big-a', 'start'))
    assert.ok(at(passed, 'big-a', 'end') <= at(passed, 'big-b', 'start'), '大きいテストが重なって流れた')
    const laneStarts = names.slice(2).map((name) => at(passed, name, 'start'))
    assert.ok(at(passed, 'big-b', 'end') <= Math.min(...laneStarts), '大きいテストが終わる前に、残りが流れ始めた')
    // 残りの3本は、レーンで並んで流れる（1本 0.4秒。1本ずつなら、最後の始まりは最初の終わりよりあと）。
    assert.ok(Math.max(...laneStarts) < Math.min(...names.slice(2).map((name) => at(passed, name, 'end'))), '残りが1本ずつ流れた')
    // 枠が大きい機械（どのテストも、ふつうの重いテストと並んで入る）では、大きいテストもレーンで並んで流れる。
    const roomy = await runTool(dir, { STUDY_APP_TEST_MEMORY_MB: '64000' })
    assert.equal(roomy.code, 0, roomy.output)
    // （5本を4レーンに分けるので、大きい2本が同じレーンに入ることはある。残りが、大きいテストの終わりを待たずに流れ始めることを見る。）
    const roomyLaneStart = Math.min(...names.slice(2).map((name) => at(roomy, name, 'start')))
    assert.ok(roomyLaneStart < Math.max(at(roomy, 'big-a', 'end'), at(roomy, 'big-b', 'end')), '枠が大きいのに、大きいテストが終わるまで残りが流れなかった')
    // 大きいテストが落ちたら失敗で終わるが、残りは流れる（落ちたテストを1回で全部出す）。
    const failed = await runTool(dir, { STUDY_APP_TEST_MEMORY_MB: '8000', FAIL_TEST: 'big-a' })
    assert.notEqual(failed.code, 0, failed.output)
    assert.match(failed.output, /失敗あり/)
    for (const name of names.slice(1)) assert.ok(at(failed, name, 'end'), `大きいテストが落ちたあと、${name} が流れていない`)
    // 残りが落ちても失敗で終わる。
    const laneFailed = await runTool(dir, { STUDY_APP_TEST_MEMORY_MB: '8000', FAIL_TEST: 'lane-b' })
    assert.notEqual(laneFailed.code, 0, laneFailed.output)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('origin での流し直し（main の確かめ）も、流すテストの見込みの分だけ枠を取る', () => {
  const source = read('scripts/checks/tool-health.mjs')
  assert.match(source, /const releaseMemory = acquireMemory\('main の確かめ', tests\n\s+\? onOrigin\.reduce\(\(sum, file\) => sum \+ testMemoryMb\(/)
  assert.match(source, /finally \{\n\s+releaseMemory\(\)\n\s+release\(\)/)
})

// ───────── 決まりと実測 ─────────

test('メモリの枠の決まりと見方が、作業の決まりとスキルに書いてある', () => {
  const rules = read('CLAUDE.md')
  assert.match(rules, /メモリの枠/)
  assert.match(rules, /scripts\/test-cache\/memory\.mjs/)
  assert.match(rules, /scripts\/test-cache\/memory-measured\.json/)
  assert.match(rules, /memory\.mjs --sample/)
  const watch = read('.claude/skills/watch-audit/SKILL.md')
  assert.match(watch, /node scripts\/test-cache\/memory\.mjs/)
  assert.match(watch, /memory\.mjs --sample/)
  assert.match(watch, /memory\.mjs --table/)
  assert.match(read('.claude/skills/screen-test/SKILL.md'), /scripts\/test-cache\/memory-measured\.json/)
  // 2026-12-28：枠の渡し方（追い越しは60秒まで）と、大きいテストを先に流すことも書いてある。記録に出る行の形も合わせる。
  assert.match(rules, /空きに入る後ろのテストが先に流れる/)
  assert.match(rules, /追い越されるのは並んでから60秒まで/)
  assert.match(rules, /重い組の最初に1本ずつ流し、レーンの途中に挟まない（`scripts\/run-tests\.mjs` の `bigFirst`/)
  assert.match(watch, /⏩ メモリの枠：入らない ◯件（先頭は ◯◯）より先に流す/)
  assert.match(watch, /空きは先に並んだテストの分/)
  assert.match(watch, /もう追い越されない/)
  const tool = read('scripts/test-cache/memory.mjs')
  for (const text of ['⏩ メモリの枠：入らない ${passed.length}件（先頭は ', '・空きは先に並んだテストの分', '・もう追い越されない']) assert.ok(tool.includes(text), text)
  assert.doesNotMatch(rules + watch, /足りなければ[^。]*並んだ順に待つ/, '並んだ順に厳密に待つ、という前の説明が残っている')
})

test('2026-12-27 の実測：見込みを実測に合わせたあとの全教材監査は、このセッションのテストの使用量が枠に収まる', () => {
  const ledger = JSON.parse(read('requests/2026-12-27-memory-shortage.json'))
  const { before, first } = ledger.measured
  // 直す前（2026-12-27 22:24）：スワップがほぼ埋まり、空きがなかった。
  assert.deepEqual([before.physicalMb, before.swapUsedMb, before.unusedMb], [16384, 5059, 87])
  // 最初の見込み（軽い 400MB・重い 2,400MB）で全553本を流した1回目：見込みが小さく、使用量が枠を303回中2回こえた。
  assert.deepEqual([first.samples, first.capacityMb, first.peakHeldMb, first.peakTestMemoryMb, first.overCapacitySamples], [303, 8984, 7200, 9191, 2])
  // 2回目（見込みを実測に合わせたあと。2026-12-28 00:04〜00:44）。
  const { after } = ledger.measured
  // 全教材監査のテストの段の間じゅう測り（10秒ごと）、このセッションのテストの使用量（圧縮された分を含む）の最大が枠以下。
  assert.ok(after.samples >= 12, `測った回数 ${after.samples}`)
  assert.ok(after.seconds >= after.samples * 5, '測った時間が監査の時間に足りない')
  assert.equal(after.capacityMb, capacityMb(before.physicalMb * 1024 * 1024))
  assert.ok(after.peakHeldMb <= after.capacityMb, `枠に取った見込みの最大 ${after.peakHeldMb}MB`)
  assert.ok(after.peakTestMemoryMb <= after.capacityMb, `このセッションのテストの使用量の最大 ${after.peakTestMemoryMb}MB`)
  assert.equal(after.overCapacitySamples, 0)
  // 2回目に見込みをこえたテストは、表に足してある（表の見込みが、その実測以上）。
  const { heavy } = testGroups()
  assert.ok(after.overEstimate.length >= 1)
  for (const [file, mb] of after.overEstimate) assert.ok(testMemoryMb(file, read(file), heavy.includes(file)) >= mb, `${file} の見込みが実測 ${mb}MB より小さい`)
  // 3回目（表を89本にしたあと。2026-12-28 01:04〜01:51）とそのやり直し（〜02:27）：枠をこえた回数は0回。見込みをこえた2本も表に足してある。
  const { final } = ledger.measured
  assert.ok(final.samples >= 12 && final.seconds >= final.samples * 5)
  assert.deepEqual([final.capacityMb, final.overCapacitySamples, final.redo.overCapacitySamples], [after.capacityMb, 0, 0])
  assert.ok(final.peakTestMemoryMb <= final.capacityMb && final.redo.peakTestMemoryMb <= final.capacityMb && final.peakHeldMb <= final.capacityMb)
  for (const [file, mb] of final.overEstimate) assert.ok(testMemoryMb(file, read(file), heavy.includes(file)) >= mb, `${file} の見込みが実測 ${mb}MB より小さい`)
  // 公開した道具の版（main に入ったコミット）を記録してある。
  assert.match(ledger.measured.shipped, /^[0-9a-f]{8,40}$/)
})

test('2026-12-28 の実測：追い越しと、大きいテストを先に流す形で全部流した監査は、枠待ちが減り、使用量は枠に収まる', () => {
  const ledger = JSON.parse(read('requests/2026-12-28-memory-pool-overtake.json'))
  const { before, halfLine, after } = ledger.measured
  assert.equal(ledger.measured.capacityMb, capacityMb(16 * 1024 * 1024 * 1024))
  // 直す前（並んだ順に厳密に渡す）の全部流す監査3回：10秒以上の枠待ちが 65〜71回・合計 3,375〜3,797秒。
  assert.deepEqual(before.map((run) => [run.waits.count, run.waits.totalSeconds, run.waits.maxSeconds, run.heavySeconds]), [[71, 3797, 408, 1997], [69, 3375, 250, 1847], [65, 3625, 329, 1849]])
  // 直したあと（最終の形）の全部流す監査：全部のテストを控えなしで流して、失敗がない。
  for (const run of [halfLine, after]) {
    assert.ok(run.tests.files >= 555 && run.tests.ran === run.tests.files && run.tests.failed === 0, run.run)
    // テストの段の間じゅう測り（10秒ごと）、このセッションのテストの使用量（圧縮された分を含む）と、枠に取った見込みが枠以下。
    assert.ok(run.samples >= 12 && run.seconds >= run.samples * 5, `${run.run}：測った回数 ${run.samples}`)
    assert.ok(run.peakHeldMb <= ledger.measured.capacityMb && run.peakTestMemoryMb <= ledger.measured.capacityMb, run.run)
    assert.equal(run.overCapacitySamples, 0, run.run)
    // 追い越しが働き、待つのをやめて流したテストはない。
    assert.ok(run.overtakes >= 1 && run.waits.gaveUp === 0, run.run)
    // 10秒以上の枠待ちの回数・いちばん長い待ち・重い組の時間は、直す前のどの回よりも小さい。
    assert.ok(run.waits.count < Math.min(...before.map((item) => item.waits.count)), run.run)
    assert.ok(run.waits.maxSeconds < Math.min(...before.map((item) => item.waits.maxSeconds)), run.run)
    assert.ok(run.heavySeconds < Math.min(...before.map((item) => item.heavySeconds)), run.run)
  }
  // 短縮の大きさを、結果に数字で書いてある（大きくない、ということも）。
  assert.match(ledger.measured.result, /1,722秒/)
  assert.match(ledger.measured.result, /約7%短い/)
  assert.match(ledger.measured.result, /大きくはない/)
  assert.equal(Math.round((1 - after.heavySeconds / 1848) * 100), 7)
  // 先に流す線を枠の半分にした形（4回目）で見込みをこえたテストが多く、表を作り直した。最終の形（5回目）で見込みをこえた3本も、表に足してある。
  assert.ok(halfLine.perTest.overEstimate > after.perTest.overEstimate)
  const { heavy } = testGroups()
  assert.equal(after.overEstimate.length, after.perTest.overEstimate)
  for (const [file, mb] of after.overEstimate) assert.ok(testMemoryMb(file, read(file), heavy.includes(file)) >= mb, `${file} の見込みが実測 ${mb}MB より小さい`)
  // 公開した道具の版（main に入ったコミット）を記録してある。
  assert.match(ledger.measured.shipped, /^[0-9a-f]{8,40}$/)
})

test('メモリの枠の道具は、公開の道具の「道具の版」に入っている（枠の道具を直したら、直す前の版の不具合の知らせを出さない）', () => {
  // 2026-12-28、枠の道具（memory.mjs）を直して公開が通ったあとも、直す前の失敗が「今の道具の版の不具合」として
  // 全セッションに出続けた。道具の版に memory.mjs が入っていなかった。
  assert.ok(TOOL_FILES.includes('scripts/test-cache/memory.mjs'))
  assert.ok(TOOL_FILES.includes('scripts/run-tests.mjs'))
})
