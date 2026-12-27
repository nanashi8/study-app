import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { GRAMMAR_PRACTICE } from '../src/data/grammar.js'
import { ALL_READING_PRACTICE_QUESTIONS } from '../src/data/reading-current-affairs-practice-questions.js'
import { ALL_EXTENDED_READING_PRACTICE_QUESTIONS } from '../src/data/reading-extended-practice-questions.js'
import { WRITING_EXAM_QUESTIONS } from '../src/data/writing-exam.js'
import { WRITING_EXERCISES } from '../src/data/writing.js'
import {
  WORD_ORDER_ALTERNATIVES,
  WORD_ORDER_SPAN_ALTERNATIVES,
  wordOrderFrame,
} from '../src/data/word-order-alternatives.js'
import { writingWordTokens } from '../src/lib/writing.js'
import { writingSegmentCards, writingSegmentText, writingThemeSteps } from '../src/lib/writingBranch.js'

// 並び替え問題の形と別解を全件読んだ台帳（2026-12-08）。文を変えた・足した問題は、
// 読み直して docs/audits/word-order-review.json と src/data/word-order-alternatives.js を直す。
// 2026-12-08 の最初の全件読みは、語彙強化ロングリーディングの並び替え4問を母集団から漏らした
// （ALL_READING_PRACTICE_QUESTIONS がこの4問を含まない）。ここでは出題元ごとに集める。
const ledger = JSON.parse(readFileSync(new URL('../docs/audits/word-order-review.json', import.meta.url), 'utf8'))
const byId = new Map(ledger.items.map((item) => [item.id, item]))

// 試験の形（文の一部を並べる）。
const examSentences = () => [
  ...GRAMMAR_PRACTICE.filter((item) => item.questionType === 'word-order')
    .map((item) => [item.id, item.answer]),
  ...[...ALL_READING_PRACTICE_QUESTIONS, ...ALL_EXTENDED_READING_PRACTICE_QUESTIONS]
    .filter((item) => item.questionType === 'word-order')
    .map((item) => [item.id, item.answer]),
  ...WRITING_EXAM_QUESTIONS.map((item) => [item.id, item.answer]),
]

// テーマ別英作文（入試の自由英作文の分岐、2026-12-10）。選んだ語句を含む区切りを語句カードで並べる。
// 2026-12-12 から、内容 × 書き出し・表現ごとの区切り（鍵は「課題の id:候補の id~表現の鍵」）。
const themeOptions = () => WRITING_EXERCISES.flatMap((exercise) => [...writingThemeSteps(exercise)])
const themeSentences = () => themeOptions().map(({ id, seg }) => [id, writingSegmentText(seg)])
const cardSignature = (seg) => writingSegmentCards(seg).map((card) => card.word).sort().join('\u0000')

const tileSignature = (text) => writingWordTokens(text).map((token) => token.word).sort().join('\u0000')

test('語を並べる問題は全件、台帳で同じ文のまま判定されている', () => {
  const exam = examSentences()
  const theme = themeSentences()
  const live = [...exam, ...theme]
  // 2026-12-26、入試をもとにした文法の並び替え254問を足して 592 から 846（requests/2026-12-26-grammar-exam-questions.json）。
  // 2026-12-27、大学入試の並び替え71問を足して 917（requests/2026-12-27-university-exam-expand.json）。
  // 2026-12-27、共通テストの形の長文4本の並び替え4問を足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(exam.length, 917 + 4)
  assert.equal(theme.length, 1008)
  assert.equal(new Set(live.map(([id]) => id)).size, live.length, '並べる問題の鍵が重なっている')
  const unread = live.filter(([id, sentence]) => byId.get(id)?.sentence !== sentence)
  assert.deepEqual(unread, [], '台帳にない、または文が変わった問題（読み直して台帳を直す）')
  const liveIds = new Set(live.map(([id]) => id))
  assert.deepEqual(ledger.items.filter((item) => !liveIds.has(item.id)).map((item) => item.id), [])
  assert.equal(ledger.items.length, 1925 + 4)
  assert.deepEqual(ledger.counts, {
    all: 1925 + 4,
    span: 917 + 4,
    cards: 1008,
    alternatives: ledger.items.filter((item) => item.verdict === 'alternatives').length,
  })
  for (const [id] of exam) assert.equal(byId.get(id).form, 'span', id)
  for (const { id, seg } of themeOptions()) {
    assert.equal(byId.get(id).form, 'cards', id)
    assert.deepEqual(byId.get(id).cards, writingSegmentCards(seg).map((card) => card.word), `${id}: カードが変わった（読み直して台帳を直す）`)
  }
})

test('台帳の並べる部分・前後・別解は、出題に使う表と一致し、判定には理由がある', () => {
  for (const item of ledger.items) {
    assert.ok(['unique', 'alternatives'].includes(item.verdict), item.id)
    assert.ok(item.note?.length > 10, `${item.id} の理由がない`)
    assert.equal(item.verdict === 'alternatives', item.alternatives.length > 0, item.id)
    if (item.form === 'span') {
      const frame = wordOrderFrame(item.id, item.sentence)
      assert.deepEqual(
        { before: item.before, target: item.target, after: item.after, alternatives: item.alternatives },
        { before: frame.before, target: frame.target, after: frame.after, alternatives: [...frame.alternatives] },
        item.id,
      )
    } else {
      assert.deepEqual(item.alternatives, themeOptions().find(({ id }) => id === item.id).alt, item.id)
    }
  }
  const spanIds = new Set(ledger.items.filter((item) => item.form === 'span').map((item) => item.id))
  const wholeIds = new Set(ledger.items.filter((item) => item.form === 'cards').map((item) => item.id))
  assert.deepEqual(Object.keys(WORD_ORDER_SPAN_ALTERNATIVES).filter((id) => !spanIds.has(id)), [])
  assert.deepEqual(Object.keys(WORD_ORDER_ALTERNATIVES).filter((id) => !wholeIds.has(id)), [])
  assert.equal(Object.keys(WORD_ORDER_SPAN_ALTERNATIVES).length, 28 + 13 + 9)
  assert.equal(Object.keys(WORD_ORDER_ALTERNATIVES).length, 0)
})

test('別解はどれも答えと同じカードだけでできていて、答えと重ならない', () => {
  for (const item of ledger.items) {
    assert.equal(new Set(item.alternatives).size, item.alternatives.length, item.id)
    if (item.form === 'cards') {
      const { seg } = themeOptions().find(({ id }) => id === item.id)
      for (const text of item.alternatives) {
        assert.notEqual(writingSegmentText(text), item.sentence, item.id)
        assert.equal(cardSignature(text), cardSignature(seg), `${item.id}: ${text}`)
      }
      continue
    }
    const answer = item.target
    for (const text of item.alternatives) {
      assert.notEqual(text, answer, item.id)
      assert.equal(tileSignature(text), tileSignature(answer), `${item.id}: ${text}`)
    }
  }
})
