import {
  COMMUTE_BASE, CYCLIC_POINTS, DICE_MAX, POWER_P, POWER_RADIUS, SAMPLE_TRUE_RATE,
  arithmeticMean, chordThrough, commuteSummary, complexRoots, cyclicAngles, diceCounts, discriminantOf,
  dotOf, eqCheckLeft, geometricMean, lineMeet, onCircle, quadRoots, rateOfSquare, sampleRates,
} from '../data/math-unit-tools.js'
import { nice } from '../data/math-history/controls.js'
import { GRID, INK, MUTED, ROSE, Stage, SvgText, WARM, apart, num } from './math-history/stage.jsx'

// 数学の単元ページの道具箱に足した道具の図（データは src/data/math-unit-tools.js）。
// どの図も 360×220 の舞台。テストが読む値は <g data-tool-…> に置く。

const rad = (degrees) => (Number(degrees) * Math.PI) / 180
// 丸めた値がもとの値と同じなら ＝、違えば ≈。
const about = (value, digits = 2) => (Math.abs(Number(nice(value, digits)) - Number(value)) < 1e-9 ? '＝' : '≈')
const path = (count, from, to, fn, X, Y) => Array.from({ length: count + 1 }, (_, index) => {
  const t = from + ((to - from) * index) / count
  return `${index ? 'L' : 'M'}${X(t).toFixed(2)} ${Y(fn(t)).toFixed(2)}`
}).join(' ')

/** 座標軸と目もり（グラフの道具に共通）。 */
function Axes({ X, Y, xs, ys, xMin, xMax, yMin, yMax, xLabel = 'x', yLabel = 'y' }) {
  return (
    <g>
      {xs.map((value) => <line key={`gx${value}`} x1={X(value)} y1={Y(yMin)} x2={X(value)} y2={Y(yMax)} stroke={GRID} strokeWidth="0.8" />)}
      {ys.map((value) => <line key={`gy${value}`} x1={X(xMin)} y1={Y(value)} x2={X(xMax)} y2={Y(value)} stroke={GRID} strokeWidth="0.8" />)}
      <line x1={X(xMin)} y1={Y(0)} x2={X(xMax)} y2={Y(0)} stroke={INK} strokeWidth="1.3" />
      <line x1={X(0)} y1={Y(yMin)} x2={X(0)} y2={Y(yMax)} stroke={INK} strokeWidth="1.3" />
      {xs.filter((value) => value !== 0).map((value) => <SvgText key={`lx${value}`} x={X(value)} y={Y(0) + 10} size={8} fill={MUTED}>{value}</SvgText>)}
      {ys.filter((value) => value !== 0).map((value) => <SvgText key={`ly${value}`} x={X(0) - 8} y={Y(value)} size={8} fill={MUTED}>{value}</SvgText>)}
      <SvgText x={X(xMax) - 4} y={Y(0) - 8} size={10} fill={MUTED}>{xLabel}</SvgText>
      <SvgText x={X(0) + 10} y={Y(yMax) + 6} size={10} fill={MUTED}>{yLabel}</SvgText>
    </g>
  )
}

// ── 一次方程式：左の 2x＋3 と右の 9 を棒で比べる ─────────────────────────
function EqCheckScene({ values, color, markerId, label }) {
  const x = num(values.x)
  const left = eqCheckLeft(x)
  const unit = 20
  const other = apart(color, WARM, ROSE)
  const match = left === 9
  return (
    <Stage label={label} markerId={markerId} color={color}>
      <g data-tool-eq-left={left} data-tool-eq-match={match ? 'yes' : 'no'}>
        <SvgText x="20" y="58" anchor="start" size={12} weight={800}>{`左 2x＋3 ＝ 2×${x}＋3 ＝ ${left}`}</SvgText>
        {[0, 1].map((k) => x > 0 && (
          <g key={`x${k}`}>
            <rect x={20 + k * x * unit} y="72" width={x * unit - 2} height="30" rx="4" fill={`${color}40`} stroke={color} strokeWidth="1.4" />
            <SvgText x={20 + k * x * unit + (x * unit) / 2 - 1} y="87" size={10} fill={color}>x</SvgText>
          </g>
        ))}
        <rect x={20 + 2 * x * unit} y="72" width={3 * unit - 2} height="30" rx="4" fill={`${MUTED}30`} stroke={MUTED} strokeWidth="1.4" />
        <SvgText x={20 + 2 * x * unit + 1.5 * unit} y="87" size={10} fill={INK}>3</SvgText>
        <SvgText x="20" y="134" anchor="start" size={12} weight={800}>右 9</SvgText>
        <rect x="20" y="148" width={9 * unit - 2} height="30" rx="4" fill={`${other}40`} stroke={other} strokeWidth="1.4" />
        <SvgText x={20 + 4.5 * unit} y="163" size={10} fill={INK}>9</SvgText>
        <line x1={20 + left * unit} y1="64" x2={20 + left * unit} y2="110" stroke={INK} strokeWidth="1.2" strokeDasharray="3 3" />
        <line x1={20 + 9 * unit} y1="140" x2={20 + 9 * unit} y2="186" stroke={INK} strokeWidth="1.2" strokeDasharray="3 3" />
        <SvgText x="352" y="28" anchor="end" size={13} weight={800} fill={match ? color : MUTED}>{match ? 'つり合った！' : (left < 9 ? '左が短い' : '左が長い')}</SvgText>
      </g>
    </Stage>
  )
}

// ── 連立方程式：y＝x＋1 と y＝mx＋k ─────────────────────────────────
function LinesCountScene({ values, color, markerId, label }) {
  const m = num(values.m)
  const k = num(values.k)
  const meet = lineMeet(m, k)
  const other = apart(color, WARM, ROSE)
  const X = (value) => 180 + value * 24
  const Y = (value) => 120 - value * 15
  const clip = `${markerId}-clip`
  return (
    <Stage label={label} markerId={markerId} color={color}>
      <defs><clipPath id={clip}><rect x={X(-6)} y={Y(6)} width={X(6) - X(-6)} height={Y(-6) - Y(6)} /></clipPath></defs>
      <Axes X={X} Y={Y} xs={[-6, -4, -2, 0, 2, 4, 6]} ys={[-4, -2, 0, 2, 4, 6]} xMin={-6} xMax={6} yMin={-6} yMax={6} />
      <g clipPath={`url(#${clip})`}>
        <line x1={X(-6)} y1={Y(-5)} x2={X(6)} y2={Y(7)} stroke={color} strokeWidth={meet.kind === 'many' ? 6 : 2.4} strokeOpacity={meet.kind === 'many' ? 0.35 : 1} />
        <line x1={X(-6)} y1={Y(-6 * m + k)} x2={X(6)} y2={Y(6 * m + k)} stroke={other} strokeWidth="2.4" strokeDasharray={meet.kind === 'many' ? '6 4' : undefined} />
      </g>
      <g data-tool-lines-kind={meet.kind} data-tool-lines-x={meet.kind === 'one' ? nice(meet.x) : ''} data-tool-lines-y={meet.kind === 'one' ? nice(meet.y) : ''}>
        {meet.kind === 'one' && Math.abs(meet.x) <= 6 && Math.abs(meet.y) <= 6 && (
          <circle cx={X(meet.x)} cy={Y(meet.y)} r="5.5" fill="#fff" stroke={INK} strokeWidth="2" />
        )}
      </g>
      <SvgText x="8" y="18" anchor="start" size={11} weight={800} fill={color}>y＝x＋1</SvgText>
      <SvgText x="8" y="34" anchor="start" size={11} weight={800} fill={other}>2本目</SvgText>
      <SvgText x="352" y="18" anchor="end" size={12} weight={800}>
        {meet.kind === 'one' ? (Math.abs(meet.x) <= 6 && Math.abs(meet.y) <= 6 ? '1点で交わる' : '図の外で交わる') : meet.kind === 'none' ? '平行（交わらない）' : 'ぴったり重なる'}
      </SvgText>
    </Stage>
  )
}

// ── 確率：さいころの目の出た割合 ─────────────────────────────────────
function DiceManyScene({ values, color, markerId, label }) {
  const n = num(values.n)
  const counts = diceCounts(n)
  const other = apart(color, WARM, ROSE)
  const top = 0.4
  const Y = (rate) => 186 - (rate / top) * 150
  return (
    <Stage label={label} markerId={markerId} color={color}>
      <g data-tool-dice-counts={counts.join(',')}>
        {counts.map((count, index) => {
          const rate = count / n
          const x = 46 + index * 50
          return (
            <g key={index}>
              <rect x={x} y={Y(rate)} width="34" height={186 - Y(rate)} rx="3" fill={`${color}55`} stroke={color} strokeWidth="1.3" />
              <SvgText x={x + 17} y={Y(rate) - 8} size={9} weight={800}>{nice(rate)}</SvgText>
              <SvgText x={x + 17} y="198" size={11} weight={800}>{`${index + 1}の目`}</SvgText>
              <SvgText x={x + 17} y="211" size={8} fill={MUTED}>{`${count}回`}</SvgText>
            </g>
          )
        })}
      </g>
      <line x1="38" y1={Y(1 / 6)} x2="350" y2={Y(1 / 6)} stroke={other} strokeWidth="2" strokeDasharray="6 4" />
      <SvgText x="4" y={Y(1 / 6) - 8} anchor="start" size={9} weight={800} fill={other}>6分の1</SvgText>
      <line x1="38" y1="186" x2="350" y2="186" stroke={INK} strokeWidth="1.2" />
      <SvgText x="8" y="18" anchor="start" size={11} weight={800}>{`${n}回投げた（最大${DICE_MAX}回）`}</SvgText>
    </Stage>
  )
}

// ── 箱ひげ図：外れた値と平均・中央値 ─────────────────────────────────
function OutlierBoxScene({ values, color, markerId, label }) {
  const x = num(values.x)
  const s = commuteSummary(x)
  const other = apart(color, WARM, ROSE)
  const X = (value) => 24 + (value / 100) * 316
  return (
    <Stage label={label} markerId={markerId} color={color}>
      {[0, 20, 40, 60, 80, 100].map((value) => (
        <g key={value}>
          <line x1={X(value)} y1="40" x2={X(value)} y2="196" stroke={GRID} strokeWidth="0.8" />
          <SvgText x={X(value)} y="206" size={9} fill={MUTED}>{value}</SvgText>
        </g>
      ))}
      <SvgText x="340" y="20" anchor="end" size={9} fill={MUTED}>通学時間（分）</SvgText>
      {COMMUTE_BASE.map((value, index) => <circle key={index} cx={X(value)} cy={62 - (index % 2) * 8} r="4" fill={`${INK}80`} />)}
      <circle cx={X(x)} cy="58" r="5" fill={other} />
      <g data-tool-box={`${s.min},${s.q1},${s.median},${s.q3},${s.max}`} data-tool-box-mean={nice(s.mean, 2)}>
        <line x1={X(s.min)} y1="120" x2={X(s.q1)} y2="120" stroke={INK} strokeWidth="1.6" />
        <line x1={X(s.q3)} y1="120" x2={X(s.max)} y2="120" stroke={INK} strokeWidth="1.6" />
        <rect x={X(s.q1)} y="100" width={X(s.q3) - X(s.q1)} height="40" fill={`${color}33`} stroke={color} strokeWidth="2" />
        <line x1={X(s.median)} y1="100" x2={X(s.median)} y2="140" stroke={color} strokeWidth="3" />
        <line x1={X(s.min)} y1="110" x2={X(s.min)} y2="130" stroke={INK} strokeWidth="1.6" />
        <line x1={X(s.max)} y1="110" x2={X(s.max)} y2="130" stroke={INK} strokeWidth="1.6" />
        <path d={`M${X(s.mean)} 150 l-6 10 h12 z`} fill={other} />
      </g>
      <SvgText x={X(s.median)} y="92" size={9} weight={800} fill={color}>{`中央値 ${s.median}`}</SvgText>
      <SvgText x={Math.min(X(s.mean), 300)} y="172" size={9} weight={800} fill={other}>{`平均 ${nice(s.mean, 1)}`}</SvgText>
    </Stage>
  )
}

// ── 二次方程式：判別式と x 軸との交わり ──────────────────────────────
function DiscriminantScene({ values, color, markerId, label }) {
  const c = num(values.c)
  const roots = quadRoots(c)
  const X = (value) => 210 + value * 40
  const Y = (value) => 150 - value * 22
  const clip = `${markerId}-clip`
  return (
    <Stage label={label} markerId={markerId} color={color}>
      <defs><clipPath id={clip}><rect x={X(-4.5)} y={Y(6)} width={X(1.5) - X(-4.5)} height={Y(-3.2) - Y(6)} /></clipPath></defs>
      <Axes X={X} Y={Y} xs={[-4, -3, -2, -1, 0, 1]} ys={[-2, 0, 2, 4]} xMin={-4.5} xMax={1.5} yMin={-3.2} yMax={6} />
      <path d={path(80, -4.5, 1.5, (t) => t * t + 2 * t + c, X, Y)} fill="none" stroke={color} strokeWidth="2.4" clipPath={`url(#${clip})`} />
      <g data-tool-roots={roots.map((value) => nice(value)).join(',')} data-tool-discriminant={discriminantOf(c)}>
        {roots.map((value) => <circle key={value} cx={X(value)} cy={Y(0)} r="5.5" fill="#fff" stroke={INK} strokeWidth="2" />)}
      </g>
      <SvgText x="354" y="18" anchor="end" size={11} weight={800} fill={color}>{`y＝x²＋2x${c < 0 ? `−${-c}` : c === 0 ? '' : `＋${c}`}`}</SvgText>
      <SvgText x="354" y="40" anchor="end" size={11} weight={800}>{`x 軸と ${roots.length}点`}</SvgText>
    </Stage>
  )
}

// ── y＝x² の変化の割合：2点を結ぶ直線 ───────────────────────────────
function RateSquareScene({ values, color, markerId, label }) {
  const p = num(values.p)
  const q = p + num(values.h)
  const rate = rateOfSquare(p, q)
  const other = apart(color, WARM, ROSE)
  const X = (value) => 180 + value * 34
  const Y = (value) => 200 - value * 15
  const clip = `${markerId}-clip`
  const line = (t) => p * p + rate * (t - p)
  return (
    <Stage label={label} markerId={markerId} color={color}>
      <defs><clipPath id={clip}><rect x={X(-4.5)} y={Y(10.5)} width={X(4.5) - X(-4.5)} height={Y(-0.5) - Y(10.5)} /></clipPath></defs>
      <Axes X={X} Y={Y} xs={[-4, -2, 0, 2, 4]} ys={[0, 4, 8]} xMin={-4.5} xMax={4.5} yMin={-0.5} yMax={10.5} />
      <g clipPath={`url(#${clip})`}>
        <path d={path(80, -4.5, 4.5, (t) => t * t, X, Y)} fill="none" stroke={color} strokeWidth="2.4" />
        <line x1={X(-4.5)} y1={Y(line(-4.5))} x2={X(4.5)} y2={Y(line(4.5))} stroke={other} strokeWidth="1.8" />
      </g>
      <g data-tool-rate={nice(rate)}>
        <circle cx={X(p)} cy={Y(p * p)} r="5" fill={other} />
        <circle cx={X(q)} cy={Y(q * q)} r="5" fill={other} />
      </g>
      <SvgText x="8" y="18" anchor="start" size={11} weight={800} fill={color}>y＝x²</SvgText>
      <SvgText x="352" y="18" anchor="end" size={12} weight={800} fill={other}>{`変化の割合 ${nice(rate)}`}</SvgText>
    </Stage>
  )
}

// ── 円に内接する四角形 ───────────────────────────────────────────
function CyclicQuadScene({ values, color, markerId, label }) {
  const t = num(values.t)
  const { A, C } = cyclicAngles(t)
  const other = apart(color, WARM, ROSE)
  const R = 82
  const P = (degrees) => {
    const [x, y] = onCircle(degrees)
    return [130 + R * x, 112 - R * y]
  }
  const points = { A: P(CYCLIC_POINTS.A), B: P(CYCLIC_POINTS.B), C: P(CYCLIC_POINTS.C), D: P(t) }
  const order = ['A', 'B', 'C', 'D']
  const nudge = (name) => {
    const [x, y] = points[name]
    return [130 + (x - 130) * 1.17, 112 + (y - 112) * 1.17]
  }
  return (
    <Stage label={label} markerId={markerId} color={color}>
      <circle cx="130" cy="112" r={R} fill="none" stroke={MUTED} strokeWidth="1.4" />
      <polygon points={order.map((name) => points[name].join(',')).join(' ')} fill={`${color}18`} stroke={INK} strokeWidth="1.8" />
      <g data-tool-cyclic={`${A},${C}`}>
        <circle cx={points.A[0]} cy={points.A[1]} r="13" fill={`${color}40`} />
        <circle cx={points.C[0]} cy={points.C[1]} r="13" fill={`${other}40`} />
      </g>
      {order.map((name) => {
        const [x, y] = nudge(name)
        return <SvgText key={name} x={x} y={y} size={12} weight={800} fill={name === 'D' ? other : INK}>{name}</SvgText>
      })}
      <circle cx={points.D[0]} cy={points.D[1]} r="5" fill={other} />
      <SvgText x="352" y="70" anchor="end" size={13} weight={800} fill={color}>{`∠A ＝ ${A}°`}</SvgText>
      <SvgText x="352" y="92" anchor="end" size={13} weight={800} fill={other}>{`∠C ＝ ${C}°`}</SvgText>
      <SvgText x="352" y="118" anchor="end" size={12} weight={800}>{`和 ＝ ${A + C}°`}</SvgText>
    </Stage>
  )
}

// ── 三平方の定理：方眼の上の2点 ────────────────────────────────────
function GridDistanceScene({ values, color, markerId, label }) {
  const dx = num(values.dx)
  const dy = num(values.dy)
  const other = apart(color, WARM, ROSE)
  const u = 30
  const A = [40, 196]
  const B = [A[0] + dx * u, A[1] - dy * u]
  const d = Math.hypot(dx, dy)
  return (
    <Stage label={label} markerId={markerId} color={color}>
      {Array.from({ length: 8 }, (_, k) => <line key={`v${k}`} x1={A[0] + k * u} y1="16" x2={A[0] + k * u} y2={A[1]} stroke={GRID} strokeWidth="0.8" />)}
      {Array.from({ length: 7 }, (_, k) => <line key={`h${k}`} x1={A[0]} y1={A[1] - k * u} x2={A[0] + 7 * u} y2={A[1] - k * u} stroke={GRID} strokeWidth="0.8" />)}
      <polygon points={`${A.join(',')} ${B[0]},${A[1]} ${B.join(',')}`} fill={`${color}18`} />
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={A[1]} stroke={INK} strokeWidth="2" />
      <line x1={B[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={INK} strokeWidth="2" />
      <rect x={B[0] - 10} y={A[1] - 10} width="10" height="10" fill="none" stroke={INK} strokeWidth="1.2" />
      <g data-tool-distance={nice(d)}>
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={color} strokeWidth="3" />
      </g>
      <circle cx={A[0]} cy={A[1]} r="5" fill={INK} />
      <circle cx={B[0]} cy={B[1]} r="5" fill={other} />
      <SvgText x={A[0] - 10} y={A[1] + 2} size={12} weight={800}>A</SvgText>
      <SvgText x={B[0]} y={B[1] - 12} size={12} weight={800} fill={other}>B</SvgText>
      <SvgText x={(A[0] + B[0]) / 2} y={A[1] + 13} size={10} weight={800}>{`横 ${dx}`}</SvgText>
      <SvgText x={B[0] + 8} y={(A[1] + B[1]) / 2} anchor="start" size={10} weight={800}>{`縦 ${dy}`}</SvgText>
      <SvgText x="352" y="22" anchor="end" size={13} weight={800} fill={color}>{`AB ${about(d)} ${nice(d)}`}</SvgText>
    </Stage>
  )
}

// ── 標本調査：20回の見積もりの散らばり ──────────────────────────────
function SampleSpreadScene({ values, color, markerId, label }) {
  const n = num(values.n)
  const rates = sampleRates(n)
  const other = apart(color, WARM, ROSE)
  const X = (rate) => 30 + rate * 300
  const stacks = new Map()
  return (
    <Stage label={label} markerId={markerId} color={color}>
      <line x1={X(0)} y1="170" x2={X(1)} y2="170" stroke={INK} strokeWidth="1.3" />
      {[0, 0.2, 0.4, 0.6, 0.8, 1].map((value) => (
        <g key={value}>
          <line x1={X(value)} y1="166" x2={X(value)} y2="174" stroke={INK} strokeWidth="1.2" />
          <SvgText x={X(value)} y="186" size={9} fill={MUTED}>{value}</SvgText>
        </g>
      ))}
      <line x1={X(SAMPLE_TRUE_RATE)} y1="36" x2={X(SAMPLE_TRUE_RATE)} y2="170" stroke={other} strokeWidth="2" strokeDasharray="6 4" />
      <SvgText x={X(SAMPLE_TRUE_RATE)} y="28" size={9} weight={800} fill={other}>本当の割合 0.4</SvgText>
      <g data-tool-sample-rates={rates.map((rate) => nice(rate, 3)).join(',')}>
        {rates.map((rate, index) => {
          const key = nice(rate, 2)
          const level = stacks.get(key) ?? 0
          stacks.set(key, level + 1)
          return <circle key={index} cx={X(rate)} cy={160 - level * 11} r="5" fill={`${color}aa`} stroke={color} strokeWidth="1" />
        })}
      </g>
      <rect x={X(Math.min(...rates))} y="196" width={Math.max(2, X(Math.max(...rates)) - X(Math.min(...rates)))} height="8" rx="4" fill={`${color}66`} />
      <SvgText x="8" y="14" anchor="start" size={10} weight={800}>{`${n}個ずつ取り出して20回見積もる`}</SvgText>
      <SvgText x="352" y="212" anchor="end" size={9} fill={MUTED}>見積もりの広がり</SvgText>
    </Stage>
  )
}

// ── 三角比：半円の上の点 ─────────────────────────────────────────
function ObtuseTrigScene({ values, color, markerId, label }) {
  const theta = num(values.theta)
  const other = apart(color, WARM, ROSE)
  const R = 120
  const O = [180, 186]
  const c = Math.cos(rad(theta))
  const s = Math.sin(rad(theta))
  const P = [O[0] + R * c, O[1] - R * s]
  return (
    <Stage label={label} markerId={markerId} color={color}>
      <line x1={O[0] - R - 20} y1={O[1]} x2={O[0] + R + 20} y2={O[1]} stroke={INK} strokeWidth="1.3" />
      <line x1={O[0]} y1={O[1] + 10} x2={O[0]} y2={O[1] - R - 16} stroke={INK} strokeWidth="1.3" />
      <path d={`M${O[0] + R} ${O[1]} A ${R} ${R} 0 0 0 ${O[0] - R} ${O[1]}`} fill="none" stroke={MUTED} strokeWidth="1.4" />
      <path d={`M${O[0] + 26} ${O[1]} A 26 26 0 0 0 ${O[0] + 26 * c} ${O[1] - 26 * s}`} fill="none" stroke={INK} strokeWidth="1.4" />
      <line x1={O[0]} y1={O[1]} x2={P[0]} y2={P[1]} stroke={INK} strokeWidth="2" />
      <g data-tool-trig={`${nice(s)},${nice(c)}`}>
        <line x1={P[0]} y1={P[1]} x2={P[0]} y2={O[1]} stroke={color} strokeWidth="3" />
        <line x1={O[0]} y1={O[1] + 4} x2={P[0]} y2={O[1] + 4} stroke={other} strokeWidth="4" />
      </g>
      <circle cx={P[0]} cy={P[1]} r="5" fill={color} />
      <SvgText x={O[0] - R} y={O[1] + 12} size={9} fill={MUTED}>−1</SvgText>
      <SvgText x={O[0] + R} y={O[1] + 12} size={9} fill={MUTED}>1</SvgText>
      <SvgText x="8" y="18" anchor="start" size={12} weight={800} fill={color}>{`sin ${theta}° ${about(s)} ${nice(s)}（高さ）`}</SvgText>
      <SvgText x="8" y="36" anchor="start" size={12} weight={800} fill={other}>{`cos ${theta}° ${about(c)} ${nice(c)}（横）`}</SvgText>
    </Stage>
  )
}

// ── 方べきの定理：点 P を通る弦 ──────────────────────────────────
function PowerPointScene({ values, color, markerId, label }) {
  const theta = num(values.theta)
  const other = apart(color, WARM, ROSE)
  const k = 18
  const O = [140, 112]
  const { PA, PB, sA, sB } = chordThrough(theta)
  const dir = [Math.cos(rad(theta)), Math.sin(rad(theta))]
  const at = (s) => [O[0] + (POWER_P + s * dir[0]) * k, O[1] - s * dir[1] * k]
  const P = at(0)
  const A = at(sA)
  const B = at(sB)
  return (
    <Stage label={label} markerId={markerId} color={color}>
      <circle cx={O[0]} cy={O[1]} r={POWER_RADIUS * k} fill={`${color}0d`} stroke={MUTED} strokeWidth="1.4" />
      <circle cx={O[0]} cy={O[1]} r="3" fill={MUTED} />
      <g data-tool-power={nice(PA * PB, 6)}>
        <line x1={P[0]} y1={P[1]} x2={A[0]} y2={A[1]} stroke={color} strokeWidth="3" />
        <line x1={P[0]} y1={P[1]} x2={B[0]} y2={B[1]} stroke={other} strokeWidth="3" />
      </g>
      <circle cx={P[0]} cy={P[1]} r="5" fill={INK} />
      <SvgText x={P[0] + 2} y={P[1] + 14} size={11} weight={800}>P</SvgText>
      <SvgText x={A[0] + dir[0] * 12} y={A[1] - dir[1] * 12} size={11} weight={800} fill={color}>A</SvgText>
      <SvgText x={B[0] - dir[0] * 12} y={B[1] + dir[1] * 12} size={11} weight={800} fill={other}>B</SvgText>
      <SvgText x="352" y="60" anchor="end" size={12} weight={800} fill={color}>{`PA ${about(PA)} ${nice(PA)}`}</SvgText>
      <SvgText x="352" y="80" anchor="end" size={12} weight={800} fill={other}>{`PB ${about(PB)} ${nice(PB)}`}</SvgText>
      <SvgText x="352" y="104" anchor="end" size={13} weight={800}>PA×PB ＝ 21</SvgText>
    </Stage>
  )
}

// ── 式と証明：長方形 a×b と、平均を1辺とする正方形 ───────────────────
function MeanCompareScene({ values, color, markerId, label }) {
  const a = num(values.a)
  const b = num(values.b)
  const m = arithmeticMean(a, b)
  const g = geometricMean(a, b)
  const other = apart(color, WARM, ROSE)
  const u = 17
  const base = [24, 200]
  return (
    <Stage label={label} markerId={markerId} color={color}>
      <g data-tool-means={`${nice(m)},${nice(g)}`}>
        <rect x={base[0]} y={base[1] - m * u} width={m * u} height={m * u} fill={`${other}22`} stroke={other} strokeWidth="2" strokeDasharray="6 4" />
        <rect x={base[0]} y={base[1] - b * u} width={a * u} height={b * u} fill={`${color}40`} stroke={color} strokeWidth="2" />
      </g>
      <SvgText x={base[0] + (a * u) / 2} y={base[1] + 10} size={10} weight={800} fill={color}>{`a＝${a}`}</SvgText>
      <SvgText x="352" y="30" anchor="end" size={12} weight={800} fill={color}>{`長方形 a×b ＝ ${a * b}`}</SvgText>
      <SvgText x="352" y="50" anchor="end" size={12} weight={800} fill={other}>{`正方形 ${nice(m)}×${nice(m)} ＝ ${nice(m * m)}`}</SvgText>
      <SvgText x="352" y="80" anchor="end" size={11} weight={800}>{`平均 ${nice(m)}`}</SvgText>
      <SvgText x="352" y="98" anchor="end" size={11} weight={800}>{`√(ab) ${about(g)} ${nice(g)}`}</SvgText>
    </Stage>
  )
}

// ── 複素数：解を平面に置く ───────────────────────────────────────
function ComplexRootsScene({ values, color, markerId, label }) {
  const c = num(values.c)
  const roots = complexRoots(c)
  const X = (value) => 150 + value * 40
  const Y = (value) => 112 - value * 40
  return (
    <Stage label={label} markerId={markerId} color={color}>
      <Axes X={X} Y={Y} xs={[-2, -1, 0, 1, 2, 3, 4]} ys={[-2, -1, 0, 1, 2]} xMin={-2.6} xMax={4.6} yMin={-2.4} yMax={2.4} xLabel="実" yLabel="i" />
      <g data-tool-complex={roots.map(([re, im]) => `${nice(re)}${im < 0 ? '' : '+'}${nice(im)}i`).join(',')}>
        {roots.map(([re, im], index) => <circle key={index} cx={X(re)} cy={Y(im)} r="6" fill={color} stroke="#fff" strokeWidth="1.5" />)}
      </g>
      <line x1={X(1)} y1={Y(2.4)} x2={X(1)} y2={Y(-2.4)} stroke={MUTED} strokeWidth="1" strokeDasharray="4 4" />
      <SvgText x="352" y="20" anchor="end" size={11} weight={800}>{`x²−2x${c < 0 ? `−${-c}` : c === 0 ? '' : `＋${c}`}＝0`}</SvgText>
    </Stage>
  )
}

// ── 三角関数：y＝a sin bx ──────────────────────────────────────
function WaveShapeScene({ values, color, markerId, label }) {
  const a = num(values.a)
  const b = num(values.b)
  const other = apart(color, WARM, ROSE)
  const X = (degrees) => 30 + (degrees / 360) * 316
  const Y = (value) => 112 - value * 40
  return (
    <Stage label={label} markerId={markerId} color={color}>
      {[-2, -1, 1, 2].map((value) => (
        <g key={value}>
          <line x1={X(0)} y1={Y(value)} x2={X(360)} y2={Y(value)} stroke={GRID} strokeWidth="0.8" />
          <SvgText x="18" y={Y(value)} size={8} fill={MUTED}>{value}</SvgText>
        </g>
      ))}
      {[90, 180, 270, 360].map((value) => <SvgText key={value} x={X(value)} y={Y(0) + 11} size={8} fill={MUTED}>{`${value}°`}</SvgText>)}
      <line x1={X(0)} y1={Y(0)} x2={X(360)} y2={Y(0)} stroke={INK} strokeWidth="1.3" />
      <line x1={X(0)} y1={Y(2.4)} x2={X(0)} y2={Y(-2.4)} stroke={INK} strokeWidth="1.3" />
      <path d={path(120, 0, 360, (t) => Math.sin(rad(t)), X, Y)} fill="none" stroke={MUTED} strokeWidth="1.2" strokeDasharray="4 4" />
      <g data-tool-wave={`${a},${360 / b}`}>
        <path d={path(240, 0, 360, (t) => a * Math.sin(rad(b * t)), X, Y)} fill="none" stroke={color} strokeWidth="2.6" />
      </g>
      <line x1={X(0)} y1={Y(-2.3)} x2={X(360 / b)} y2={Y(-2.3)} stroke={other} strokeWidth="3" />
      <SvgText x={X(360 / b / 2)} y={Y(-2.3) - 8} size={9} weight={800} fill={other}>{`1つの波 ${360 / b}°`}</SvgText>
      <SvgText x="352" y="16" anchor="end" size={9} fill={MUTED}>点線は y＝sin x</SvgText>
    </Stage>
  )
}

// ── ベクトル：内積と角 ──────────────────────────────────────────
function DotAngleScene({ values, color, markerId, label }) {
  const theta = num(values.theta)
  const other = apart(color, WARM, ROSE)
  const u = 60
  const O = [150, 160]
  const B = [O[0] + 2 * u * Math.cos(rad(theta)), O[1] - 2 * u * Math.sin(rad(theta))]
  const d = dotOf(theta)
  const shadow = O[0] + 2 * u * Math.cos(rad(theta))
  return (
    <Stage label={label} markerId={markerId} color={color}>
      <line x1={O[0]} y1={O[1]} x2={O[0] + 2 * u} y2={O[1]} stroke={color} strokeWidth="3" markerEnd={`url(#${markerId})`} />
      <line x1={O[0]} y1={O[1]} x2={B[0]} y2={B[1]} stroke={other} strokeWidth="3" markerEnd={`url(#${markerId}-warm)`} />
      <line x1={B[0]} y1={B[1]} x2={shadow} y2={O[1]} stroke={MUTED} strokeWidth="1" strokeDasharray="4 4" />
      <g data-tool-dot={nice(d)}>
        <line x1={O[0]} y1={O[1] + 12} x2={shadow} y2={O[1] + 12} stroke={d >= 0 ? color : ROSE} strokeWidth="5" strokeOpacity="0.6" />
      </g>
      <SvgText x={O[0] + 2 * u} y={O[1] + 26} size={11} weight={800} fill={color}>a</SvgText>
      <SvgText x={B[0]} y={B[1] - 12} size={11} weight={800} fill={other}>b</SvgText>
      <SvgText x="8" y="20" anchor="start" size={12} weight={800}>{`角 ${theta}°`}</SvgText>
      <SvgText x="352" y="20" anchor="end" size={13} weight={800} fill={d > 1e-9 ? color : d < -1e-9 ? ROSE : INK}>{`内積 ${Math.abs(d) < 1e-9 ? '0' : nice(d)}`}</SvgText>
      <SvgText x="352" y="40" anchor="end" size={9} fill={MUTED}>下の太線＝bの影の長さ×2</SvgText>
    </Stage>
  )
}

// ── 微分法（III）：y＝eˣ の接線 ──────────────────────────────────
function ExpSlopeScene({ values, color, markerId, label }) {
  const x = num(values.x)
  const v = Math.exp(x)
  const other = apart(color, WARM, ROSE)
  const X = (value) => 200 + value * 60
  const Y = (value) => 196 - value * 36
  const clip = `${markerId}-clip`
  const tangent = (t) => v + v * (t - x)
  return (
    <Stage label={label} markerId={markerId} color={color}>
      <defs><clipPath id={clip}><rect x={X(-3)} y={Y(5)} width={X(2.5) - X(-3)} height={Y(-0.4) - Y(5)} /></clipPath></defs>
      <Axes X={X} Y={Y} xs={[-3, -2, -1, 0, 1, 2]} ys={[0, 1, 2, 3, 4]} xMin={-3} xMax={2.5} yMin={-0.4} yMax={5} />
      <g clipPath={`url(#${clip})`}>
        <path d={path(80, -3, 2.5, Math.exp, X, Y)} fill="none" stroke={color} strokeWidth="2.4" />
        <line x1={X(-3)} y1={Y(tangent(-3))} x2={X(2.5)} y2={Y(tangent(2.5))} stroke={other} strokeWidth="1.8" />
      </g>
      <line x1={X(x)} y1={Y(0)} x2={X(x)} y2={Y(v)} stroke={color} strokeWidth="1.4" strokeDasharray="4 3" />
      <g data-tool-exp={nice(v, 3)}>
        <circle cx={X(x)} cy={Y(v)} r="5" fill={color} />
      </g>
      <SvgText x="8" y="18" anchor="start" size={11} weight={800} fill={color}>{`高さ ${nice(v)}`}</SvgText>
      <SvgText x="8" y="36" anchor="start" size={11} weight={800} fill={other}>{`接線の傾き ${nice(v)}`}</SvgText>
    </Stage>
  )
}

export const MATH_UNIT_TOOL_SCENES = Object.freeze({
  'eq-check': EqCheckScene,
  'lines-count': LinesCountScene,
  'dice-many': DiceManyScene,
  'outlier-box': OutlierBoxScene,
  discriminant: DiscriminantScene,
  'rate-square': RateSquareScene,
  'cyclic-quad': CyclicQuadScene,
  'grid-distance': GridDistanceScene,
  'sample-spread': SampleSpreadScene,
  'obtuse-trig': ObtuseTrigScene,
  'power-point': PowerPointScene,
  'mean-compare': MeanCompareScene,
  'complex-roots': ComplexRootsScene,
  'wave-shape': WaveShapeScene,
  'dot-angle': DotAngleScene,
  'exp-slope': ExpSlopeScene,
})

export function MathUnitToolVisual({ tool, values, color, label }) {
  const Scene = MATH_UNIT_TOOL_SCENES[tool?.scene]
  if (!Scene) return null
  return <Scene values={values} color={color} markerId={`math-unit-tool-${tool.scene}`} label={label} />
}
