import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { LEARNING_FIELD_TOC } from '../src/data/decks.js'
import {
  buildDeck,
  vocabularyStockCount,
  wordProgress,
  wordsForSource,
} from '../src/lib/session.js'
import { countRangeCards } from '../src/lib/wordFamilyFollow.js'
import { vocabularySessionContinuation } from '../src/lib/vocabSessionProgress.js'
import { todayIndex, useStore } from '../src/store/useStore.js'

const idsOf = (items) => items.map((item) => item.id)

// 2026-12-25 から、「まだ」と答えた5級の語にも同じ級の土台の語がすぐ前に付く。付けたカードは1回の枚数に数えない
// （requests/2026-12-25-base-word-for-every-word.json）。

// 1回10枚で数回まわすと、同じ日のうちに今日の候補を学び終える小さめの級別分野。
function smallChapter() {
  for (const level of LEARNING_FIELD_TOC) {
    for (const chapter of level.chapters) {
      const source = { type: 'levelField', levelId: level.level.id, field: chapter.fieldId }
      const count = wordsForSource(source).length
      if (count >= 14 && count <= 30) {
        return { source, count, label: `英検${level.level.label}・${chapter.field}` }
      }
    }
  }
  throw new Error('監査に使う14〜30語の級別分野が見つからない')
}

// 種を決めた乱数。出題の並びは Math.random で変わるので、種を並べて同じ並びを毎回確かめる。
function seededRandom(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = Math.imul(state ^ (state >>> 15), state | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

// 「まだ」と答えた語が全部、ほかの語より先に出ているか。「まだ」の語のすぐ前に出す土台の語
// （sadness が「まだ」なら、「覚えた」sad）は、範囲から移したものも足したものも、ほかの語に数えない。
function forgottenComeFirst(deck, forgotIds) {
  const isBaseOfForgotten = (word) => Boolean(word.familyOf?.before) && forgotIds.has(word.familyOf.id)
  const firstOther = deck.findIndex((word) => !forgotIds.has(word.id) && !isBaseOfForgotten(word))
  const lastForgotten = deck.findLastIndex((word) => forgotIds.has(word.id))
  return deck.filter((word) => forgotIds.has(word.id)).length === forgotIds.size
    && (firstOther < 0 || lastForgotten < firstOther)
}

// 2026-12-26、sad が sadness の前へ移る正しい並びを誤りと数え、約11回に1回落ちていた
// （requests/2026-12-26-vocab-repeat-test-flaky.json）。1つの並びだけでなく、200通りの並びで確かめる。
const SEEDS = 200

test('今日の候補を学び終えても、暗記は「次回待ち」で止まらず同じ教材をくり返せる', () => {
  const originalRandom = Math.random
  let movedBase = 0
  try {
    for (let seed = 1; seed <= SEEDS; seed++) {
      Math.random = seededRandom(seed)
      if (repeatSameChapter(`種${seed}`)) movedBase += 1
    }
  } finally {
    Math.random = originalRandom
  }
  assert.ok(movedBase > 0, '「覚えた」土台の語が「まだ」の語の前へ移る並びも確かめている')
})

// 1つの並びで学び終えるまで確かめ、「覚えた」土台の語が「まだ」の語の前へ移ったかを返す。
function repeatSameChapter(seedLabel) {
  const original = useStore.getState()
  const originalNow = Date.now
  const now = new Date(2026, 8, 10, 9, 0, 0, 0).getTime()
  const day = todayIndex(now)
  const { source, count, label: chapterLabel } = smallChapter()
  const label = `${chapterLabel}・${seedLabel}`
  const words = wordsForSource(source)

  try {
    Date.now = () => now
    useStore.setState({ srs: {} })

    // 級・分野カードの「暗記」から、同じ日に10枚ずつ学ぶ。はじめて出た語は1枚おきに「まだ」と答え、
    // 今日すでに答えた語は「覚えた」と答えるので、覚えた語と今日1回「まだ」と答えた語が混ざっていく。
    // （同じ語を2回まちがえると苦手として今日の候補に残る。それは tests/study-priority-trend.test.mjs で確かめる。）
    const rounds = Math.ceil(count / 10) + 3
    let roundWithoutCandidates = null
    for (let round = 1; round <= rounds; round++) {
      const srs = useStore.getState().srs
      if (roundWithoutCandidates === null && wordProgress(words, srs).ready === 0) {
        roundWithoutCandidates = round
        break
      }
      const deck = buildDeck(source, { srs, size: 10, purpose: 'study', now, day })
      assert.equal(countRangeCards(deck), 10, `${label}・${round}回目も10枚そろう`)
      assert.equal(new Set(idsOf(deck)).size, deck.length, `${label}・${round}回目に同じ語を重ねない`)
      deck.forEach((word, index) => {
        const first = !srs[word.id]
        useStore.getState().review(word.id, first && index % 2 ? 'forgot' : 'remembered', 'vocab')
      })
    }
    // 途中で今日の候補（未学習・復習どき）が尽きる。以前はここで「次回待ち」になっていた。
    assert.ok(roundWithoutCandidates !== null, `${label}は同じ日に今日の候補を学び終える`)
    // 今日の候補を学び終えたあとも、10枚ずつそろう。
    for (let round = 1; round <= 2; round++) {
      const deck = buildDeck(source, { srs: useStore.getState().srs, size: 10, purpose: 'study', now, day })
      assert.equal(countRangeCards(deck), 10, `${label}・今日の候補のあと${round}回目も10枚そろう`)
    }

    const srs = useStore.getState().srs
    assert.equal(wordProgress(words, srs).ready, 0)
    // 「1回のカード数」で選べる在庫は、今日「まだ」と答えた語も含めた教材の全語。
    assert.equal(vocabularyStockCount(source, { srs, purpose: 'study', now, day }), count)

    // 続きは、今日「まだ」と答えた語から出す。
    const forgotToday = new Set(words
      .filter((word) => srs[word.id]?.memory?.lastJudgment === 'forgot')
      .map((word) => word.id))
    assert.ok(forgotToday.size > 0)
    const next = buildDeck(source, { srs, size: 10, purpose: 'study', now, day })
    const order = next.map((word) => word.word).join('・')
    assert.ok(forgottenComeFirst(next, forgotToday), `${label}・「まだ」と答えた語から続けて出す：${order}`)
    // 「覚えた」語が先頭に出る並びは、上の確認で止まる。
    const remembered = words.find((word) => !forgotToday.has(word.id))
    const broken = [remembered, ...next.filter((word) => word.id !== remembered.id)]
    assert.equal(forgottenComeFirst(broken, forgotToday), false, `${label}・崩れた並びを見つける`)
    return next.some((word) => word.familyOf?.moved && !forgotToday.has(word.id))
  } finally {
    Date.now = originalNow
    useStore.setState(original, true)
  }
}

test('今日の候補がない日も、結果画面の「次へ進む」は同じ教材を一巡するまで続く', (t) => {
  const now = new Date(2026, 8, 10, 9, 0, 0, 0).getTime()
  const day = todayIndex(now)
  // 学習状況の集計（wordProgress）は現在時刻で数えるので、学習した日の時刻に固定する。
  // 固定しないと、翌日以降は「覚えた」語が復習日を迎え、今日の候補が0件にならない。
  const realNow = Date.now
  Date.now = () => now
  t.after(() => { Date.now = realNow })
  const { source, count, label } = smallChapter()
  const words = wordsForSource(source)
  // 全語を今日学んだ状態。半分は「覚えた」（次の復習は明日）、半分は「まだ」。
  const srs = Object.fromEntries(words.map((word, index) => [word.id, index % 2
    ? {
        box: 0, correct: 0, wrong: 1, due: day, last: day, lastAt: now,
        memory: { passes: 1, remembered: 0, forgot: 1, lastAt: now, lastJudgment: 'forgot', marks: [0] },
      }
    : {
        box: 1, correct: 1, wrong: 0, due: day + 1, last: day, lastAt: now,
        memory: { passes: 1, remembered: 1, forgot: 0, lastAt: now, lastJudgment: 'remembered', marks: [1] },
      },
  ]))
  assert.equal(wordProgress(words, srs).ready, 0)

  let cycleIds = []
  let covered = 0
  const seen = new Set()
  const inSource = new Set(idsOf(words))
  for (let set = 1; covered < count; set++) {
    assert.ok(set <= count, `${label}が一巡で終わらない`)
    const deck = buildDeck(source, { srs, size: 5, purpose: 'study', cycleIds, now, day })
    assert.equal(countRangeCards(deck), Math.min(5, count - covered), `${label}・${set}組目が空にならない`)
    const continuation = vocabularySessionContinuation({
      source,
      title: label,
      mode: 'study',
      size: 5,
      returnTo: { screen: 'vocabDecks' },
      vocabSession: { cycleIds, wordIds: idsOf(deck) },
    }, { srs, storedSize: 5, now })
    // 付けた土台の語が教材の中の語なら、それも一巡に入る。
    for (const word of deck) if (inSource.has(word.id)) seen.add(word.id)
    covered = seen.size
    if (covered < count) {
      // 「次のN語へ」は、次の回に実際に出る枚数（すぐ前に付ける土台の語も入る）。範囲の語は5枚。
      const nextDeck = buildDeck(source, { srs, size: 5, purpose: 'study', cycleIds: continuation.cycleIds, now, day })
      assert.equal(countRangeCards(nextDeck), Math.min(5, count - covered))
      const nextCount = nextDeck.length
      assert.equal(continuation.exhausted, false, `${label}・残り${count - covered}語へ続く`)
      assert.equal(continuation.nextCount, nextCount)
      assert.equal(continuation.label, `次の${nextCount}語へ`)
    } else {
      assert.equal(continuation.exhausted, true, `${label}を一巡したら終える`)
    }
    cycleIds = continuation.cycleIds
  }
  assert.equal(new Set(cycleIds.filter((id) => inSource.has(id))).size, count, '一巡のあいだ同じ語を重ねない')
})

test('級・10分野・級別分野のカードは、今日の候補がなくても「暗記」を押せる', () => {
  for (const path of [
    'src/screens/VocabLevels.jsx',
    'src/screens/VocabGroups.jsx',
    'src/screens/VocabDecks.jsx',
  ]) {
    const source = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
    assert.doesNotMatch(source, /次回待ち|次の復習日まで待つ/, `${path}: 待たせる表示が残っている`)
    assert.doesNotMatch(source, /studyDisabled=\{!(?:p|progress)\.ready\}/, `${path}: 今日の候補がないと暗記を押せない`)
    assert.match(source, /studyDisabled=\{!(?:p|progress)\.total\}/, `${path}: 語がある限り暗記を押せない`)
    assert.match(source, /今日の分は完了・くり返し練習できます/, `${path}: 今日の分を終えた案内がない`)
    // 読み上げ名は見えている注記と同じ文から作る。「まだ」が残る日に、画面は「復習が必要」、
    // 読み上げは「今日の分は完了」と食い違わせない。
    assert.match(source, /note=\{note\}/, `${path}: 注記を1か所で決めていない`)
    assert.match(source, /studyAriaLabel=\{`[^`]*\$\{note\}`\}/, `${path}: 読み上げ名が注記と食い違いうる`)
  }
})
