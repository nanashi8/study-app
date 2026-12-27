// 読み込み直しで中断されても、開いていた画面の途中から続けられるようにする（2026-12-27）。
//
// 背景：新しい版への更新（lib/appUpdate.js）と、消えた部品の取り直し（lib/appRecovery.js・index.html）は、ページを読み込み直す。
// 前は、更新が戻る先に「読み込み直しを頼んだときのホームの名前」だけを控え、取り直しは何も控えていなかった。
//  ・通信が遅いと、頼んでから新しいページが届くまで前のページは動いたままで、その間に学習へ進んでもトップやホームへ戻された。
//  ・部品の取り直しは学習の途中でも起き、いつもトップへ戻された。
//  ・出題の並び・何枚目か・答えた分は画面の中だけにあり、同じ画面を開いても最初からになった。
// そこで、ページを離れる瞬間（pagehide）と裏へ回ったとき（端末がページを捨てることがある）に、開いている画面・範囲・戻る履歴と、
// 画面が useSessionState などで預けた途中の状態を sessionStorage に書き、読み込み直したページが読み戻す。
import { captureScreenPlace } from './screenScroll.js'

export const RESUME_KEY = 'sa-resume'
const FORMAT = 1

// ── 値の書き方 ──────────────────────────────────────────
// JSON にない値（undefined・Set・Map）は印をつけて書く。教材の項目（単語・問題）は id だけを書き、読み戻すときに新しい版の
// 教材から引く（全文を書くと入りきらず、直した中身も古いままになる）。

const isPlain = (value) => {
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

/** 書けない値（関数・部品など）があれば例外にする。lookup は id から教材の項目を引く関数。 */
export function encodeValue(value, lookup = null) {
  const encode = (item) => {
    if (item === undefined) return { $: 'undefined' }
    if (item === null || typeof item === 'string' || typeof item === 'boolean') return item
    if (typeof item === 'number') return Number.isFinite(item) ? item : { $: 'number', v: String(item) }
    if (typeof item !== 'object') throw new TypeError(`cannot keep ${typeof item}`)
    if (Array.isArray(item)) return item.map(encode)
    if (item instanceof Set) return { $: 'set', v: [...item].map(encode) }
    if (item instanceof Map) return { $: 'map', v: [...item].map(([key, entry]) => [encode(key), encode(entry)]) }
    if (!isPlain(item) || Object.hasOwn(item, '$') || Object.hasOwn(item, '$$typeof')) throw new TypeError('cannot keep this object')
    if (lookup && item.id != null && lookup(item.id) === item) return { $: 'item', v: item.id }
    return Object.fromEntries(Object.entries(item).map(([key, entry]) => [key, encode(entry)]))
  }
  return encode(value)
}

/** 新しい版の教材から消えた項目があれば例外にする（番号と答えがずれたまま続けない）。 */
export function decodeValue(value, lookup = null) {
  const decode = (item) => {
    if (item === null || typeof item !== 'object') return item
    if (Array.isArray(item)) return item.map(decode)
    if (item.$ === 'undefined') return undefined
    if (item.$ === 'number') return Number(item.v)
    if (item.$ === 'set') return new Set(item.v.map(decode))
    if (item.$ === 'map') return new Map(item.v.map(([key, entry]) => [decode(key), decode(entry)]))
    if (item.$ === 'item') {
      const found = lookup?.(item.v)
      if (!found) throw new Error('item is gone')
      return found
    }
    return Object.fromEntries(Object.entries(item).map(([key, entry]) => [key, decode(entry)]))
  }
  return decode(value)
}

// 始めたときの記録（全項目で数MBになる）は、そのあと変わった項目の「前の値」だけを書き、読み戻した記録に重ねる。
export function recordsBefore(start = {}, now = {}) {
  const before = {}
  for (const id of new Set([...Object.keys(start), ...Object.keys(now)])) {
    if (start[id] !== now[id]) before[id] = start[id] ?? null
  }
  return before
}
export function recordsAtStart(now = {}, before = {}) {
  const start = { ...now }
  for (const [id, entry] of Object.entries(before)) {
    if (entry === null) delete start[id]
    else start[id] = entry
  }
  return start
}

// 辞書などを開くあいだの退避（ストアの quizSession）。項目は id にして書き、画面が開いたときに引き直す。
const QUIZ_ITEM_FIELDS = ['deck', 'options']
export function packQuizSession(session) {
  if (!session) return null
  const packed = { ...session, itemIds: { ...session.itemIds } }
  for (const field of QUIZ_ITEM_FIELDS) {
    if (!Array.isArray(session[field])) continue
    packed.itemIds[field] = session[field].map((item) => item.id)
    delete packed[field]
  }
  return packed
}
/** 退避した続き。項目が1つでも引けなければ null（最初から始める）。 */
export function reviveQuizSession(session, lookup) {
  if (!session?.itemIds) return session ?? null
  const { itemIds, ...revived } = session
  for (const [field, ids] of Object.entries(itemIds)) {
    const items = ids.map((id) => lookup(id))
    if (items.some((item) => !item)) return null
    revived[field] = items
  }
  return revived
}

// ── 画面が預ける途中の状態 ──────────────────────────────
const live = new Map() // 名前 → いまの値を書く形にする関数
let itemLookup = null
let resumedPlace = null // 読み戻した画面の位置 { stack, place }
let resumed = null // 読み戻す途中の状態 { screen, stack, values, decoded }

export function setItemLookup(lookup) {
  itemLookup = lookup
}
export function clearItemLookup(lookup) {
  if (itemLookup === lookup) itemLookup = null
}

/** 途中の状態を預ける。返り値は外す関数。 */
export function keepSessionValue(name, write) {
  live.set(name, write)
  return () => {
    if (live.get(name) === write) live.delete(name)
  }
}
export const writeSessionValue = (value) => encodeValue(value, itemLookup)

/**
 * 読み戻す値。無ければ undefined（値そのものが undefined のときも { value } の形で返る）。
 * 全部をまとめて読み、1つでも読めなければ途中の状態はぜんぶ使わない。
 */
export function resumedSessionValue(name) {
  if (!resumed) return undefined
  if (!resumed.decoded) {
    try {
      resumed.decoded = decodeValue(resumed.values, itemLookup)
    } catch {
      resumed = null
      return undefined
    }
  }
  return Object.hasOwn(resumed.decoded, name) ? { value: resumed.decoded[name] } : undefined
}

/** 画面が開き終えた（あとから開く部品が古い値を拾わないようにする）。 */
export function settleResumedSession() {
  resumed = null
}

/** 読み戻した途中の状態で画面が開けなかったとき、捨てる。捨てるものがあれば true。 */
export function discardResumedSession() {
  const had = resumed !== null
  resumed = null
  return had
}

// ── 画面の位置 ──────────────────────────────────────
/** 読み込み直した画面を置く位置。画面の部品は遅れて読み込むので、届くまで AppShell が置き直す。 */
export const resumedScreenPlace = (stack) => (resumedPlace && resumedPlace.stack === stack ? resumedPlace.place : null)
/** 位置を置き終えた（利用者が動かした）。 */
export function settleResumedPlace() {
  resumedPlace = null
}

// ── 書く・読み戻す ──────────────────────────────────────
function sessionValues(state) {
  if (live.size) return { screen: state.screen, values: Object.fromEntries([...live].map(([name, write]) => [name, write()])) }
  // 読み戻した画面がまだ開き終えていないうちに、もう一度読み込み直しになったとき。
  return resumed ? { screen: resumed.screen, values: resumed.values } : null
}

/** いまの場所と途中の状態を書く。入りきらない・書けないときは、途中の状態、戻る履歴の順にあきらめる。 */
export function saveResume(store, storage) {
  const state = store.getState()
  const base = { format: FORMAT, screen: state.screen }
  const place = () => ({
    ...base,
    params: encodeValue(state.params ?? {}),
    stack: encodeValue(state.stack ?? []),
    // まだ置き直している間にもう一度読み込み直しになったら、置こうとしていた位置を残す。
    place: resumedScreenPlace(state.stack) ?? captureScreenPlace(),
    quizSession: encodeValue(packQuizSession(state.quizSession)),
  })
  const attempts = [
    () => ({ ...place(), session: sessionValues(state) }),
    place,
    () => ({ ...base, params: encodeValue(state.params ?? {}), stack: [] }),
  ]
  for (const attempt of attempts) {
    try {
      storage.setItem(RESUME_KEY, JSON.stringify(attempt()))
      return true
    } catch {
      // 次の書き方で試す。
    }
  }
  try {
    storage.removeItem(RESUME_KEY)
  } catch {
    // 一時保存を使えない端末では、続きから始められないだけ。
  }
  return false
}

/** 読み込み直しで開いたページか。アプリの読み込み直しは URL に r= をつける。端末が捨てたページの開き直しは reload になる。 */
export function isReloadedPage(env = globalThis) {
  if (/[?&]r=\d/.test(env.location?.search ?? '')) return true
  return env.performance?.getEntriesByType?.('navigation')?.[0]?.type === 'reload'
}

/** 控えを読む。読んだら消す（開けない控えで止まり続けない）。 */
export function takeResume(storage) {
  try {
    const raw = storage.getItem(RESUME_KEY)
    storage.removeItem(RESUME_KEY)
    const saved = JSON.parse(raw ?? 'null')
    if (saved?.format !== FORMAT || typeof saved.screen !== 'string' || !saved.screen) return null
    const stack = decodeValue(saved.stack)
    return {
      screen: saved.screen,
      params: decodeValue(saved.params) ?? {},
      stack: Array.isArray(stack) ? stack.filter((entry) => typeof entry?.screen === 'string') : [],
      place: saved.place ?? null,
      quizSession: decodeValue(saved.quizSession ?? null),
      session: saved.session?.screen === saved.screen ? saved.session : null,
    }
  } catch {
    return null
  }
}

/** 起動したとき：読み込み直しなら前の場所へ戻し、このあと離れるときに書くようにする。返り値は止める関数。 */
export function startSessionResume({ store, env = globalThis }) {
  const { document, sessionStorage: storage } = env
  const saved = takeResume(storage)
  if (saved && isReloadedPage(env)) {
    const { screen, params, stack, quizSession } = saved
    resumedPlace = saved.place ? { stack, place: { top: saved.place.top ?? 0, areas: saved.place.areas ?? {} } } : null
    resumed = saved.session ? { screen, stack, values: saved.session.values } : null
    store.setState({ screen, params, stack, quizSession })
  }
  // 開き終える前に別の画面へ移ったら、前の途中の状態は使わない。
  const unsubscribe = store.subscribe((state) => {
    if (resumed && (state.screen !== resumed.screen || state.stack !== resumed.stack)) resumed = null
  })
  const save = () => saveResume(store, storage)
  const onHidden = () => {
    if (document.visibilityState === 'hidden') save()
  }
  env.addEventListener('pagehide', save)
  document.addEventListener('visibilitychange', onHidden)
  return () => {
    unsubscribe()
    env.removeEventListener('pagehide', save)
    document.removeEventListener('visibilitychange', onHidden)
  }
}
