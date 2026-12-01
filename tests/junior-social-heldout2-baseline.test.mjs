// 新しい評価用の入試6回の台帳（依頼台帳 requests/2026-12-01-junior-social-100.json の heldout2-baseline）。
// 埼玉 令和6・令和6追検査、青森 令和6・令和8、和歌山 令和6・令和8 の全223小問に、形・配点・要る語・資料の型・単元を持ち、
// 作業前の見込み点と小問の指紋を押してある（あとから小問を書きかえない）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { itemsFingerprint2, ledgerProblems2, readHeldout2 } from '../scripts/checks/junior-social-heldout2.mjs'

const ledger = readHeldout2()

test('評価用の6回・223小問を、配点100点ずつ・資料の型・単元つきで持つ', () => {
  assert.deepEqual(Object.keys(ledger.exams), ['saitama-r6', 'saitama-r6t', 'aomori-r6', 'aomori-r8', 'wakayama-r6', 'wakayama-r8'])
  assert.equal(Object.values(ledger.exams).reduce((sum, exam) => sum + exam.items.length, 0), 223)
  assert.deepEqual(ledgerProblems2(ledger), [])
})

test('作業前の見込み点と小問の指紋が残り、小問を作業前から書きかえていない', () => {
  assert.equal(ledger.baseline.fingerprint, itemsFingerprint2(ledger))
  assert.deepEqual(ledger.baseline.scores, {
    'saitama-r6': 66.5, 'saitama-r6t': 67, 'aomori-r6': 85.5, 'aomori-r8': 70, 'wakayama-r6': 71.5, 'wakayama-r8': 77.8,
  })
})
