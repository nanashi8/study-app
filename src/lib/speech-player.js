import {
  isTTSSupported,
  pauseSpeaking,
  resumeSpeaking,
  speakWith,
  stopSpeaking,
} from './tts.js'
import { isAmbiguousSpeechText } from './speechGuard.js'

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

const EMPTY_STATE = Object.freeze({
  visible: false,
  status: 'idle',
  title: '読み上げ',
  itemLabel: '',
  segmentLabel: '',
  index: 0,
  count: 0,
  rate: 0.9,
  canPlay: false,
  canPause: false,
  canPrevious: false,
  canNext: false,
  canStop: false,
  // 暗記カードの読み上げ（範囲を切り替えられる）かどうか。再生パネルに「範囲」を出す。
  rangeAdjustable: false,
})

let playerState = EMPTY_STATE
let session = null
let runToken = 0
let pendingTimer = null
let pendingCallback = null
let pendingStartedAt = 0
let pendingRemainingMs = 0
const listeners = new Set()

const emit = () => listeners.forEach((listener) => listener())

function setPlayerState(patch) {
  playerState = Object.freeze({ ...playerState, ...patch })
  emit()
}

function textSegment(value, defaults = {}) {
  if (typeof value === 'string') return { ...defaults, text: value }
  return { ...defaults, ...(value ?? {}) }
}

function normalizeItems(items, defaults) {
  return (Array.isArray(items) ? items : [items])
    .map((item, index) => {
      const source = typeof item === 'string' ? { text: item } : (item ?? {})
      // sourceIndex は渡された並びでの位置。途中から読むとき（startSegment）に、外れた部分があっても位置がずれない。
      const segments = (source.segments?.length ? source.segments : [source])
        .map((segment, sourceIndex) => ({ ...textSegment(segment, defaults), sourceIndex }))
        .filter((segment) => String(segment.text ?? '').trim())
        // 読まない部分（スペルを隠している見出しなど）は、位置だけ残して外す。
        .filter((segment) => segment.silent !== true)
        // 使い方で発音が変わる語（heteronyms.js）は、単語だけでは読み上げない（長文の単語タップも同じ）。
        .filter((segment) => !isAmbiguousSpeechText(segment.text, segment.lang))
      if (!segments.length) return null
      return {
        id: source.id ?? `speech-item-${index}`,
        label: source.label ?? source.text ?? segments[0].text,
        pauseAfterMs: Math.max(0, Number(source.pauseAfterMs) || 0),
        segments,
        meta: source.meta,
      }
    })
    .filter(Boolean)
}

function clearContinuation() {
  if (pendingTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pendingTimer)
  }
  pendingTimer = null
  pendingCallback = null
  pendingStartedAt = 0
  pendingRemainingMs = 0
}

function scheduleContinuation(callback, delayMs = 0) {
  clearContinuation()
  if (!delayMs || typeof window === 'undefined') {
    callback()
    return
  }
  pendingCallback = callback
  pendingRemainingMs = delayMs
  pendingStartedAt = Date.now()
  pendingTimer = window.setTimeout(() => {
    const next = pendingCallback
    clearContinuation()
    next?.()
  }, delayMs)
}

function pauseContinuation() {
  if (pendingTimer === null || typeof window === 'undefined') return
  window.clearTimeout(pendingTimer)
  pendingTimer = null
  pendingRemainingMs = Math.max(
    0,
    pendingRemainingMs - (Date.now() - pendingStartedAt),
  )
}

function resumeContinuation() {
  if (!pendingCallback || pendingTimer !== null || typeof window === 'undefined') return
  const callback = pendingCallback
  const delay = pendingRemainingMs
  pendingStartedAt = Date.now()
  pendingTimer = window.setTimeout(() => {
    clearContinuation()
    callback()
  }, delay)
}

function controlsFor(status = playerState.status) {
  // 読める部分のない列（見出しを読まない語のカードなど）は、パネルを出したまま、どの操作も押せない。
  if (!session || !session.items.length) {
    return {
      canPlay: false,
      canPause: false,
      canPrevious: false,
      canNext: false,
      canStop: false,
    }
  }
  const navigationEnabled = !session.navigationLocked
  return {
    canPlay:
      status !== 'playing' &&
      (status === 'paused' || session.allowReplay),
    canPause: status === 'playing',
    canPrevious: navigationEnabled && session.index > 0,
    canNext: navigationEnabled && session.index < session.items.length - 1,
    // 停止は読める列があるあいだいつでも押せる。端末の声が知らせなしに鳴り続けていても、押せば止まる。
    canStop: true,
  }
}

function publishStatus(status, extra = {}) {
  setPlayerState({
    status,
    ...controlsFor(status),
    ...extra,
  })
  session?.onStatusChange?.(status)
}

function voiceForSegment(segment) {
  if (segment.voiceURI !== undefined) return segment.voiceURI
  return /^ja/i.test(segment.lang ?? '')
    ? session.japaneseVoiceURI
    : session.voiceURI
}

function rateForSegment(segment) {
  if (Number.isFinite(segment.rate)) return segment.rate
  const factor = Number.isFinite(segment.rateFactor) ? segment.rateFactor : 1
  return clamp(
    session.rate * factor,
    Number.isFinite(segment.minRate) ? segment.minRate : 0.5,
    Number.isFinite(segment.maxRate) ? segment.maxRate : 1.4,
  )
}

function finishCurrentItem(token) {
  if (!session || token !== runToken) return
  if (session.autoAdvance && session.index < session.items.length - 1) {
    const delay = session.items[session.index].pauseAfterMs || session.pauseBetweenItemsMs
    scheduleContinuation(() => {
      if (!session || token !== runToken) return
      session.index += 1
      startCurrentItem({ reason: 'advance' })
    }, delay)
    return
  }
  publishStatus('ended', { segmentLabel: '' })
  session.onComplete?.({ index: session.index })
  if (session.dismissOnComplete) dismissSpeechPlayer()
}

function playSegment(segmentIndex, token) {
  if (!session || token !== runToken) return
  const item = session.items[session.index]
  const segment = item?.segments[segmentIndex]
  if (!segment) {
    finishCurrentItem(token)
    return
  }

  setPlayerState({ segmentLabel: segment.label ?? '' })
  session.onSegmentChange?.(segment, segmentIndex, {
    index: session.index,
    item,
  })

  speakWith(segment.text, {
    rate: rateForSegment(segment),
    pitch: segment.pitch ?? 1,
    voiceURI: voiceForSegment(segment),
    lang: segment.lang ?? 'en-US',
    style: segment.style ?? 'auto',
    onend: () => {
      if (!session || token !== runToken) return
      scheduleContinuation(
        () => playSegment(segmentIndex + 1, token),
        Math.max(0, Number(segment.pauseAfterMs) || 0),
      )
    },
  })
}

// 渡された並びで fromSegment 番目以降にある、最初の部分。
function firstSegmentFrom(item, fromSegment = 0) {
  const index = item.segments.findIndex((segment) => segment.sourceIndex >= fromSegment)
  return index < 0 ? item.segments.length : index
}

function startCurrentItem({ reason = 'play', fromSegment = 0 } = {}) {
  if (!session || !session.items.length) return false
  clearContinuation()
  stopSpeaking()
  const token = ++runToken
  const item = session.items[session.index]
  session.restartOnResume = false
  publishStatus('playing', {
    itemLabel: String(item.label ?? ''),
    segmentLabel: '',
    index: session.index,
    count: session.items.length,
    rate: session.rate,
  })
  session.onIndexChange?.(session.index, item)
  if (reason !== 'rate-change' && reason !== 'range-change') {
    session.onPlayStart?.({ reason, index: session.index, item })
  }
  playSegment(firstSegmentFrom(item, fromSegment), token)
  return true
}

/**
 * 共通コンソールで扱う読み上げ列を開始する。
 * 1 item が「前へ／次へ」で移動する一つの意味フレーズ、segments はその中で
 * 続けて読む英語・直訳・解説などを表す。
 * startSegment を渡すと、最初の item だけその部分から読む（暗記カードを開いたとき、読んだ見出しの続きから）。
 * 「再生」で読み直すときや前後へ移ったときは、いつも item の最初から読む。
 */
export function playSpeechItems(items, options = {}) {
  if (!isTTSSupported()) return false
  const normalized = normalizeItems(items, {
    lang: options.lang ?? 'en-US',
    style: options.style ?? 'auto',
  })
  if (!normalized.length) return false
  openSession(normalized, options)
  return startCurrentItem({
    reason: 'initial',
    fromSegment: Math.max(0, Math.trunc(Number(options.startSegment) || 0)),
  })
}

/**
 * 読み上げ列を共通の再生パネルに入れて、読まずに止めておく。
 * 暗記カードを出したのに自動で読まないとき（自動で発音がオフ、スペルを隠している、開いたカードを閉じ直した）に使い、
 * パネルは閉じずに「再生」でいまのカードを読めるようにする。
 * 読める部分がひとつもない列（見出しを読まない語で、範囲が単語のみ、など）でも、パネルは placeholder の見出しで出したまま、
 * どの操作も押せない状態で置く（前のカードの列を残さない）。
 */
export function cueSpeechItems(items, options = {}) {
  if (!isTTSSupported()) return false
  const normalized = normalizeItems(items, {
    lang: options.lang ?? 'en-US',
    style: options.style ?? 'auto',
  })
  openSession(normalized, options)
  return true
}

// 新しい読み上げ列でパネルを開き直す（流れている音声は止める）。読み始めるかは呼んだ側が決める。
function openSession(normalized, options) {
  runToken += 1
  clearContinuation()
  stopSpeaking()
  session = {
    // key は読み上げ列の持ち主（暗記カードなど）。持ち主が同じ列を読み直させるとき（replaceSpeechItems）に照らし合わせる。
    key: options.key ?? null,
    defaults: { lang: options.lang ?? 'en-US', style: options.style ?? 'auto' },
    items: normalized,
    index: clamp(Math.trunc(options.index ?? 0), 0, Math.max(0, normalized.length - 1)),
    title: options.title ?? '読み上げ',
    // 読める部分がない列でパネルに出す見出し（スペルを隠しているカードの「この単語」など）。
    placeholder: String(options.placeholder ?? ''),
    rate: clamp(Number(options.rate) || 0.9, 0.5, 1.2),
    voiceURI: options.voiceURI ?? null,
    japaneseVoiceURI: options.japaneseVoiceURI ?? null,
    autoAdvance: options.autoAdvance === true,
    allowReplay: options.allowReplay !== false,
    navigationLocked: options.navigationLocked === true,
    pauseBetweenItemsMs: Math.max(0, Number(options.pauseBetweenItemsMs) || 0),
    dismissOnComplete: options.dismissOnComplete === true,
    onIndexChange: options.onIndexChange,
    onSegmentChange: options.onSegmentChange,
    onStatusChange: options.onStatusChange,
    onPlayStart: options.onPlayStart,
    onComplete: options.onComplete,
    onStop: options.onStop,
    restartOnResume: false,
  }
  playerState = Object.freeze({
    ...EMPTY_STATE,
    visible: true,
    status: 'stopped',
    title: session.title,
    itemLabel: currentItemLabel(),
    index: session.index,
    count: normalized.length,
    rate: session.rate,
    rangeAdjustable: options.rangeAdjustable === true,
    ...controlsFor('stopped'),
  })
  emit()
}

// パネルの見出し。読める部分がない列では placeholder を出す。
function currentItemLabel() {
  if (!session) return ''
  const item = session.items[session.index]
  return item ? String(item.label ?? '') : session.placeholder
}

export function playSpeechPlayer() {
  if (!session) return false
  if (playerState.status === 'paused') {
    if (session.restartOnResume) return startCurrentItem({ reason: 'rate-change' })
    resumeSpeaking()
    resumeContinuation()
    publishStatus('playing')
    return true
  }
  if (!session.allowReplay) return false
  return startCurrentItem({ reason: 'replay' })
}

export function pauseSpeechPlayer() {
  if (!session || playerState.status !== 'playing') return false
  pauseContinuation()
  pauseSpeaking()
  publishStatus('paused')
  return true
}

export function stopSpeechPlayer({ dismiss = false } = {}) {
  if (!session) return false
  runToken += 1
  clearContinuation()
  stopSpeaking()
  session.restartOnResume = false
  publishStatus('stopped', { segmentLabel: '' })
  session.onStop?.()
  if (dismiss) dismissSpeechPlayer()
  return true
}

function moveSpeechPlayer(delta) {
  if (!session || session.navigationLocked) return false
  const nextIndex = clamp(session.index + delta, 0, session.items.length - 1)
  if (nextIndex === session.index) return false
  session.index = nextIndex
  // 読み直せない列（リスニングの問題）は、移るほかに読む手段がないので読む。
  // 次へは、読んでいる途中なら移った先を読む。前へ（巻き戻し）は、読んでいる途中でも移って止める（2026-12-17 利用者の指示）。
  // 連打しても1つずつ戻ったまま、勝手に先へ進まない。「再生」で戻った先から読む。
  if (!session.allowReplay || (delta > 0 && playerState.status === 'playing')) {
    return startCurrentItem({ reason: delta < 0 ? 'previous' : 'next' })
  }
  // 止めている間（停止・一時停止・読み終わり）と前へは、読まずに移るだけ。続けて押せば1つずつ移れ、「再生」で移った先から読む。
  // 一時停止していた音声は捨てる（再開すると移る前の文の続きを読んでしまう）。
  runToken += 1
  clearContinuation()
  stopSpeaking()
  session.restartOnResume = false
  const item = session.items[session.index]
  publishStatus('stopped', {
    itemLabel: String(item.label ?? ''),
    segmentLabel: '',
    index: session.index,
    count: session.items.length,
  })
  session.onIndexChange?.(session.index, item)
  return true
}

export const previousSpeechItem = () => moveSpeechPlayer(-1)
export const nextSpeechItem = () => moveSpeechPlayer(1)

export function setSpeechPlayerRate(rate) {
  if (!session) return false
  session.rate = clamp(Number(rate) || 0.9, 0.5, 1.2)
  setPlayerState({ rate: session.rate })
  if (playerState.status === 'playing') {
    startCurrentItem({ reason: 'rate-change' })
  } else if (playerState.status === 'paused') {
    session.restartOnResume = true
  }
  return true
}

/**
 * 持ち主（key）が同じ読み上げ列を新しい列に入れ替える（暗記カードを開いた・読み上げる範囲を変えた）。
 * restart のときは、読んでいる途中ならいまの item を新しい列で最初から読み直す（速さを変えたときと同じ）。
 * 読んでいないときは入れ替えるだけで、次の「再生」から新しい列を読む。
 */
export function replaceSpeechItems(key, items, { restart = false, placeholder } = {}) {
  if (!session || session.key == null || session.key !== key) return false
  const normalized = normalizeItems(items, session.defaults)
  if (placeholder !== undefined) session.placeholder = String(placeholder ?? '')
  // 読める部分がなくなった列（スペルを隠した、など）は、読んでいる音声を止めて、押せないパネルにする。
  if (!normalized.length && (playerState.status === 'playing' || playerState.status === 'paused')) {
    runToken += 1
    clearContinuation()
    stopSpeaking()
  }
  session.items = normalized
  session.index = clamp(session.index, 0, Math.max(0, normalized.length - 1))
  const status = normalized.length ? playerState.status : 'stopped'
  if (restart && status === 'playing') return startCurrentItem({ reason: 'range-change' })
  if (restart && status === 'paused') session.restartOnResume = true
  setPlayerState({
    status,
    itemLabel: currentItemLabel(),
    ...(normalized.length ? {} : { segmentLabel: '' }),
    index: session.index,
    count: normalized.length,
    ...controlsFor(status),
  })
  return true
}

/** いまの再生パネルの読み上げ列の持ち主（暗記カードの speechKey など）。持ち主のない読み上げは null。 */
export const speechPlayerOwner = () => session?.key ?? null

export function updateSpeechPlayerVoices({ voiceURI, japaneseVoiceURI } = {}) {
  if (!session) return
  if (voiceURI !== undefined) session.voiceURI = voiceURI
  if (japaneseVoiceURI !== undefined) session.japaneseVoiceURI = japaneseVoiceURI
}

export function dismissSpeechPlayer() {
  runToken += 1
  clearContinuation()
  stopSpeaking()
  session = null
  playerState = EMPTY_STATE
  emit()
}

export const getSpeechPlayerSnapshot = () => playerState
export const getSpeechPlayerServerSnapshot = () => EMPTY_STATE

export function subscribeSpeechPlayer(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
