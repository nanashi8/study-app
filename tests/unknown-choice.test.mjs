import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { ALL_WORDS } from '../src/data/vocab.js'
import { UNKNOWN_CHOICE_ID } from '../src/lib/quizChoices.js'

const MULTIPLE_CHOICE_SCREENS = [
  'Diagnostic.jsx',
  'GrammarQuiz.jsx',
  'KotenCultureQuiz.jsx',
  'KotenGrammarQuiz.jsx',
  'KotenInterpretationQuiz.jsx',
  'KotenQuiz.jsx',
  'ListeningQuiz.jsx',
  'PhraseQuiz.jsx',
  'VocabQuiz.jsx',
]

test('すべての正誤付き選択問題に「わからない」回答がある', () => {
  for (const filename of MULTIPLE_CHOICE_SCREENS) {
    const source = readFileSync(
      new URL(`../src/screens/${filename}`, import.meta.url),
      'utf8',
    )
    assert.match(source, /<UnknownChoiceButton\b/, filename)
  }
  // 数学の解く画面3つは、選択肢と同じ並びに置く小さいボタン（requests/2026-12-25-math-unknown-inline.json）。
  for (const filename of ['MathCalcSolve.jsx', 'MathExamSolve.jsx', 'MathSolve.jsx']) {
    assert.match(readFileSync(new URL(`../src/screens/${filename}`, import.meta.url), 'utf8'), /<MathUnknownButton\b/, filename)
  }
  const readingCheck = readFileSync(
    new URL('../src/components/ReadingComprehensionCheck.jsx', import.meta.url),
    'utf8',
  )
  assert.match(readingCheck, /<UnknownChoiceButton\b/, 'ReadingComprehensionCheck.jsx')
})

test('「わからない」の内部IDは教材の単語IDと衝突しない', () => {
  assert.ok(ALL_WORDS.some((word) => word.id === 'unknown'))
  assert.ok(ALL_WORDS.every((word) => word.id !== UNKNOWN_CHOICE_ID))
})
