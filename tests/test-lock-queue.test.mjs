// 複数セッションの監査・テストの順番待ちを減らす（requests/2026-12-10-audit-lock-queue.json）。
// 2026-12-10、全教材監査が最初から最後まで機械全体の順番を持ち、軽いテストや check:content まで待たせていた
// （残っていた記録で62回の待ち・合計755分・最長78分）。順番も早い者勝ちで、後から来たものが追い越せた。
//   A：全監査は最初に順番を取らず、テストの道具（run-tests.mjs）が重いテストを実際に流すときだけ取る。
//   B：順番は並んだ順に渡し、待つ側に何番目か・前に並ぶもの・見込みの待ち時間を出す。
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { AUDIT_STEPS } from '../scripts/record-content-audit.mjs'
import { heavyEstimateMs, liveTickets, needsTestLock, queueDir, queueKeyTime, SMALL_HEAVY_MS, statsKind, UNKNOWN_HEAVY_MS, waitLine } from '../scripts/test-cache/lock.mjs'

const made = []
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })))
const temp = () => {
  const dir = mkdtempSync(join(tmpdir(), 'study-app-lock-queue-'))
  made.push(dir)
  return dir
}
const LOCK = pathToFileURL('scripts/test-cache/lock.mjs').href
const cleanEnv = (extra) => {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(AUDIT_TEST_|NODE_OPTIONS$|NODE_TEST_)/.test(key)))
  delete env.STUDY_APP_TEST_LOCK_HELD
  // このテストが、やり直しの公開の監査の中で流れていても、使い捨ての列は並んだ時刻で並べる。
  delete env.STUDY_APP_TEST_LOCK_SINCE
  return { ...env, STUDY_APP_TEST_LOCK_POLL_MS: '100', ...extra }
}

// 順番を取って holdMs 持つ処理。取った時刻と手放した時刻を出す。until を渡すと、そのファイルができるまでは手放さない。
const holder = (lockDir, label, holdMs, until = '', extraEnv = {}) => new Promise((resolve) => {
  const child = spawn(process.execPath, ['--input-type=module', '-e', `
import { existsSync } from 'node:fs'
import { acquireTestLock } from ${JSON.stringify(LOCK)}
const release = acquireTestLock(${JSON.stringify(label)}, { log: (line) => console.error(line) })
console.log('start', Date.now())
await new Promise((done) => setTimeout(done, ${holdMs}))
while (${JSON.stringify(until)} && !existsSync(${JSON.stringify(until)})) await new Promise((done) => setTimeout(done, 20))
console.log('end', Date.now())
release()
`], { env: cleanEnv({ STUDY_APP_TEST_LOCK_DIR: lockDir, ...extraEnv }) })
  let out = ''
  let err = ''
  child.stdout.on('data', (chunk) => { out += chunk })
  child.stderr.on('data', (chunk) => { err += chunk })
  child.on('close', () => resolve({ label, ...Object.fromEntries(out.trim().split('\n').map((line) => line.split(' ')).map(([kind, at]) => [kind, Number(at)])), err }))
})
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const waitFor = async (what, ready) => {
  const limit = Date.now() + 60_000
  while (!ready()) {
    assert.ok(Date.now() < limit, `${what}を60秒待っても、ならなかった`)
    await wait(20)
  }
}

test('B：順番は並んだ順に渡る（後から並んだ処理が追い越さない）', async () => {
  const lockDir = join(temp(), 'lock')
  // 起動にかかる時間は機械の負荷で変わる。前の処理が並んだのを見てから次を起動し、並ぶ順を確かに決める
  // （2026-12-27、120ミリ秒おきに起動するだけだったので、負荷で「三つ目」が「二つ目」より先に並んで落ちた）。
  const allQueued = join(temp(), 'all-queued')
  const first = holder(lockDir, '先に持つ', 1200, allQueued)
  await waitFor('先に持つ処理が順番を取るの', () => existsSync(join(lockDir, 'owner.json')) && liveTickets(lockDir).length === 0)
  const waiting = []
  for (const label of ['一つ目', '二つ目', '三つ目', '四つ目']) {
    waiting.push(holder(lockDir, label, 80))
    await waitFor(`${label}が並ぶの`, () => liveTickets(lockDir).some((ticket) => ticket.label === label))
  }
  await wait(300) // 並んだ処理が、待ちの1行を出すまで。
  writeFileSync(allQueued, '')
  const results = [await first, ...(await Promise.all(waiting))]
  for (let index = 1; index < results.length; index++) {
    assert.ok(results[index].start >= results[index - 1].end, `${results[index].label} が ${results[index - 1].label} より先に始まった：${JSON.stringify(results)}`)
  }
  // 待った処理は、何番目か・持っている処理を出す。
  assert.match(results[2].err, /⏳ 順番待ち：[23]番目（前に [23]件）・いま持っている処理：/)
  assert.match(results[4].err, /前に並ぶもの：/)
  // 終わったら札は残らない。
  assert.deepEqual(readdirSync(queueDir(lockDir)), [], '並ぶ札が残った')
  // 持った時間の控えが、種類ごとに残る（次に待つ処理の見込みに使う）。
  const stats = JSON.parse(readFileSync(`${lockDir}.stats.json`, 'utf8'))
  assert.ok(stats['先に持つ']?.[0] >= 1000, JSON.stringify(stats))
})

// 2026-12-28：全教材監査を一度通した公開が、待つ間に origin が進んでやり直しになると、重いテストの順番の列のいちばん後ろに
// 並び直していた（あとから始まった公開2つの後ろ・見込み約50分）。やり直しの公開は、公開を始めた時刻で並ぶ。
test('B：やり直しの公開は、公開を始めた時刻で並ぶ（あとから始まった公開の後ろに並び直さない。いま持っている処理は追い出さない）', async () => {
  const lockDir = join(temp(), 'lock')
  const allQueued = join(temp(), 'all-queued')
  const shipStarted = Date.now() - 60 * 60 * 1000
  const first = holder(lockDir, '先に持つ', 300, allQueued)
  await waitFor('先に持つ処理が順番を取るの', () => existsSync(join(lockDir, 'owner.json')) && liveTickets(lockDir).length === 0)
  const waiting = []
  for (const [label, env] of [['あとから始まった公開1', {}], ['あとから始まった公開2', {}], ['やり直しの公開', { STUDY_APP_TEST_LOCK_SINCE: String(shipStarted) }]]) {
    waiting.push(holder(lockDir, label, 80, '', env))
    await waitFor(`${label}が並ぶの`, () => liveTickets(lockDir).some((ticket) => ticket.label === label))
  }
  // 列は、やり直しの公開が先頭。並んだ時刻（札の中身）は、並んだときのまま。
  const line = liveTickets(lockDir)
  assert.deepEqual(line.map((ticket) => ticket.label), ['やり直しの公開', 'あとから始まった公開1', 'あとから始まった公開2'])
  assert.ok(line[0].at > shipStarted + 59 * 60 * 1000, '並んだ時刻が書き換わっている')
  writeFileSync(allQueued, '')
  const [held, later1, later2, retried] = [await first, ...(await Promise.all(waiting))]
  assert.ok(retried.start >= held.end, 'いま持っている処理を追い出した')
  assert.ok(later1.start >= retried.end && later2.start >= later1.end, JSON.stringify({ held, retried, later1, later2 }))
  // 並ぶ時刻に使うのは、並んだ時刻より前で、古すぎない値だけ。
  const now = Date.now()
  assert.equal(queueKeyTime(now, {}), now)
  assert.equal(queueKeyTime(now, { STUDY_APP_TEST_LOCK_SINCE: String(now - 5000) }), now - 5000)
  assert.equal(queueKeyTime(now, { STUDY_APP_TEST_LOCK_SINCE: String(now + 5000) }), now, '先の時刻')
  assert.equal(queueKeyTime(now, { STUDY_APP_TEST_LOCK_SINCE: '1' }), now, '古すぎる時刻')
  assert.equal(queueKeyTime(now, { STUDY_APP_TEST_LOCK_SINCE: 'abc' }), now)
  // 公開の道具は、やり直しの監査の前に、公開を始めた時刻を渡す。テストの道具は、それをテストの子へ渡さない。
  assert.match(readFileSync('scripts/ship-from-clone.sh', 'utf8'), /\n {2}\[ "\$attempt" = 1 \] \|\| export STUDY_APP_TEST_LOCK_SINCE=\$\(\( STARTED \* 1000 \)\)\n {2}audit\n/)
  assert.match(readFileSync('scripts/run-tests.mjs', 'utf8'), /delete env\[LOCK_SINCE_ENV\]/)
})

test('B：消えた処理の札は取り除き、その札を待たない', async () => {
  const lockDir = join(temp(), 'lock')
  mkdirSync(queueDir(lockDir), { recursive: true })
  writeFileSync(join(queueDir(lockDir), '000000000000001-00999999.json'), JSON.stringify({ pid: 999_999, label: '消えた処理', cwd: '/', at: Date.now() }))
  const started = Date.now()
  const result = await holder(lockDir, '後から', 10)
  assert.ok(result.start - started < 5000, '消えた処理の札を待った')
  assert.deepEqual(liveTickets(lockDir), [])
})

test('B：待つ側の1行は、何番目か・前に並ぶもの・控えから出した見込みの待ち時間を出す', () => {
  const now = 10 * 60 * 1000
  const stats = { 重いテスト: [6 * 60 * 1000, 8 * 60 * 1000], 確認のテスト: [60 * 1000] }
  const owner = { label: '重いテスト', cwd: '/clone', at: now - 3 * 60 * 1000 }
  const line = waitLine({ owner, ahead: [{ label: '重いテスト' }, { label: '確認のテスト tests/x.test.mjs' }], stats, now, waitedMs: 30_000 })
  // 持っている処理の残り 7-3=4分、前の2つ 7分＋1分 → あと約12分。
  assert.match(line, /3番目（前に 3件）/)
  assert.match(line, /いま持っている処理：重いテスト・\/clone・3分前から/)
  assert.match(line, /前に並ぶもの：重いテスト、確認のテスト tests\/x\.test\.mjs/)
  assert.match(line, /見込みの待ち時間：あと約12分/)
  assert.match(waitLine({ owner: { label: '初めての処理', cwd: '/', at: now }, ahead: [], stats, now }), /見込みの待ち時間：控えがなく不明/)
  assert.equal(statsKind('確認のテスト tests/a.test.mjs'), '確認のテスト')
})

// テストの道具を写した小さなリポジトリ（tests/audit-speed.test.mjs と同じ作り）。
// 控え（cache）と順番（lock）は、リポジトリの外の同じ使い捨てのフォルダに置く。
function makeRepo(tests) {
  const dir = join(temp(), 'repo')
  for (const path of ['tests', 'scripts/test-cache']) mkdirSync(join(dir, path), { recursive: true })
  copyFileSync('scripts/run-tests.mjs', join(dir, 'scripts/run-tests.mjs'))
  for (const name of readdirSync('scripts/test-cache')) copyFileSync(`scripts/test-cache/${name}`, join(dir, 'scripts/test-cache', name))
  for (const [name, body] of Object.entries(tests)) writeFileSync(join(dir, 'tests', name), body)
  writeFileSync(join(dir, 'package-lock.json'), '{}')
  return dir
}
const holdLock = (lockDir) => {
  mkdirSync(lockDir, { recursive: true })
  // 生きている処理（このテスト）が順番を持っている形にする。
  writeFileSync(join(lockDir, 'owner.json'), JSON.stringify({ pid: process.pid, label: 'ほかのセッションの重いテスト', cwd: '/other', at: Date.now() }))
}
const tmpFor = (dir) => {
  const path = join(dir, '..', 'tmp')
  mkdirSync(path, { recursive: true })
  return path
}
const runTests = (dir, timeout, extraEnv = {}) => spawnSync(process.execPath, ['scripts/run-tests.mjs'], {
  cwd: dir,
  encoding: 'utf8',
  timeout,
  // 時間切れで止めた run-tests は、自分の一時フォルダ（記録）を消せない。使い捨てのフォルダの中を一時フォルダにする。
  env: cleanEnv({ AUDIT_TEST_CACHE_DIR: join(dir, '..', 'cache'), STUDY_APP_TEST_LOCK_DIR: join(dir, '..', 'lock'), TMPDIR: `${tmpFor(dir)}/`, ...extraEnv }),
})
const LIGHT = `import { test } from 'node:test'; test('軽い', () => {})`
// 重いテストの印（vite の build の呼び出し）。読んだものが分からないので、git のリポジトリでなければ毎回流す。
// このファイル自体が重いテストに数えられないよう、印は分けて書く。
const HEAVY = `import { test } from 'node:test'; const build = () => {}; test('重い', () => { build` + `({ }) })`

test('A：ほかの処理が順番を持っていても、軽いテストだけのテストの組は待たずに流れる', () => {
  const dir = makeRepo({ 'light-a.test.mjs': LIGHT, 'light-b.test.mjs': LIGHT })
  holdLock(join(dir, '..', 'lock'))
  const result = runTests(dir, 60_000)
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.match(result.stdout, /2 ファイルのうち 2 ファイルを流した/)
  assert.doesNotMatch(result.stderr, /順番待ち/)
})

// 2026-12-28：順番は重いテストの組の全部（1回 最長35分）を持ち主が流し終えるまで渡らないので、重いテストを数本流すだけの
// 公開が、ほかのセッションの組を並んだ順に待っていた（残っていた公開の記録で、6〜40本を流した実行14回の 12,142秒のうち
// 8,984秒・74%が順番待ち。最長 1,626秒。requests/2026-12-28-queue-wait-defects.json）。順番を待つのは、流す重いテストの見込みの
// 合計が大きい（10分をこえる）実行だけ。
test('A：流す重いテストが少ないときは、ほかの処理が順番を持っていても待たずに流れる（メモリの枠だけで流す）', () => {
  const dir = makeRepo({ 'light-a.test.mjs': LIGHT, 'heavy.test.mjs': HEAVY })
  holdLock(join(dir, '..', 'lock'))
  const result = runTests(dir, 60_000)
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.match(result.stdout, /✔ 軽い/)
  assert.match(result.stdout, /✔ 重い/)
  // 前回の時間の控えがない重いテストは、1本2分と見込む。
  assert.match(result.stderr, /⏩ 重いテスト 1本（見込み 約120秒）は少ないので、機械全体の順番を待たずに流す（メモリの枠は取る）/)
  assert.doesNotMatch(result.stderr, /順番待ち/)
  // ほかの処理が持っている順番には触れていない。
  assert.equal(JSON.parse(readFileSync(join(dir, '..', 'lock', 'owner.json'), 'utf8')).label, 'ほかのセッションの重いテスト')
})

test('A：流す重いテストの見込みの合計が大きいときは、軽いテストを流してから順番を待つ（控えのない6本は 12分の見込み）', () => {
  const dir = makeRepo({ 'light-a.test.mjs': LIGHT, ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`heavy-${n}.test.mjs`, HEAVY])) })
  holdLock(join(dir, '..', 'lock'))
  const result = runTests(dir, 8000)
  assert.equal(result.status, null, result.stdout + result.stderr)
  assert.match(result.stdout, /✔ 軽い/)
  assert.doesNotMatch(result.stdout, /✔ 重い/)
  assert.match(result.stderr, /⏳ 順番待ち：1番目（前に 1件）・いま持っている処理：ほかのセッションの重いテスト/)
  assert.doesNotMatch(result.stderr, /⏩ 重いテスト/)
})

test('順番を待つかどうかは、実際に流す重いテストの前回の時間の合計で決める（控えのないテストは2分・10分ちょうどまでは待たない）', () => {
  assert.equal(SMALL_HEAVY_MS, 10 * 60 * 1000)
  assert.equal(UNKNOWN_HEAVY_MS, 2 * 60 * 1000)
  assert.equal(heavyEstimateMs([30_000, null, undefined, 0, 45_000]), 30_000 + 3 * UNKNOWN_HEAVY_MS + 45_000)
  // 流す重いテストがなければ待たない。
  assert.equal(needsTestLock([], SMALL_HEAVY_MS), false)
  assert.equal(needsTestLock([33_000, 69_000, 86_000], SMALL_HEAVY_MS), false)
  assert.equal(needsTestLock([null, null, null, null, null], SMALL_HEAVY_MS), false, '控えのない5本は10分ちょうど')
  assert.equal(needsTestLock([null, null, null, null, null, 1], SMALL_HEAVY_MS), true)
  assert.equal(needsTestLock(Array.from({ length: 147 }, () => 12_000), SMALL_HEAVY_MS), true, '全部流す監査は待つ')
  // 0 にすると、重いテストを1本でも流す実行は待つ。
  assert.equal(needsTestLock([1], 0), true)
  const source = readFileSync('scripts/run-tests.mjs', 'utf8')
  assert.match(source, /const running = heavyToRun\(heavy, full\)\n\s+const durations = running\.map\(\(file\) => lastDurationMs\(CACHE_DIR, file\)\)\n\s+const wait = needsTestLock\(durations\)\n[\s\S]{0,400}const release = wait \? acquireTestLock\('重いテスト'\) : \(\) => \{\}/)
})

test('A：重いテストを1本でも流す実行を待たせる設定（0）では、軽いテストを流してから順番を待つ', () => {
  const dir = makeRepo({ 'light-a.test.mjs': LIGHT, 'heavy.test.mjs': HEAVY })
  holdLock(join(dir, '..', 'lock'))
  const result = runTests(dir, 8000, { STUDY_APP_TEST_SMALL_HEAVY_MS: '0' })
  // 順番を持つ処理が手放さないので、時間切れで止める。その前に軽いテストは流れていて、重いテストの順番を待っていた。
  assert.equal(result.status, null, result.stdout + result.stderr)
  assert.match(result.stdout, /✔ 軽い/)
  assert.doesNotMatch(result.stdout, /✔ 重い/)
  assert.match(result.stderr, /⏳ 順番待ち：1番目（前に 1件）・いま持っている処理：ほかのセッションの重いテスト/)
})

test('A：全教材監査は最初に順番を取らず、テスト以外の段（check:content・ビルド・台帳）は順番を待たない', () => {
  const source = readFileSync('scripts/record-content-audit.mjs', 'utf8')
  assert.doesNotMatch(source, /acquireTestLock/)
  // 全7段のうち、順番を取りうるのはテストの段（run-tests.mjs）だけ。テスト1本（その子に読み込む preload.mjs）は取らない。
  // check:content・audit:dist・台帳の段が呼ぶ scripts/ の道具は、どれも順番を取らない。
  assert.equal(AUDIT_STEPS.length, 7)
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)])
  const lockers = walk('scripts').filter((file) => /\.m?js$/.test(file) && /acquireTestLock\(/.test(readFileSync(file, 'utf8'))).sort()
  // tool-health.mjs は、公開の道具の監査が落ちたあと、落ちた重いテストを origin/main で流し直すときだけ取る（監査の段ではない）。
  assert.deepEqual(lockers, ['scripts/checks/tool-health.mjs', 'scripts/run-tests.mjs', 'scripts/test-cache/lock.mjs'])
  assert.doesNotMatch(readFileSync('scripts/test-cache/preload.mjs', 'utf8'), /acquireTestLock|LOCK_HELD_ENV/)
})
