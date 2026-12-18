import { SubjectText } from './SubjectText.jsx'
import { ClimateFigure, climateAxisMax, climateAxisMin } from './SubjectClimateFigure.jsx'
import { AzimuthalMapFigure, JapanMapFigure, WorldMapFigure, WorldOverviewFigure } from './SubjectMapFigures.jsx'
import { DiagramFigure } from './SubjectDiagrams.jsx'
import { PeriodsFigure, RatioFigure, RelationFigure } from './SubjectFigureKinds.jsx'
import { ZoomableFigure } from './SubjectFigureZoom.jsx'
import { DocumentFigure, TopoMapFigure } from './SubjectSourceFigures.jsx'
import { WeatherMapFigure } from './SubjectWeatherMap.jsx'
import { MathExamFigure } from './MathExamFigure.jsx'
import { CLIMATE_STATIONS } from '../data/subjects/climate.js'

export { JAPAN_REGION_META, WORLD_STATE_META } from './SubjectMapFigures.jsx'

// 社会・理科の図。要点と演習の問題が、データ（figure）で図を指定する。種類は次のとおり。
//   table    … 表。{ columns, rows, note?, layout?: 'cards' | 'grid', vertical?（横に長い表を縦に並べて見せる） }（列が4つ以上で長い文があれば、行ごとのカードで見せる。
//               列が2つのカードは欄が1つなので、欄の見出しを出さない）
//   bars     … 横棒グラフ。{ unit, items: [[名前, 値], …], note?, digits?（小数の桁をそろえる）, refs?: [{ value, text }]（基準の線）,
//               colors?: [色, …]（棒ごとの色）, legend?: [[名前, 色], …], min?（マイナスの値は0の線から左へ） }
//   lines    … 折れ線グラフ。{ x: { label, ticks? }, y: { label, min?, max?, step? }, series: [{ name, points: [[x, y], …] }],
//               marks?: [{ x? | y?, text?, at?（横の線の文字を置く x） }] }
//               系列の curve: 'smooth' はなめらかな曲線（式の形の模式の線）、area: true は線の下をうすくぬる（面積が仕事・エネルギーの図）、
//               dots: true/false で点の印を出す・出さない（ふつうは点が12以下の折れ線だけ印を出す）。notes: [{ x, y, text }] は線の近くの文字。
//               y2: { label, min?, max?, step? } と系列の axis: 'right' で、単位のちがう2つ目の量を右の縦軸で描く。x.tickLabels: { 値: 文字 } で目もりを名前に。
//               系列の levels: true は、点を結ばずに1つずつ横の線（エネルギー準位など）、line: false は点だけ、
//               dotsAt: [[x, y], …] は式から細かく描いた線の上に、読み取る値の点の印だけを置く
//   climate  … 雨温図。{ station: 'tokyo', judge?, hideName?, label?, axis? }（SubjectClimateFigure.jsx）
//   japanMap … 日本地図。worldMap … 世界地図（SubjectMapFigures.jsx。切り出し・緯線経線・点・矢印・文字）
//   azimuthalMap … 東京を中心とした、中心からの距離と方位が正しい地図（正距方位図法）
//   worldOverview … 陸と海の世界全図（南極大陸まで。国境なし）
//   diagram  … 名前で呼び出す図解。{ name: 'latitude', … }（SubjectDiagrams.jsx）
//   decision … 判断の手順。{ steps: [{ ask, yes }], otherwise }（上から順に「はい」なら右の答え、「いいえ」なら次へ）
//   chain    … 流れ・順序・循環。{ items: [文, …], loop? }
//   timeline … 年表。{ groups: [{ era?, events: [[年, できごと], …] }] }
//   tree     … しくみの図（組織・分類の枝分かれ）。{ root: { text, children?: [{ text, children? }, …] } }
//   relation … しくみの図（箱と矢印）。ratio … 帯グラフ。periods … 時代の帯（SubjectFigureKinds.jsx）
//   set      … 図を並べて比べる。{ items: [図, …], layout?: 'stack' | 'scroll' }
//   document … 史料（文をわかりやすく直したもの）。topomap … 地形図（線と地図記号でかいたもの）（SubjectSourceFigures.jsx）
//   weatherMap … 天気図（等圧線・高気圧と低気圧・前線・地点。SubjectWeatherMap.jsx）
//   sketch   … 座標で描く図（高校の物理・化学の力・運動・回路・波など）。{ view, points, segments, paths, arrows, circles, texts, … }
//               書き方は MathExamFigure.jsx の冒頭（数学の入試演習の図と同じ部品。縦横の縮尺は同じ）
// どの図も caption（図の題）と note（図の下の注）を持てる。要点の図は guide（図の読み方：何を表すか・どこを見るか・
// 特徴・判断の仕方を順に書いた文の並び）を持ち、単元のページで図の下に出す（演習の図の読み取り方は、答えたあとの解説に出す）。
// 色はテーマの色ではなく、読みやすい固定の色を使う。

const INK = '#1f2937'
const GRID = '#e2e8f0'
const SERIES_COLORS = Object.freeze(['#0f766e', '#be123c', '#1d4ed8', '#b45309', '#7c3aed'])

function Caption({ children }) {
  if (!children) return null
  return <p className="mb-1.5 px-1 text-xs font-extrabold text-ink/70"><SubjectText>{children}</SubjectText></p>
}

function Note({ children }) {
  if (!children) return null
  return <p className="mt-1.5 px-1 text-[11px] font-bold leading-relaxed text-ink/50"><SubjectText>{children}</SubjectText></p>
}

/** 図の読み方（要点の図の下に出す）。 */
export function FigureGuide({ guide }) {
  if (!Array.isArray(guide) || !guide.length) return null
  return (
    <div className="mt-2 rounded-xl border border-emerald-100 bg-white px-3 py-2.5" data-subject-figure-guide>
      <p className="text-[11px] font-extrabold tracking-wide text-emerald-700">図の読み方</p>
      <ol className="mt-1.5 space-y-1.5">
        {guide.map((step, index) => (
          <li key={step} className="flex items-start gap-2 text-[13px] font-bold leading-relaxed text-ink/80">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-extrabold text-white">{index + 1}</span>
            <span className="min-w-0 flex-1"><SubjectText>{step}</SubjectText></span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** 列が4つ以上で、長い文の入った表か。画面の幅では1文字ずつ折れて読みにくいので、行ごとのカードにする。 */
const tableAsCards = (figure) =>
  figure.layout === 'cards' ||
  (figure.layout !== 'grid' && figure.columns.length >= 4 && figure.rows.some((row) => row.slice(1).some((cell) => [...String(cell)].length > 20)))

function TableFigure({ figure: source }) {
  // vertical: true … 1行目が数の並びの横に長い表を、縦に並べて見せる（データの形は変えない。2026-12-18、列が9つで
  // 375pxの画面からはみ出していた）。
  const figure = source.vertical
    ? { ...source, vertical: false, columns: [source.columns[0], ...source.rows.map((row) => row[0])], rows: source.columns.slice(1).map((head, index) => [head, ...source.rows.map((row) => row[index + 1])]) }
    : source
  const highlight = new Set(figure.highlight ?? [])
  if (tableAsCards(figure)) {
    // 欄が1つだけのカードに、同じ見出しを何枚も並べない。
    const soleField = figure.columns.length === 2
    return (
      <div className="space-y-2" data-subject-figure-table="cards">
        {figure.rows.map((row, rowIndex) => (
          <section key={rowIndex} className={`rounded-xl border border-slate-300 px-3 py-2 ${highlight.has(rowIndex) ? 'bg-amber-50' : 'bg-white'}`}>
            <h4 className="text-sm font-black text-ink"><SubjectText>{row[0]}</SubjectText></h4>
            <dl className="mt-1 space-y-1.5">
              {row.slice(1).map((cell, cellIndex) => (
                <div key={cellIndex}>
                  {!soleField && <dt className="text-[11px] font-extrabold text-ink/50"><SubjectText>{figure.columns[cellIndex + 1]}</SubjectText></dt>}
                  <dd className="text-xs font-bold leading-relaxed text-ink"><SubjectText>{cell}</SubjectText></dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    )
  }
  // 行の見出し（1列目）が短い表は、見出しを1行に収める（「インドネシ／ア」のように折れないように）。
  // ほかの列も、3字以下の短い中身（うろこ・変温など）は折り返さない。
  const shortHeads = figure.rows.every((row) => [...String(row[0])].length <= 7)
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-xs font-bold text-ink" data-subject-figure-table>
        <thead>
          <tr>
            {figure.columns.map((column, columnIndex) => (
              <th key={column} scope="col" className={`border border-slate-300 bg-slate-100 px-2 py-1.5 font-extrabold ${(columnIndex === 0 && shortHeads && [...String(column)].length <= 7) || [...String(column)].length <= 3 ? 'whitespace-nowrap' : ''}`}><SubjectText>{column}</SubjectText></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {figure.rows.map((row, rowIndex) => (
            <tr key={rowIndex} className={highlight.has(rowIndex) ? 'bg-amber-50' : undefined}>
              {row.map((cell, cellIndex) => (
                cellIndex === 0
                  ? <th key={cellIndex} scope="row" className={`border border-slate-300 px-2 py-1.5 font-extrabold ${shortHeads ? 'whitespace-nowrap' : ''} ${highlight.has(rowIndex) ? 'bg-amber-50' : 'bg-white'}`}><SubjectText>{cell}</SubjectText></th>
                  : <td key={cellIndex} className={`border border-slate-300 px-2 py-1.5 leading-relaxed ${[...String(cell)].length <= 3 ? 'whitespace-nowrap' : ''} ${highlight.has(rowIndex) ? 'bg-amber-50' : 'bg-white'}`}><SubjectText>{cell}</SubjectText></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function BarsFigure({ figure }) {
  const values = figure.items.map(([, value]) => value)
  const max = figure.max ?? Math.max(...values)
  // マイナスの値（経済成長率・沸点など）は、0の線から左へのばす（2026-12-18、−1%が0の線に1本の線で描かれ、マイナスと読めなかった）。
  const min = Math.min(0, figure.min ?? 0, ...values)
  const refs = figure.refs ?? []
  const rowHeight = 26
  const labelWidth = figure.labelWidth ?? 92
  const width = 340
  const barWidth = width - labelWidth - 60
  const top = refs.length ? 14 : 0
  const height = top + figure.items.length * rowHeight + 6
  const highlight = new Set(figure.highlight ?? [])
  const at = (value) => labelWidth + ((value - min) / (max - min || 1)) * barWidth
  const zero = at(0)
  const colorOf = (index) => figure.colors?.[index] ?? (highlight.has(index) ? '#be123c' : SERIES_COLORS[0])
  const valueText = (value) => `${value.toLocaleString('ja-JP', figure.digits === undefined ? undefined : { minimumFractionDigits: figure.digits, maximumFractionDigits: figure.digits })}${figure.unit ?? ''}`
  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label={figure.caption ?? '棒グラフ'} data-subject-figure-bars>
        {/* 基準の線（昼夜間人口比率の100・pH 7 など）。線より長いか短いかで読む。 */}
        {refs.map((ref) => (
          <g key={ref.value} data-bars-ref>
            <line x1={at(ref.value)} x2={at(ref.value)} y1={top - 2} y2={height - 2} stroke="#475569" strokeWidth="1.2" strokeDasharray="4 3" />
            <text x={at(ref.value)} y={10} textAnchor="middle" fontSize="10" fontWeight="800" fill="#475569">{ref.text}</text>
          </g>
        ))}
        {min < 0 && <line x1={zero} x2={zero} y1={top} y2={height - 2} stroke={INK} strokeWidth="1" />}
        {figure.items.map(([label, value], index) => {
          const y = top + 4 + index * rowHeight
          const x0 = Math.min(zero, at(value))
          const w = Math.max(1, Math.abs(at(value) - zero))
          const negative = value < 0
          return (
            <g key={label}>
              <text x={labelWidth - 6} y={y + 15} textAnchor="end" fontSize="11" fontWeight="700" fill={INK}>{label}</text>
              <rect x={x0} y={y + 4} width={w} height={rowHeight - 10} rx="3" fill={colorOf(index)} opacity="0.85" stroke={figure.colors ? '#334155' : 'none'} strokeWidth={figure.colors ? 0.6 : 0} />
              {/* マイナスの値の文字は、0の線の右に置く（棒の左には名前があるので）。基準の線と重なっても読めるよう白でふちどる。 */}
              <text x={negative ? zero + 4 : x0 + w + 4} y={y + 15} fontSize="10.5" fontWeight="700" fill={INK} stroke="#ffffff" strokeWidth="3" paintOrder="stroke">{valueText(value)}</text>
            </g>
          )
        })}
      </svg>
      {figure.legend && (
        <div className="mt-1 flex flex-wrap justify-center gap-3 text-[11px] font-bold text-ink/70">
          {figure.legend.map(([text, color]) => (
            <span key={text} className="inline-flex items-center gap-1">
              <i className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: color }} />
              <SubjectText>{text}</SubjectText>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

const niceStep = (span) => {
  const raw = span / 5
  const power = 10 ** Math.floor(Math.log10(raw))
  const unit = raw / power
  return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 5 ? 5 : 10) * power
}

// 折れ線の点の印。点が多い線（12より多い。式から描いた波や曲線）と、なめらかな曲線（curve: 'smooth'。式の形を表す模式の線）は
// 印を出さない（2026-12-18、波形に30個以上の点の印が並び、波の形が点で読みにくかった）。実際に測った値の点を曲線に重ねるときは dots: true。
export function seriesDots(series) {
  if (series.dots !== undefined) return series.dots
  return series.curve !== 'smooth' && series.points.length <= 12
}

/** 点を通るなめらかな線（単調な区間ではふくらまない3次の曲線。x が同じ点が続く所（段差）はまっすぐつなぐ）。 */
export function smoothPath(points) {
  if (points.length < 3) return `M${points.map(([x, y]) => `${x},${y}`).join(' L')}`
  const runs = []
  let run = [points[0]]
  for (const point of points.slice(1)) {
    if (point[0] > run.at(-1)[0] + 1e-9) run.push(point)
    else {
      runs.push(run)
      run = [point]
    }
  }
  runs.push(run)
  let d = ''
  runs.forEach((part, runIndex) => {
    d += runIndex === 0 ? `M${part[0][0]},${part[0][1]}` : ` L${part[0][0]},${part[0][1]}`
    if (part.length === 1) return
    if (part.length === 2) {
      d += ` L${part[1][0]},${part[1][1]}`
      return
    }
    const n = part.length
    const dx = part.slice(1).map((p, i) => p[0] - part[i][0])
    const slope = part.slice(1).map((p, i) => (p[1] - part[i][1]) / dx[i])
    const m = part.map((_, i) => (i === 0 ? slope[0] : i === n - 1 ? slope[n - 2] : slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2))
    for (let i = 0; i < n - 1; i++) {
      if (slope[i] === 0) {
        m[i] = 0
        m[i + 1] = 0
        continue
      }
      const a = m[i] / slope[i]
      const b = m[i + 1] / slope[i]
      const h = Math.hypot(a, b)
      if (h > 3) {
        m[i] = (3 * a * slope[i]) / h
        m[i + 1] = (3 * b * slope[i]) / h
      }
    }
    for (let i = 0; i < n - 1; i++) {
      const [x0, y0] = part[i]
      const [x1, y1] = part[i + 1]
      const h = dx[i] / 3
      d += ` C${x0 + h},${y0 + m[i] * h} ${x1 - h},${y1 - m[i + 1] * h} ${x1},${y1}`
    }
  })
  return d
}

function LinesFigure({ figure }) {
  const width = 340
  const height = 220
  const left = 44
  // 右の縦軸（y2。単位のちがう2つ目の量）があるときは、右にも目もりの文字の場所をとる。
  const right = figure.y2 ? 44 : 12
  const top = 12
  const bottom = 38
  const leftSeries = figure.series.filter((series) => series.axis !== 'right')
  const rightSeries = figure.series.filter((series) => series.axis === 'right')
  const points = figure.series.flatMap((series) => series.points)
  const xs = figure.x.ticks ?? [...new Set(points.map(([x]) => x))].sort((a, b) => a - b)
  // 横の軸は、目もりの外にある値（最後の年など）も入るように広げる。
  const xMin = figure.x.min ?? Math.min(...xs, ...points.map(([x]) => x))
  const xMax = figure.x.max ?? Math.max(...xs, ...points.map(([x]) => x))
  const scale = (axis, list) => {
    const values = list.flatMap((series) => series.points.map(([, y]) => y))
    const min = axis.min ?? Math.min(0, ...values)
    const maxRaw = axis.max ?? Math.max(...values)
    const step = axis.step ?? niceStep(maxRaw - min)
    const max = axis.max ?? Math.ceil(maxRaw / step) * step
    const ticks = []
    for (let y = min; y <= max + 1e-9; y += step) ticks.push(Math.round(y * 1000) / 1000)
    return { min, max, ticks, at: (y) => height - bottom - ((y - min) / (max - min || 1)) * (height - top - bottom) }
  }
  const yAxis = scale(figure.y, figure.y2 ? leftSeries : figure.series)
  const y2Axis = figure.y2 ? scale(figure.y2, rightSeries) : null
  const yMin = yAxis.min
  const sx = (x) => left + ((x - xMin) / (xMax - xMin || 1)) * (width - left - right)
  const sy = yAxis.at
  const syOf = (series) => (series.axis === 'right' && y2Axis ? y2Axis.at : sy)
  const yTicks = yAxis.ticks
  const tickText = (x) => figure.x.tickLabels?.[x] ?? x
  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label={figure.caption ?? '折れ線グラフ'} data-subject-figure-lines>
        {yTicks.map((y) => (
          <g key={y}>
            <line x1={left} x2={width - right} y1={sy(y)} y2={sy(y)} stroke={GRID} />
            <text x={left - 4} y={sy(y) + 3.5} textAnchor="end" fontSize="10" fill={INK}>{y}</text>
          </g>
        ))}
        {/* 横の目もりの文字は、縦の目もりのいちばん下の文字（左下の角）と重ならない高さに置く。 */}
        {xs.map((x) => (
          <text key={x} x={sx(x)} y={height - bottom + 16} textAnchor="middle" fontSize="10" fill={INK}>{tickText(x)}</text>
        ))}
        {y2Axis && (
          <g data-lines-y2>
            <line x1={width - right} x2={width - right} y1={top} y2={height - bottom} stroke={INK} />
            {y2Axis.ticks.map((y) => <text key={y} x={width - right + 4} y={y2Axis.at(y) + 3.5} fontSize="10" fill={rightSeries[0]?.color ?? SERIES_COLORS[1]}>{y}</text>)}
            <text x={width - 10} y={(top + height - bottom) / 2} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={rightSeries[0]?.color ?? SERIES_COLORS[1]} transform={`rotate(90 ${width - 10} ${(top + height - bottom) / 2})`}>{figure.y2.label}</text>
          </g>
        )}
        <line x1={left} x2={left} y1={top} y2={height - bottom} stroke={INK} />
        <line x1={left} x2={width - right} y1={height - bottom} y2={height - bottom} stroke={INK} />
        <text x={(left + width - right) / 2} y={height - 6} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={INK}>{figure.x.label}</text>
        <text x={10} y={(top + height - bottom) / 2} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={figure.y2 ? leftSeries[0]?.color ?? SERIES_COLORS[0] : INK} transform={`rotate(-90 10 ${(top + height - bottom) / 2})`}>{figure.y.label}</text>
        {(figure.marks ?? []).map((mark, index) => (
          <g key={`mark-${index}`}>
            {mark.x !== undefined && <line x1={sx(mark.x)} x2={sx(mark.x)} y1={top} y2={height - bottom} stroke="#94a3b8" strokeDasharray="3 3" />}
            {mark.y !== undefined && <line x1={left} x2={width - right} y1={sy(mark.y)} y2={sy(mark.y)} stroke="#94a3b8" strokeDasharray="3 3" />}
            {mark.text && (
              <text x={mark.x !== undefined ? sx(mark.x) + 3 : mark.at !== undefined ? sx(mark.at) : left + 4} y={mark.y !== undefined ? sy(mark.y) - 4 : top + 10} fontSize="10" fontWeight="800" fill="#475569" stroke="#ffffff" strokeWidth="2.5" paintOrder="stroke">{mark.text}</text>
            )}
          </g>
        ))}
        {figure.series.map((series, index) => {
          const color = series.color ?? SERIES_COLORS[index % SERIES_COLORS.length]
          const syS = syOf(series)
          const screen = series.points.map(([x, y]) => [sx(x), syS(y)])
          const d = series.curve === 'smooth' ? smoothPath(screen) : `M${screen.map(([x, y]) => `${x},${y}`).join(' L')}`
          // levels: とびとびの値（エネルギー準位など）を、点を結ばずに1つずつ横の線で描く。幅は横の軸の0.6目もり分。
          if (series.levels) {
            const half = ((width - left - right) / Math.max(1, xs.length)) * 0.32
            return (
              <g key={series.name ?? index} data-lines-levels>
                {screen.map(([x, y], at) => (
                  <g key={at}>
                    <line x1={x - half} x2={x + half} y1={y} y2={y} stroke={color} strokeWidth="3" strokeLinecap="round" />
                    <text x={x} y={y - 5} textAnchor="middle" fontSize="10" fontWeight="800" fill={color} stroke="#ffffff" strokeWidth="2.5" paintOrder="stroke">{series.points[at][1]}</text>
                  </g>
                ))}
              </g>
            )
          }
          return (
            <g key={series.name ?? index}>
              {series.area && (
                <path d={`${d} L${screen.at(-1)[0]},${syS(Math.max(yMin, 0))} L${screen[0][0]},${syS(Math.max(yMin, 0))} Z`} fill={color} fillOpacity="0.18" stroke="none" data-lines-area />
              )}
              {series.line !== false && <path d={d} fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" strokeDasharray={series.dashed ? '5 4' : undefined} />}
              {(seriesDots(series) || series.line === false) && series.points.map(([x, y]) => <circle key={`${x}-${y}`} cx={sx(x)} cy={syS(y)} r={series.line === false ? 4 : 2.8} fill={color} />)}
              {(series.dotsAt ?? []).map(([x, y]) => <circle key={`at-${x}-${y}`} cx={sx(x)} cy={syS(y)} r="2.8" fill={color} />)}
            </g>
          )
        })}
        {(figure.notes ?? []).map((note, index) => (
          <text key={`note-${index}`} x={sx(note.x)} y={(note.axis === 'right' && y2Axis ? y2Axis.at : sy)(note.y)} textAnchor={note.anchor ?? 'middle'} fontSize="10" fontWeight="800" fill={note.color ?? '#475569'} stroke="#ffffff" strokeWidth="2.5" paintOrder="stroke">{note.text}</text>
        ))}
      </svg>
      {figure.series.length > 1 && (
        <div className="mt-1 flex flex-wrap justify-center gap-3 text-[11px] font-bold text-ink/70">
          {figure.series.map((series, index) => (
            <span key={series.name} className="inline-flex items-center gap-1">
              <i className="inline-block h-1 w-4 rounded" style={{ backgroundColor: series.color ?? SERIES_COLORS[index % SERIES_COLORS.length] }} />
              <SubjectText>{figure.y2 ? `${series.name}（${series.axis === 'right' ? '右' : '左'}の目もり）` : series.name}</SubjectText>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function DecisionFigure({ figure }) {
  return (
    <div data-subject-figure-decision>
      {figure.steps.map((step, index) => (
        <div key={step.ask}>
          <div className="rounded-xl border border-slate-300 bg-white px-2.5 py-2">
            <p className="flex items-start gap-1.5 text-[12.5px] font-extrabold leading-snug text-ink">
              <span className="mt-px flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-slate-700 text-[10px] text-white">{index + 1}</span>
              <span className="min-w-0 flex-1"><SubjectText>{step.ask}</SubjectText></span>
            </p>
            <p className="mt-1.5 rounded-lg bg-emerald-50 px-2 py-1 text-[12px] font-bold leading-snug text-emerald-900">
              <span className="mr-1 font-extrabold text-emerald-700">はい →</span>
              <SubjectText>{step.yes}</SubjectText>
            </p>
          </div>
          <p className="py-0.5 pl-3 text-[11px] font-extrabold text-rose-700">いいえ ↓</p>
        </div>
      ))}
      <div className="rounded-xl bg-emerald-50 px-2.5 py-2 text-[12.5px] font-extrabold leading-snug text-emerald-900 ring-1 ring-emerald-200">
        <SubjectText>{figure.otherwise}</SubjectText>
      </div>
    </div>
  )
}

function ChainFigure({ figure }) {
  return (
    <div data-subject-figure-chain>
      {figure.items.map((item, index) => (
        <div key={item}>
          {index > 0 && <p className="py-0.5 text-center text-sm font-extrabold leading-none text-slate-500" aria-hidden="true">↓</p>}
          <div className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-[12.5px] font-bold leading-relaxed text-ink">
            <SubjectText>{item}</SubjectText>
          </div>
        </div>
      ))}
      {figure.loop && (
        <p className="pt-1 text-center text-[11px] font-extrabold text-slate-500">↺ 最初にもどって、くり返す</p>
      )}
    </div>
  )
}

// 年の欄のはばは、いちばん長い年の文字に合わせる（2026-12-09、「1950年10月」が「1950年10 / 月」と2行に折れていた）。
// 数字は約7px、ほかの文字は約12.5pxとして見積もり、56〜84pxの間にする。
function timelineYearWidth(groups) {
  const widths = groups.flatMap((group) => group.events.map(([year]) => [...String(year)].reduce((sum, ch) => sum + (/[0-9]/.test(ch) ? 7 : 12.5), 0)))
  return Math.min(84, Math.max(56, Math.ceil(Math.max(0, ...widths)) + 4))
}

function TimelineFigure({ figure }) {
  const yearWidth = timelineYearWidth(figure.groups)
  return (
    <div className="space-y-2" data-subject-figure-timeline>
      {figure.groups.map((group, groupIndex) => (
        <div key={group.era ?? groupIndex}>
          {group.era && <p className="mb-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-extrabold text-slate-700"><SubjectText>{group.era}</SubjectText></p>}
          <ol className="relative ml-1 border-l-2 border-slate-300">
            {group.events.map(([year, text]) => (
              <li key={`${year}-${text}`} className="relative flex gap-2 py-1 pl-3">
                <span className="absolute -left-[5px] top-2.5 h-2 w-2 rounded-full bg-slate-600" aria-hidden="true" />
                <span className="shrink-0 text-[12px] font-extrabold tabular-nums text-slate-700" style={{ width: yearWidth }}><SubjectText>{String(year)}</SubjectText></span>
                <span className="min-w-0 flex-1 text-[12.5px] font-bold leading-snug text-ink"><SubjectText>{text}</SubjectText></span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  )
}

function TreeNode({ node, depth }) {
  const box = depth === 0
    ? 'border-slate-700 bg-slate-700 text-white'
    : node.children?.length
      ? 'border-slate-400 bg-slate-100 text-ink'
      : 'border-slate-300 bg-white text-ink'
  return (
    <li className={depth === 0 ? '' : "relative before:absolute before:-left-3 before:top-[13px] before:h-0.5 before:w-3 before:bg-slate-300 before:content-['']"}>
      <div className={`inline-block max-w-full rounded-lg border px-2 py-1 text-[12px] font-bold leading-snug ${box}`}>
        <SubjectText>{node.text}</SubjectText>
      </div>
      {node.children?.length > 0 && (
        <ul className="ml-3 mt-1 space-y-1 border-l-2 border-slate-300 pl-3">
          {node.children.map((child, index) => <TreeNode key={`${child.text}-${index}`} node={child} depth={depth + 1} />)}
        </ul>
      )}
    </li>
  )
}

function TreeFigure({ figure }) {
  return (
    <ul className="space-y-1" data-subject-figure-tree>
      <TreeNode node={figure.root} depth={0} />
    </ul>
  )
}

function SetFigure({ figure }) {
  // 雨温図を並べるときは、目もりの下の端と上の端をそろえて比べられるようにする。
  const climateItems = figure.items.filter((item) => item.type === 'climate' && CLIMATE_STATIONS[item.station])
  const tMin = climateItems.length ? Math.min(...climateItems.map((item) => climateAxisMin(CLIMATE_STATIONS[item.station]))) : null
  const tMax = climateItems.length ? Math.max(...climateItems.map((item) => climateAxisMax(CLIMATE_STATIONS[item.station], tMin))) : null
  const items = figure.items.map((item) => (item.type === 'climate' && tMin !== null ? { ...item, axis: { tMin, tMax, ...item.axis } } : item))
  if (figure.layout === 'scroll') {
    return (
      <div className="-mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-1" data-subject-figure-set="scroll">
        {items.map((item, index) => (
          <div key={index} className="w-[78%] shrink-0 snap-start rounded-xl bg-white p-1.5">
            <SubjectFigure figure={item} />
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className="space-y-3" data-subject-figure-set="stack">
      {items.map((item, index) => (
        <div key={index} className="rounded-xl bg-white p-1.5">
          <SubjectFigure figure={item} />
        </div>
      ))}
    </div>
  )
}

function SketchFigure({ figure }) {
  return <MathExamFigure figure={{ ...figure, label: figure.label ?? figure.caption ?? '図' }} className="mx-auto block h-auto w-full" />
}

const FIGURES = Object.freeze({
  table: TableFigure,
  bars: BarsFigure,
  lines: LinesFigure,
  climate: ClimateFigure,
  japanMap: JapanMapFigure,
  worldMap: WorldMapFigure,
  azimuthalMap: AzimuthalMapFigure,
  worldOverview: WorldOverviewFigure,
  diagram: DiagramFigure,
  decision: DecisionFigure,
  chain: ChainFigure,
  timeline: TimelineFigure,
  tree: TreeFigure,
  relation: RelationFigure,
  ratio: RatioFigure,
  periods: PeriodsFigure,
  set: SetFigure,
  document: DocumentFigure,
  topomap: TopoMapFigure,
  weatherMap: WeatherMapFigure,
  sketch: SketchFigure,
})

export const SUBJECT_FIGURE_TYPES = Object.freeze(Object.keys(FIGURES))
/** svg で描く図の種類。押すと（「大きく見る」でも）画面いっぱいに大きくして見られる（SubjectFigureZoom.jsx）。 */
export const ZOOMABLE_FIGURE_TYPES = Object.freeze(['bars', 'lines', 'climate', 'japanMap', 'worldMap', 'azimuthalMap', 'worldOverview', 'diagram', 'relation', 'ratio', 'periods', 'topomap', 'weatherMap', 'sketch'])

export function SubjectFigure({ figure, showGuide = false }) {
  const Figure = FIGURES[figure?.type]
  if (!Figure) return null
  return (
    <figure className="m-0" data-subject-figure={figure.type}>
      {ZOOMABLE_FIGURE_TYPES.includes(figure.type)
        ? (
          <ZoomableFigure caption={figure.caption} renderCaption={<Caption>{figure.caption}</Caption>}>
            <Figure figure={figure} />
          </ZoomableFigure>
        )
        : (
          <>
            <Caption>{figure.caption}</Caption>
            <Figure figure={figure} />
          </>
        )}
      <Note>{figure.note}</Note>
      {showGuide && <FigureGuide guide={figure.guide} />}
    </figure>
  )
}
