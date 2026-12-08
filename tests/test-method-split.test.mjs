// 重い画面テストの確かめ方の見直し（requests/2026-12-09-test-method-skills.json、表は docs/audits/test-method-split-2026-12-09.md）。
// 1問ごとの中身はデータのテストで全件、画面では崩れやすい代表だけを開く。その仕組みが保たれていることを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ALL_SUBJECT_QUESTIONS, ALL_SUBJECT_UNITS } from '../src/data/subjects/index.js'
import {
  coverTags, longestUnbreakable, oneQuestionPerFigure, representativeQuestions, representatives, representativeUnits, unitFigureTags,
} from './representatives.mjs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('代表：同じ形の中で、物差しごとにいちばん大きいものと最初のものを、元の順で選ぶ', () => {
  const items = [
    { kind: 'a', text: 'xx', n: 1 }, { kind: 'a', text: 'xxxxx', n: 0 }, { kind: 'a', text: 'x', n: 9 },
    { kind: 'b', text: 'y', n: 0 }, { kind: 'b', text: 'y', n: 0 },
  ]
  const picked = representatives(items, { group: (item) => item.kind, measures: { text: (item) => item.text.length, n: (item) => item.n } })
  assert.deepEqual(picked, [items[0], items[1], items[2], items[3]])
  // 印のどれもが入るように足す。
  assert.deepEqual(coverTags([1, 2, 3, 4], [1], (n) => [n % 2 ? 'odd' : 'even', n === 4 ? 'four' : 'x']), [1, 2, 4])
  assert.equal(longestUnbreakable('日本語は数えない', ['abc def', 'http://example.com/x']), 20)
})

test('代表の問題は、全問の中のどの形（教科・形・段階・図の種類・読み取り方）からも選ばれ、各形の最長の文・切れない並びをふくむ', () => {
  const picked = new Set(representativeQuestions(ALL_SUBJECT_QUESTIONS))
  const key = (question) => [question.subject, question.kind, question.level, question.figure?.type ?? 'none', question.read?.length ? 'read' : ''].join('|')
  const shapes = new Set(ALL_SUBJECT_QUESTIONS.map(key))
  assert.deepEqual([...shapes].filter((shape) => ![...picked].some((question) => key(question) === shape)), [])
  for (const shape of shapes) {
    const members = ALL_SUBJECT_QUESTIONS.filter((question) => key(question) === shape)
    const longest = Math.max(...members.map((question) => question.text.length))
    assert.ok([...picked].some((question) => key(question) === shape && question.text.length === longest), `${shape} の最長の問題文`)
  }
  assert.ok(picked.size < ALL_SUBJECT_QUESTIONS.length / 10, `代表 ${picked.size}問`)
})

test('代表の単元は、全冊と、全部の図の種類・図解の名前をふくむ', () => {
  const picked = representativeUnits(ALL_SUBJECT_UNITS)
  assert.deepEqual([...new Set(ALL_SUBJECT_UNITS.map((unit) => unit.book))].filter((book) => !picked.some((unit) => unit.book === book)), [])
  const tags = new Set(picked.flatMap(unitFigureTags))
  assert.deepEqual([...new Set(ALL_SUBJECT_UNITS.flatMap(unitFigureTags))].filter((tag) => !tags.has(tag)), [])
})

test('図の確かめは、異なる図をどれも1回ずつ描く', () => {
  const withFigure = ALL_SUBJECT_QUESTIONS.filter((question) => question.figure)
  const once = oneQuestionPerFigure(withFigure)
  assert.equal(once.length, new Set(withFigure.map((question) => JSON.stringify(question.figure))).size)
  assert.ok(once.length < withFigure.length)
})

test('重い画面テストは代表だけを開き、1問ごとの中身は全問のデータのテストが確かめる', () => {
  const uses = {
    'tests/junior-exam-screens.test.mjs': /representativeQuestions\(examQuestions\)/,
    'tests/junior-social-science-screens.test.mjs': /representativeUnits\(ALL_SUBJECT_UNITS\)[\s\S]*representativeQuestions\(all\)/,
    'tests/junior-social-science-figure-layout.test.mjs': /oneQuestionPerFigure\(/,
    'tests/junior-social-science-figure-zoom.test.mjs': /oneQuestionPerFigure\(/,
    'tests/junior-social-material-sets-screen.test.mjs': /representatives\(everySet,/,
    'tests/basic-reading-top-bar.test.mjs': /representatives\(BASIC_READING_PASSAGES,/,
  }
  for (const [file, pattern] of Object.entries(uses)) assert.match(read(file), pattern, file)
  const data = read('tests/subject-practice-all-questions.test.mjs')
  for (const name of ['checkSubjectPractice', 'tokenizeSubjectText', 'creditDisplays', 'longestUnbreakable']) assert.match(data, new RegExp(name))
  // 移した先の表に、6本ともある。
  const table = read('docs/audits/test-method-split-2026-12-09.md')
  for (const file of Object.keys(uses)) assert.ok(table.includes(`| ${file.replace(/^tests\//, '').replace(/\.test\.mjs$/, '')} |`), file)
})
