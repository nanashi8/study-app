// 語の成り立ちの本文の元の語から、同じ元の語の単語の一覧へ（requests/2026-12-17-etymology-origin-word-lists.json）。
// 中身はデータで全件：全見出し語の本文の元の語の候補の全出現が人の決めた束か外す理由を持ち、束に入れた所は本文を出す部品でリンクになり、
// 全部の束が一覧の画面に並べる語を持つ。画面の部品と4か所の渡し方はソースで確かめる（画面は tests/etymology-origin-links-browser.test.mjs）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ETYMOLOGY_PACKS, WORDS_BY_ID, etymologyStoryForWord, getWord } from '../src/data/vocab.js'
import { ORIGIN_BUNDLES, WORD_ORIGINS } from '../src/data/etymology-origins.js'
import { getOriginBundle, originCandidates, originIdsOfWord, originLinksOf, originWordIds } from '../src/lib/etymologyOrigins.js'
import { checkEtymologyOrigins } from '../scripts/checks/etymology-origins.mjs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const words = Object.values(WORDS_BY_ID)

test('全見出し語の本文の元の語の候補の全出現に、人が読んで決めた束か外す理由がある（台帳とアプリの台帳がそろう）', () => {
  const { problems, counts } = checkEtymologyOrigins()
  assert.deepEqual(problems, [])
  assert.ok(counts.occurrences > 18000, `出現 ${counts.occurrences}`)
  // 外すのは、別の語の説明・文字・発音記号だけ（束を捨てる箱を作らない）。
  assert.deepEqual(Object.keys(counts.reasons).sort(), ['-別の語の説明', '-文字', '-発音記号'].sort())
})

test('束に入れた出現は、本文を出す部品でそのままリンクになる（全見出し語）', () => {
  let linked = 0
  for (const word of words) {
    const story = etymologyStoryForWord(word)
    if (!story) continue
    const ids = originIdsOfWord(word.id, story.note)
    const candidates = originCandidates(story.note)
    if (!WORD_ORIGINS[word.id]) {
      assert.equal(originLinksOf(word.id, story.note).size, 0, word.id)
      continue
    }
    assert.ok(ids, `${word.id}：本文の指紋が台帳と合わない`)
    assert.equal(ids.length, candidates.length, `${word.id}：候補の数が台帳と合わない`)
    const links = originLinksOf(word.id, story.note)
    assert.equal(links.size, new Set(candidates.filter((candidate, index) => ids[index]).map((candidate) => candidate.key)).size, word.id)
    linked += links.size
  }
  assert.ok(linked > 17000, `リンク ${linked}`)
})

test('全部の束が、一覧の画面に並べる語を持つ。語根カードの束はカードの語も全部並べ、本文に元の語が出る語も全部並べる', () => {
  const mentions = new Map()
  for (const [wordId, entry] of Object.entries(WORD_ORIGINS)) {
    for (const id of entry.split(' ').slice(1)) {
      if (id === '-') continue
      if (!mentions.has(id)) mentions.set(id, new Set())
      mentions.get(id).add(wordId)
    }
  }
  for (const id of Object.keys(ORIGIN_BUNDLES)) {
    const bundle = getOriginBundle(id)
    assert.ok(bundle.form, `${id}：見せるつづりがない`)
    const list = originWordIds(id)
    assert.ok(list.length > 0, `${id}：語がない`)
    assert.equal(new Set(list).size, list.length, `${id}：同じ語が2回並ぶ`)
    for (const wordId of list) assert.ok(getWord(wordId), `${id}：ない語 ${wordId}`)
    for (const wordId of mentions.get(id) ?? []) assert.ok(list.includes(wordId), `${id}：本文に出る ${wordId} がない`)
    if (bundle.rootId) {
      const card = ETYMOLOGY_PACKS.find((pack) => pack.rootId === bundle.rootId)
      for (const wordId of card.studyIds) assert.ok(list.includes(wordId), `${id}：カードの ${wordId} がない`)
    }
  }
})

test('代表：temporary の tempus を押すと tempor のカードと同じ語の束、1語だけの束もある', () => {
  const story = etymologyStoryForWord('temporary')
  const links = [...originLinksOf('temporary', story.note).values()]
  assert.ok(links.includes('c:tempor'))
  const list = originWordIds('c:tempor')
  for (const wordId of ['temporary', 'contemporary', 'tempo']) assert.ok(list.includes(wordId), wordId)
  assert.ok(Object.keys(ORIGIN_BUNDLES).some((id) => originWordIds(id).length === 1))
})

test('「〜とは別の語」と説明する所は束に入れない（omit の missan・light の「軽い」）', () => {
  for (const [wordId, shape] of [['omit', 'missan'], ['dismiss', 'missan'], ['light', 'lēoht']]) {
    const story = etymologyStoryForWord(wordId)
    const ids = originIdsOfWord(wordId, story.note)
    const candidates = originCandidates(story.note)
    const decided = candidates.map((candidate, index) => [candidate, ids?.[index]])
    if (wordId === 'light') {
      // light（光）の本文の「軽い」の lēoht は別の語の説明、「光」の lēoht は束に入れる。
      const hits = decided.filter(([candidate]) => candidate.shape === shape)
      assert.ok(hits.some(([, id]) => id === 'en:leoht'))
      assert.ok(hits.some(([, id]) => id === null))
      assert.ok(!hits.some(([, id]) => id === 'en:leoht-light'))
    } else {
      assert.ok(decided.filter(([candidate]) => candidate.shape === shape).every(([, id]) => id === null), wordId)
    }
  }
})

test('語の成り立ちの本文を出す全4か所で、元の語のリンクから束の一覧を開ける（暗記・テストは続きを退避して開く）', () => {
  const bits = read('src/components/WordBits.jsx')
  assert.match(bits, /<ExplainedText originLinks=\{originLinksOf\(word\.id, story\.note\)\}>\{story\.note\}<\/ExplainedText>/)
  const explained = read('src/components/ExplainedText.jsx')
  assert.match(explained, /export function OriginLink/)
  assert.match(explained, /navigate\('originWords', \{ bundleId \}\)/)
  // 辞書ページと暗記カードの裏は WordStudyCard の中（navigateTo は暗記の途中なら記録を残してから移る）。
  assert.match(read('src/components/WordStudyCard.jsx'), /onOrigin=\{\(bundleId\) => navigateTo\('originWords', \{ bundleId \}\)\}/)
  assert.match(read('src/screens/WordDetail.jsx'), /<WordStudyCard[\s\S]*?navigateTo=\{navigate\}/)
  assert.match(read('src/screens/VocabStudy.jsx'), /navigateTo=\{saveBeforeReference\}/)
  for (const file of ['src/screens/VocabQuiz.jsx', 'src/screens/SpellingQuiz.jsx']) {
    const source = read(file)
    assert.match(source, /const openOrigin = \(bundleId\) => saveBeforeDetail\([^,]+, 'originWords', \{ bundleId \}\)/, file)
    assert.match(source, /onWord=\{saveBeforeDetail\} onOrigin=\{openOrigin\}/, file)
  }
  assert.match(read('src/App.jsx'), /originWords: OriginWordsScreen/)
})

test('束の一覧の画面は語根カードの画面と同じ形（元の語・言語・意味・暗記と意味／スペルのテスト・単語の一覧・カードへの入口・この語だけ）', () => {
  const screen = read('src/screens/OriginWords.jsx')
  for (const mark of ['data-origin-language', 'data-origin-form', 'data-origin-only-word', 'data-origin-word-study-action',
    'data-origin-word-quiz-action', 'data-origin-word-spelling-action', 'data-origin-root-card', 'NormalLearningRecordList']) {
    assert.ok(screen.includes(mark), mark)
  }
})
