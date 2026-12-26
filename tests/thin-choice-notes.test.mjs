// 全教材の選ぶ問題で、選択肢の説明が短すぎて理由の分からないものを出さない（requests/2026-12-27-all-content-truth-and-explanations.json）。
// 2026-12-27 利用者「すべてのコンテンツに誤りがないか。解説が丁寧か確認改定しなさい。」
// 「南極。」「それは分子結晶。」のような10字未満の説明が、社会・理科の選ぶ問題に3,317件、語句テストに262件、古典に49件、国語の語彙に3,990件あった。
import assert from 'node:assert/strict'
import test from 'node:test'

import { moreQuestionRecords, questionRecords } from './question-records.mjs'
import { NOTE_EXPANSIONS } from '../src/data/subjects/noteExpansions.js'
import { ALL_SUBJECT_TERMS, getSubjectQuestion } from '../src/data/subjects/index.js'

const MIN = 10
const records = [...questionRecords(), ...moreQuestionRecords()]

test('全教材の選ぶ問題で、選択肢の説明が10字以上ある', () => {
  assert.ok(records.length >= 30169, `問題が ${records.length}問しか集まっていない`)
  const thin = records.flatMap(({ bank, id, choices, notes }) => notes
    .map((note, index) => ({ bank, id, choice: choices[index], note: note ?? '' }))
    .filter(({ note }) => [...note].length < MIN)
    .map(({ bank: from, id: at, choice, note }) => `${from} ${at}「${choice}」＝${note}`))
  assert.deepEqual(thin, [])
})

test('社会・理科の語句の意味が10字以上ある', () => {
  assert.deepEqual(ALL_SUBJECT_TERMS.filter(({ meaning }) => [...meaning].length < MIN).map(({ id }) => id), [])
})

test('書き直した説明3,317件は、今の問題にそのまま出て、元の説明より長い', () => {
  assert.equal(Object.values(NOTE_EXPANSIONS).flat().length, 3317)
  for (const [id, rows] of Object.entries(NOTE_EXPANSIONS)) {
    const question = getSubjectQuestion(id)
    for (const [choice, from, to] of rows) {
      assert.equal(question.notes[choice], to, `${id}: ${choice}`)
      assert.ok(to.length > from.length, `${id}: ${choice}`)
    }
  }
})
