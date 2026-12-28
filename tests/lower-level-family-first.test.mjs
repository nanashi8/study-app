// 英単語で最後の答えが「まだ」「不正解」の語（feasibility・準1級）が回に出るとき、word-forms.js の同じまとまりで
// 下の級の語（feasible・2級）を全部、そのすぐ前に出し、答え合わせにも添える（2026-12-15 の依頼）。
// 下の級の語がある全語を1語ずつまちがえた回を組み、英単語の出題元の全種類で確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { WORD_FORM_GROUPS } from '../src/data/word-forms.js'
import { WORDS_BY_ID, wordsByRoot } from '../src/data/vocab.js'
import { ROOTS } from '../src/data/roots.js'
import { LEVELS } from '../src/data/levels.js'
import { LEVEL_ORDER } from '../src/lib/adaptive.js'
import {
  buildDeck,
  growDeck,
  restartSessionCount,
  vocabularyStockCount,
  wordsForSource,
} from '../src/lib/session.js'
import { STUDY_ORDER_STAGE, studyOrderKey } from '../src/lib/studyOrder.js'
import { reviewTrendForEntry } from '../src/lib/reviewHistory.js'
import {
  baseWordsOf,
  countRangeCards,
  lowerLevelFamilyIds,
  takeRangeCards,
  wordFamilyMarkLabel,
  wordFamilyMemberIds,
} from '../src/lib/wordFamilyFollow.js'
import { todayIndex, useStore } from '../src/store/useStore.js'

const NOW = new Date(2026, 11, 15, 10, 0, 0, 0).getTime()
const DAY = todayIndex(NOW)
const RANK = new Map(LEVELS.map((level, index) => [level.id, index]))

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

// 1回だけまちがえた語（苦手ではない）。
const MISSED_ONCE = recorded(['remembered', 'forgot'])
const STEADY = recorded(['remembered', 'remembered', 'remembered', 'remembered', 'remembered'])

const ALL_MEMBERS = [...new Set(WORD_FORM_GROUPS.flat())]
const HEADS = ALL_MEMBERS.filter((id) => lowerLevelFamilyIds(id).length > 0)

function checkLowerBefore(deck, headId, label) {
  const ids = deck.map((item) => item.id)
  assert.equal(new Set(ids).size, ids.length, `${label} ${headId}: 同じ語を重ねて出した`)
  const at = ids.indexOf(headId)
  assert.ok(at >= 0, `${label} ${headId}: まちがえた語が回にない`)
  const lower = lowerLevelFamilyIds(headId)
  const leading = deck.slice(at - lower.length, at)
  assert.deepEqual(leading.map((item) => item.id).sort(), [...lower].sort(), `${label} ${headId}: 下の級の語がすぐ前にない`)
  for (const item of leading) {
    assert.equal(item.familyOf?.id, headId, `${label} ${headId}→${item.id}: 印の元の語`)
    assert.equal(item.familyOf.before, true, `${label} ${headId}→${item.id}: 前に出した印`)
    assert.match(wordFamilyMarkLabel(item), new RegExp(`^${WORDS_BY_ID[headId].word} の土台の語`))
  }
}

test('下の級の語がある全語の母集団（word-forms.js の4,822語中2,180語・延べ3,117組）', () => {
  // 2026-12-18、英和辞書の抜けを見出し語にして形のまとまりに入れた（4,822 → 4,999 語、組 3,117 → 3,319）（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-19、同じ依頼の d〜h を形のまとまりに入れた（4,999 → 5,186 語、下の級の語がある語 2,292 → 2,409、組 3,319 → 3,524）。
  // 2026-12-28、同じ依頼の i〜l を形のまとまりに入れた（5,186 → 5,279 語、下の級の語がある語 2,409 → 2,462、組 3,524 → 3,629）。
  // 2026-12-28、同じ依頼の m〜o で 5,279 → 5,380。
  // 2026-12-28、同じ依頼の p で 5,380 → 5,482。
  // 2026-12-28、同じ依頼の q〜r で 5,482 → 5,555。
  // 2026-12-28、同じ依頼の i〜z で 5,555 → 5,792。
  assert.equal(ALL_MEMBERS.length, 4999 + 187 + 93 + 101 + 102 + 73 + 237)
  // 2026-12-28、同じ依頼の m〜o で 2,462 → 2,531。
  // 2026-12-28、同じ依頼の p で 2,531 → 2,590。
  // 2026-12-28、同じ依頼の q〜r で 2,590 → 2,638。
  // 2026-12-28、同じ依頼の i〜z で 2,638 → 2,795。
  assert.equal(HEADS.length, 2292 + 117 + 53 + 69 + 59 + 48 + 157)
  // 2026-12-28、同じ依頼の m〜o で 3,629 → 3,745。
  // 2026-12-28、同じ依頼の p で 3,745 → 3,864。
  // 2026-12-28、同じ依頼の q〜r で 3,864 → 3,964。
  // 2026-12-28、同じ依頼の i〜z で 3,964 → 4,286。
  assert.equal(HEADS.reduce((sum, id) => sum + lowerLevelFamilyIds(id).length, 0), 3319 + 205 + 105 + 116 + 119 + 100 + 322)
  assert.deepEqual(lowerLevelFamilyIds('feasibility'), ['feasible'])
  for (const id of HEADS) {
    for (const lowerId of lowerLevelFamilyIds(id)) {
      assert.ok(wordFamilyMemberIds(id).includes(lowerId))
      assert.ok(RANK.get(WORDS_BY_ID[lowerId].level) < RANK.get(WORDS_BY_ID[id].level), `${id}→${lowerId}: 下の級でない`)
    }
  }
})

test('全2,180語を1回まちがえた回で、下の級の語を全部すぐ前に出す（暗記・テスト、定着していても入れる）', () => {
  let checked = 0
  for (const id of HEADS) {
    const lower = lowerLevelFamilyIds(id)
    const srs = { [id]: MISSED_ONCE, [lower[0]]: STEADY }
    assert.equal(reviewTrendForEntry(srs[id]).latest, 0)
    assert.notEqual(studyOrderKey(srs[id], { now: NOW, day: DAY }).stage, STUDY_ORDER_STAGE.struggling)
    const source = { type: 'deck', ids: [id] }
    for (const purpose of ['study', 'quiz']) {
      const deck = buildDeck(source, { srs, size: 10, purpose, now: NOW, day: DAY })
      checkLowerBefore(deck, id, purpose)
      // 苦手ではないので、同じ級・上の級の派生語はあとに付けない。範囲の語は1枚のまま。
      assert.equal(deck.length, lower.length + 1, `${id}: 下の級の語のほかを付けた`)
      assert.equal(countRangeCards(deck), 1)
      assert.equal(deck.at(-1).id, id)
    }
    checked += 1
  }
  // 2026-12-18、英和辞書の抜けを見出し語にして、下の級の語がある語が 2,180 → 2,292（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-19、d〜h で 2,292 → 2,409。
  // 2026-12-28、同じ依頼の m〜o で 2,462 → 2,531。
  // 2026-12-28、同じ依頼の p で 2,531 → 2,590。
  // 2026-12-28、同じ依頼の q〜r で 2,590 → 2,638。
  // 2026-12-28、同じ依頼の i〜z で 2,638 → 2,795。
  assert.equal(checked, 2292 + 117 + 53 + 69 + 59 + 48 + 157)
})

test('答えが正解・覚えたの語には付けない', () => {
  const srs = { feasibility: STEADY }
  const deck = buildDeck({ type: 'deck', ids: ['feasibility'] }, { srs, size: 10, now: NOW, day: DAY })
  assert.deepEqual(deck.map((item) => item.id), ['feasibility'])
})

test('英単語のすべての出題元で出す（一覧で並びを選んだ回・自作単語・数えるときは足さない）', () => {
  const head = 'feasibility'
  const word = WORDS_BY_ID[head]
  const srs = { [head]: MISSED_ONCE }
  const rootHead = HEADS.find((id) => ROOTS.some((root) => wordsByRoot(root.id).some((w) => w.id === id)))
  const root = ROOTS.find((r) => wordsByRoot(r.id).some((w) => w.id === rootHead))
  const sources = [
    [head, { type: 'all' }],
    [head, { type: 'field', field: word.field }],
    [head, { type: 'pos', pos: word.pos }],
    [head, { type: 'level', levelId: word.level }],
    [head, { type: 'levelField', levelId: word.level, field: word.field }],
    [head, { type: 'battle', levelIndex: LEVEL_ORDER.indexOf(word.level) }],
    [head, { type: 'dragonVein', levelId: word.level }],
    [rootHead, { type: 'root', rootId: root.id }],
    [head, { type: 'mylist', ids: [head, 'apple'] }],
    [head, { type: 'deck', ids: [head, 'apple'] }],
    [head, { type: 'due' }],
    [head, { type: 'review' }],
  ]
  for (const [id, source] of sources) {
    const missed = { ...srs, [id]: MISSED_ONCE }
    assert.ok(wordsForSource(source).some((w) => w.id === id), `${source.type}: 範囲に ${id} がない`)
    for (const purpose of ['study', 'quiz']) {
      // まちがえた語が必ず回に入るよう、在庫ぜんぶを1回にする。
      const size = vocabularyStockCount(source, { srs: missed, purpose, now: NOW, day: DAY })
      checkLowerBefore(buildDeck(source, { srs: missed, size, purpose, now: NOW, day: DAY }), id, source.type)
    }
    if (source.type === 'level') {
      const size = vocabularyStockCount(source, { srs: missed, now: NOW, day: DAY })
      checkLowerBefore(buildDeck(source, { srs: missed, size, now: NOW, day: DAY, freshShareOverride: 0.5 }), id, 'mix')
    }
  }
  assert.equal(sources.length + 1, 13, 'wordsForSource の出題元13種（custom は下で確かめる）')
  for (const source of [
    { type: 'deck', ids: [head, 'apple'], preserveOrder: true },
    { type: 'custom', words: [{ ...word }] },
  ]) {
    const deck = buildDeck(source, { srs, size: 10, now: NOW, day: DAY })
    assert.ok(deck.every((item) => !item.familyOf), `${source.type}: 足した`)
  }
  const counted = buildDeck({ type: 'level', levelId: word.level }, { srs, size: 0, now: NOW, day: DAY })
  assert.ok(counted.every((item) => !item.familyOf))
})

test('枚数を切る・増やす・数え直すときも、前に付けた語を元の語と離さない', () => {
  const item = (id, familyOf) => ({ id, ...(familyOf ? { familyOf } : {}) })
  const before = { id: 'feasibility', word: 'feasibility', levelId: '2', moved: false, before: true }
  const list = [item('a'), item('feasible', before), item('feasibility'), item('b')]
  assert.deepEqual(takeRangeCards(list, 1).map((x) => x.id), ['a'])
  assert.deepEqual(takeRangeCards(list, 2).map((x) => x.id), ['a', 'feasible', 'feasibility'])
  assert.deepEqual(takeRangeCards(list, 3).map((x) => x.id), ['a', 'feasible', 'feasibility', 'b'])

  const head = 'feasibility'
  const source = { type: 'deck', ids: [head, 'apple', 'book', 'cat', 'dog'] }
  const srs = { [head]: MISSED_ONCE }
  const build = (size) => buildDeck(source, { srs, size, now: NOW, day: DAY })
  const deck = build(2)
  const grown = growDeck(deck, 1, build(5), 5)
  assert.equal(countRangeCards(grown), 5)
  checkLowerBefore(grown, head, 'grow')
  const { deck: restarted } = restartSessionCount(deck, [], 0, build(5), 4)
  assert.equal(countRangeCards(restarted), 4)
  checkLowerBefore(restarted, head, 'restart')
})

test('答え合わせに添える下の級の語の中身（2,180語・延べ3,117組）と3画面の置き場所', () => {
  let pairs = 0
  for (const id of HEADS) {
    const { kind, words } = baseWordsOf(id)
    assert.equal(kind, 'form')
    assert.deepEqual(words.map((w) => w.id), lowerLevelFamilyIds(id))
    for (const w of words) {
      assert.equal(w.word, WORDS_BY_ID[w.id].word)
      assert.ok(w.levelLabel.endsWith('級'), `${id}→${w.id}: 級の名前`)
      assert.ok(String(w.meaning ?? '').trim(), `${id}→${w.id}: 意味がない`)
      pairs += 1
    }
  }
  // 2026-12-19、d〜h で 3,319 → 3,524。
  // 2026-12-28、同じ依頼の m〜o で 3,629 → 3,745。
  // 2026-12-28、同じ依頼の p で 3,745 → 3,864。
  // 2026-12-28、同じ依頼の q〜r で 3,864 → 3,964。
  // 2026-12-28、同じ依頼の i〜z で 3,964 → 4,286。
  assert.equal(pairs, 3319 + 205 + 105 + 116 + 119 + 100 + 322)
  assert.deepEqual(baseWordsOf('feasibility').words.map((w) => [w.word, w.levelLabel, w.meaning]), [['feasible', '2級', '実行可能な']])
  for (const [file, pattern] of [
    ['src/screens/VocabStudy.jsx', /flipped && reviewTrendForEntry\(entry\)\.latest === 0 && \(\s*<LowerLevelFamilyNote word=\{word\}/],
    ['src/screens/VocabQuiz.jsx', /!isCorrectPick && <LowerLevelFamilyNote word=\{word\}/],
    ['src/screens/SpellingQuiz.jsx', /!isPhrase && !isCorrect && <LowerLevelFamilyNote word=\{item\}/],
  ]) {
    assert.match(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), pattern, file)
  }
})
