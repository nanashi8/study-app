// 高校の6冊の全単元に、共通テストで答えに使う事項の一覧を持つ（requests/2026-12-04-high-school-common-test-expand.json の common-test-knowledge）。
// 母集団：地理総合20・歴史総合38・地理探究29・日本史探究52・物理32・化学32の全203単元と、一覧（docs/audits/high-common-test-knowledge.json）の全事項。
// 決まり：単元が受けもつ学習指導要領の小項目ごとに事項が1つあり、その事項は単元の重要語句で、書いた問題がその語句を問い、要点の黒塗りに出る。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ALL_SUBJECT_UNITS } from '../src/data/subjects/index.js'
import { hiddenPhrases } from '../src/lib/subjectPointMask.js'
import { pointLines } from '../scripts/checks/subject-point-coverage.mjs'

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const KNOWLEDGE = read('../docs/audits/high-common-test-knowledge.json').units
const SOCIAL = read('../docs/audits/high-social-curriculum.json')
const SCIENCE = read('../docs/audits/high-science-curriculum.json')
const CURRICULUM = [...['geoSogo', 'hisSogo', 'geoTankyu', 'jhsTankyu'].flatMap((book) => SOCIAL[book]), ...SCIENCE.physics, ...SCIENCE.chemistry]
const BOOKS = { geoSogo: 20, hisSogo: 38, geoTankyu: 29, jhsTankyu: 52, physics: 32, chemistry: 32 }
const asks = (question, term) => question.answer === term || (question.text ?? '').includes(term)
  || (question.choices ?? []).some((choice) => choice.includes(term)) || (question.items ?? []).some((item) => item.includes(term))

test('高校の6冊の全203単元に、受けもつ小項目ごとの事項があり、事項は重要語句で、問題で問われ、要点の黒塗りに出る', () => {
  const units = ALL_SUBJECT_UNITS.filter((unit) => BOOKS[unit.book])
  for (const [book, count] of Object.entries(BOOKS)) assert.equal(units.filter((unit) => unit.book === book).length, count, book)
  const problems = []
  let total = 0
  for (const unit of units) {
    const items = new Set(CURRICULUM.filter((entry) => entry.unit === unit.id).map((entry) => entry.item))
    const rows = KNOWLEDGE[unit.id] ?? []
    total += rows.length
    const listed = new Set(rows.map((row) => row.item))
    for (const item of items) if (!listed.has(item)) problems.push(`${unit.id}: 小項目「${item}」の事項がない`)
    const hidden = new Set(pointLines(unit).flatMap((line) => hiddenPhrases(line.text, { terms: unit.terms.map((term) => term.term), marks: line.marks, show: line.show })))
    for (const row of rows) {
      if (!items.has(row.item)) problems.push(`${unit.id}: 「${row.item}」はこの単元の小項目でない`)
      if (!unit.terms.some((term) => term.term === row.term)) problems.push(`${unit.id}: 「${row.term}」が重要語句にない`)
      const question = unit.questions.find((item) => item.id === row.question)
      if (!question) problems.push(`${unit.id}: 問題 ${row.question} がない`)
      else if (!asks(question, row.term)) problems.push(`${unit.id}: ${row.question} が「${row.term}」を問わない`)
      if (!hidden.has(row.term)) problems.push(`${unit.id}: 「${row.term}」が要点の黒塗りに出ない`)
    }
  }
  assert.deepEqual(problems, [])
  assert.equal(total, 258)
})
