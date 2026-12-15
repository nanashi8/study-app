// 上部バーのミュートの依頼（requests/2026-12-13-speech-mute.json）の受け入れ条件。
// 2026-12-13 利用者：アプリの音を出させないミュートボタンを画面下部のコントロールか上部バーか適切な位置に実装しなさい。
//   （確認への答え）上部バー・自分で押した読み上げは鳴らす・端末に保つ・ミュートにした瞬間に読み上げ中の声を止める。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { dismissSpeechPlayer, getSpeechPlayerSnapshot, pauseSpeechPlayer, playSpeechItems, playSpeechPlayer } from '../src/lib/speech-player.js'
import { createCardSpeechPanel, syncCardSpeechState } from '../src/lib/cardSpeechPanel.js'
import { SPEECH_MUTE_NAME, isSpeechMuted, loadSpeechMute, setSpeechMuted, subscribeSpeechMute } from '../src/lib/speechMute.js'

const root = new URL('../', import.meta.url).pathname
const read = (path) => readFileSync(join(root, path), 'utf8')

function sourceFiles(dir) {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = `${dir}/${name}`
    if (statSync(join(root, path)).isDirectory()) return sourceFiles(path)
    return /\.(js|jsx)$/.test(name) ? [path] : []
  })
}

// 読み上げを始める呼び出し（playSpeechItems・speak・speakWith）の全か所を、自動か押した操作かに分けた表。
// 読み上げの部品そのもの（tts.js・speech-player.js）は除く。呼び出しを足したら、ここへ分けて足す。
const CALL_SITES = Object.freeze({
  // 自動で鳴る。guard のファイルで isSpeechMuted を見て止める。
  'src/lib/cardSpeechPanel.js': { kind: 'auto', count: 1, guard: 'src/components/useCardAutoSpeech.js' },
  // 書き取りは play() が出題時の自動再生（effect）と再生ボタンの両方から呼ばれる。effect の側だけ止める。
  'src/screens/DictationPlay.jsx': { kind: 'auto', count: 1, guard: 'src/screens/DictationPlay.jsx' },
  // 押した操作で始まる（ボタン・語を押す・試聴）。ミュート中も鳴らす。
  'src/screens/LiteratureReader.jsx': { kind: 'manual', count: 1 },
  'src/screens/BasicReadingLesson.jsx': { kind: 'manual', count: 1 },
  'src/screens/Reader.jsx': { kind: 'manual', count: 1 },
  // 押した単語・熟語に、不定詞のまとまり（To deal with）を押したときの読み上げを足して3（requests/2026-12-15-infinitive-usage-gloss.json）。
  'src/components/LayeredReadingText.jsx': { kind: 'manual', count: 3 },
  'src/components/SpeechSettings.jsx': { kind: 'manual', count: 2 },
  'src/components/SpeakButton.jsx': { kind: 'manual', count: 1 },
  'src/components/LongSentenceTranslation.jsx': { kind: 'manual', count: 1 },
  'src/components/ExtendedReader.jsx': { kind: 'manual', count: 1 },
  'src/lib/listening.js': { kind: 'manual', count: 1 },
})
const SPEECH_CORE = new Set(['src/lib/tts.js', 'src/lib/speech-player.js', 'src/lib/speechMute.js'])

function actualCallSites() {
  const found = {}
  for (const file of sourceFiles('src')) {
    if (file.startsWith('src/data/') || SPEECH_CORE.has(file)) continue
    const count = (read(file).match(/\b(playSpeechItems|speak|speakWith)\(/g) ?? []).length
    if (count) found[file] = count
  }
  return found
}

// 端末の読み上げの代わりに、読み始めた文を queued に積む（tests/speech-move-stopped.test.mjs と同じ）。
function withMockSpeech(run) {
  const previousWindow = globalThis.window
  const PreviousUtterance = globalThis.SpeechSynthesisUtterance
  const queued = []
  let cancelled = 0
  globalThis.window = {
    speechSynthesis: {
      getVoices: () => [],
      cancel: () => { cancelled += 1 },
      pause: () => {},
      resume: () => {},
      speak: (utterance) => queued.push(utterance),
    },
    setTimeout: (callback) => { callback(); return 0 },
    clearTimeout: () => {},
  }
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text } }
  try {
    run(queued, () => cancelled)
  } finally {
    setSpeechMuted(false)
    dismissSpeechPlayer()
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
    if (PreviousUtterance === undefined) delete globalThis.SpeechSynthesisUtterance
    else globalThis.SpeechSynthesisUtterance = PreviousUtterance
  }
}

function memoryStorage(initial = {}) {
  const values = { ...initial }
  return {
    values,
    getItem: async (name) => values[name] ?? null,
    setItem: (name, value) => { values[name] = value },
  }
}

const ITEMS = [{ label: 'apple', text: 'apple', style: 'word' }, { label: 'りんご', text: 'りんご', lang: 'ja-JP' }]

test('上部バー：メニューの左にミュートのボタンがあり、押すと種類ごとの切り替えが開き、自動の読み上げを切り替えられる', () => {
  const shell = read('src/components/AppShell.jsx')
  const bar = shell.slice(shell.indexOf('data-global-menu-bar'), shell.indexOf('data-global-menu-button'))
  assert.ok(bar.includes('<SpeechMuteButton'), '上部バーの中・メニューのボタンより前にない')
  const button = shell.slice(shell.indexOf('function SpeechMuteButton'))
  // 2026-12-15 から、押すと種類ごとの切り替えの欄が開く（tests/sound-effects.test.mjs）。
  for (const part of ['setOpen((value) => !value)', "aria-label=\"音の切り替え\"", 'aria-expanded={open}', 'role="switch"', 'toggleSoundOff(kind.id)', 'SpeakerMuted', 'SpeakerWave', 'useSyncExternalStore(subscribeSpeechMute, getSoundSettings']) {
    assert.ok(button.includes(part), `ボタンに ${part} がない`)
  }
  let calls = 0
  const stop = subscribeSpeechMute(() => { calls += 1 })
  setSpeechMuted(true)
  assert.equal(isSpeechMuted(), true)
  setSpeechMuted(false)
  assert.equal(isSpeechMuted(), false)
  stop()
  assert.equal(calls, 2)
})

test('自動：読み上げを始める全呼び出しが表に分けてあり、自動の経路はミュート中に鳴らない', () => {
  const actual = actualCallSites()
  assert.deepEqual(
    actual,
    Object.fromEntries(Object.entries(CALL_SITES).map(([file, site]) => [file, site.count])),
    '読み上げの呼び出しが増減した。自動か押した操作かを CALL_SITES に分けて足す',
  )
  const autoSites = Object.entries(CALL_SITES).filter(([, site]) => site.kind === 'auto')
  assert.equal(autoSites.length, 2)
  for (const [file, site] of autoSites) {
    assert.match(read(site.guard), /isSpeechMuted\(\)/, `${file} の自動の経路がミュートを見ていない`)
  }
  assert.match(read('src/components/useCardAutoSpeech.js'), /autoSpeak: settings\.autoSpeak && !isSpeechMuted\(\)/)
  assert.match(read('src/screens/DictationPlay.jsx'), /if \(settings\.autoSpeak !== false && !isSpeechMuted\(\)\) play\(\)/)

  // カードの自動読み上げ：ミュート中は読まずにパネルへ入れて止めておく。
  withMockSpeech((queued) => {
    setSpeechMuted(true)
    const panel = createCardSpeechPanel()
    const result = syncCardSpeechState(panel, {
      speechKey: 'word:apple', items: ITEMS, spellingHidden: false, answerOpen: false, range: 'word',
      autoSpeak: true && !isSpeechMuted(), options: { key: 'word:apple', title: '暗記' },
    })
    assert.equal(result, 'cue')
    assert.equal(queued.length, 0)
    assert.equal(getSpeechPlayerSnapshot().visible, true, 'パネルは閉じない')
  })
})

test('押した：ミュート中でも自分で押した読み上げ（🔊・再生パネルの再生）は鳴らす', () => {
  for (const [file, site] of Object.entries(CALL_SITES)) {
    if (site.kind !== 'manual') continue
    assert.doesNotMatch(read(file), /isSpeechMuted|speechMute/, `${file} は押した操作なのでミュートで止めない`)
  }
  for (const file of ['src/lib/speech-player.js', 'src/lib/tts.js']) {
    assert.doesNotMatch(read(file), /isSpeechMuted|speechMute/, `${file} でミュートを見ると押した読み上げまで止まる`)
  }
  withMockSpeech((queued) => {
    setSpeechMuted(true)
    assert.equal(playSpeechItems(ITEMS, { title: '🔊' }), true)
    assert.ok(queued.length > 0, '押した🔊が鳴らない')
    const before = queued.length
    pauseSpeechPlayer()
    assert.equal(playSpeechPlayer(), true)
    assert.ok(queued.length >= before)
  })
})

test('止める：ミュートにした瞬間に読み上げ中・一時停止中の声を止め、再生パネルは閉じない', () => {
  for (const pause of [false, true]) {
    withMockSpeech((_queued, cancelled) => {
      playSpeechItems(ITEMS, { title: '読み上げ' })
      if (pause) pauseSpeechPlayer()
      const before = cancelled()
      setSpeechMuted(true)
      assert.ok(cancelled() > before, '声を止めていない')
      const snapshot = getSpeechPlayerSnapshot()
      assert.equal(snapshot.status, 'stopped')
      assert.equal(snapshot.visible, true, '再生パネルを閉じた')
    })
  }
  // 止まっているパネル：止めても閉じない。
  withMockSpeech(() => {
    playSpeechItems(ITEMS, { title: '読み上げ' })
    setSpeechMuted(true)
    setSpeechMuted(false)
    setSpeechMuted(true)
    assert.equal(getSpeechPlayerSnapshot().visible, true)
  })
})

test('端末：ミュートは端末の別の名前に保存して読み戻し、学習記録（進捗コード・同期）には載せない', async () => {
  const savedValue = (muted) => ({ muted, off: { speech: muted, answer: false, card: false, complete: false } })
  for (const value of [true, false]) {
    const storage = memoryStorage()
    await loadSpeechMute(storage)
    setSpeechMuted(value)
    assert.deepEqual(storage.values[SPEECH_MUTE_NAME], value ? savedValue(true) : undefined)
    setSpeechMuted(!value)
    setSpeechMuted(value)
    assert.deepEqual(storage.values[SPEECH_MUTE_NAME], savedValue(value))
    // 開き直し：保存した値を読み戻す。種類別にする前の保存（{ muted }）も自動の読み上げとして引き継ぐ。
    for (const stored of [savedValue(value), { muted: value }]) {
      setSpeechMuted(!value)
      await loadSpeechMute(memoryStorage({ [SPEECH_MUTE_NAME]: stored }))
      assert.equal(isSpeechMuted(), value)
    }
  }
  // 読み戻す前に押した値は、保存の値で上書きしない。
  const storage = memoryStorage({ [SPEECH_MUTE_NAME]: { muted: false } })
  setSpeechMuted(false)
  const loading = loadSpeechMute(storage)
  setSpeechMuted(true)
  await loading
  assert.equal(isSpeechMuted(), true)
  assert.deepEqual(storage.values[SPEECH_MUTE_NAME], { muted: true, off: { speech: true, answer: false, card: false, complete: false } })
  setSpeechMuted(false)

  assert.match(read('src/components/AppShell.jsx'), /loadSpeechMute\(\)/)
  assert.doesNotMatch(read('src/store/useStore.js'), /speechMute/, 'ストアから読み上げの部品を読み込まない')
  assert.doesNotMatch(read('src/lib/progressCode.js'), /speechMute|muted/i)
  assert.doesNotMatch(read('src/store/useStore.js').slice(read('src/store/useStore.js').indexOf('const DEFAULT_SETTINGS'), read('src/store/useStore.js').indexOf('export function normalizeSettings')), /mute/i)
})
