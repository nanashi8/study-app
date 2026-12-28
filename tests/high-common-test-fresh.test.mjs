// 汚染のない見込み点：本試験8回の改善（exam-90）を終えてから初めて読んだ、令和7・8年度の共通テスト追試験8回の台帳
// （2026-12-05、requests/2026-12-04-high-school-common-test-100.json の exam-fresh）。利用者「90点を取れていない科目を改善しなさい。」
// この8回からは問題も語句も作らない。台帳に全小問が書いてあり（配点の合計100点・形・資料の型・単元・正解）、作業前の見込み点と
// 小問の指紋が押してあり、小問の中身が変わっていないこと。測った見込み点と満点でない小問とその理由が、今の中身で測ったものと
// 一致すること（中身を変えて点が動いたら --fresh --stamp-measured で押し直す）。見込み点は実際の得点ではない。
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  HIGH_FRESH_PATH, highItemsFingerprint, highLedgerProblems, highMeasuredRecord, highScores, readHighScore,
} from '../scripts/checks/high-common-test-score.mjs'

const EXAMS = ['t8-geo', 't7-geo', 't8-jhs', 't7-jhs', 't8-phy', 't7-phy', 't8-chm', 't7-chm']

test('追試験8回の全小問が台帳にあり、作業前の見込み点と小問の指紋が押してある', () => {
  const ledger = readHighScore(HIGH_FRESH_PATH)
  assert.deepEqual(Object.keys(ledger.exams), EXAMS)
  assert.deepEqual(highLedgerProblems(ledger), [])
  // 解答番号の数（2つの番号で1つの答えになる「20-21」は1つに数える）。
  assert.deepEqual(Object.fromEntries(Object.entries(ledger.exams).map(([id, exam]) => [id, exam.items.length])),
    { 't8-geo': 30, 't7-geo': 30, 't8-jhs': 33, 't7-jhs': 33, 't8-phy': 22, 't7-phy': 23, 't8-chm': 32, 't7-chm': 31 })
  for (const exam of Object.values(ledger.exams)) {
    assert.match(exam.name, /追試験/)
    assert.match(exam.url, /^https:\/\/www\.dnc\.ac\.jp\//)
    assert.match(exam.answerUrl, /^https:\/\/www\.dnc\.ac\.jp\//)
  }
  assert.equal(ledger.baseline?.fingerprint, highItemsFingerprint(ledger), '小問の中身が、作業前に押した指紋から変わっている')
  assert.deepEqual(Object.keys(ledger.baseline.scores), EXAMS)
})

test('追試験8回の測った見込み点と、満点でない小問とその理由が台帳に書いてあり、今の中身と一致する', () => {
  const ledger = readHighScore(HIGH_FRESH_PATH)
  assert.ok(ledger.measured?.note?.length >= 40, '測った時と条件の説明がない')
  const { scores, misses } = highMeasuredRecord(highScores(ledger))
  assert.deepEqual(ledger.measured.scores, scores)
  assert.deepEqual(ledger.measured.misses, misses)
  for (const [id, rows] of Object.entries(misses)) for (const row of rows) assert.ok(row[3]?.length >= 4, `${id} ${row[0]}: 理由がない`)
})

// 依頼台帳 requests/2026-12-04-high-school-common-test-100.json の fresh-social-90（道具では --fresh --only geo,jhs --min 90）。
test('追試験のうち、社会（地理・歴史）の回はどれも、見込み点が90点以上', () => {
  const social = Object.entries(highScores(readHighScore(HIGH_FRESH_PATH))).filter(([id]) => ['geo', 'jhs'].some((part) => id.includes(part)))
  assert.equal(social.length, 4)
  assert.deepEqual(social.filter(([, score]) => score.total < 90).map(([id, score]) => `${id}: ${score.total}点`), [])
})

test('追試験8回のどれも、見込み点が作業前より下がっていない', () => {
  const ledger = readHighScore(HIGH_FRESH_PATH)
  const lower = Object.entries(highScores(ledger)).filter(([id, score]) => score.total < ledger.baseline.scores[id]).map(([id, score]) => `${id}: ${score.total}点`)
  assert.deepEqual(lower, [])
})
