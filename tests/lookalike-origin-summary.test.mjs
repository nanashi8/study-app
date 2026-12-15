// 似た語の欄（語源解説）：同じ語源の語（遠い親戚・同じまとまりの語を含む）と違う語源の語に分け、語ごとに語源を出すか。
// 依頼 requests/2026-12-15-lookalike-origin-summary.json。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ALL_WORDS, ETYMOLOGY_PACKS } from '../src/data/vocab.js'
import {
  confusableOriginBetween,
  lookalikeKindLabel,
  lookalikeOriginGroups,
  lookalikePairDifference,
  lookalikeRowsForCard,
  lookalikeSectionsForWord,
  lookalikeWordOrigin,
} from '../src/lib/lookalikeOrigins.js'
import { lookalikeFormSectionsForWord } from '../src/lib/lookalikeForms.js'
import { LOOKALIKE_WORD_ORIGINS } from '../src/data/lookalike-word-origins.js'

const GROUP_OF_KIND = { same: 'same', distant: 'same', unrelated: 'different', unclear: 'unclear' }
const TITLES = { same: '同じ語源の語', different: '違う語源の語', unclear: '語源のつながりがはっきりしない語' }

// 行の語が、1度だけ、最初に出てくる行のつながりどおりの段に入るか。
function assertGrouped(rows, options, where) {
  const groups = lookalikeOriginGroups(rows, options)
  const placed = new Map()
  for (const group of groups) {
    assert.equal(group.title, TITLES[group.group], where)
    for (const word of group.words) {
      assert.ok(!placed.has(word.id), `${where}: ${word.id} が2度出る`)
      placed.set(word.id, group.group)
    }
  }
  const exclude = options?.exclude ?? []
  for (const word of options?.extraSame ?? []) {
    if (!exclude.includes(word.id)) assert.equal(placed.get(word.id), 'same', `${where}: 同じまとまりの ${word.id}`)
  }
  const extra = new Set((options?.extraSame ?? []).map((word) => word.id))
  for (const row of rows) {
    for (const word of row.words) {
      if (exclude.includes(word.id)) continue
      assert.ok(placed.has(word.id), `${where}: ${word.id} が出ない`)
      if (extra.has(word.id)) continue
      const first = rows.find((r) => r.words.some((w) => w.id === word.id))
      assert.equal(placed.get(word.id), GROUP_OF_KIND[first.kind], `${where}: ${word.id} の段`)
    }
  }
  return placed.size
}

test('印は同じ語源・違う語源・はっきりしないの3つだけで、遠い親戚は同じ語源', () => {
  assert.equal(lookalikeKindLabel('distant'), '同じ語源')
  assert.equal(lookalikeKindLabel('unrelated'), '違う語源')
  assert.deepEqual(new Set(['same', 'distant', 'unclear', 'unrelated'].map(lookalikeKindLabel)), new Set(['同じ語源', '違う語源', 'はっきりしない']))
})

test('単語の画面の全語：似た語の全行の語が、つながりどおりの段に1度だけ入る', () => {
  let words = 0
  let placed = 0
  for (const word of ALL_WORDS) {
    const sections = [...lookalikeSectionsForWord(word), ...lookalikeFormSectionsForWord(word)]
    if (!sections.length) continue
    words += 1
    const rows = sections.flatMap((section) => section.rows)
    const extraSame = sections.flatMap((section) => section.siblings ?? [])
    placed += assertGrouped(rows, { extraSame, exclude: [word.id] }, word.id)
  }
  assert.ok(words > 3000, `欄を出す語が少なすぎる: ${words}`)
  assert.ok(placed > 10000, `並ぶ語が少なすぎる: ${placed}`)
})

test('語源カードの画面の全カード：似た語の全行の語が、つながりどおりの段に1度だけ入る', () => {
  let cards = 0
  for (const card of ETYMOLOGY_PACKS) {
    const rows = lookalikeRowsForCard(card.rootId)
    if (!rows.length) continue
    cards += 1
    assertGrouped(rows, {}, card.rootId)
  }
  assert.ok(cards > 100, `カードが少なすぎる: ${cards}`)
})

test('見出しは「語源解説」で、「つづりが似た」の前置きと古い見出しを出さない', () => {
  const origins = readFileSync(new URL('../src/components/LookalikeOrigins.jsx', import.meta.url), 'utf8')
  assert.equal((origins.match(/title="語源解説"/g) ?? []).length, 2)
  for (const old of ['とつづりが似た語。', 'の語とつづりが似ている。', 'と形は似ていても、元の語がちがう語がある。', 'このカードの形とつづりが似ていても', 'つづりの似た語', 'title="派生語等確認"', '混同注意（語源）']) {
    assert.ok(!origins.includes(old), old)
  }
  assert.match(origins, /data-lookalike-word-origin/)
  assert.match(origins, /<OwnOrigin word=\{word\} \/>/)
})

// 語源解説に並ぶ全部の箱：単語の画面は（見ている語, 箱の語）、語源カードの画面は（'root:語根', 箱の語）。
function allBoxes() {
  const boxes = []
  for (const word of ALL_WORDS) {
    const sections = [...lookalikeSectionsForWord(word), ...lookalikeFormSectionsForWord(word)]
    if (!sections.length) continue
    const groups = lookalikeOriginGroups(sections.flatMap((section) => section.rows), {
      extraSame: sections.flatMap((section) => section.siblings ?? []),
      exclude: [word.id],
    })
    for (const group of groups) for (const entry of group.words) boxes.push({ base: word.id, baseName: word.word, id: entry.id, name: entry.word })
  }
  for (const card of ETYMOLOGY_PACKS) {
    const name = String(card.rootForm).split('/')[0].trim()
    for (const group of lookalikeOriginGroups(lookalikeRowsForCard(card.rootId))) {
      for (const entry of group.words) boxes.push({ base: `root:${card.rootId}`, baseName: name, id: entry.id, name: entry.word })
    }
  }
  return boxes
}
const BOXES = allBoxes()
const SHOWN_WORDS = new Set(BOXES.flatMap((box) => (box.base.startsWith('root:') ? [box.id] : [box.base, box.id])))

// 意味の漢字の語が重なる組（一言を並べるだけでは区別しにくい組）。括弧の中は見ない。
const kanjiWords = (word) => new Set(String(word.meaning).replace(/[（(][^）)]*[）)]/g, '').match(/[一-鿿]{2,}/g) ?? [])
const meaningTokens = (word) => new Set(String(word.meaning).replace(/[（(][^）)]*[）)]/g, '').split(/[・、,，;；/]/).map((part) => part.trim()).filter(Boolean))
function meaningsOverlap(a, b) {
  const ta = meaningTokens(a)
  if ([...meaningTokens(b)].some((token) => ta.has(token))) return true
  const ka = kanjiWords(a)
  const kb = kanjiWords(b)
  return [...ka].some((x) => kb.has(x) || [...kb].some((y) => y.includes(x) || x.includes(y)))
}

test('語源解説に出る全部の語が語源の行を持ち、手で短く書いた語源は画面に出る語だけ', () => {
  assert.ok(SHOWN_WORDS.size > 3500, `語が少なすぎる: ${SHOWN_WORDS.size}`)
  for (const id of SHOWN_WORDS) assert.ok(lookalikeWordOrigin(id), `語源がない: ${id}`)
  // つづり注意（混同注意（つづり））の行も、相手の語の語源を出す。
  const confusable = new Set()
  const source = readFileSync(new URL('../src/data/lookalike-confusables.js', import.meta.url), 'utf8')
  for (const [, a, b] of source.matchAll(/^\s*'([^'|]+)\|([^']+)':/gm)) {
    if (confusableOriginBetween(a, b)) { confusable.add(a); confusable.add(b) }
  }
  for (const id of Object.keys(LOOKALIKE_WORD_ORIGINS)) assert.ok(SHOWN_WORDS.has(id) || confusable.has(id), `画面に出ない語の語源: ${id}`)
})

test('語源解説に出る全部の語に一言があり、一言の台帳に画面に出ない語がなく、同じ一言の語がない', async () => {
  const { LOOKALIKE_WORD_GISTS } = await import('../src/data/lookalike-word-gists.js')
  for (const id of SHOWN_WORDS) assert.ok(LOOKALIKE_WORD_GISTS[id], `一言がない: ${id}`)
  for (const id of Object.keys(LOOKALIKE_WORD_GISTS)) assert.ok(SHOWN_WORDS.has(id), `画面に出ない語の一言: ${id}`)
  const texts = Object.values(LOOKALIKE_WORD_GISTS)
  assert.equal(new Set(texts).size, texts.length, '同じ一言の語がある')
})

test('意味の漢字の語が重なる全部の組に、両方の語の名前を出した手書きの対比の文がある', async () => {
  const { LOOKALIKE_PAIR_DIFFERENCES } = await import('../src/data/lookalike-pair-differences.js')
  const close = new Set()
  for (const box of BOXES) {
    if (box.base.startsWith('root:')) continue
    const a = ALL_WORDS.find((word) => word.id === box.base)
    const b = ALL_WORDS.find((word) => word.id === box.id)
    if (meaningsOverlap(a, b)) close.add([box.base, box.id].sort().join('|'))
  }
  assert.ok(close.size > 500, `組が少なすぎる: ${close.size}`)
  for (const key of close) {
    const text = LOOKALIKE_PAIR_DIFFERENCES[key]
    assert.ok(text, `対比の文がない: ${key}`)
    const [a, b] = key.split('|').map((id) => ALL_WORDS.find((word) => word.id === id).word)
    assert.ok(text.includes(a) && text.includes(b), `${key}: 両方の語の名前がない`)
  }
  const boxKeys = new Set(BOXES.map((box) => (box.base.startsWith('root:') ? `${box.base}|${box.id}` : [box.base, box.id].sort().join('|'))))
  for (const key of Object.keys(LOOKALIKE_PAIR_DIFFERENCES)) assert.ok(boxKeys.has(key), `画面に出ない組の文: ${key}`)
})

test('語源解説の全部の箱に「違い」の文があり、見ている語（語根）と箱の語の両方の名前が入る', () => {
  assert.ok(BOXES.length > 38000, `箱が少なすぎる: ${BOXES.length}`)
  for (const box of BOXES) {
    const text = lookalikePairDifference(box.base, box.id)
    assert.ok(text, `違いの文がない: ${box.base} / ${box.id}`)
    assert.ok(text.includes(box.baseName) && text.includes(box.name), `${box.base} / ${box.id}: 両方の名前がない（${text}）`)
  }
})

test('箱の部品は3行目に「違い」を出す', () => {
  const origins = readFileSync(new URL('../src/components/LookalikeOrigins.jsx', import.meta.url), 'utf8')
  assert.match(origins, /<DifferenceLine baseKey=\{baseKey\} id=\{word\.id\} \/>/)
  assert.match(origins, /baseKey=\{word\.id\}/)
  assert.match(origins, /baseKey=\{`root:\$\{rootId\}`\}/)
})
