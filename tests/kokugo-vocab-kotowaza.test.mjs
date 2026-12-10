// ことわざ・慣用句・故事成語（requests/2026-12-11-kokugo-vocab-quiz.json の kotowaza-1000）。
// 1,000件前後あり、全件に種類・読み・意味・例文・段・4択の誤り（ほかの語の意味）とその説明があり、故事成語には由来があり、全件を読んだ。
import test from 'node:test'
import assert from 'node:assert/strict'
import { assertDomainDone } from './kokugo-vocab-domain.mjs'
import { KOKUGO_KOTOWAZA_KINDS, kokugoVocabItems } from '../src/data/kokugo-vocab/index.js'

test('ことわざ・慣用句・故事成語は1,000件前後を公開し、全件の欄・誤りの選択肢と説明・読んだ記録がそろう', () => {
  assertDomainDone('kotowaza')
})

test('ことわざ・慣用句・故事成語は、どれにも種類があり、故事成語には由来がある', () => {
  const kinds = Object.values(KOKUGO_KOTOWAZA_KINDS).map((kind) => kind.id)
  for (const item of kokugoVocabItems('kotowaza')) {
    assert.ok(kinds.includes(item.kind), `${item.id}: 種類がない`)
    if (item.kindLabel === '故事成語') assert.ok(item.note.length >= 8, `${item.id}: 由来がない`)
  }
})
