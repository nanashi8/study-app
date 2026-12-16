// 再生パネルで、再生中に前へ戻ると元の位置へ戻ってしまう・停止が押せない不具合（2026-12-17）。
// 依頼台帳 requests/2026-12-17-speech-previous-stops.json の check。
import test from 'node:test'
import assert from 'node:assert/strict'

import {
  dismissSpeechPlayer,
  getSpeechPlayerSnapshot,
  nextSpeechItem,
  pauseSpeechPlayer,
  playSpeechItems,
  playSpeechPlayer,
  previousSpeechItem,
  stopSpeechPlayer,
} from '../src/lib/speech-player.js'
import { SPEAK_AFTER_CANCEL_MS, speakWith, stopSpeaking } from '../src/lib/tts.js'

// 端末の読み上げの代わり。タイマーは手で進める（flush）。speak した発話を queued に積む。
function withMockSpeech(run) {
  const previousWindow = globalThis.window
  const PreviousUtterance = globalThis.SpeechSynthesisUtterance
  const previousNow = Date.now
  let now = 1_000_000
  Date.now = () => now
  const queued = []
  let cancelled = 0
  let timers = []
  let nextTimer = 1
  class MockUtterance {
    constructor(text) {
      this.text = text
    }
  }
  globalThis.window = {
    speechSynthesis: {
      getVoices: () => [],
      // 読んでいる途中（speaking）として振る舞う。止めた直後の間が効く場面を作る。
      speaking: true,
      cancel: () => { cancelled += 1 },
      pause: () => {},
      resume: () => {},
      speak: (utterance) => queued.push(utterance),
    },
    setTimeout: (callback, delay = 0) => {
      const id = nextTimer++
      timers.push({ id, at: now + delay, callback })
      return id
    },
    clearTimeout: (id) => { timers = timers.filter((timer) => timer.id !== id) },
  }
  globalThis.SpeechSynthesisUtterance = MockUtterance
  // 時計を ms 進め、期限の来たタイマーを順に呼ぶ。
  const advance = (ms = 1000) => {
    const end = now + ms
    for (let guard = 0; guard < 1000; guard += 1) {
      const due = timers.filter((timer) => timer.at <= end).sort((a, b) => a.at - b.at)[0]
      if (!due) break
      timers = timers.filter((timer) => timer !== due)
      now = Math.max(now, due.at)
      due.callback()
    }
    now = end
  }
  try {
    run({ queued, cancelled: () => cancelled, advance })
  } finally {
    dismissSpeechPlayer()
    Date.now = previousNow
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
    if (PreviousUtterance === undefined) delete globalThis.SpeechSynthesisUtterance
    else globalThis.SpeechSynthesisUtterance = PreviousUtterance
  }
}

const SENTENCES = ['First sentence.', 'Second sentence.', 'Third sentence.', 'Fourth sentence.', 'Fifth sentence.']
const startPassage = () => playSpeechItems(
  SENTENCES.map((en) => ({ label: en, text: en, style: 'passage' })),
  { title: '長文・全文', autoAdvance: true, pauseBetweenItemsMs: 250 },
)
const state = () => getSpeechPlayerSnapshot()

test('再生中に前へを押すと、1つ前へ移って止まり、読み始めない', () => {
  withMockSpeech(({ queued, advance }) => {
    startPassage()
    advance()
    nextSpeechItem()
    nextSpeechItem()
    advance()
    assert.equal(state().status, 'playing')
    assert.equal(state().index, 2)
    const before = queued.length

    assert.equal(previousSpeechItem(), true)
    advance(5000)
    assert.equal(state().status, 'stopped')
    assert.equal(state().index, 1)
    assert.equal(queued.length, before, '前へのあとは読まない')
    assert.equal(state().canPlay, true)

    playSpeechPlayer()
    advance()
    assert.equal(queued.at(-1).text, 'Second sentence.', '再生で戻った先から読む')
  })
})

test('再生中に前へを連打すると、押した数だけ戻ったまま、勝手に先へ進まない', () => {
  withMockSpeech(({ queued, advance }) => {
    startPassage()
    advance()
    for (let i = 0; i < 4; i += 1) nextSpeechItem()
    advance()
    assert.equal(state().index, 4)
    // 前へを3回続けて押す（あいだに端末が止めた発話の知らせが届く）。
    for (let i = 0; i < 3; i += 1) {
      queued.at(-1).onerror?.({ error: 'interrupted' })
      queued.at(-1).onend?.()
      previousSpeechItem()
    }
    advance(10_000)
    assert.equal(state().index, 1)
    assert.equal(state().status, 'stopped')
  })
})

test('一時停止中・読み終わりでも、前へは移って止まる', () => {
  withMockSpeech(({ queued, advance }) => {
    startPassage()
    advance()
    nextSpeechItem()
    advance()
    pauseSpeechPlayer()
    previousSpeechItem()
    assert.equal(state().status, 'stopped')
    assert.equal(state().index, 0)

    playSpeechPlayer()
    for (let guard = 0; guard < 100 && state().status === 'playing'; guard += 1) {
      advance()
      queued.at(-1).onend?.()
    }
    assert.equal(state().status, 'ended')
    const before = queued.length
    previousSpeechItem()
    advance(5000)
    assert.equal(state().status, 'stopped')
    assert.equal(state().index, SENTENCES.length - 2)
    assert.equal(queued.length, before)
  })
})

test('次へは、再生中なら移った先を読む（前へだけ止める）', () => {
  withMockSpeech(({ queued, advance }) => {
    startPassage()
    advance()
    nextSpeechItem()
    advance()
    assert.equal(state().status, 'playing')
    assert.equal(queued.at(-1).text, 'Second sentence.')
  })
})

test('端末が打ち切った発話の知らせ（canceled・interrupted）では、次の文へ進まない', () => {
  withMockSpeech(({ queued, advance }) => {
    startPassage()
    advance()
    const before = queued.length
    queued.at(-1).onerror?.({ error: 'canceled' })
    advance(5000)
    assert.equal(state().index, 0)
    assert.equal(queued.length, before)
    queued.at(-1).onerror?.({ error: 'interrupted' })
    advance(5000)
    assert.equal(state().index, 0)
    assert.equal(queued.length, before)
    // ふつうの失敗（声がないなど）は、これまでどおり次へ続ける。
    stopSpeechPlayer()
    playSpeechPlayer()
    advance()
    queued.at(-1).onerror?.({ error: 'synthesis-failed' })
    advance(5000)
    assert.ok(state().index >= 1)
  })
})

test('止めた直後は少し待ってから端末へ渡し、待つ間に止められたら渡さない', () => {
  withMockSpeech(({ queued, advance }) => {
    stopSpeaking()
    speakWith('Hello there.', { style: 'sentence' })
    assert.equal(queued.length, 0, '止めた直後には渡さない')
    advance(SPEAK_AFTER_CANCEL_MS)
    assert.equal(queued.length, 1)

    stopSpeaking()
    speakWith('Never spoken.', { style: 'sentence' })
    stopSpeaking()
    advance(5000)
    assert.equal(queued.length, 1, '待つ間に止められたら読まない')
  })
})

test('読める列があるあいだ、停止は再生中・一時停止中・停止中・読み終わりのどれでも押せて、押せば音声を止める', () => {
  withMockSpeech(({ queued, cancelled, advance }) => {
    startPassage()
    advance()
    assert.equal(state().canStop, true, '再生中')
    pauseSpeechPlayer()
    assert.equal(state().canStop, true, '一時停止中')
    stopSpeechPlayer()
    assert.equal(state().canStop, true, '停止中')
    const cancels = cancelled()
    assert.equal(stopSpeechPlayer(), true)
    assert.ok(cancelled() > cancels, '停止中に押しても端末の声を止める')
    playSpeechPlayer()
    for (let guard = 0; guard < 100 && state().status === 'playing'; guard += 1) {
      advance()
      queued.at(-1).onend?.()
    }
    assert.equal(state().status, 'ended')
    assert.equal(state().canStop, true, '読み終わり')
  })
})
