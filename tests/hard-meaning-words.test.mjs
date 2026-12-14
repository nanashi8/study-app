// 英単語の意味の欄に、論駁のような中高生が意味を取れない漢語（src/data/hard-meaning-words.js）が戻ってこないこと。
// 依頼台帳 requests/2026-12-15-hard-meaning-words.json の check。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_WORDS } from '../src/data/vocab.js'
import { WORD_FORM_EXTRAS, WORD_FORM_SENSES } from '../src/data/word-forms.js'
import { HARD_MEANING_WORDS } from '../src/data/hard-meaning-words.js'

/** 英単語の意味の欄の訳語：[訳語, 欄, どの語か]。 */
function englishMeaningGlosses() {
  const rows = []
  const push = (text, field, at) => { if (text != null && String(text).trim()) rows.push([String(text), field, at]) }
  for (const word of ALL_WORDS) {
    for (const t of word.meanings ?? []) push(t, '意味', word.id)
    for (const sense of word.otherSenses ?? []) push(sense.meaning, 'ほかの意味', word.id)
    for (const key of ['synonyms', 'antonyms', 'derivatives']) {
      for (const item of word[key] ?? []) push(item.m, key, `${word.id}>${item.w}`)
    }
  }
  // ほかの品詞の形は [元の語, 形, 品詞, 意味, 発音記号] の並び。
  for (const [base, form, , meaning] of WORD_FORM_EXTRAS) push(meaning, 'ほかの品詞の形', `${base}>${form}`)
  // 別の品詞でも使う語の意味は [品詞, 意味] の並び。
  for (const [id, senses] of Object.entries(WORD_FORM_SENSES)) {
    for (const [, meaning] of senses ?? []) push(meaning, '別の品詞の意味', id)
  }
  return rows
}

const KANJI_RUN = /[一-鿿々〆]+/g

test('台帳は233語で、重なりがない', () => {
  assert.equal(HARD_MEANING_WORDS.length, 233)
  assert.equal(new Set(HARD_MEANING_WORDS).size, HARD_MEANING_WORDS.length)
})

test('英単語の意味の欄のどこにも、台帳の分かりにくい漢語がない', () => {
  const hard = new Set(HARD_MEANING_WORDS)
  const rows = englishMeaningGlosses()
  assert.ok(rows.length > 30000, `意味の欄の訳語が少なすぎる（${rows.length}件）`)
  const found = []
  for (const [text, field, at] of rows) {
    for (const [run] of text.matchAll(KANJI_RUN)) {
      if (hard.has(run)) found.push(`${at}（${field}）「${text}」の ${run}`)
    }
  }
  assert.deepEqual(found, [], `分かりにくい漢語が意味の欄に残っている。ふつうの言葉か短い説明に書き直す:\n${found.join('\n')}`)
})
