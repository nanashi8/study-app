// 評価用の理科の入試9回の厳しい見込み点（2026-12-03 からは、新しい評価用の4回 tests/junior-science-heldout2.test.mjs に替えて問題作りの側へ回した）（依頼台帳 requests/2026-12-02-choice-match-science-100.json の
// science-heldout-baseline と science-heldout-score）。この9回からは問題も語句も作らない。
// 台帳に全小問が書いてあり（配点の合計100点・形・資料の型・単元）、作業前の見込み点と小問の指紋が押してあり、小問の中身が
// 変わっていないこと。作業後に測った見込み点と満点でない小問とその理由が、今の中身で測ったものと一致し（中身を変えて点が
// 動いたら --stamp-measured で押し直す）、作業前より下がっていないこと。見込み点は要る語・問題の形がアプリにあるかを数えた
// もので、実際の得点ではない。90点以上の確認は node scripts/checks/junior-science-heldout.mjs --min 90。
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  readScienceHeldout, scienceCorpus, scienceHeldoutScores, scienceItemCredit, scienceItemsFingerprint, scienceLedgerProblems, scienceMeasuredRecord,
} from '../scripts/checks/junior-science-heldout.mjs'

const EXAMS = ['saitama-r6', 'saitama-r6t', 'saitama-r7', 'saitama-r7t', 'saitama-r8', 'wakayama-r6', 'wakayama-r7', 'wakayama-r8', 'aomori-r8']

test('評価用の9回の全小問が台帳にあり、作業前の見込み点と小問の指紋が押してある', () => {
  const ledger = readScienceHeldout()
  assert.deepEqual(Object.keys(ledger.exams), EXAMS)
  assert.deepEqual(scienceLedgerProblems(ledger), [])
  assert.equal(Object.values(ledger.exams).reduce((sum, exam) => sum + exam.items.length, 0), 287)
  assert.equal(ledger.baseline?.fingerprint, scienceItemsFingerprint(ledger), '小問の中身が、作業前に押した指紋から変わっている')
  assert.deepEqual(Object.keys(ledger.baseline.scores), EXAMS)
})

test('作業後に測った見込み点と、満点でない小問とその理由が台帳に書いてあり、今の中身と一致する', () => {
  const ledger = readScienceHeldout()
  assert.ok(ledger.measured?.note?.length >= 40, '測った時と条件の説明がない')
  const { scores, misses } = scienceMeasuredRecord(scienceHeldoutScores(ledger))
  assert.deepEqual(ledger.measured.scores, scores)
  assert.deepEqual(ledger.measured.misses, misses)
  for (const [id, rows] of Object.entries(misses)) for (const row of rows) assert.ok(row[3]?.length >= 4, `${id} ${row[0]}: 理由がない`)
})

test('9回のどれも、作業後の見込み点が作業前より下がっていない', () => {
  const ledger = readScienceHeldout()
  const lower = Object.entries(scienceHeldoutScores(ledger)).filter(([id, score]) => score.total < ledger.baseline.scores[id]).map(([id, score]) => `${id}: ${score.total}点`)
  assert.deepEqual(lower, [])
})

test('前の9回は問題作りの側へ回し、満点でない小問の話題をすべて埋めた（作図の小問は、アプリが線を引かせないので半分が上限）', () => {
  const ledger = readScienceHeldout()
  const corpus = scienceCorpus()
  const short = Object.entries(ledger.exams).flatMap(([id, exam]) => exam.items
    .filter((item) => item.form !== 'draw')
    .map((item) => [id, item.no, ...scienceItemCredit(item, corpus)])
    .filter(([, , credit]) => credit < 1)
    .map(([examId, no, credit, why]) => `${examId} ${no}: ${credit} ${why}`))
  assert.deepEqual(short, [])
})
