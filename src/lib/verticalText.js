import { createContext, useContext, useSyncExternalStore } from 'react'

// 国語の縦書き（requests/2026-12-28-kokugo-vertical-app.json・2026-12-29-kokugo-all-vertical.json）。
// 国語アプリ以下の全画面は、左へ続く縦書きに組み、上部メニューを右の列へ移す。
// 縦書きかどうかは「縦書きの欄（VerticalScroll）が出ているか」で決まる。欄が消えれば（ほかの教科の画面）上部メニューは上に戻る。

/** 縦書きの中で描いているか。記号や訓点のように、向きで組み方の変わる部品が見る。 */
export const VerticalTextContext = createContext(false)
export const useVerticalText = () => useContext(VerticalTextContext)

// AppShell が置く場所。rail … 右の列の下半分（画面の見出し・問題の操作） ／ foot … 本文の下、幅いっぱいのボタンの段
let slots = Object.freeze({ surface: null, rail: null, foot: null })
let areas = 0
const listeners = new Set()
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const EMPTY = slots
const snapshot = () => slots
const serverSnapshot = () => EMPTY
export const useVerticalSlots = () => useSyncExternalStore(subscribe, snapshot, serverSnapshot)

// 外枠の印は React の描き直しを待たずに付ける（すぐあとに AppShell が戻る位置を置くので、そのときの並びが要る）。
const mark = () => slots.surface?.toggleAttribute('data-vertical', areas > 0)
const setSlot = (name) => (element) => {
  if (slots[name] === element) return
  slots = Object.freeze({ ...slots, [name]: element })
  if (name === 'surface') mark()
  else listeners.forEach((listener) => listener())
}
export const setVerticalSurface = setSlot('surface')
const setRail = setSlot('rail')
let stopRail = null
// 右の列の見出しも縦書きなので、数字を本文と同じ組み方にする（操作の字は横書きのまま）。
export const setVerticalRailSlot = (element) => {
  if (slots.rail === element) return
  stopRail?.()
  stopRail = element ? keepDigitsUpright(element, 'nav,button') : null
  setRail(element)
}
export const setVerticalFootSlot = setSlot('foot')

export function registerVerticalArea() {
  areas += 1
  mark()
  return () => {
    areas -= 1
    mark()
  }
}

// ── 欄の位置 ──
// 横に送るのは縦書きの欄そのものではなく、外側の横書きの枠（data-vertical-scroll）。縦書きの欄を直に送ると、iPhone と
// 同じ系統のブラウザは、中身の大きさが変わるたびに先頭へ戻り、押した場所もずれる。位置は書き出し（右はし）からの距離で持つ。
const isVertical = (area) => area?.hasAttribute?.('data-vertical-scroll') ?? false

// 欄ごとの控え：{ place：書き出しからの距離, max：そのとき送れた幅 }
const kept = new WeakMap()
const maxOf = (area) => area.scrollWidth - area.clientWidth

/**
 * 縦書きの欄の位置を控え、中身の幅が変わっていたら（字の書体が届いた・解説が開いた）読んでいた所へ戻す。
 * 中身は左へ伸び縮みし、ブラウザは左はしからの距離を保つので、幅が変わる前の数え方で読んでいた所を求める。
 */
export function settleScroll(area) {
  const max = maxOf(area)
  const last = kept.get(area) ?? { place: 0, max: null }
  let { place } = last
  if (last.max === max) place = max - area.scrollLeft
  // 右はしに当たっているときは、縮んだ幅に合わせてブラウザが動かしただけかもしれないので、前の位置を使う。
  else if (last.max !== null && area.scrollLeft < max - 1) place = last.max - area.scrollLeft
  if (last.max !== max) {
    place = Math.min(Math.max(place, 0), max)
    area.scrollLeft = max - place
  }
  kept.set(area, { place, max })
  return place
}

/** 欄を先頭からどれだけ送ったか。横書きの欄は上から、縦書きの欄は右から。 */
export const scrollPlaceOf = (area) => (isVertical(area) ? settleScroll(area) : area.scrollTop)

export function placeScroll(area, place) {
  if (!isVertical(area)) {
    area.scrollTop = place
    return
  }
  const max = maxOf(area)
  const next = Math.min(Math.max(place, 0), max)
  area.scrollLeft = max - next
  kept.set(area, { place: next, max })
}

/** 縦書きの欄が、読み始め（右はし）・読み終わり（左はし）まで来ているか。 */
export function verticalEdges(area) {
  const place = scrollPlaceOf(area)
  return { start: place <= 2, end: area.scrollWidth - area.clientWidth - place <= 2 }
}

/** 部品の頭（横書きは上、縦書きは右）が欄の頭に来るまで送る。 */
export function scrollToStart(node, { smooth = false } = {}) {
  if (!node) return
  const behavior = smooth ? 'smooth' : 'auto'
  const area = node.closest('[data-vertical-scroll]')
  if (!area) node.scrollIntoView({ behavior, block: 'start' })
  else {
    settleScroll(area)
    area.scrollBy({ left: node.getBoundingClientRect().right - area.getBoundingClientRect().right + 12, behavior })
  }
}

// ── 算用数字・1字の英字・絵文字・図形の記号 ──
// 1〜3桁の数字（「1.」のような番号は点も）・1字だけの英字・ローマ数字（Ⅰ。iPhone のブラウザは字の幅だけ送り、次の字に重ねる）・絵文字（字の列の中心から
// ずれ、次の字に重なる）は1字分の升に入れ（縦中横）、4桁以上の数は1字ずつ立てて詰める（桁区切りの「,」は出さない）。
// つなぎの語の記号（▷◁・▷・◁）は、本文の図形と同じ向きに回す。1字だけの「−」（学習前の印）と「↑」「↓」（払う向き）は、向きが変わらないよう立てたままにする。
// requests/2026-12-29-kokugo-vertical-alignment.json
// CSS だけで数字を選ぶ指定は、iPhone のブラウザにない。文は多くの部品が出すので、描き終わった欄の文字を見て分ける。
// React が持っている文字の部品はその場に残して空にし、分けた字をすぐ後ろに置く。React が書き直す・消すと、ここも作り直す・消す。
const PIECE = 'data-vertical-piece'
const EMOJI = String.raw`(?:\p{Emoji_Presentation}(?!\uFE0E)|\p{Extended_Pictographic}\uFE0F)(?:\p{Emoji_Modifier}|\uFE0F|\u200D\p{Extended_Pictographic})*`
const RUNS = new RegExp(String.raw`(${EMOJI}|[0-9]{1,2}\.(?![0-9])|[0-9][0-9,]*|[A-Za-z]+|[\u2160-\u217f]|[▷◁]+|[%?!↑↓])`, 'u')
const ONE_BOX = new RegExp(String.raw`^(?:${EMOJI}|[0-9]{1,2}\.|[0-9]{1,3}|[A-Za-z]|[\u2160-\u217f]|[%?!])$`, 'u')
const SKIP = `svg,rt,rp,.sr-only,[data-sentence-number],[data-gendai-logic-badge],[${PIECE}]`
const IS_EMOJI = new RegExp(`^${EMOJI}`, 'u')
const uprightClass = (part) => {
  if (IS_EMOJI.test(part)) return 'vt-tcy vt-emoji'
  if (/^[\u2160-\u217f]$/.test(part)) return 'vt-tcy vt-roman'
  if (ONE_BOX.test(part)) return 'vt-tcy'
  if (/^[▷◁]/.test(part)) return 'vt-side'
  return /^[0-9]/.test(part) || /^(?:\s*−\s*|[↑↓])$/.test(part) ? 'vt-up' : null
}

/** skip … 縦書きの欄の中にある、横書きのままの部分（右の列の操作など） */
export function keepDigitsUpright(root, skip = '') {
  const skipped = skip ? `${SKIP},${skip}` : SKIP
  const made = new WeakMap()
  const drop = (node) => {
    made.get(node)?.forEach((piece) => piece.remove())
    made.delete(node)
  }
  const split = (node) => {
    if (!node.data || !node.parentElement || node.parentElement.closest(skipped)) return
    const parts = node.data.split(RUNS).filter(Boolean)
    if (!parts.some(uprightClass)) return
    drop(node)
    // 分けた字は1つの入れ物にまとめる（絵と文を並べる箱の中で、分けた字の間まで空かないように）。
    const box = document.createElement('span')
    box.setAttribute(PIECE, '')
    for (const part of parts) {
      const upright = uprightClass(part)
      if (!upright) {
        box.append(part)
        continue
      }
      const span = document.createElement('span')
      span.className = upright
      if (upright === 'vt-up' && part.includes(',')) {
        part.split(/(,)/).forEach((digits) => {
          if (digits !== ',') return span.append(digits)
          const comma = document.createElement('span')
          comma.className = 'vt-comma'
          comma.textContent = ','
          return span.append(comma)
        })
      } else span.textContent = part
      box.append(span)
    }
    node.after(box)
    node.data = ''
    made.set(node, [box])
  }
  const splitAll = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return split(node)
    if (node.nodeType !== Node.ELEMENT_NODE) return undefined
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
    const found = []
    while (walker.nextNode()) found.push(walker.currentNode)
    return found.forEach(split)
  }
  const run = (records) => {
    for (const record of records) {
      if (record.type === 'characterData') {
        // 空にしたのは自分。中身が入ったら、React が文を書き直している。
        if (record.target.data) {
          drop(record.target)
          split(record.target)
        }
        continue
      }
      record.removedNodes.forEach((node) => { if (!node.isConnected) drop(node) })
      record.addedNodes.forEach(splitAll)
    }
    // 自分の書きこみは見ない。
    observer.takeRecords()
  }
  const observer = new MutationObserver(run)
  splitAll(root)
  observer.observe(root, { childList: true, characterData: true, subtree: true })
  return () => observer.disconnect()
}
