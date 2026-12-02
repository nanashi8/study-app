// 中学の理科を、入試で問われる形で広げた（依頼台帳 requests/2026-12-02-choice-match-science-100.json の science-expand）。
// 問題作りに使った入試の理科22回の全小問（docs/audits/junior-science-creation-items.json）の話題がアプリにあり、語句を書く小問の語は
// 語句で書いて答えられ、文で書く小問は同じ単元に同じ語をふくむ文で書く問題があり、計算の小問は単元に数を答える問題があり、
// 式を書く小問は単元に式を組み立てる問題がある。全44単元に文で書く問題5問以上・図を読む問題3問以上、計算のある単元に数を答える問題がある。
// 道具は scripts/checks/junior-science-expand.mjs。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_SUBJECT_UNITS, TERM_WRITE_SUBJECTS } from '../src/data/subjects/index.js'
import { creationItemProblems, readCreationItems, scienceUnitCounts, scienceUnitProblems } from '../scripts/checks/junior-science-expand.mjs'

test('問題作りに使った入試の理科22回・全600小問の話題と形が、アプリにそろっている', () => {
  const ledger = readCreationItems()
  assert.equal(Object.keys(ledger.exams).length, 22)
  assert.equal(Object.values(ledger.exams).reduce((sum, exam) => sum + exam.items.length, 0), 600)
  assert.deepEqual(creationItemProblems(ledger), [])
})

test('中学の理科の全44単元に、文で書く問題・図を読む問題・数を答える問題があり、語句を書いて答えられる', () => {
  const counts = scienceUnitCounts()
  assert.equal(counts.length, 44)
  assert.deepEqual(scienceUnitProblems(counts), [])
  assert.ok(TERM_WRITE_SUBJECTS.includes('science'))
  const junior = ALL_SUBJECT_UNITS.filter((unit) => /^sc[123]-/.test(unit.id))
  assert.equal(junior.reduce((sum, unit) => sum + unit.terms.length, 0), 578)
  assert.equal(junior.flatMap((unit) => unit.questions).filter((question) => question.kind === 'written').length, counts.reduce((sum, row) => sum + row.written, 0))
})
