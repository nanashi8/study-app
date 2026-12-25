// 数IIIの入試演習の検算。問題文の条件だけから欄の値を計算する（教材の答えは見ない）。
import {
  assert, assertNear, byLabel, derivative, extremes, int, integrate, near, product, range, realRoots, toFraction,
} from './helpers.mjs'

const limitAtInfinity = (f) => f(1e7)
const piFraction = (angle) => toFraction(angle / Math.PI, 24)

export const answers = {
  'mx-limit-01': () => ({ ア: int(Math.round(limitAtInfinity((n) => (3 * n * n + 2 * n) / (n * n - 1)) * 1e4) / 1e4) }),
  'mx-limit-02': () => {
    let s = 0
    for (let n = 1; n <= 200; n += 1) s += 3 * (-0.5) ** (n - 1)
    return { ア: int(Math.round(s * 1e9) / 1e9) }
  },
  'mx-limit-03': () => {
    const f = (x) => (x * x - 4) / (x - 2)
    const g = (x) => Math.sin(3 * x) / x
    return { ア: int(Math.round(f(2 + 1e-7) * 1e5) / 1e5), イ: int(Math.round(g(1e-7) * 1e5) / 1e5) }
  },
  'mx-limit-04': () => {
    const n = 1e6
    return { ア: int(Math.round((Math.sqrt(n * n + 4 * n) - n) * 1e4) / 1e4) }
  },
  'mx-limit-05': () => {
    // 部分和が収束する x の範囲を調べ、和を 1/(k - x) の形にする。
    const converges = (x) => Math.abs(x - 1) < 1
    const xs = range(-100, 300).map((k) => k / 100).filter(converges)
    const lo = int(Math.min(...xs) - 0.01)
    const hi = int(Math.max(...xs) + 0.01)
    const sum = (x) => {
      let s = 0
      for (let n = 0; n < 2000; n += 1) s += (x - 1) ** n
      return s
    }
    const k = int(0.5 + 1 / sum(0.5))
    assertNear(sum(1.3), 1 / (k - 1.3), '和の形', 1e-6)
    return { ア: lo, イ: hi, ウ: k }
  },
  'mx-limit-06': () => {
    for (const a of range(-10, 10)) {
      const b = 2 * a
      const f = (x) => (a * Math.sqrt(x + 3) - b) / (x - 1)
      if (a !== 0 && near(f(1 + 1e-7), 1, 1e-5)) return { ア: a, イ: b }
    }
    throw new Error('見つからない')
  },
  'mx-limit-07': () => {
    let a = 1
    for (let n = 0; n < 200; n += 1) a = a / 2 + 3
    return { ア: int(Math.round(a * 1e9) / 1e9) }
  },
  'mx-limit-08': () => {
    for (const a of range(-10, 10)) for (const b of range(-20, 20)) {
      if (4 + 2 * a + b !== 0) continue
      const f = (x) => (x * x + a * x + b) / (x - 2)
      if (near(f(2 + 1e-7), 5, 1e-5) && near(f(2 - 1e-7), 5, 1e-5)) return { ア: a, イ: b }
    }
    throw new Error('見つからない')
  },

  'mx-diff3-01': () => ({
    ア: int(Math.round(derivative((x) => (2 * x + 1) ** 3, 0) * 1e6) / 1e6),
    イ: int(Math.round(derivative((x) => x / (x * x + 1), 0) * 1e6) / 1e6),
  }),
  'mx-diff3-02': () => ({
    ア: int(Math.round(derivative((x) => Math.exp(2 * x) * Math.sin(x), 0) * 1e6) / 1e6),
    イ: int(Math.round(derivative((x) => x * Math.log(x), Math.E) * 1e6) / 1e6),
  }),
  'mx-diff3-03': () => {
    const m = derivative(Math.sqrt, 4)
    const c = 2 - m * 4
    return { ア: int(Math.round((1 / m) * 1e6) / 1e6), イ: int(Math.round(c * 1e6) / 1e6) }
  },
  'mx-diff3-04': () => {
    const f = (x) => x ** 3 - 3 * x * x
    const second = (x) => derivative((t) => derivative(f, t), x, 1e-3)
    const [x0] = realRoots(second, -10, 10, 20000)
    assert(second(x0 - 0.1) * second(x0 + 0.1) < 0, '凹凸が入れかわらない')
    return { ア: int(Math.round(x0 * 1e5) / 1e5), イ: int(Math.round(f(x0) * 1e5) / 1e5) }
  },
  'mx-diff3-05': () => {
    const f = (x) => x + 2 * Math.cos(x)
    const crit = realRoots((x) => derivative(f, x), 1e-6, Math.PI - 1e-6, 20000)
    assert(crit.length === 2, `臨界点 ${crit.length}`)
    const [a, b] = crit
    assert(derivative(f, a - 0.01) > 0 && derivative(f, a + 0.01) < 0, '極大の確認')
    assert(derivative(f, b - 0.01) < 0 && derivative(f, b + 0.01) > 0, '極小の確認')
    const fa = piFraction(a)
    const fb = piFraction(b)
    assert(fa.n === 1, 'π/k の形でない')
    return { ア: fa.d, イ: fb.n, ウ: fb.d }
  },
  'mx-diff3-06': () => {
    const slope = derivative(Math.log, 1)
    const normalSlope = -1 / slope
    assertNear(normalSlope, -1, '法線の傾き')
    const c = 0 - normalSlope * 1
    const ts = realRoots((t) => Math.exp(t) * (0 - t) + Math.exp(t), -10, 10)
    assert(ts.length === 1, '接点が1つでない')
    return { ア: int(Math.round(c * 1e6) / 1e6), イ: int(Math.round(ts[0] * 1e6) / 1e6) }
  },
  'mx-diff3-07': () => {
    const f = (x) => (x * x + 1) / x
    const pos = extremes(f, 0.01, 10, 400000)
    const neg = extremes(f, -10, -0.01, 400000)
    const minAt = realRoots((x) => derivative(f, x), 0.01, 10)[0]
    const maxAt = realRoots((x) => derivative(f, x), -10, -0.01)[0]
    return { ア: int(Math.round(pos.min * 1e6) / 1e6), イ: int(Math.round(minAt * 1e5) / 1e5), ウ: int(Math.round(neg.max * 1e6) / 1e6), エ: int(Math.round(maxAt * 1e5) / 1e5) }
  },
  'mx-diff3-08': () => {
    const f = (x) => x - 2 * Math.sin(x)
    const { min } = extremes(f, 0, 2 * Math.PI, 400000)
    // min = π/a - √b の a, b を探す。
    for (const a of range(1, 12)) for (const b of range(1, 12)) {
      if (near(Math.PI / a - Math.sqrt(b), min, 1e-6)) return { ア: a, イ: b }
    }
    throw new Error('形にならない')
  },

  'mx-integ3-01': () => {
    const v = toFraction(integrate((x) => x * (x * x + 1) ** 3, 0, 1), 50)
    return { ア: v.n, イ: v.d }
  },
  'mx-integ3-02': () => ({ ア: int(Math.round(integrate((x) => x * Math.exp(x), 0, 1) * 1e9) / 1e9) }),
  'mx-integ3-03': () => {
    const v = piFraction(integrate((x) => Math.sin(x) ** 2, 0, Math.PI / 2))
    assert(v.n === 1, 'π/k の形でない')
    return { ア: v.d }
  },
  'mx-integ3-04': () => ({
    ア: int(Math.round(integrate((x) => 1 / x, 1, Math.E ** 2, 20000) * 1e8) / 1e8),
    イ: int(Math.round(Math.exp(integrate((x) => 1 / (x + 1), 0, 1)) * 1e8) / 1e8),
  }),
  'mx-integ3-05': () => ({
    ア: int(Math.round(integrate(Math.sin, 0, Math.PI) * 1e9) / 1e9),
    イ: int(Math.round(integrate(Math.log, 1, Math.E) * 1e9) / 1e9),
  }),
  'mx-integ3-06': () => ({ ア: int(Math.round((integrate((x) => Math.PI * x, 0, 4) / Math.PI) * 1e9) / 1e9) }),
  'mx-integ3-07': () => {
    const v = integrate((x) => x * Math.cos(x), 0, Math.PI / 2)
    for (const a of range(1, 8)) for (const b of range(0, 5)) {
      if (near(Math.PI / a - b, v, 1e-9)) return { ア: a, イ: b }
    }
    throw new Error('形にならない')
  },
  'mx-integ3-08': () => {
    const v = toFraction(integrate((x) => x * x - x ** 4, 0, 1), 50)
    return { ア: v.n, イ: v.d }
  },

  // ── 入試をもとにした問題（出どころは docs/audits/math-exam-basis.json） ──
  'mx-limit-09': () => byLabel((() => { const f = (n) => ((3 / 5) ** n - 5) / (1 + (2 / 5) ** n); const g = (n) => (6 * n) / (Math.sqrt(n * n + 6) + n); assertNear(f(6), (3 ** 6 - 5 ** 7) / (5 ** 6 + 2 ** 6), '式'); assertNear(g(9), 9 * (Math.sqrt(87) - 9), '式'); return [int(f(400)), Math.round(g(1e6))] })()),
  'mx-limit-10': () => byLabel((() => { const s = range(1, 200).reduce((t, n) => t + (2 / 3) ** n - (-1 / 3) ** n, 0); const term = 1 - (-0.5) ** 60; return [int(s * 4), Math.abs(term) < 1e-6 ? 0 : 1] })()),
  'mx-limit-11': () => byLabel((() => { const at = (f) => Math.round(f(1e-3) * 1e4) / 1e4; return [int(at((x) => (1 - Math.cos(4 * x)) / (x * x)), 1e-3), int(at((x) => (x * Math.sin(2 * x)) / (1 - Math.cos(x))), 1e-3)] })()),
  'mx-limit-12': () => byLabel((() => { const h = product(range(1, 9), range(-30, 30)).filter(([a, b]) => { const f = (x) => ((a - 4) * x + b) / (Math.sqrt(a + b / x) + 2); return Math.abs(f(1e7) - 3) < 1e-3 }); assert(h.length === 1, 'a,b'); return h[0] })()),
  'mx-diff3-09': () => byLabel((() => { const f = (x) => Math.sqrt(x * x + 5); return [int(derivative(f, 2) * 3, 1e-5), int(derivative((x) => x * f(x), 2) * 3, 1e-5)] })()),
  'mx-diff3-10': () => byLabel((() => { const d = (x) => Math.exp(-x) * (2 * Math.cos(2 * x) - Math.sin(2 * x)); const f = (x) => Math.exp(-x) * Math.sin(2 * x); for (const x of [0.3, 1, 2]) assertNear(derivative(f, x), d(x), "f'", 1e-5); const dd = (x) => derivative(d, x); const k = [0.4, 1.1].map((x) => -(dd(x) + 2 * d(x)) / f(x)); assertNear(k[0], k[1], '一定', 1e-4); return [int(derivative(f, 0), 1e-5), int(dd(0), 1e-5), int(k[0], 1e-4)] })()),
  'mx-diff3-11': () => byLabel((() => { const ts = range(-900, 900).map((k) => k / 100).filter((t) => Math.abs((t + 1) * (-4 - t) + t) < 1e-9); assert(ts.length === 1, '1本'); const m = derivative((x) => x * Math.exp(x), ts[0]); return [ts[0], int(-Math.log(-m), 1e-5), 4] })()),
  'mx-diff3-12': () => byLabel((() => { const m = (f, a, b) => { const x = realRoots((u) => derivative(f, u), a, b)[0]; return [x, f(x)] }; const [x1, y1] = m((x) => Math.exp(x) / (x * x), 1.03, 4); const h = product(range(1, 6), range(1, 40)).filter(([p, r]) => Math.abs(Math.exp(p) / r - y1) < 1e-7); assert(h.length === 1, '形'); const [, y2] = m((x) => x ** 3 * Math.log(x), 0.31, 0.97); return [...h[0], int(x1, 1e-4), int(-1 / (y2 * Math.E), 1e-4)] })()),
  'mx-diff3-13': () => byLabel((() => { const S = (x) => 2 * x * Math.sqrt(Math.max(0, (5 * Math.SQRT2) ** 2 - x * x)); const xs = range(1, 707).map((k) => k / 100); const b = xs.reduce((p, r) => (S(r) > S(p) ? r : p)); return [int((5 * Math.SQRT2) ** 2), int(b), int(S(b))] })()),
  'mx-integ3-09': () => byLabel((() => { const v = 2 * integrate((t) => t / (1 + t), 0, 3); const h = product(range(0, 20), range(0, 20)).filter(([a, b]) => Math.abs(a - b * Math.log(2) - v) < 1e-6); assert(h.length === 1, '形'); return h[0] })()),
  'mx-integ3-10': () => byLabel([int(4 * integrate((x) => x * Math.log(x), 1, Math.E) - Math.E ** 2, 1e-5), int((1 - integrate((x) => Math.log(x) / (x * x), 1, Math.E)) * Math.E, 1e-5)]),
  'mx-integ3-11': () => byLabel([int(1 / integrate((x) => Math.cos(3 * x) * Math.cos(x), 0, Math.PI / 4), 1e-5), int((Math.sqrt(3) * Math.PI) / integrate((x) => 1 / (x * x - 2 * x + 4), 1, 4), 1e-4)]),
  'mx-integ3-12': () => byLabel((() => { const g = (x) => 5 - x - 4 / x; const r = realRoots(g, 0.13, 9.07); const v = integrate(g, r[0], r[1]); const h = product(range(1, 60), range(0, 30)).filter(([a, b]) => Math.abs(a / 2 - b * Math.log(2) - v) < 1e-6); assert(h.length === 1, '形'); return [int(r[0]), int(r[1]), ...h[0]] })()),
  'mx-integ3-13': () => byLabel([int(Math.log(2) / integrate(Math.tan, 0, Math.PI / 4), 1e-5), int(Math.PI ** 2 / (Math.PI - Math.PI * integrate((x) => Math.tan(x) ** 2, 0, Math.PI / 4)), 1e-4)]),
}

export const figures = {
  'mx-diff3-13': (f) => {
    assertNear(Math.hypot(...f.points.P), 5 * Math.SQRT2, '円上')
  },
}
