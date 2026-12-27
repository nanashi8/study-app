// 読解チェックの英文の質問には、答える前から真下に和訳を出す（2026-12-17 の依頼）。
// 母集団：英語の長文 全46本・270問、英語の名作 全7作品・21問。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { ALL_PASSAGES } from '../src/data/passages.js'
import { getReadingQuestions } from '../src/data/reading-questions.js'
import { LITERATURE_READING_QUESTIONS, LITERATURE_QUESTION_PROMPT_JA } from '../src/data/literature-reading.js'

const source = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const japanese = /[ぁ-んァ-ヶ一-龠]/u

test('英語の長文46本・270問の英文の質問すべてに和訳がある', () => {
  let count = 0
  for (const passage of ALL_PASSAGES) {
    getReadingQuestions(passage.id).forEach((question, index) => {
      const label = `${passage.id}#${index + 1}`
      assert.match(question.q, /[A-Za-z]/, `${label}: 質問が英文ではありません`)
      assert.match(question.questionJa ?? '', japanese, `${label}: 質問の和訳がありません`)
      assert.match(question.questionJa, /[。？]$/u, `${label}: 和訳が文で終わっていません`)
      count += 1
    })
  }
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(ALL_PASSAGES.length, 46)
  // 2026-12-27、大学入試の段（準2級〜1級）に、入試の問われ方をもとにした長文の設問60問を足した（requests/2026-12-27-university-exam-expand.json）。
  assert.equal(count, 270)
})

test('英語の名作7作品・21問の英文の質問すべてに和訳がある', () => {
  const ids = new Set()
  for (const questions of Object.values(LITERATURE_READING_QUESTIONS)) {
    for (const question of questions) {
      ids.add(question.id)
      assert.match(question.promptJa ?? '', japanese, `${question.id}: 質問の和訳がありません`)
      assert.match(question.promptJa, /[。？]$/u, `${question.id}: 和訳が文で終わっていません`)
    }
  }
  assert.equal(Object.keys(LITERATURE_READING_QUESTIONS).length, 7)
  assert.equal(ids.size, 21)
  // 和訳の表に、もう無い設問の訳を残さない。
  assert.deepEqual(Object.keys(LITERATURE_QUESTION_PROMPT_JA).sort(), [...ids].sort())
})

test('読解チェックは、英文の質問の真下に和訳を答える前から出し、答え合わせでくり返さない', () => {
  const check = source('src/components/ReadingComprehensionCheck.jsx')
  // 答えたかどうか（graded）で包まずに、質問の直後に出す。
  assert.match(check, /<\/legend>\s*\{\/\*[^]*?\*\/\}\s*\{!practiceMeta && !orderQuestion && \(\s*<p[^>]*data-reading-question-ja>\s*\{question\.questionJa\}/u)
  assert.doesNotMatch(source('src/components/ReadingChoiceExplanations.jsx'), /questionJa/)

  const literature = source('src/screens/LiteratureReader.jsx')
  assert.match(literature, /\{item\.prompt\}\s*<\/p>\s*<p[^>]*data-reading-question-ja>\s*\{item\.promptJa\}/u)
})
