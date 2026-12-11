// 数学の入試の計算：1問の全段を、もとの式・方程式の解から計算し直して確かめる。
// 問題の形は src/data/math-calc.js の冒頭を参照。教材の答え（answer）は、最後の段と同じかを見るだけで、計算には使わない。
import { C, compileExpr, evalV, helpers, near, pmVariants, splitStatements } from './texeval.mjs'

const SAMPLES = [
  [1.37, 0.83, 2.19, 0.61, 1.73, 0.47],
  [0.71, 1.91, 0.37, 1.29, 0.53, 2.41],
  [2.63, 0.29, 1.07, 0.89, 0.41, 1.57],
  [0.43, 1.11, 1.83, 2.27, 1.21, 0.67],
]
const VAR_NAMES = ['x', 'y', 'a', 'b', 'c', 'n', 'z', 'm', 'k', 't', 'p', 'q', 'r', 's', 'h', 'ℓ', 'theta', 'alpha', 'beta']

const optsFor = (problem) => ({ imaginary: Boolean(problem.imaginary), napier: Boolean(problem.napier), natlog: Boolean(problem.natlog ?? problem.napier) })

const stripLead = (tex) => String(tex).replace(/^\s*=\s*/, '').replace(/\+\s*C\s*$/, '')
const stripY = (tex) => String(tex).replace(/^\s*(y|f\(x\))\s*=\s*/, '')

function envSample(k, names = VAR_NAMES) {
  const env = {}
  names.forEach((name, index) => { env[name] = SAMPLES[k % SAMPLES.length][index % 6] + index * 0.013 })
  return env
}

function valueOfTex(problem, tex) {
  const fn = compileExpr(tex, optsFor(problem))
  return fn
}

/** 式の値の問題（at）：文字に入れる値。 */
function atEnv(problem) {
  if (!problem.at) return null
  const env = {}
  for (const [name, tex] of Object.entries(problem.at)) env[name] = compileExpr(tex, optsFor(problem))({})
  return env
}

function compareExpr(problem, qFn, lineFn, step) {
  // もとの式と同じ式か（文字にいくつかの値を入れて比べる）。文字のない行は、式の値の問題なら at の値と比べる。
  let hasVars = true
  try { lineFn({}) ; hasVars = false } catch { hasVars = true }
  if (!hasVars) {
    const target = problem.at ? qFn(atEnv(problem)) : (() => { try { return qFn({}) } catch { return null } })()
    if (target == null) {
      // 文字が消えて数になった段：もとの式が、どの値を入れてもその数になるか
      for (let k = 0; k < SAMPLES.length; k += 1) {
        const value = qFn(envSample(k))
        if (!near(value, lineFn({}))) return `文字が消えた段 ${fmt(lineFn({}))} と、もとの式の値 ${fmt(value)} が合わない`
      }
      return null
    }
    return near(lineFn({}), target) ? null : `値が合わない（この段 ${fmt(lineFn({}))}、もとの式 ${fmt(target)}）`
  }
  // 式の値の問題は、途中で一部だけ代入した段もあるので、与えられた値で等しいかを見る
  if (problem.at) {
    const env = atEnv(problem)
    const a = qFn(env); const b = lineFn(env)
    return near(a, b) ? null : `与えられた値を入れると ${fmt(b)} と ${fmt(a)} で合わない`
  }
  for (let k = 0; k < SAMPLES.length; k += 1) {
    const env = envSample(k)
    let a, b
    try { a = qFn(env) } catch { continue }
    b = lineFn(env)
    if (!near(a, b)) return `もとの式と等しくない（文字に値を入れると ${fmt(b)} と ${fmt(a)}）`
  }
  return null
}

const fmt = (z) => { const c = C.of(z); return Math.abs(c.im) < 1e-9 ? String(+c.re.toFixed(6)) : `${+c.re.toFixed(6)}${c.im >= 0 ? '+' : ''}${+c.im.toFixed(6)}i` }

function solutionEnvs(problem) {
  return (problem.sol ?? []).map((sol) => {
    const env = {}
    for (const [name, tex] of Object.entries(sol)) env[name] = compileExpr(tex, optsFor(problem))({})
    return env
  })
}

/** 方程式の行：文ごとに、解を入れて成り立つか。x=1, 8 のような値の並びは、解の集まりと同じか。 */
function checkEquationLine(problem, tex, sols) {
  const variants = pmVariants(tex)
  const results = variants.map((variant) => splitStatements(variant))
  // 値の並び：左辺が1文字で右辺に文字のない文、または = のない文（直前の文字の別の値）
  const first = results[0]
  const constant = (tex) => { try { compileExpr(tex, optsFor(problem))({}); return true } catch { return false } }
  const isValueList = first.every((st, index) => (
    (st.rels.length === 1 && st.rels[0] === '=' && /^[a-zA-Z](_\{?\w+\}?)?$/.test(st.parts[0]) && constant(st.parts[1]))
    || (st.rels.length === 0 && index > 0 && constant(st.parts[0]))
  ))
  if (isValueList) {
    // 文字ごとに値の集まりを作り、解の集まりと比べる
    const sets = {}
    for (const statements of results) {
      let lastVar = null
      for (const st of statements) {
        const name = st.rels.length ? st.parts[0] : lastVar
        const valueTex = st.rels.length ? st.parts[1] : st.parts[0]
        lastVar = name
        const value = compileExpr(valueTex, optsFor(problem))({})
        ;(sets[name] ??= []).push(value)
      }
    }
    for (const [name, values] of Object.entries(sets)) {
      const expected = sols.map((env) => env[name])
      if (expected.some((v) => v === undefined)) return `解にない文字 ${name}`
      const missing = expected.filter((v) => !values.some((w) => near(v, w)))
      const extra = values.filter((w) => !expected.some((v) => near(v, w)))
      if (missing.length || extra.length) return `${name} の値が解と合わない（この段 ${values.map(fmt).join(', ')}、解 ${expected.map(fmt).join(', ')}）`
    }
    return null
  }
  // ふつうの式：解ごとに成り立つか（± があれば、どちらかの符号で成り立てばよい）
  for (const env of sols) {
    const ok = results.some((statements) => statements.every((st) => holds(problem, st, env)))
    if (!ok) return `解 ${Object.entries(env).map(([k, v]) => `${k}=${fmt(v)}`).join(', ')} で成り立たない`
  }
  if (variants.length > 1) {
    for (const statements of results) {
      if (!sols.some((env) => statements.every((st) => holds(problem, st, env)))) return '± の片方の符号を満たす解がない'
    }
  }
  return null
}

function holds(problem, st, env) {
  if (!st.rels.length) return true
  const values = st.parts.map((part) => compileExpr(part, optsFor(problem))(env))
  return st.rels.every((rel, index) => {
    const a = values[index]; const b = values[index + 1]
    if (rel === '=') return near(a, b)
    if (!a.isReal() || !b.isReal()) return false
    if (rel === '<') return a.re < b.re + 1e-9
    if (rel === '>') return a.re > b.re - 1e-9
    if (rel === '≦') return a.re <= b.re + 1e-9
    if (rel === '≧') return a.re >= b.re - 1e-9
    return false
  })
}

/** 1問を確かめて、見つかった食い違いの文の並びを返す（空なら合格）。 */
export function verifyProblem(problem) {
  const issues = []
  const say = (where, message) => issues.push(`${problem.id} ${where}: ${message}`)
  const steps = problem.steps ?? []
  try {
    if (problem.kind === 'expr') {
      const qFn = problem.qv ? (env) => C.of(evalV(problem.qv, env)) : valueOfTex(problem, stripY(problem.q))
      steps.forEach((step, index) => {
        try {
          if (step.v) {
            const r = evalV(step.v, problem.at ? atEnv(problem) : envSample(0))
            if (typeof r === 'boolean') { if (!r) say(`段${index + 1}`, 'v の確かめが成り立たない'); return }
            const env = problem.at ? atEnv(problem) : envSample(0)
            if (!near(r, qFn(env))) say(`段${index + 1}`, `v の値 ${fmt(r)} がもとの式 ${fmt(qFn(env))} と合わない`)
            return
          }
          const message = compareExpr(problem, qFn, valueOfTex(problem, stripY(stripLead(step.tex))), step)
          if (message) say(`段${index + 1}`, message)
        } catch (error) { say(`段${index + 1}`, error.message) }
      })
    } else if (problem.kind === 'value') {
      const target = problem.qv ? C.of(evalV(problem.qv)) : valueOfTex(problem, problem.q)(atEnv(problem) ?? {})
      steps.forEach((step, index) => {
        try {
          if (step.v) {
            const r = evalV(step.v)
            if (typeof r === 'boolean') { if (!r) say(`段${index + 1}`, 'v の確かめが成り立たない'); return }
            if (!near(r, target, 1e-5)) say(`段${index + 1}`, `値 ${fmt(r)} がもとの値 ${fmt(target)} と合わない`)
            return
          }
          const value = valueOfTex(problem, stripLead(step.tex))(atEnv(problem) ?? {})
          if (!near(value, target, 1e-6)) say(`段${index + 1}`, `値 ${fmt(value)} がもとの値 ${fmt(target)} と合わない`)
        } catch (error) { say(`段${index + 1}`, error.message) }
      })
    } else if (problem.kind === 'eq') {
      const sols = solutionEnvs(problem)
      if (!sols.length) say('解', '解（sol）がない')
      // もとの方程式を解が満たすか
      const qMessage = checkEquationLine(problem, problem.q, sols)
      if (qMessage) say('問題の式', qMessage)
      steps.forEach((step, index) => {
        try {
          if (step.v) {
            const r = evalV(step.v)
            if (r !== true) say(`段${index + 1}`, 'v の確かめが成り立たない')
            return
          }
          const message = checkEquationLine(problem, step.tex, sols)
          if (message) say(`段${index + 1}`, message)
        } catch (error) { say(`段${index + 1}`, error.message) }
      })
    } else if (problem.kind === 'anti') {
      const f = (x) => evalV(problem.f, { x })
      steps.forEach((step, index) => {
        try {
          const F = step.v
            ? (x) => evalV(step.v, { x })
            : (x) => valueOfTex(problem, stripLead(step.tex))({ x }).re
          for (const x of [0.37, 0.81, 1.29, 1.73]) {
            const d = helpers.D(F, x)
            if (!helpers.near(d, f(x), 1e-4)) { say(`段${index + 1}`, `微分すると ${d.toFixed(6)}、もとの関数は ${f(x).toFixed(6)}（x=${x}）`); break }
          }
        } catch (error) { say(`段${index + 1}`, error.message) }
      })
    } else if (problem.kind === 'check') {
      // どの段も、教材の式とは別に書いた計算（段の v。数の道具 I・D・lim・sum などを使う）で確かめる。
      steps.forEach((step, index) => {
        try {
          if (!step.v) { say(`段${index + 1}`, '確かめの計算（v）がない'); return }
          const r = evalV(step.v)
          if (r !== true) say(`段${index + 1}`, `確かめの計算が成り立たない（${r}）`)
        } catch (error) { say(`段${index + 1}`, error.message) }
      })
    } else if (problem.kind === 'model') {
      // 数量を式に表す：文字に具体的な数（scenario）を入れたとき、段の式のどれかの辺が、
      // 文章から別に計算した量（段の v。文字を使わない計算）と同じになるか。
      const env = {}
      for (const [name, value] of Object.entries(problem.scenario ?? {})) env[name] = value
      if (!Object.keys(env).length) say('場面', '文字に入れる数（scenario）がない')
      steps.forEach((step, index) => {
        try {
          if (!step.v) { say(`段${index + 1}`, '文章から計算した量（v）がない'); return }
          if (/[a-zA-Z]/.test(step.v.replace(/near|sqrt|PI/g, ''))) say(`段${index + 1}`, 'v に文字を使っている（文章の数だけで計算する）')
          const expected = evalV(step.v)
          const parts = splitStatements(step.tex).flatMap((st) => st.parts)
          const ok = parts.some((part) => near(compileExpr(part, optsFor(problem))(env), expected))
          if (!ok) say(`段${index + 1}`, `どの辺も、文章から計算した量 ${fmt(expected)} と合わない`)
        } catch (error) { say(`段${index + 1}`, error.message) }
      })
      // 最後の段の不等号・等号が、文字に入れた数で成り立つか（場面の数は、文章どおりになるように選ぶ）
      const finalStatements = splitStatements(steps.at(-1)?.tex ?? '')
      if (!finalStatements.every((st) => holds(problem, st, env))) say('最後の段', '場面の数を入れても関係が成り立たない')
    } else {
      say('種類', `知らない種類 ${problem.kind}`)
    }
    const last = steps.at(-1)
    if (last && problem.answer != null) {
      const lastTex = stripLead(last.tex).replace(/\s+/g, '')
      const answer = String(problem.answer).replace(/\s+/g, '')
      if (lastTex !== answer && stripLead(last.tex).replace(/\s+/g, '') !== answer.replace(/\+C$/, '')) {
        say('最後の段', `答え ${problem.answer} と最後の段 ${last.tex} が同じでない`)
      }
    }
  } catch (error) {
    say('全体', error.message)
  }
  return issues
}
