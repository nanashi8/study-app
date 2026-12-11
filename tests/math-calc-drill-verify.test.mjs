// 数学の入試の計算の全420問を、段ごとに計算し直して確かめる（requests/2026-12-11-math-calc-from-exams.json の calc-steps-verified）。
// 式の計算・方程式は、もとの式・方程式の解から計算し直して比べ、段ごとに確かめる問題は段ごとの別の計算（v）を流す。
// 道具は tests/math-calc-verify/（texeval.mjs が KaTeX の式を数で計算し、check.mjs が1問を確かめる）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MATH_CALC_PROBLEMS } from '../src/data/math-calc.js'
import { verifyProblem } from './math-calc-verify/check.mjs'

test('全420問のどの段も、もとの式から計算し直した値・解と食い違わず、最後の段が答えと同じ', () => {
  assert.equal(MATH_CALC_PROBLEMS.length, 420)
  const failures = MATH_CALC_PROBLEMS.flatMap(verifyProblem)
  assert.deepEqual(failures, [])
})

test('検算の道具は、まちがった段を見のがさない', () => {
  const problem = structuredClone(MATH_CALC_PROBLEMS.find((item) => item.kind === 'expr'))
  problem.steps.at(-1).tex = `${problem.steps.at(-1).tex}+1`
  assert.ok(verifyProblem(problem).length > 0)
  const check = structuredClone(MATH_CALC_PROBLEMS.find((item) => item.kind === 'check'))
  check.steps[0].v = '1===2'
  assert.ok(verifyProblem(check).length > 0)
})
