import test from 'node:test'
import assert from 'node:assert/strict'

import { copiedFromSheet, fingerprintsOf, gendaiTexts, quotationProblems, readSheetMap } from '../scripts/checks/gendai-reading.mjs'

// 現代文の教材は、表の文（参考書から写した文）をそのまま引用しない（requests/2026-12-04-gendai-reading.json の no-copy-from-sheet）。
// 表の文は置かず、10文字の並びの指紋だけと照らす。

test('教材の全文字列に、表の文と同じ10文字の並びがない', () => {
  const map = readSheetMap()
  assert.equal(map.window, 10)
  assert.ok(map.fingerprints.length > 1000, '表の34行の指紋がそろっている')
  assert.ok(gendaiTexts().length > 500, '全ルール・全本文・全問題・台帳の要約を見ている')
  assert.deepEqual(copiedFromSheet(), [])
})

test('照らし方が働いている：表と同じ並びを入れると見つかる', () => {
  // 指紋の作り方が変わって素通りにならないよう、表の文の並びに当たる例を1つ確かめる（表の文そのものではなく、指紋の一致で見る）。
  const map = readSheetMap()
  const hits = fingerprintsOf('長文とは、具体例等の多い文章のことである', map.window).filter(({ hash }) => map.fingerprints.includes(hash))
  assert.ok(hits.length > 0)
})

test('本文で名前を挙げて引用するのは、著作権の切れた古典だけ', () => {
  assert.deepEqual(quotationProblems(), [])
})
