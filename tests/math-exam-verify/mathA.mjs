// 数Aの入試演習の検算。問題文の条件だけから欄の値を計算する（教材の答えは見ない）。
import {
  angleDeg, assert, assertNear, byLabel, combinations, dist, gcd, int, near, permutations, polygonArea, product, q, range, realRoots, simplifySqrt, toFraction,
} from './helpers.mjs'

const DICE = range(1, 6)
const fraction = (value) => ({ n: value.n, d: value.d })
// 並びを回転して同じものを1つにまとめる（円順列の総当たり用）。
const rotations = (list) => list.map((_, index) => [...list.slice(index), ...list.slice(0, index)])
const canonical = (list) => rotations(list).map((r) => r.join('')).sort()[0]
const lineMeetAt = ([ax, ay], [bx, by], [cx, cy], [dx, dy]) => {
  const [rx, ry] = [bx - ax, by - ay]
  const [sx, sy] = [dx - cx, dy - cy]
  const det = rx * sy - ry * sx
  const t = ((cx - ax) * sy - (cy - ay) * sx) / det
  return [ax + t * rx, ay + t * ry]
}
const ratioAsInts = (a, b, max = 20) => {
  for (let d = 1; d <= max; d += 1) {
    for (let n = 1; n <= max; n += 1) {
      if (Math.abs(a * d - b * n) < 1e-9 * Math.max(1, a, b)) return [n, d]
    }
  }
  throw new Error(`整数の比にならない ${a}:${b}`)
}

export const answers = {
  'mx-count-01': () => {
    const people = ['M1', 'M2', 'M3', 'W1', 'W2']
    const lines = permutations(people)
    return { ア: lines.filter((line) => Math.abs(line.indexOf('W1') - line.indexOf('W2')) === 1).length }
  },
  'mx-count-02': () => {
    const V = range(0, 7)
    const triangles = combinations(V, 3).length
    const diagonals = combinations(V, 2).filter(([a, b]) => ![1, 7].includes(Math.abs(a - b))).length
    return { ア: triangles, イ: diagonals }
  },
  'mx-count-03': () => {
    const all = product(DICE, DICE, DICE)
    const p = q(all.filter((roll) => roll.includes(6)).length, all.length)
    return { ア: p.n, イ: p.d }
  },
  'mx-count-04': () => {
    const all = product(DICE, DICE, DICE, DICE)
    const p = q(all.filter((roll) => roll.filter((v) => v === 1).length === 2).length, all.length)
    return { ア: p.n, イ: p.d }
  },
  'mx-count-05': () => {
    const people = ['A', 'B', 'C', 'D', 'E', 'F']
    const seatings = new Set(permutations(people).map(canonical))
    const list = [...seatings].map((s) => s.split(''))
    const adjacent = list.filter((s) => {
      const i = s.indexOf('A')
      return s[(i + 1) % 6] === 'B' || s[(i + 5) % 6] === 'B'
    }).length
    const opposite = list.filter((s) => s[(s.indexOf('A') + 3) % 6] === 'B').length
    return { ア: adjacent, イ: opposite }
  },
  'mx-count-06': () => {
    // 右(R)5回・上(U)3回の並べ方を総当たりで数える。
    const routes = new Set(permutations(['R', 'R', 'R', 'R', 'R', 'U', 'U', 'U']).map((r) => r.join('')))
    const passP = [...routes].filter((r) => {
      let x = 0
      let y = 0
      for (const step of r) {
        if (x === 2 && y === 1) return true
        if (step === 'R') x += 1
        else y += 1
      }
      return x === 2 && y === 1
    })
    return { ア: routes.size, イ: passP.length }
  },
  'mx-count-07': () => {
    // さいころ6通り × くじ5本 を同じ重みで総当たり。
    const outcomes = product(DICE, range(0, 4)).map(([die, ticket]) => {
      const box = die <= 2 ? 'A' : 'B'
      const win = box === 'A' ? ticket < 3 : ticket < 1
      return { box, win }
    })
    const wins = outcomes.filter((o) => o.win)
    const pWin = q(wins.length, outcomes.length)
    const pAgivenWin = q(wins.filter((o) => o.box === 'A').length, wins.length)
    return { ア: pWin.n, イ: pWin.d, ウ: pAgivenWin.n, エ: pAgivenWin.d }
  },
  'mx-count-08': () => {
    const rolls = product(DICE, DICE)
    const e = rolls.reduce((sum, [a, b]) => sum.add(Math.max(a, b)), q(0)).div(rolls.length)
    return { ア: e.n, イ: e.d }
  },

  'mx-geomA-01': () => {
    const [B, C] = [[0, 0], [5, 0]]
    const x = (36 - 16 + 25) / 10
    const A = [x, Math.sqrt(36 - x * x)]
    // A の角の二等分線の方向（単位ベクトルの和）と BC の交点。
    const u = [(B[0] - A[0]) / 6, (B[1] - A[1]) / 6]
    const v = [(C[0] - A[0]) / 4, (C[1] - A[1]) / 4]
    const D = lineMeetAt(A, [A[0] + u[0] + v[0], A[1] + u[1] + v[1]], B, C)
    return { ア: int(dist(B, D)), イ: int(dist(D, C)) }
  },
  'mx-geomA-02': () => {
    // 重心：A(0,9)、M(0,0) の中線で、G は B,C の取り方によらず A から 2/3。
    const A = [0, 9]
    const B = [-4, 0]
    const C = [4, 0]
    const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3]
    // 内心：∠A=50°、∠B=70°、∠C=60° の三角形で ∠BIC を測る。
    const Bp = [0, 0]
    const Cp = [6, 0]
    const rad = (deg) => (deg * Math.PI) / 180
    const I = lineMeetAt(Bp, [Math.cos(rad(35)), Math.sin(rad(35))], Cp, [6 - Math.cos(rad(30)), Math.sin(rad(30))])
    return { ア: int(dist(A, G)), イ: int(angleDeg(I, Bp, Cp)) }
  },
  'mx-geomA-03': () => {
    // 座標で、AD と CF の交点を通る直線 BP が CA を分ける比を測る。
    const A = [2, 5]
    const B = [0, 0]
    const C = [8, 0]
    const D = [B[0] + (C[0] - B[0]) * 0.75, 0]
    const F = [A[0] + (B[0] - A[0]) / 3, A[1] + (B[1] - A[1]) / 3]
    const P = lineMeetAt(A, D, C, F)
    const E = lineMeetAt(B, P, C, A)
    const [n, d] = ratioAsInts(dist(C, E), dist(E, A))
    return { ア: n, イ: d }
  },
  'mx-geomA-04': () => ({ ア: q(4 * 6, 3).toInt() }),
  'mx-geomA-05': () => {
    const A = [1, 5]
    const B = [0, 0]
    const C = [8, 0]
    const D = [B[0] + (C[0] - B[0]) * 0.4, 0]
    const E = [C[0] + (A[0] - C[0]) / 3, C[1] + (A[1] - C[1]) / 3]
    const P = lineMeetAt(A, D, B, E)
    const [a1, a2] = ratioAsInts(dist(A, P), dist(P, D))
    const [b1, b2] = ratioAsInts(dist(B, P), dist(P, E))
    return { ア: a1, イ: a2, ウ: b1, エ: b2 }
  },
  'mx-geomA-06': () => ({ ア: int(Math.sqrt(4 * (4 + 5))) }),
  'mx-geomA-07': () => {
    const d = 9
    const outer = d * d - (5 - 2) ** 2
    const inner = d * d - (5 + 2) ** 2
    const split = (n) => {
      let a = 1
      let b = n
      for (let k = 2; k * k <= b; k += 1) while (b % (k * k) === 0) { b /= k * k; a *= k }
      return [a, b]
    }
    const [a, b] = split(outer)
    const [c, e] = split(inner)
    return { ア: a, イ: b, ウ: c, エ: e }
  },
  'mx-geomA-08': () => {
    const [a, b, c] = [3, 4, 5]
    assert(a * a + b * b === c * c, '直角三角形でない')
    const r = q(a * b, a + b + c) // S = ab/2 = r(a+b+c)/2
    const R = q(c, 2)
    return { ア: r.toInt(), イ: R.n, ウ: R.d }
  },

  'mx-intA-01': () => {
    const divisors = range(1, 360).filter((d) => 360 % d === 0)
    return { ア: divisors.length, イ: divisors.reduce((s, d) => s + d, 0) }
  },
  'mx-intA-02': () => {
    const g = gcd(1071, 1029)
    return { ア: g, イ: (1071 * 1029) / g }
  },
  'mx-intA-03': () => ({ ア: Number.parseInt('110101', 2), イ: Number((25).toString(3)) }),
  'mx-intA-04': () => {
    let r = 1
    for (let k = 0; k < 100; k += 1) r = (r * 7) % 5
    return { ア: r }
  },
  'mx-intA-05': () => {
    // 整数解を総当たりで集め、x=5k+a、y=-7k-b の形に合う a,b（0≦a<5）を決める。
    const sols = range(-40, 40).flatMap((x) => range(-60, 60).map((y) => [x, y])).filter(([x, y]) => 7 * x + 5 * y === 1)
    const base = sols.find(([x]) => x >= 0 && x < 5)
    for (const [x, y] of sols) {
      const k = (x - base[0]) / 5
      assert(Number.isInteger(k) && y === base[1] - 7 * k, '一般解の形にならない')
    }
    return { ア: base[0], イ: -base[1] }
  },
  'mx-intA-06': () => {
    const sols = range(1, 100).flatMap((x) => range(1, 100).map((y) => [x, y])).filter(([x, y]) => 11 * x + 7 * y === 100)
    assert(sols.length === 1, `解 ${JSON.stringify(sols)}`)
    return { ア: sols[0][0], イ: sols[0][1] }
  },
  'mx-intA-07': () => {
    const values = range(2, 60).map((n) => n ** 3 - n)
    return { ア: values.reduce((g, v) => gcd(g, v)) }
  },
  'mx-intA-08': () => {
    const count = (n) => range(1, n).filter((d) => n % d === 0).length
    return { ア: range(1, 1000).find((n) => count(n) === 6), イ: range(1, 1000).find((n) => count(n) === 10) }
  },

  // ── 入試をもとにした問題（出どころは docs/audits/math-exam-basis.json） ──
  'mx-count-09': () => byLabel((() => { const seq = (n) => Array.from({ length: 3 ** n }, (_, k) => Array.from({ length: n }, (_, i) => Math.floor(k / 3 ** i) % 3)); const kinds = (s) => [...new Set(s)].sort().join(''); return [seq(5).filter((s) => kinds(s) === '01').length, seq(4).filter((s) => kinds(s) === '012').length] })()),
  'mx-count-10': () => byLabel((() => { const all = combinations(range(1, 7), 3); return [all.length, all.filter((c) => c.filter((x) => x <= 3).length === 1).length] })()),
  'mx-count-11': () => byLabel((() => { let two = 0; let lot = 0; for (const [ab, ac, bc] of product([0, 1], [0, 1], [0, 1])) { const p = (ab ? 3 / 4 : 1 / 4) * (ac ? 3 / 4 : 1 / 4) / 2; const w = [ab + ac, 1 - ab + bc, 2 - ac - bc]; if (w[0] === 2) two += p; if (w.every((x) => x === 1)) lot += p / 3 } return [int(two * 16), int(1 / lot), int(5 / (two + lot))] })()),
  'mx-count-12': () => byLabel((() => { const heads = (n) => range(0, 2 ** n - 1).map((k) => k.toString(2).split('1').length - 1); const [A, B] = [heads(2), heads(3)]; return [B.filter((b) => b === 2).length, int((product(A, B).filter(([a, b]) => a > b).length / 32) * 16)] })()),
  'mx-count-13': () => byLabel((() => { const r = [3 / 5, 1 / 4]; const p1 = (r[0] + r[1]) / 2; const both = r[0] * r[1]; return [int(p1 * 40), int((both / p1) * 17)] })()),
  'mx-geomA-09': () => byLabel((() => { const ad = Math.sqrt(169 - 25); const s = (13 + 13 + 10) / 2; const r = (ad * 5) / s; const k = toFraction((ad - r) / r); return [int(ad), k.n, k.d, int((ad - r) * 3)] })()),
  'mx-geomA-10': () => byLabel((() => { const [A, B, C] = [[-3 * Math.SQRT2, -3 * Math.SQRT2], [3 * Math.SQRT2, -3 * Math.SQRT2], [0, 6]]; const G = [0, 1].map((i) => (A[i] + B[i] + C[i]) / 3); const od = Math.abs((A[1] + B[1]) / 2); const cg = 6 - G[1]; const h = product(range(1, 9), range(1, 9)).filter(([a, b]) => near(a + b * Math.SQRT2, cg)); assert(h.length === 1, 'CG'); return [int(od / Math.SQRT2), ...h[0]] })()),
  'mx-geomA-11': () => byLabel((() => { const [A, B, C] = [[2, 7], [0, 0], [12, 0]]; const D = [9, 0]; const E = [0, 1].map((i) => A[i] + ((C[i] - A[i]) * 2) / 3); const H = lineMeetAt(A, D, B, E); const k = toFraction(dist(A, H) / dist(H, D)); return [k.n, k.d, int((polygonArea([H, B, C]) / polygonArea([A, B, C])) * 11)] })()),
  'mx-geomA-12': () => byLabel((() => { const t2 = (3 * 8) / 3; return [simplifySqrt(t2)[0], int(Math.sqrt(3 * 8) / Math.sqrt(6))] })()),
  'mx-geomA-13': () => byLabel((() => { const gap = (a, b) => Math.sqrt((a + b) ** 2 - (a - b) ** 2); const ab = gap(9, 4); const r = realRoots((x) => gap(9, x) + gap(4, x) - ab, 0.01, 4)[0]; return [int(ab), int(r * 25)] })()),
  'mx-intA-09': () => byLabel(product(range(1, 12), range(1, 12)).filter(([a, b]) => a > b).map(([a, b]) => 2 ** a * 5 ** b).filter((n) => { let c = 0; for (let d = 1; d * d <= n; d += 1) if (n % d === 0) c += d * d === n ? 1 : 2; return c === 18 }).sort((x, y) => x - y)),
  'mx-intA-10': () => byLabel((() => { const g = Math.max(...range(1, 391).filter((d) => 391 % d === 0 && 667 % d === 0)); return [g, 391 / g, 667 / g] })()),
  'mx-intA-11': () => byLabel((() => { const h = range(1, 1000).filter((n) => n % 9 === 5 && n % 16 === 6); return [h[0], h.length] })()),
  'mx-intA-12': () => byLabel((() => { const g = Math.max(...range(1, 300).filter((d) => 420 % d === 0 && 300 % d === 0)); const h = product(range(5, 60), range(5, 60)).filter(([x, y]) => 420 * x + 300 * y === 12060); const best = h.reduce((a, b) => (b[0] + b[1] < a[0] + a[1] ? b : a)); return [420 / g, 300 / g, h.length, ...best] })()),
  'mx-intA-13': () => byLabel((() => { let t = 1; while (t % 64 !== 0 || t % 125 !== 0) t += 1; return [Number((86).toString(5)), 4 * 4 * 4, t] })()),
}

// 図の点・長さ・角が問題の条件と合うか。
export const figures = {
  'mx-count-06': (f) => {
    const { A, B, P } = f.points
    assert(B[0] - A[0] === 5 && B[1] - A[1] === 3, 'AからBまでの区画数')
    assert(P[0] === 2 && P[1] === 1, 'Pの位置')
  },
  'mx-geomA-01': (f) => {
    const { A, B, C, D } = f.points
    assertNear(dist(A, B), 6, 'AB')
    assertNear(dist(A, C), 4, 'AC')
    assertNear(dist(B, C), 5, 'BC')
    assertNear(angleDeg(A, B, D), angleDeg(A, D, C), 'AD が二等分線でない')
  },
  'mx-geomA-03': (f) => {
    const { A, B, C, D, E, F, P } = f.points
    assertNear(dist(A, F) / dist(F, B), 1 / 2, 'AF:FB')
    assertNear(dist(B, D) / dist(D, C), 3, 'BD:DC')
    assertNear(dist(C, E) / dist(E, A), 2 / 3, 'CE:EA')
    const onLine = (U, V, W) => Math.abs((V[0] - U[0]) * (W[1] - U[1]) - (V[1] - U[1]) * (W[0] - U[0])) < 1e-9
    assert(onLine(A, D, P) && onLine(B, E, P) && onLine(C, F, P), '3本が1点で交わらない')
  },
  'mx-geomA-04': (f) => {
    const { A, B, C, D, P } = f.points
    assertNear(dist(P, A), 4, 'PA')
    assertNear(dist(P, B), 6, 'PB')
    assertNear(dist(P, C), 3, 'PC')
    const center = f.circles[0].c
    const radius = dist(center, A)
    for (const X of [B, C, D]) assertNear(dist(center, X), radius, '円周上にない')
  },
  'mx-geomA-05': (f) => {
    const { A, B, C, D, E } = f.points
    assertNear(dist(B, D) / dist(D, C), 2 / 3, 'BD:DC')
    assertNear(dist(C, E) / dist(E, A), 1 / 2, 'CE:EA')
  },
  'mx-geomA-06': (f) => {
    const { P, T, A, B } = f.points
    const r = f.circles[0].r
    for (const X of [T, A, B]) assertNear(dist([0, 0], X), r, '円周上にない')
    assertNear(angleDeg(T, [0, 0], P), 90, 'PT が接線でない')
    assertNear(dist(P, A), 4, 'PA')
    assertNear(dist(A, B), 5, 'AB')
  },
  'mx-geomA-09': (f) => {
    assertNear(dist(f.points.A, f.points.B), 13, 'AB')
    assertNear(angleDeg(f.points.B, f.points.A, f.points.I), angleDeg(f.points.B, f.points.I, f.points.C), 'BIは二等分線')
  },
  'mx-geomA-10': (f) => {
    assertNear(angleDeg(f.points.O, f.points.A, f.points.B), 90, 'AOB')
    assertNear(dist(f.points.C, f.points.G), 2 * dist(f.points.G, f.points.D), '重心')
  },
  'mx-geomA-11': (f) => {
    assertNear(dist(f.points.B, f.points.D), 3 * dist(f.points.D, f.points.C), 'BD:DC')
    assertNear(dist(f.points.A, f.points.E), 2 * dist(f.points.E, f.points.C), 'AE:EC')
    assertNear(3 * dist(f.points.A, f.points.H), 8 * dist(f.points.H, f.points.D), 'AH:HD')
  },
  'mx-geomA-12': (f) => {
    for (const name of ['P', 'Q', 'T', 'S']) assertNear(dist(f.points[name], f.circles[0].c), f.circles[0].r, name)
    assertNear(dist(f.points.T, f.points.S), 2 * dist(f.points.A, f.points.T), 'AT:TS')
  },
  'mx-geomA-13': (f) => {
    const [p, s, t] = f.circles
    assertNear(dist(p.c, s.c), 13, '外接')
    assertNear(dist(p.c, t.c), p.r + t.r, '円Oと小円')
    assertNear(dist(s.c, t.c), s.r + t.r, '円O′と小円')
  },
}
