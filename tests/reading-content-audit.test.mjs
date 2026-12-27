// 英語の長文コンテンツの監査で広げた物差し（requests/2026-12-16-reading-content-audit.json）。
//   ・長文の設問（受験長文・ロングリーディング・基礎長文・名作の英語）の全問：問い・選択肢・正解・解説・根拠の文・ルール
//   ・段落ごとの通し解説の英語の引用は本文にある（型の書き方の例外は理由つきで下に挙げる）
//   ・指示語の中身がある this・that・these・those は、代名詞として使われていれば②の意味も代名詞（これ・それ）にする
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ALL_PASSAGES } from '../src/data/passages.js'
import { getReadingQuestions } from '../src/data/reading-questions.js'
import { getReadingPracticeQuestions } from '../src/data/reading-current-affairs-practice-questions.js'
import { BASIC_READING_PASSAGES } from '../src/data/basic-reading/index.js'
import { getLiteratureReadingQuestions } from '../src/data/literature-reading.js'
import { READING_RULES_BY_ID } from '../src/data/reading-rules.js'
import { READING_PARAGRAPH_GUIDES } from '../src/data/reading-paragraph-guides.js'
import { READING_REFERENCES } from '../src/data/reading-references.js'
import { readingContextGloss } from '../src/data/reading-context-glosses.js'
import { readingRoleAt } from '../src/data/reading-role-labels.js'
import { englishReadingSentences } from '../scripts/lib/english-reading-sentences.mjs'
import { contextGlossTexts } from '../scripts/reading-context-glosses.mjs'
import { tokenize } from '../src/lib/text.js'

const texts = englishReadingSentences()
const choiceText = (choice) => (Array.isArray(choice) ? choice[0] : choice)

test('長文の設問の全問に、問い・2つ以上のちがう選択肢・選択肢の中の正解・解説がある', () => {
  const problems = []
  let count = 0
  const check = (where, q, id) => {
    count += 1
    if (q.readingRuleId && !READING_RULES_BY_ID[q.readingRuleId]) problems.push(`${where}: ルールがない`)
    if (q.sourceSentence && !texts[id]?.includes(q.sourceSentence)) problems.push(`${where}: 根拠の文が本文にない`)
    if (q.questionType === 'word-order') {
      if (q.answer !== q.sourceSentence) problems.push(`${where}: 並べかえの答えが根拠の文とちがう`)
      return
    }
    const choices = (q.choices ?? []).map(choiceText)
    if (!(q.q ?? q.question ?? q.prompt)) problems.push(`${where}: 問いがない`)
    if (choices.length < 2 || new Set(choices).size !== choices.length) problems.push(`${where}: 選択肢`)
    const answer = typeof q.answer === 'number' ? choices[q.answer] : choiceText(q.answer)
    if (!choices.includes(answer)) problems.push(`${where}: 正解が選択肢にない`)
    const perChoice = !Array.isArray(q.choices?.[0]) || q.choices.every((choice) => choice[1])
    if (!(q.explain ?? q.how ?? q.explanation) || !perChoice) problems.push(`${where}: 解説がない`)
  }
  for (const passage of ALL_PASSAGES) {
    [...getReadingQuestions(passage.id), ...getReadingPracticeQuestions(passage.id)].forEach((q, i) => check(`${passage.id}#${i + 1}`, q, passage.id))
  }
  for (const passage of BASIC_READING_PASSAGES) (passage.lessons ?? []).forEach((q, i) => check(`${passage.id} ${i + 1}`, q, passage.id))
  for (const id of Object.keys(texts).filter((key) => key.startsWith('lit_en'))) getLiteratureReadingQuestions(id).forEach((q, i) => check(`${id}#${i + 1}`, q, id))
  assert.deepEqual(problems, [])
  // 2026-12-27、大学入試の段（準2級〜1級）に、入試の問われ方をもとにした長文の設問60問を足した（requests/2026-12-27-university-exam-expand.json）。
  assert.equal(count, 540 + 39)
})

// 本文そのままではない英語の書き方を、わざと使っている所（型の書き方・主語と動詞だけを抜いた書き方・日本語での呼び名）。
const WRITTEN_ON_PURPOSE = new Map([
  ['p_4_library_event 2 brown will show', '挿入を外したあとの骨組みを書いている'],
  ['p_2_quiet_technology 8 not by a but by b', '型の書き方'],
  ['p_pre2plus_city_bird_count 5 not because a', '型の書き方'],
  ['p_pre2plus_city_bird_count 5 but because b', '型の書き方'],
  ['p_4_school_solar_roof 1 screen reports', '主語と動詞だけを抜いて書いている'],
  ['p_pre2_crowded_town_tourism 4 put pressure on narrow roads', 'do が受ける句を書いている'],
  ['p_pre1_ai_and_work 4 atm', 'Cash machines の日本での呼び名'],
])

test('段落ごとの通し解説の英語の引用は本文にある', () => {
  const missing = []
  for (const [id, guides] of Object.entries(READING_PARAGRAPH_GUIDES)) {
    const body = texts[id].join(' ').toLowerCase().replace(/’/g, "'")
    guides.forEach((guide, index) => {
      for (const { found } of guide.applied ?? []) {
        for (const match of found.matchAll(/[A-Za-z][A-Za-z'’-]*(?:\s+[A-Za-z][A-Za-z'’-]*)*/g)) {
          const quote = match[0].toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ').trim()
          if (quote.length < 2 || /^(s|v|o|c|m|flow|stock)$/.test(quote) || body.includes(quote)) continue
          if (!WRITTEN_ON_PURPOSE.has(`${id} ${index + 1} ${quote}`)) missing.push(`${id} P${index + 1}: ${match[0]}`)
        }
      }
    })
  }
  assert.deepEqual(missing, [])
})

const VERB_LIKE = new Set('is was are were has had have can could may might will would should must does did do of in to for with on at by and but or also means shows reduced makes creates helps allows illustrates raises requires explains suggests happens matters seems lets gives takes'.split(' '))

test('指示語の中身がある this・that・these・those が代名詞なら、②の意味も代名詞の形', () => {
  const wrong = []
  for (const text of contextGlossTexts()) {
    if (text.id.startsWith('writing:')) continue
    text.sentences.forEach((sentence, index) => {
      const words = tokenize(sentence.text).filter((token) => token.word)
      words.forEach((token, slot) => {
        if (!READING_REFERENCES[text.id]?.[index + 1]?.[slot]) return
        if (!['this', 'that'].includes(token.word.toLowerCase())) return
        const next = (words[slot + 1]?.word ?? '').toLowerCase()
        const ends = /[.,;:!?”)]/.test(token.post ?? '')
        if (!ends && !VERB_LIKE.has(next)) return
        // 熟語（after that・in this way など）の中の語は、押すと熟語の意味が出る
        if (sentence.phraseAt(slot)) return
        const role = readingRoleAt(text.id, index, slot)
        const gloss = role ? role.gloss : readingContextGloss(text.id, index, String(slot), sentence.meaningOf(token.key))
        if (['この', 'その', '〜ということ', '接'].includes(gloss)) wrong.push(`${text.id} ${index + 1}.${slot} ${token.word} ${next}：${gloss}`)
      })
    })
  }
  assert.deepEqual(wrong, [])
})
