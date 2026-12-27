import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { GRAMMAR_PRACTICE } from '../src/data/grammar.js'
import { ALL_READING_PRACTICE_QUESTIONS } from '../src/data/reading-current-affairs-practice-questions.js'
import { ALL_EXTENDED_READING_PRACTICE_QUESTIONS } from '../src/data/reading-extended-practice-questions.js'
import { WRITING_EXAM_QUESTIONS } from '../src/data/writing-exam.js'
import {
  WORD_ORDER_SPANS,
  wordOrderExerciseProps,
  wordOrderFrame,
  wordOrderSentence,
} from '../src/data/word-order-alternatives.js'
import { writingWordTokens } from '../src/lib/writing.js'

// 試験の形の並び替えは、入試の整序と同じく文の一部だけを並べる（2026-12-08、利用者の選択）。
// 「A road that is built this year will be repaired, widened, and eventually replaced …」の22語を
// まるごと並べさせていたのを、利用者に「入試や英検に出るか」と指摘された。
const readSource = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')

const examQuestions = () => [
  ...GRAMMAR_PRACTICE.filter((item) => item.questionType === 'word-order'),
  ...[...ALL_READING_PRACTICE_QUESTIONS, ...ALL_EXTENDED_READING_PRACTICE_QUESTIONS]
    .filter((item) => item.questionType === 'word-order'),
  ...WRITING_EXAM_QUESTIONS,
]

test('試験の形の917問は、文頭の語と文末の記号をカードの外に出し、3〜8語だけを並べる', () => {
  const questions = examQuestions()
  assert.equal(questions.length, 917 + 4)
  const tooLong = []
  for (const question of questions) {
    const words = writingWordTokens(question.answer).map((token) => token.word)
    const frame = wordOrderFrame(question.id, question.answer)
    assert.ok(frame, `${question.id} の並べる部分が文の中に見つからない`)
    const target = writingWordTokens(frame.target).map((token) => token.word)
    // 文頭の語（大文字）は並べる部分に入れない。
    assert.ok(frame.before.startsWith(words[0].replace(/[.?!]$/, '')), question.id)
    // 文末の記号は並べる部分に入れない。
    assert.doesNotMatch(target.at(-1), /[.?!]$/, question.id)
    assert.match(frame.after, /[.?!]$/, question.id)
    // 前後と並べる部分をつなぐと、もとの文になる。
    assert.equal(wordOrderSentence(frame, frame.target), question.answer, question.id)
    if (target.length > 8 || target.length < 3) tooLong.push(`${question.id}:${target.length}`)
    // 10語以上の文は、並べる部分を1問ずつ選んで表に書く（5語以上）。
    if (words.length >= 10) {
      assert.ok(WORD_ORDER_SPANS[question.id], `${question.id} は10語以上なのに並べる部分を選んでいない`)
      assert.ok(target.length >= 4, `${question.id} の並べる部分が短すぎる`)
    } else {
      assert.equal(WORD_ORDER_SPANS[question.id], undefined, question.id)
      assert.equal(target.length, words.length - 1, question.id)
    }
  }
  assert.deepEqual(tooLong, [])
})

test('挙げられた2問は、要点の部分だけを並べる', () => {
  const road = ALL_EXTENDED_READING_PRACTICE_QUESTIONS.find((item) => item.id === 'erp_city_order_01')
  assert.deepEqual(
    { ...wordOrderFrame(road.id, road.answer) },
    {
      before: 'A road',
      target: 'that is built this year will be repaired,',
      after: 'widened, and eventually replaced by people who have not yet been born.',
      alternatives: [],
    },
  )
  const teachers = ALL_READING_PRACTICE_QUESTIONS.find((item) => item.id === 'rp_ai_class_order_01')
  const props = wordOrderExerciseProps(teachers.id, teachers.answer)
  assert.deepEqual(props, {
    targetText: 'compare the draft with the finished report',
    alternatives: ['compare the finished report with the draft'],
    frame: { before: 'Teachers can then', after: '.' },
  })
})

test('並べる部品は前後を表示し、前後をつけた文を画面へ返す。3つの画面は前後を渡す', () => {
  const part = readSource('../src/components/WordOrderExercise.jsx')
  assert.match(part, /data-word-order-before/)
  assert.match(part, /data-word-order-after/)
  assert.match(part, /const text = withFrame\(buildWritingTokenText\(tokens\), frame\)/)
  assert.match(part, /initialWordOrderState\(targetText, seed, arrangedPart\(initialText, frame\), extraWords\)/)
  assert.match(readSource('../src/screens/GrammarQuiz.jsx'), /\{\.\.\.wordOrderExerciseProps\(item\.id, item\.answer\)\}/)
  assert.match(readSource('../src/components/ReadingComprehensionCheck.jsx'), /\{\.\.\.wordOrderExerciseProps\(question\.id, question\.answer\)\}/)
  const exam = readSource('../src/screens/WritingExam.jsx')
  assert.match(exam, /const orderProps = wordOrderExerciseProps\(question\.id, question\.answer\)/)
  assert.match(exam, /writingWordTokens\(orderProps\.targetText\)\.length - arranged\.tokenCount/)
  assert.match(exam, /\{\.\.\.orderProps\}/)
})
