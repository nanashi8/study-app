import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import {
  WRITING_EXERCISES,
  WRITING_GRAMMAR,
  WRITING_LEVEL_ORDER,
  WRITING_LEVEL_PROFILES,
  writingExercisesByLevel,
} from '../src/data/writing.js'
import { MORE_WRITING_GRAMMAR } from '../src/data/writing-grammar-more.js'
import {
  buildWritingTokenText,
  isWritingTokenOrderCorrect,
  maskWritingHintWord,
  writingHintLetterCount,
  shuffledWritingTokens,
  writingNextTokenGuide,
  writingTokenPositionResults,
  writingWordTokens,
} from '../src/lib/writing.js'
import {
  isWritingSegmentComplete,
  writingSegmentCards,
  writingSegmentPositionResults,
  writingThemeSteps,
} from '../src/lib/writingBranch.js'
import {
  decodeProgress,
  encodeProgress,
  summarizePayload,
} from '../src/lib/progressCode.js'

// テーマ別のすべての区切りの文（内容 × 書き出し・表現、2026-12-12 から）。
const allSteps = () => WRITING_EXERCISES.flatMap((exercise) => [...writingThemeSteps(exercise)].map((step) => ({ exercise, ...step })))

test('テーマ別英作文は全7級に入試のお題が3題ずつあり、級ごとの目標を持つ', () => {
  assert.equal(WRITING_EXERCISES.length, 21)
  for (const level of WRITING_LEVEL_ORDER) {
    const profile = WRITING_LEVEL_PROFILES[level]
    const exercises = writingExercisesByLevel(level)
    assert.ok(profile?.goal && profile?.target, level)
    assert.equal(exercises.length, 3, level)
    for (const exercise of exercises) {
      assert.ok(exercise.genre && exercise.scene && exercise.task && exercise.question, exercise.id)
      assert.ok(exercise.rubric.length >= 2, exercise.id)
    }
  }
})

test('英作文の一文を単語カードへ分け、並び替えた語順を判定できる', () => {
  const text = 'Last Sunday, I went to the park with my family.'
  const ordered = writingWordTokens(text)
  const shuffled = shuffledWritingTokens(text, 'writing-test')

  assert.equal(buildWritingTokenText(ordered), text)
  assert.deepEqual(
    shuffled.map((token) => token.word).sort(),
    ordered.map((token) => token.word).sort(),
  )
  assert.equal(
    shuffled.every((token, index) => token.originalIndex === index),
    false,
  )
  assert.equal(isWritingTokenOrderCorrect(shuffled, text), false)
  assert.equal(isWritingTokenOrderCorrect(ordered, text), true)
})

test('英作文の語カードは置いた位置ごとに正誤を即時判定する', () => {
  const text = 'Last Sunday, I went to the park with my family.'
  const ordered = writingWordTokens(text)

  assert.deepEqual(
    writingTokenPositionResults([ordered[0], ordered[2]], text),
    [true, false],
  )
  assert.deepEqual(
    writingTokenPositionResults(ordered.slice(0, 4), text),
    [true, true, true, true],
  )
})

test('ヒントありでは最初の誤位置、または次の未配置語を1語ずつ案内する', () => {
  const text = 'Last Sunday, I went to the park with my family.'
  const ordered = writingWordTokens(text)

  assert.deepEqual(writingNextTokenGuide([], text), {
    index: 0,
    position: 1,
    word: 'Last',
    masked: 'L___',
    letters: 4,
    correction: false,
  })
  assert.deepEqual(writingNextTokenGuide(ordered.slice(0, 2), text), {
    index: 2,
    position: 3,
    word: 'I',
    masked: 'I',
    letters: 1,
    correction: false,
  })
  assert.deepEqual(writingNextTokenGuide([ordered[0], ordered[2]], text), {
    index: 1,
    position: 2,
    word: 'Sunday,',
    masked: 'S_____,',
    letters: 6,
    correction: true,
  })
  assert.equal(writingNextTokenGuide(ordered, text), null)
})

test('ヒントは頭文字と文字数だけを出し、答えの語をそのまま見せない', () => {
  assert.equal(maskWritingHintWord('went'), 'w___')
  assert.equal(maskWritingHintWord("don't"), "d__'_")
  assert.equal(maskWritingHintWord('“Yes,'), '“Y__,')
  assert.equal(writingHintLetterCount('“Yes,'), 3)

  // 2文字以上のカードは、ヒントだけでは書き写せない。
  for (const { exercise, seg } of allSteps()) {
    for (const card of writingSegmentCards(seg)) {
      const masked = maskWritingHintWord(card.word)
      assert.equal(masked.length, card.word.length, card.word)
      if (writingHintLetterCount(card.word) > 1) {
        assert.notEqual(masked, card.word, `${exercise.id}: ${card.word}`)
        assert.ok(masked.includes('_'), `${exercise.id}: ${card.word}`)
      }
    }
  }
})

test('英作文の画面は、開く操作なしに次の1語の答えを出さない', () => {
  const source = readFileSync(new URL('../src/screens/WritingPlay.jsx', import.meta.url), 'utf8')
  assert.ok(source.includes('nextCard.masked'), '伏せ字のヒントを出していない')
  assert.ok(
    source.includes('answerKey === stepKey ? nextCard.word : nextCard.masked'),
    '答えのカードを、開いたときだけに限っていない',
  )
  assert.equal(
    source.split('nextCard.word').length - 1,
    1,
    '答えのカードを、開く操作の外でも表示している',
  )
})

test('全区切りの語句カードを位置ごとに判定できる', () => {
  let optionCount = 0
  let cardCount = 0
  for (const { id, seg, alt } of allSteps()) {
    const cards = writingSegmentCards(seg)
    optionCount += 1
    cardCount += cards.length
    assert.ok(cards.length > 1, id)
    assert.ok(writingSegmentPositionResults(cards, seg, alt).every(Boolean), id)
    for (const text of alt) assert.ok(isWritingSegmentComplete(writingSegmentCards(text), seg, alt), `${id}: 別の語順が正解にならない`)
  }
  assert.equal(optionCount, 1008)
  assert.ok(cardCount > optionCount)
})

test('同じseedの語カードは同じ順序になり、重複語も失わない', () => {
  const text = 'I think I can do it.'
  const first = shuffledWritingTokens(text, 'same-seed')
  const second = shuffledWritingTokens(text, 'same-seed')
  const ordered = writingWordTokens(text)

  assert.deepEqual(first, second)
  assert.equal(first.filter((token) => token.word === 'I').length, 2)
  assert.equal(new Set(first.map((token) => token.id)).size, first.length)
  assert.deepEqual(
    writingTokenPositionResults(
      [ordered[2], ordered[1], ordered[0], ...ordered.slice(3)],
      text,
    ),
    [true, true, true, true, true, true],
  )
})

test('全マイ文法カードは一意で、解説・型・例文を備える', () => {
  assert.equal(
    new Set(WRITING_GRAMMAR.map((item) => item.id)).size,
    WRITING_GRAMMAR.length,
  )
  for (const item of WRITING_GRAMMAR) {
    assert.ok(item.title && item.pattern && item.explanation, item.id)
    assert.ok(item.example?.en && item.example?.ja, item.id)
  }

  // 2026-12-10 にテーマ別を入試のお題で作り直したとき、もとからあるカードのうち新しい課題で使わない
  // 16枚は、マイ文法に保存した人のために残した（カードとして反復できる）。足したカードはどれも課題で使う。
  const used = new Set(allSteps().flatMap(({ option, expr }) => [expr.grammarId, option.grammarId]).filter(Boolean))
  for (const item of MORE_WRITING_GRAMMAR) assert.ok(used.has(item.id), `${item.id}: unused`)
  assert.deepEqual(
    WRITING_GRAMMAR.filter((item) => !used.has(item.id)).map((item) => item.id),
    ['wg_be_intro', 'wg_email_opening', 'wg_invitation', 'wg_wh_question', 'wg_causal', 'wg_counterresponse',
      'wg_hedged_conclusion', 'wg_qualified_claim', 'wg_nominalization', 'wg_advanced_counter', 'wg_policy_condition', 'wg_synthesis'],
  )
  for (const { id, expr, option } of allSteps()) {
    assert.ok(WRITING_GRAMMAR.some((item) => item.id === expr.grammarId), id)
    if (option.grammarId) assert.ok(WRITING_GRAMMAR.some((item) => item.id === option.grammarId), id)
  }
})

test('進捗コードはマイ文法と級別英作文履歴を保持する', () => {
  const state = {
    srs: {},
    kotenSrs: {},
    kotenInterpretationSrs: {},
    myList: ['student'],
    myGrammarList: ['wg_be_intro'],
    writingProgress: {
      wt_5_important_thing: {
        completed: 2,
        lastText: 'I am a student.',
        lastMode: 'guide',
        lastDay: 1,
        bestWords: 5,
        grammarIds: ['wg_be_intro'],
      },
    },
    kotenWordList: [],
    kotenGrammarList: [],
    readingsDone: [],
    mathDone: [],
    mathMastery: {},
    skillStats: {},
    diagnosticHistory: [],
    engPos: null,
    portalOrder: [],
    portalHidden: [],
    stats: {},
    settings: {},
  }
  const restored = decodeProgress(encodeProgress(state))
  assert.deepEqual(restored.myGrammarList, ['wg_be_intro'])
  assert.equal(restored.writingProgress.wt_5_important_thing.completed, 2)
  assert.equal(summarizePayload(restored).myGrammar, 1)
  assert.equal(summarizePayload(restored).writing, 1)
  assert.throws(
    () => decodeProgress(encodeProgress({ ...state, writingProgress: [] })),
    /writingProgress/,
  )
  assert.throws(
    () => decodeProgress(encodeProgress({ ...state, myGrammarList: {} })),
    /myGrammarList/,
  )
})
