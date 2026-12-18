// deliberately に delivery（デリバリー）が出ていなかったような、似た語の洗い出しの漏れ（requests/2026-12-15-katakana-lookalike-gaps.json）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { katakanaLookalikeGaps } from '../scripts/checks/katakana-lookalikes.mjs'
import { getWord } from '../src/data/vocab.js'
import { confusablesFor } from '../src/lib/wordRelations.js'

test('カタカナで似て見える組を全件決めている（載せるか、載せない理由）', () => {
  const gaps = katakanaLookalikeGaps()
  // 2026-12-18、英和辞書の抜けを見出し語にして、カタカナで似て見える組が37組増えた（全部決めた）（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-19、同じ依頼で d〜h の見出し語を足して19組増えた（全部決めた）。
  assert.equal(gaps.pairs, 575 + 19)
  assert.equal(gaps.listed, 50)
  assert.deepEqual(gaps.undecided, [])
  assert.deepEqual(gaps.stale, [])
  assert.deepEqual(gaps.badCodes, [])
})

test('deliberate の仲間の画面に deliver・delivery が別の語源として出る', () => {
  for (const id of ['deliberate', 'deliberately', 'deliberation']) {
    const shown = confusablesFor(getWord(id))
    for (const other of ['deliver', 'delivery']) {
      const item = shown.find((entry) => entry.word.id === other)
      assert.ok(item, `${id} に ${other}`)
      assert.equal(item.origin?.kind, 'unrelated', `${id} と ${other}`)
    }
  }
})
