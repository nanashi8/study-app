// 高校の社会4冊が、学習指導要領（平成30年告示）の地理総合・歴史総合・地理探究・日本史探究の内容の小項目すべてを扱う
// （requests/2026-12-04-high-school-common-test-expand.json の social-curriculum）。
// 母集団：4科目の内容の小項目すべて（docs/audits/high-social-curriculum.json）と、4冊の全単元。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ALL_SUBJECT_UNITS } from '../src/data/subjects/index.js'

const CURRICULUM = JSON.parse(readFileSync(new URL('../docs/audits/high-social-curriculum.json', import.meta.url), 'utf8'))
const BOOKS = { geoSogo: 10, hisSogo: 20, geoTankyu: 9, jhsTankyu: 19 }

test('4科目の内容の小項目すべてが、今の単元と要点に対応づけてあり、4冊のどの単元もどれかの小項目を扱う', () => {
  const problems = []
  for (const [book, itemCount] of Object.entries(BOOKS)) {
    const entries = CURRICULUM[book] ?? []
    const items = new Set(entries.map((entry) => entry.item))
    if (items.size !== itemCount) problems.push(`${book}: 小項目が${items.size}（${itemCount}）`)
    const units = ALL_SUBJECT_UNITS.filter((unit) => unit.book === book)
    const covered = new Set()
    for (const entry of entries) {
      const unit = units.find((item) => item.id === entry.unit)
      if (!unit) { problems.push(`${entry.item}: 単元 ${entry.unit} がない`); continue }
      covered.add(unit.id)
      if (!entry.points.length) problems.push(`${entry.item}: ${unit.id} の要点がない`)
      for (const point of entry.points) if (!unit.points[point - 1]) problems.push(`${entry.item}: ${unit.id} の要点${point}がない`)
    }
    for (const unit of units) if (!covered.has(unit.id)) problems.push(`${unit.id}: どの小項目も扱っていない`)
  }
  assert.deepEqual(problems, [])
})
