// 一覧を確認の見え方（しぼり込み・見方・隠した行・表示件数・開いた項目・スクロール位置）を、
// 出入りしても、アプリを閉じても続きから見られるよう、端末に保存する（2026-12-09）。
// 学習の記録（ストアの persist）とは別の名前で保存し、進捗コード・同期には載せない。
// 元に戻すのは、しぼり込み・並び替え・「一覧を再表示」などの操作をしたときだけ（その操作の結果を保存する）。
import { createAppStorage } from './appStorage.js'

export const CATALOG_MEMORY_NAME = 'eigo-quest-catalog-views'
// 保存しておく一覧の数の上限。古く使ったものから捨てる。
export const CATALOG_MEMORY_LIMIT = 300

// 一覧を確認のある画面と、画面の params のうち保存する値。
// identity は「どの一覧か」を決める値（同じ画面でも長文・漢文の種類ごとに別に保つ）。
// keys は見え方の値。「学ぶ／一覧を確認」の切替（view）は保存しない（教材に入ったら学ぶ画面から）。
// recordList: で始まる値（共通の一覧 NormalLearningRecordList の切替・隠した行・表示件数）は全画面で保存する。
export const CATALOG_SCREENS = Object.freeze({
  phrases: { identity: [], keys: ['kind', 'query', 'levelFilter', 'familyFilter', 'filtersOpen'] },
  kotenList: { identity: [], keys: ['category', 'filtersOpen', 'groupType', 'openGroup'] },
  kotenGrammar: { identity: [], keys: ['category', 'query', 'openId', 'filtersOpen', 'system', 'systemRow'] },
  kotenCulture: { identity: [], keys: ['category', 'query', 'openId', 'filtersOpen'] },
  kanbunCatalog: {
    identity: ['domain'],
    keys: ['level', 'category', 'query', 'filtersOpen', 'openId', 'groupType', 'openGroup', 'system', 'systemRow'],
  },
  kokugoVocab: { identity: ['domain'], keys: ['level', 'query', 'openId', 'filtersOpen'] },
  socialHome: { identity: [], keys: ['catalogBook', 'query', 'openId', 'filtersOpen'] },
  scienceHome: { identity: [], keys: ['catalogBook', 'query', 'openId', 'filtersOpen'] },
  roots: { identity: [], keys: ['status', 'family', 'query', 'visible', 'filtersOpen', 'scopeOpen'] },
  readingPrep: { identity: ['passageId'], keys: ['listTab'] },
  basicReadingPrep: { identity: ['passageId'], keys: ['listTab'] },
  // 英単語（級・10分野・単語帳）と18教材の記録は、一覧の部品が自分で見え方を持つ（rememberCatalog を直接使う）。
  // 画面の params からは、共通の一覧の値（recordList:）だけを保存する。
  vocabDecks: { identity: ['levelId', 'field', 'wordBookId'], keys: [] },
  myLearning: { identity: ['contentId', 'catalogView'], keys: [] },
})

const RECORD_LIST_PREFIX = 'recordList:'
// 一覧の表示（params.view）がこの値のとき、main のスクロール位置を「中断した場所」として保つ。
export const LIST_VIEW = 'list'

let entries = {}
let order = []
let storage = null
let loaded = false
let loading = null

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

// 隠した行の Set を、保存できる形と往復させる。
export function encodeCatalogValue(value) {
  if (value instanceof Set) return { $set: [...value].map(encodeCatalogValue) }
  if (Array.isArray(value)) return value.map(encodeCatalogValue)
  if (isRecord(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, encodeCatalogValue(item)]))
  return value
}

export function decodeCatalogValue(value) {
  if (Array.isArray(value)) return value.map(decodeCatalogValue)
  if (isRecord(value)) {
    if (Array.isArray(value.$set) && Object.keys(value).length === 1) return new Set(value.$set.map(decodeCatalogValue))
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, decodeCatalogValue(item)]))
  }
  return value
}

function schedule() {
  if (!storage || !loaded) return
  // 変わったらすぐ書く。まとめて書くと、書く前にページを閉じた・読み直したときに見え方が消える（2026-12-09 に試して戻した）。
  storage.setItem(CATALOG_MEMORY_NAME, { entries, order })
}

/** すぐ書いているので、何もしない（テストから呼ぶ）。 */
export const flushCatalogMemory = () => {}

/** 端末の保存先から読み戻す（起動時に1回）。テストでは保存先を差し替える。 */
export function loadCatalogMemory(nextStorage = createAppStorage()) {
  storage = nextStorage
  loaded = false
  loading = Promise.resolve()
    .then(() => storage.getItem(CATALOG_MEMORY_NAME))
    .catch(() => null)
    .then((saved) => {
      // 読み戻す前にこの起動で保存した見え方は、読み戻したものより新しいので上書きしない。
      const savedEntries = isRecord(saved?.entries) ? saved.entries : {}
      const savedOrder = Array.isArray(saved?.order) ? saved.order.filter((key) => typeof key === 'string' && isRecord(savedEntries[key])) : []
      // 起動してすぐ前の画面へ戻したとき（lib/sessionResume.js）は、しぼり込みなど（params）だけが先に書かれている。
      // 同じ一覧の残り（中断した場所・隠した行）は、読み戻したものを使う。
      const newer = Object.entries(entries).map(([key, value]) => [
        key, isRecord(value) && isRecord(savedEntries[key]) ? { ...savedEntries[key], ...value } : value,
      ])
      entries = { ...savedEntries, ...Object.fromEntries(newer) }
      order = [...savedOrder.filter((key) => !order.includes(key)), ...order].slice(-CATALOG_MEMORY_LIMIT)
      entries = Object.fromEntries(order.map((key) => [key, entries[key]]))
      loaded = true
      schedule()
    })
  return loading
}

export const catalogMemoryReady = () => loading ?? Promise.resolve()

/** いま持っている見え方を空にする（テスト用）。 */
export function resetCatalogMemory() {
  entries = {}
  order = []
  storage = null
  loaded = false
  loading = null
}

/** 一覧の見え方を保存する。value は JSON にできる値（Set は中で変換する）。 */
export function rememberCatalog(key, value) {
  if (typeof key !== 'string' || !key) return
  entries = { ...entries, [key]: encodeCatalogValue(value) }
  order = [...order.filter((item) => item !== key), key]
  if (order.length > CATALOG_MEMORY_LIMIT) {
    const dropped = order.slice(0, order.length - CATALOG_MEMORY_LIMIT)
    order = order.slice(-CATALOG_MEMORY_LIMIT)
    entries = Object.fromEntries(Object.entries(entries).filter(([item]) => !dropped.includes(item)))
  }
  schedule()
}

/** 保存した見え方を読み戻す。無ければ null。 */
export function recallCatalog(key) {
  const value = entries[key]
  return value === undefined ? null : decodeCatalogValue(value)
}

// 一つの値だけを書き換える（スクロール位置のように、ほかの値と別に動くもの）。
function rememberPart(key, part, value) {
  const current = recallCatalog(key)
  rememberCatalog(key, { ...(isRecord(current) ? current : {}), [part]: value })
}

/** 画面の一覧を見分ける名前。一覧を確認のない画面は null。 */
export function catalogScreenKey(screen, params = {}) {
  const config = CATALOG_SCREENS[screen]
  if (!config) return null
  const identity = config.identity
    .map((name) => (typeof params?.[name] === 'string' || typeof params?.[name] === 'number' ? `${name}=${params[name]}` : ''))
    .join('&')
  return `screen:${screen}?${identity}`
}

/** params のうち、保存する見え方の値だけを取り出す。 */
export function catalogParamsOf(screen, params = {}) {
  const config = CATALOG_SCREENS[screen]
  if (!config || !isRecord(params)) return {}
  const picked = {}
  for (const [name, value] of Object.entries(params)) {
    if (value === undefined) continue
    if (config.keys.includes(name) || name.startsWith(RECORD_LIST_PREFIX)) picked[name] = value
  }
  return picked
}

/** 画面の見え方を保存する（params が変わるたびに呼ぶ）。スクロール位置は残す。 */
export function rememberScreenCatalog(screen, params) {
  const key = catalogScreenKey(screen, params)
  if (!key) return
  const current = recallCatalog(key)
  const next = { ...(isRecord(current) ? current : {}), params: catalogParamsOf(screen, params) }
  // 変わっていなければ書かない（params は一覧と関係のない値でも変わる）。
  if (JSON.stringify(encodeCatalogValue(next)) === JSON.stringify(entries[key] ?? null)) return
  rememberCatalog(key, next)
}

/**
 * 新しく開く画面へ、保存した見え方を補う。開く操作が渡した値（一覧の表示・選んだ分野など）が優先。
 * 一覧を確認のない画面・保存のない一覧はそのまま返す。
 */
export function withRememberedCatalog(destination) {
  const key = catalogScreenKey(destination?.screen, destination?.params)
  if (!key) return destination
  const saved = recallCatalog(key)
  if (!isRecord(saved?.params) || !Object.keys(saved.params).length) return destination
  return { ...destination, params: { ...saved.params, ...(destination.params ?? {}) } }
}

// 中断した場所の形。top は main の位置、areas は画面の中で自分で動く欄（data-return-scroll）の位置。
function normalizePlace(place) {
  const value = typeof place === 'number' ? { top: place } : place
  if (!isRecord(value)) return null
  const top = Math.max(0, Math.round(Number(value.top) || 0))
  const areas = {}
  if (isRecord(value.areas)) {
    for (const [name, areaTop] of Object.entries(value.areas)) {
      if (Number.isFinite(areaTop)) areas[name] = Math.max(0, Math.round(areaTop))
    }
  }
  return Object.keys(areas).length ? { top, areas } : { top }
}

/** 一覧（params.view が list）の中断した場所を保存する。place は main の位置（数）か { top, areas }。 */
export function rememberCatalogScroll(screen, params, place) {
  const key = catalogScreenKey(screen, params)
  const value = normalizePlace(place)
  if (!key || params?.view !== LIST_VIEW || !value) return
  if (JSON.stringify(recallCatalog(key)?.place ?? null) === JSON.stringify(value)) return
  rememberPart(key, 'place', value)
}

/** 保存した中断した場所（{ top, areas }）。一覧の表示でなければ null。 */
export function recallCatalogScroll(screen, params) {
  const key = catalogScreenKey(screen, params)
  if (!key || params?.view !== LIST_VIEW) return null
  return normalizePlace(recallCatalog(key)?.place)
}

// ── 中断した場所の書き込みと戻し方 ──
// スクロールのたびに保存すると重いので、最後の位置を控えておき、少し止まったら・画面が変わる前に書く。
let pendingScroll = null
let scrollTimer = null
// 開いた一覧を置く位置。画面の中身（遅れて読み込む画面を含む）が描けるまで AppShell が置き直す。
let requestedTop = null

export function flushCatalogScroll() {
  if (scrollTimer) clearTimeout(scrollTimer)
  scrollTimer = null
  const pending = pendingScroll
  pendingScroll = null
  // 位置は書くときに読む（place に読む関数を渡したとき）。
  if (pending) rememberCatalogScroll(pending.screen, pending.params, typeof pending.top === 'function' ? pending.top() : pending.top)
}

/**
 * main がスクロールしたときに呼ぶ。一覧を置き直している間は控えない（置く前の位置で上書きしない）。
 * place は位置か、位置を読む関数（スクロールのたびに読まず、書くときに読む）。
 */
export function noteCatalogScroll(screen, params, place) {
  if (requestedTop !== null || params?.view !== LIST_VIEW || !catalogScreenKey(screen, params)) return
  pendingScroll = { screen, params, top: place }
  if (scrollTimer) clearTimeout(scrollTimer)
  scrollTimer = setTimeout(flushCatalogScroll, 250)
}

/** 次に描く一覧を、保存した中断した場所へ置くよう頼む（無ければ頼みを消す）。 */
export function requestCatalogScroll(screen, params) {
  requestedTop = recallCatalogScroll(screen, params)
  return requestedTop
}

/** 決まった位置（読み込み直す前の位置）へ置くよう頼む。置き直している間は、一覧の中断した場所を上書きしない。 */
export function requestScrollPlace(place) {
  requestedTop = place
}

export const requestedCatalogScroll = () => requestedTop

export function clearCatalogScrollRequest() {
  requestedTop = null
}
