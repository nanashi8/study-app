// 数学の単元ページ「①学ぶこと」の道具箱に足す、手で動かす道具（requests/2026-12-10-math-learn-article.json）。
// 道具箱には、単元の図（math-intros.js）・つながる歴史の話の図（math-history の visual）・ここの道具を並べ、
// どの単元も3つ以上にする。ここには、単元の図と歴史の話の図だけでは2つにしかならない16単元の道具を置く。
// 1つの道具＝{ id, unit, scene, question, instruction, controls, formula(values) → KaTeX, insight(values) → 文 }。
// 図は src/components/MathUnitTools.jsx が scene で選んで描く。図とテストが使う計算は、ここの関数にまとめる。
import { nice, options, range } from './math-history/controls.js'

const signedTex = (value) => (Number(value) < 0 ? `(${nice(value)})` : nice(value))
const degree = (value) => `${value}°`
const rad = (degrees) => (Number(degrees) * Math.PI) / 180
// 丸めた値がもとの値と同じなら =、違えば ≈。
const eqTex = (value, digits = 2) => (Math.abs(Number(nice(value, digits)) - Number(value)) < 1e-9 ? '=' : '\\approx')
// y＝mx＋k の右辺（1x・0x・＋0 を書かない）。
const lineTex = (m, k) => {
  const M = Number(m)
  const K = Number(k)
  const slope = M === 0 ? '' : M === 1 ? 'x' : M === -1 ? '-x' : `${nice(M)}x`
  if (!slope) return nice(K)
  return K === 0 ? slope : `${slope}${K < 0 ? nice(K) : `+${nice(K)}`}`
}

/** いつも同じ並びになる乱数（種 seed）。0以上1未満を返す関数。 */
export function seededRandom(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ── 一次方程式：x に数を入れて、左と右が等しくなる数をさがす ──────────────
export const eqCheckLeft = (x) => 2 * Number(x) + 3

// ── 連立方程式：2本目の直線を動かして、交わる・平行・重なるを見る ─────────
/** y＝x＋1 と y＝mx＋k の交わり方。kind は one（1点）・none（平行）・many（重なる）。 */
export function lineMeet(m, k) {
  const M = Number(m)
  const K = Number(k)
  if (M === 1) return K === 1 ? { kind: 'many' } : { kind: 'none' }
  const x = (K - 1) / (1 - M)
  return { kind: 'one', x, y: x + 1 }
}

// ── 確率：さいころをたくさん投げる ─────────────────────────────────────
export const DICE_SEED = 20261210
export const DICE_MAX = 6000
const DICE_ROLLS = (() => {
  const random = seededRandom(DICE_SEED)
  return Array.from({ length: DICE_MAX }, () => 1 + Math.floor(random() * 6))
})()
/** はじめの n 回の目の数え上げ（1〜6の目の回数）。 */
export function diceCounts(n) {
  const counts = [0, 0, 0, 0, 0, 0]
  for (const face of DICE_ROLLS.slice(0, Number(n))) counts[face - 1] += 1
  return counts
}

// ── 箱ひげ図：1つだけ大きな値を動かす ───────────────────────────────────
export const COMMUTE_BASE = Object.freeze([8, 10, 12, 13, 15, 16, 18, 20])
/** 9人の通学時間の5つの値と平均。最後の1人を x 分にする。 */
export function commuteSummary(x) {
  const data = [...COMMUTE_BASE, Number(x)].sort((a, b) => a - b)
  const median = (list) => (list.length % 2 ? list[(list.length - 1) / 2] : (list[list.length / 2 - 1] + list[list.length / 2]) / 2)
  const half = Math.floor(data.length / 2)
  return {
    data,
    min: data[0],
    q1: median(data.slice(0, half)),
    median: median(data),
    q3: median(data.slice(data.length - half)),
    max: data.at(-1),
    mean: data.reduce((sum, value) => sum + value, 0) / data.length,
  }
}

// ── 二次方程式：x²＋2x＋c＝0 の解の個数 ───────────────────────────────
export const discriminantOf = (c) => 4 - 4 * Number(c)
export function quadRoots(c) {
  const D = discriminantOf(c)
  if (D < 0) return []
  if (D === 0) return [-1]
  return [-1 - Math.sqrt(D) / 2, -1 + Math.sqrt(D) / 2]
}

// ── y＝x² の変化の割合 ─────────────────────────────────────────────
export const rateOfSquare = (p, q) => (Number(q) ** 2 - Number(p) ** 2) / (Number(q) - Number(p))

// ── 円に内接する四角形：A・B・C を止め、D を円の上で動かす ─────────────
export const CYCLIC_POINTS = Object.freeze({ A: 200, B: 310, C: 20 })
/** D を円の上の角 t（度）に置いたときの ∠A（∠DAB）と ∠C（∠BCD）。 */
export const cyclicAngles = (t) => ({ A: (Number(t) + 50) / 2, C: (310 - Number(t)) / 2 })
/** 3点の角 ∠PQR（度）を座標から求める（テストで円周角を確かめる）。 */
export function angleAt(P, Q, R) {
  const u = [P[0] - Q[0], P[1] - Q[1]]
  const v = [R[0] - Q[0], R[1] - Q[1]]
  const cos = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI
}
export const onCircle = (degrees) => [Math.cos(rad(degrees)), Math.sin(rad(degrees))]

// ── 三平方の定理：方眼の上の2点の距離 ───────────────────────────────
export const gridDistance = (dx, dy) => Math.hypot(Number(dx), Number(dy))

// ── 標本調査：袋の中の赤玉の割合を、標本から20回見積もる ────────────────
export const SAMPLE_TRUE_RATE = 0.4
export const SAMPLE_REPEATS = 20
export const SAMPLE_SEED = 1210
/** 標本の大きさ n で20回取り出したときの、赤玉の割合の並び。 */
export function sampleRates(n) {
  const random = seededRandom(SAMPLE_SEED + Number(n))
  return Array.from({ length: SAMPLE_REPEATS }, () => {
    let red = 0
    for (let k = 0; k < Number(n); k += 1) if (random() < SAMPLE_TRUE_RATE) red += 1
    return red / Number(n)
  })
}

// ── 方べきの定理：円の中の点 P を通る弦 ───────────────────────────────
export const POWER_RADIUS = 5
export const POWER_P = 2
/** P（中心から右へ2）を通り、向き θ（度）の弦の両はしまでの長さ PA・PB。 */
export function chordThrough(theta) {
  const c = Math.cos(rad(theta))
  // P＋s(c, sinθ) が円 x²＋y²＝25 の上：s²＋4cs＋4−25＝0
  const root = Math.sqrt(4 * c * c + 21)
  return { PA: root - 2 * c, PB: root + 2 * c, sA: root - 2 * c, sB: -(root + 2 * c) }
}

// ── 式と証明：2つの数の平均と、かけて平方根をとった平均 ─────────────────
export const arithmeticMean = (a, b) => (Number(a) + Number(b)) / 2
export const geometricMean = (a, b) => Math.sqrt(Number(a) * Number(b))

// ── 複素数：x²−2x＋c＝0 の解を平面に置く ────────────────────────────
/** 解を [実部, i の係数] の組で返す。 */
export function complexRoots(c) {
  const D = 1 - Number(c)
  if (D >= 0) return [[1 - Math.sqrt(D), 0], [1 + Math.sqrt(D), 0]]
  return [[1, -Math.sqrt(-D)], [1, Math.sqrt(-D)]]
}
const sqrtTex = (n) => {
  const root = Math.sqrt(n)
  return Number.isInteger(root) ? String(root) : `\\sqrt{${n}}`
}

// ── ベクトル：内積と2本の矢印の間の角 ───────────────────────────────
export const dotOf = (theta) => 4 * Math.cos(rad(theta))

export const MATH_UNIT_TOOLS = Object.freeze([
  {
    id: 'tool-eq-check',
    unit: 'eq1',
    scene: 'eq-check',
    question: '方程式の解は、左と右を同じにする数',
    instruction: 'x に数を入れて、左の 2x＋3 と右の 9 の棒の長さを比べよう。',
    controls: [range('x', 'x に入れる数', 0, 6, 1, 1)],
    formula: ({ x }) => {
      const left = eqCheckLeft(x)
      return `2\\times${x}+3=${left}\\ ${left === 9 ? '=' : '\\ne'}\\ 9`
    },
    insight: ({ x }) => {
      const left = eqCheckLeft(x)
      if (left === 9) return 'x＝3 で左と右が等しくなった。3 がこの方程式の解。'
      return left < 9
        ? `左は${left}で、右の9より小さい。x をもっと大きくしよう。`
        : `左は${left}で、右の9より大きい。x をもっと小さくしよう。`
    },
  },
  {
    id: 'tool-lines-count',
    unit: 'simul',
    scene: 'lines-count',
    question: '2本の直線の交わり方で、解の個数が決まる',
    instruction: '2本目の直線の傾きと切片を変えて、1本目 y＝x＋1 との交わり方を見よう。',
    controls: [
      range('m', '2本目の傾き', -2, 2, 0.5, -1),
      range('k', '2本目の切片', -2, 4, 1, 3),
    ],
    formula: ({ m, k }) => {
      const meet = lineMeet(m, k)
      const second = `y=${lineTex(m, k)}`
      if (meet.kind === 'one') return `\\begin{cases}y=x+1\\\\${second}\\end{cases}\\Rightarrow (x,y)=(${nice(meet.x)},${nice(meet.y)})`
      return `\\begin{cases}y=x+1\\\\${second}\\end{cases}\\Rightarrow ${meet.kind === 'none' ? '\\text{解なし}' : '\\text{解は無数}'}`
    },
    insight: ({ m, k }) => {
      const meet = lineMeet(m, k)
      if (meet.kind === 'one') return '傾きがちがうと、2本は1点で交わる。その点が解。'
      if (meet.kind === 'none') return '傾きが同じで切片がちがうと平行。交わらないので解はない。'
      return '2本がぴったり重なった。どの点も両方の式に合うので、解は数えきれない。'
    },
  },
  {
    id: 'tool-dice-many',
    unit: 'prob',
    scene: 'dice-many',
    question: 'たくさん投げるほど、目の出る割合は6分の1に近づく',
    instruction: '投げる回数を増やして、1〜6の目の出た割合の棒を見よう。',
    controls: [options('n', '投げる回数', '60', [
      { value: '12', label: '12回' },
      { value: '60', label: '60回' },
      { value: '600', label: '600回' },
      { value: '6000', label: '6000回' },
    ])],
    formula: ({ n }) => {
      const ones = diceCounts(n)[0]
      return `\\frac{\\text{1の目}}{\\text{回数}}=\\frac{${ones}}{${n}}${eqTex(ones / Number(n))}${nice(ones / Number(n))}`
    },
    insight: ({ n }) => {
      const counts = diceCounts(n)
      const gap = Math.max(...counts.map((count) => Math.abs(count / Number(n) - 1 / 6)))
      return `6分の1（約0.17）からいちばん離れた目でも、差は約${nice(gap, 3)}。回数が多いほど差は小さくなりやすい。`
    },
  },
  {
    id: 'tool-outlier-box',
    unit: 'data2',
    scene: 'outlier-box',
    question: '1人だけ大きな値でも、箱はほとんど動かない',
    instruction: '9人の通学時間のうち、いちばん長い1人の時間を変えて、箱ひげ図と平均を見よう。',
    controls: [range('x', 'いちばん長い人の時間', 20, 90, 10, 20, (value) => `${value}分`)],
    formula: ({ x }) => {
      const s = commuteSummary(x)
      return `\\text{中央値}=${nice(s.median)},\\ \\text{平均}${eqTex(s.mean, 1)}${nice(s.mean, 1)}`
    },
    insight: ({ x }) => {
      const s = commuteSummary(x)
      return Number(x) === 20
        ? `ひげの右はしは${s.max}分。箱は${s.q1}〜${s.q3}分で、中央値は${s.median}分。`
        : `ひげだけが${s.max}分までのびた。箱と中央値は動かず、平均は${nice(s.mean, 1)}分に上がった。`
    },
  },
  {
    id: 'tool-discriminant',
    unit: 'eq2',
    scene: 'discriminant',
    question: '解の個数は、b²−4ac の符号で決まる',
    instruction: 'c を変えて、y＝x²＋2x＋c のグラフと x 軸の交わり方を見よう。',
    controls: [range('c', 'c の値', -3, 3, 1, -3)],
    formula: ({ c }) => `b^2-4ac=2^2-4\\times1\\times${signedTex(c)}=${discriminantOf(c)}`,
    insight: ({ c }) => {
      const D = discriminantOf(c)
      if (D > 0) return '答えが正なので、グラフは x 軸と2点で交わる。解は2個。'
      if (D === 0) return '答えが0なので、グラフは x 軸に1点でふれる。解は1個。'
      return '答えが負なので、グラフは x 軸と交わらない。解はない。'
    },
  },
  {
    id: 'tool-rate-square',
    unit: 'qfn0',
    scene: 'rate-square',
    question: 'y＝x² の変化の割合は、場所によって変わる',
    instruction: 'x が増える区間を動かして、2点を結ぶ直線の傾きを見よう。',
    controls: [
      range('p', '区間の左はし', -3, 2, 1, 0),
      options('h', '区間の長さ', '1', [
        { value: '1', label: '1' },
        { value: '2', label: '2' },
      ]),
    ],
    formula: ({ p, h }) => {
      const q = Number(p) + Number(h)
      return `\\frac{${signedTex(q)}^2-${signedTex(p)}^2}{${signedTex(q)}-${signedTex(p)}}=${nice(rateOfSquare(p, q))}`
    },
    insight: ({ p, h }) => {
      const q = Number(p) + Number(h)
      return `x が${p}から${q}まで増えると、変化の割合は${nice(rateOfSquare(p, q))}（左はし＋右はし）。一次関数とちがい一定ではない。`
    },
  },
  {
    id: 'tool-cyclic-quad',
    unit: 'circ',
    scene: 'cyclic-quad',
    question: '円にのった四角形は、向かい合う角の和が180°',
    instruction: '点Dを円の上で動かして、∠A と ∠C の大きさを見よう。',
    controls: [range('t', '点Dの位置', 60, 170, 10, 100, degree)],
    formula: ({ t }) => {
      const { A, C } = cyclicAngles(t)
      return `\\angle A+\\angle C=${A}^\\circ+${C}^\\circ=180^\\circ`
    },
    insight: ({ t }) => {
      const { A, C } = cyclicAngles(t)
      return `∠A は${A}°、∠C は${C}°。片方が大きくなると、もう片方が同じだけ小さくなる。`
    },
  },
  {
    id: 'tool-grid-distance',
    unit: 'tri',
    scene: 'grid-distance',
    question: '2点の間のきょりは、三平方の定理で求められる',
    instruction: '点Bを右と上へ動かして、直角三角形の斜めの辺の長さを見よう。',
    controls: [
      range('dx', '右へ進む目もり', 1, 6, 1, 3),
      range('dy', '上へ進む目もり', 1, 5, 1, 4),
    ],
    formula: ({ dx, dy }) => {
      const s = Number(dx) ** 2 + Number(dy) ** 2
      const d = Math.sqrt(s)
      return `AB=\\sqrt{${dx}^2+${dy}^2}=\\sqrt{${s}}${Number.isInteger(d) ? `=${d}` : `\\approx${nice(d)}`}`
    },
    insight: ({ dx, dy }) => {
      const d = gridDistance(dx, dy)
      return Number.isInteger(d)
        ? `ちょうど${d}目もり。横${dx}・縦${dy}・斜め${d}は、3辺がみな整数の直角三角形。`
        : `斜めは約${nice(d)}目もり。横と縦の2乗をたして、平方根をとる。`
    },
  },
  {
    id: 'tool-sample-spread',
    unit: 'sample',
    scene: 'sample-spread',
    question: '標本を大きくすると、見積もりのぶれが小さくなる',
    instruction: '取り出す玉の数を変えて、20回くり返した見積もりの点の広がりを見よう。',
    controls: [options('n', '1回に取り出す数', '10', [
      { value: '10', label: '10個' },
      { value: '40', label: '40個' },
      { value: '160', label: '160個' },
    ])],
    formula: ({ n }) => {
      const rates = sampleRates(n)
      return `\\text{20回の見積もり：}${nice(Math.min(...rates))}\\sim${nice(Math.max(...rates))}\\quad(\\text{本当は}\\ 0.4)`
    },
    insight: ({ n }) => {
      const rates = sampleRates(n)
      return `${n}個ずつでは、見積もりが${nice(Math.min(...rates))}〜${nice(Math.max(...rates))}に散らばった。多く取り出すほど0.4の近くに集まる。`
    },
  },
  {
    id: 'tool-obtuse-trig',
    unit: 'trig',
    scene: 'obtuse-trig',
    question: '90°より大きい角でも、sin と cos は決められる',
    instruction: '半径1の半円の上で角を動かし、点の横の位置（cos）と高さ（sin）を見よう。',
    controls: [range('theta', '角', 0, 180, 15, 120, degree)],
    formula: ({ theta }) => {
      const s = Math.sin(rad(theta))
      const c = Math.cos(rad(theta))
      return `\\sin${theta}^\\circ${eqTex(s)}${nice(s)},\\quad\\cos${theta}^\\circ${eqTex(c)}${nice(c)}`
    },
    insight: ({ theta }) => {
      const t = Number(theta)
      if (t === 90) return '90°では点が真上にあり、cos は0、sin は1。'
      if (t > 90) return '90°をこえると点が左側に来るので、cos は負の数になる。sin は正のまま。'
      return '90°より小さいときは、点は右上にあり、sin も cos も0以上。'
    },
  },
  {
    id: 'tool-power-point',
    unit: 'geomA',
    scene: 'power-point',
    question: '円の中の点を通る弦は、どの向きでも PA×PB が同じ',
    instruction: '点Pを通る弦の向きを変えて、PA と PB の長さとその積を見よう。',
    controls: [range('theta', '弦の向き', 0, 165, 15, 45, degree)],
    formula: ({ theta }) => {
      const { PA, PB } = chordThrough(theta)
      return `PA\\times PB=21\\quad(PA${eqTex(PA)}${nice(PA)},\\ PB${eqTex(PB)}${nice(PB)})`
    },
    insight: ({ theta }) => {
      const { PA, PB } = chordThrough(theta)
      return `PA が約${nice(PA, 1)}、PB が約${nice(PB, 1)}。向きを変えても、かけると21のまま。`
    },
  },
  {
    id: 'tool-mean-compare',
    unit: 'proof',
    scene: 'mean-compare',
    question: '2数の平均は、かけて平方根をとった値より小さくならない',
    instruction: 'a と b を変えて、長方形（a×b）と正方形（平均×平均）の面積を比べよう。',
    controls: [
      range('a', 'a', 1, 9, 1, 2),
      range('b', 'b', 1, 9, 1, 8),
    ],
    formula: ({ a, b }) => {
      const m = arithmeticMean(a, b)
      const g = geometricMean(a, b)
      return `\\frac{${a}+${b}}{2}=${nice(m)}\\ ${m === g ? '=' : '\\ge'}\\ \\sqrt{${a}\\times${b}}${eqTex(g)}${nice(g)}`
    },
    insight: ({ a, b }) => {
      if (Number(a) === Number(b)) return 'a と b が同じとき、長方形が正方形になり、2つの値は等しい。'
      const m = arithmeticMean(a, b)
      return `正方形の面積${nice(m * m)}は、長方形の面積${Number(a) * Number(b)}より大きい。差がつくのは a と b がちがうから。`
    },
  },
  {
    id: 'tool-complex-roots',
    unit: 'complex',
    scene: 'complex-roots',
    question: 'x 軸と交わらない放物線の解は、複素数の平面に上下に並ぶ',
    instruction: 'c を変えて、x²−2x＋c＝0 の2つの解が平面のどこに来るかを見よう。',
    controls: [range('c', 'c の値', -3, 5, 1, 2)],
    formula: ({ c }) => {
      const D = 1 - Number(c)
      if (D > 0) return `x=1\\pm ${sqrtTex(D)}`
      if (D === 0) return 'x=1\\ (\\text{重なった解})'
      return `x=1\\pm ${D === -1 ? '' : sqrtTex(-D)}i`
    },
    insight: ({ c }) => {
      const D = 1 - Number(c)
      if (D > 0) return '解は2つとも横の軸（ふつうの数の線）の上に、1から左右同じきょりで並ぶ。'
      if (D === 0) return '2つの解が1の位置で重なった。'
      return '解は横の軸をはなれ、1の真上と真下に同じきょりで並ぶ。i をふくむ数になる。'
    },
  },
  {
    id: 'tool-wave-shape',
    unit: 'trigfn',
    scene: 'wave-shape',
    question: 'y＝a sin bx の a は波の高さ、b は波の細かさを決める',
    instruction: 'a と b を選んで、0°から360°までの波の形を比べよう。',
    controls: [
      options('a', '高さ a', '1', [
        { value: '0.5', label: '0.5' },
        { value: '1', label: '1' },
        { value: '2', label: '2' },
      ]),
      options('b', '細かさ b', '1', [
        { value: '1', label: '1' },
        { value: '2', label: '2' },
        { value: '3', label: '3' },
      ]),
    ],
    formula: ({ a, b }) => `y=${a === '1' ? '' : a}\\sin ${b === '1' ? '' : b}x\\quad(\\text{1つの波は}\\ ${360 / Number(b)}^\\circ)`,
    insight: ({ a, b }) => `いちばん高い所は${a}、低い所は−${a}。1つの波は360°÷${b}＝${360 / Number(b)}°ごとにくり返す。`,
  },
  {
    id: 'tool-dot-angle',
    unit: 'vector',
    scene: 'dot-angle',
    question: '内積は、2本の矢印がどれだけ同じ向きかを表す',
    instruction: '長さ2の矢印 b の向きを変えて、内積の値と符号を見よう。',
    controls: [range('theta', '2本の間の角', 0, 180, 15, 60, degree)],
    formula: ({ theta }) => {
      const d = dotOf(theta)
      return `\\vec a\\cdot\\vec b=2\\times2\\times\\cos${theta}^\\circ${eqTex(d)}${nice(d)}`
    },
    insight: ({ theta }) => {
      const t = Number(theta)
      if (t === 90) return '直角のとき、内積は0。'
      return t < 90
        ? '同じ向きに近いと内積は正。0°で最大の4になる。'
        : '反対向きに近いと内積は負。180°で最小の−4になる。'
    },
  },
  {
    id: 'tool-exp-slope',
    unit: 'diff3',
    scene: 'exp-slope',
    question: 'y＝eˣ のグラフは、どこでも傾きが高さと同じ',
    instruction: '点を動かして、接線の傾きと点の高さを比べよう。',
    controls: [range('x', '点の x 座標', -2, 1.5, 0.5, 0)],
    formula: ({ x }) => {
      const v = Math.exp(Number(x))
      return `(e^x)'=e^x,\\quad e^{${nice(x)}}${eqTex(v)}${nice(v)}`
    },
    insight: ({ x }) => {
      const v = Math.exp(Number(x))
      const about = eqTex(v) === '=' ? '' : '約'
      return `高さが${about}${nice(v)}の点では、接線の傾きも${about}${nice(v)}。高くなるほど急に上がる。`
    },
  },
])

const TOOLS_BY_UNIT = MATH_UNIT_TOOLS.reduce((map, tool) => {
  map.set(tool.unit, [...(map.get(tool.unit) ?? []), tool])
  return map
}, new Map())

/** 単元に足した道具（なければ空の並び）。 */
export const extraToolsForUnit = (unitId) => TOOLS_BY_UNIT.get(unitId) ?? []

/**
 * 単元の道具箱に並べる道具すべて。単元の図 → 足した道具 → つながる歴史の話の図 の順。
 * 1つの道具＝{ key, source: 'intro'|'extra'|'history', title, instruction, controls, formula, insight, intro?, tool?, chapter? }。
 * intro は math-intros.js の単元の図、chapters は chaptersForUnit(unitId) の結果（循環を避けて呼び出し側から渡す）。
 */
export function toolboxForUnit(unitId, intro, chapters) {
  const tools = []
  if (intro) {
    tools.push({
      key: `intro:${unitId}`, source: 'intro', title: intro.question, instruction: intro.instruction,
      controls: intro.controls, formula: intro.formula, insight: intro.insight, intro,
    })
  }
  for (const tool of extraToolsForUnit(unitId)) {
    tools.push({
      key: tool.id, source: 'extra', title: tool.question, instruction: tool.instruction,
      controls: tool.controls, formula: tool.formula, insight: tool.insight, tool,
    })
  }
  for (const chapter of chapters) {
    tools.push({
      key: `history:${chapter.id}`, source: 'history', title: chapter.headline.split('——')[0],
      instruction: chapter.visual.instruction, controls: chapter.visual.controls,
      formula: chapter.visual.formula, insight: chapter.visual.insight, chapter,
    })
  }
  return tools
}
