// 準1級・1級の語の語法（requests/2026-12-25-top-word-usage-cards.json）。
// 準1級・1級の全見出し語が「語法を書いた語」か「意味を覚えれば使える語」の片方にだけ入り、語法の行の形がそろっていることを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ALL_WORDS } from '../src/data/vocab.js'
import { WORD_USAGE_JUNIOR } from '../src/data/word-usage-junior.js'
import { WORD_USAGE_HIGH } from '../src/data/word-usage-high.js'
import { WORD_USAGE_TOP } from '../src/data/word-usage-top.js'
import { splitUsageWrong } from '../src/lib/wordUsageRule.js'

const meaningOnly = (name) => JSON.parse(readFileSync(new URL(`../docs/audits/${name}.json`, import.meta.url), 'utf8')).meaningOnly
const earlierOnly = new Set([...meaningOnly('word-usage-junior'), ...meaningOnly('word-usage-high')])
const list = meaningOnly('word-usage-top')
const only = new Set(list)
const TOP = new Set(['pre1', '1'])
const words = ALL_WORDS.filter((word) => [word.level, ...word.otherSenses.map((sense) => sense.level)].some((level) => TOP.has(level)))
const done = (id) => Boolean(WORD_USAGE_JUNIOR[id] ?? WORD_USAGE_HIGH[id]) || earlierOnly.has(id)

test('準1級・1級の全見出し語が、語法を書いた語か意味だけの語の片方にだけ入る', () => {
  assert.equal(only.size, list.length, '意味だけの語が重なっている')
  const wrong = words.filter((word) => [done(word.id), Boolean(WORD_USAGE_TOP[word.id]), only.has(word.id)].filter(Boolean).length !== 1).map((word) => word.id)
  assert.deepEqual(wrong, [], '語法を src/data/word-usage-top.js に書くか、docs/audits/word-usage-top.json に足す')
  const ids = new Set(words.map((word) => word.id))
  assert.deepEqual([...Object.keys(WORD_USAGE_TOP), ...only].filter((id) => !ids.has(id)), [], '準1級・1級の語でないものが入っている')
})

test('語法の行は、使う形・決まり・正しい例・和訳がそろい、決まりの文に別の英単語を書かない', () => {
  const bad = []
  for (const [id, row] of Object.entries(WORD_USAGE_TOP)) {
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

test('単語の data に語法が付く', () => {
  assert.ok(words.every((word) => Boolean(word.usageRule) === Boolean(WORD_USAGE_JUNIOR[word.id] ?? WORD_USAGE_HIGH[word.id] ?? WORD_USAGE_TOP[word.id])))
})
