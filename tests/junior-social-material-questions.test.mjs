// 中学の社会の全58単元に足した、資料を読んで答える問題（依頼台帳 requests/2026-12-01-junior-social-100.json の material-questions）。
// 単元ごとに、選ぶ・並べる・数を入れる問題を17問。どれも図と図の読み取り方を持ち、選択肢・並べるもの・計算の手順のすべてに説明がある。
// 図が375pxの画面で読めることは tests/junior-social-science-figure-layout.test.mjs（図を使う全問の問題の図）が確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ALL_SUBJECT_UNITS, MATERIAL_QUESTIONS_PER_UNIT, materialSourceQuestions } from '../src/data/subjects/index.js'
import { QUESTION_TEXT_LEAK_FIXES } from '../src/data/subjects/answerLeakFixes.js'

const SOCIAL = ['geography', 'history', 'civics']
const junior = ALL_SUBJECT_UNITS.filter((unit) => SOCIAL.includes(unit.book))
const figureQuestions = (unit) => materialSourceQuestions(unit.id).filter((question) => question.kind !== 'written' && !question.added)
const flat = (figure) => (figure ? [figure, ...(figure.type === 'set' ? figure.items.flatMap(flat) : [])] : [])

test('中学の社会の全58単元（地理19・歴史21・公民18）に、資料を読んで答える問題が17問ずつ、計986問ある', () => {
  assert.deepEqual(SOCIAL.map((book) => junior.filter((unit) => unit.book === book).length), [19, 21, 18])
  assert.deepEqual(MATERIAL_QUESTIONS_PER_UNIT, { geography: 17, history: 17, civics: 17 })
  const wrong = junior.filter((unit) => figureQuestions(unit).length !== 17).map((unit) => `${unit.id}: ${figureQuestions(unit).length}問`)
  assert.deepEqual(wrong, [])
  assert.equal(junior.reduce((sum, unit) => sum + figureQuestions(unit).length, 0), 986)
})

test('資料を読む問題はどれも、入試の段で、図と2つ以上の読み取り方を持つ', () => {
  const problems = []
  for (const unit of junior) {
    figureQuestions(unit).forEach((question, index) => {
      const where = `${unit.id}#${index + 1}`
      if (question.level !== 'exam') problems.push(`${where}: 入試の段でない`)
      if (!question.figure) problems.push(`${where}: 図がない`)
      if (!(question.read?.length >= 2) || question.read.some((line) => !(line?.trim().length >= 4))) problems.push(`${where}: 図の読み取り方が足りない`)
      if (!(question.explanation?.length >= 20)) problems.push(`${where}: 解説が短い`)
    })
  }
  assert.deepEqual(problems, [])
})

test('選ぶ問題は4つの選択肢すべてに説明があり、並べる問題はすべての項目に理由が、数を入れる問題は答え・単位・手順がある', () => {
  const problems = []
  for (const unit of junior) {
    figureQuestions(unit).forEach((question, index) => {
      const where = `${unit.id}#${index + 1}`
      const kind = question.kind ?? 'choice'
      if (kind === 'choice') {
        if (question.choices?.length !== 4) problems.push(`${where}: 選択肢が4つでない`)
        if (question.choices?.some(([text, note]) => !text || !(note?.length >= 8))) problems.push(`${where}: 説明のない選択肢がある`)
        if (new Set(question.choices?.map(([text]) => text)).size !== 4) problems.push(`${where}: 同じ選択肢がある`)
      } else if (kind === 'order') {
        if (!(question.items?.length >= 3) || question.items.some(([text, why]) => !text || !(why?.length >= 6))) problems.push(`${where}: 並べる項目か理由が足りない`)
      } else if (kind === 'number') {
        if (typeof question.answer !== 'number' || !(question.steps?.length >= 2)) problems.push(`${where}: 答えか手順がない`)
      } else problems.push(`${where}: 形 ${kind} は資料を読む問題でない`)
    })
  }
  assert.deepEqual(problems, [])
})

test('歴史の史料（document）と地理の地形図（topomap）を新しい図の型として使い、単元ごとに複数の型の資料がある', () => {
  const types = (unitIds) => new Set(junior.filter((unit) => unitIds(unit)).flatMap((unit) => figureQuestions(unit).flatMap((question) => flat(question.figure).map((figure) => figure.type))))
  assert.ok(types((unit) => unit.book === 'history').has('document'))
  assert.ok(types((unit) => unit.book === 'geography').has('topomap'))
  const kinds = read('src/data/subjects/figureKinds.js')
  for (const type of ['document', 'topomap']) assert.ok(kinds.includes(`'${type}'`), type)
  const narrow = junior.filter((unit) => new Set(figureQuestions(unit).flatMap((question) => flat(question.figure).map((figure) => figure.type))).size < 3).map((unit) => unit.id)
  assert.deepEqual(narrow, [])
})

test('資料を読む問題は、単元の問題の一覧（入試の段）に入り、同じ問題文がない', () => {
  const problems = []
  const seen = new Map()
  for (const unit of junior) {
    // 答えの一部が出ていた問題文は answerLeakFixes.js で書き直したので、元の文でも引く（requests/2026-12-10-social-answer-leak.json）。
    const texts = new Set(unit.questions.flatMap((question) => [question.text, QUESTION_TEXT_LEAK_FIXES[question.id]?.[0]].filter(Boolean)))
    for (const question of materialSourceQuestions(unit.id)) {
      if (!texts.has(question.text)) problems.push(`${unit.id}: 一覧にない「${question.text.slice(0, 20)}」`)
      if (seen.has(question.text)) problems.push(`${unit.id}: ${seen.get(question.text)} と同じ問題文`)
      seen.set(question.text, unit.id)
    }
  }
  assert.deepEqual(problems, [])
})

function read(path) {
  return readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
}
