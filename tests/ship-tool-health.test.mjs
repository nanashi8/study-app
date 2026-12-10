// 編集から公開までが進まない原因を道具から取り除き、道具の不具合と main の壊れを検知する
// （requests/2026-12-10-ship-tool-health.json、記録は docs/audits/edit-flow-obstacles-2026-12-10.md）。
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { after, test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { AUDIT_STEPS, RETEST_AFTER_LEDGER } from '../scripts/record-content-audit.mjs'
import { failedFromLog, originCheck, readRuns, recordRun, shippedBlobs, toolHealthNotice, toolVersion } from '../scripts/checks/tool-health.mjs'
import { runWithDeadline, stallWatcher } from '../scripts/test-cache/deadline.mjs'

const made = []
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })))
const temp = () => {
  const dir = mkdtempSync(join(tmpdir(), 'study-app-ship-health-'))
  made.push(dir)
  return dir
}
const HOUR = 60 * 60 * 1000

test('全教材監査の中身と、今日の障害の数え・改善策を記録に書いた', () => {
  const doc = readFileSync('docs/audits/edit-flow-obstacles-2026-12-10.md', 'utf8')
  // 全7段を書いている。
  for (const step of ['run-tests', 'check:content', 'vite build', 'audit:dist', 'git diff --check', '台帳の書き直し', '台帳の確認']) assert.match(doc, new RegExp(step.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), step)
  assert.equal(AUDIT_STEPS.length, 7)
  for (const heading of ['## 全教材監査がしていること', '## 今日の公開の道具の結果', '## 障害と直したこと', '## 道具の不具合の検知', '## 残る障害と改善策']) assert.ok(doc.includes(heading), heading)
})

test('同じ作業場所で公開の道具が2つ動かない：2つ目は始めずに止め、理由を出す', () => {
  const work = temp()
  // 生きている処理（このテスト）が作業場所を使っている形にする。
  writeFileSync(join(work, '.ship.pid'), String(process.pid))
  const result = spawnSync('bash', ['scripts/ship-from-clone.sh', '-w', work, '-m', 'x', 'package.json'], {
    encoding: 'utf8', env: { ...process.env, STUDY_APP_SHIP_RUNS: join(work, 'runs.jsonl') },
  })
  assert.equal(result.status, 1)
  assert.match(result.stdout, /同じ作業場所（.*）で公開の道具がもう動いている（pid \d+）/)
  assert.ok(!existsSync(join(work, 'ship-clone')), 'clone を作り始めた')
  // 持ち主が消えた印は取り上げて進む（ここでは使い方の誤りで止まるところまで進むことを見る）。
  writeFileSync(join(work, '.ship.pid'), '999999')
  const next = spawnSync('bash', ['scripts/ship-from-clone.sh', '-w', work, '-m', 'x', 'no-such-file-for-test'], {
    encoding: 'utf8', env: { ...process.env, STUDY_APP_SHIP_RUNS: join(work, 'runs.jsonl') },
  })
  assert.match(next.stdout, /ファイルが見つからない：no-such-file-for-test/)
  assert.ok(!existsSync(join(work, '.ship.pid')), '終わっても作業場所の印が残った')
  // 使い方の誤りは記録しない（道具の働きではない）。
  assert.deepEqual(readRuns(join(work, 'runs.jsonl')), [])
})

test('公開の道具の終わり方は、どれも記録の種類を持ち、道具の不具合は tool になる', () => {
  const source = readFileSync('scripts/ship-from-clone.sh', 'utf8')
  // fail の呼び出しは、すべて種類を渡すか、監査・確認の失敗（自分の変更＝既定の change）。
  const calls = [...source.matchAll(/fail "([^"]+)"( [a-z-]+| "\$extra")?/g)]
  assert.ok(calls.length >= 20, calls.length)
  for (const [, message] of calls.filter(([, , kind]) => !kind)) {
    assert.match(message, /commit の前の確認が通らない|全教材監査が通らない/, `種類のない fail：${message}`)
  }
  for (const message of ['clone できない', 'clone へ移れない', '作業ツリーへ戻れない', 'npm ci が通らない', '3回やり直しても push できない', '監査が渡していないファイルを変えた']) {
    assert.match(source, new RegExp(`fail "${message}[^"]*"[^\\n]* tool`), message)
  }
  assert.match(source, /record success "公開まで通った"/)
})

test('知らせ：今の道具の版の不具合は【道具の不具合】に出て、道具を直す（版が変わる）と消える', () => {
  const runs = join(temp(), 'runs.jsonl')
  const now = Date.now()
  recordRun({ kind: 'tool', reason: 'clone できない', toolVersion: toolVersion(), work: '/w1', at: now - HOUR }, runs)
  recordRun({ kind: 'tool', reason: 'clone できない', toolVersion: toolVersion(), work: '/w2', at: now - 1000 }, runs)
  recordRun({ kind: 'tool', reason: '前の版の不具合', toolVersion: 'old-version', at: now - 1000 }, runs)
  recordRun({ kind: 'change', reason: '自分の変更で落ちた', toolVersion: toolVersion(), at: now - 1000 }, runs)
  const notice = toolHealthNotice({ path: runs, now })
  assert.match(notice, /【道具の不具合】今の道具の版で、公開の道具が道具の不具合で 2回 止まった/)
  assert.match(notice, /- clone できない（2回・最後 .*・\/w2/)
  assert.doesNotMatch(notice, /前の版の不具合|自分の変更で落ちた/)
  // 12時間より古い記録は出さない。
  assert.equal(toolHealthNotice({ path: runs, now: now + 13 * HOUR }), '')
})

test('知らせ：main の壊れは【main が壊れている】に出て、そのあと公開が通れば消える', () => {
  const runs = join(temp(), 'runs.jsonl')
  const now = Date.now()
  recordRun({ kind: 'success', reason: '公開まで通った', at: now - 2 * HOUR }, runs)
  recordRun({ kind: 'main-broken', reason: '全教材監査が通らない', origin: '5547cd717163', failed: ['tests/content-audit-ledger.test.mjs'], at: now - HOUR }, runs)
  assert.match(toolHealthNotice({ path: runs, now }), /【main が壊れている】origin\/main（5547cd71）だけで落ちるもの.*tests\/content-audit-ledger\.test\.mjs/)
  recordRun({ kind: 'success', reason: '公開まで通った', at: now - 1000 }, runs)
  assert.equal(toolHealthNotice({ path: runs, now }), '')
})

test('知らせは、利用者の発言ごとのフックで全セッションに出る', () => {
  const runs = join(temp(), 'runs.jsonl')
  recordRun({ kind: 'tool', reason: 'テストのための道具の不具合', toolVersion: toolVersion(), work: '/w' }, runs)
  const result = spawnSync(process.execPath, ['scripts/check-requests.mjs', '--prompt'], {
    input: JSON.stringify({ session_id: 'test-session' }), encoding: 'utf8', env: { ...process.env, STUDY_APP_SHIP_RUNS: runs },
  })
  assert.match(result.stdout, /【道具の不具合】.*テストのための道具の不具合/)
})

test('監査の記録から、落ちた段・落ちたテストのファイル・固まったことを読む', () => {
  const log = [
    '✖ 全教材監査台帳は26カテゴリの母数を保持する (6ms)',
    'test at tests/content-audit-ledger.test.mjs:11:1',
    '✖ tests/test-lock-queue.test.mjs (10628ms)',
    '❌ 全教材監査を中止: node scripts/run-tests.mjs (exit 1)',
  ].join('\n')
  assert.deepEqual(failedFromLog(log), { step: 'node scripts/run-tests.mjs', files: ['tests/content-audit-ledger.test.mjs', 'tests/test-lock-queue.test.mjs'], hung: false })
  assert.equal(failedFromLog('❌ tests/x.test.mjs が固まった（CPU が 300秒 動かない）ので止めた').hung, true)
})

// 小さな git のリポジトリ：origin/main にあたる HEAD のテストと、写した変更。
function repoWith(headBody, changedBody) {
  const dir = temp()
  mkdirSync(join(dir, 'tests'))
  writeFileSync(join(dir, 'tests', 'a.test.mjs'), headBody)
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], { cwd: dir, env: Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_'))) })
  git('init', '-q')
  git('add', '-A')
  git('commit', '-q', '-m', 'origin')
  writeFileSync(join(dir, 'tests', 'a.test.mjs'), changedBody)
  writeFileSync(join(dir, 'new-file.txt'), 'copied')
  return dir
}
const PASS = "import test from 'node:test'; test('a', () => {})\n"
const FAIL = "import test from 'node:test'; test('a', () => { throw new Error('落ちる') })\n"
const LOG = 'test at tests/a.test.mjs:1:1\n❌ 全教材監査を中止: node scripts/run-tests.mjs (exit 1)\n'

test('落ちたテストが写す前の origin/main でも落ちれば main の壊れ、通れば自分の変更。写したファイルは元に戻る', () => {
  const broken = repoWith(FAIL, FAIL)
  assert.equal(originCheck(LOG, { cwd: broken }).verdict, 'main-broken')
  assert.equal(readFileSync(join(broken, 'new-file.txt'), 'utf8'), 'copied')
  const mine = repoWith(PASS, FAIL)
  const verdict = originCheck(LOG, { cwd: mine })
  assert.equal(verdict.verdict, 'change')
  assert.deepEqual(verdict.failed, ['tests/a.test.mjs'])
  assert.equal(readFileSync(join(mine, 'tests', 'a.test.mjs'), 'utf8'), FAIL)
  // 固まったときは道具の不具合。
  assert.equal(originCheck('❌ x が固まった（CPU が 300秒 動かない）ので止めた', { cwd: mine }).verdict, 'tool')
})

test('全教材監査は台帳を書き直して台帳が変わったら、台帳を読むテストを流し直す', () => {
  const source = readFileSync('scripts/record-content-audit.mjs', 'utf8')
  assert.deepEqual(RETEST_AFTER_LEDGER.args, ['scripts/run-tests.mjs'])
  assert.match(source, /if \(writesLedger && ledgerHash\(\) !== ledgerBefore\) \{[\s\S]{0,200}steps\.splice\(index \+ 1, 0, RETEST_AFTER_LEDGER\)/)
  // 台帳を書き直す段は、テストの段よりあと。
  const ledgerStep = AUDIT_STEPS.findIndex(({ args }) => args.includes('--write'))
  const testStep = AUDIT_STEPS.findIndex(({ args }) => args.some((arg) => /run-tests\.mjs$/.test(arg)))
  assert.ok(testStep < ledgerStep)
})

test('順番待ちの列に並んでいる処理は、固まりの見張りが止めない（ほかの処理は止める）', () => {
  const pick = (row) => row.command
  const table = [{ pid: 10, ppid: 1, cpu: 1, command: 'waiting' }, { pid: 20, ppid: 1, cpu: 1, command: 'idle' }]
  const watch = stallWatcher({ pick, idleMs: 1000, maxMs: 5000, waiting: () => new Set([10]) })
  watch(table, 1, 0)
  const stalled = watch(table, 1, 10_000).map((found) => found.name)
  assert.deepEqual(stalled, ['idle'])
})

test('順番待ちの列にいた時間は、時間切れに数えない（並んだあと流れて通る）', async () => {
  const dir = temp()
  const lockDir = join(dir, 'lock')
  const before = process.env.STUDY_APP_TEST_LOCK_DIR
  process.env.STUDY_APP_TEST_LOCK_DIR = lockDir
  try {
    // このテストの処理が順番を持ち、子が並ぶ。子は順番を取れたらすぐ終わる。
    mkdirSync(lockDir)
    writeFileSync(join(lockDir, 'owner.json'), JSON.stringify({ pid: process.pid, label: 'テストが持つ順番', cwd: dir, at: Date.now() }))
    const script = `import { acquireTestLock } from ${JSON.stringify(pathToFileURL(resolve('scripts/test-cache/lock.mjs')).href)}\nacquireTestLock('並ぶ子', { log: () => {} })()`
    setTimeout(() => rmSync(lockDir, { recursive: true, force: true }), 2500)
    const env = { ...process.env, STUDY_APP_TEST_LOCK_POLL_MS: '100', STUDY_APP_TEST_LOCK_HELD: '' }
    const result = await runWithDeadline(process.execPath, ['--input-type=module', '-e', script], { env, timeoutMs: 1200, pollMs: 100, log: () => {} })
    assert.deepEqual([result.status, result.timedOut], [0, false])
    // 並んでいない処理は、ふつうに時間切れになる。
    const slow = await runWithDeadline(process.execPath, ['-e', 'setTimeout(() => {}, 5000)'], { timeoutMs: 600, pollMs: 100, log: () => {} })
    assert.equal(slow.timedOut, true)
  } finally {
    if (before === undefined) delete process.env.STUDY_APP_TEST_LOCK_DIR
    else process.env.STUDY_APP_TEST_LOCK_DIR = before
  }
})

test('done の確認の外側の時間切れは、順番を取り上げるまでの時間を見込む', () => {
  const source = readFileSync('scripts/check-requests.mjs', 'utf8')
  assert.match(source, /timeout: timeoutMs \+ LOCK_STALE_MS \+ 60 \* 1000/)
})

test('重ねてぶつかったら、この機械が前に公開した版を元にして重ね直す（手元の HEAD が古いときの誤ったぶつかり）', () => {
  const runs = join(temp(), 'runs.jsonl')
  recordRun({ kind: 'success', reason: '公開まで通った', shipped: { 'a.txt': 'blob-old' }, at: 1 }, runs)
  recordRun({ kind: 'change', reason: '落ちた', at: 2 }, runs)
  recordRun({ kind: 'success', reason: '公開まで通った', shipped: { 'a.txt': 'blob-new', 'b.txt': 'blob-b' }, at: 3 }, runs)
  assert.deepEqual(shippedBlobs('a.txt', runs), ['blob-new', 'blob-old'])
  assert.deepEqual(shippedBlobs('c.txt', runs), [])
  const source = readFileSync('scripts/ship-from-clone.sh', 'utf8')
  assert.match(source, /if ! git merge-file -q "\$merged" "\$best" "\$file"; then[\s\S]*tool-health\.mjs" --shipped "\$file"[\s\S]*git merge-file -q "\$merged" "\$best" "\$file"; then retried=1; break 2; fi[\s\S]*fail "\$file は作業ツリーと origin の両方で同じ所が変わっていて重ならない/)
  assert.match(source, /record success "公開まで通った" "\{\\"sha\\":\\"\$SHA\\",\\"attempts\\":\$attempt,\\"shipped\\":\$shipped\}"/)
})
