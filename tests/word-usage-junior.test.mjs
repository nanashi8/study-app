// 中学の語の語法（requests/2026-12-25-junior-word-usage-cards.json）。
// 中学の全見出し語が「語法を書いた語」か「意味を覚えれば使える語」の片方にだけ入り、語法の行の形がそろっていることを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ALL_WORDS } from '../src/data/vocab.js'
import { WORD_USAGE_JUNIOR } from '../src/data/word-usage-junior.js'
import { splitUsageWrong } from '../src/lib/wordUsageRule.js'
import { GRAMMAR_REFERENCE_UNITS } from '../src/data/grammar-reference/index.js'
import { GRAMMAR_UNIT_FORMATS } from '../src/data/grammar-unit-formats/index.js'

const { meaningOnly } = JSON.parse(readFileSync(new URL('../docs/audits/word-usage-junior.json', import.meta.url), 'utf8'))
const JUNIOR = new Set(['5', '4', '3'])
const junior = ALL_WORDS.filter((word) => [word.level, ...word.otherSenses.map((sense) => sense.level)].some((level) => JUNIOR.has(level)))

test('中学の全見出し語が、語法を書いた語か意味だけの語の片方にだけ入る', () => {
  const only = new Set(meaningOnly)
  assert.equal(only.size, meaningOnly.length, '意味だけの語が重なっている')
  const ids = new Set(junior.map((word) => word.id))
  const wrong = junior.filter((word) => Boolean(WORD_USAGE_JUNIOR[word.id]) === only.has(word.id)).map((word) => word.id)
  assert.deepEqual(wrong, [], '語法を src/data/word-usage-junior.js に書くか、docs/audits/word-usage-junior.json に足す')
  assert.deepEqual([...Object.keys(WORD_USAGE_JUNIOR), ...only].filter((id) => !ids.has(id)), [], '中学の語でないものが入っている')
})

test('語法の行は、使う形・決まり・正しい例・和訳がそろい、誤りの例は正しい例と違う', () => {
  const bad = []
  for (const [id, row] of Object.entries(WORD_USAGE_JUNIOR)) {
    const [pattern, rule, example, ja, wrong] = row
    if (row.length !== 5 || !pattern || !rule || !example || !ja) bad.push([id, '欄が足りない'])
    if (!/[ぁ-ん]/u.test(rule) || !/[。」]$/u.test(rule)) bad.push([id, '決まりが日本語の文でない'])
    if (rule.length > 75) bad.push([id, '決まりが長い'])
    if (/[ぁ-ん一-龠]/u.test(example) || !/[ぁ-んァ-ヶ一-龠]/u.test(ja)) bad.push([id, '例と和訳の言語'])
    const { text } = splitUsageWrong(wrong)
    if (text && (text === example || /[ぁ-ん一-龠]/u.test(text))) bad.push([id, 'まちがえやすい例'])
  }
  assert.deepEqual(bad, [])
})

test('単語の data に語法が付き、own の決まりが参考書と問題にもある', () => {
  assert.ok(junior.every((word) => Boolean(word.usageRule) === Boolean(WORD_USAGE_JUNIOR[word.id])))
  const own = junior.find((word) => word.id === 'own')
  assert.match(own.usageRule[0], /my own/)
  const page = (id) => JSON.stringify(GRAMMAR_REFERENCE_UNITS.find((unit) => unit.id === id))
  assert.match(page('gref_4_pronoun'), /a room of my own/)
  assert.match(page('gref_2_emphasis'), /own/)
  assert.ok(GRAMMAR_UNIT_FORMATS.filter((item) => /\bown\b/.test(`${item.q ?? ''} ${item.answer ?? ''}`)).length >= 2)
})
