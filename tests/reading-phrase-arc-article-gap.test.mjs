// 長文の②語句の段で、熟語の語なのに下線と曲線でつながらない語をなくす（requests/2026-12-15-phrase-arc-article-gap.json）。
// 2026-12-15 利用者：for a long timeで曲線が結ばれていないものがある。
// 原因は、熟語の表を作る道具が、見出しの置き場所の語（stop A from doing の A）と同じに、小文字の冠詞 a と数の one も外していたこと。
// 熟語の表（READING_PHRASE_TAPS）の全件で、見出しの語（a・an・one、one's・oneself に当たる所有・-self の語を含む）が、
// 熟語の最初の語から最後の語までの間にあれば、すべて熟語の語の番号に入っていることを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { READING_PHRASE_TAPS } from '../src/data/reading-phrase-taps.js'
import { buildPhraseTaps, headWords } from '../scripts/reading-phrase-taps.mjs'
import { englishReadingSentences } from '../scripts/lib/english-reading-sentences.mjs'
import { literalWords } from '../src/lib/reading-literal.js'

const sentences = englishReadingSentences()
const entries = []
for (const [id, byNumber] of Object.entries(READING_PHRASE_TAPS)) {
  for (const [number, list] of Object.entries(byNumber)) {
    // 英作文の問題文（writing:<課題>）の当たりは、2語以上で1つの名詞になる語の並び（熟語の id なし。
    // requests/2026-12-17-compound-noun-gloss.json）だけで、見出しの語の検査の対象外。
    const words = literalWords(sentences[id]?.[Number(number) - 1] ?? '').map((item) => item.word)
    for (const [phraseId, phrase, , indices] of list) entries.push({ id, number, phraseId, phrase, indices, words })
  }
}

test('熟語の表は台帳と道具の決め方に合っている（全件）', () => {
  const { taps, problems } = buildPhraseTaps()
  assert.deepEqual(problems, [])
  assert.deepEqual(JSON.parse(JSON.stringify(taps)), JSON.parse(JSON.stringify(READING_PHRASE_TAPS)))
  assert.ok(entries.length >= 1881, `熟語の当たりは ${entries.length} 件`)
})

test('熟語の最初の語から最後の語までの間にある見出しの語は、すべて熟語の語として下線と曲線でつながる（全件）', () => {
  const problems = []
  let checked = 0
  for (const { id, number, phraseId, phrase, indices, words } of entries) {
    if (!phraseId) continue
    checked += 1
    const heads = headWords(phrase)
    const lo = Math.min(...indices)
    const hi = Math.max(...indices)
    for (let at = lo; at <= hi; at += 1) {
      if (indices.includes(at)) continue
      if (heads.some((head) => head.forms.has(words[at]))) problems.push(`${id}#${number} ${phrase}：${words[at]}（${at}）が熟語の語に入っていない`)
    }
    // a lot of・a few・one of・no one のように見出しの頭やうしろの a・one も、本文にあれば入る。
    const first = heads[0]
    if (first && ['a', 'one'].includes(first.word) && !first.forms.has(words[lo]) && first.forms.has(words[lo - 1])) {
      problems.push(`${id}#${number} ${phrase}：頭の ${words[lo - 1]} が熟語の語に入っていない`)
    }
    const last = heads.at(-1)
    if (last && ['a', 'one', "one's", 'oneself'].includes(last.word) && !last.forms.has(words[hi]) && last.forms.has(words[hi + 1])) {
      problems.push(`${id}#${number} ${phrase}：うしろの ${words[hi + 1]} が熟語の語に入っていない`)
    }
  }
  assert.ok(checked > 1800, `熟語 ${checked} 件を確かめた`)
  assert.deepEqual(problems, [])
})

test('for a long time は2件とも For・a・long・time の4語がつながる（washi は for a very long time）', () => {
  const hits = entries.filter((entry) => entry.phrase === 'for a long time')
  assert.equal(hits.length, 2 + 1)
  for (const { indices, words } of hits) {
    assert.deepEqual(indices.map((at) => words[at]), ['for', 'a', 'long', 'time'])
  }
})

test('中身の置き場所（大文字の A・B、見出しの最後の do・doing）は本文の語に当てない', () => {
  assert.deepEqual(headWords('stop A from doing').map((head) => head.word), ['stop', 'from'])
  assert.deepEqual(headWords('be going to do').map((head) => head.word), ['be', 'going', 'to'])
  assert.deepEqual(headWords('have A to do with B').map((head) => head.word), ['have', 'to', 'do', 'with'])
  assert.deepEqual(headWords('for a long time').map((head) => head.word), ['for', 'a', 'long', 'time'])
  assert.ok(headWords("on one's own")[1].forms.has('their'))
  assert.ok(headWords('by oneself')[1].forms.has('themselves'))
})
