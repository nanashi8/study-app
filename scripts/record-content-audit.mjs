#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { envMs, runWithDeadline, TIMED_OUT_STATUS, withoutSystemCa } from './test-cache/deadline.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

// --full：全テストを流す。ふだんは変更に関係するテストだけ（読むファイルが前回の合格から変わったテスト）を流す。
const testArgs = ['scripts/run-tests.mjs', ...(process.argv.includes('--full') ? ['--full'] : [])]

const MINUTE = 60 * 1000
const LEDGER = path.join(ROOT, 'scripts/content-audit-ledger.mjs')
const LEDGER_FILE = path.join(ROOT, 'docs/audits/content-audit-ledger.json')
const ledgerHash = () => (existsSync(LEDGER_FILE) ? createHash('sha256').update(readFileSync(LEDGER_FILE)).digest('hex') : '')

// 台帳を書き直す段のあと、台帳が変わっていたら、台帳を読むテストを流し直す段（変わったテストだけ流れる）。
// テストは台帳を書き直す前に流れるので、書き直した台帳を読むテスト（件数の固定値など）は確かめられていなかった。
// 2026-12-10、英作文のテーマ別を14題→21題にしたコミットが、台帳の固定値のテストを落としたまま main に入り、
// ほかの全セッションの全教材監査が落ちた（requests/2026-12-10-ship-tool-health.json）。
export const RETEST_AFTER_LEDGER = { command: process.execPath, args: ['scripts/run-tests.mjs'], timeoutMs: 60 * MINUTE }

// 全工程。どの段にも時間切れがある（固まった段を失敗にして、子・孫を止め、順番を手放す。scripts/test-cache/deadline.mjs）。
// 2026-11-11、テストの段が開始3秒で固まり、7時間そのままだった。時間は、ふだんの長さ（テストは全部流して約30分、check:content は約90秒、ビルドは数秒）の数倍。
// テストのファイル1つずつの固まりは、テストを流す道具（run-tests.mjs）が5分で止める。
export const AUDIT_STEPS = [
  { command: process.execPath, args: testArgs, timeoutMs: 60 * MINUTE },
  { command: 'npm', args: ['run', 'check:content'], timeoutMs: 20 * MINUTE },
  { command: 'npm', args: ['exec', '--', 'vite', 'build'], timeoutMs: 10 * MINUTE },
  { command: 'npm', args: ['run', 'audit:dist'], timeoutMs: 10 * MINUTE },
  { command: 'git', args: ['diff', '--check'], timeoutMs: 5 * MINUTE },
  { command: process.execPath, args: [LEDGER, '--write'], timeoutMs: 10 * MINUTE, quiet: true },
  { command: process.execPath, args: [LEDGER], timeoutMs: 10 * MINUTE, quiet: true },
]

async function main() {
  // 最初に機械全体の順番を取らない。順番を取るのは、テストの段（run-tests.mjs）が重いテストを実際に流すときだけ。
  // check:content・ビルド・台帳の段は、ほかのセッションの監査と並べて流す（2026-12-10、全監査が最初から順番を持ち、
  // 62回の待ちで合計755分・最長78分待っていた。scripts/test-cache/lock.mjs）。段ごとの時間を最後にまとめて出す。
  const auditStartedAt = Date.now()
  const timings = []
  const elapsed = (from) => `${Math.round((Date.now() - from) / 1000)}秒`
  process.on('exit', () => {
    if (timings.length) console.log(`\n⏱ 全教材監査の時間：${timings.join('・')}・合計 ${elapsed(auditStartedAt)}`)
  })

  const steps = [...AUDIT_STEPS]
  let ledgerBefore = null
  for (let index = 0; index < steps.length; index++) {
    const { command, args, timeoutMs, quiet } = steps[index]
    const writesLedger = args[0] === LEDGER && args.includes('--write')
    if (writesLedger) ledgerBefore = ledgerHash()
    const shown = `${command === process.execPath ? 'node' : command} ${args.map((arg) => path.relative(ROOT, arg) && !path.relative(ROOT, arg).startsWith('..') && path.isAbsolute(arg) ? path.relative(ROOT, arg) : arg).join(' ')}`
    if (!quiet) console.log(`\n▶ ${shown}`)
    const stepStartedAt = Date.now()
    const { status, timedOut } = await runWithDeadline(command, args, {
      cwd: ROOT,
      env: withoutSystemCa(),
      label: shown,
      timeoutMs: envMs('STUDY_APP_AUDIT_STEP_TIMEOUT_MS', timeoutMs),
      pollMs: envMs('STUDY_APP_STALL_POLL_MS', undefined),
    })
    if (!quiet) timings.push(`${args.find((arg) => !arg.startsWith('-') && arg !== 'run' && arg !== 'exec') ?? command} ${elapsed(stepStartedAt)}`)
    if (status !== 0) {
      console.error(`\n❌ 全教材監査を中止: ${shown} (${timedOut ? '時間切れ・' : ''}exit ${status})`)
      // process.exit は呼ばない（Node 25 は終了の途中で固まることがある）。ふつうに終わらせる。
      process.exitCode = timedOut ? TIMED_OUT_STATUS : status
      return
    }
    if (writesLedger && ledgerHash() !== ledgerBefore) {
      console.log('\n▶ 監査台帳が変わったので、台帳を読むテストを流し直す')
      steps.splice(index + 1, 0, RETEST_AFTER_LEDGER)
    }
  }

  console.log('\n✅ 全教材監査と台帳記録が完了しました')
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main()
