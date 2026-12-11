// 数学の入試の計算（src/data/math-calc/）の式を、画面に出す KaTeX の文字のまま読んで計算する道具。
// 教材の答えを見ずに、各段の式がもとの式と等しいか・方程式の解を満たすかを確かめるのに使う（tests/math-calc-drill-verify.test.mjs）。
// 数は複素数で持つ（複素数と方程式の単元の i を扱うため）。読める形は入試の計算で使うものに限る。

// ── 複素数 ──
export class C {
  constructor(re, im = 0) { this.re = re; this.im = im }
  static of(x) { return x instanceof C ? x : new C(Number(x), 0) }
  add(b) { b = C.of(b); return new C(this.re + b.re, this.im + b.im) }
  sub(b) { b = C.of(b); return new C(this.re - b.re, this.im - b.im) }
  mul(b) { b = C.of(b); return new C(this.re * b.re - this.im * b.im, this.re * b.im + this.im * b.re) }
  div(b) {
    b = C.of(b)
    const d = b.re * b.re + b.im * b.im
    if (d === 0) throw new Error('0 でわった')
    return new C((this.re * b.re + this.im * b.im) / d, (this.im * b.re - this.re * b.im) / d)
  }
  neg() { return new C(-this.re, -this.im) }
  abs() { return Math.hypot(this.re, this.im) }
  conj() { return new C(this.re, -this.im) }
  isReal() { return Math.abs(this.im) <= 1e-9 * (1 + Math.abs(this.re)) }
  pow(b) {
    b = C.of(b)
    if (b.isReal() && Number.isInteger(b.re) && Math.abs(b.re) <= 64) {
      let result = new C(1)
      let base = b.re < 0 ? new C(1).div(this) : this
      for (let k = 0; k < Math.abs(b.re); k += 1) result = result.mul(base)
      return result
    }
    if (this.isReal() && b.isReal()) {
      if (this.re >= 0) return new C(this.re ** b.re)
      // 負の数の分数乗：奇数の根なら実数の根を取る（例 (-8)^(1/3)=-2）
      const inv = 1 / b.re
      if (Number.isInteger(Math.round(inv)) && Math.abs(inv - Math.round(inv)) < 1e-9 && Math.round(inv) % 2 !== 0) {
        return new C(-((-this.re) ** b.re))
      }
    }
    if (this.abs() === 0) return new C(0)
    const r = this.abs()
    const t = Math.atan2(this.im, this.re)
    const lnR = Math.log(r)
    const re = Math.exp(b.re * lnR - b.im * t)
    const ang = b.im * lnR + b.re * t
    return new C(re * Math.cos(ang), re * Math.sin(ang))
  }
  sqrt() {
    if (this.isReal() && this.re < 0) return new C(0, Math.sqrt(-this.re))
    if (this.isReal()) return new C(Math.sqrt(this.re))
    return this.pow(0.5)
  }
}

const realOnly = (name, fn) => (z) => {
  if (!z.isReal()) throw new Error(`${name} に複素数が入った`)
  return new C(fn(z.re))
}
const FUNCTIONS = {
  sin: realOnly('sin', Math.sin),
  cos: realOnly('cos', Math.cos),
  tan: realOnly('tan', Math.tan),
  exp: realOnly('exp', Math.exp),
  ln: realOnly('ln', (x) => { if (x <= 0) throw new Error('log の真数が0以下'); return Math.log(x) }),
}

// ── 字句 ──
const COMMANDS = [
  'dfrac', 'tfrac', 'frac', 'sqrt', 'times', 'div', 'cdot', 'pi', 'sin', 'cos', 'tan', 'log', 'ln', 'exp',
  'pm', 'mp', 'circ', 'theta', 'alpha', 'beta', 'gamma', 'overline', 'le', 'ge', 'leqq', 'geqq', 'leq', 'geq', 'lt', 'gt', 'ne',
]

function clean(tex) {
  return String(tex)
    .replace(/\\(left|right|bigl|bigr|Bigl|Bigr|big|Big|displaystyle|textstyle)(?![a-zA-Z])/g, '')
    .replace(/\\[,;:! ]/g, '')
    .replace(/\\quad|\\qquad/g, ',')
    .replace(/\{,\}/g, ',')
    .replace(/\\{/g, '(')
    .replace(/\\}/g, ')')
    .replace(/\\lbrace/g, '(')
    .replace(/\\rbrace/g, ')')
    .replace(/\[/g, '(')
    .replace(/\]/g, ')')
    .replace(/\\dfrac|\\tfrac/g, '\\frac')
    .replace(/\\leqq|\\leq|\\le(?![a-z])/g, '≦')
    .replace(/\\geqq|\\geq|\\ge(?![a-z])/g, '≧')
    .replace(/\\lt/g, '<')
    .replace(/\\gt/g, '>')
    .replace(/−/g, '-')
    .replace(/\s+/g, '')
}

function tokenize(src) {
  const tokens = []
  let i = 0
  while (i < src.length) {
    const ch = src[i]
    if (/[0-9.]/.test(ch)) {
      let j = i
      while (j < src.length && /[0-9.]/.test(src[j])) j += 1
      tokens.push({ t: 'num', v: src.slice(i, j) })
      i = j
    } else if (ch === '\\') {
      let j = i + 1
      while (j < src.length && /[a-zA-Z]/.test(src[j])) j += 1
      let name = src.slice(i + 1, j)
      if (!name) throw new Error(`読めない記号 ${src.slice(i, i + 3)}`)
      // 空白を消したので \times ab が \timesab になる。知っている命令のうち、いちばん長い頭の部分を命令とし、残りは文字として読む。
      if (!COMMANDS.includes(name) && name !== 'text' && name !== 'mathrm') {
        const head = COMMANDS.filter((command) => name.startsWith(command)).sort((a, b) => b.length - a.length)[0]
        if (head) { j = i + 1 + head.length; name = head }
      }
      if (name === 'text' || name === 'mathrm') {
        // \text{...} は中身の文字を区切りとして残す
        const end = src.indexOf('}', j)
        tokens.push({ t: 'text', v: src.slice(j + 1, end) })
        i = end + 1
        continue
      }
      if (!COMMANDS.includes(name)) throw new Error(`読めない命令 \\${name}`)
      tokens.push({ t: 'cmd', v: name })
      i = j
    } else if (/[a-zA-Z]/.test(ch)) {
      tokens.push({ t: 'var', v: ch })
      i += 1
    } else if (ch === ':') {
      // 比 a:b は a÷b として読む（比例式 a:b=c:d を a/b=c/d として確かめる）
      tokens.push({ t: 'op', v: '/' })
      i += 1
    } else if ('+-*/^_(){}|,=<>≦≧\''.includes(ch)) {
      tokens.push({ t: 'op', v: ch })
      i += 1
    } else if (ch === '°') {
      tokens.push({ t: 'cmd', v: 'circ' })
      i += 1
    } else {
      throw new Error(`読めない文字 ${ch}`)
    }
  }
  return tokens
}

// ── 構文 ──
// 結果は「環境（変数の値）を受けて C を返す関数」。
class Parser {
  constructor(tokens, opts) { this.k = tokens; this.p = 0; this.o = opts }
  peek(offset = 0) { return this.k[this.p + offset] }
  next() { return this.k[this.p++] }
  is(t, v) { const tok = this.peek(); return tok && tok.t === t && (v === undefined || tok.v === v) }
  eat(t, v) {
    if (!this.is(t, v)) throw new Error(`${v ?? t} があるはずの所に ${this.peek()?.v ?? '終わり'}`)
    return this.next()
  }
  done() { return this.p >= this.k.length }

  expr() {
    let sign = null
    if (this.is('op', '+') || this.is('op', '-')) sign = this.next().v
    let left = this.term()
    if (sign === '-') { const f = left; left = (env) => f(env).neg() }
    while (this.is('op', '+') || this.is('op', '-')) {
      const op = this.next().v
      const a = left
      const b = this.term()
      left = op === '+' ? (env) => a(env).add(b(env)) : (env) => a(env).sub(b(env))
    }
    return left
  }

  startsFactor() {
    const tok = this.peek()
    if (!tok) return false
    if (tok.t === 'num' || tok.t === 'var') return true
    if (tok.t === 'op' && (tok.v === '(' || tok.v === '{')) return true
    if (tok.t === 'op' && tok.v === '|') return !this.inAbs
    if (tok.t === 'cmd' && ['frac', 'sqrt', 'pi', 'sin', 'cos', 'tan', 'log', 'ln', 'exp', 'theta', 'alpha', 'beta', 'gamma', 'overline'].includes(tok.v)) return true
    return false
  }

  term() {
    let left = this.factor()
    for (;;) {
      if (this.is('cmd', 'times') || this.is('cmd', 'cdot') || this.is('op', '*')) {
        this.next()
        const a = left; const b = this.factor()
        left = (env) => a(env).mul(b(env))
      } else if (this.is('cmd', 'div') || this.is('op', '/')) {
        // ÷ のあとの単項式（9ab など）は、ひとまとまりでわる（入試の計算の約束）
        this.next()
        const a = left
        let b = this.factor()
        while (this.startsFactor()) { const c = b; const d = this.factor(); b = (env) => c(env).mul(d(env)) }
        left = (env) => a(env).div(b(env))
      } else if (this.startsFactor()) {
        const a = left; const b = this.factor()
        left = (env) => a(env).mul(b(env))
      } else {
        return left
      }
    }
  }

  group() {
    // {…} か、1文字（\sqrt2 や x^2 の 2）
    if (this.is('op', '{')) {
      this.next()
      const inner = this.expr()
      this.eat('op', '}')
      return inner
    }
    const tok = this.next()
    if (!tok) throw new Error('式が途中で終わった')
    if (tok.t === 'num') {
      // ^23 のような書き方は KaTeX では ^2 と 3。1けただけ取る。
      const digit = tok.v[0]
      const rest = tok.v.slice(1)
      if (rest) this.k.splice(this.p, 0, { t: 'num', v: rest })
      return () => new C(Number(digit))
    }
    if (tok.t === 'var') return this.variable(tok.v)
    if (tok.t === 'cmd' && tok.v === 'pi') return () => new C(Math.PI)
    if (tok.t === 'cmd' && ['theta', 'alpha', 'beta', 'gamma'].includes(tok.v)) return this.variable(tok.v)
    throw new Error(`グループの中身が読めない ${tok.v}`)
  }

  variable(name) {
    let key = name
    if (this.is('op', '_')) {
      this.next()
      const sub = this.next()
      if (sub.t === 'op' && sub.v === '{') {
        let s = ''
        while (!this.is('op', '}')) s += this.next().v
        this.next()
        key = `${name}_${s}`
      } else {
        key = `${name}_${sub.v}`
      }
    }
    const opts = this.o
    if (key === 'i' && opts.imaginary) return () => new C(0, 1)
    if (key === 'e' && opts.napier) return () => new C(Math.E)
    return (env) => {
      if (!(key in env)) throw new Error(`値のない文字 ${key}`)
      return C.of(env[key])
    }
  }

  postfix(base) {
    for (;;) {
      if (this.is('op', '^')) {
        this.next()
        if (this.is('cmd', 'circ')) { this.next(); const b = base; base = (env) => b(env).mul(Math.PI / 180); continue }
        if (this.is('op', '{') && this.peek(1)?.t === 'cmd' && this.peek(1)?.v === 'circ') {
          this.next(); this.next(); this.eat('op', '}')
          const b = base; base = (env) => b(env).mul(Math.PI / 180); continue
        }
        const b = base
        const e = this.group()
        base = (env) => b(env).pow(e(env))
      } else if (this.is('op', "'")) {
        throw new Error('導関数の記号は v で書く')
      } else {
        return base
      }
    }
  }

  // 関数の引数：括弧があれば括弧の中、なければ次の「数・文字・分数・根号のかけ算」まで（\sin 2x は sin(2x)）。
  funcArg() {
    if (this.is('op', '(') ) return this.postfix(this.primary())
    let arg = this.postfix(this.primary())
    while (this.peek() && (this.is('num') || this.is('var') || this.is('cmd', 'pi') || this.is('cmd', 'theta') || this.is('cmd', 'frac'))) {
      const a = arg; const b = this.postfix(this.primary())
      arg = (env) => a(env).mul(b(env))
    }
    if (this.is('op', '^') && this.peek(1)?.t === 'cmd' && this.peek(1)?.v === 'circ') arg = this.postfix(arg)
    if (this.is('op', '^') && this.peek(1)?.t === 'op' && this.peek(1)?.v === '{' && this.peek(2)?.v === 'circ') arg = this.postfix(arg)
    return arg
  }

  primary() {
    const tok = this.next()
    if (!tok) throw new Error('式が途中で終わった')
    if (tok.t === 'num') {
      const value = Number(tok.v)
      if (!Number.isFinite(value)) throw new Error(`数が読めない ${tok.v}`)
      return () => new C(value)
    }
    if (tok.t === 'var') return this.variable(tok.v)
    if (tok.t === 'op' && (tok.v === '(' || tok.v === '{')) {
      const close = tok.v === '(' ? ')' : '}'
      const inner = this.expr()
      this.eat('op', close)
      return inner
    }
    if (tok.t === 'op' && tok.v === '|') {
      const saved = this.inAbs
      this.inAbs = true
      const inner = this.expr()
      this.inAbs = saved
      this.eat('op', '|')
      return (env) => new C(inner(env).abs())
    }
    if (tok.t === 'cmd') {
      switch (tok.v) {
        case 'pi': return () => new C(Math.PI)
        case 'theta': case 'alpha': case 'beta': case 'gamma': return this.variable(tok.v)
        case 'frac': {
          const a = this.group(); const b = this.group()
          return (env) => a(env).div(b(env))
        }
        case 'sqrt': {
          let index = null
          if (this.is('op', '(') && this.k[this.p - 1]) {
            // \sqrt[3]{…} は clean で [ を ( にしている
            this.next(); index = this.expr(); this.eat('op', ')')
          }
          const a = this.group()
          if (index) return (env) => {
            const n = index(env).re
            const v = a(env)
            if (v.isReal() && v.re < 0 && n % 2 === 1) return new C(-((-v.re) ** (1 / n)))
            return v.pow(1 / n)
          }
          return (env) => a(env).sqrt()
        }
        case 'overline': {
          const a = this.group()
          return (env) => a(env).conj()
        }
        case 'sin': case 'cos': case 'tan': case 'ln': case 'exp': {
          let power = null
          if (this.is('op', '^')) { this.next(); power = this.group() }
          const arg = this.funcArg()
          const fn = FUNCTIONS[tok.v]
          return (env) => { const v = fn(arg(env)); return power ? v.pow(power(env)) : v }
        }
        case 'log': {
          const opts = this.o
          let base = null
          if (this.is('op', '_')) { this.next(); base = this.group() }
          let power = null
          if (this.is('op', '^')) { this.next(); power = this.group() }
          const arg = this.funcArg()
          return (env) => {
            const x = arg(env)
            if (!x.isReal() || x.re <= 0) throw new Error('log の真数が正でない')
            const b = base ? base(env).re : (opts.natlog ? Math.E : 10)
            const v = new C(Math.log(x.re) / Math.log(b))
            return power ? v.pow(power(env)) : v
          }
        }
        default: throw new Error(`ここに置けない命令 \\${tok.v}`)
      }
    }
    throw new Error(`読めない字句 ${tok.v}`)
  }

  factor() {
    return this.postfix(this.primary())
  }
}

/** ± と ∓ を、符号の組ごとの別の式に分ける（+ の式と - の式）。 */
export function pmVariants(tex) {
  if (!/\\pm|\\mp/.test(tex)) return [tex]
  return [
    tex.replace(/\\pm/g, '+').replace(/\\mp/g, '-'),
    tex.replace(/\\pm/g, '-').replace(/\\mp/g, '+'),
  ]
}

/** 1つの式（= や , のない部分）を読んで、値を返す関数にする。 */
export function compileExpr(tex, opts = {}) {
  const tokens = tokenize(clean(tex))
  const parser = new Parser(tokens, opts)
  const fn = parser.expr()
  if (!parser.done()) throw new Error(`式の後ろに読めない所がある：${tokens.slice(parser.p).map((t) => t.v).join('')}`)
  return fn
}

// ── 行を文に分ける ──
const RELATION = /^(=|<|>|≦|≧)$/

/** 行（\begin{cases} や , で並べた文を含む）を、文の並びにする。文 = { parts: [式の文字…], rels: [関係…] } */
export function splitStatements(tex) {
  let src = clean(tex)
  src = src.replace(/\\begin\{cases\}/g, '').replace(/\\end\{cases\}/g, '')
  src = src.replace(/\\\\/g, ',')
  src = src.replace(/\\text\{[^}]*\}/g, ',')
  src = src.replace(/&/g, '')
  const statements = []
  let depth = 0
  let current = ''
  const pieces = []
  for (const ch of src) {
    if ('({'.includes(ch)) depth += 1
    if (')}'.includes(ch)) depth -= 1
    if (ch === ',' && depth === 0) { pieces.push(current); current = ''; continue }
    current += ch
  }
  pieces.push(current)
  for (const piece of pieces.map((p) => p.trim()).filter(Boolean)) {
    const parts = []
    const rels = []
    let buf = ''
    depth = 0
    for (const ch of piece) {
      if ('({'.includes(ch)) depth += 1
      if (')}'.includes(ch)) depth -= 1
      if (depth === 0 && RELATION.test(ch)) { parts.push(buf); rels.push(ch); buf = ''; continue }
      buf += ch
    }
    parts.push(buf)
    statements.push({ parts, rels })
  }
  return statements
}

export const near = (a, b, tol = 1e-7) => {
  const x = C.of(a); const y = C.of(b)
  return x.sub(y).abs() <= tol * (1 + Math.max(x.abs(), y.abs()))
}

// ── 数値の道具（v で書く行が使う） ──
export const helpers = {
  I(f, a, b, n = 2000) {
    // シンプソン則
    const h = (b - a) / n
    let s = f(a) + f(b)
    for (let k = 1; k < n; k += 1) s += f(a + k * h) * (k % 2 ? 4 : 2)
    return (s * h) / 3
  },
  A(f, x) { return helpers.I(f, 0, x) },
  D(f, x, h = 1e-5) { return (f(x + h) - f(x - h)) / (2 * h) },
  lim(f, a) {
    const side = (s) => {
      const hs = [1e-3, 1e-4, 1e-5]
      const vals = hs.map((h) => f(a + s * h))
      // リチャードソン外挿（1次の誤差を消す）
      return vals[2] + (vals[2] - vals[1]) / 9
    }
    const l = side(1); const r = side(-1)
    return (l + r) / 2
  },
  limR(f, a) { const v1 = f(a + 1e-5); const v2 = f(a + 1e-6); return v2 + (v2 - v1) / 9 },
  limInf(f) { const v1 = f(1e6); const v2 = f(1e7); return v2 + (v2 - v1) / 9 },
  sum(f, from, to) { let s = 0; for (let k = from; k <= to; k += 1) s += f(k); return s },
  near(a, b, tol = 1e-6) { return Math.abs(a - b) <= tol * (1 + Math.abs(a) + Math.abs(b)) },
  sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, log: Math.log, exp: Math.exp, PI: Math.PI, E: Math.E,
  log10: Math.log10, log2: Math.log2, abs: Math.abs, atan: Math.atan, asin: Math.asin, acos: Math.acos,
}

/** v（JavaScript の式）を数の道具つきで計算する。 */
export function evalV(source, env = {}) {
  const names = [...Object.keys(helpers), ...Object.keys(env)]
  const values = [...Object.values(helpers), ...Object.values(env).map((x) => (x instanceof C ? x.re : x))]
  // eslint-disable-next-line no-new-func
  return new Function(...names, `return (${source})`)(...values)
}
