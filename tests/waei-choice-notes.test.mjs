// 和英辞書の依頼（requests/2026-12-25-waei-dictionary.json）の使い分けを全件で確かめる。
// 英語が2つ以上並ぶ見出しは、どの行にも、カードを開く前に読める使い分けがある。
import test from 'node:test'
import assert from 'node:assert/strict'
import { WAEI_CHOICE_NOTES } from '../src/data/waei-choice-notes.js'
import { WAEI_ENTRIES, WAEI_ENTRY_BY_ID } from '../src/lib/waeiDictionary.js'

const choices = WAEI_ENTRIES.filter((entry) => entry.items.length > 1)

test('英語が2つ以上並ぶ全見出しの全行に、使い分けがある', () => {
  assert.ok(choices.length >= 3_900, `${choices.length}見出し`)
  const missing = choices.flatMap((entry) => entry.items.filter((item) => !item.note).map((item) => `${entry.id} ${item.key}`))
  assert.deepEqual(missing, [], 'src/data/waei-choice-notes.js に、見出しの意味に合わせた使い分けを1行ずつ書く')
})

test('同じ見出しの中で、同じ使い分けをくり返さない', () => {
  const same = choices.filter((entry) => new Set(entry.items.map((item) => item.note)).size !== entry.items.length)
  assert.deepEqual(same.map((entry) => entry.id), [])
})

test('使い分けは一覧で読める長さで、使われない行がない', () => {
  const bad = []
  for (const [id, notes] of Object.entries(WAEI_CHOICE_NOTES)) {
    const entry = WAEI_ENTRY_BY_ID.get(id)
    if (!entry || entry.items.length < 2) { bad.push(`使われない見出し: ${id}`); continue }
    const keys = new Set(entry.items.map((item) => item.key))
    for (const [key, note] of Object.entries(notes)) {
      if (!keys.has(key)) bad.push(`使われない行: ${id} ${key}`)
      // 日本語で、4字から50字まで（英語の例をふくむ）。
      if (!/[ぁ-んァ-ヶ\p{Script=Han}]/u.test(note) || [...note].length < 4 || [...note].length > 50) bad.push(`${id} ${key}「${note}」`)
    }
  }
  assert.deepEqual(bad, [])
})

test('妨げるの17語は、それぞれの使い分けで選び分けられる', () => {
  const entry = WAEI_ENTRY_BY_ID.get('妨げる|さまたげる')
  assert.equal(entry.items.length, 17)
  assert.ok(entry.items.every((item) => item.note))
})
