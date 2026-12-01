// 中学の社会の全58単元に足した、資料を読んで文で書く問題（依頼台帳 requests/2026-12-01-junior-social-100.json の material-written）。
// 単元ごとに10問。どれも図と図の読み取り方を持ち、模範解答・観点・解説がある。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_SUBJECT_UNITS, MATERIAL_WRITTEN_QUESTIONS_PER_UNIT, materialSourceQuestions } from '../src/data/subjects/index.js'

const SOCIAL = ['geography', 'history', 'civics']
const junior = ALL_SUBJECT_UNITS.filter((unit) => SOCIAL.includes(unit.book))
const writtenQuestions = (unit) => materialSourceQuestions(unit.id).filter((question) => question.kind === 'written' && !question.added)

test('中学の社会の全58単元に、資料を読んで文で書く問題が10問ずつ、計580問ある', () => {
  assert.equal(junior.length, 58)
  assert.deepEqual(MATERIAL_WRITTEN_QUESTIONS_PER_UNIT, { geography: 10, history: 10, civics: 10 })
  const wrong = junior.filter((unit) => writtenQuestions(unit).length !== 10).map((unit) => `${unit.id}: ${writtenQuestions(unit).length}問`)
  assert.deepEqual(wrong, [])
  assert.equal(junior.reduce((sum, unit) => sum + writtenQuestions(unit).length, 0), 580)
})

test('資料を読んで書く問題はどれも、図・2つ以上の読み取り方・模範解答・1〜3の観点・解説を持つ', () => {
  const problems = []
  for (const unit of junior) {
    writtenQuestions(unit).forEach((question, index) => {
      const where = `${unit.id} 書く#${index + 1}`
      if (question.level !== 'exam') problems.push(`${where}: 入試の段でない`)
      if (!question.figure) problems.push(`${where}: 図がない`)
      if (!(question.read?.length >= 2) || question.read.some((line) => !(line?.trim().length >= 4))) problems.push(`${where}: 図の読み取り方が足りない`)
      if (!(question.model?.length >= 15) || !question.model.endsWith('。')) problems.push(`${where}: 模範解答が短いか、文で終わらない`)
      if (!(question.rubric?.length >= 1 && question.rubric.length <= 3) || question.rubric.some(([name, note]) => !name || !(note?.length >= 8))) problems.push(`${where}: 観点がおかしい`)
      if (!(question.explanation?.length >= 20)) problems.push(`${where}: 解説が短い`)
    })
  }
  assert.deepEqual(problems, [])
})

test('「〜」という語を使って書く問題は、模範解答がその語を使っている', () => {
  const problems = []
  for (const unit of junior) {
    for (const question of writtenQuestions(unit)) {
      const words = [...question.text.matchAll(/「([^」]+)」/g)].map((match) => match[1]).filter(() => /という語を使って|という語句を使って/.test(question.text))
      for (const word of words) if (!question.model.includes(word)) problems.push(`${unit.id}: 「${word}」が模範解答にない（${question.text.slice(0, 24)}）`)
    }
  }
  assert.deepEqual(problems, [])
})
