// 数学の単元の考え方と用語集（依頼台帳 requests/2026-12-08-math-unit-three-steps.json の examples-terms-thinking）。
//   考え方 … 全45単元に、歴史上の発見・使い方から学ぶ考え方のまとめが2文以上ある。
//   用語   … 全45単元に用語集（4語以上・意味つき）があり、どの語もその単元の例題のどれかに出てくる。
//            例題（誘導問題）全274問のどれにも、その例題に出てくる用語が1つ以上ある。
//   数式   … 考え方・用語の意味の $…$ は KaTeX で描ける。
import test from 'node:test'
import assert from 'node:assert/strict'
import katex from 'katex'
import { MATH_PROBLEMS, MATH_UNITS } from '../src/data/math.js'
import { mathGuidedWork } from '../src/data/math-guided-work.js'
import { MATH_UNIT_GUIDE, mathUnitTermsForProblem } from '../src/data/math-unit-guide.js'

const mathSegments = (text) => [...text.matchAll(/\$([^$]+)\$/g)].map((match) => match[1])

test('全45単元に、考え方のまとめ（2文以上）と用語集（4語以上・意味は10字以上）があり、単元の外の項目はない', () => {
  assert.equal(MATH_UNITS.length, 45)
  assert.deepEqual(Object.keys(MATH_UNIT_GUIDE).sort(), MATH_UNITS.map((unit) => unit.id).sort())
  const problems = []
  for (const unit of MATH_UNITS) {
    const guide = MATH_UNIT_GUIDE[unit.id]
    if (guide.idea.length < 2) problems.push(`${unit.id}: 考え方が${guide.idea.length}文`)
    for (const line of guide.idea) if (line.length < 20) problems.push(`${unit.id}: 考え方が短い「${line}」`)
    if (guide.terms.length < 4) problems.push(`${unit.id}: 用語が${guide.terms.length}語`)
    const names = guide.terms.map((entry) => entry.term)
    if (new Set(names).size !== names.length) problems.push(`${unit.id}: 用語が重なる`)
    for (const entry of guide.terms) {
      if (entry.meaning.replace(/\$[^$]*\$/g, '').length < 10) problems.push(`${unit.id}: ${entry.term} の意味が短い`)
      if (!entry.match.length) problems.push(`${unit.id}: ${entry.term} の拾い方がない`)
    }
  }
  assert.deepEqual(problems, [])
})

test('例題全274問のどれにも用語が1つ以上つき、単元の用語はどれもその単元の例題のどれかに出てくる', () => {
  let count = 0
  const noTerms = []
  const unused = []
  for (const unit of MATH_UNITS) {
    const used = new Set()
    for (const problem of MATH_PROBLEMS[unit.id]) {
      count += 1
      const terms = mathUnitTermsForProblem(unit.id, problem, mathGuidedWork(problem.id))
      if (!terms.length) noTerms.push(problem.id)
      for (const entry of terms) used.add(entry.term)
    }
    for (const entry of MATH_UNIT_GUIDE[unit.id].terms) if (!used.has(entry.term)) unused.push(`${unit.id}: ${entry.term}`)
  }
  assert.equal(count, 274)
  assert.deepEqual(noTerms, [])
  assert.deepEqual(unused, [])
})

test('考え方・用語の意味の数式は KaTeX で描ける', () => {
  const broken = []
  for (const [unitId, guide] of Object.entries(MATH_UNIT_GUIDE)) {
    const texts = [...guide.idea, ...guide.terms.map((entry) => entry.meaning)]
    for (const text of texts) {
      if ((text.match(/\$/g) ?? []).length % 2) broken.push(`${unitId}: $ の数が奇数「${text}」`)
      for (const tex of mathSegments(text)) {
        try {
          katex.renderToString(tex, { throwOnError: true, strict: 'error' })
        } catch (error) {
          broken.push(`${unitId}: ${tex}（${error.message.slice(0, 60)}）`)
        }
      }
    }
  }
  assert.deepEqual(broken, [])
})
