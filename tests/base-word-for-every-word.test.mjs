// アプリの全見出し語が、おぼえにくいときに戻る基本の語を持つ（requests/2026-12-25-base-word-for-every-word.json）。
// 戻り先は、同じまとまりの下の級の語（word-forms.js）→ 台帳で決めた形・部品の語 → 同じ語源の語 → 意味の近い語の順に決め、
// どれもない語はその語自身を基本とした。全語を1語ずつまちがえて、カードの並びと答え合わせの欄を確かめる。
// 見出し語を足して落ちたら、node scripts/base-words.mjs sheet の候補を読み、scripts/data/base-words.tsv に決めて build を流す。
import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

import { WORDS_BY_ID, wordsByRoot } from '../src/data/vocab.js'
import { ROOTS } from '../src/data/roots.js'
import { LEVELS } from '../src/data/levels.js'
import { LEVEL_ORDER } from '../src/lib/adaptive.js'
import { buildDeck, vocabularyStockCount, wordsForSource } from '../src/lib/session.js'
import { baseFormIds, baseWordsOf, countRangeCards, lowerLevelFamilyIds, wordFamilyMarkLabel } from '../src/lib/wordFamilyFollow.js'
import { todayIndex, useStore } from '../src/store/useStore.js'
import { baseWordErrors, buildBaseWords, readBaseWords, sharedOrigin } from '../scripts/base-words.mjs'

const NOW = new Date(2026, 11, 25, 10, 0, 0, 0).getTime()
const DAY = todayIndex(NOW)
const RANK = new Map(LEVELS.map((level, index) => [level.id, index]))
const rank = (id) => RANK.get(WORDS_BY_ID[id].level)
const ALL = Object.keys(WORDS_BY_ID)
const ROWS = readBaseWords()
const KIND = new Map(ROWS.map((row) => [row.id, row.kind]))

// 1回だけまちがえた語（苦手ではない）。
const MISSED_ONCE = (() => {
  const original = useStore.getState()
  const realNow = Date.now
  try {
    useStore.setState({ srs: {} })
    for (const [index, result] of ['remembered', 'forgot'].entries()) {
      Date.now = () => NOW - 2 * 86_400_000 + index * 60_000
      useStore.getState().review('fixture', result, null)
    }
    return useStore.getState().srs.fixture
  } finally {
    Date.now = realNow
    useStore.setState(original, true)
  }
})()

const vite = await createServer({
  configFile: false,
  root: new URL('..', import.meta.url).pathname,
  appType: 'custom',
  logLevel: 'silent',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
})
after(() => vite.close())
const { LowerLevelFamilyNote } = await vite.ssrLoadModule('/src/components/WordFamilyMark.jsx')

test('全見出し語 9,501語に戻る基本の語を決めた（まとまりの下の級の語 2,409語・台帳 7,092語）', () => {
  assert.deepEqual(baseWordErrors(ROWS), [])
  assert.equal(readFileSync(new URL('../src/data/base-words.js', import.meta.url), 'utf8'), buildBaseWords(ROWS), 'node scripts/base-words.mjs build を流す')
  const byFamily = ALL.filter((id) => lowerLevelFamilyIds(id).length)
  // 2026-12-28、英和辞書の抜けの i〜l の見出し語130語を足した（requests/2026-12-18-dictionary-basic-word-gaps.json）。まとまりの下の級の語へ戻る語が +53、
  // 台帳で決めた語が +77（79語を足し、lab・invasion が下の級に入った laboratory・invade の2行を消した）。
  // 2026-12-28、同じ依頼の m〜o の見出し語146語を足した。
  // 2026-12-28、同じ依頼の p で 9,777 → 9,906。
  // 2026-12-28、同じ依頼の q〜r で 9,906 → 9,983。
  // 2026-12-28、同じ依頼の i〜z で 9,983 → 10,330。
  assert.equal(ALL.length, 9501 + 130 + 146 + 129 + 77 + 347)
  // 2026-12-28、同じ依頼の m〜o で 2,462 → 2,531。
  // 2026-12-28、同じ依頼の p で 2,531 → 2,590。
  // 2026-12-28、同じ依頼の q〜r で 2,590 → 2,638。
  // 2026-12-28、同じ依頼の i〜z で 2,638 → 2,795。
  assert.equal(byFamily.length, 2409 + 53 + 69 + 59 + 48 + 157)
  // 2026-12-28、同じ依頼の m〜o で 7,169 → 7,246。
  // 2026-12-28、同じ依頼の p で 7,246 → 7,316。
  // 2026-12-28、同じ依頼の q〜r で 7,316 → 7,345。
  // 2026-12-28、同じ依頼の i〜z で 7,345 → 7,535。
  assert.equal(ROWS.length, 7092 + 77 + 77 + 70 + 29 + 190)
  assert.equal(byFamily.length + ROWS.length, ALL.length)
  assert.ok(byFamily.every((id) => !KIND.has(id)))
  const count = (kind) => ROWS.filter((row) => row.kind === kind).length
  assert.deepEqual([count('self'), count('form'), count('origin'), count('synonym')], [2171 + 32 + 19 + 23 + 4 + 50, 1657 + 30 + 35 + 18 + 3 + 72, 381 + 8 + 5 + 12 + 7, 2883 + 7 + 18 + 17 + 22 + 61])
})

test('台帳の誤りを見つける（決めていない語・級の逆転・語源の束の食い違い・輪）', () => {
  const change = (id, row) => ROWS.map((old) => (old.id === id ? { id, ...row } : old))
  assert.match(baseWordErrors(ROWS.filter((row) => row.id !== 'obtain')).join(), /obtain: 戻る基本の語を決めていない/)
  assert.match(baseWordErrors(change('get', { kind: 'synonym', bases: ['obtain'] })).join(), /get→obtain: 級が下でない/)
  assert.match(baseWordErrors(change('obtain', { kind: 'origin', bases: ['get'] })).join(), /obtain→get: 同じ元の語の束がない/)
  assert.match(baseWordErrors(change('happy', { kind: 'form', bases: ['happiness'] })).join(), /輪になる/)
})

test('どの語からたどっても、基本の語に行き着く（全9,501語）', () => {
  for (const id of ALL) {
    const seen = new Set()
    const queue = [id]
    let basics = 0
    while (queue.length) {
      const current = queue.pop()
      if (seen.has(current)) continue
      seen.add(current)
      const base = baseWordsOf(current)
      if (!base) {
        assert.equal(KIND.get(current), 'self', `${id}: ${current} の戻り先がない`)
        basics += 1
        continue
      }
      for (const word of base.words) {
        assert.ok(base.kind === 'form' ? rank(word.id) <= rank(current) : rank(word.id) < rank(current), `${current}→${word.id}`)
        assert.ok(word.levelLabel.endsWith('級') && String(word.meaning ?? '').trim(), `${current}→${word.id}: 級か意味がない`)
        queue.push(word.id)
      }
    }
    assert.ok(basics > 0, `${id}: 基本の語に行き着かない`)
  }
})

test('全9,501語を1回まちがえた回で、形でつながる語だけをすぐ前に出す（暗記・テスト）', () => {
  for (const id of ALL) {
    const forms = baseFormIds(id)
    assert.equal(forms.length > 0, baseWordsOf(id)?.kind === 'form', id)
    for (const purpose of ['study', 'quiz']) {
      const deck = buildDeck({ type: 'deck', ids: [id] }, { srs: { [id]: MISSED_ONCE }, size: 10, purpose, now: NOW, day: DAY })
      assert.deepEqual(deck.map((item) => item.id), [...forms, id], `${purpose} ${id}`)
      assert.equal(countRangeCards(deck), 1)
      for (const item of deck.slice(0, -1)) assert.ok(wordFamilyMarkLabel(item).startsWith(`${WORDS_BY_ID[id].word} の土台の語`))
    }
  }
})

test('答え合わせの欄に、つながりの種類・級・意味を添える（全9,501語。基本の語自身には何も出さない）', () => {
  const titles = { form: '土台の語', origin: '同じ語源のやさしい語', synonym: '意味の近いやさしい語' }
  for (const id of ALL) {
    const html = renderToStaticMarkup(React.createElement(LowerLevelFamilyNote, { word: WORDS_BY_ID[id] }))
    const base = baseWordsOf(id)
    if (!base) {
      assert.equal(html, '', id)
      continue
    }
    assert.ok(html.includes(`>${titles[base.kind]}</p>`), `${id}: 見出し`)
    for (const word of base.words) assert.ok(html.includes(`data-lower-level-family-word="${word.id}"`), `${id}→${word.id}`)
    assert.equal(html.includes('data-base-origin'), base.kind === 'origin', `${id}: 元の語`)
    if (base.kind === 'origin') {
      const [language, shape] = sharedOrigin(id, base.words[0].id)
      assert.ok(language && base.origin.startsWith(`${language} ${shape.split(' / ')[0]}`), `${id}: ${base.origin}`)
    }
  }
  assert.equal(renderToStaticMarkup(React.createElement(LowerLevelFamilyNote, { word: { id: 'obtain', custom: true } })), '')
  assert.deepEqual(baseWordsOf('happiness').words.map((word) => word.id), ['happy'])
  assert.deepEqual(baseWordsOf('acclaim').words.map((word) => word.id), ['claim'])
  assert.deepEqual(baseWordsOf('obtain').words.map((word) => word.id), ['get'])
  assert.equal(baseWordsOf('future'), null)
})

test('英単語のすべての出題元13種で、同じ級の土台の語をすぐ前に出し、語源・意味でつながる語は足さない', () => {
  const rootOf = (id) => ROOTS.find((root) => wordsByRoot(root.id).some((word) => word.id === id))
  const rootHead = ALL.find((id) => baseFormIds(id).length && !lowerLevelFamilyIds(id).length && rootOf(id))
  const sourcesOf = (id, rootId) => {
    const word = WORDS_BY_ID[id]
    return [
      { type: 'all' }, { type: 'field', field: word.field }, { type: 'pos', pos: word.pos },
      { type: 'level', levelId: word.level }, { type: 'levelField', levelId: word.level, field: word.field },
      { type: 'battle', levelIndex: LEVEL_ORDER.indexOf(word.level) }, { type: 'dragonVein', levelId: word.level },
      { type: 'mylist', ids: [id] }, { type: 'deck', ids: [id] }, { type: 'due' }, { type: 'review' },
      ...(rootId ? [{ type: 'root', rootId }] : []),
    ]
  }
  const kinds = new Set()
  for (const [id, rootId] of [['happiness'], [rootHead, rootOf(rootHead).id], ['obtain'], ['acclaim'], ['future']]) {
    for (const source of sourcesOf(id, rootId)) {
      kinds.add(source.type)
      const srs = { [id]: MISSED_ONCE }
      assert.ok(wordsForSource(source).some((word) => word.id === id) || ['due', 'review'].includes(source.type), `${source.type}: ${id}`)
      for (const purpose of ['study', 'quiz']) {
        const size = vocabularyStockCount(source, { srs, purpose, now: NOW, day: DAY })
        const deck = buildDeck(source, { srs, size, purpose, now: NOW, day: DAY })
        const ids = deck.map((item) => item.id)
        const forms = baseFormIds(id)
        const at = ids.indexOf(id)
        assert.ok(at >= 0, `${source.type} ${id}`)
        assert.equal(new Set(ids).size, ids.length, `${source.type} ${id}: 重ねて出した`)
        assert.deepEqual(ids.slice(at - forms.length, at), forms, `${source.type} ${id}`)
        assert.equal(deck.filter((item) => item.familyOf).length, forms.length, `${source.type} ${id}: ほかの語を足した`)
      }
    }
  }
  assert.equal(kinds.size + 1, 13, '出題元13種（custom は下で確かめる）')
  const custom = buildDeck({ type: 'custom', words: [{ ...WORDS_BY_ID.happiness }] }, { srs: { happiness: MISSED_ONCE }, size: 10, now: NOW, day: DAY })
  assert.deepEqual(custom.map((item) => item.id), ['happiness'])
})
