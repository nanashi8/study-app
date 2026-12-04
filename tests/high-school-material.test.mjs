// 高校の社会4冊の全139単元に足した、共通テストの形の資料を読む問題
// （依頼台帳 requests/2026-12-04-high-school-common-test-100.json の social-material）。
// 単元ごとに入試の段に8問（資料4つに設問2問ずつ）。どれも図（統計の表・年表・史料など）と2つ以上の図の読み取り方、
// 4つの選択肢すべての説明と解説を持つ。答えと根拠が要点の黒塗りに出ることは tests/subject-point-coverage.test.mjs、
// 図が375pxの画面で読めることは tests/junior-social-science-figure-layout.test.mjs（図を使う全問の問題の図）が確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_SUBJECT_UNITS } from '../src/data/subjects/index.js'
import { GEO_SOGO_MATERIAL_QUESTIONS } from '../src/data/subjects/geoSogoMaterial.js'
import { HIS_SOGO_MATERIAL_QUESTIONS } from '../src/data/subjects/hisSogoMaterial.js'
import { GEO_TANKYU_MATERIAL_QUESTIONS } from '../src/data/subjects/geoTankyuMaterial.js'
import { JHS_TANKYU_MATERIAL_QUESTIONS } from '../src/data/subjects/jhsTankyuMaterial.js'

const BOOKS = Object.freeze({
  geoSogo: GEO_SOGO_MATERIAL_QUESTIONS,
  hisSogo: HIS_SOGO_MATERIAL_QUESTIONS,
  geoTankyu: GEO_TANKYU_MATERIAL_QUESTIONS,
  jhsTankyu: JHS_TANKYU_MATERIAL_QUESTIONS,
})
const FIGURE_TYPES = new Set(['table', 'timeline', 'document', 'bars', 'ratio', 'chain'])
const units = ALL_SUBJECT_UNITS.filter((unit) => Object.keys(BOOKS).includes(unit.book))
const materialOf = (unit) => unit.questions.filter((question) => /-m\d{2}$/.test(question.set ?? '') && question.set.startsWith(`${unit.id}-m`))

test('高校の社会の全139単元（地理総合20・歴史総合38・地理探究29・日本史探究52）に、資料を読む問題が8問ずつ、計1,112問ある', () => {
  assert.deepEqual(Object.keys(BOOKS).map((book) => units.filter((unit) => unit.book === book).length), [20, 38, 29, 52])
  for (const [book, byUnit] of Object.entries(BOOKS)) {
    assert.deepEqual(Object.keys(byUnit).sort(), units.filter((unit) => unit.book === book).map((unit) => unit.id).sort(), `${book}: 全単元`)
  }
  const wrong = units.filter((unit) => materialOf(unit).length !== 8).map((unit) => `${unit.id}: ${materialOf(unit).length}問`)
  assert.deepEqual(wrong, [])
  assert.equal(units.reduce((sum, unit) => sum + materialOf(unit).length, 0), 1112)
})

test('資料を読む問題は、資料4つに設問2問ずつで、同じ資料の設問は同じ図を見る', () => {
  const problems = []
  for (const unit of units) {
    const bySet = new Map()
    for (const question of materialOf(unit)) bySet.set(question.set, [...(bySet.get(question.set) ?? []), question])
    if (bySet.size !== 4) problems.push(`${unit.id}: 資料が${bySet.size}つ`)
    for (const [set, questions] of bySet) {
      if (questions.length !== 2) problems.push(`${set}: 設問が${questions.length}問`)
      if (new Set(questions.map((question) => JSON.stringify(question.figure))).size !== 1) problems.push(`${set}: 設問ごとに図がちがう`)
    }
  }
  assert.deepEqual(problems, [])
})

test('資料を読む問題はどれも、入試の段の選ぶ問題で、図と2つ以上の図の読み取り方と解説を持つ', () => {
  const problems = []
  for (const unit of units) {
    for (const question of materialOf(unit)) {
      if (question.level !== 'exam') problems.push(`${question.id}: 入試の段でない`)
      if (question.kind !== 'choice') problems.push(`${question.id}: 選ぶ問題でない`)
      if (!FIGURE_TYPES.has(question.figure?.type)) problems.push(`${question.id}: 図がない（${question.figure?.type}）`)
      if (!(question.figure?.caption ?? question.figure?.title)?.trim()) problems.push(`${question.id}: 図の題がない`)
      if (!(question.read?.length >= 2) || question.read.some((line) => !(line?.trim().length >= 8))) problems.push(`${question.id}: 図の読み取り方が足りない`)
      if (!(question.explanation?.trim().length >= 10)) problems.push(`${question.id}: 解説が短い`)
    }
  }
  assert.deepEqual(problems, [])
})

test('4つの選択肢はすべてちがい、どれにも説明があり、正解は選択肢の中にある', () => {
  const problems = []
  for (const unit of units) {
    for (const question of materialOf(unit)) {
      if (question.choices?.length !== 4) problems.push(`${question.id}: 選択肢が${question.choices?.length}つ`)
      if (new Set(question.choices).size !== question.choices.length) problems.push(`${question.id}: 同じ選択肢がある`)
      if (!question.choices.includes(question.answer)) problems.push(`${question.id}: 正解が選択肢にない`)
      for (const choice of question.choices) {
        if (!question.notes?.[choice]?.trim()) problems.push(`${question.id}: 「${choice}」の説明がない`)
      }
    }
  }
  assert.deepEqual(problems, [])
})

test('表の図は、どの行も列の数がそろう', () => {
  const problems = []
  for (const unit of units) {
    for (const question of materialOf(unit)) {
      const figure = question.figure
      if (figure.type !== 'table') continue
      figure.rows.forEach((row, index) => { if (row.length !== figure.columns.length) problems.push(`${question.id}: 表の${index + 1}行目の列の数`) })
    }
  }
  assert.deepEqual(problems, [])
})
