// 数学の計算問題を実際の入試問題から充実させ、紙と鉛筆なしで一手ずつ考え方を復習する依頼
// （requests/2026-12-11-math-calc-from-exams.json）。中身はデータで全件、画面は tests/math-calc-drill-screen.test.mjs。
//   calc-problems-from-exams … 計算の21単元 × 20問＝420問が、すべて出どころの入試（試験と小問・公開のURL）をもつ
//   calc-steps-moves         … どの段にも正しい一手・考え方・その一手を当てた式・誤りの一手2つ以上と説明がある
//   calc-read                … 全問を出どころと照らして読んだ記録（指紋）と一致する
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import katex from 'katex'
import { MATH_UNITS } from '../src/data/math.js'
import { MATH_CALC_PROBLEMS, mathCalcProblemsForUnit, mathCalcPrompt } from '../src/data/math-calc.js'
import {
  MATH_CALC_PER_UNIT, MATH_CALC_UNIT_IDS, calcFinished, calcProblemIssues, calcResult, giveUp, initialCalcState,
  mathCalcSolvedCount, missCount, moveOrder, pickMove,
} from '../src/lib/mathCalc.js'
import { calcReviewProblems } from '../scripts/checks/math-calc-review.mjs'

const read = (relative) => readFileSync(new URL(`../${relative}`, import.meta.url), 'utf8')
const basis = JSON.parse(read('docs/audits/math-calc-basis.json'))
const inlineMath = (text) => [...String(text ?? '').matchAll(/\$([^$]+)\$/g)].map((match) => match[1])
const render = (tex) => katex.renderToString(tex, { throwOnError: true, strict: 'ignore' })

const JUNIOR = ['pn', 'expr1', 'eq1', 'calc2', 'simul', 'expand', 'factor', 'sqrt', 'eq2']
const SENIOR = ['realexpr', 'qfn', 'trig', 'complex', 'trigfn', 'explog', 'diff', 'integ', 'seq', 'limit', 'diff3', 'integ3']

// ── calc-problems-from-exams ──
test('計算の21単元（中学9・高校12）に20問ずつ、計420問ある', () => {
  assert.deepEqual([...MATH_CALC_UNIT_IDS].sort(), [...JUNIOR, ...SENIOR].sort())
  assert.equal(MATH_CALC_PER_UNIT, 20)
  for (const unitId of MATH_CALC_UNIT_IDS) {
    assert.ok(MATH_UNITS.some((unit) => unit.id === unitId), `${unitId} が数学の単元にない`)
    const problems = mathCalcProblemsForUnit(unitId)
    assert.equal(problems.length, 20, `${unitId} は ${problems.length}問`)
    assert.deepEqual(problems.map((problem) => problem.id), Array.from({ length: 20 }, (_, index) => `mc-${unitId}-${String(index + 1).padStart(2, '0')}`))
  }
  assert.equal(MATH_CALC_PROBLEMS.length, 420)
  assert.equal(new Set(MATH_CALC_PROBLEMS.map((problem) => problem.id)).size, 420)
})

test('全420問が出どころの入試（試験の名前・公開のURL・小問）をもち、台帳に問題のない記録がない', () => {
  const failures = []
  for (const problem of MATH_CALC_PROBLEMS) {
    const entry = basis.problems[problem.id]
    if (!entry) { failures.push(`${problem.id}: 出どころがない`); continue }
    const exam = basis.exams[entry.exam]
    if (!exam) failures.push(`${problem.id}: 試験 ${entry.exam} が exams にない`)
    else if (!exam.name?.trim() || !/^https:\/\//.test(exam.url ?? '')) failures.push(`${entry.exam}: 名前か URL がない`)
    if (!entry.part?.trim()) failures.push(`${problem.id}: 小問がない`)
  }
  const ids = new Set(MATH_CALC_PROBLEMS.map((problem) => problem.id))
  for (const id of Object.keys(basis.problems)) if (!ids.has(id)) failures.push(`${id}: 台帳にあるが問題がない`)
  assert.deepEqual(failures, [])
  // 中学の単元は公立高校入試、高校の単元は大学入学共通テストか大学の入試から。
  for (const problem of MATH_CALC_PROBLEMS) {
    const exam = basis.exams[basis.problems[problem.id].exam].name
    if (JUNIOR.includes(problem.unit)) assert.match(exam, /高等学校/, `${problem.id} ${exam}`)
    else assert.match(exam, /共通テスト|大学/, `${problem.id} ${exam}`)
  }
})

// ── calc-steps-moves ──
test('全420問のどの段にも、正しい一手・考え方・その一手を当てた式・説明つきの誤りの一手が2つ以上ある', () => {
  const failures = MATH_CALC_PROBLEMS.flatMap(calcProblemIssues)
  assert.deepEqual(failures, [])
  let steps = 0
  for (const problem of MATH_CALC_PROBLEMS) {
    steps += problem.steps.length
    // 段ごとに確かめる問題は、どの段にも教材の式とは別の計算（v）があり、ただの true ではない。
    if (problem.kind === 'check') {
      for (const [index, step] of problem.steps.entries()) assert.ok(step.v && step.v.trim() !== 'true', `${problem.id} 段${index + 1}: 確かめの計算がない`)
    }
  }
  assert.ok(steps >= 1000, `段は ${steps}`)
  // 形の検査が止めること：誤りの一手が1つしかない段、'\t' に化けた \times。
  const broken = { id: 'mc-pn-99', kind: 'expr', type: 'こわれた問題', q: '1+1', answer: '2', steps: [{ move: '1と1をたす', why: '同じ数どうしをたし算で合わせる。', tex: '2', wrong: [{ label: '$1\times1$ にする', note: 'かけ算ではなくたし算をする。' }] }] }
  const issues = calcProblemIssues(broken)
  assert.ok(issues.some((issue) => issue.includes('2つに足りない')))
  assert.ok(issues.some((issue) => issue.includes('制御文字')))
})

test('全420問の式（問題・答え・段の式）と文の中の数式が KaTeX で表示できる', () => {
  const failures = []
  for (const problem of MATH_CALC_PROBLEMS) {
    const formulas = [problem.q, problem.answer, ...inlineMath(problem.text), ...inlineMath(mathCalcPrompt(problem))]
    for (const step of problem.steps) {
      formulas.push(step.tex, ...inlineMath(step.move), ...inlineMath(step.pick ?? ''), ...inlineMath(step.why))
      for (const item of step.wrong) formulas.push(...inlineMath(item.label), ...inlineMath(item.note))
    }
    for (const tex of formulas.filter(Boolean)) {
      try { render(tex) } catch (error) { failures.push(`${problem.id}: ${error.message.slice(0, 120)}`) }
    }
  }
  assert.deepEqual(failures, [])
})

test('一手を選ぶ道具：候補の並びは決まっていて、誤りは記録して同じ段にとどまり、結果は 正解・不正解・わからない', () => {
  const problem = MATH_CALC_PROBLEMS[0]
  const order = moveOrder(problem.id, 0, problem.steps[0].wrong.length)
  assert.deepEqual(order, moveOrder(problem.id, 0, problem.steps[0].wrong.length))
  assert.deepEqual([...order].sort(), ['ok', ...problem.steps[0].wrong.map((_, index) => index)].sort())
  // 正しい一手がいつも同じ位置にならない
  const firsts = new Set(MATH_CALC_PROBLEMS.slice(0, 40).map((item) => moveOrder(item.id, 0, item.steps[0].wrong.length).indexOf('ok')))
  assert.ok(firsts.size >= 2)
  let state = initialCalcState()
  state = pickMove(state, problem, 0)
  assert.equal(state.step, 0)
  assert.equal(missCount(state), 1)
  state = pickMove(state, problem, 0)
  assert.equal(missCount(state), 1, '同じ誤りを2回数えない')
  for (let index = 0; index < problem.steps.length; index += 1) state = pickMove(state, problem, 'ok')
  assert.ok(calcFinished(state, problem))
  assert.equal(calcResult(state), 'wrong')
  let clean = initialCalcState()
  for (let index = 0; index < problem.steps.length; index += 1) clean = pickMove(clean, problem, 'ok')
  assert.equal(calcResult(clean), 'solved')
  assert.equal(calcResult(giveUp(initialCalcState(), problem)), 'unknown')
  assert.equal(mathCalcSolvedCount({ 'mc-pn-01': [{ result: 'solved' }], 'mc-pn-02': [{ result: 'wrong' }], 'mx-pn-01': [{ result: 'solved' }] }, 'pn'), 1)
})

// ── calc-read ──
test('全420問を出どころと照らして読んだ記録（指紋）と今の中身が一致する', () => {
  assert.deepEqual(calcReviewProblems(), [])
})

test('学習者の画面に出典の文を出さない（出どころは監査の台帳と public/third-party-notices.txt）', () => {
  const screens = ['src/screens/MathCalc.jsx', 'src/screens/MathCalcSolve.jsx', 'src/components/MathCalcMoves.jsx'].map(read).join('\n')
  assert.doesNotMatch(screens, /出典|basis|third-party/)
  assert.match(read('public/third-party-notices.txt'), /math calculation drills[\s\S]*北海道大学 令和7年度/)
})
