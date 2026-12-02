// 新しい評価用の理科の入試4回（秋田 令和7・8年度、静岡 令和7・8年度）の厳しい見込み点（依頼台帳
// requests/2026-12-02-choice-match-science-100.json の science-heldout2-baseline と science-heldout2-score）。
// 前の評価用9回を問題作りの側へ回したので、その代わりに測る。この4回からは問題も語句も作らない。
// 台帳 docs/audits/junior-science-heldout2-score.json に全小問が書いてあり（配点の合計100点・形・資料の型・単元）、穴を埋める前の
// 見込み点と小問の指紋が押してあり、小問の中身が変わっていないこと。測った見込み点と満点でない小問とその理由が、今の中身で測った
// ものと一致し（中身を変えて点が動いたら --second --stamp-measured で押し直す）、穴を埋める前より下がっていないこと。
// 道具は scripts/checks/junior-science-heldout.mjs --second。
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  SCIENCE_HELDOUT2_PATH, readScienceHeldout, scienceHeldoutScores, scienceItemsFingerprint, scienceLedgerProblems, scienceMeasuredRecord,
} from '../scripts/checks/junior-science-heldout.mjs'

const EXAMS = ['akita-r7', 'akita-r8', 'shizuoka-r7', 'shizuoka-r8']
const read = () => readScienceHeldout(SCIENCE_HELDOUT2_PATH)

test('新しい評価用の4回の全小問が台帳にあり、穴を埋める前の見込み点と小問の指紋が押してある', () => {
  const ledger = read()
  assert.deepEqual(Object.keys(ledger.exams), EXAMS)
  assert.deepEqual(scienceLedgerProblems(ledger), [])
  assert.equal(Object.values(ledger.exams).reduce((sum, exam) => sum + exam.items.length, 0), 132)
  assert.equal(ledger.baseline?.fingerprint, scienceItemsFingerprint(ledger), '小問の中身が、穴を埋める前に押した指紋から変わっている')
  assert.deepEqual(Object.keys(ledger.baseline.scores), EXAMS)
})

test('測った見込み点と、満点でない小問とその理由が台帳に書いてあり、今の中身と一致する', () => {
  const ledger = read()
  assert.ok(ledger.measured?.note?.length >= 40, '測った時と条件の説明がない')
  const { scores, misses } = scienceMeasuredRecord(scienceHeldoutScores(ledger))
  assert.deepEqual(ledger.measured.scores, scores)
  assert.deepEqual(ledger.measured.misses, misses)
  for (const [id, rows] of Object.entries(misses)) for (const row of rows) assert.ok(row[3]?.length >= 4, `${id} ${row[0]}: 理由がない`)
})

test('4回のどれも、見込み点が穴を埋める前より下がっていない', () => {
  const ledger = read()
  const lower = Object.entries(scienceHeldoutScores(ledger)).filter(([id, score]) => score.total < ledger.baseline.scores[id]).map(([id, score]) => `${id}: ${score.total}点`)
  assert.deepEqual(lower, [])
})
