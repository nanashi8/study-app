import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { WRITING_EXAM_QUESTIONS } from '../src/data/writing-exam.js'
import { WRITING_EXAM_EXTRAS } from '../src/data/writing-exam-extras.js'
import { wordOrderExerciseProps } from '../src/data/word-order-alternatives.js'
import { writingWordTokens } from '../src/lib/writing.js'

// 文法別英作文を、入試の整序問題の形の語句の並べ替えにした（2026-12-10、
// requests/2026-12-10-writing-reorder-exam.json）。形のもとにした入試は台帳にある。
const basis = JSON.parse(readFileSync(new URL('../docs/audits/writing-grammar-reorder-basis.json', import.meta.url), 'utf8'))
const readSource = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('文法別の全168問に、チャレンジでまぜる使わない語と、使わない理由がある', () => {
  assert.equal(WRITING_EXAM_QUESTIONS.length, 168)
  const ids = new Set(WRITING_EXAM_QUESTIONS.map((item) => item.id))
  assert.deepEqual(Object.keys(WRITING_EXAM_EXTRAS).filter((id) => !ids.has(id)), [], '問題にない使わない語')
  for (const question of WRITING_EXAM_QUESTIONS) {
    const extra = WRITING_EXAM_EXTRAS[question.id]
    assert.ok(extra, `${question.id}: 使わない語がない`)
    assert.match(extra.word, /^[A-Za-z][A-Za-z']*$/, `${question.id}: 使わない語は1語`)
    assert.ok(extra.why.includes(extra.word), `${question.id}: 理由に使わない語が出ていない`)
    assert.ok(extra.why.length >= 15 && /使わない|使えない/.test(extra.why), `${question.id}: 使わない理由がない`)
    // まぜた語を足しても、並べる語の数より1枚多いだけ（正しい並びは変わらない）。
    const { targetText } = wordOrderExerciseProps(question.id, question.answer)
    const target = writingWordTokens(targetText)
    assert.ok(target.length >= 2, question.id)
  }
})

test('形のもとにした入試の整序問題が台帳にあり、ヒントあり・チャレンジの両方の形を持つ', () => {
  assert.equal(basis.formats.length, 4)
  assert.ok(basis.formats.some((item) => item.mode === 'guide' && item.kind === '高校入試'))
  assert.ok(basis.formats.some((item) => item.mode === 'free' && /不要な語/.test(item.instruction)))
  assert.ok(basis.formats.some((item) => item.kind === '大学入試'))
  for (const item of basis.formats) {
    assert.match(item.url, /^https:\/\/www\.(pref\.(shiga|kanagawa)|nagoya-cu)\./)
    assert.ok(item.exam && item.year && item.part && item.example, item.label)
  }
})

test('文法別の画面は自分で書く欄がなく、どちらの進め方も語句の並べ替えで、チャレンジだけ使わない語をまぜる', () => {
  const exam = readSource('../src/screens/WritingExam.jsx')
  assert.doesNotMatch(exam, /<textarea|setTyped|writingSentenceReview|自分で書く|単語カードで組み立てる/)
  assert.match(exam, /const extra = mode === 'free' \? WRITING_EXAM_EXTRAS\[question\.id\] \?\? null : null/)
  assert.match(exam, /extraWords=\{extra \? \[extra\.word\] : \[\]\}/)
  assert.match(exam, /data-writing-exam-extra/)
  const list = readSource('../src/screens/Writing.jsx')
  assert.match(list, /型を伏せ、使わない語が1つまざる/)
  assert.doesNotMatch(list, /自分の手で書く/)
  // 部品：使わない語は並べなくても完成。置くとその位置は赤。
  const part = readSource('../src/components/WordOrderExercise.jsx')
  assert.match(part, /extraWords = \[\]/)
  assert.match(part, /complete: rest === 0 && tokens\.length === targetCount/)
  assert.match(part, /correct: tokens\.length === targetCount && isWritingTokenOrderCorrect\(tokens, targetText, alternatives\)/)
})
