// 和英辞書の依頼（requests/2026-12-25-waei-dictionary.json）のデータを全件で確かめる。
// ・英単語（ほかの意味をふくむ）・熟語・構文の意味の訳語が1つ残らず見出しに入り、見出しからその英語へ行ける。
// ・全見出しに読みがあり、人が読んだ記録と合う。
// ・全見出しが、漢字の形でもかなの読みでも、ぴったり合う見出しとして先頭に来る。
// ・使い分けカードが、同じ見出しの英語・見出しの言葉を説明するカードにつながる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_WORDS } from '../src/data/vocab.js'
import { PHRASES } from '../src/data/phrases.js'
import { LEVELS } from '../src/data/levels.js'
import { ALL_USAGE_GUIDES } from '../src/data/usage-guides.js'
import { WAEI_NOT_HEADS } from '../src/data/waei-heads.js'
import { ruleHeads, splitMeaning } from '../src/lib/waeiHeads.js'
import {
  WAEI_ENTRIES,
  WAEI_KANA_ROWS,
  normalizeWaeiQuery,
  searchWaeiDictionary,
  waeiEntriesByKana,
  waeiMatchRank,
  waeiSourcePieces,
} from '../src/lib/waeiDictionary.js'
import { staleWaeiKana, waeiProblems } from '../scripts/checks/waei-dictionary.mjs'

const byHead = new Map()
for (const entry of WAEI_ENTRIES) byHead.set(entry.head, [...(byHead.get(entry.head) ?? []), entry])
const english = (entry) => entry.items.map((item) => item.entry.word ?? item.entry.phrase)
const top = (text) => searchWaeiDictionary(text)[0]

test('全部の訳語が見出しに入り、見出しからその英語へ行ける', () => {
  const pieces = waeiSourcePieces()
  // 母集団：英単語の意味・ほかの意味・熟語と構文の意味の、どれも抜けていない。
  assert.deepEqual(new Set(pieces.filter((row) => row.kind === 'word').map((row) => row.id)).size, ALL_WORDS.length)
  assert.deepEqual(new Set(pieces.filter((row) => row.kind === 'phrase').map((row) => row.id)).size, PHRASES.length)
  const senses = ALL_WORDS.reduce((sum, word) => sum + word.meanings.length
    + (word.otherSenses ?? []).reduce((n, sense) => n + splitMeaning(sense.meaning).length, 0), 0)
  assert.equal(pieces.filter((row) => row.kind === 'word').length, senses)

  const missing = []
  for (const row of pieces) {
    if (!row.heads.length) {
      if (!WAEI_NOT_HEADS[row.piece]) missing.push(`${row.id}「${row.piece}」`)
      continue
    }
    for (const head of row.heads) {
      if (!byHead.get(head)?.some((entry) => entry.items.some((item) => item.kind === row.kind && item.id === row.id))) missing.push(`${row.id} → ${head}`)
    }
  }
  assert.deepEqual(missing, [])
  // 見出しにしないのは、変化形や助動詞の働きの説明だけ。理由を必ず書く。
  assert.equal(Object.keys(WAEI_NOT_HEADS).length, 7)
  for (const [piece, reason] of Object.entries(WAEI_NOT_HEADS)) assert.ok(reason.length >= 6, piece)
})

test('全見出しに読みがあり、使われない台帳の行がなく、人が読んだ記録と合う', () => {
  assert.deepEqual(waeiProblems(), [])
  assert.deepEqual(staleWaeiKana(), [], 'node scripts/checks/waei-dictionary.mjs --list <かな> で読んでから --stamp')
})

test('全見出しが五十音のどこか1か所に、読みの順に並ぶ', () => {
  const listed = WAEI_KANA_ROWS.flatMap((row) => row.chars).flatMap((kana) => waeiEntriesByKana(kana))
  assert.equal(listed.length, WAEI_ENTRIES.length)
  assert.equal(new Set(listed.map((entry) => entry.id)).size, WAEI_ENTRIES.length)
})

test('全見出しが、漢字の形でもかなの読みでも、ぴったりの一致として先頭の組に来る', () => {
  const bad = []
  for (const entry of WAEI_ENTRIES) {
    for (const text of [entry.head, entry.reading].filter(Boolean)) {
      const query = normalizeWaeiQuery(text)
      if (!query || waeiMatchRank(entry, query) !== 0) bad.push(`${entry.head} ← ${text}`)
    }
  }
  assert.deepEqual(bad, [])
  // 並べ替えは一致の強い順（代表で確かめる）。
  for (const text of ['影響', 'えいきょう', 'かく', 'する', 'み']) {
    const query = normalizeWaeiQuery(text)
    const ranks = searchWaeiDictionary(text).map((entry) => waeiMatchRank(entry, query))
    assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b), text)
  }
  assert.deepEqual(searchWaeiDictionary(' 〜 '), [])
})

test('見出しの中は、主な意味の語を先に、同じなら級のやさしい語を先に並べる', () => {
  const levels = LEVELS.map((level) => level.id)
  for (const entry of WAEI_ENTRIES) {
    const keys = entry.items.map((item) => item.tier * 100 + levels.indexOf(item.entry.level))
    assert.deepEqual(keys, [...keys].sort((a, b) => a - b), entry.id)
    assert.equal(new Set(entry.items.map((item) => item.key)).size, entry.items.length, entry.id)
  }
  assert.deepEqual(english(top('みる')).slice(0, 2), ['look', 'watch'])
  assert.equal(english(top('ゆるす'))[0], 'allow')
  assert.ok(english(top('ゆるす')).includes('forgive'))
  assert.equal(top('えいきょう').head, '影響')
  assert.equal(english(top('えいきょう'))[0], 'influence')
  assert.equal(top('やくそく').head, '約束')
  assert.equal(english(top('かりる'))[0], 'borrow')
  assert.equal(top('コンピューター').head, 'コンピュータ')
})

// 2026-12-29 の依頼（requests/2026-12-29-waei-fukusuu-multiple.json）。
test('複数のは multiple・plural・more than one を引け、英文を丸ごと並べない', () => {
  const entry = top('ふくすうの')
  assert.equal(entry.head, '複数の')
  assert.deepEqual(entry.items.map((item) => item.text).sort(), ['more than one', 'multiple', 'plural'])
  assert.ok(entry.items.every((item) => item.note))
  assert.ok(entry.items.every((item) => !item.meaning.includes('応募者')))
  assert.ok(english(top('多数の')).includes('multiple'))
})

test('同じ字で読みがちがう語と、読みが2通りある語', () => {
  assert.deepEqual(english(top('かど')), ['corner'])
  assert.deepEqual(english(top('つの')), ['horn'])
  assert.equal(top('にっぽん').head, '日本')
  assert.equal(top('いちば').head, '市場')
  assert.equal(byHead.get('辛い')[0].reading, 'からい')
  assert.equal(byHead.get('空の')[0].reading, 'からの')
})

test('使い分けカードは、英語が2つ以上入る見出しと、カードが説明している見出しの全部につながる', () => {
  const linked = new Set()
  for (const entry of WAEI_ENTRIES) {
    const words = entry.head.replace(/[〜…]/gu, '')
    const expected = ALL_USAGE_GUIDES.filter((guide) => {
      const count = entry.items.filter((item) => (item.kind === 'word' ? guide.wordIds : guide.phraseIds).includes(item.id)).length
      const text = [guide.title, guide.summary, ...guide.choices.map((choice) => choice.rule)].join('\n')
      return count > 1 || (count === 1 && words.length > 1 && text.includes(words))
    })
    assert.deepEqual(new Set(entry.guides), new Set(expected), entry.id)
    entry.guides.forEach((guide) => linked.add(guide.id))
  }
  assert.ok(linked.size >= 180, `${linked.size}枚`)
  assert.ok(top('借りる').guides.some((guide) => guide.title.startsWith('borrow / rent')))
})

test('見出しの規則：かっこの中では分けず、品詞の印と語の入る所を外す', () => {
  assert.deepEqual(splitMeaning('取引(する)・（本・雑誌の）版'), ['取引(する)', '（本・雑誌の）版'])
  assert.deepEqual(ruleHeads('取引(する)'), ['取引', '取引する'])
  assert.deepEqual(ruleHeads('〜を引き起こす'), ['引き起こす'])
  assert.deepEqual(ruleHeads('AをBから守る'), ['守る'])
  assert.deepEqual(ruleHeads('〜に対して'), ['〜に対して'])
})
