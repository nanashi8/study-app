// 中学の社会の重要語句の数と中身（依頼台帳 requests/2026-12-01-junior-social-80.json の terms-expanded）。
// 細かい所まで網羅する数（地理900以上・歴史1300以上・公民700以上）。全58単元の語句が、意味・解説を文で持ち、
// 意味の文に語句が入らず、同じ教科の中で語句が重ならない。足した語句の中身は、用語集・日本語・読みの各台帳（--stamp）で読んだ。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_SUBJECT_UNITS, normalizeWrittenTerm } from '../src/data/subjects/index.js'

const MIN = { geography: 900, history: 1300, civics: 700 }
const units = ALL_SUBJECT_UNITS.filter((unit) => unit.book in MIN)

test('地理900以上・歴史1300以上・公民700以上', () => {
  assert.equal(units.length, 58)
  for (const [book, min] of Object.entries(MIN)) {
    const count = units.filter((unit) => unit.book === book).reduce((sum, unit) => sum + unit.terms.length, 0)
    assert.ok(count >= min, `${book}: ${count}語`)
  }
})

test('どの単元にも語句があり、どの語句も意味と解説を文で持つ', () => {
  const problems = []
  for (const unit of units) {
    // いちばん少ないのは公民の最後の探究の単元（civ-18 より良い社会を目指して、15語）。
    if (unit.terms.length < 15) problems.push(`${unit.id}: 語句が ${unit.terms.length}`)
    for (const term of unit.terms) {
      if (!(term.meaning?.length >= 4) || !term.meaning.endsWith('。')) problems.push(`${term.id}: 意味`)
      if (!(term.note?.length >= 20) || !term.note.endsWith('。')) problems.push(`${term.id}: 解説`)
      if (normalizeWrittenTerm(term.meaning).includes(normalizeWrittenTerm(term.term))) problems.push(`${term.id}: 意味に語句が入る`)
    }
  }
  assert.deepEqual(problems, [])
})

test('中学の社会3冊の中で、同じ語句を二重に載せない', () => {
  const seen = new Map()
  const problems = []
  for (const unit of units) {
    for (const term of unit.terms) {
      const key = normalizeWrittenTerm(term.term)
      if (seen.has(key)) problems.push(`${term.term}: ${seen.get(key)} と ${unit.id}`)
      else seen.set(key, unit.id)
    }
  }
  assert.deepEqual(problems, [])
})
