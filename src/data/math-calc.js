// ── 数学の入試の計算 ─────────────────────────────────────────────────────
// 実際の入試（公立高校入試・大学入学共通テスト・大学の個別試験）の計算問題をもとにした問題を、計算の単元ごとに20問ずつ持つ。
// 紙と鉛筆を使わずに、考え方を復習するための教材。1問は「一手」の段の並びで、学ぶ人は段ごとに次の一手を選ぶだけ。
// 計算の結果（その一手を当てた式）は画面が見せ、選ぶと考え方と次の式が下に積み上がる。
// もとにした入試（実施者・年度・大問と小問・公開のURL）は docs/audits/math-calc-basis.json に書く（画面には出さない）。
//
// 問題の形（src/data/math-calc/<単元>.js）
//   { id: 'mc-<単元>-NN', kind, type, q, answer, steps, ...検算用の欄 }
//   kind   … 'expr'（式の計算・式の値）| 'eq'（方程式）| 'value'（値を求める）| 'anti'（不定積分）| 'check'（段ごとに確かめる）| 'model'（式に表す）
//   type   … 問題の型（その問題で身につける考え方の名前）
//   q      … 問題の式（KaTeX）。text があれば問題の文（$…$ で数式）を先に出す
//   answer … 答え（最後の段の式と同じ）
//   steps  … 段の並び。1段 = [正しい一手, 考え方, その一手を当てた式, [[誤りの一手, なぜ違うか], …]]
//            正しい一手・誤りの一手は文（$…$ で数式）、その一手を当てた式は KaTeX。
//   検算用の欄（画面では使わない。tests/math-calc-verify/ が全段を計算し直す）
//     at（式の値の問題で文字に入れる値）・sol（方程式の解）・qv / f（KaTeX で書けない式の値・不定積分のもとの関数）
//     imaginary（i を虚数単位として読む）・napier（e を自然対数の底、底のない log を自然対数として読む）・段の5つめ（その段を確かめる式 v）
//     kind 'check' の問題は、どの段も v（教材の式とは別に書いた計算。true になる）で確かめる。'model' は数量を式に表す問題。
import { MATH_UNITS } from './math.js'
import { MATH_CALC_PN } from './math-calc/pn.js'
import { MATH_CALC_EXPR1 } from './math-calc/expr1.js'
import { MATH_CALC_EQ1 } from './math-calc/eq1.js'
import { MATH_CALC_CALC2 } from './math-calc/calc2.js'
import { MATH_CALC_SIMUL } from './math-calc/simul.js'
import { MATH_CALC_EXPAND } from './math-calc/expand.js'
import { MATH_CALC_FACTOR } from './math-calc/factor.js'
import { MATH_CALC_SQRT } from './math-calc/sqrt.js'
import { MATH_CALC_EQ2 } from './math-calc/eq2.js'
import { MATH_CALC_REALEXPR } from './math-calc/realexpr.js'
import { MATH_CALC_QFN } from './math-calc/qfn.js'
import { MATH_CALC_TRIG } from './math-calc/trig.js'
import { MATH_CALC_COMPLEX } from './math-calc/complex.js'
import { MATH_CALC_TRIGFN } from './math-calc/trigfn.js'
import { MATH_CALC_EXPLOG } from './math-calc/explog.js'
import { MATH_CALC_DIFF } from './math-calc/diff.js'
import { MATH_CALC_INTEG } from './math-calc/integ.js'
import { MATH_CALC_SEQ } from './math-calc/seq.js'
import { MATH_CALC_LIMIT } from './math-calc/limit.js'
import { MATH_CALC_DIFF3 } from './math-calc/diff3.js'
import { MATH_CALC_INTEG3 } from './math-calc/integ3.js'
import { MATH_CALC_PICKS } from './math-calc/picks.js'

import { MATH_CALC_UNIT_IDS } from '../lib/mathCalc.js'

export { MATH_CALC_QUIZ_DOMAIN, MATH_CALC_UNIT_IDS } from '../lib/mathCalc.js'

// 計算の単元（中学9・高校12）と、その問題。
const SOURCES = {
  pn: MATH_CALC_PN,
  expr1: MATH_CALC_EXPR1,
  eq1: MATH_CALC_EQ1,
  calc2: MATH_CALC_CALC2,
  simul: MATH_CALC_SIMUL,
  expand: MATH_CALC_EXPAND,
  factor: MATH_CALC_FACTOR,
  sqrt: MATH_CALC_SQRT,
  eq2: MATH_CALC_EQ2,
  realexpr: MATH_CALC_REALEXPR,
  qfn: MATH_CALC_QFN,
  trig: MATH_CALC_TRIG,
  complex: MATH_CALC_COMPLEX,
  trigfn: MATH_CALC_TRIGFN,
  explog: MATH_CALC_EXPLOG,
  diff: MATH_CALC_DIFF,
  integ: MATH_CALC_INTEG,
  seq: MATH_CALC_SEQ,
  limit: MATH_CALC_LIMIT,
  diff3: MATH_CALC_DIFF3,
  integ3: MATH_CALC_INTEG3,
}


// pick は一手を選ぶときの札の文（手順の名前と違うときだけ。src/data/math-calc/picks.js）。
const toStep = (id) => ([move, why, tex, wrong, v], index) => Object.freeze({
  move,
  ...(MATH_CALC_PICKS[`${id}#${index + 1}`] ? { pick: MATH_CALC_PICKS[`${id}#${index + 1}`] } : {}),
  why,
  tex,
  wrong: Object.freeze((wrong ?? []).map(([label, note]) => Object.freeze({ label, note }))),
  ...(v ? { v } : {}),
})

const UNIT_ORDER = new Map(MATH_UNITS.map((unit, index) => [unit.id, index]))

export const MATH_CALC_PROBLEMS = Object.freeze(
  MATH_CALC_UNIT_IDS
    .filter((unitId) => SOURCES[unitId])
    .sort((a, b) => (UNIT_ORDER.get(a) ?? 999) - (UNIT_ORDER.get(b) ?? 999))
    .flatMap((unitId) => SOURCES[unitId].map((problem) => Object.freeze({
      ...problem,
      unit: unitId,
      steps: Object.freeze(problem.steps.map(toStep(problem.id))),
    }))),
)

const BY_ID = new Map(MATH_CALC_PROBLEMS.map((problem) => [problem.id, problem]))
export const mathCalcProblem = (id) => BY_ID.get(id) ?? null
export const mathCalcProblemsForUnit = (unitId) => MATH_CALC_PROBLEMS.filter((problem) => problem.unit === unitId)
export const mathCalcUnits = () => MATH_UNITS.filter((unit) => MATH_CALC_UNIT_IDS.includes(unit.id))
export const hasMathCalc = (unitId) => MATH_CALC_PROBLEMS.some((problem) => problem.unit === unitId)

// 問題の文：kind ごとのきまった言い方（text があればそちら）。
export function mathCalcPrompt(problem) {
  if (problem.text) return problem.text
  if (problem.kind === 'eq') return '次の方程式を解きなさい。'
  if (problem.kind === 'anti') return '次の不定積分を求めなさい。'
  if (problem.kind === 'value') return '次の値を求めなさい。'
  return '次の計算をしなさい。'
}
