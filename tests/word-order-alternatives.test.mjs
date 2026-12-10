import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import {
  WORD_ORDER_ALTERNATIVES,
  WORD_ORDER_SPAN_ALTERNATIVES,
  isAcceptedAnswer,
  wordOrderAlternatives,
  wordOrderFrame,
  wordOrderSentence,
} from '../src/data/word-order-alternatives.js'
import { ALL_READING_PRACTICE_QUESTIONS } from '../src/data/reading-current-affairs-practice-questions.js'
import { ALL_EXTENDED_READING_PRACTICE_QUESTIONS } from '../src/data/reading-extended-practice-questions.js'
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
import {
  isWritingSegmentComplete,
  writingSegmentCards,
  writingSegmentNextCard,
  writingSegmentPositionResults,
} from '../src/lib/writingBranch.js'

const readSource = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')

const examAnswer = (key) => [
  ...GRAMMAR_PRACTICE,
  ...ALL_READING_PRACTICE_QUESTIONS,
  ...ALL_EXTENDED_READING_PRACTICE_QUESTIONS,
  ...WRITING_EXAM_QUESTIONS,
].find((item) => item.id === key)?.answer

// テーマ別英作文の候補（鍵は「課題の id:候補の id」）。
const themeOption = (key) => {
  const [exerciseId, optionId] = key.split(':')
  const exercise = WRITING_EXERCISES.find((item) => item.id === exerciseId)
  return Object.values(exercise?.nodes ?? {}).flatMap((node) => node.options).find((option) => option.id === optionId)
}

// テーマ別英作文の語句カードでも、別の並びに沿って置いたカードは全部「正しい位置」になり、
// ヒントは合う並びの次のカードを指し、並べ終えたら完成になる。
const assertFollowsSegment = (alt, seg, alternatives) => {
  const cards = writingSegmentCards(alt)
  for (let length = 1; length <= cards.length; length += 1) {
    const placed = cards.slice(0, length)
    assert.ok(writingSegmentPositionResults(placed, seg, alternatives).every(Boolean), `${alt} の ${length} 枚目`)
    const next = writingSegmentNextCard(placed, seg, alternatives)
    if (length < cards.length) assert.equal(next?.correction, false, `${alt} の ${length + 1} 枚目のヒント`)
    else assert.equal(next, null)
  }
  assert.equal(isWritingSegmentComplete(cards, seg, alternatives), true, alt)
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

test('挙げられた問題：then はカードの外に出し、compare A with B の A と B はどちらの順でも正解', () => {
  const question = ALL_READING_PRACTICE_QUESTIONS.find((item) => item.id === 'rp_ai_class_order_01')
  const frame = wordOrderFrame(question.id, question.answer)
  assert.equal(frame.before, 'Teachers can then')
  assertFollowsWholeOrder(frame.target, frame.target, frame.alternatives)
  assertFollowsWholeOrder(frame.alternatives[0], frame.target, frame.alternatives)
  const swapped = wordOrderSentence(frame, 'compare the finished report with the draft')
  assert.equal(swapped, 'Teachers can then compare the finished report with the draft.')
  assert.equal(isAcceptedAnswer(question.id, question.answer, swapped), true)
  // 正しくない並びは、別解を足しても誤りのまま。
  const wrong = writingWordTokens('compare the draft the with finished report')
  assert.equal(isWritingTokenOrderCorrect(wrong, frame.target, frame.alternatives), false)
})

test('並べる部分の別解28問と、テーマ別英作文の別解39文が、途中の色分け・ヒント・答え合わせのどれでも正解になる', () => {
  let count = 0
  for (const [key, alternatives] of Object.entries(WORD_ORDER_SPAN_ALTERNATIVES)) {
    const answer = examAnswer(key)
    const frame = wordOrderFrame(key, answer)
    assert.deepEqual([...frame.alternatives], alternatives, key)
    assertFollowsWholeOrder(frame.target, frame.target, alternatives)
    for (const text of alternatives) {
      assertFollowsWholeOrder(text, frame.target, alternatives)
      assert.equal(isAcceptedAnswer(key, answer, wordOrderSentence(frame, text)), true, text)
      count += 1
    }
  }
  for (const [key, alternatives] of Object.entries(WORD_ORDER_ALTERNATIVES)) {
    const option = themeOption(key)
    assert.ok(option, key)
    assert.deepEqual(option.alt, alternatives, key)
    assertFollowsSegment(option.seg, option.seg, alternatives)
    for (const text of alternatives) {
      assertFollowsSegment(text, option.seg, alternatives)
      count += 1
    }
  }
  assert.equal(count, Object.values(WORD_ORDER_SPAN_ALTERNATIVES).flat().length + Object.values(WORD_ORDER_ALTERNATIVES).flat().length)
})

test('別解のない問題と選ぶ問題は、これまでどおり答えの文だけが正解', () => {
  assert.equal(isAcceptedAnswer('gr_format_order_5_01', 'My sister reads a book after school.', 'My sister reads a book after school.'), true)
  assert.equal(isAcceptedAnswer('gr_format_order_5_01', 'My sister reads a book after school.', 'My sister reads after school a book.'), false)
  assert.equal(isAcceptedAnswer(undefined, 'store', 'store'), true)
  assert.equal(isAcceptedAnswer(undefined, 'store', 'waste'), false)
})

test('並べる画面は、別解を部品と正誤の判定へ渡す', () => {
  const grammar = readSource('../src/screens/GrammarQuiz.jsx')
  assert.match(grammar, /isAcceptedAnswer\(item\.id, item\.answer, selected\)/)
  assert.match(grammar, /isAcceptedAnswer\(item\.id, item\.answer, opt\)/)

  const reading = readSource('../src/components/ReadingComprehensionCheck.jsx')
  assert.equal((reading.match(/isAcceptedAnswer\(question\.id, question\.answer, answers\[/g) ?? []).length, 2)
  assert.doesNotMatch(reading, /answers\[(index|questionIndex)\] === question\.answer/)
  const explanation = readSource('../src/components/ReadingPracticeExplanation.jsx')
  assert.match(explanation, /isAcceptedAnswer\(question\.id, question\.answer, selectedAnswer\)/)
  // 選択肢のない並び替えに「3択すべて」の見出しを出さない。
  assert.match(explanation, /choiceItems\.length > 0 \? '選択肢解説（3択すべて）' : '語順の解説'/)

  const theme = readSource('../src/screens/WritingPlay.jsx')
  assert.match(theme, /writingSegmentPositionResults\(placed, selected\.seg, alternatives\)/)
  assert.match(theme, /writingSegmentNextCard\(placed, selected\.seg, alternatives\)/)
  assert.match(theme, /isWritingSegmentComplete\(placed, selected\.seg, alternatives\)/)
  assert.match(theme, /const alternatives = selected\?\.alt \?\? \[\]/)

  const part = readSource('../src/components/WordOrderExercise.jsx')
  assert.match(part, /isWritingTokenOrderCorrect\(tokens, targetText, alternatives\)/)
  assert.equal((part.match(/writingTokenPositionResults\([^)]*, alternatives\)/g) ?? []).length, 2)
  assert.match(part, /この語順でも正解/)
})
