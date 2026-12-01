// 評価用の入試5回で中学の社会の見込み点を数える（依頼台帳 requests/2026-12-01-junior-social-80.json の heldout-baseline・heldout-80）。
// 台帳 docs/audits/junior-social-heldout-score.json の小問は作業前に指紋を押してあり、あとから書きかえない。
// 見込み点は、要る語や話題がアプリにあるかを数えたもので、生徒が実際に取れる点ではない。
import test from 'node:test'
import assert from 'node:assert/strict'
import { heldoutScores, itemsFingerprint, readHeldout } from '../scripts/checks/junior-social-heldout.mjs'

const ledger = readHeldout()

test('評価用の入試5回・168小問を、配点100点ずつで台帳に持ち、作業前の見込み点と小問の指紋が残っている', () => {
  assert.deepEqual(Object.keys(ledger.exams), ['saitama-r7', 'saitama-r7t', 'saitama-r8', 'wakayama-r7', 'aomori-r7'])
  assert.equal(Object.values(ledger.exams).reduce((sum, exam) => sum + exam.items.length, 0), 168)
  for (const [id, exam] of Object.entries(ledger.exams)) assert.equal(exam.items.reduce((sum, item) => sum + item.points, 0), 100, id)
  assert.equal(ledger.baseline.fingerprint, itemsFingerprint(ledger), '小問を作業前から書きかえていない')
  assert.deepEqual(ledger.baseline.scores, { 'saitama-r7': 61.5, 'saitama-r7t': 51, 'saitama-r8': 65, 'wakayama-r7': 64.8, 'aomori-r7': 56.3 })
})

test('5回のどれも、作業後の見込み点が80点以上', () => {
  for (const [id, score] of Object.entries(heldoutScores(ledger))) assert.ok(score.total >= 80, `${id}: ${score.total}点`)
})

test('5回のどれも、残りの穴を埋めたあとの見込み点が100点（依頼台帳 requests/2026-12-01-junior-social-100.json の first-set-gaps）', () => {
  const below = Object.entries(heldoutScores(ledger)).filter(([, score]) => score.total < 100).map(([id, score]) => `${id}: ${score.total}点`)
  assert.deepEqual(below, [])
})
