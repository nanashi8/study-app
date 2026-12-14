// 上部バーのミュート（2026-12-13）を、2026-12-15 に音の種類ごとの切り替えにした。
// 種類は4つ：自動の読み上げ・正解／不正解の効果音・暗記カードの効果音・学習の完了の効果音。
// 自動の読み上げをオフにすると、自動で鳴る読み上げ（暗記カードの自動読み上げ・書き取りの出題時の自動再生）を鳴らさない。
// 自分で押した読み上げ（🔊ボタン・再生パネルの再生・長文の読み上げなど）は鳴らす（利用者の決定）。
// 自動の読み上げをオフにした瞬間に読み上げ中の声は止める。再生パネルは閉じない。
// 状態は端末だけに保存する。学習の記録（ストアの persist・進捗コード・同期）とは別の名前で、端末をまたいで持ち運ばない。
import { createAppStorage } from './appStorage.js'
import { stopSpeechPlayer } from './speech-player.js'
import { stopSpeaking } from './tts.js'

export const SPEECH_MUTE_NAME = 'eigo-quest-speech-mute'

// 切り替えの欄に並べる順。label は画面の文言。
export const SOUND_KINDS = Object.freeze([
  Object.freeze({ id: 'speech', label: '自動の読み上げ', note: '暗記カード・書き取りで自動で読む声' }),
  Object.freeze({ id: 'answer', label: '正解・不正解の音', note: 'テスト・演習で答えたとき' }),
  Object.freeze({ id: 'card', label: '暗記カードの音', note: '「覚えた」「まだ」を押したとき' }),
  Object.freeze({ id: 'complete', label: '学習の完了の音', note: '最後まで終えたとき' }),
])
const KIND_IDS = SOUND_KINDS.map((kind) => kind.id)

const noneOff = () => Object.fromEntries(KIND_IDS.map((id) => [id, false]))

// off[id] が true の種類は鳴らさない。
let off = noneOff()
let storage = null
let loaded = false
let changedBeforeLoad = false
let snapshot = { ...off }
const listeners = new Set()

const publish = () => {
  snapshot = { ...off }
  listeners.forEach((listener) => listener())
}

const saved = () => ({ muted: off.speech, off: { ...off } })

export const isSpeechMuted = () => off.speech
export const isSoundOff = (kind) => off[kind] === true
/** 種類ごとのオフ（true で鳴らさない）。useSyncExternalStore 用に、変わるまで同じものを返す。 */
export const getSoundSettings = () => snapshot
/** 全部オフのとき true（上部バーのボタンを消音の印にする）。 */
export const isAllSoundOff = () => KIND_IDS.every((id) => off[id])

export function subscribeSpeechMute(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** 種類1つを切り替える。value が true で鳴らさない。自動の読み上げをオフにした瞬間は読み上げ中の声を止める（パネルは残す）。 */
export function setSoundOff(kind, value) {
  if (!KIND_IDS.includes(kind)) return
  const next = value === true
  if (!loaded) changedBeforeLoad = true
  if (kind === 'speech' && next) {
    if (!stopSpeechPlayer()) stopSpeaking()
  }
  if (next === off[kind]) return
  off = { ...off, [kind]: next }
  storage?.setItem(SPEECH_MUTE_NAME, saved())
  publish()
}

export const toggleSoundOff = (kind) => setSoundOff(kind, !off[kind])

/** 自動の読み上げの切り替え（今までのミュート）。 */
export const setSpeechMuted = (value) => setSoundOff('speech', value)
export const toggleSpeechMuted = () => toggleSoundOff('speech')

/** 全部を一度にオン・オフする。 */
export function setAllSoundOff(value) {
  for (const id of KIND_IDS) setSoundOff(id, value)
}

function fromSaved(value) {
  const next = noneOff()
  if (value?.off && typeof value.off === 'object') {
    for (const id of KIND_IDS) next[id] = value.off[id] === true
  } else if (value?.muted === true) {
    // 種類別にする前の保存（{ muted: true }）は、自動の読み上げのオフとして引き継ぐ。
    next.speech = true
  }
  return next
}

/** 端末の保存先から読み戻す（起動時に1回）。テストでは保存先を差し替える。 */
export function loadSpeechMute(nextStorage = createAppStorage()) {
  storage = nextStorage
  loaded = false
  changedBeforeLoad = false
  return Promise.resolve()
    .then(() => storage.getItem(SPEECH_MUTE_NAME))
    .catch(() => null)
    .then((value) => {
      loaded = true
      // 読み戻す前に押していたら、押した値を残して書く。
      if (changedBeforeLoad) {
        storage.setItem(SPEECH_MUTE_NAME, saved())
        return
      }
      const next = fromSaved(value)
      if (KIND_IDS.some((id) => next[id] !== off[id])) {
        off = next
        publish()
      }
    })
}
