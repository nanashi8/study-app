// 上部バーのミュート（2026-12-13）。ミュート中は自動で鳴る読み上げ（暗記カードの自動読み上げ・書き取りの出題時の自動再生）を鳴らさない。
// 自分で押した読み上げ（🔊ボタン・再生パネルの再生・長文の読み上げなど）は鳴らす（利用者の決定）。
// ミュートにした瞬間に読み上げ中の声は止める。再生パネルは閉じない。
// 状態は端末だけに保存する。学習の記録（ストアの persist・進捗コード・同期）とは別の名前で、端末をまたいで持ち運ばない。
import { createAppStorage } from './appStorage.js'
import { stopSpeechPlayer } from './speech-player.js'
import { stopSpeaking } from './tts.js'

export const SPEECH_MUTE_NAME = 'eigo-quest-speech-mute'

let muted = false
let storage = null
let loaded = false
let changedBeforeLoad = false
const listeners = new Set()

const publish = () => listeners.forEach((listener) => listener())

export const isSpeechMuted = () => muted

export function subscribeSpeechMute(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** ミュートを切り替える。オンにした瞬間は読み上げ中の声を止める（パネルは残す）。 */
export function setSpeechMuted(value) {
  const next = value === true
  if (!loaded) changedBeforeLoad = true
  if (next) {
    if (!stopSpeechPlayer()) stopSpeaking()
  }
  if (next === muted) return
  muted = next
  storage?.setItem(SPEECH_MUTE_NAME, { muted })
  publish()
}

export const toggleSpeechMuted = () => setSpeechMuted(!muted)

/** 端末の保存先から読み戻す（起動時に1回）。テストでは保存先を差し替える。 */
export function loadSpeechMute(nextStorage = createAppStorage()) {
  storage = nextStorage
  loaded = false
  changedBeforeLoad = false
  return Promise.resolve()
    .then(() => storage.getItem(SPEECH_MUTE_NAME))
    .catch(() => null)
    .then((saved) => {
      loaded = true
      // 読み戻す前に押していたら、押した値を残して書く。
      if (changedBeforeLoad) {
        storage.setItem(SPEECH_MUTE_NAME, { muted })
        return
      }
      const next = saved?.muted === true
      if (next !== muted) {
        muted = next
        publish()
      }
    })
}

