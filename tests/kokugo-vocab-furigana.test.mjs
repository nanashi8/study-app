// 一覧で確認の見出しのふりがな（requests/2026-12-11-kokugo-vocab-high-expand.json の catalog-furigana）。
// 読みを持つ全件で、漢字のまとまりごとに読みが1つに決まり、つなぐと見出しと読みに戻ること、一覧の行がふりがなを持つことを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { KOKUGO_VOCAB_ALL_DOMAINS, KOKUGO_VOCAB_DRAFT_BY_DOMAIN, KOKUGO_VOCAB_DOMAINS } from '../src/data/kokugo-vocab/index.js'
import { KOKUGO_RUBY_CHOICES, katakanaToHiraganaText, kokugoRubyCandidates, kokugoRubySegments } from '../src/data/kokugo-vocab/ruby.js'
import { learningContentCatalogRows } from '../src/lib/learningContentCatalog.js'
import { LEARNING_CONTENTS } from '../src/lib/learningContentProgress.js'

const HAS_KANJI = /[\p{Script=Han}々〆ヶ]/u
const ALL = KOKUGO_VOCAB_ALL_DOMAINS.flatMap(({ id }) => KOKUGO_VOCAB_DRAFT_BY_DOMAIN[id])
const WITH_READING = ALL.filter((item) => item.yomi && HAS_KANJI.test(item.title))

test('読みを持つ全件で、漢字のまとまりごとの読みが1つに決まり、つなぐと見出しと読みに戻る', () => {
  assert.ok(WITH_READING.length > 4600, `${WITH_READING.length}件`)
  for (const item of WITH_READING) {
    const candidates = kokugoRubyCandidates(item.title, item.yomi)
    assert.ok(candidates.length >= 1, `${item.id}: 読み「${item.yomi}」を見出しに当てられない`)
    assert.ok(candidates.length === 1 || KOKUGO_RUBY_CHOICES[item.id], `${item.id}: 当て方が${candidates.length}通り。ruby.js の表で決める`)
    const segments = kokugoRubySegments(item)
    assert.equal(segments.map((segment) => segment.text).join(''), item.title, item.id)
    assert.equal(segments.map((segment) => segment.reading ?? katakanaToHiraganaText(segment.text)).join(''), katakanaToHiraganaText(item.yomi), item.id)
    assert.ok(segments.length > 1 || segments[0].text === item.title)
    for (const segment of segments) {
      if (segment.reading) assert.ok(HAS_KANJI.test(segment.text), `${item.id}: かなに読みを付けた`)
      else assert.ok(!HAS_KANJI.test(segment.text), `${item.id}: 漢字「${segment.text}」に読みがない`)
    }
  }
})

test('人が決めた当て方の表は、どれも今ある語の、2通り以上になる語の当て方を指す', () => {
  const byId = new Map(ALL.map((item) => [item.id, item]))
  for (const [id, choice] of Object.entries(KOKUGO_RUBY_CHOICES)) {
    const item = byId.get(id)
    assert.ok(item, `${id} がない`)
    const candidates = kokugoRubyCandidates(item.title, item.yomi)
    assert.ok(candidates.length > 1, `${id}: 1通りに決まるので表は要らない`)
    assert.ok(candidates.some((segments) => segments.filter((s) => s.reading).map((s) => s.reading).join('|') === choice), `${id}: 表の当て方が読みに合わない`)
  }
})

test('カタカナ語（読みのない語）はふりがなを持たない', () => {
  for (const item of ALL.filter((candidate) => !candidate.yomi)) assert.equal(kokugoRubySegments(item), null, item.id)
})

test('一覧で確認の行は、読みを持つ語の全件でふりがなを持ち、行の部品がふりがなを描く', () => {
  let count = 0
  for (const domain of KOKUGO_VOCAB_DOMAINS) {
    const content = LEARNING_CONTENTS.find((candidate) => candidate.id === domain.contentId)
    const rows = learningContentCatalogRows(content, {})
    assert.equal(rows.length, content.items.length)
    for (const row of rows) {
      const expected = kokugoRubySegments(row.item)
      assert.deepEqual(row.titleRuby ?? null, expected, row.id)
      if (expected) count += 1
    }
  }
  assert.equal(count, WITH_READING.length)
  const source = readFileSync(new URL('../src/components/VocabularyHistoryRow.jsx', import.meta.url), 'utf8')
  assert.match(source, /row\.titleRuby/u)
  assert.match(source, /<rt[\s>]/u)
})
