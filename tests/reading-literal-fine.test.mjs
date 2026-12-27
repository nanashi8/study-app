// 英語の長文の直訳（②③の段）の台帳（requests/2026-12-07-reading-layered-views.json の literal-fine-front-to-back）。
// 全98本・全2,753文に、英語の語句の位置で訳した直訳があり、語句をつなぐと本文の語と一語も違わないことを確かめる。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ALL_PASSAGES } from '../src/data/passages.js'
import { BASIC_READING_PASSAGES } from '../src/data/basic-reading/index.js'
import { LITERATURE_SENTENCE_STRUCTURES } from '../src/data/literature-structures/index.js'
import { literatureSentences } from '../src/data/literature-sentences.js'
import { getLiteratureWork } from '../src/data/public-domain-literature.js'
import { READING_LITERAL, readingLiteralUnits } from '../src/data/reading-literal/index.js'
import { literalUnits, literalWords } from '../src/lib/reading-literal.js'

export function englishReadingTexts() {
  return [
    ...ALL_PASSAGES.map((passage) => ({ id: passage.id, sentences: passage.sentences.map((item) => item.en) })),
    ...BASIC_READING_PASSAGES.map((passage) => ({ id: passage.id, sentences: passage.sentences.map((item) => item.en) })),
    ...Object.keys(LITERATURE_SENTENCE_STRUCTURES).map((id) => ({
      id,
      sentences: literatureSentences(getLiteratureWork(id)).map((item) => item.en),
    })),
  ]
}

// 読み方の案内（「（内容は次へ）」など）や、下書きの印・助動詞だけの説明は、直訳に書かない。
const NOT_LITERAL = /★|は次へ|(?:可能性?|必要|これまでのこと|これからのこと|受け身)を(?:表し|作り)$|^〜(?:です|でした)?$/u
// 1つの語句は長くても10語まで（節がまるごと1つにならないように）。
const MAX_WORDS = 10

test('英語の長文の全98本・全2,753文に、本文の語と合う直訳がある', () => {
  const texts = englishReadingTexts()
  // 2026-12-15、名作に『ヘンリー・ライクロフトの私記』（83文）を足して 99本・2,836文（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(texts.length, 98 + 1 + 4)
  assert.equal(texts.reduce((sum, text) => sum + text.sentences.length, 0), 2753 + 83 + 109)
  assert.deepEqual(Object.keys(READING_LITERAL).sort(), texts.map((text) => text.id).sort())
  const problems = []
  for (const text of texts) {
    assert.equal(READING_LITERAL[text.id].length, text.sentences.length, `${text.id}：文の数`)
    for (const [index, sentence] of text.sentences.entries()) {
      const where = `${text.id}#${index + 1}`
      const { units, error } = literalUnits(sentence, READING_LITERAL[text.id][index])
      if (error) {
        problems.push(`${where}：${error}`)
        continue
      }
      for (const unit of units) {
        if (NOT_LITERAL.test(unit.ja)) problems.push(`${where}：「${unit.en}」の訳「${unit.ja}」`)
        if (literalWords(unit.en).length > MAX_WORDS) problems.push(`${where}：「${unit.en}」が${MAX_WORDS}語より長い`)
      }
      assert.deepEqual(readingLiteralUnits(text.id, index, sentence), units)
    }
  }
  assert.deepEqual(problems.slice(0, 40), [], `${problems.length}件`)
})

test('文を2つ以上の語句に分ける（3語以下の短い文を除く）', () => {
  const single = []
  for (const text of englishReadingTexts()) {
    for (const [index, sentence] of text.sentences.entries()) {
      const { units } = literalUnits(sentence, READING_LITERAL[text.id][index])
      if (units.length === 1 && literalWords(sentence).length > 3) single.push(`${text.id}#${index + 1}`)
    }
  }
  assert.deepEqual(single, [])
})
