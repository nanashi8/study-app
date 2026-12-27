// 効果音の依頼（requests/2026-12-15-sound-effects.json）の受け入れ条件。
// 2026-12-15 利用者：効果音は？／効果音を付けて、ミュートボタンで種類別にオンオフできるようにして
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import {
  SOUND_EFFECTS,
  playAnswerSound,
  playMarkSound,
  playResultSound,
  playSound,
  resetSoundEffectsForTest,
} from '../src/lib/soundEffects.js'
import {
  SOUND_KINDS,
  SPEECH_MUTE_NAME,
  getSoundSettings,
  isSoundOff,
  isSpeechMuted,
  loadSpeechMute,
  setAllSoundOff,
  setSoundOff,
} from '../src/lib/speechMute.js'

const root = new URL('../', import.meta.url).pathname
const read = (path) => readFileSync(join(root, path), 'utf8')

function sourceFiles(dir) {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = `${dir}/${name}`
    if (statSync(join(root, path)).isDirectory()) return sourceFiles(path)
    return /\.(js|jsx)$/.test(name) ? [path] : []
  })
}
const SCREEN_FILES = [...sourceFiles('src/screens'), ...sourceFiles('src/components')]

// 端末の音の部品の代わり。作った音（高さ・始まり）を積む。
function fakeAudioContext() {
  const started = []
  const param = () => ({ setValueAtTime() {}, exponentialRampToValueAtTime() {} })
  return {
    started,
    state: 'running',
    currentTime: 0,
    destination: {},
    createOscillator() {
      const osc = { type: 'sine', frequency: param(), connect() {}, start: (at) => started.push(at), stop() {} }
      return osc
    },
    createGain: () => ({ gain: param(), connect() {} }),
  }
}

// 学習者の答え・印を記録するストアの操作。これを呼ぶファイルは、どれも表（ANSWER_SITES）で分ける。
const RECORD_ACTIONS = [
  'review', 'reviewSpelling', 'reviseReview', 'reviewEtymology', 'reviewKoten', 'reviewKotenGrammar', 'reviewSubjectTerm',
  'reviewKotenCulture', 'reviewKokugoVocab', 'reviewKotenInterpretation', 'reviewKanbun', 'reviewKanbunKundoku', 'reviewKanbunReading',
  'reviewLearningContent', 'reviewCustomCard', 'recordGrammarDiagnosticAnswer', 'recordMathExamAttempt',
  'recordMathCalcAttempt', 'recordSubjectPractice', 'recordGrammarReference', 'recordMathStory',
  'recordContentQuizResult', 'recordSkillResult', 'recordDiagnosticResult', 'recordWritingCompletion',
  'recordDragonVeinSession',
]

// 答えの音・印の音を鳴らす場所の全件。sounds はそのファイルが使う鳴らし方。
// 記録の操作を呼ぶファイルと、正誤をその場で出す部品をすべて並べる。音を鳴らさないファイルは why に理由を書く。
const ANSWER_SITES = Object.freeze({
  // 選ぶテスト・暗記カード（答えを記録する行ごとに playResultSound）。
  'src/screens/CustomCardQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/CustomCardStudy.jsx': { sounds: ['playResultSound'] },
  'src/screens/DictationPlay.jsx': { sounds: ['playResultSound'] },
  'src/screens/EtymologyQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/EtymologyStudy.jsx': { sounds: ['playResultSound'] },
  'src/screens/GrammarQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/KanbunKundokuQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/KanbunReadingQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/KanbunQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/KanbunStudy.jsx': { sounds: ['playResultSound'] },
  'src/screens/KokugoVocabQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/KokugoVocabStudy.jsx': { sounds: ['playResultSound'] },
  'src/screens/KotenCultureQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/KotenCultureStudy.jsx': { sounds: ['playResultSound'] },
  'src/screens/KotenGrammarQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/KotenGrammarStudy.jsx': { sounds: ['playResultSound'] },
  'src/screens/KotenInterpretationQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/KotenQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/KotenStudy.jsx': { sounds: ['playResultSound'] },
  'src/screens/ListeningQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/PhraseQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/PhraseStudy.jsx': { sounds: ['playResultSound'] },
  'src/screens/SpellingQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/SubjectQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/SubjectStudy.jsx': { sounds: ['playResultSound'] },
  'src/screens/VocabQuiz.jsx': { sounds: ['playResultSound'] },
  'src/screens/VocabStudy.jsx': { sounds: ['playResultSound'] },
  'src/screens/WritingGrammarReview.jsx': { sounds: ['playResultSound'] },
  'src/screens/SubjectPractice.jsx': { sounds: ['playResultSound'] },
  'src/components/LiteratureVocabularySheet.jsx': { sounds: ['playResultSound'] },
  // 数学：行の答え合わせ・一手ごと。「わからない」は不正解の音。
  'src/screens/MathSolve.jsx': { sounds: ['playAnswerSound', 'playResultSound'] },
  'src/screens/MathExamSolve.jsx': { sounds: ['playAnswerSound', 'playResultSound'] },
  'src/screens/MathCalcSolve.jsx': { sounds: ['playAnswerSound', 'playResultSound'] },
  // 読解・現代文・名作：選んだ（並べ終えた）その場で答え合わせ。
  'src/screens/GendaiLesson.jsx': { sounds: ['playAnswerSound', 'playCompleteSoon'] },
  'src/screens/BasicReadingLesson.jsx': { sounds: ['playAnswerSound', 'playCompleteSoon'] },
  'src/components/ReadingComprehensionCheck.jsx': { sounds: ['playAnswerSound', 'playCompleteSoon'] },
  'src/screens/LiteratureReader.jsx': { sounds: ['playAnswerSound', 'playSound'] },
  // 英作文：置いた瞬間に正誤が出るカード。
  'src/screens/WritingPlay.jsx': { sounds: ['playAnswerSound'] },
  'src/components/WordOrderExercise.jsx': { sounds: ['playAnswerSound'] },
  // 5語の英文：タイルを置くたび、学習の「覚えた」「まだ」。
  'src/components/WordSentenceQuestion.jsx': { sounds: ['playAnswerSound', 'playResultSound'] },
  // 一覧で払って付ける印・参考書の「理解した」「まだまだ」：暗記カードの音。
  'src/screens/VocabDecks.jsx': { sounds: ['playMarkSound'] },
  'src/components/NormalLearningRecordList.jsx': { sounds: ['playMarkSound'] },
  'src/components/LearningContentCatalog.jsx': { sounds: ['playMarkSound'] },
  'src/components/GrammarStudyRecord.jsx': { sounds: ['playSound'] },
  // 音を鳴らさない（理由つき）。
  'src/screens/WritingExam.jsx': { sounds: [], why: '置いた瞬間の正誤は WordOrderExercise（liveFeedback）が鳴らす。終わりは CompletionSound' },
  'src/screens/GrammarReference.jsx': { sounds: [], why: '「理解した」「まだまだ」は GrammarStudyRecord が鳴らす' },
  'src/screens/GrammarStrandReference.jsx': { sounds: [], why: '「理解した」「まだまだ」は GrammarStudyRecord が鳴らす' },
  'src/screens/MathStory.jsx': { sounds: [], why: '「理解した」「まだまだ」は GrammarStudyRecord が鳴らす' },
  'src/screens/MathIntro.jsx': { sounds: [], why: '「理解した」「まだまだ」は GrammarStudyRecord が鳴らす' },
  'src/screens/Diagnostic.jsx': { sounds: [], why: '実力診断は1問ずつ正誤を見せない（音で答えが分かってしまう）。結果で CompletionSound' },
  'src/screens/SessionResult.jsx': { sounds: [], why: '結果の画面。答えの記録はせず、CompletionSound だけ' },
})

function recordCallers() {
  const callers = new Set()
  const names = RECORD_ACTIONS.join('|')
  for (const file of SCREEN_FILES) {
    const text = read(file)
    const direct = new RegExp(`(^|[^.\\w])(${names})\\(`, 'm').test(text)
    const selected = new RegExp(`useStore\\(\\(?\\w+\\)? => \\w+\\.(${names})\\)`).test(text)
    if (direct || selected) callers.add(file)
  }
  return callers
}

test('音の部品：正解・不正解・覚えた・まだ・完了の5つを Web Audio で作り、種類がオフなら鳴らさない', () => {
  assert.deepEqual(Object.keys(SOUND_EFFECTS).sort(), ['again', 'complete', 'correct', 'know', 'wrong'])
  assert.deepEqual(
    Object.fromEntries(Object.entries(SOUND_EFFECTS).map(([name, effect]) => [name, effect.kind])),
    { correct: 'answer', wrong: 'answer', know: 'card', again: 'card', complete: 'complete' },
  )
  assert.doesNotMatch(read('src/lib/soundEffects.js'), /new Audio\(|\.mp3|\.wav/, '音声ファイルを置かない')
  const ctx = fakeAudioContext()
  resetSoundEffectsForTest(ctx)
  setAllSoundOff(false)
  try {
    for (const name of Object.keys(SOUND_EFFECTS)) {
      const before = ctx.started.length
      assert.equal(playSound(name), true, `${name} が鳴らない`)
      assert.equal(ctx.started.length - before, SOUND_EFFECTS[name].notes.length)
    }
    // 種類ごとのオフ：その種類だけ鳴らさない。
    for (const kind of ['answer', 'card', 'complete']) {
      resetSoundEffectsForTest(ctx)
      setSoundOff(kind, true)
      for (const [name, effect] of Object.entries(SOUND_EFFECTS)) {
        assert.equal(playSound(name), effect.kind !== kind, `${kind} をオフにしたときの ${name}`)
      }
      setSoundOff(kind, false)
    }
    // 自動の読み上げのオフは効果音を止めない。
    resetSoundEffectsForTest(ctx)
    setSoundOff('speech', true)
    assert.equal(playSound('correct'), true)
    setSoundOff('speech', false)
    // 記録の値から音へ。
    resetSoundEffectsForTest(ctx)
    for (const value of ['correct', 'wrong', 'unknown', 'remembered', 'forgot']) playResultSound(value)
    playAnswerSound(true)
    playAnswerSound(false)
    playMarkSound('correct')
    playMarkSound('forgot')
    assert.deepEqual(resetSoundEffectsForTest(ctx), ['correct', 'wrong', 'wrong', 'know', 'again', 'correct', 'wrong', 'know', 'again'])
    // 完了の音は続けて鳴らさない（結果の画面と完了レポートの重なり）。
    assert.equal(playSound('complete'), true)
    assert.equal(playSound('complete'), false)
    // 音の部品のない端末では何もしない。
    resetSoundEffectsForTest(null)
    const previous = globalThis.AudioContext
    delete globalThis.AudioContext
    assert.equal(playSound('correct'), false)
    if (previous) globalThis.AudioContext = previous
  } finally {
    resetSoundEffectsForTest(null)
    setAllSoundOff(false)
  }
})

test('正解・不正解：答えや印を記録するすべてのファイルが表にあり、表のとおりに音を鳴らす', () => {
  const callers = recordCallers()
  const missing = [...callers].filter((file) => !ANSWER_SITES[file])
  assert.deepEqual(missing, [], '答えを記録するのに表にないファイル。音を鳴らして ANSWER_SITES に足す')
  for (const [file, site] of Object.entries(ANSWER_SITES)) {
    const text = read(file)
    if (!site.sounds.length) {
      assert.ok(site.why, `${file} に鳴らさない理由がない`)
      continue
    }
    for (const name of site.sounds) {
      assert.match(text, new RegExp(`\\b${name}\\(`), `${file} が ${name} を呼んでいない`)
      assert.match(text, new RegExp(`import \\{[^}]*\\b${name}\\b[^}]*\\} from '\\.\\./lib/soundEffects\\.js'`), `${file} が ${name} を読み込んでいない`)
    }
  }
})

test('暗記カード・テスト：答えを記録する行（receipts.set）のすぐ前で、その答えの音を鳴らす', () => {
  let total = 0
  for (const file of SCREEN_FILES) {
    const lines = read(file).split('\n')
    lines.forEach((line, index) => {
      const match = line.match(/^\s*receipts\.set\(\w+, (\w+)\((.*)\)\)\s*$/)
      if (!match) return
      total += 1
      assert.match(lines[index - 1], /^\s*playResultSound\(/, `${file}:${index + 1} の記録の前に音がない`)
      // 選び直しは新しい答え、最初の答えは記録する答えと同じ値で鳴らす。
      const sound = lines[index - 1].match(/playResultSound\((.*)\)\s*$/)[1]
      assert.ok(match[2].includes(sound), `${file}:${index + 1} の音（${sound}）が記録の答えと違う`)
    })
  }
  // 選ぶテスト・暗記カードの26画面 × 最初の答えと選び直しの2か所。
  assert.equal(total, 54) // 2026-12-27、漢文の読解（KanbunReadingQuiz.jsx）で2か所増えた（requests/2026-12-27-university-exam-gaps.json）。
})

test('暗記カード：「覚えた」「まだ」は暗記カードの音、テストの答えは正解・不正解の音に分かれる', () => {
  for (const file of SCREEN_FILES.filter((path) => /Study\.jsx$/.test(path))) {
    const text = read(file)
    if (!/receipts\.set/.test(text)) continue
    assert.match(text, /const result = \w+ \? 'remembered' : 'forgot'/, `${file} の答えが覚えた／まだではない`)
  }
  assert.match(read('src/components/GrammarStudyRecord.jsx'), /playSound\(result === 'understood' \? 'know' : 'again'\)/)
})

test('完了：学習を終える表示のすべてに完了の音がある', () => {
  // 画面ごとの終わりの表示（if (done) / if (finished) で返す画面）。
  const doneScreens = SCREEN_FILES.filter((file) => /^\s*if \((done|finished)( && completedResult)?\) \{\s*$/m.test(read(file)))
  // 2026-12-23、会話表現の会話の画面（ConversationPlay.jsx）で 26（requests/2026-12-23-conversation-story.json）。
  assert.equal(doneScreens.length, 27) // 2026-12-27、漢文の読解（KanbunReadingQuiz.jsx）で1つ増えた（requests/2026-12-27-university-exam-gaps.json）。
  for (const file of doneScreens) {
    const text = read(file)
    const block = text.slice(text.search(/^\s*if \((done|finished)( && completedResult)?\) \{\s*$/m))
    const body = block.slice(0, block.indexOf('\n  }\n'))
    assert.match(body, /<CompletionSound \/>/, `${file} の終わりの表示に完了の音がない`)
  }
  // 完了レポート（それを使う全画面）・結果の画面の3つの返し方・実力診断の結果。
  assert.match(read('src/components/StudyCompletionReport.jsx'), /<CompletionSound \/>/)
  assert.equal((read('src/screens/SessionResult.jsx').match(/<CompletionSound \/>/g) ?? []).length, 3)
  assert.match(read('src/screens/Diagnostic.jsx'), /phase === 'result'[\s\S]{0,200}<CompletionSound \/>/)
  // 最後の問題でその場で終わる読解・名作。
  for (const file of ['src/screens/GendaiLesson.jsx', 'src/screens/BasicReadingLesson.jsx', 'src/components/ReadingComprehensionCheck.jsx']) {
    assert.match(read(file), /playCompleteSoon\(\)/, `${file} に完了の音がない`)
  }
  assert.match(read('src/screens/LiteratureReader.jsx'), /const completeWork = \(\) => \{\n\s*playSound\('complete'\)/)
  assert.match(read('src/components/CompletionSound.jsx'), /playSound\('complete'\)/)
})

test('ミュートの欄：4種類を1つずつ切り替え、全部まとめても切り替えられ、端末に保つ', async () => {
  assert.deepEqual(SOUND_KINDS.map((kind) => kind.id), ['speech', 'answer', 'card', 'complete'])
  const shell = read('src/components/AppShell.jsx')
  const button = shell.slice(shell.indexOf('function SpeechMuteButton'), shell.indexOf('// 各画面のタイトル用ヘッダー。'))
  for (const part of ['SOUND_KINDS.map', 'role="switch"', 'aria-checked={on}', 'toggleSoundOff(kind.id)', 'setAllSoundOff(!allOff)', 'data-sound-panel', 'data-sound-kind={kind.id}']) {
    assert.ok(button.includes(part), `ミュートの欄に ${part} がない`)
  }

  const values = {}
  const storage = { getItem: async (name) => values[name] ?? null, setItem: (name, value) => { values[name] = value } }
  setAllSoundOff(false)
  await loadSpeechMute(storage)
  for (const kind of SOUND_KINDS.map((item) => item.id)) {
    setSoundOff(kind, true)
    assert.equal(isSoundOff(kind), true)
    assert.equal(values[SPEECH_MUTE_NAME].off[kind], true)
    assert.equal(getSoundSettings()[kind], true)
    setSoundOff(kind, false)
  }
  // 自動の読み上げのオフ＝今までのミュート。
  setSoundOff('speech', true)
  assert.equal(isSpeechMuted(), true)
  setSoundOff('speech', false)
  // 開き直し：種類ごとの値を読み戻す。
  await loadSpeechMute({ getItem: async () => ({ muted: false, off: { speech: false, answer: true, card: false, complete: true } }), setItem() {} })
  assert.deepEqual({ ...getSoundSettings() }, { speech: false, answer: true, card: false, complete: true })
  setAllSoundOff(true)
  assert.ok(SOUND_KINDS.every((kind) => isSoundOff(kind.id)))
  setAllSoundOff(false)
})
