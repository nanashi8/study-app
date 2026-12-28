// 順番待ちが起こしていた不具合の調べと直し（2026-12-28、requests/2026-12-28-queue-wait-defects.json）。
// 「ちょっとした変更でも反映するまでに時間がかかりすぎる」の原因は、全監査（全テストの流し直し）ではなく、機械全体の順番の待ち。
//   1. 写真の読み取りの重いテストが、部品の中の sw_vers のために、どこが変わっても流れ直していた
//      → 直しと見張りは tests/test-scope.test.mjs（申告のないテストは、テストの道具が流したその場で落とす）
//   2. 重いテストを数本流すだけの実行が、ほかのセッションの重いテストの組（1回 最長35分）を並んだ順に待っていた
//      → 直しは tests/test-lock-queue.test.mjs（順番を待つのは、流す重いテストの見込みの合計が10分をこえる実行だけ）
//   3. 大きいテストがメモリの枠を待って並んだ時間を、残りのレーンの時間切れから引いていた
//      → 直しは tests/test-memory-budget.test.mjs（leftAfterBig）
// ここでは、調べた数字の記録と、3つの直しが道具・決まり・スキルにそろって入っていることを確かめる。
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { heavyEstimateMs, needsTestLock, SMALL_HEAVY_MS, UNKNOWN_HEAVY_MS } from '../scripts/test-cache/lock.mjs'
import { GROUP_TIMEOUT_MS, leftAfterBig } from '../scripts/run-tests.mjs'
import { TEST_SCOPES, UNSCOPED_REASONS } from '../scripts/test-cache/scopes.mjs'

const read = (path) => readFileSync(path, 'utf8')
const ledger = JSON.parse(read('requests/2026-12-28-queue-wait-defects.json'))

test('調べた記録：公開の全記録と残っていた記録の数字が台帳にあり、小さな実行の時間の7割以上が順番待ちだった', () => {
  const before = ledger.measured.before
  // 母集団：公開の記録の全部と、残っていた記録の全部の実行。
  assert.ok(before.shipRuns >= 558)
  assert.equal(before.logs, 6)
  assert.equal(before.testRuns, 50)
  // 全体では3割、6〜40本を流した小さな実行では7割以上が、機械全体の順番の待ち。
  assert.equal(Math.round(100 * before.lockWaitSeconds / before.totalSeconds), 33)
  assert.equal(before.smallRuns.count, 14)
  assert.equal(Math.round(100 * before.smallRuns.lockWaitSeconds / before.smallRuns.totalSeconds), 74)
  assert.ok(before.lockWaitMaxSeconds > 25 * 60)
  // 公開の中央値は、12-26 までの 566秒から、12-28 には 2,347秒へ伸びていた。
  assert.ok(before.successMedianSeconds['12-28'] > 4 * before.successMedianSeconds['12-10〜12-26'])
  assert.ok(Math.min(...before.oneFileSecondsOn1228) > 4 * before.oneFileMedianSeconds['12-10〜12-26'])
  // 全監査にはなっていない：依頼台帳だけの公開で流れたのは 554本中15本。その時間のほとんどが、重いテスト1本のための順番待ち。
  const { ran, of, seconds, lockWaitSeconds, heavyRan } = before.ledgerOnlyRun
  assert.ok(ran / of < 0.03)
  assert.ok(lockWaitSeconds / seconds > 0.9)
  assert.deepEqual(heavyRan, ['tests/ocr-pipeline.test.mjs'])
  // メモリの枠を20分待ってあきらめた実行はなかった。
  assert.equal(before.poolGiveUps, 0)
  assert.ok(ledger.found.length >= 7)
})

test('直し1：部品の中の sw_vers は機械を見るだけのコマンドで、申告のないテストは道具が流したその場で落とす', () => {
  const preload = read('scripts/test-cache/preload.mjs')
  assert.match(preload, /const readsNoFiles = \(command\) => \/\^\([^)]*\bsw_vers\b[^)]*\)\$\//)
  assert.match(preload, /function undeclaredReason\(owner, scope, heavy, reasons\)/)
  // 毎回流れ直していた2本は、もう表に書かなくてよい。重いテストは、理由だけで申告を済ませていない。
  for (const file of ['tests/ocr-pipeline.test.mjs', 'tests/page-memory.test.mjs']) assert.ok(!TEST_SCOPES[file] && !UNSCOPED_REASONS[file], file)
  assert.match(read('tests/test-scope.test.mjs'), /範囲の申告も申告しない理由もないテストが、部品の中でコマンドを動かすと、流したその場で落ちて/)
})

test('直し2：機械全体の順番を待つのは、流す重いテストの見込みの合計が10分をこえる実行だけ。テスト1本は取らない', () => {
  // 記録にあった小さな公開：写真の読み取り33秒・本番ビルド69秒・読み込み直し86秒・全監査の時間のテスト32秒。
  assert.equal(needsTestLock([33_000]), false)
  assert.equal(needsTestLock([33_000, 69_000, 86_000, 32_000]), false)
  // 全部流す監査（重い147本）と、データを変えて画面テスト約80本が流れ直す公開は、今までどおり並んだ順に待つ。
  assert.equal(needsTestLock(Array.from({ length: 80 }, () => 20_000)), true)
  assert.equal(heavyEstimateMs([null, 60_000]), UNKNOWN_HEAVY_MS + 60_000)
  assert.ok(SMALL_HEAVY_MS < GROUP_TIMEOUT_MS.heavy)
  const lockers = ['scripts/run-tests.mjs', 'scripts/checks/tool-health.mjs'].map(read)
  for (const source of lockers) assert.match(source, /needsTestLock\(/)
  assert.doesNotMatch(read('scripts/test-cache/preload.mjs'), /acquireTestLock/)
  assert.match(read('scripts/run-tests.mjs'), /⏩ 重いテスト \$\{running\.length\}本（見込み 約\$\{Math\.round\(heavyEstimateMs\(durations\) \/ 1000\)\}秒）は少ないので、機械全体の順番を待たずに流す（メモリの枠は取る）/)
  assert.match(read('tests/test-lock-queue.test.mjs'), /A：流す重いテストが少ないときは、ほかの処理が順番を持っていても待たずに流れる/)
  assert.match(read('tests/audit-commit-speed.test.mjs'), /重いテストを実際に流すときも、機械全体の順番を待たない/)
})

test('直し3：重いテストの組の時間切れから引くのは、先に流す分が動いていた時間だけ（並んでいた時間は引かない）', () => {
  const limit = GROUP_TIMEOUT_MS.heavy
  // 大きいテスト4本が、合わせて6分動き、機械が混んで合わせて10分並んだ。残りのレーンには29分ある（前は19分）。
  assert.equal(leftAfterBig(limit, 16 * 60_000, 10 * 60_000), limit - 6 * 60_000)
  assert.match(read('scripts/test-cache/deadline.mjs'), /done\(\{ status: timedOut \? TIMED_OUT_STATUS : \(code \?\? 1\), timedOut, stalled, linedMs: lined \}\)/)
})

test('決まりとスキルに、順番を待つ実行・待たない実行と、申告のないテストの止まり方が書いてある', () => {
  const rules = read('CLAUDE.md')
  assert.match(rules, /実際に流す重いテストの前回の時間の合計が10分をこえる実行/)
  assert.match(rules, /⏩ 重いテスト N本（見込み 約M秒）は少ないので、機械全体の順番を待たずに流す/)
  assert.match(rules, /確認のテストは機械全体の順番を待たない/)
  assert.match(rules, /申告のないテストは、テストの道具が流したその場で落とす/)
  assert.match(rules, /`readsNoFiles`/)
  assert.match(rules, /`leftAfterBig`/)
  // 前の決まり（重いテストを1本でも流せば順番を待つ）が残っていない。
  assert.doesNotMatch(rules, /重いテストを控えで済まずに実際に流すときだけ、そのテストが順番を待つ/)
  assert.doesNotMatch(rules, /を取るのは、ブラウザ・開発サーバーを使う重いテストを実際に流すときだけ。/)
  const watch = read('.claude/skills/watch-audit/SKILL.md')
  assert.match(watch, /流す重いテストの前回の時間の合計が10分をこえる/)
  assert.match(watch, /小さな変更なのに順番待ちが出たら、流し直した理由の欄で/)
  assert.doesNotMatch(watch, /順番を取るのは重いテスト（ブラウザ・開発サーバー）を実際に流すときだけで/)
})

test('大きい画面テストの見込み（7,000MB など）は測りまちがいではない：ページ1枚が約0.8〜0.9GB で、4枚並べ、開発サーバーが約1GB', () => {
  const big = ledger.measured.bigTest
  assert.equal(big.pages, 4)
  assert.equal(big.pageMb.length, big.pages)
  for (const mb of big.pageMb) assert.ok(mb > 700 && mb < 1000, `ページ1枚 ${mb}MB`)
  for (const mb of big.nodeWithDevServerMb) assert.ok(mb > 900 && mb < 1300, `開発サーバーを持つ node ${mb}MB`)
  // 動いている実物の合計（3回）は、実測の最大より小さく、ページ4枚と node の分でほとんどを占める。
  for (const total of big.nowTotalMb) assert.ok(total > 4000 && total <= big.measuredMaxMb, `合計 ${total}MB`)
  assert.ok(big.pageMb.reduce((sum, mb) => sum + mb, 0) + big.nodeWithDevServerMb[2] > 0.9 * big.nowTotalMb[2])
  // 見込みは、実測の最大に1割足して100MB 単位に切り上げた値。
  assert.equal(Math.ceil(big.measuredMaxMb * 1.1 / 100) * 100, big.estimateMb)
  assert.equal(Math.ceil(big.tableMaxMb['tests/junior-social-science-screens.test.mjs'] * 1.1 / 100) * 100, 7000)
  const table = JSON.parse(read('scripts/test-cache/memory-measured.json'))
  for (const [file, mb] of Object.entries(big.tableMaxMb)) assert.equal(table[file], mb, file)
})

test('直したあとの実測：依頼を閉じるときは、小さな変更の監査の時間と順番待ちの数字が台帳にある', () => {
  if (ledger.status !== 'done') return
  const after = ledger.measured.after
  assert.ok(after, '直したあとの実測がない')
  assert.match(after.shipped, /^[0-9a-f]{40}$/)
  // 依頼台帳だけを変えた監査：重いテストは流れず、順番を待たない。
  assert.equal(after.ledgerOnlyRun.lockWaitSeconds, 0)
  assert.deepEqual(after.ledgerOnlyRun.heavyRan, [])
  assert.ok(after.ledgerOnlyRun.seconds < ledger.measured.before.ledgerOnlyRun.seconds / 4)
})
