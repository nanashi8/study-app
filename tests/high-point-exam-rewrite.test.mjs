// 高校の6冊（社会4冊・物理・化学）の要点の本文を、共通テストの出方に合わせて書き直した記録を守る
// （requests/2026-12-06-high-point-exam-rewrite.json の bodies-rewritten・exam-items-covered・exam-forms・adds-merged）。
// 2026-12-06 利用者「要点の本文を共通テストの出方に合わせて書き直しなさい。」
import assert from 'node:assert/strict'
import test from 'node:test'
import { readRewrite, rewriteProblems, rewriteUnits, sentencesOf } from '../scripts/checks/high-point-exam-rewrite.mjs'

test('6冊の全要点の本文が書き直す前とちがい、読んだ記録・理由の文・見分け方の文・出方の項目がそろっている', () => {
  assert.deepEqual(rewriteProblems(), [])
})

test('6冊の203単元・1,145要点のどれにも、書き足した文が残っていない', () => {
  const units = rewriteUnits()
  assert.equal(units.length, 203)
  const points = units.flatMap((unit) => unit.points)
  assert.equal(points.length, 1145)
  assert.deepEqual(points.filter((point) => point.add.length).length, 0)
})

test('理由の文と見分け方の文は、要点の本文の別々の文である', () => {
  const ledger = readRewrite()
  for (const unit of rewriteUnits()) {
    unit.points.forEach((point, index) => {
      const record = ledger.units[unit.id].points[index]
      const sentences = sentencesOf(point.body)
      assert.ok(sentences.includes(record.why), `${unit.id} 要点${index + 1} の理由の文`)
      assert.ok(sentences.includes(record.tell), `${unit.id} 要点${index + 1} の見分け方の文`)
      assert.notEqual(record.why, record.tell, `${unit.id} 要点${index + 1}`)
    })
  }
})
