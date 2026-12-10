// スペルのテストの記録を、意味のテストの記録と別に持つことを確かめる。
// 依頼 requests/2026-12-11-vocab-test-meaning-spelling.json の records-separate。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_WORDS } from '../src/data/vocab.js'
import { PHRASES } from '../src/data/phrases.js'
import { progressStateFromCloud } from '../src/lib/cloudSync.js'
import { decodeProgress, encodeProgress, PERSISTED_PROGRESS_FIELDS, selectProgressState } from '../src/lib/progressCode.js'
import { progressResetFieldsForGroups } from '../src/lib/progressReset.js'
import { spellingQuizParams, withSpellingStatus } from '../src/lib/spellingQuiz.js'
import { summarizeVocabularySrsItems } from '../src/lib/vocabScheduler.js'
import {
  phraseSessionContinuation,
  vocabularySessionContinuation,
} from '../src/lib/vocabSessionProgress.js'
import { progressStateFromPayload, useStore } from '../src/store/useStore.js'

const entry = (box) => ({ box, correct: 1, wrong: 0, due: 0, last: 0, lastResult: 'correct' })

test('スペルの答えは spellingSrs に残り、意味のテストの記録（srs）を変えない', () => {
  const original = useStore.getState()
  const word = ALL_WORDS[0]
  const phrase = PHRASES[0]
  try {
    useStore.setState({ srs: {}, spellingSrs: {} })
    const receipt = useStore.getState().reviewSpelling(word.id, 'correct', 'vocab')
    useStore.getState().reviewSpelling(phrase.id, 'wrong', 'usage')
    const state = useStore.getState()
    assert.equal(receipt.field, 'spellingSrs')
    assert.ok(state.spellingSrs[word.id], 'スペルの記録がない')
    assert.ok(state.spellingSrs[phrase.id], '熟語のスペルの記録がない')
    assert.equal(state.srs[word.id], undefined, '意味のテストの記録に入った')
    assert.equal(state.srs[phrase.id], undefined, '意味のテストの記録に入った')
    // 意味のテストの答えはスペルの記録へ入らない。
    useStore.getState().review(word.id, 'wrong', 'vocab')
    assert.equal(useStore.getState().spellingSrs[word.id].correct, 1)
    assert.equal(useStore.getState().spellingSrs[word.id].wrong ?? 0, 0)
  } finally {
    useStore.setState(original, true)
  }
})

test('スペルの記録は保存・進捗コード・同期・リセットで意味の記録と同じに扱う', () => {
  assert.ok(PERSISTED_PROGRESS_FIELDS.includes('spellingSrs'))
  assert.ok(progressResetFieldsForGroups(['review']).includes('spellingSrs'))
  const state = useStore.getState()
  const portable = selectProgressState({ ...state, spellingSrs: { [ALL_WORDS[0].id]: entry(3) } })
  assert.deepEqual(decodeProgress(encodeProgress(portable)).spellingSrs, portable.spellingSrs)
  assert.deepEqual(progressStateFromPayload(portable).spellingSrs, portable.spellingSrs)
  assert.deepEqual(progressStateFromCloud(portable, state).spellingSrs, portable.spellingSrs)
  // 古いクラウド保存にこの項目が無いときは、端末のスペルの記録を消さない。
  const current = { ...state, spellingSrs: { local: entry(2) } }
  assert.deepEqual(progressStateFromCloud({}, current).spellingSrs, current.spellingSrs)
  // 古い進捗コード（項目なし）は空の記録として読む。
  assert.deepEqual(progressStateFromPayload({}).spellingSrs, {})
})

test('自作単語を消す・まとめると、スペルの記録も同じに消える・まとまる', () => {
  const original = useStore.getState()
  try {
    useStore.setState({
      customWords: [
        { id: 'custom_a', word: 'alpha', meanings: ['あ'], pos: 'noun', custom: true },
        { id: 'custom_b', word: 'beta', meanings: ['い'], pos: 'noun', custom: true },
      ],
      srs: {},
      spellingSrs: { custom_a: entry(2), custom_b: entry(1) },
    })
    useStore.getState().deleteCustomEntries({ wordIds: ['custom_b'] })
    assert.deepEqual(Object.keys(useStore.getState().spellingSrs), ['custom_a'])
  } finally {
    useStore.setState(original, true)
  }
})

test('入口カードの進み具合は、意味とスペルを別に数える', () => {
  const original = useStore.getState()
  const words = ALL_WORDS.slice(0, 5)
  try {
    useStore.setState({ srs: {}, spellingSrs: {} })
    useStore.getState().review(words[0].id, 'correct', 'vocab')
    useStore.getState().reviewSpelling(words[1].id, 'wrong', 'vocab')
    useStore.getState().reviewSpelling(words[2].id, 'correct', 'vocab')
    const { srs, spellingSrs } = useStore.getState()
    const status = withSpellingStatus(summarizeVocabularySrsItems(words, srs), words, spellingSrs)
    assert.deepEqual(status.quiz, { correct: 1, incorrect: 0, unanswered: 4 })
    assert.deepEqual(status.spelling, { correct: 1, incorrect: 1, unanswered: 3 })
  } finally {
    useStore.setState(original, true)
  }
})

test('結果画面の「次へ」は、スペルの回ならスペルのテストで続ける', () => {
  const vocab = vocabularySessionContinuation({
    ...spellingQuizParams({ source: { type: 'level', levelId: '5' }, mode: 'quiz', title: '英検5級' }),
    vocabSession: { wordIds: [] },
  }, { srs: {} })
  assert.equal(vocab.destination.screen, 'vocabQuiz')
  assert.equal(vocab.destination.params.quizType, 'spelling')
  const phrase = phraseSessionContinuation({
    ...spellingQuizParams({ source: { type: 'phrase', kind: 'idiom', levelId: '5' }, mode: 'quiz', title: '熟語' }),
    phraseSession: { itemIds: [] },
  }, { srs: {} })
  assert.equal(phrase.destination.screen, 'phraseQuiz')
  assert.equal(phrase.destination.params.quizType, 'spelling')
  const meaning = vocabularySessionContinuation({ source: { type: 'level', levelId: '5' }, mode: 'quiz' }, { srs: {} })
  assert.equal(meaning.destination.params.quizType, undefined)
})
