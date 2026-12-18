// 史料（document）と地形図（topomap）の図。SubjectFigure.jsx から型の名前で呼び出す。
//   document … 史料（法令・宣言・手紙・日記などの文を、わかりやすく直したもの）。
//               { title: '御成敗式目（一部をわかりやすく直したもの）', lines: [条文や文, …], label?: '資料1' }
//   topomap  … 2万5千分の1などの地形図を、線と地図記号でかいたもの（幅300の座標）。
//               { height?: 220, scale?: 25000, contours?: [{ h: 高さ(m), points: [[x, y], …], closed?, labelAt?（数字を置く点の番号） }],
//                 rivers?: [[[x, y], …]], roads?: [[[x, y], …]], rails?: [[[x, y], …]],
//                 symbols?: [{ x, y, s: MAP_SYMBOLS の名前 }], labels?: [{ x, y, text }], marks?: [{ x, y, text }],
//                 spots?: [{ x, y, h }]（標高点）, north?: true }
//               計曲線（50mごと）は太く、高さの数字を添える。縮尺の目もり（実際の500m）を左下にかく。
import { SubjectText } from './SubjectText.jsx'
import { MAP_SYMBOLS, distanceText } from './SubjectMapReadingDiagrams.jsx'

const INK = '#1f2937'
const BROWN = '#92400e'
const RIVER = '#2563eb'

export function DocumentFigure({ figure }) {
  return (
    <div className="rounded-xl border-l-4 border-amber-700 bg-amber-50 px-3 py-2.5" data-subject-figure-document>
      {(figure.label || figure.title) && (
        <p className="text-[11px] font-extrabold text-amber-900">
          <SubjectText>{[figure.label, figure.title].filter(Boolean).join('　')}</SubjectText>
        </p>
      )}
      <div className="mt-1 space-y-1">
        {figure.lines.map((line, index) => (
          <p key={index} className="text-[13px] font-bold leading-relaxed text-ink/85"><SubjectText>{line}</SubjectText></p>
        ))}
      </div>
    </div>
  )
}

function Label({ x, y, children, size = 9.5, color = INK, anchor = 'middle', weight = '800' }) {
  const common = { x, y, fontSize: size, fontWeight: weight, textAnchor: anchor }
  return (
    <g>
      <text {...common} fill="none" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round">{children}</text>
      <text {...common} fill={color}>{children}</text>
    </g>
  )
}

const path = (points, closed = false) => `M${points.map(([x, y]) => `${x},${y}`).join(' L')}${closed ? ' Z' : ''}`

export function TopoMapFigure({ figure }) {
  const height = figure.height ?? 220
  const scale = figure.scale ?? 25000
  // 実際の500mが地図上で何cmか（2万5千分の1なら2cm）。幅300の座標を画面の約7.5cm（1cm＝40）として目もりを引く。
  const barMeters = scale >= 50000 ? 1000 : 500
  const barLength = (barMeters * 100 / scale) * 40
  return (
    <svg viewBox={`0 0 300 ${height}`} className="h-auto w-full" role="img" aria-label="地形図" data-subject-topomap>
      <rect x="0.5" y="0.5" width="299" height={height - 1} fill="#fffdf7" stroke="#94a3b8" />
      {/* 海や湖（多角形）。地形の模式図で、海に面することを見せる（2026-12-09、鎌倉・広島の地形の図）。 */}
      {(figure.sea ?? []).map((points, index) => <path key={`w-${index}`} d={path(points, true)} fill="#dbeafe" stroke="#93c5fd" strokeWidth="0.8" />)}
      {(figure.contours ?? []).map((contour, index) => {
        const major = contour.h % 50 === 0
        // 数字は線のまん中の点に置く。川や道と重なるときは labelAt（点の番号）で置く点を変える。
        const [lx, ly] = contour.points[contour.labelAt ?? Math.floor(contour.points.length / 2)]
        return (
          <g key={`c-${index}`}>
            <path d={path(contour.points, contour.closed)} fill="none" stroke={BROWN} strokeWidth={major ? 1.4 : 0.7} />
            {major && <Label x={lx} y={ly + 3} size={9} color={BROWN} weight="700">{contour.h}</Label>}
          </g>
        )
      })}
      {(figure.rivers ?? []).map((points, index) => <path key={`r-${index}`} d={path(points)} fill="none" stroke={RIVER} strokeWidth="2.4" strokeLinecap="round" />)}
      {(figure.roads ?? []).map((points, index) => (
        <g key={`d-${index}`}>
          <path d={path(points)} fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
          <path d={path(points)} fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ))}
      {(figure.rails ?? []).map((points, index) => (
        <g key={`t-${index}`}>
          <path d={path(points)} fill="none" stroke={INK} strokeWidth="3" />
          <path d={path(points)} fill="none" stroke="#ffffff" strokeWidth="1.6" strokeDasharray="5 5" />
        </g>
      ))}
      {(figure.spots ?? []).map((spot, index) => (
        <g key={`h-${index}`}>
          <circle cx={spot.x} cy={spot.y} r="1.6" fill={INK} />
          <Label x={spot.x + 3} y={spot.y - 2} size={9} anchor="start" weight="700">{spot.h}</Label>
        </g>
      ))}
      {(figure.symbols ?? []).map((symbol, index) => {
        const glyph = MAP_SYMBOLS[symbol.s]
        if (!glyph) return null
        return (
          <g key={`s-${index}`} transform={`translate(${symbol.x - 9}, ${symbol.y - 9}) scale(0.75)`}>
            <rect x="1" y="1" width="22" height="22" rx="4" fill="#fffdf7" opacity="0.85" />
            {glyph.draw}
          </g>
        )
      })}
      {(figure.labels ?? []).map((label, index) => <Label key={`l-${index}`} x={label.x} y={label.y} size={label.size ?? 9.5}>{label.text}</Label>)}
      {(figure.marks ?? []).map((mark, index) => (
        <g key={`m-${index}`}>
          <circle cx={mark.x} cy={mark.y} r="7" fill="#b91c1c" />
          <text x={mark.x} y={mark.y + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">{mark.text}</text>
        </g>
      ))}
      {figure.north !== false && (
        <g transform="translate(284, 14)">
          <path d="M0,-9 L4,4 L0,1 L-4,4 Z" fill={INK} />
          <Label x={0} y={15} size={9}>北</Label>
        </g>
      )}
      <g transform={`translate(8, ${height - 12})`}>
        <rect x="0" y="0" width={barLength} height="4" fill={INK} />
        <Label x={0} y={-3} size={9} anchor="start">0</Label>
        <Label x={barLength} y={-3} size={9}>{distanceText(barMeters * 100)}</Label>
      </g>
    </svg>
  )
}
