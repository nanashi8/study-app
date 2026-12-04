// 黒塗りする箇所を、黒塗りの前も押して見えたときも同じ赤い字にそろえる
// （2026-12-04 利用者「全教科の、黒塗りする部分の黒塗り前を赤塗りで統一してしなさい。」、
//  requests/2026-12-04-high-school-common-test-expand.json の red-unified）。
// 黒塗りがあるのは社会・理科の単元のページの要点（中学の6冊と高校の6冊、全305単元）で、どれも SubjectMaskedText を通る。
// 画面で全305単元の色を確かめるのは tests/subject-point-blackout-screen.test.mjs。ここでは決まりの置き場所を確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { ALL_SUBJECT_UNITS } from '../src/data/subjects/index.js'
import { maskUnits } from '../scripts/checks/subject-point-mask-quality.mjs'

const css = readFileSync('src/index.css', 'utf8')
const rule = (selector) => {
  const at = css.indexOf(`${selector} {`)
  assert.ok(at >= 0, `${selector} の決まりがない`)
  return css.slice(at, css.indexOf('}', at))
}

test('黒塗りの前の隠す箇所と、押して見えた箇所は、同じ赤い字で、下線も黄色の下地もない', () => {
  assert.match(css, /--subject-mask-red: #dc2626;/)
  const red = css.slice(css.indexOf('.subject-mask.subject-mask-shown rt,'))
  assert.match(red.slice(0, red.indexOf('}')), /\.subject-mask-open,\n\.subject-mask-open rt \{\n {2}color: var\(--subject-mask-red\);/)
  assert.match(rule('.subject-mask.subject-mask-shown'), /background: transparent;\n {2}color: var\(--subject-mask-red\);/)
  const open = css.slice(css.indexOf('/* 社会・理科の要点の黒塗り'), css.indexOf('.koten-ruby > rt,'))
  assert.doesNotMatch(open, /underline|#fde68a/)
})

test('黒塗りのある全教科（12冊・305単元）が、同じ部品で黒塗りする', () => {
  const books = [...new Set(maskUnits().map((unit) => unit.book))].sort()
  assert.deepEqual(books, ['chemistry', 'civics', 'geoSogo', 'geoTankyu', 'geography', 'hisSogo', 'history', 'jhsTankyu', 'physics', 'science1', 'science2', 'science3'])
  assert.equal(maskUnits().length, 305)
  assert.deepEqual([...new Set(ALL_SUBJECT_UNITS.map((unit) => unit.book))].sort(), books, '黒塗りの検査に入らない冊がない')
  // 隠す箇所の見た目を持つ部品はほかにない（黒塗りの class を使うのは SubjectMaskedText だけ）。
  const sources = readdirSync('src', { recursive: true }).filter((name) => /\.(jsx|js)$/.test(name))
  const users = sources.filter((name) => readFileSync(join('src', name), 'utf8').includes('subject-mask-open'))
  assert.deepEqual(users, ['components/SubjectMaskedText.jsx'])
})
