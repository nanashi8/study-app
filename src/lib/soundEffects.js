// 効果音（2026-12-15）。音声ファイルは置かず、端末の音の部品（Web Audio）でその場で作って鳴らす。
// 種類ごとの鳴らす・鳴らさないは上部バーのミュートの欄で切り替える（lib/speechMute.js）。
//   正解・不正解（answer）… テスト・演習で答えたとき
//   暗記カード（card）    … 「覚えた」「まだ」を押したとき
//   学習の完了（complete）… 最後まで終えたとき
import { isSoundOff } from './speechMute.js'

// 音1つ＝短い音の並び。f は高さ（Hz）、at は始まり（秒）、d は長さ（秒）、type は波の形、v は大きさ。
export const SOUND_EFFECTS = Object.freeze({
  correct: Object.freeze({
    kind: 'answer',
    notes: [
      { f: 880, at: 0, d: 0.12, type: 'sine', v: 0.22 },
      { f: 1318.5, at: 0.1, d: 0.22, type: 'sine', v: 0.22 },
    ],
  }),
  wrong: Object.freeze({
    kind: 'answer',
    notes: [
      { f: 220, at: 0, d: 0.14, type: 'triangle', v: 0.26 },
      { f: 174.6, at: 0.13, d: 0.22, type: 'triangle', v: 0.26 },
    ],
  }),
  know: Object.freeze({
    kind: 'card',
    notes: [{ f: 1046.5, at: 0, d: 0.1, type: 'sine', v: 0.16 }],
  }),
  again: Object.freeze({
    kind: 'card',
    notes: [{ f: 392, at: 0, d: 0.12, type: 'sine', v: 0.16 }],
  }),
  complete: Object.freeze({
    kind: 'complete',
    notes: [
      { f: 523.3, at: 0, d: 0.14, type: 'sine', v: 0.2 },
      { f: 659.3, at: 0.12, d: 0.14, type: 'sine', v: 0.2 },
      { f: 784, at: 0.24, d: 0.14, type: 'sine', v: 0.2 },
      { f: 1046.5, at: 0.36, d: 0.4, type: 'sine', v: 0.22 },
    ],
  }),
})

// 記録の答え（store の review などに渡す値）から鳴らす音へ。
const RESULT_SOUNDS = Object.freeze({
  correct: 'correct',
  wrong: 'wrong',
  unknown: 'wrong',
  remembered: 'know',
  forgot: 'again',
})

let context = null
let played = []
let lastComplete = -Infinity
const COMPLETE_GAP_MS = 1500

function audioContext() {
  if (context) return context
  const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext
  if (typeof Context !== 'function') return null
  try {
    context = new Context()
  } catch {
    context = null
  }
  return context
}

/** 音の部品を先に作っておく。最初の1回を払ったとき、部品を作る時間で行の動きを止めない（2026-12-22）。鳴らし始めるのは今までどおり押したとき。 */
export function prepareSound(kind) {
  if (!isSoundOff(kind)) audioContext()
}

/** 音を鳴らす。種類がオフ・端末に音の部品がないときは鳴らさず false を返す。 */
export function playSound(name) {
  const effect = SOUND_EFFECTS[name]
  if (!effect || isSoundOff(effect.kind)) return false
  // 完了の音は、同じ終わりの表示から続けて鳴らさない（結果の画面と完了レポートの重なり・StrictMode の2回目）。
  const now = Date.now()
  if (name === 'complete' && now - lastComplete < COMPLETE_GAP_MS) return false
  const ctx = audioContext()
  if (!ctx) return false
  try {
    if (ctx.state === 'suspended') ctx.resume?.()
    const start = ctx.currentTime + 0.01
    for (const note of effect.notes) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      const begin = start + note.at
      const end = begin + note.d
      osc.type = note.type
      osc.frequency.setValueAtTime(note.f, begin)
      // 立ち上がりと消え際をなだらかにして、ぷつっという音を出さない。
      gain.gain.setValueAtTime(0.0001, begin)
      gain.gain.exponentialRampToValueAtTime(note.v, begin + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, end)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(begin)
      osc.stop(end + 0.02)
    }
    if (name === 'complete') lastComplete = now
    played.push(name)
    return true
  } catch {
    return false
  }
}

/** 答えの記録の値（correct・wrong・unknown・remembered・forgot）に合う音を鳴らす。 */
export function playResultSound(result) {
  const name = RESULT_SOUNDS[result]
  return name ? playSound(name) : false
}

/** 正しいか（true/false）から、正解・不正解の音を鳴らす。 */
export const playAnswerSound = (correct) => playSound(correct ? 'correct' : 'wrong')

/** 最後の問題に答えたとき：答えの音に重ならないよう、少し遅らせて完了の音を鳴らす。 */
export function playCompleteSoon(delayMs = 450) {
  const timer = globalThis.setTimeout
  if (typeof timer !== 'function') return playSound('complete')
  timer(() => playSound('complete'), delayMs)
  return true
}

/** 一覧で払って自分で付ける印（覚えた・正解扱い／まだ・不正解扱い）。答え合わせではないので、暗記カードの音にする。 */
export const playMarkSound = (result) => playSound(result === 'correct' || result === 'remembered' ? 'know' : 'again')

/** テスト用：端末の音の部品を差し替え、鳴らした音の名前を取り出す。 */
export function resetSoundEffectsForTest(nextContext = null) {
  context = nextContext
  lastComplete = -Infinity
  const before = played
  played = []
  return before
}
