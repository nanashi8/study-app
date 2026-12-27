// 大学入試の問題の充実（requests/2026-12-27-university-exam-expand.json）の全件の確かめ。
//   文法84単元×15問・現代文14本77問・古典684問・長文の設問175問・リスニング150問（どれも前の約1.5倍）と、
//   足した問題の答え・説明・〔参考：◯◯〕の記録・読み直しの指紋。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GRAMMAR_EXAM } from '../src/data/grammar-exam/index.js'
import { GENDAI_PASSAGES, GENDAI_TRACKS } from '../src/data/gendai/index.js'
import { KOTEN_GRAMMAR_QUESTIONS } from '../src/data/koten-grammar-questions.js'
import { KOTEN_CULTURE_QUESTIONS } from '../src/data/koten-culture.js'
import { KOTEN_INTERPRETATIONS } from '../src/data/koten-interpretations.js'
import { KANBUN_KUNDOKU_EXERCISES } from '../src/data/kanbun-kundoku.js'
import { PASSAGES } from '../src/data/passages.js'
import { getReadingQuestions } from '../src/data/reading-questions.js'
import { LISTENING_ITEMS } from '../src/data/listening.js'
import { COMPREHENSION_REFERENCE_RANGES } from '../src/data/exam-references/comprehension.js'
import { expandReferenceRanges } from '../src/lib/examReferences.js'
import { addedUniversityQuestions, readUniversityExamReview, universityExamFingerprints } from '../scripts/checks/university-exam-review.mjs'

const UNIVERSITY_LEVELS = ['pre2', 'pre2plus', '2', 'pre1', '1']
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const ledger = (name) => JSON.parse(read(`docs/audits/${name}.json`))
const added = addedUniversityQuestions()

test('文法・語法の大学入試の区分は、全84単元に15問ずつ（840問から1,260問）', () => {
  const units = Map.groupBy(GRAMMAR_EXAM.filter((item) => item.examTrack === 'university'), (item) => item.unitId)
  assert.equal(units.size, 84)
  for (const [unitId, items] of units) assert.equal(items.length, 15, unitId)
})

test('現代文の大学入試コースは14本77問（9本49問から）で、共通テスト型だけに参考の名前が付く', () => {
  const passages = GENDAI_PASSAGES.filter((passage) => ['common', 'private'].includes(passage.track))
  assert.equal(passages.length, 14)
  assert.equal(passages.reduce((sum, passage) => sum + passage.lessons.length, 0), 77)
  assert.equal(GENDAI_TRACKS.common.reference, '共通テスト')
  assert.equal(GENDAI_TRACKS.private.reference, undefined)
})

test('古文・漢文は684問（452問から）で、足した232問の参考は開いて確かめた入試だけ', () => {
  assert.deepEqual(
    [KOTEN_GRAMMAR_QUESTIONS, KOTEN_INTERPRETATIONS, KOTEN_CULTURE_QUESTIONS, KANBUN_KUNDOKU_EXERCISES].map((items) => items.length),
    [360, 96, 168, 60],
  )
  const basis = ledger('classics-exam-basis')
  const names = new Set(Object.values(basis.exams).map((exam) => exam.name))
  for (const [content, count] of Object.entries(basis.added)) {
    const items = Object.values(added[content])
    assert.equal(items.length, count, content)
    const referenced = items.filter((item) => item.reference)
    assert.equal(referenced.length, basis.referenced[content], `${content}: 参考の付いた数`)
    for (const item of referenced) for (const name of item.reference.split('・')) assert.ok(names.has(name), `${item.id}: ${name}`)
  }
})

test('大学入試の段の長文26本の設問は175問（115問から）で、足した60問は全部に答え・和訳・選択肢の説明・言い換え・参考がある', () => {
  const passages = PASSAGES.filter((passage) => UNIVERSITY_LEVELS.includes(passage.level))
  assert.equal(passages.length, 26 + 4)
  assert.equal(passages.reduce((sum, passage) => sum + getReadingQuestions(passage.id).length, 0), 175 + 27)
  const references = expandReferenceRanges(COMPREHENSION_REFERENCE_RANGES, '#')
  assert.equal(Object.keys(added.reading).length, 60 + 8)
  for (const [key, question] of Object.entries(added.reading)) {
    const [passageId, number] = key.split('#')
    assert.equal(question.choices.filter((choice) => choice === question.answer).length, 1, key)
    assert.equal(new Set(question.choices).size, 4, key)
    assert.ok(question.questionJa && question.explain.length >= 60 && question.paraphrase.length > 0, key)
    for (const choice of question.choices) {
      assert.ok(question.choiceTranslations[choice], `${key}: ${choice} の和訳`)
      assert.match(question.notes[choice], /第\d+/u, `${key}: ${choice} の説明に本文の箇所がない`)
    }
    assert.ok(references.get(`${passageId}#${number.padStart(2, '0')}`), `${key}: 参考がない`)
  }
})

test('大学入試の段のリスニングは150問（100問から）で、足した50問は全部に答え・説明があり、参考のないものは理由が台帳にある', () => {
  for (const level of UNIVERSITY_LEVELS) assert.equal(LISTENING_ITEMS.filter((item) => item.level === level).length, 30, level)
  const references = expandReferenceRanges(COMPREHENSION_REFERENCE_RANGES, '_')
  const basis = ledger('comprehension-exam-basis')
  assert.equal(Object.keys(added.listening).length, 50)
  for (const [id, item] of Object.entries(added.listening)) {
    assert.ok(item.choices.some((choice) => choice.id === item.answer), id)
    assert.ok(item.questionJa && item.explain.length >= 50, id)
    for (const choice of item.choices) assert.ok(item.notes[choice.id]?.length >= 15, `${id}/${choice.id}`)
    assert.equal(Boolean(references.get(id)), !basis.notCredited.ids.includes(id), `${id}: 参考`)
  }
  assert.ok(basis.notCredited.why.length > 20)
  for (const [key, exam] of Object.entries(basis.exams)) assert.match(exam.url, /^https:\/\//u, key)
  for (const [id, entry] of Object.entries(basis.problems)) assert.ok(basis.exams[entry.exam], id)
})

test('長文の設問とリスニングの答え合わせに〔参考：◯◯〕の部品を出す', () => {
  assert.match(read('src/components/ReadingComprehensionCheck.jsx'), /<ExamReference name=\{REFERENCES\.get\(/u)
  assert.match(read('src/screens/ListeningQuiz.jsx'), /<ExamReference name=\{REFERENCES\.get\(item\.id\)\}/u)
})

test('足した古典232問・長文60問・リスニング50問は、全部読み直した中身のまま', () => {
  assert.deepEqual(readUniversityExamReview().reviewed, universityExamFingerprints(), '読み直してから node scripts/checks/university-exam-review.mjs --stamp')
})
