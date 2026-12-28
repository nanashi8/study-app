#!/usr/bin/env node
// 全テストを並列で流す。軽いテストを先に流して早く落とし、ブラウザや開発サーバーを使う重いテストは本数をしぼる。
//   node scripts/run-tests.mjs          : 変更に関係するテストだけ流す（前回の合格から読むファイルが変わっていないテストは流さない）
//   node scripts/run-tests.mjs --full   : 全部流す（控えは書き直す）
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { envMs, runWithDeadline, stallWatcher, withoutSystemCa } from './test-cache/deadline.mjs'
import { acquireTestLock, heavyEstimateMs, isHeavyTest, LOCK_HELD_ENV, LOCK_SINCE_ENV, needsTestLock } from './test-cache/lock.mjs'
import { capacityMb, HEAVY_MB, testMemoryMb } from './test-cache/memory.mjs'
import { currentRecord, envSignature, evaluateRecord, lastDurationMs, missSummary } from './test-cache/store.mjs'
import { treeStates } from './test-cache/tree.mjs'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const PRELOAD = join(ROOT, 'scripts/test-cache/preload.mjs')
export const CACHE_DIR = process.env.AUDIT_TEST_CACHE_DIR ?? join(homedir(), '.cache', 'study-app-test-cache')
export const LIGHT_CONCURRENCY = 8
// 重いテストのレーンの数。2026-12-08 に3から4へ（重い画面テストはクリックの往復を待つ時間がほとんどで、CPU は空いている。
// 中学の社会・理科の画面テスト4本は、テストの中でもページを4枚並べる。tests/parallel-pages.mjs）。
// 2026-12-27：ここの本数（軽い8本・重い4レーン）は、同時に起こすテストの数の上限。メモリが足りるかは本数では決めず、
// テストが実際に流れるときに取る機械全体のメモリの枠（scripts/test-cache/memory.mjs）で決める。枠が足りないレーンは並んで待つ。
export const HEAVY_CONCURRENCY = 4
// 画面テストの開発サーバーへ渡す印（vite は VITE_ で始まる環境変数をアプリへ渡す）。
export const SKIP_WARMUP_ENV = 'VITE_SKIP_CATALOG_WARMUP'

export function testGroups(root = ROOT) {
  const files = readdirSync(join(root, 'tests')).filter((name) => name.endsWith('.test.mjs')).sort().map((name) => `tests/${name}`)
  // テストの本体と、読み込む tests/ の部品に、ブラウザ・開発サーバー・ビルドの印があれば重いテスト（lock.mjs の isHeavyTest）。
  const heavy = files.filter((file) => isHeavyTest(join(root, file)))
  return { light: files.filter((file) => !heavy.includes(file)), heavy }
}

/**
 * 前回の合格にかかった時間の長いファイルから先に並べる（時間の分からないファイルは5分とみなす）。
 * 時間の分からないファイル（控えがない・時間を書く前の控え）を先頭に置くと、短いファイルが先に並んで長いファイルが
 * 後ろへずれる（2026-12-04、約25分の画面テストが組の17分目に始まって35分をこえた）。
 */
export const UNKNOWN_DURATION_MS = 5 * 60 * 1000
export function longestFirst(files, durationOf) {
  const time = (file) => durationOf(file) ?? UNKNOWN_DURATION_MS
  return [...files].sort((a, b) => time(b) - time(a) || a.localeCompare(b))
}

/**
 * 重いテストの組を、同時に流す数だけのレーンに分ける。長いファイルから順に、合計の時間がいちばん短いレーンへ入れる。
 * node --test は渡した順に関係なくファイルを名前の順に流すので、1つの node --test に並べ替えて渡しても順番は変わらない
 * （2026-12-04、longestFirst で並べて渡しても、約20分の社会・理科の画面テストが名前の順で組の16分目に始まり、35分をこえた）。
 * レーンごとに1本ずつ流せば、レーンの中の順番は合計の時間に関係なく、組の時間はいちばん長いレーンの合計で決まる。
 */
export function lanes(files, durationOf, count) {
  const time = (file) => durationOf(file) ?? UNKNOWN_DURATION_MS
  const result = Array.from({ length: Math.max(1, Math.min(count, files.length)) }, () => ({ files: [], total: 0 }))
  for (const file of longestFirst(files, durationOf)) {
    const lane = result.reduce((best, item) => (item.total < best.total ? item : best))
    lane.files.push(file)
    lane.total += time(file)
  }
  return result.map((lane) => lane.files)
}

/**
 * 重いテストを、組の最初に1本ずつ流す分（big）と、レーンに分ける分（rest）に分ける。big は、ふつうの重いテスト（表にない
 * 重いテストの見込み HEAVY_MB＝3,000MB）と並んでメモリの枠に入らないテスト（見込み ＋ 3,000MB ＞ 枠。16GB の機械で 6,084MB
 * より大きい、ページを並べる画面テスト4本）。流れている間はほかの重いテストがほとんど入らない。レーンの途中に挟まると、
 * そのたびに先頭で「ほかのレーンのテストが終わって枠が空くまで」待ち、先に終わったレーンは空いたまま待つ（2026-12-28、
 * 全部流す監査1回で、大きいテストの枠待ちが合計 402〜467秒）。組の最初なら、枠は空いている。
 * 線を枠の半分（どの2本も同時に流れない）にはしない。半分を少しこえるだけのテスト（4,600〜4,700MB）は、ほかの重いテストと
 * 並んで流れる。それまで1本ずつ流すと、重い145本の時間の控えでの計算で、並んだ順のまま（1,799秒）より遅い（1,953秒）。
 * 枠の大きい機械では big は空になり、全部がレーンに入る。実測は依頼台帳 requests/2026-12-28-memory-pool-overtake.json。
 */
export function bigFirst(files, mbOf, capacity, room = HEAVY_MB) {
  const big = files.filter((file) => mbOf(file) + room > capacity)
  return { big, rest: files.filter((file) => !big.includes(file)) }
}
/** 重いテスト1本が使う見込みのメモリ（MB。scripts/test-cache/memory.mjs の testMemoryMb）。 */
export const heavyMemoryMb = (file, root = ROOT) => testMemoryMb(file, readFileSync(join(root, file), 'utf8'), true)

// 固まったテストを時間切れで失敗にする（scripts/test-cache/deadline.mjs）。
// テストのファイル1つ：CPU が5分動かない、または30分たっても終わらないなら、そのファイルだけ止めて失敗にする。
// 組の全体：軽いテスト20分・重いテスト35分（合わせて、全教材監査のテストの段の60分より短い）を過ぎたら、残りをまとめて止める。
export const FILE_IDLE_MS = 5 * 60 * 1000
export const FILE_MAX_MS = 30 * 60 * 1000
export const GROUP_TIMEOUT_MS = { light: 20 * 60 * 1000, heavy: 35 * 60 * 1000 }
const TEST_FILE = /(?:^|\s)(tests\/[^\s/]+\.test\.mjs)\s*$/

const groupTimeoutMs = (group) => envMs('STUDY_APP_TEST_GROUP_TIMEOUT_MS', GROUP_TIMEOUT_MS[group])

async function runFiles(group, label, files, concurrency, env, timeoutMs = groupTimeoutMs(group), waited = null) {
  const { status, timedOut, stalled, linedMs } = await runWithDeadline(process.execPath, ['--test', `--test-concurrency=${concurrency}`, ...files], {
    cwd: ROOT,
    env,
    label,
    timeoutMs,
    pollMs: envMs('STUDY_APP_STALL_POLL_MS', undefined),
    watch: stallWatcher({
      // node --test がテストのファイルごとに起こす子（コマンドの最後がテストのファイル）。
      pick: (row) => row.command.match(TEST_FILE)?.[1] ?? null,
      idleMs: envMs('STUDY_APP_STALL_IDLE_MS', FILE_IDLE_MS),
      maxMs: envMs('STUDY_APP_TEST_FILE_MAX_MS', FILE_MAX_MS),
    }),
  })
  // 順番・メモリの枠を待って並んでいた時間（時間切れに数えない分）を、呼んだ側へ知らせる。
  if (waited) waited.ms += linedMs
  // 固まった子を止めても node --test が失敗にしなかったときのために、ここでも失敗にする。
  return (timedOut || stalled.length) && status === 0 ? 1 : status
}

/**
 * 重いテストの組の時間切れのうち、先に流す分（大きいテスト）のあとに残る時間。先に流す分が実際に動いていた時間だけを引く。
 * 2026-12-28、ここを時計の時刻で引いていて、大きいテストがメモリの枠を待って並んでいた時間まで、残りのレーンの時間切れから
 * 引いていた（機械が混んで大きいテスト4本が合わせて10分並ぶと、レーンは35分でなく25分で「固まった」と止められる。
 * 待って並んでいる時間は固まりではない。scripts/test-cache/deadline.mjs）。
 */
export const leftAfterBig = (limitMs, elapsedMs, waitedMs) => limitMs - Math.max(0, elapsedMs - waitedMs)

async function run(group, files, concurrency, env) {
  if (!files.length) return 0
  if (group === 'light') return runFiles(group, '軽いテストの組', files, concurrency, env)
  // 重いテストの組の時間切れ（35分）は、先に流す分とレーンを合わせて数える（分けて数えると、テストの段の60分をこえる）。
  const startedAt = Date.now()
  const waited = { ms: 0 }
  const { big, rest } = bigFirst(files, (file) => heavyMemoryMb(file), capacityMb())
  // ふつうの重いテストと並んで枠に入らない大きいテストを、先に1本ずつ流す（bigFirst の説明）。落ちても、残りは流す（落ちたテストを1回で全部出す）。
  const first = big.length ? await runFiles(group, '重いテストの組（大きいテスト）', big, 1, env, groupTimeoutMs(group), waited) : 0
  const left = leftAfterBig(groupTimeoutMs(group), Date.now() - startedAt, waited.ms)
  // 先に流す分だけで時間切れになったら、残りは始めない（始めても、すぐ時間切れで止まる）。
  if (left <= 0) return first || 124
  return [first, ...(await runLanes(group, rest, concurrency, env, left))].find((status) => status !== 0) ?? 0
}

// 残りの重いテストは、レーンごとに1本ずつ同時に流す（lanes の説明）。
async function runLanes(group, files, concurrency, env, timeoutMs) {
  if (!files.length) return []
  const split = lanes(files, (file) => lastDurationMs(CACHE_DIR, file), concurrency)
  return Promise.all(split.map((laneFiles, index) => runFiles(group, `重いテストの組（レーン${index + 1}）`, laneFiles, 1, env, timeoutMs)))
}

/** 重いテストのうち、控えで済まずに実際に流すもの（--full なら全部）。 */
export function heavyToRun(files, full, root = ROOT, cacheDir = CACHE_DIR) {
  if (full) return [...files]
  const signature = envSignature(root)
  const now = Date.now()
  const state = treeStates(root)
  return files.filter((file) => !evaluateRecord({ root, record: currentRecord(cacheDir, file), signature, now, state }).hit)
}

async function main() {
  const full = process.argv.includes('--full')
  const { light, heavy } = testGroups()
  const logDir = mkdtempSync(join(tmpdir(), 'study-app-test-run-'))
  const hitLog = join(logDir, 'hits')
  const missLog = join(logDir, 'misses')
  const env = {
    ...withoutSystemCa(),
    NODE_OPTIONS: [process.env.NODE_OPTIONS, `--import=${pathToFileURL(PRELOAD).href}`].filter(Boolean).join(' '),
    AUDIT_TEST_ROOT: ROOT,
    AUDIT_TEST_CACHE_DIR: CACHE_DIR,
    AUDIT_TEST_USE_CACHE: full ? '0' : '1',
    AUDIT_TEST_HIT_LOG: hitLog,
    AUDIT_TEST_MISS_LOG: missLog,
    // 画面テストの開発サーバーでは、アプリの起動後の先読み（src/lib/catalogWarmup.js）を止める（src/main.jsx）。
    // 先読みがあると、どの画面テストも開く画面に関係ない教材のデータまで読み、その1つが変わるたびに流れ直す。
    [SKIP_WARMUP_ENV]: '1',
  }
  // 列に並ぶ時刻（やり直しの公開の印）は、順番を取るこの道具だけが使う。テストの子には渡さない
  // （道具のテストが使い捨ての列で並び順を確かめるときに、全部が同じ時刻で並んでしまう）。
  delete env[LOCK_SINCE_ENV]
  const startedAt = Date.now()
  // 軽いテストの組は、機械全体の順番を待たずに流す（ほかのセッションの全監査と並べて流してよい。メモリを多く使うのは重いテスト）。
  // 2026-12-10、全監査が最初から順番を持ち、軽いテストまで待たせていた（62回の待ちで合計755分。scripts/test-cache/lock.mjs）。
  let status = await run('light', light, LIGHT_CONCURRENCY, env)
  if (status === 0 && heavy.length) {
    // 機械全体の順番を取るのは、実際に流す重いテストの見込みの合計が大きいとき（10分をこえる。lock.mjs の needsTestLock）だけ。
    // 大きい組どうしを並べて流すと、どちらも遅くなる。全部が控えで済むとき・流す重いテストが少ないときは、順番を待たずに
    // メモリの枠（memory.mjs）だけで流す。2026-12-28、重いテストを数本流すだけの公開が、ほかのセッションの重いテストの組
    // （1回 最長35分）を並んだ順に待っていた（6〜40本を流した実行14回で、時間の74%が順番待ち・最長1,626秒）。
    const running = heavyToRun(heavy, full)
    const durations = running.map((file) => lastDurationMs(CACHE_DIR, file))
    const wait = needsTestLock(durations)
    if (running.length && !wait) console.error(`⏩ 重いテスト ${running.length}本（見込み 約${Math.round(heavyEstimateMs(durations) / 1000)}秒）は少ないので、機械全体の順番を待たずに流す（メモリの枠は取る）`)
    const release = wait ? acquireTestLock('重いテスト') : () => {}
    try {
      // 子のテストは、自分では順番を取らない（順番を取ったときは同じ順番の中で動き、取らなかったときはメモリの枠だけで流れる）。
      status = await run('heavy', heavy, HEAVY_CONCURRENCY, { ...env, [LOCK_HELD_ENV]: '1' })
    } finally {
      release()
    }
  }
  const hits = existsSync(hitLog) ? readFileSync(hitLog, 'utf8').trim().split('\n').filter(Boolean).length : 0
  const misses = missSummary(missLog)
  rmSync(logDir, { recursive: true, force: true })
  const total = light.length + heavy.length
  console.log(`\nテスト ${total} ファイルのうち ${total - hits} ファイルを流した（${hits} ファイルは前回の合格から読むファイルが変わっていない）・${Math.round((Date.now() - startedAt) / 1000)}秒${status === 0 ? '' : '・失敗あり'}`)
  // 流し直した理由（変わっていないのに流れたテストを見つけるため。2026-11-05）。
  if (misses.length) console.log(`流し直した理由：\n${misses.join('\n')}`)
  // process.exit は呼ばない（Node 25 は終了の途中で固まることがある。2026-11-11）。ふつうに終わらせる。
  process.exitCode = status
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main()
