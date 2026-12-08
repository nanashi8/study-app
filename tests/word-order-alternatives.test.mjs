import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import {
  WORD_ORDER_ALTERNATIVES,
  isAcceptedAnswer,
  wordOrderAlternatives,
} from '../src/data/word-order-alternatives.js'
import { ALL_READING_PRACTICE_QUESTIONS } from '../src/data/reading-current-affairs-practice-questions.js'
import { GRAMMAR_PRACTICE } from '../src/data/grammar.js'
import { WRITING_EXAM_QUESTIONS } from '../src/data/writing-exam.js'
import { WRITING_EXERCISES } from '../src/data/writing.js'
import {
  isWritingTokenOrderCorrect,
  writingBestTargetText,
  writingNextTokenGuide,
  writingTokenPositionResults,
  writingWordTokens,
} from '../src/lib/writing.js'

const readSource = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')

const answerFor = (key) => {
  const found = [
    ...GRAMMAR_PRACTICE,
    ...ALL_READING_PRACTICE_QUESTIONS,
    ...WRITING_EXAM_QUESTIONS,
  ].find((item) => item.id === key)
  if (found) return found.answer
  const [exerciseId, stepId, optionId] = key.split(':')
  return WRITING_EXERCISES.find((exercise) => exercise.id === exerciseId)
    ?.steps.find((step) => step.id === stepId)
    ?.options.find((option) => option.id === optionId)?.text
}

// 並べた途中のどの時点でも、別解に沿って置いたカードは全部「正しい位置」になり、
// ヒントは置いた分と合う正解の次の語を指し、並べ終えたら正解になる。
const assertFollowsWholeOrder = (text, answer, alternatives) => {
  const tokens = writingWordTokens(text)
  for (let length = 1; length <= tokens.length; length += 1) {
    const placed = tokens.slice(0, length)
    assert.ok(writingTokenPositionResults(placed, answer, alternatives).every(Boolean), `${text} の ${length} 語目`)
    const guide = writingNextTokenGuide(placed, answer, alternatives)
    if (length < tokens.length) {
      // 置いた分がどの正解とも合うあいだは、ヒントはそのどれかの次の語を指す。
      const nextWords = [answer, ...alternatives]
        .map((candidate) => writingWordTokens(candidate))
        .filter((candidate) => placed.every((token, index) => candidate[index]?.word === token.word))
        .map((candidate) => candidate[length].word)
      assert.ok(nextWords.includes(guide?.word), `${text} の ${length + 1} 語目のヒント`)
      assert.equal(guide?.correction, false)
    } else {
      assert.equal(guide, null)
    }
  }
  assert.equal(isWritingTokenOrderCorrect(tokens, answer, alternatives), true, text)
  assert.equal(writingBestTargetText(tokens, answer, alternatives), text)
}

test('挙げられた問題：then を can の前に置いても、can の後に置いても正解になる', () => {
  const question = ALL_READING_PRACTICE_QUESTIONS.find((item) => item.id === 'rp_ai_class_order_01')
  assert.equal(question.answer, 'Teachers can then compare the draft with the finished report.')
  const alternatives = wordOrderAlternatives(question.id)
  assert.deepEqual(alternatives, ['Teachers then can compare the draft with the finished report.'])
  assertFollowsWholeOrder(question.answer, question.answer, alternatives)
  assertFollowsWholeOrder(alternatives[0], question.answer, alternatives)
  assert.equal(isAcceptedAnswer(question.id, question.answer, alternatives[0]), true)
  // 正しくない並びは、別解を足しても誤りのまま。
  const wrong = writingWordTokens('Teachers can compare then the draft with the finished report.')
  assert.equal(isWritingTokenOrderCorrect(wrong, question.answer, alternatives), false)
  assert.deepEqual(
    writingTokenPositionResults(wrong, question.answer, alternatives),
    [true, true, false, false, true, true, true, true, true, true],
  )
})

test('別解の表の全69通りが、途中の色分け・ヒント・答え合わせのどれでも正解になる', () => {
  let count = 0
  for (const [key, alternatives] of Object.entries(WORD_ORDER_ALTERNATIVES)) {
    const answer = answerFor(key)
    assert.ok(answer, key)
    assertFollowsWholeOrder(answer, answer, alternatives)
    for (const text of alternatives) {
      assertFollowsWholeOrder(text, answer, alternatives)
      assert.equal(isAcceptedAnswer(key, answer, text), true, text)
      count += 1
    }
  }
  assert.equal(count, 69)
})

test('別解のない問題と選ぶ問題は、これまでどおり答えの文だけが正解', () => {
  assert.equal(isAcceptedAnswer('gr_format_order_5_01', 'My sister reads a book after school.', 'My sister reads a book after school.'), true)
  assert.equal(isAcceptedAnswer('gr_format_order_5_01', 'My sister reads a book after school.', 'My sister reads after school a book.'), false)
  assert.equal(isAcceptedAnswer(undefined, 'store', 'store'), true)
  assert.equal(isAcceptedAnswer(undefined, 'store', 'waste'), false)
})

test('並べる4画面は、別解を部品と正誤の判定へ渡す', () => {
  const grammar = readSource('../src/screens/GrammarQuiz.jsx')
  assert.match(grammar, /alternatives=\{wordOrderAlternatives\(item\.id\)\}/)
  assert.match(grammar, /isAcceptedAnswer\(item\.id, item\.answer, selected\)/)
  assert.match(grammar, /isAcceptedAnswer\(item\.id, item\.answer, opt\)/)

  const reading = readSource('../src/components/ReadingComprehensionCheck.jsx')
  assert.match(reading, /alternatives=\{wordOrderAlternatives\(question\.id\)\}/)
  assert.equal((reading.match(/isAcceptedAnswer\(question\.id, question\.answer, answers\[/g) ?? []).length, 2)
  assert.doesNotMatch(reading, /answers\[(index|questionIndex)\] === question\.answer/)
  const explanation = readSource('../src/components/ReadingPracticeExplanation.jsx')
  assert.match(explanation, /isAcceptedAnswer\(question\.id, question\.answer, selectedAnswer\)/)
  // 選択肢のない並び替えに「3択すべて」の見出しを出さない。
  assert.match(explanation, /choiceItems\.length > 0 \? '選択肢解説（3択すべて）' : '語順の解説'/)

  assert.match(readSource('../src/screens/WritingExam.jsx'), /alternatives=\{wordOrderAlternatives\(question\.id\)\}/)

  const theme = readSource('../src/screens/WritingPlay.jsx')
  assert.match(theme, /writingTokenPositionResults\(answerTokens, selected\.text, orderAlternatives\)/)
  assert.match(theme, /writingNextTokenGuide\(answerTokens, selected\.text, orderAlternatives\)/)
  assert.match(theme, /wordOrderKeyForWritingOption\(exercise\.id, currentStep\.id, selected\.id\)/)

  const part = readSource('../src/components/WordOrderExercise.jsx')
  assert.match(part, /isWritingTokenOrderCorrect\(tokens, targetText, alternatives\)/)
  assert.equal((part.match(/writingTokenPositionResults\([^)]*, alternatives\)/g) ?? []).length, 2)
  assert.match(part, /この語順でも正解/)
})
