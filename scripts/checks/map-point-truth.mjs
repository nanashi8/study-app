#!/usr/bin/env node
// 社会の地図に置いた点・名前・矢印・範囲の座標が、名前の場所と合っているかの検査（requests/2026-12-28-reread-leftovers.json）。
//
//   1. 座標の全件を、図の題・問いと照らして読んだ記録（docs/audits/map-point-truth.json）に、指紋があること。
//   2. 名前のつく場所は、地図帳の経度・緯度の表（REAL_PLACES）から、決めた度数より離れていないこと。
//
//   node scripts/checks/map-point-truth.mjs            … 検査
//   node scripts/checks/map-point-truth.mjs --list     … 読んでいない座標を、図の場所といっしょに書き出す
//   node scripts/checks/map-point-truth.mjs --stamp    … 読んで（描いて）確かめたあとで、今の全件を記録する
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { socialFigures } from './social-figure-check.mjs'

export const MAP_POINT_LEDGER_PATH = new URL('../../docs/audits/map-point-truth.json', import.meta.url)

// 名前 → [経度, 緯度, 許す差（度）]。点で置く町・遺跡・島は小さく、山脈・海・大陸など広いものは名前の置き場所の幅だけ広くする。
export const REAL_PLACES = {
  札幌: [141.35, 43.06, 0.3], 旭川: [142.37, 43.77, 0.3], 釧路: [144.38, 42.98, 0.3], 根室: [145.58, 43.33, 0.3], 稚内: [141.67, 45.42, 0.3],
  網走: [144.27, 44.02, 0.3], 登別: [141.11, 42.41, 0.3], 函館: [140.73, 41.77, 0.3], 松前: [140.11, 41.43, 0.3], 富良野: [142.38, 43.34, 0.3],
  知床: [145.1, 44.1, 0.5], 秋田: [140.1, 39.72, 0.3], 酒田: [139.84, 38.91, 0.3], 平泉: [141.11, 38.99, 0.3], 気仙沼: [141.57, 38.91, 0.3],
  釜石: [141.89, 39.28, 0.3], 宮古: [141.96, 39.64, 0.3], 福島第一原子力発電所: [141.03, 37.42, 0.3], 水戸: [140.47, 36.37, 0.3], 新潟: [139.04, 37.9, 0.3],
  東京: [139.75, 35.68, 0.4], 江戸: [139.75, 35.68, 0.4], 横浜: [139.64, 35.44, 0.3], '神奈川（横浜）': [139.64, 35.44, 0.3], 鎌倉: [139.55, 35.32, 0.3],
  浦賀: [139.72, 35.24, 0.3], 下田: [138.95, 34.68, 0.3], 岩宿遺跡: [139.29, 36.4, 0.3], 富岡製糸場: [138.89, 36.26, 0.3], 足尾銅山: [139.44, 36.64, 0.3],
  諏訪: [138.11, 36.04, 0.3], 静岡: [138.38, 34.98, 0.3], 登呂遺跡: [138.41, 34.96, 0.3], 松本: [137.97, 36.24, 0.3], 金沢: [136.65, 36.56, 0.3],
  輪島市: [136.9, 37.39, 0.3], 高岡市: [137.03, 36.75, 0.3], 鯖江市: [136.18, 35.96, 0.3], 桶狭間: [136.97, 35.05, 0.3], 長篠: [137.56, 34.92, 0.3],
  安土城: [136.14, 35.16, 0.3], 本能寺: [135.75, 35.01, 0.3], 平城京: [135.8, 34.69, 0.3], 飛鳥: [135.82, 34.47, 0.3], 法隆寺: [135.73, 34.61, 0.1],
  大阪: [135.5, 34.69, 0.3], 大坂: [135.5, 34.69, 0.3], 東大阪市: [135.6, 34.68, 0.3], 尼崎市: [135.41, 34.73, 0.3], 泉北ニュータウン: [135.5, 34.49, 0.3],
  神戸: [135.19, 34.69, 0.3], '兵庫（神戸）': [135.19, 34.69, 0.3], 大輪田泊: [135.18, 34.67, 0.3], 明石市: [135, 34.65, 0.3], 潮岬: [135.76, 33.44, 0.3],
  広島: [132.46, 34.39, 0.3], 松江: [133.05, 35.47, 0.3], 石見: [132.44, 35.11, 0.4], 高松: [134.05, 34.34, 0.3], 屋島: [134.1, 34.36, 0.3],
  高知: [133.53, 33.56, 0.3], 新居浜: [133.28, 33.96, 0.2], 周南: [131.81, 34.05, 0.2], 志賀島: [130.3, 33.67, 0.3], 板付遺跡: [130.45, 33.57, 0.3],
  大宰府: [130.52, 33.51, 0.3], 菜畑遺跡: [129.96, 33.45, 0.3], 長崎: [129.87, 32.75, 0.3], 平戸: [129.55, 33.37, 0.3], 雲仙岳: [130.29, 32.76, 0.3],
  阿蘇山: [131.1, 32.88, 0.3], 桜島: [130.66, 31.58, 0.3], 種子島: [130.99, 30.6, 0.4], 那覇: [127.68, 26.21, 0.3],
  多賀城: [141, 38.3, 0.2], 胆沢城: [141.14, 39.18, 0.2], 志波城: [141.11, 39.69, 0.1], 沖ノ鳥島: [136.08, 20.42, 0.5],
  竹島: [131.87, 37.24, 0.4], 尖閣諸島: [123.5, 25.75, 0.6], 択捉島: [148.1, 45.2, 0.8], 対馬: [129.3, 34.4, 0.4], 隠岐: [133.25, 36.2, 0.4],
  旅順: [121.24, 38.81, 0.5], 大連: [121.6, 38.92, 0.5], 膠州湾: [120.25, 36.1, 0.4], 青島: [120.35, 36.07, 0.5], 遼東半島: [122.5, 40, 1],
  山東半島: [120.5, 36.8, 1.5], 重慶: [106.55, 29.56, 0.7], 長安: [108.94, 34.27, 0.7], 盧溝橋: [116.21, 39.85, 0.7], 柳条湖: [123.45, 41.8, 0.7],
  奉天: [123.43, 41.8, 0.7], ソウル: [126.98, 37.57, 0.6], 漢城: [126.98, 37.57, 0.6], 台湾: [121, 23.7, 1.2], 九龍半島: [114.17, 22.32, 0.6],
  真珠湾: [-157.95, 21.36, 1.5], ニューヨーク: [-74, 40.71, 1.5], ロサンゼルス: [-118.24, 34.05, 1.5], ロンドン: [-0.13, 51.5, 1.5], アユタヤ: [100.57, 14.35, 1],
  カリブ海: [-72, 15, 6], ペルシア湾: [51.5, 27, 3],
}

const nameOf = (item) => String(item.text ?? item.label ?? item.name ?? '')

/** 地図に置いた座標の全件。[{ key, name, lon, lat, path, where, kind }] */
export function mapCoordinates(figures = socialFigures()) {
  const out = []
  const walk = (value, base, kind) => {
    if (!value || typeof value !== 'object') return
    if (Array.isArray(value)) {
      for (const item of value) walk(item, base, kind)
      return
    }
    if (typeof value.lon === 'number') out.push({ ...base, kind, name: nameOf(value), label: String(value.label ?? ''), lon: value.lon, lat: value.lat })
    if (Array.isArray(value.path)) out.push({ ...base, kind, name: nameOf(value), label: '', path: value.path })
    for (const [key, child] of Object.entries(value)) if (key !== 'path') walk(child, base, key)
  }
  for (const item of figures) walk(item.figure, { where: item.where[0], caption: item.figure.caption ?? '', type: item.type, wide: !item.figure.view }, item.type)
  for (const item of out) {
    const place = item.path ? JSON.stringify(item.path) : `${item.lon},${item.lat}`
    // 名前のない点・記号だけの点は、図の題が変わると別の場所を指すので、題も指紋に入れる。
    const scope = item.name && !/^[A-Z]$/.test(item.name) ? '' : item.caption
    item.key = createHash('sha1').update([item.type, item.kind, item.label, item.name, scope, place].join('|')).digest('hex').slice(0, 12)
  }
  return out
}

/** 名前の場所の表の行。「神戸（…）」「鹿児島：…」のような説明つきの名前は、頭の地名で引く。 */
export function realPlaceOf(name) {
  if (Object.hasOwn(REAL_PLACES, name)) return name
  const head = name.split(/[（：・]/u)[0]
  return Object.hasOwn(REAL_PLACES, head) ? head : null
}

export function mapPointProblems(items = mapCoordinates(), ledger = readMapPointLedger()) {
  const problems = []
  const used = new Set()
  for (const item of items) {
    if (!ledger.read[item.key]) problems.push(`${item.where}：${item.kind}「${item.name}」${item.path ? JSON.stringify(item.path) : `${item.lon},${item.lat}`} を読んだ記録がない`)
    if (item.path) continue
    const place = realPlaceOf(item.name)
    if (!place) continue
    used.add(place)
    const [lon, lat, allowed] = REAL_PLACES[place]
    const gap = Math.max(Math.abs(item.lon - lon), Math.abs(item.lat - lat))
    // labels は、印の横に置く名前の文字なので、図の広さに合わせて離れてよい（印そのものは points・marks で確かめる）。
    const beside = item.kind === 'labels' ? (item.wide ? 12 : 3) : 0
    if (gap > allowed + beside) problems.push(`${item.where}：「${item.name}」が ${item.lon},${item.lat} にある（${place} は ${lon},${lat}。${gap.toFixed(2)}度ずれ）`)
  }
  for (const place of Object.keys(REAL_PLACES)) if (!used.has(place)) problems.push(`場所の表の「${place}」を使う地図がない`)
  return problems
}

export const readMapPointLedger = () => (existsSync(MAP_POINT_LEDGER_PATH) ? JSON.parse(readFileSync(MAP_POINT_LEDGER_PATH, 'utf8')) : { read: {} })

function main() {
  const items = mapCoordinates()
  const kinds = new Map(items.map((item) => [item.key, item.where]))
  if (process.argv.includes('--stamp')) {
    const ledger = {
      note: '社会の地図の座標を、名前の場所・図の題と照らして読んだ記録。図を変えたら描いて見てから node scripts/checks/map-point-truth.mjs --stamp',
      count: kinds.size,
      read: Object.fromEntries([...kinds].sort(([a], [b]) => (a < b ? -1 : 1))),
    }
    writeFileSync(MAP_POINT_LEDGER_PATH, `${JSON.stringify(ledger, null, 1)}\n`)
    console.log(`記録した：座標 ${items.length}か所・${kinds.size}種`)
    return
  }
  const problems = mapPointProblems(items)
  console.log(`地図の座標 ${items.length}か所・${kinds.size}種。名前の場所の表と照らしたもの ${items.filter((item) => !item.path && realPlaceOf(item.name)).length}か所（${Object.keys(REAL_PLACES).length}地名）`)
  const limit = process.argv.includes('--list') ? problems.length : 40
  for (const problem of problems.slice(0, limit)) console.log(`❌ ${problem}`)
  if (problems.length) {
    console.log(`問題 ${problems.length}件`)
    process.exitCode = 1
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main()
