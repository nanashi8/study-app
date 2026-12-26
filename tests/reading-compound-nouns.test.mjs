// 長文の②語句の段で、junior high school のように2語以上で1つの名詞になる語の並びを、1語ずつのずれた意味
// （中学の・高い・学校）で出さず、曲線でつないで1つの意味（中学校）で出す（requests/2026-12-17-compound-noun-gloss.json）。
// 台帳 scripts/data/reading-compound-nouns.tsv（まとまりにした並び）と scripts/data/reading-compound-noun-candidates.tsv
// （読んだ候補の全件と判断）を、熟語の表・下線の下の意味の表と照らして全件確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { readCompoundNouns } from '../scripts/reading-phrase-taps.mjs'
import { buildContextGlosses, contextGlossTexts } from '../scripts/reading-context-glosses.mjs'
import { readingPhraseAt } from '../src/data/reading-phrase-taps.js'
import { tokenize } from '../src/lib/text.js'

const root = new URL('..', import.meta.url).pathname
const compounds = readCompoundNouns()
const texts = contextGlossTexts()
const { glosses } = buildContextGlosses()
const wordsOf = (text) => tokenize(text).filter((token) => token.word).map((token) => token.word.toLowerCase().replace(/’/g, "'"))

test('台帳のまとまりは全件、熟語の表で曲線につながり、下線の下に台帳の意味が1つだけ出る', () => {
  assert.ok(compounds.length >= 746, `まとまりが ${compounds.length} 件しかない`)
  const problems = []
  for (const { id, number, indices, phrase, meaning } of compounds) {
    if (!meaning || /[・／;；。]/u.test(meaning)) problems.push(`${id}#${number} ${phrase}：意味「${meaning}」が1つの言い方でない`)
    for (const index of indices) {
      const found = readingPhraseAt(id, number - 1, index)
      if (!found || found.id !== null || found.phrase !== phrase || found.indices.join(',') !== indices.join(',')) {
        problems.push(`${id}#${number} ${phrase}：語 ${index} が熟語の表のまとまりにつながらない（${found?.phrase ?? 'なし'}）`)
      }
    }
    const shown = glosses.get(`${id}\t${number}\tp:${phrase}:${indices.join(',')}`)?.gloss
    if (shown !== meaning) problems.push(`${id}#${number} ${phrase}：下線の下が「${shown}」（台帳は「${meaning}」）`)
  }
  assert.deepEqual(problems, [])
})

test('junior high school・high school・junior high は、どの本文でも1語ずつの意味で出ず、中学校・高校の意味のまとまりに入る', () => {
  const problems = []
  let count = 0
  for (const text of texts) {
    text.sentences.forEach((sentence, index) => {
      const words = wordsOf(sentence.text)
      words.forEach((word, at) => {
        if (word !== 'high' || words[at + 1] !== 'school') return
        count += 1
        const phrase = readingPhraseAt(text.id, index, at)
        if (!phrase || !phrase.indices.includes(at + 1) || !/中学|高校/u.test(phrase.meaning)) {
          problems.push(`${text.id}#${index + 1}：${words.slice(Math.max(0, at - 1), at + 2).join(' ')} が「${phrase?.meaning ?? '1語ずつ'}」`)
        }
      })
    })
  }
  assert.ok(count >= 20, `high school が ${count} か所しか見つからない`)
  assert.deepEqual(problems, [])
})

test('まとまりにした英語の並びは、ほかの文でも全部まとまり（熟語の表）に入っている（文によって1語ずつに戻らない）', () => {
  const types = new Set(compounds.map((item) => item.phrase.toLowerCase().replace(/’/g, "'")))
  const problems = []
  for (const text of texts) {
    text.sentences.forEach((sentence, index) => {
      const words = wordsOf(sentence.text)
      for (const type of types) {
        const want = type.split(' ')
        for (let at = 0; at + want.length <= words.length; at += 1) {
          if (!want.every((word, k) => words[at + k] === word)) continue
          const loose = want.map((_, k) => at + k).filter((wordIndex) => !readingPhraseAt(text.id, index, wordIndex))
          if (loose.length) problems.push(`${text.id}#${index + 1}「${type}」の語 ${loose} が1語ずつ出る`)
        }
      }
    })
  }
  assert.deepEqual(problems, [])
})

test('候補の台帳は、読んだ全件（1回目 2,083・2回目 3,698）に判断と理由がある', () => {
  const rows = readFileSync(`${root}scripts/data/reading-compound-noun-candidates.tsv`, 'utf8').split('\n').filter((line) => line && !line.startsWith('#')).map((line) => line.split('\t'))
  const byPass = { 1: 0, 2: 0 }
  const problems = []
  const known = new Set(texts.map((text) => text.id))
  for (const [pass, id, number, indices, words, decision, note] of rows) {
    byPass[pass] = (byPass[pass] ?? 0) + 1
    if (!known.has(id)) problems.push(`${id}#${number}：本文がない`)
    if (!['keep', 'drop'].includes(decision) || !note) problems.push(`${id}#${number} ${words}：判断か理由がない`)
    if (decision === 'keep' && !indices.split(',').some((index) => readingPhraseAt(id, Number(number) - 1, Number(index)) || glosses.has(`${id}\t${number}\t${index}`))) {
      problems.push(`${id}#${number} ${words}：keep なのにまとまりがない`)
    }
  }
  // 2026-12-26、英作文の問題文を自分の文に書き直して数が動いた（requests/2026-12-26-copyright-and-exam-credit.json）。
  assert.deepEqual(byPass, { 1: 2083, 2: 3698 })
  assert.deepEqual(problems, [])
})

test('読み直しで見つけた1語の意味の取り違えは、文脈の意味で出る（バラ→のぼった・歌う→毛をこがした など）', () => {
  const expected = {
    'lit_en_happy_prince_statue\t101\t3': 'のぼった',
    'lit_en_happy_prince_statue\t133\t15': 'のぼった',
    'lit_en_gift_of_magi_opening\t130\t8': '毛をこがした',
    'lit_en_happy_prince_statue\t131\t15': '箱',
    'lit_en_tale_two_cities_times\t13\t28': '粗末な',
    'br4_piano\t10\t8': 'きびしい',
    'p_ext_4000_generational_city\t70\t2': '通勤',
    'p_1_metric_fixation\t30\t1': '監査',
  }
  for (const [key, gloss] of Object.entries(expected)) assert.equal(glosses.get(key)?.gloss, gloss, key)
})

test('熟語の当たりの取り違え（at a high school を at school、Each region of を each of）は熟語として出さない', () => {
  assert.equal(readingPhraseAt('br5_family', 3, 3), null)
  assert.equal(readingPhraseAt('brp2_curry', 11, 0), null)
  assert.equal(readingPhraseAt('br5_family', 3, 5)?.meaning, '高校')
})
