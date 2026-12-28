// 高校の6冊を、令和7・8年度の共通テスト本試験（評価用の8回）で採点した見込み点（2026-12-05、依頼台帳
// requests/2026-12-04-high-school-common-test-100.json の exam-measure）。利用者「高校理科社会は共通一次で100点狙えるように
// なったか？」「ダウンロードして確認しなさい」。この8回からは問題も語句も作らない。
// 台帳に全小問が書いてあり（配点の合計100点・形・資料の型・単元・正解）、作業前の見込み点と小問の指紋が押してあり、小問の
// 中身が変わっていないこと。測った見込み点と満点でない小問とその理由が、今の中身で測ったものと一致し（中身を変えて点が
// 動いたら --stamp-measured で押し直す）、作業前より下がっていないこと。見込み点は要る語・図の問題・計算の問題がアプリに
// あるかを数えたもので、実際の得点ではない。90点以上の確認は node scripts/checks/high-common-test-score.mjs --min 90。
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  highItemsFingerprint, highLedgerProblems, highMeasuredRecord, highScores, readHighScore,
} from '../scripts/checks/high-common-test-score.mjs'

const EXAMS = ['r8-geo', 'r7-geo', 'r8-jhs', 'r7-jhs', 'r8-phy', 'r7-phy', 'r8-chm', 'r7-chm']

test('評価用の8回の全小問が台帳にあり、作業前の見込み点と小問の指紋が押してある', () => {
  const ledger = readHighScore()
  assert.deepEqual(Object.keys(ledger.exams), EXAMS)
  assert.deepEqual(highLedgerProblems(ledger), [])
  // 解答番号の数（2つの番号で1つの答えになる「16-17」「18-20」は1つに数える）。
  assert.deepEqual(Object.fromEntries(Object.entries(ledger.exams).map(([id, exam]) => [id, exam.items.length])),
    { 'r8-geo': 30, 'r7-geo': 30, 'r8-jhs': 33, 'r7-jhs': 33, 'r8-phy': 22, 'r7-phy': 24, 'r8-chm': 33, 'r7-chm': 32 })
  for (const exam of Object.values(ledger.exams)) {
    assert.match(exam.url, /^https:\/\/www\.dnc\.ac\.jp\//)
    assert.match(exam.answerUrl, /^https:\/\/www\.dnc\.ac\.jp\//)
  }
  assert.equal(ledger.baseline?.fingerprint, highItemsFingerprint(ledger), '小問の中身が、作業前に押した指紋から変わっている')
  assert.deepEqual(Object.keys(ledger.baseline.scores), EXAMS)
})

test('測った見込み点と、満点でない小問とその理由が台帳に書いてあり、今の中身と一致する', () => {
  const ledger = readHighScore()
  assert.ok(ledger.measured?.note?.length >= 40, '測った時と条件の説明がない')
  const { scores, misses } = highMeasuredRecord(highScores(ledger))
  assert.deepEqual(ledger.measured.scores, scores)
  assert.deepEqual(ledger.measured.misses, misses)
  for (const [id, rows] of Object.entries(misses)) for (const row of rows) assert.ok(row[3]?.length >= 4, `${id} ${row[0]}: 理由がない`)
})

// 依頼台帳 requests/2026-12-04-high-school-common-test-100.json の exam-90。前は道具（--min 90）で確かめるだけで、テストの形で
// なかったので、条件が全部済んでも依頼を閉じられず、22日開いたままだった（2026-12-28、requests/2026-12-28-queue-wait-defects.json）。
test('評価用の8回のどれも、見込み点が90点以上', () => {
  const low = Object.entries(highScores(readHighScore())).filter(([, score]) => score.total < 90).map(([id, score]) => `${id}: ${score.total}点`)
  assert.deepEqual(low, [])
})

test('8回のどれも、見込み点が作業前より下がっていない', () => {
  const ledger = readHighScore()
  const lower = Object.entries(highScores(ledger)).filter(([id, score]) => score.total < ledger.baseline.scores[id]).map(([id, score]) => `${id}: ${score.total}点`)
  assert.deepEqual(lower, [])
})
