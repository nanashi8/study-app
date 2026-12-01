// 中学の社会の文で書く問題（依頼台帳 requests/2026-12-01-junior-social-80.json の written-questions）。
// 全58単元に10問ずつ（地理190・歴史210・公民180）。どれも文で答える問いで（多くは前置きの事実のあとに、使う語・挙げる数・
// 理由などの条件をつける）、模範解答・採点の観点（1〜2つ）・解説を持つ。「〜」という語を使って と条件をつけた問題は、模範解答がその語を使っている。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_SUBJECT_UNITS, materialSourceQuestions } from '../src/data/subjects/index.js'
import { WRITTEN_QUESTIONS_PER_UNIT } from '../src/data/subjects/meta.js'

const BOOKS = { geography: 19, history: 21, civics: 18 }
const units = ALL_SUBJECT_UNITS.filter((unit) => unit.book in BOOKS)
// 資料を読んで書く問題（各単元10問、tests/junior-social-material-written.test.mjs）は別に数える。
const materialTexts = new Set(units.flatMap((unit) => materialSourceQuestions(unit.id).map((question) => question.text)))
const ownWritten = (unit) => unit.questions.filter((question) => question.kind === 'written' && !materialTexts.has(question.text))
const written = units.flatMap(ownWritten)

test('全58単元に10問ずつ、計580問（地理190・歴史210・公民180）', () => {
  assert.equal(units.length, 58)
  for (const [book, count] of Object.entries(BOOKS)) {
    const list = units.filter((unit) => unit.book === book)
    assert.equal(list.length, count, book)
    assert.equal(WRITTEN_QUESTIONS_PER_UNIT[book], 10)
    for (const unit of list) assert.equal(ownWritten(unit).length, 10, unit.id)
  }
  assert.equal(written.length, 580)
  assert.equal(new Set(written.map((question) => question.text)).size, 580, '同じ問いがない')
})

test('どの問題も、問いの形・文の模範解答・観点1〜2つ・解説を持つ', () => {
  const problems = []
  for (const question of written) {
    if (question.level !== 'exam') problems.push(`${question.id}: 入試の段でない`)
    if (!/(書きなさい|答えなさい|説明しなさい|述べなさい)。$/.test(question.text)) problems.push(`${question.id}: 問いの形で終わらない`)
    if (!(question.model?.length >= 10) || !question.model.endsWith('。')) problems.push(`${question.id}: 模範解答`)
    if (!(question.rubric.length >= 1 && question.rubric.length <= 2)) problems.push(`${question.id}: 観点が ${question.rubric.length}つ`)
    for (const [point, note] of question.rubric) if (!point || !(note?.length >= 8)) problems.push(`${question.id}: 観点の説明`)
    // 解説は、観点の説明（理由）に足す補足の文。半数は30字未満の補足（2026-12-01 の報告で明示）。
    if (!(question.explanation?.length >= 10) || !question.explanation.endsWith('。')) problems.push(`${question.id}: 解説`)
  }
  assert.deepEqual(problems, [])
})

test('「〜」という語を使って と条件をつけた問題は、模範解答がその語を使っている（「AまたはB」はどちらか）', () => {
  const problems = []
  let conditioned = 0
  for (const question of written) {
    const found = question.text.match(/((?:「[^」]+」(?:[、・と]|または)?)+)の?(?:2つの|3つの)?(?:という)?語(?:句)?を(?:使|用)/)
    if (!found) continue
    conditioned += 1
    const words = [...found[1].matchAll(/「([^」]+)」/g)].map((match) => match[1])
    const ok = found[1].includes('または') ? words.some((word) => question.model.includes(word)) : words.every((word) => question.model.includes(word))
    if (!ok) problems.push(`${question.id}: 模範解答が ${words.join('・')} を使っていない`)
  }
  assert.ok(conditioned >= 440, `語の条件のある問題 ${conditioned}`)
  assert.deepEqual(problems, [])
})
