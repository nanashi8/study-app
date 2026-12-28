// 同じ熟語が1文に2回あるとき、2つ目にも曲線と熟語の意味を出す（requests/2026-12-28-phrase-second-occurrence.json）。
// 熟語の当たりは1文・1熟語に1つだけで、2つ目は1語ずつの意味になっていた（Robots are good at …, but they are not good at …）。
// 熟語の当たりの全件で、見出しの語がもう1回そろう所を探し、1件ずつ読んだ台帳 scripts/data/reading-phrase-repeat-review.tsv の
// keep は熟語の表に入り、drop は理由つきであることを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { READING_PHRASE_TAPS, readingPhraseAt } from '../src/data/reading-phrase-taps.js'
import { readingContextGloss, readingPhraseSlot } from '../src/data/reading-context-glosses.js'
import { readRepeatReview, repeatCandidates } from '../scripts/reading-phrase-taps.mjs'
import { englishReadingSentences } from '../scripts/lib/english-reading-sentences.mjs'
import { literalWords } from '../src/lib/reading-literal.js'

const sentences = englishReadingSentences()
const review = readRepeatReview()
const rows = [...review].map(([key, value]) => {
  const [id, number, phraseId, indices] = key.split('\t')
  const own = (value.decision.split(':')[1] ?? indices).split(',').map(Number)
  return { id, number: Number(number), phraseId, own, drop: value.decision === 'drop', reason: value.reason }
})
const wordsOf = (id, number) => literalWords(sentences[id][number - 1]).map((item) => item.word)

test('熟語の当たりの全件で、同じ熟語の語がもう1回そろう所は、つながっているか理由つきで外してある', () => {
  const problems = []
  const dropped = new Set()
  let checked = 0
  for (const [id, byNumber] of Object.entries(READING_PHRASE_TAPS)) {
    for (const [number, list] of Object.entries(byNumber)) {
      for (const phraseId of new Set(list.map(([own]) => own).filter(Boolean))) {
        const same = list.filter(([own]) => own === phraseId)
        checked += same.length
        // その熟語の当たり全部の語を除いて、まだ見出しの語がそろう所。
        for (const hit of repeatCandidates(same[0][1], wordsOf(id, Number(number)), same.flatMap((tap) => tap[3]))) {
          const decided = review.get(`${id}\t${number}\t${phraseId}\t${hit.join(',')}`)
          if (decided?.decision === 'drop' && decided.reason) dropped.add(`${id} ${number} ${hit}`)
          else problems.push(`${id}#${number} ${same[0][1]}：${hit}`)
        }
      }
    }
  }
  assert.deepEqual(problems, [])
  assert.equal(checked, 1986 + 22)
  assert.equal(dropped.size, 4)
})

test('台帳の26か所：つなぐ22か所はどの語を押しても2つ目のまとまりが開き、1つ目と同じ意味が出る', () => {
  assert.equal(rows.length, 26)
  const keep = rows.filter((row) => !row.drop)
  assert.equal(keep.length, 22)
  for (const { id, number, phraseId, own } of keep) {
    const where = `${id}#${number} ${phraseId}`
    const first = READING_PHRASE_TAPS[id][number].find((tap) => tap[0] === phraseId)
    const gloss = (phrase) => readingContextGloss(id, number - 1, readingPhraseSlot(phrase), phrase.meaning)
    for (const at of own) {
      const opened = readingPhraseAt(id, number - 1, at)
      assert.deepEqual([opened?.id, opened?.indices], [phraseId, own], where)
      const expected = where.startsWith('lit_en_moby_dick_water_gazers#60 ') ? '〜がいる' : gloss({ id: phraseId, indices: first[3], meaning: first[2] })
      assert.equal(gloss(opened), expected, where)
    }
  }
})

test('代表：Robots are good at …, but they are not good at …', () => {
  const words = wordsOf('brp2_robots', 8)
  const taps = READING_PHRASE_TAPS.brp2_robots[8].filter(([id]) => id === 'idm_be_good_at')
  assert.deepEqual(taps.map((tap) => tap[3].map((at) => words[at])), [['are', 'good', 'at'], ['are', 'good', 'at']])
  assert.deepEqual(taps.map((tap) => tap[3]), [[1, 2, 3], [10, 12, 13]])
})
