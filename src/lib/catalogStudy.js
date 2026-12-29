// 一覧を確認から開く暗記（2026-12-09、requests/2026-12-09-catalog-detail-to-study.json）。
// 一覧で行を押す・下部の「一覧｜暗記」で暗記を選ぶと、いまの一覧の並び（しぼり込み後・隠した行を除く）を
// 押した行（または画面に見えている先頭の行）から回す形で、その教材の暗記の画面を開く。
// 一覧へ戻ったとき（切替・戻る・暗記の完了のどれでも）は、暗記で答えた項目を一覧から隠し、見ていたカードの行を画面に出す。
// 答えたかどうかは、開いたときと戻ったときの学習の記録（一覧の行の memoryAt・memoryStatus）の差で決める。
import { findLearningContent } from './learningContentCore.js'
import { KOKUGO_VOCAB_DOMAINS } from '../data/kokugo-vocab/index.js'
import { learningContentCatalogLaunch, learningContentCatalogRows } from './learningContentCatalog.js'

// 暗記の画面がある教材。ほかの教材（長文・数学・演習など）の一覧は、行を押したときの今の動きのまま。
export const CATALOG_STUDY_CONTENTS = Object.freeze([
  'vocab', 'usage', 'etymology',
  'koten-vocab', 'koten-grammar', 'koten-culture',
  'kanbun-vocab', 'kanbun-grammar', 'kanbun-culture',
  'social-terms', 'science-terms',
  // 国語の語彙は、公開した分野だけ。
  ...KOKUGO_VOCAB_DOMAINS.map((domain) => domain.contentId),
])

export const catalogStudySupported = (contentId) => CATALOG_STUDY_CONTENTS.includes(contentId)

const knownIds = new Map()
/** その教材の暗記で開ける項目か（教材の項目にない、長文だけの表現などは開けない）。 */
export function catalogStudyKnows(contentId, id) {
  if (!catalogStudySupported(contentId)) return false
  if (!knownIds.has(contentId)) knownIds.set(contentId, new Set(contentOf(contentId)?.items.map((item) => item.id) ?? []))
  return knownIds.get(contentId).has(id)
}

// 開いている暗記（一覧の名前ごと）。画面を移るだけなので端末には保存しない（読み直すと入口から始まる）。
const sessions = new Map()
let sequence = 0

const contentOf = findLearningContent

// 行の学習の記録の指紋。答えると memoryAt（最後に学んだ時刻）か memoryStatus（覚えた・まだ）が変わる。
function memorySignatures(content, ids, progressState) {
  const wanted = new Set(ids)
  const items = content.items.filter((item) => wanted.has(item.id))
  const rows = learningContentCatalogRows({ ...content, items }, progressState, { now: Date.now() })
  return Object.fromEntries(rows.map((row) => [row.id, `${row.memoryAt ?? ''}|${row.memoryStatus ?? ''}`]))
}

/** 押した行から回した並び。押した行がなければ並びのまま。 */
export function rotateFrom(ids, startId) {
  const index = ids.indexOf(startId)
  return index > 0 ? [...ids.slice(index), ...ids.slice(0, index)] : [...ids]
}

/**
 * 暗記の画面を開く行き先。ids は一覧の並び、startId は始める行、listKey は一覧の名前（戻ったときに使う）、
 * back は戻り先（一覧の画面と params）。教材の項目にない id（長文だけの表現など）は除く。開けなければ null。
 */
export function catalogStudyLaunch({ contentId, ids, startId, listKey, back, progressState }) {
  const content = contentOf(contentId)
  if (!content || !catalogStudySupported(contentId)) return null
  const known = new Set(content.items.map((item) => item.id))
  const usable = ids.filter((id) => known.has(id))
  if (!usable.length || (startId && !known.has(startId))) return null
  const ordered = rotateFrom(usable, startId)
  const launch = learningContentCatalogLaunch(content, ordered.map((id) => ({ id })))
  if (!launch) return null
  sequence += 1
  const token = `${listKey}#${sequence}`
  sessions.set(listKey, {
    token,
    contentId,
    ids: ordered,
    before: progressState ? memorySignatures(content, ordered, progressState) : null,
    focusId: null,
  })
  return {
    screen: launch.screen,
    params: {
      ...launch.params,
      title: `${content.label}・一覧から暗記`,
      returnTo: back,
      catalogStudy: { token, listKey, contentId },
    },
  }
}

/** 暗記から一覧へ戻る前に、いま見ていたカードを控える（下部の「一覧｜暗記」の「一覧」）。 */
export function noteCatalogStudyFocus(listKey, itemId) {
  const session = sessions.get(listKey)
  if (session && typeof itemId === 'string') session.focusId = itemId
}

/**
 * 一覧に戻ったときに1回だけ呼ぶ。開いていた暗記があれば、答えた項目（記録が変わった項目）と、
 * 見ていたカード（控えがなければ、答えていない最初のカード）を返して、暗記を閉じる。なければ null。
 */
export function settleCatalogStudy(listKey, progressState) {
  const session = sessions.get(listKey)
  if (!session) return null
  sessions.delete(listKey)
  const content = contentOf(session.contentId)
  const after = session.before && content ? memorySignatures(content, session.ids, progressState) : {}
  const answered = session.before
    ? session.ids.filter((id) => after[id] !== undefined && after[id] !== session.before[id])
    : []
  const answeredSet = new Set(answered)
  const focusId = session.focusId && !answeredSet.has(session.focusId)
    ? session.focusId
    : session.ids.find((id) => !answeredSet.has(id)) ?? null
  return { answered, focusId }
}

/** 開いている暗記があるか（テスト用）。 */
export const openCatalogStudy = (listKey) => sessions.get(listKey) ?? null

/** いま画面の暗記カードが出している項目の id（CardSwipeRegion の data-card-swipe-item）。 */
export function currentStudyCardId() {
  if (typeof document === 'undefined') return null
  return document.querySelector('[data-card-swipe-item]')?.getAttribute('data-card-swipe-item') ?? null
}

/** 一覧で画面に見えている先頭の行の id（「暗記」に切り替えたとき、ここから始める）。 */
export function firstVisibleRowId(root = typeof document === 'undefined' ? null : document) {
  if (!root) return null
  const rows = [...root.querySelectorAll('[data-learning-record-item]')]
  const visible = rows.find((row) => {
    const rect = row.getBoundingClientRect()
    return rect.bottom > 60 && rect.top < (window.innerHeight || 0) && rect.right > 0 && rect.left < (window.innerWidth || Infinity)
  })
  return (visible ?? rows[0])?.getAttribute('data-learning-record-item') ?? null
}

/** 戻ったあと、見ていたカードの行を画面の真ん中に出す（行が描かれるまで少し待つ）。 */
export function revealCatalogRow(itemId, tries = 20) {
  if (typeof document === 'undefined' || !itemId) return
  const row = document.querySelector(`[data-learning-record-item="${CSS.escape(itemId)}"]`)
  if (row) {
    // 縦書きの一覧（国語）は横に送るので、横も真ん中へ。
    row.scrollIntoView({ block: 'center', inline: row.closest('[data-vertical-scroll]') ? 'center' : 'nearest' })
    return
  }
  if (tries > 0) requestAnimationFrame(() => revealCatalogRow(itemId, tries - 1))
}
