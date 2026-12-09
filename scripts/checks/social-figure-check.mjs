// 社会の図と資料を機械で確かめる（依頼台帳 requests/2026-12-09-social-figure-check.json）。
// 2026-12-09 利用者「社会のメキシコ海流の図がおかしいので修正しなさい。そのほかの図や資料も確認しなさい。」
//   メキシコ湾流の矢印が、地図の切れ目（西経25度）をまたいで太平洋の上を横切っていた。全図を描いて1枚ずつ見たときに
//   見つけた誤りの型を、ここで全件止める（図の種類ごとの決まりは下の各関数の説明）。
//
//   node scripts/checks/social-figure-check.mjs            … 誤りを出す（なければ終了コード0）
//   node scripts/checks/social-figure-check.mjs --stamp    … 地図・グラフ・図解を描いて見直したしるし（指紋）を台帳に押す
//
// 見直しの台帳 docs/audits/social-figure-review.json は、地図・グラフ・図解の図の指紋の一覧。図を足したり変えたりすると
// 指紋が台帳になくなり、テストが止まる。描いた画像で見直してから --stamp する（見ずに押さない）。
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { ALL_SUBJECT_UNITS } from '../../src/data/subjects/index.js'
import { CLIMATE_STATIONS } from '../../src/data/subjects/climate.js'
import { JAPAN_MAP, WORLD_MAP } from '../../src/data/subjects/maps.js'
import { JAPAN_PROJECTION, WORLD_PROJECTION, projectJapanMain, projectWorld, projectWorldPath, projectWorldShifted, worldLongitude } from '../../src/data/subjects/projection.js'

const ROOT = path.resolve(import.meta.dirname, '../..')
export const REVIEW_LEDGER = path.join(ROOT, 'docs/audits/social-figure-review.json')

/** 描いた画像で1枚ずつ見直す図の種類（地図・グラフ・図解）。表・年表・流れ・文書などの文の資料は、機械の確かめだけ。 */
export const VISUAL_TYPES = Object.freeze(['worldMap', 'worldOverview', 'azimuthalMap', 'japanMap', 'topomap', 'climate', 'bars', 'lines', 'ratio', 'periods', 'diagram', 'decision'])

const SOCIAL_UNITS = () => ALL_SUBJECT_UNITS.filter((unit) => unit.subject === 'social')

/** 社会の全部の図（要点の図・問題の図・図の組の中の図）。同じ図は1つにまとめ、使われる場所（where）を並べる。 */
export function socialFigures() {
  const all = new Map()
  const add = (where, figure) => {
    if (!figure) return
    const parts = figure.figures ?? (figure.type === 'set' ? figure.items : null)
    if (parts) {
      parts.forEach((part, index) => add(`${where}.${index + 1}`, part))
      return
    }
    const key = figureFingerprint(figure)
    if (!all.has(key)) all.set(key, { key, type: figure.type, where: [], figure })
    all.get(key).where.push(where)
  }
  for (const unit of SOCIAL_UNITS()) {
    ;(unit.points ?? []).forEach((point, index) => add(`${unit.id}-p${index + 1}`, point.figure))
    for (const question of unit.questions) add(question.id, question.figure)
  }
  return [...all.values()]
}

export const figureFingerprint = (figure) => createHash('sha256').update(JSON.stringify(figure)).digest('hex').slice(0, 16)

const COUNTRY_CODES = new Set(WORLD_MAP.countries.map((country) => country.code))

// ── 世界地図 ─────────────────────────────────────────────────────────
// ・表示範囲（view）は、地図の左のふち（西経25.5度）から右のふち（西経10.5度）の中。ふちの外は陸の形がなく、白くぬけた図になる
//   （2026-12-09、カカオ豆の輸出先の図を西経26度からにしたら、陸がすべて消えた）。
// ・矢印・文字・点は、表示範囲の中にある。矢印は、切れ目をまたいでも反対側へ飛ばないようにつないで描く（projectWorldPath）。
function worldBox(view) {
  if (!view) return { x0: 0, y0: 0, x1: WORLD_MAP.width, y1: WORLD_MAP.height, west: WORLD_PROJECTION.west, east: WORLD_PROJECTION.east }
  const west = worldLongitude(view.lon[0])
  let east = worldLongitude(view.lon[1])
  if (east <= west) east += 360
  const [x0, y0] = projectWorldShifted(west, view.lat[1])
  const [x1, y1] = projectWorldShifted(east, view.lat[0])
  return { x0, y0, x1, y1, west, east }
}
const inBox = (box, [x, y], margin = 0) => x >= box.x0 - margin && x <= box.x1 + margin && y >= box.y0 - margin && y <= box.y1 + margin

function worldMapProblems(figure) {
  const problems = []
  const box = worldBox(figure.view)
  if (figure.view && (box.west < WORLD_PROJECTION.west || box.east > WORLD_PROJECTION.east)) {
    problems.push(`表示範囲 ${JSON.stringify(figure.view.lon)} が地図のふち（西経25.5度〜西経10.5度）の外にかかり、陸がかけない`)
  }
  for (const arrow of figure.arrows ?? []) {
    if (!Array.isArray(arrow.path) || arrow.path.length < 2) {
      problems.push('矢印の点が2つより少ない')
      continue
    }
    const { points } = projectWorldPath(arrow.path, figure.view)
    if (!points.some((point) => inBox(box, point))) problems.push(`矢印 ${JSON.stringify(arrow.path)} が地図の外`)
  }
  for (const label of figure.labels ?? []) if (!inBox(box, projectWorld(label.lon, label.lat), 2)) problems.push(`文字「${label.text}」が地図の外`)
  for (const point of figure.points ?? []) if (!inBox(box, projectWorld(point.lon, point.lat), 2)) problems.push(`点「${point.label ?? point.text ?? ''}」(${point.lon}, ${point.lat}) が地図の外`)
  for (const code of [...Object.keys(figure.fills ?? {}), ...Object.keys(figure.marks ?? {})]) if (!COUNTRY_CODES.has(code)) problems.push(`国 ${code} が地図にない`)
  return problems
}

// ── 日本地図 ─────────────────────────────────────────────────────────
// 範囲を決めた日本地図（view）は、南西諸島の囲みを出さない。囲みの範囲（北緯30度より南の沖縄・奄美など）の点・文字・矢印は
// 島の形がかけないので置かない（2026-12-09、与那国島・沖縄県の点が日本海の上に出ていた）。南西諸島を出す図は、範囲を決めずに
// 全体の地図（囲みつき）にするか、世界地図にする。
function inJapanInsetArea(lon, lat) {
  const { inset, main } = JAPAN_PROJECTION
  return lat < main.lat0 && lon >= inset.lon0 && lon <= inset.lon1 && lat >= inset.lat0
}
function japanMapProblems(figure) {
  const problems = []
  if (figure.view) {
    const places = [
      ...(figure.points ?? []).map((point) => [point.lon, point.lat, `点「${point.label ?? point.text ?? ''}」`]),
      ...(figure.labels ?? []).map((label) => [label.lon, label.lat, `文字「${label.text}」`]),
    ]
    const arrowPoints = (figure.arrows ?? []).flatMap((arrow) => arrow.path.map(([lon, lat]) => [lon, lat, '矢印の点']))
    for (const [lon, lat, name] of [...places, ...arrowPoints]) if (inJapanInsetArea(lon, lat)) problems.push(`範囲を決めた日本地図に、南西諸島の囲みの範囲の${name}(${lon}, ${lat}) がある`)
    const [x0, y0] = projectJapanMain(figure.view.lon[0], figure.view.lat[1])
    const [x1, y1] = projectJapanMain(figure.view.lon[1], figure.view.lat[0])
    const inside = ([lon, lat]) => {
      const [x, y] = projectJapanMain(lon, lat)
      return x >= x0 - 2 && x <= x1 + 2 && y >= y0 - 2 && y <= y1 + 2
    }
    for (const [lon, lat, name] of places) if (!inJapanInsetArea(lon, lat) && !inside([lon, lat])) problems.push(`${name}(${lon}, ${lat}) が地図の外`)
    // 矢印は、地図の外から入ってくる（季節風など）ことがあるので、点の1つ以上が地図の中にあればよい。
    for (const arrow of figure.arrows ?? []) if (!arrow.path.some(inside)) problems.push(`矢印 ${JSON.stringify(arrow.path)} が地図の外`)
  }
  return problems
}

// ── 雨温図 ─────────────────────────────────────────────────────────
// 題に気候区の名前を書いた雨温図は、地点の平年値をケッペンの区分の決まりに当てはめた気候区と一致する
// （2026-12-09、マナオスは最少雨月が56mmで熱帯モンスーン気候、ヤクーツクは冬の最少雨月が夏の最多雨月の10分の1をこえて
// 冷帯湿潤気候になるのに、熱帯雨林気候・冷帯冬季少雨気候の例にしていた）。
export function koppenOf({ temp, rain }) {
  const months = [...Array(12).keys()]
  const mean = temp.reduce((sum, value) => sum + value, 0) / 12
  const total = rain.reduce((sum, value) => sum + value, 0)
  const north = temp[6] >= temp[0]
  const summer = north ? [3, 4, 5, 6, 7, 8] : [9, 10, 11, 0, 1, 2]
  const winter = months.filter((month) => !summer.includes(month))
  const summerRain = summer.reduce((sum, month) => sum + rain[month], 0)
  const winterRain = total - summerRain
  const limit = summerRain >= 0.7 * total ? 20 * mean + 280 : winterRain >= 0.7 * total ? 20 * mean : 20 * mean + 140
  const warmest = Math.max(...temp)
  const coldest = Math.min(...temp)
  if (warmest < 10) return warmest < 0 ? '氷雪' : 'ツンドラ'
  if (total < limit) return total < limit / 2 ? '砂漠' : 'ステップ'
  const summerMin = Math.min(...summer.map((month) => rain[month]))
  const summerMax = Math.max(...summer.map((month) => rain[month]))
  const winterMin = Math.min(...winter.map((month) => rain[month]))
  const winterMax = Math.max(...winter.map((month) => rain[month]))
  const drySummer = summerMin < 40 && summerMin < winterMax / 3
  const dryWinter = winterMin < summerMax / 10
  if (coldest >= 18) {
    const driest = Math.min(...rain)
    if (driest >= 60) return '熱帯雨林'
    return driest >= 100 - total / 25 ? '熱帯モンスーン' : 'サバナ'
  }
  if (coldest >= -3) return drySummer ? '地中海性' : dryWinter ? '温暖冬季少雨' : warmest >= 22 ? '温暖湿潤' : '西岸海洋性'
  return dryWinter ? '冷帯冬季少雨' : '冷帯湿潤'
}
const CLIMATE_NAMES = ['熱帯雨林', '熱帯モンスーン', 'サバナ', '砂漠', 'ステップ', '地中海性', '温暖冬季少雨', '温暖湿潤', '西岸海洋性', '冷帯冬季少雨', '冷帯湿潤', 'ツンドラ', '氷雪']
function climateProblems(figure) {
  const station = CLIMATE_STATIONS[figure.station]
  if (!station) return [`雨温図の地点 ${figure.station} がない`]
  const named = CLIMATE_NAMES.find((name) => (figure.caption ?? '').includes(`${name}気候`))
  const computed = koppenOf(station)
  return named && named !== computed ? [`題は「${named}気候」だが、${station.label}の平年値は「${computed}気候」になる`] : []
}

// ── 割合・折れ線・時期の帯・年表・地形図・図解・表 ─────────────────────
function ratioProblems(figure) {
  // 単位が％（書かないときも％）の割合は、合計が100（四捨五入のずれは±1.5まで）。人数・比率などの単位の図は数えない。
  if (figure.unit !== undefined && !['％', '%'].includes(figure.unit)) return []
  return (figure.rows ?? []).flatMap((row) => {
    const sum = row.parts.reduce((total, [, value]) => total + Number(value), 0)
    return Math.abs(sum - 100) > 1.5 ? [`割合「${row.label}」の合計が ${Math.round(sum * 10) / 10}％`] : []
  })
}
function linesProblems(figure) {
  const y = figure.y ?? {}
  return (figure.series ?? []).flatMap((series) => [
    ...series.points.flatMap(([x], index) => (index && x <= series.points[index - 1][0] ? [`折れ線「${series.name}」の横軸が左から右へ並んでいない`] : [])),
    ...series.points.flatMap(([, value]) => ((y.min !== undefined && value < y.min) || (y.max !== undefined && value > y.max) ? [`折れ線「${series.name}」の値 ${value} が縦軸の外`] : [])),
  ])
}
function periodsProblems(figure) {
  // 帯の始まり＜終わり、同じ段の帯が重ならない。名前を書かない帯（quiet）は、しるし（marks）で名前を示す。
  // 段のはしの帯（前後の時代を少しだけ見せる帯）は、名前がなくてよい（2026-12-09、大正・平成・令和の帯に名前がなかった）。
  const problems = []
  const marks = figure.rows.flatMap((row) => row.marks ?? [])
  for (const row of figure.rows) {
    const bands = row.bands ?? []
    bands.forEach((band, index) => {
      if (band.from >= band.to) problems.push(`帯「${band.text}」の始まりが終わりより後`)
      if (index && bands[index - 1].to > band.from) problems.push(`帯「${band.text}」が前の帯と重なる`)
      const atEdge = band.from <= row.from || band.to >= row.to
      if (band.quiet && !atEdge && !marks.some((mark) => mark.at >= band.from && mark.at <= band.to)) problems.push(`帯「${band.text}」に名前もしるしもない`)
    })
  }
  return problems
}
const exactYear = (text) => {
  const match = String(text).match(/^(紀元前)?(\d{3,4})年(\d{1,2}月(\d{1,2}日)?)?(〜\d{1,4}年?)?$/)
  return match ? (match[1] ? -Number(match[2]) : Number(match[2])) : null
}
function timelineProblems(figure) {
  // 年がはっきりした行（「1868年」「1950年6月」「1858〜59年」など。「〜年代」「〜世紀」「ごろ」はのぞく）は、古い順に並ぶ。
  return (figure.groups ?? []).flatMap((group) => {
    let previous = null
    const problems = []
    for (const [when] of group.events ?? []) {
      const year = exactYear(when)
      if (year === null) continue
      if (previous !== null && year < previous) problems.push(`年表の「${when}」が前の年より古い`)
      previous = year
    }
    return problems
  })
}
function topomapProblems(figure) {
  // 海（sea）は多角形の並び。1つの多角形をそのまま書くと、図が描けない。
  return (figure.sea ?? []).flatMap((polygon, index) => (Array.isArray(polygon) && polygon.every((point) => Array.isArray(point) && point.length === 2) ? [] : [`地形図の海 ${index + 1} が多角形（[x, y] の並び）でない`]))
}
function diagramProblems(figure) {
  // 中身を図のデータで渡す図解は、そのデータがそろっている（2026-12-09、四分割の図の軸に undefined と出ていた）。
  if (figure.name === 'quadrant' && !(figure.x?.label && figure.y?.label)) return ['四分割の図に、たて・横の軸（x・y の label）がない']
  return []
}
function tableProblems(figure) {
  const columns = figure.columns?.length
  return (figure.rows ?? []).flatMap((row, index) => (columns && row.length !== columns ? [`表の${index + 1}行目のますの数（${row.length}）が列の数（${columns}）とちがう`] : []))
}

const CHECKS = Object.freeze({
  worldMap: worldMapProblems,
  japanMap: japanMapProblems,
  climate: climateProblems,
  ratio: ratioProblems,
  lines: linesProblems,
  periods: periodsProblems,
  timeline: timelineProblems,
  topomap: topomapProblems,
  diagram: diagramProblems,
  table: tableProblems,
})

/** 社会の全部の図の誤り（場所つきの文）。 */
export function socialFigureProblems(figures = socialFigures()) {
  return figures.flatMap((item) => (CHECKS[item.type]?.(item.figure) ?? []).map((problem) => `${item.where.join('・')}［${item.type}］ ${problem}`))
}

/** 見直しの台帳に、今の地図・グラフ・図解の指紋がすべてあるか。 */
export function figureReviewProblems(figures = socialFigures()) {
  const ledger = JSON.parse(readFileSync(REVIEW_LEDGER, 'utf8'))
  const reviewed = new Set(Object.keys(ledger.reviewed))
  return figures
    .filter((item) => VISUAL_TYPES.includes(item.type) && !reviewed.has(item.key))
    .map((item) => `${item.where.join('・')}［${item.type}］ の図が見直しの台帳にない（描いた画像で見直してから --stamp する）`)
}

function stamp(figures) {
  const reviewed = {}
  for (const item of figures.filter((entry) => VISUAL_TYPES.includes(entry.type)).sort((a, b) => a.where[0].localeCompare(b.where[0]))) {
    reviewed[item.key] = `${item.type} ${item.where.join('・')}`
  }
  const ledger = {
    request: 'requests/2026-12-09-social-figure-check.json',
    note: '社会の地図・グラフ・図解を、描いた画像で1枚ずつ見直した図の指紋。図を足したり変えたりしたら、描いて見直してから --stamp する。',
    count: Object.keys(reviewed).length,
    reviewed,
  }
  writeFileSync(REVIEW_LEDGER, `${JSON.stringify(ledger, null, 2)}\n`)
  return ledger.count
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const figures = socialFigures()
  if (process.argv.includes('--stamp')) {
    console.log(`見直しの台帳に ${stamp(figures)} 枚の指紋を押した → ${path.relative(ROOT, REVIEW_LEDGER)}`)
  } else {
    const problems = [...socialFigureProblems(figures), ...figureReviewProblems(figures)]
    const counts = {}
    for (const item of figures) counts[item.type] = (counts[item.type] ?? 0) + 1
    console.log(`社会の図 ${figures.length}枚（${Object.entries(counts).map(([type, count]) => `${type} ${count}`).join('・')}）`)
    for (const problem of problems) console.log(`❌ ${problem}`)
    console.log(problems.length ? `誤り ${problems.length}件` : '✅ 誤りなし')
    process.exitCode = problems.length ? 1 : 0
  }
}
