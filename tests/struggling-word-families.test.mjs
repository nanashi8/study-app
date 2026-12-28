// 英単語の苦手の語のすぐあとに、同じ級・ほかの級の派生語（word-forms.js のまとまり）を全部続ける（2026-12-12 の依頼）。
// 2026-12-15 から、下の級の語は苦手の語のすぐ前に出す（tests/lower-level-family-first.test.mjs）。
// 2026-12-25 から、まとまりに下の級の語がない語は、台帳で決めた土台の語（同じ級の語も）を前に出す（tests/base-word-for-every-word.test.mjs）。
// word-forms.js の全まとまりの全語を1語ずつ苦手にして、級の回（暗記・テスト）を組んで確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { WORD_FORM_GROUPS } from '../src/data/word-forms.js'
import { WORDS_BY_ID } from '../src/data/vocab.js'
import {
  buildDeck,
  growDeck,
  restartSessionCount,
  wordsForSource,
} from '../src/lib/session.js'
import { STUDY_ORDER_STAGE, studyOrderKey } from '../src/lib/studyOrder.js'
import {
  baseFormIds,
  countRangeCards,
  wordFamilyMarkLabel,
  wordFamilyMemberIds,
} from '../src/lib/wordFamilyFollow.js'
import { todayIndex, useStore } from '../src/store/useStore.js'

const NOW = new Date(2026, 11, 12, 10, 0, 0, 0).getTime()
const DAY = todayIndex(NOW)
const SIZE = 10

function recorded(results) {
  const original = useStore.getState()
  const realNow = Date.now
  try {
    useStore.setState({ srs: {} })
    results.forEach((result, index) => {
      Date.now = () => NOW - 2 * 86_400_000 - (results.length - index) * 60_000
      useStore.getState().review('fixture', result, null)
    })
    return useStore.getState().srs.fixture
  } finally {
    Date.now = realNow
    useStore.setState(original, true)
  }
}

const STRUGGLING = recorded(['forgot', 'forgot', 'forgot'])
const STEADY = recorded(['remembered', 'remembered', 'remembered', 'remembered', 'remembered'])

const ALL_MEMBERS = [...new Set(WORD_FORM_GROUPS.flat())]
const rangeIdsFor = new Map()
const rangeIds = (source) => {
  const key = JSON.stringify(source)
  if (!rangeIdsFor.has(key)) rangeIdsFor.set(key, new Set(wordsForSource(source).map((word) => word.id)))
  return rangeIdsFor.get(key)
}

function checkFamilies(deck, headId, source, size) {
  const ids = deck.map((item) => item.id)
  assert.equal(new Set(ids).size, ids.length, `${headId}: 同じ語を重ねて出した`)
  const at = ids.indexOf(headId)
  assert.ok(at >= 0, `${headId}: 苦手の語が回にない`)
  const lower = baseFormIds(headId)
  const members = wordFamilyMemberIds(headId).filter((id) => !lower.includes(id))
  const leading = deck.slice(at - lower.length, at)
  assert.deepEqual(
    leading.map((item) => item.id).sort(),
    [...lower].sort(),
    `${headId}: 土台の語がすぐ前にない`,
  )
  const following = deck.slice(at + 1, at + 1 + members.length)
  assert.deepEqual(
    following.map((item) => item.id).sort(),
    [...members].sort(),
    `${headId}: 派生語がすぐあとに続いていない`,
  )
  const range = rangeIds(source)
  for (const item of [...leading, ...following]) {
    assert.equal(item.familyOf?.id, headId, `${headId}→${item.id}: 印の元の語`)
    assert.equal(item.familyOf.levelId, range.has(item.id) ? null : WORDS_BY_ID[item.id].level, `${headId}→${item.id}: 印の級`)
  }
  // 範囲から選んだ語は枚数どおり。派生語はそれに足す。
  assert.equal(countRangeCards(deck), Math.min(size, range.size), `${headId}: 範囲の語の枚数`)
  for (const item of deck) {
    if (!item.familyOf) assert.ok(range.has(item.id), `${headId}: 範囲の外の語 ${item.id} が派生語の印なしに入った`)
    if (item.familyOf?.moved) assert.ok(range.has(item.id), `${headId}: 範囲の外の語 ${item.id} を移した語にした`)
  }
}

test('word-forms.js の全まとまりの全語を苦手にした級の回で、派生語を全部すぐあとに続ける（暗記・テスト）', () => {
  // 2026-12-18、英和辞書の抜けを見出し語にして形のまとまりが 1,905 → 1,957、語が 4,822 → 4,999（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-19、同じ依頼の d〜h で形のまとまりが 1,957 → 2,017。
  // 2026-12-28、同じ依頼の i〜l で形のまとまりが 2,017 → 2,047、語が 5,186 → 5,279。
  // 2026-12-28、同じ依頼の m〜o で 2,047 → 2,078。
  // 2026-12-28、同じ依頼の p で 2,078 → 2,107。
  // 2026-12-28、同じ依頼の q〜r で 2,107 → 2,128。
  // 2026-12-28、同じ依頼の i〜z で 2,128 → 2,197。
  assert.equal(WORD_FORM_GROUPS.length, 1957 + 60 + 30 + 31 + 29 + 21 + 69)
  // 2026-12-28、同じ依頼の m〜o で 5,279 → 5,380。
  // 2026-12-28、同じ依頼の p で 5,380 → 5,482。
  // 2026-12-28、同じ依頼の q〜r で 5,482 → 5,555。
  // 2026-12-28、同じ依頼の i〜z で 5,555 → 5,792。
  assert.equal(ALL_MEMBERS.length, 4999 + 187 + 93 + 101 + 102 + 73 + 237)
  let checked = 0
  for (const id of ALL_MEMBERS) {
    const word = WORDS_BY_ID[id]
    assert.ok(word, `${id}: 見出し語がない`)
    const source = { type: 'level', levelId: word.level }
    // 派生語の1つを定着させても、入れる（定着していても入れる）。
    const members = wordFamilyMemberIds(id)
    const srs = { [id]: STRUGGLING, ...(members[0] ? { [members[0]]: STEADY } : {}) }
    for (const purpose of ['study', 'quiz']) {
      assert.equal(studyOrderKey(srs[id], { purpose, now: NOW, day: DAY }).stage, STUDY_ORDER_STAGE.struggling)
      const deck = buildDeck(source, { srs, size: SIZE, purpose, now: NOW, day: DAY })
      checkFamilies(deck, id, source, SIZE)
    }
    checked += 1
  }
  // 2026-12-28、同じ依頼の m〜o で 5,279 → 5,380。
  // 2026-12-28、同じ依頼の p で 5,380 → 5,482。
  // 2026-12-28、同じ依頼の q〜r で 5,482 → 5,555。
  // 2026-12-28、同じ依頼の i〜z で 5,555 → 5,792。
  assert.equal(checked, 4999 + 187 + 93 + 101 + 102 + 73 + 237)
})

test('分野・品詞・全語の回と、出題バランスを手で指定した回でも続ける', () => {
  const head = 'ability'
  const word = WORDS_BY_ID[head]
  const srs = { [head]: STRUGGLING }
  const sources = [
    { type: 'all' },
    { type: 'pos', pos: word.pos },
    { type: 'field', field: wordsForSource({ type: 'all' }).find((w) => w.id === head)?.field ?? word.field },
    { type: 'level', levelId: word.level },
  ].filter((source) => rangeIds(source).has(head))
  assert.ok(sources.length >= 3)
  for (const source of sources) {
    for (const purpose of ['study', 'quiz']) {
      checkFamilies(buildDeck(source, { srs, size: SIZE, purpose, now: NOW, day: DAY }), head, source, SIZE)
      checkFamilies(buildDeck(source, { srs, size: SIZE, purpose, now: NOW, day: DAY, freshShareOverride: 0.5 }), head, source, SIZE)
    }
  }
})

test('一覧で並びを選んだ回・自作単語の回と、数えるときは派生語を足さない（単語帳・復習・語根の回は 12-15 から足す）', () => {
  const head = 'ability'
  const srs = { [head]: STRUGGLING }
  const sources = [
    { type: 'deck', ids: [head, 'apple'], preserveOrder: true },
    { type: 'custom', words: [{ ...WORDS_BY_ID[head] }] },
  ]
  for (const source of sources) {
    const deck = buildDeck(source, { srs, size: SIZE, now: NOW, day: DAY })
    assert.ok(deck.every((item) => !item.familyOf), `${source.type}: 派生語を足した`)
  }
  const counted = buildDeck({ type: 'level', levelId: WORDS_BY_ID[head].level }, { srs, size: 0, now: NOW, day: DAY })
  assert.ok(counted.every((item) => !item.familyOf))
})

test('枚数を増やす・数え直すときも、派生語を枚数に数えず残す', () => {
  const head = 'ability'
  const source = { type: 'level', levelId: WORDS_BY_ID[head].level }
  const srs = { [head]: STRUGGLING }
  const build = (size) => buildDeck(source, { srs, size, now: NOW, day: DAY })
  const deck = build(5)
  const grown = growDeck(deck, 3, build(10), 10)
  assert.equal(countRangeCards(grown), 10)
  checkFamilies(grown, head, source, 10)
  const { deck: restarted } = restartSessionCount(deck, [], 0, build(5 + deck.length), 5)
  assert.equal(countRangeCards(restarted), 5)
  checkFamilies(restarted, head, source, 5)
})

test('印の文と、暗記カード・意味テスト・スペルテストの3画面に印を置く', () => {
  assert.equal(
    wordFamilyMarkLabel({ id: 'able', familyOf: { id: 'ability', word: 'ability', levelId: '3' } }),
    'ability の派生語・3級',
  )
  assert.equal(wordFamilyMarkLabel({ id: 'enable', familyOf: { id: 'ability', word: 'ability', levelId: null } }), 'ability の派生語')
  for (const [file, pattern] of [
    ['src/screens/VocabStudy.jsx', /<WordFamilyMark item=\{word\}/],
    ['src/screens/VocabQuiz.jsx', /<WordFamilyMark item=\{word\}/],
    ['src/screens/SpellingQuiz.jsx', /<WordFamilyMark item=\{item\} hideHeadWord/],
  ]) {
    assert.match(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), pattern, file)
  }
})
