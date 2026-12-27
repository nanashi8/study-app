// 現代文の②本文で、抽象語句・四字熟語・ことわざを押すと意味が出る（requests/2026-12-18-gendai-reading-structure.json）。
// 全28本の本文に出る、国語アプリの語彙（抽象語句・四字熟語・ことわざと慣用句）の見出し語の全出現を、ここで別に数え直して比べる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js'
import { KOKUGO_VOCAB, getKokugoVocab } from '../src/data/kokugo-vocab/index.js'
import { GENDAI_WORD_DOMAINS, gendaiWordRanges } from '../src/lib/gendaiLogic.js'
import { count, renderLesson, startGendaiSsr, stopGendaiSsr } from './gendai-ssr.mjs'

before(startGendaiSsr)
after(stopGendaiSsr)

// 別の数え方：見出し語ごとに本文を全部探し、空欄の答えの中・前に漢字が続く所（美意識 の 意識）・ひらがなだけの語を除き、
// 長い語を先に取る。
function countByHand(passage, sentenceIndex) {
  const text = passage.sentences[sentenceIndex].text
  const blanks = (passage.blanks ?? []).filter((blank) => blank.sentence === sentenceIndex).map((blank) => {
    const start = text.indexOf(blank.text)
    return [start, start + blank.text.length]
  })
  const words = KOKUGO_VOCAB
    .filter((item) => GENDAI_WORD_DOMAINS.includes(item.domain) && item.title?.length >= 2 && /[一-鿿゠-ヿ]/u.test(item.title))
    .sort((a, b) => b.title.length - a.title.length)
  const used = blanks.map(([start, end]) => ({ start, end }))
  const found = []
  for (const item of words) {
    for (let at = text.indexOf(item.title); at >= 0; at = text.indexOf(item.title, at + 1)) {
      const end = at + item.title.length
      if (at > 0 && /[一-鿿]/u.test(text[at - 1])) continue
      if (used.some((range) => range.start < end && at < range.end)) continue
      used.push({ start: at, end })
      found.push(item.title)
    }
  }
  return found.sort()
}

test('全28本・全1419文：押せる語は、数え直した全出現と同じで、どの語も意味を引ける', () => {
  let total = 0
  for (const passage of GENDAI_PASSAGES) {
    for (const [index] of passage.sentences.entries()) {
      const ranges = gendaiWordRanges(passage, index)
      assert.deepEqual(ranges.map((range) => range.title).sort(), countByHand(passage, index), `${passage.id} 第${index + 1}文`)
      for (const range of ranges) {
        const item = getKokugoVocab(range.id)
        assert.ok(item?.meaning?.length > 0, `${passage.id}: ${range.title} の意味`)
        assert.equal(passage.sentences[index].text.slice(range.start, range.end), item.title)
      }
      total += ranges.length
    }
  }
  assert.ok(total >= 250, `押せる語 ${total}`)
})

test('③構造の本文の画面に、押せる語を全部描く（全28本）', () => {
  for (const passage of GENDAI_PASSAGES) {
    const expected = passage.sentences.reduce((sum, _, index) => sum + gendaiWordRanges(passage, index).length, 0)
    const html = renderLesson(passage.id, 'svoc')
    // 語が記号の語や傍線部で分かれると、押せる部品は2つ以上になる。どの語も1つ以上の部品で押せる。
    const ids = new Set([...html.matchAll(/data-gendai-word="([^"]+)"/gu)].map((match) => match[1]))
    const want = new Set(passage.sentences.flatMap((_, index) => gendaiWordRanges(passage, index).map((range) => range.id)))
    assert.deepEqual([...ids].sort(), [...want].sort(), passage.id)
    assert.ok(count(html, 'data-gendai-word=') >= expected, `${passage.id}: ${count(html, 'data-gendai-word=')} < ${expected}`)
  }
})
