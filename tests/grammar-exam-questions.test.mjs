// 入試をもとにした文法・語法の問題（requests/2026-12-26-grammar-exam-questions.json）の全件の確かめ。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GRAMMAR_PRACTICE } from '../src/data/grammar.js'
import { GRAMMAR_EXAM, GRAMMAR_EXAM_TRACKS, grammarExamQuestions } from '../src/data/grammar-exam/index.js'
import { GRAMMAR_EXAM_REFS } from '../src/data/grammar-exam/refs.js'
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

// 2026-12-27、3級の16問が大学入試の誤りの指摘にならっていて、「高校入試」の中に〔参考：中央大〕の問題が出ていた
// （requests/2026-12-27-grammar-exam-track-mix.json）。
test('高校入試の430問は高校入試だけ、大学入試の1,260問は大学入試だけにならい、形式も参考にした大問と合う', () => {
  const formatOf = {
    choice: /空所に入る語句を選ぶ|文章の流れに合う語句・文を選ぶ/u,
    usage: /空所に入る語句を選ぶ/u,
    'word-order': /語句を並べかえる/u,
    form: /語を適切な形にする/u,
    dialogue: /対話の空所を選ぶ|会話の空所に入る文を選ぶ/u,
    rewrite: /同じ意味に書き換える|同じ内容の文を選ぶ/u,
    error: /下線部から誤りを選ぶ/u,
    'same-usage': /同じ使い方の語を選ぶ/u,
    'common-word': /2つの空所に共通する1語/u,
  }
  const counts = { high: 0, university: 0 }
  for (const item of GRAMMAR_EXAM) {
    const exam = basis.exams[item.examRef]
    assert.equal(/高等学校/u.test(exam.name) ? 'high' : 'university', item.examTrack, `${item.id}: ${exam.name}`)
    assert.equal(GRAMMAR_EXAM_REFS[item.examRef], item.examTrack, item.id)
    assert.match(exam.format, formatOf[item.questionType], `${item.id}: ${item.examRef}`)
    counts[item.examTrack] += 1
  }
  assert.deepEqual(counts, { high: 430, university: 840 + 420 })
})

test('高校入試の43単元に10問ずつ、大学入試の84単元に15問ずつあり、1単元に6つ以上の形式がある', () => {
  assert.equal(GRAMMAR_REFERENCE_UNITS.length, 127)
  for (const unit of GRAMMAR_REFERENCE_UNITS) {
    const items = GRAMMAR_EXAM.filter((item) => item.unitId === unit.id)
    // 2026-12-27、大学入試の単元に5問ずつ足した（requests/2026-12-27-university-exam-expand.json）。
    assert.equal(items.length, items[0].examTrack === 'university' ? 15 : 10, unit.id)
    assert.ok(new Set(items.map((item) => item.questionType)).size >= 6, unit.id)
  }
  assert.equal(GRAMMAR_EXAM.length, 1690)
  assert.equal(GRAMMAR_EXAM.filter((item) => item.examTrack === 'university').length, 1260)
})

test('足りなかった形式が、高校入試・大学入試の両方にそろう', () => {
  const types = (track) => new Set(GRAMMAR_EXAM.filter((item) => item.examTrack === track).map((item) => item.questionType))
  // 誤りの指摘は、調べた高校入試になかったので、大学入試の区分だけに置く。
  const high = types('high')
  const university = types('university')
  for (const type of ['choice', 'usage', 'form', 'dialogue', 'rewrite', 'word-order']) {
    assert.ok(high.has(type), `高校入試 ${type}`)
    assert.ok(university.has(type), `大学入試 ${type}`)
  }
  assert.ok(university.has('error') && !high.has('error'))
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
