// 天気図（等圧線・高気圧と低気圧・前線・地点）。理科の資料を読む問題で、等圧線から気圧を読む・前線の種類と位置から天気の
// 変化を考える・風の向きや強さを判断するために使う。陸地の形はかかない模式図（座標は横0〜100・縦0〜70）。
//   { type: 'weatherMap', caption,
//     isobars: [{ points: [[x, y], …], closed?, value?（hPa。線のそばに書く）, labelAt?（文字を置く点の番号）, bold? }],
//     centers: [{ x, y, kind: 'high' | 'low', value?, valueSide?: 'right' }],
//     fronts: [{ kind: 'cold' | 'warm' | 'stationary' | 'occluded', points: [[x, y], …] }],
//     places: [{ x, y, name }] }
// 前線の記号は、前線が進む向き（点の並びの右側）に付ける。寒冷前線は三角、温暖前線は半円、停滞前線は両側に交互、
// 閉塞前線は三角と半円を同じ側に交互に置く（気象庁の天気図の記号と同じ形）。
const INK = '#1f2937'
const COLD = '#1d4ed8'
const WARM = '#dc2626'
const OCCLUDED = '#7c3aed'
const WIDTH = 340
const HEIGHT = 238
const SCALE = WIDTH / 100

const px = ([x, y]) => [x * SCALE, y * SCALE]

/** 点の並びをなめらかな線にする（閉じた線は始点に戻る）。 */
function smoothPath(points, closed) {
  const p = points.map(px)
  if (p.length < 3) return `M${p.map((q) => q.join(',')).join(' L')}`
  const at = (index) => (closed ? p[(index + p.length) % p.length] : p[Math.max(0, Math.min(p.length - 1, index))])
  const count = closed ? p.length : p.length - 1
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`
  for (let i = 0; i < count; i += 1) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }
  return closed ? `${d} Z` : d
}

/** 折れ線の上に、一定の間隔で記号を置く位置（点・向き）。 */
function marksAlong(points, gap) {
  const p = points.map(px)
  const marks = []
  let carry = gap / 2
  for (let i = 0; i < p.length - 1; i += 1) {
    const [ax, ay] = p[i]
    const [bx, by] = p[i + 1]
    const length = Math.hypot(bx - ax, by - ay)
    const ux = (bx - ax) / (length || 1)
    const uy = (by - ay) / (length || 1)
    let t = carry
    while (t < length) {
      marks.push({ x: ax + ux * t, y: ay + uy * t, ux, uy })
      t += gap
    }
    carry = t - length
  }
  return marks
}

function Triangle({ mark, side, color }) {
  const { x, y, ux, uy } = mark
  const nx = -uy * side
  const ny = ux * side
  const half = 4
  return <polygon points={`${x - ux * half},${y - uy * half} ${x + ux * half},${y + uy * half} ${x + nx * 6.5},${y + ny * 6.5}`} fill={color} />
}

function HalfCircle({ mark, side, color }) {
  const { x, y, ux, uy } = mark
  const r = 4
  const sweep = side > 0 ? 1 : 0
  return <path d={`M${x - ux * r},${y - uy * r} A${r},${r} 0 0 ${sweep} ${x + ux * r},${y + uy * r} Z`} fill={color} />
}

function Front({ front }) {
  const path = smoothPath(front.points, false)
  const marks = marksAlong(front.points, 15)
  const color = { cold: COLD, warm: WARM, occluded: OCCLUDED }[front.kind]
  if (front.kind === 'stationary') {
    return (
      <g data-weather-front="stationary">
        <path d={path} fill="none" stroke={WARM} strokeWidth="2.2" />
        <path d={path} fill="none" stroke={COLD} strokeWidth="2.2" strokeDasharray="15 15" />
        {marks.map((mark, index) => (index % 2 === 0
          ? <Triangle key={index} mark={mark} side={-1} color={COLD} />
          : <HalfCircle key={index} mark={mark} side={1} color={WARM} />))}
      </g>
    )
  }
  return (
    <g data-weather-front={front.kind}>
      <path d={path} fill="none" stroke={color} strokeWidth="2.2" />
      {marks.map((mark, index) => {
        if (front.kind === 'cold' || (front.kind === 'occluded' && index % 2 === 0)) return <Triangle key={index} mark={mark} side={1} color={color} />
        return <HalfCircle key={index} mark={mark} side={1} color={color} />
      })}
    </g>
  )
}

export function WeatherMapFigure({ figure }) {
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" role="img" aria-label={figure.caption ?? '天気図'} data-subject-figure-weather-map>
      <rect x="0.5" y="0.5" width={WIDTH - 1} height={HEIGHT - 1} fill="#f8fafc" stroke="#cbd5e1" />
      {(figure.isobars ?? []).map((isobar, index) => {
        const label = isobar.value !== undefined ? px(isobar.points[isobar.labelAt ?? 0]) : null
        return (
          <g key={`isobar-${index}`}>
            <path d={smoothPath(isobar.points, isobar.closed)} fill="none" stroke={INK} strokeWidth={isobar.bold ? 1.6 : 0.9} />
            {label && (
              <text x={label[0]} y={label[1] - 3} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={INK} stroke="#f8fafc" strokeWidth="3" paintOrder="stroke">{isobar.value}</text>
            )}
          </g>
        )
      })}
      {(figure.fronts ?? []).map((front, index) => <Front key={`front-${index}`} front={front} />)}
      {(figure.centers ?? []).map((center, index) => {
        const [x, y] = px([center.x, center.y])
        const high = center.kind === 'high'
        return (
          <g key={`center-${index}`} data-weather-center={center.kind}>
            <text x={x} y={y + 6} textAnchor="middle" fontSize="17" fontWeight="900" fill={high ? COLD : WARM}>{high ? '高' : '低'}</text>
            {/* 中心の気圧は、前線の線と重なっても読めるよう白でふちどる。valueSide: 'right' で記号の右に置く（前線が下へのびるとき）。 */}
            {center.value !== undefined && (center.valueSide === 'right'
              ? <text x={x + 12} y={y + 4} fontSize="10.5" fontWeight="700" fill={INK} stroke="#ffffff" strokeWidth="3" paintOrder="stroke">{center.value}</text>
              : <text x={x} y={y + 19} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={INK} stroke="#ffffff" strokeWidth="3" paintOrder="stroke">{center.value}</text>)}
          </g>
        )
      })}
      {(figure.places ?? []).map((place, index) => {
        const [x, y] = px([place.x, place.y])
        return (
          <g key={`place-${index}`}>
            <circle cx={x} cy={y} r="2.6" fill={INK} />
            <text x={x + 5} y={y - 4} fontSize="10.5" fontWeight="800" fill={INK} stroke="#f8fafc" strokeWidth="3" paintOrder="stroke">{place.name}</text>
          </g>
        )
      })}
    </svg>
  )
}
