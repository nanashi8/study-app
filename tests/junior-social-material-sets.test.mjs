// 中学の社会の資料つきの問題を、1つの資料に複数の設問・問題箇所を置いたまとまりにする（依頼台帳 requests/2026-12-01-material-sets.json の every-material-multiple）。
// 母集団：全58単元の資料つきの問題（資料を読む問題・資料を読んで書く問題と、まとまりのために足した設問）が使う資料すべて。
// 作業前は資料1,266個のうち1,039個が設問1つだけだった。記号1つの地図・雨温図は記号を全部書いた1枚にまとめ、同じ中身の図はそろえ、
// それでも設問が1つの資料には同じ資料の別の箇所・観点を問う設問を足した。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_SUBJECT_UNITS, getSubjectQuestion, materialSets, materialSourceQuestions } from '../src/data/subjects/index.js'
import { MATERIAL_ADDED_PER_UNIT } from '../src/data/subjects/materialAdded.js'

const SOCIAL = ['geography', 'history', 'civics']
const junior = ALL_SUBJECT_UNITS.filter((unit) => SOCIAL.includes(unit.book))
const withoutCaption = (figure) => { const { caption, ...rest } = figure ?? {}; return JSON.stringify(rest) }

test('全58単元の資料すべてに、設問が2つ以上ある（資料1,001個・設問2,133問）', () => {
  assert.equal(junior.length, 58)
  const single = []
  let sets = 0
  let questions = 0
  for (const unit of junior) {
    for (const set of materialSets(unit.id)) {
      sets += 1
      questions += set.questionIds.length
      if (set.questionIds.length < 2) single.push(set.id)
    }
  }
  assert.deepEqual(single, [])
  assert.equal(sets, 1001)
  assert.equal(questions, 2133)
})

test('資料のまとまりの設問は、どれも題を除いて同じ図を使い、資料つきの問題はすべてどれかのまとまりに入る', () => {
  const problems = []
  for (const unit of junior) {
    const inSets = new Set()
    for (const set of materialSets(unit.id)) {
      for (const id of set.questionIds) {
        inSets.add(id)
        const question = getSubjectQuestion(id)
        if (!question) problems.push(`${set.id}: ${id} がない`)
        else if (withoutCaption(question.figure) !== withoutCaption(set.figure)) problems.push(`${set.id}: ${id} の図がまとまりの図とちがう`)
      }
    }
    const material = unit.questions.filter((question) => question.set)
    if (material.length !== materialSourceQuestions(unit.id).length) problems.push(`${unit.id}: まとまりの印のない資料の問題がある`)
    for (const question of material) if (!inSets.has(question.id)) problems.push(`${unit.id}: ${question.id} がまとまりに入っていない`)
  }
  assert.deepEqual(problems, [])
})

test('まとまりのために足した設問567問は、どれも図の読み取り方・4つの選択肢すべての説明・解説を持ち、同じ資料のほかの設問と問いがちがう', () => {
  const problems = []
  let added = 0
  for (const unit of junior) {
    const source = materialSourceQuestions(unit.id)
    const extra = source.filter((question) => question.added)
    added += extra.length
    if (extra.length !== (MATERIAL_ADDED_PER_UNIT[unit.id] ?? 0)) problems.push(`${unit.id}: 足した数 ${extra.length} と materialAdded.js がちがう`)
    for (const question of extra) {
      const where = `${unit.id}「${question.text.slice(0, 24)}」`
      if (!question.figure) problems.push(`${where}: 図がない`)
      if (!(question.read?.length >= 2)) problems.push(`${where}: 図の読み取り方が足りない`)
      if (question.choices?.length !== 4 || question.choices.some(([text, note]) => !text || !(note?.length >= 8))) problems.push(`${where}: 選択肢と説明`)
      if (!(question.explanation?.length >= 20)) problems.push(`${where}: 解説が短い`)
    }
  }
  assert.equal(added, 567)
  assert.deepEqual(problems, [])
})
