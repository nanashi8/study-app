import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { GRAMMAR_PRACTICE } from '../src/data/grammar.js'
import { ALL_READING_PRACTICE_QUESTIONS } from '../src/data/reading-current-affairs-practice-questions.js'
import { WRITING_EXAM_QUESTIONS } from '../src/data/writing-exam.js'
import { WRITING_EXERCISES } from '../src/data/writing.js'
import {
  WORD_ORDER_ALTERNATIVES,
  wordOrderKeyForWritingOption,
} from '../src/data/word-order-alternatives.js'
import { writingWordTokens } from '../src/lib/writing.js'

// 並び替え問題の別解を全件読んだ台帳（2026-12-08）。文を変えた・足した問題は、
// 読み直して docs/audits/word-order-review.json の判定と別解の表を直す。
const ledger = JSON.parse(readFileSync(new URL('../docs/audits/word-order-review.json', import.meta.url), 'utf8'))
const byId = new Map(ledger.items.map((item) => [item.id, item]))

const liveSentences = () => [
  ...GRAMMAR_PRACTICE.filter((item) => item.questionType === 'word-order')
    .map((item) => [item.id, item.answer]),
  ...ALL_READING_PRACTICE_QUESTIONS.filter((item) => item.questionType === 'word-order')
    .map((item) => [item.id, item.answer]),
  ...WRITING_EXAM_QUESTIONS.map((item) => [item.id, item.answer]),
  ...WRITING_EXERCISES.flatMap((exercise) => exercise.steps.flatMap((step) => step.options.map((option) => [
    wordOrderKeyForWritingOption(exercise.id, step.id, option.id),
    option.text,
  ]))),
]

const tileSignature = (text) => writingWordTokens(text).map((token) => token.word).sort().join('\u0000')

test('語を並べる問題は全件、台帳で同じ文のまま判定されている', () => {
  const live = liveSentences()
  assert.equal(new Set(live.map(([id]) => id)).size, live.length, '並べる問題の鍵が重なっている')
  const unread = live.filter(([id, sentence]) => byId.get(id)?.sentence !== sentence)
  assert.deepEqual(unread, [], '台帳にない、または文が変わった問題（読み直して台帳を直す）')
  const liveIds = new Set(live.map(([id]) => id))
  assert.deepEqual(ledger.items.filter((item) => !liveIds.has(item.id)).map((item) => item.id), [])
  assert.equal(ledger.items.length, 917)
  assert.equal(ledger.counts.all, ledger.items.length)
})

test('台帳の判定には理由があり、別解の表と一致する', () => {
  for (const item of ledger.items) {
    assert.ok(['unique', 'alternatives'].includes(item.verdict), item.id)
    assert.ok(item.note?.length > 10, `${item.id} の理由がない`)
    assert.deepEqual(item.alternatives, WORD_ORDER_ALTERNATIVES[item.id] ?? [], item.id)
    assert.equal(item.verdict === 'alternatives', item.alternatives.length > 0, item.id)
  }
  assert.deepEqual(
    Object.keys(WORD_ORDER_ALTERNATIVES).filter((id) => !byId.has(id)),
    [],
    '別解の表に、台帳にない問題がある',
  )
  assert.equal(ledger.counts.alternatives, Object.keys(WORD_ORDER_ALTERNATIVES).length)
  assert.equal(Object.keys(WORD_ORDER_ALTERNATIVES).length, 57)
  assert.equal(Object.values(WORD_ORDER_ALTERNATIVES).flat().length, 69)
})

test('別解はどれも答えと同じカードだけでできていて、答えと重ならない', () => {
  for (const [id, alternatives] of Object.entries(WORD_ORDER_ALTERNATIVES)) {
    const answer = byId.get(id).sentence
    assert.equal(new Set(alternatives).size, alternatives.length, id)
    for (const text of alternatives) {
      assert.notEqual(text, answer, id)
      assert.equal(tileSignature(text), tileSignature(answer), `${id}: ${text}`)
    }
  }
})
