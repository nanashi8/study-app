// 入試をもとにした文法・語法の問題（requests/2026-12-26-grammar-exam-questions.json）の全件の確かめ。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GRAMMAR_PRACTICE } from '../src/data/grammar.js'
import { GRAMMAR_EXAM, GRAMMAR_EXAM_TRACKS, grammarExamQuestions } from '../src/data/grammar-exam/index.js'
import { GRAMMAR_REFERENCE_UNITS } from '../src/data/grammar-reference/index.js'
import { GRAMMAR_EXAM_REFERENCES } from '../src/data/exam-references/english.js'
import { buildGrammarDeck } from '../src/lib/grammarDeck.js'
import { grammarExamFingerprint, grammarExamIssues, readGrammarExamBasis } from '../scripts/checks/grammar-exam-questions.mjs'

const basis = readGrammarExamBasis()
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('全1,270問が、実際に見た入試の大問と形式に結び付く', () => {
  const exams = new Map(Object.entries(basis.exams))
  assert.equal(Object.keys(basis.problems).length, GRAMMAR_EXAM.length)
  for (const item of GRAMMAR_EXAM) {
    const exam = exams.get(item.examRef)
    assert.ok(exam, `${item.id}: 入試の記録がない`)
    assert.match(exam.url, /^https?:\/\//u, item.examRef)
    assert.equal(basis.problems[item.id].exam, item.examRef, item.id)
    assert.ok(GRAMMAR_EXAM_REFERENCES[item.examRef], `${item.id}: 〔参考：〕の名前がない`)
  }
})

test('全127単元に10問ずつあり、1単元に6つ以上の形式がある', () => {
  assert.equal(GRAMMAR_REFERENCE_UNITS.length, 127)
  for (const unit of GRAMMAR_REFERENCE_UNITS) {
    const items = GRAMMAR_EXAM.filter((item) => item.unitId === unit.id)
    assert.equal(items.length, 10, unit.id)
    assert.ok(new Set(items.map((item) => item.questionType)).size >= 6, unit.id)
  }
  assert.equal(GRAMMAR_EXAM.length, 1270)
})

test('足りなかった形式が、高校入試・大学入試の両方にそろう', () => {
  const types = (track) => new Set(GRAMMAR_EXAM.filter((item) => item.examTrack === track).map((item) => item.questionType))
  // 誤りの指摘は、調べた高校入試になかった。3級の16問は大学入試の形にならう（〔参考：〕に大学の名前を出す）。
  const high = types('high')
  const university = types('university')
  for (const type of ['choice', 'usage', 'form', 'dialogue', 'rewrite', 'word-order', 'error']) {
    assert.ok(high.has(type), `高校入試 ${type}`)
    assert.ok(university.has(type), `大学入試 ${type}`)
  }
  assert.ok(university.has('same-usage') && university.has('common-word'))
  assert.ok(GRAMMAR_EXAM.some((item) => item.extraWords))
})

test('全問に形の誤りがなく、今の中身を1問ずつ読んだ記録がある', () => {
  assert.deepEqual(grammarExamIssues(), [])
  assert.deepEqual(GRAMMAR_EXAM.filter((item) => basis.problems[item.id].read !== grammarExamFingerprint(item)).map((item) => item.id), [])
})

test('入試の区分から全問を解け、各単元のテストと実力診断の問題にも入る', () => {
  const practice = new Set(GRAMMAR_PRACTICE.map((item) => item.id))
  assert.ok(GRAMMAR_EXAM.every((item) => practice.has(item.id)))
  assert.equal(GRAMMAR_EXAM_TRACKS.reduce((sum, track) => sum + grammarExamQuestions(track.id).length, 0), GRAMMAR_EXAM.length)
  assert.match(read('src/screens/Grammar.jsx'), /ExamDivision/u)
  assert.match(read('src/screens/GrammarQuiz.jsx'), /ExamReference/u)
  assert.match(read('src/lib/grammarDiagnostic.js'), /GRAMMAR_PRACTICE/u)
  assert.equal(typeof buildGrammarDeck, 'function')
})
