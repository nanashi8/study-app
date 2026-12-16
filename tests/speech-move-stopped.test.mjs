import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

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

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

// 端末の読み上げの代わりに、読み始めた文を queued に積む。onend は手で呼ぶ（読み終わりを作る）。
function withMockSpeech(run) {
  const previousWindow = globalThis.window
  const PreviousUtterance = globalThis.SpeechSynthesisUtterance
  const queued = []
  let cancelled = 0
  class MockUtterance {
    constructor(text) {
      this.text = text
    }
  }
  globalThis.window = {
    speechSynthesis: {
      getVoices: () => [],
      cancel: () => { cancelled += 1 },
      pause: () => {},
      resume: () => {},
      speak: (utterance) => queued.push(utterance),
    },
    setTimeout: (callback) => {
      callback()
      return 0
    },
    clearTimeout: () => {},
  }
  globalThis.SpeechSynthesisUtterance = MockUtterance
  try {
    run(queued, () => cancelled)
  } finally {
    dismissSpeechPlayer()
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
    if (PreviousUtterance === undefined) delete globalThis.SpeechSynthesisUtterance
    else globalThis.SpeechSynthesisUtterance = PreviousUtterance
  }
}

const SENTENCES = ['First sentence.', 'Second sentence.', 'Third sentence.', 'Fourth sentence.']

// 長文の3画面と同じ渡し方（1文が1 item、続けて読む）。
const startPassage = (onIndexChange) => playSpeechItems(
  SENTENCES.map((en) => ({ label: en, text: en, style: 'passage' })),
  { title: '長文・全文', autoAdvance: true, pauseBetweenItemsMs: 250, onIndexChange },
)

const spokenTexts = (queued) => queued.map((utterance) => utterance.text)

test('長文の3画面は、全文の読み上げを共通の再生パネル（1文が1つ、続けて読む）で流す', () => {
  for (const path of ['src/screens/Reader.jsx', 'src/components/ExtendedReader.jsx', 'src/screens/BasicReadingLesson.jsx']) {
    const source = read(path)
    assert.match(source, /playSpeechItems\(/, path)
    assert.match(source, /autoAdvance: true/, path)
    assert.match(source, /style: 'passage'/, path)
  }
})

test('停止中に前へ・次へを押すと、読まずに1文ずつ移り、再生で移った文から読む', () => {
  withMockSpeech((queued) => {
    const moved = []
    assert.equal(startPassage((index) => moved.push(index)), true)
    assert.equal(stopSpeechPlayer(), true)
    const before = queued.length

    assert.equal(nextSpeechItem(), true)
    assert.equal(nextSpeechItem(), true)
    assert.equal(queued.length, before, '停止中に移っても読まない')
    let state = getSpeechPlayerSnapshot()
    assert.equal(state.status, 'stopped')
    assert.equal(state.index, 2)
    assert.equal(state.itemLabel, 'Third sentence.')
    assert.equal(state.canPlay, true)
    assert.equal(state.canPrevious, true)
    assert.equal(state.canNext, true)
    assert.deepEqual(moved.slice(-2), [1, 2], '本文の印も移った文へ動かす')

    assert.equal(previousSpeechItem(), true)
    state = getSpeechPlayerSnapshot()
    assert.equal(state.index, 1)
    assert.equal(state.status, 'stopped')
    assert.equal(queued.length, before)

    assert.equal(playSpeechPlayer(), true)
    assert.equal(getSpeechPlayerSnapshot().status, 'playing')
    assert.equal(spokenTexts(queued).at(-1), 'Second sentence.')
  })
})

test('一時停止中に移ると、前の文の続きは捨てて読まずに移り、再生で移った文の最初から読む', () => {
  withMockSpeech((queued, cancelled) => {
    startPassage()
    assert.equal(pauseSpeechPlayer(), true)
    const before = queued.length
    const cancelsBefore = cancelled()

    assert.equal(nextSpeechItem(), true)
    assert.equal(queued.length, before)
    assert.ok(cancelled() > cancelsBefore, '一時停止していた音声を捨てる')
    const state = getSpeechPlayerSnapshot()
    assert.equal(state.status, 'stopped')
    assert.equal(state.index, 1)

    playSpeechPlayer()
    assert.equal(spokenTexts(queued).at(-1), 'Second sentence.')
  })
})

test('読み終わったあとに前へを押しても読まずに移る', () => {
  withMockSpeech((queued) => {
    startPassage()
    // 最後まで読ませる（onend を順に呼ぶ）。
    for (let guard = 0; guard < 50 && getSpeechPlayerSnapshot().status === 'playing'; guard += 1) {
      queued.at(-1).onend?.()
    }
    assert.equal(getSpeechPlayerSnapshot().status, 'ended')
    assert.equal(getSpeechPlayerSnapshot().index, SENTENCES.length - 1)
    const before = queued.length

    assert.equal(previousSpeechItem(), true)
    assert.equal(previousSpeechItem(), true)
    assert.equal(queued.length, before)
    assert.equal(getSpeechPlayerSnapshot().index, SENTENCES.length - 3)
    assert.equal(getSpeechPlayerSnapshot().status, 'stopped')
  })
})

test('再生中に次へを押したときは、移った文を読む（前へは止める：speech-previous-stops.test.mjs）', () => {
  withMockSpeech((queued) => {
    startPassage()
    assert.equal(nextSpeechItem(), true)
    assert.equal(getSpeechPlayerSnapshot().status, 'playing')
    assert.equal(getSpeechPlayerSnapshot().index, 1)
    assert.equal(spokenTexts(queued).at(-1), 'Second sentence.')
  })
})
