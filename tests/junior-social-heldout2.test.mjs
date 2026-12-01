// 新しい評価用の入試6回の、資料の型まで見る厳しい見込み点（依頼台帳 requests/2026-12-01-junior-social-100.json の heldout2-score）。
// この6回からは問題も語句も作らないので、作業後に測った見込み点と、満点でない小問とその理由を台帳の measured に残す。
// 今の中身で測った点と満点でない小問が、台帳の measured と一致すること（中身を変えて点が動いたら --stamp-measured で押し直す）と、
// 作業前の見込み点より下がっていないことを確かめる。見込み点は要る語・資料の型の問題がアプリにあるかを数えたもので、実際の得点ではない。
// 90点以上という目標の確認は node scripts/checks/junior-social-heldout2.mjs --min 90 で行う。
import test from 'node:test'
import assert from 'node:assert/strict'
import { heldoutScores2, measuredRecord, readHeldout2 } from '../scripts/checks/junior-social-heldout2.mjs'

test('作業後に測った見込み点と、満点でない小問とその理由が台帳に書いてあり、今の中身と一致する', () => {
  const ledger = readHeldout2()
  assert.ok(ledger.measured?.note?.length >= 40, '測った時と条件の説明がない')
  const { scores, misses } = measuredRecord(heldoutScores2(ledger))
  assert.deepEqual(ledger.measured.scores, scores)
  assert.deepEqual(ledger.measured.misses, misses)
  for (const [id, rows] of Object.entries(misses)) for (const row of rows) assert.ok(row[3]?.length >= 4, `${id} ${row[0]}: 理由がない`)
})

test('6回のどれも、作業後の見込み点が作業前より下がっていない', () => {
  const ledger = readHeldout2()
  const lower = Object.entries(heldoutScores2(ledger)).filter(([id, score]) => score.total < ledger.baseline.scores[id]).map(([id, score]) => `${id}: ${score.total}点`)
  assert.deepEqual(lower, [])
})
