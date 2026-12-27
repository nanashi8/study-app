// 選ぶ問題の正解が、画面の並びのどこか（とくに一番最初）に寄らないことを全教材の全問で確かめる。
// 2026-12-27、教材が正解を先頭に書き、混ぜるのを画面任せにしていたため、社会・理科・国語の語彙などの全問で
// 正解が1番目に出ていた（requests/2026-12-27-answer-position.json）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

import { limitQuizChoices, shuffledOrderItems } from '../src/lib/quizChoices.js'
import { ALL_SUBJECT_QUESTIONS, ALL_SUBJECT_TERMS, SUBJECT_IDS, termQuestion } from '../src/data/subjects/index.js'
import { subjectDiagnosticPool, subjectDiagnosticUnits } from '../src/lib/subjectDiagnostic.js'
import { KOKUGO_VOCAB_DOMAIN_IDS, KOKUGO_VOCAB_QUESTIONS } from '../src/data/kokugo-vocab/index.js'
import { KOTEN_CULTURE_CONTEXT_QUESTIONS, KOTEN_CULTURE_FOUNDATION_QUESTIONS } from '../src/data/koten-culture.js'
import { KOTEN_GRAMMAR_CONTEXT_QUESTIONS, KOTEN_GRAMMAR_FOUNDATION_QUESTIONS } from '../src/data/koten-grammar-questions.js'
import { ALL_PASSAGES } from '../src/data/passages.js'
import { getReadingQuestions } from '../src/data/reading-questions.js'
import { getReadingPracticeQuestions } from '../src/data/reading-current-affairs-practice-questions.js'
import { BASIC_READING_PASSAGES, basicReadingQuestionId } from '../src/data/basic-reading/index.js'
import { PUBLIC_DOMAIN_LITERATURE } from '../src/data/public-domain-literature.js'
import { getLiteratureReadingQuestions } from '../src/data/literature-reading.js'
import { GENDAI_PASSAGES, gendaiChoiceOrder } from '../src/data/gendai/index.js'
import { GRAMMAR_PRACTICE } from '../src/data/grammar.js'
import { MATH_CALC_PROBLEMS } from '../src/data/math-calc.js'
import { moveOrder } from '../src/lib/mathCalc.js'

// 1問ごとに [正解の位置（0から）, 選択肢の数]。
const shownAt = (choices, answer, seed) => {
  const shown = limitQuizChoices(choices, answer, { seed })
  const at = typeof answer === 'function'
    ? shown.findIndex((choice) => answer(choice, choices.indexOf(choice)))
    : shown.indexOf(answer)
  return [at, shown.length]
}
const byText = (questions) => questions.map((question) => shownAt(question.choices, question.answer, question.id ?? question.q))

const readingQuestions = ALL_PASSAGES.flatMap((passage) => [
  ...(getReadingQuestions(passage.id) ?? []),
  ...(getReadingPracticeQuestions(passage.id) ?? []),
]).filter((question) => question.choices?.length)

const POPULATIONS = {
  ...Object.fromEntries(SUBJECT_IDS.flatMap((subject) => [
    [`${subject} 演習`, byText(ALL_SUBJECT_QUESTIONS.filter((question) => question.subject === subject && question.kind === 'choice'))],
    [`${subject} 語句`, byText(ALL_SUBJECT_TERMS.filter((term) => term.subject === subject).map(termQuestion))],
    [`${subject} 実力診断`, byText(subjectDiagnosticUnits(subject).flatMap(subjectDiagnosticPool).filter((question) => question.kind === 'choice'))],
  ])),
  ...Object.fromEntries(KOKUGO_VOCAB_DOMAIN_IDS.map((domain) => [
    `国語の語彙 ${domain}`, byText(KOKUGO_VOCAB_QUESTIONS.filter((question) => question.domain === domain)),
  ])),
  '古典常識 基礎': byText(KOTEN_CULTURE_FOUNDATION_QUESTIONS),
  '古典常識 文脈': byText(KOTEN_CULTURE_CONTEXT_QUESTIONS),
  '古典文法 基礎': byText(KOTEN_GRAMMAR_FOUNDATION_QUESTIONS),
  '古典文法 文脈': byText(KOTEN_GRAMMAR_CONTEXT_QUESTIONS),
  '長文 設問': byText(readingQuestions.filter((question) => !question.questionType)),
  '長文 練習': byText(readingQuestions.filter((question) => question.questionType)),
  '基礎長文': BASIC_READING_PASSAGES.flatMap((passage) => passage.lessons.map((lesson) => (
    shownAt(lesson.choices, (_, index) => index === lesson.answer, basicReadingQuestionId(passage, lesson))
  ))),
  '名作': PUBLIC_DOMAIN_LITERATURE.flatMap((work) => (getLiteratureReadingQuestions(work.id, work) ?? []).map((question) => (
    shownAt(question.choices.map((choice, choiceIndex) => ({ choice, choiceIndex })), (entry) => entry.choiceIndex === question.answer, question.id)
  ))),
  '現代文': GENDAI_PASSAGES.flatMap((passage) => passage.lessons.filter((lesson) => lesson.type !== 'extract' && !lesson.keepChoiceOrder)
    .map((lesson) => [gendaiChoiceOrder(passage, lesson).indexOf(lesson.answer), lesson.choices.length])),
  // 下線は文に出てくる順に並べるので、教材の下線の引き方そのもので散らす（requests/2026-12-27-grammar-error-position.json）。
  '文法の誤りを見つける': GRAMMAR_PRACTICE.filter((item) => item.questionType === 'error')
    .map((item) => [item.choices.indexOf(item.answer), item.choices.length]),
  '数学の入試の計算': MATH_CALC_PROBLEMS.flatMap((problem) => problem.steps.map((step, index) => (
    [moveOrder(problem.id, index, step.wrong.length).indexOf('ok'), step.wrong.length + 1]
  ))),
}

test('全教材の全問で、正解の位置が画面の並びのどこかに寄らない', () => {
  const failures = []
  for (const [name, rows] of Object.entries(POPULATIONS)) {
    assert.ok(rows.length >= 20, `${name}: 問題が ${rows.length} しか取れていない`)
    if (rows.some(([at]) => at < 0)) failures.push(`${name}: 正解が並びにない問題がある`)
    for (let place = 0; place < Math.max(...rows.map(([, size]) => size)); place += 1) {
      const chances = rows.map(([, size]) => (place < size ? 1 / size : 0))
      const expected = chances.reduce((sum, chance) => sum + chance, 0)
      // でたらめに混ぜたときのばらつき（標準偏差）の4倍まで。
      const spread = 4 * Math.sqrt(chances.reduce((sum, chance) => sum + chance * (1 - chance), 0))
      const count = rows.filter(([at]) => at === place).length
      if (Math.abs(count - expected) > spread) failures.push(`${name}: ${rows.length}問のうち${count}問の正解が${place + 1}番目（目安 ${Math.round(expected)}問）`)
    }
  }
  assert.deepEqual(failures, [])
})

test('文法の誤りを見つける問題は、①〜④のどれも全体の2割〜3割', () => {
  const rows = POPULATIONS['文法の誤りを見つける']
  assert.ok(rows.length >= 230, `誤りを見つける問題 ${rows.length}`)
  const counts = [0, 1, 2, 3].map((place) => rows.filter(([at]) => at === place).length)
  assert.ok(counts.every((count) => count >= rows.length * 0.2 && count <= rows.length * 0.3), `①〜④の正解の数 ${counts.join('・')}`)
})

test('同じ問題はいつも同じ並びで、正解を先頭に書いた教材も3件以下の教材も混ざる', () => {
  for (const size of [2, 3, 4]) {
    const choices = ['正', '誤1', '誤2', '誤3'].slice(0, size)
    const places = new Set()
    for (let index = 0; index < 60; index += 1) {
      const shown = limitQuizChoices(choices, '正', { seed: `q${index}` })
      assert.deepEqual(shown, limitQuizChoices(choices, '正', { seed: `q${index}` }))
      places.add(shown.indexOf('正'))
    }
    assert.equal(places.size, Math.min(size, 3), `${size}択`)
  }
})

test('並べる問題は、どれも初めから正しい順には並んでいない', () => {
  const questions = ALL_SUBJECT_QUESTIONS.filter((question) => question.kind === 'order')
  assert.ok(questions.length >= 500, `並べる問題 ${questions.length}`)
  const failures = questions.filter((question) => {
    const shown = shuffledOrderItems(question.items, question.id)
    assert.deepEqual([...shown].sort(), [...question.items].sort(), question.id)
    return shown.every((item, index) => item === question.items[index])
  }).map((question) => question.id)
  assert.deepEqual(failures, [])
  assert.match(readFileSync(new URL('../src/screens/SubjectPractice.jsx', import.meta.url), 'utf8'), /shuffledOrderItems\(question\.items, question\.id\)/)
})

// 選択肢を出す画面は「わからない」のボタンを持つ。どの画面も、共通の部品か、混ぜる処理を通す。
const SHUFFLES = /limitQuizChoices\(|shuffled?\(|gendaiChoiceOrder\(|shownChoices\(|tileOrder\(|spellingTiles\(|shuffledListeningChoices\(|buildDiagnosticQuestions\(|pickKanbunQuestions\(|<MathCalcChoices|<MathWorkControls/

test('選択肢を出す全画面が、並びを混ぜる処理を通す', () => {
  const failures = []
  let screens = 0
  for (const folder of ['screens', 'components']) {
    const root = new URL(`../src/${folder}/`, import.meta.url)
    for (const name of readdirSync(root).filter((file) => file.endsWith('.jsx'))) {
      const source = readFileSync(new URL(name, root), 'utf8')
      if (!/<(UnknownChoiceButton|MathUnknownButton)/.test(source)) continue
      screens += 1
      if (!SHUFFLES.test(source)) failures.push(`${folder}/${name}`)
    }
  }
  assert.ok(screens >= 20, `画面 ${screens}`)
  assert.deepEqual(failures, [])
})
