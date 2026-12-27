import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

import { PASSAGES } from '../src/data/passages.js'
import { getReadingQuestions } from '../src/data/reading-questions.js'
import { READING_RULES } from '../src/data/reading-rules.js'
import { READING_FIGURE_MARKS, READING_RULE_EXAMPLE_MARKS, READING_RULE_FIGURES } from '../src/data/reading-rule-figures.js'
import { GENDAI_PASSAGES, GENDAI_RULES_BY_ID } from '../src/data/gendai/index.js'
import { GENDAI_DISCOURSE_LEDGER } from '../src/data/gendai/discourse-marks-ledger.js'
import { GENDAI_QUESTION_MARKS } from '../src/data/gendai/question-marks.js'
import { GENDAI_RULE_EXAMPLE_MARKS } from '../src/data/gendai/rule-figures.js'
import { analyzeReadingSentence } from '../src/lib/reading-grammar.js'
import { discourseMarks } from '../src/lib/discourse-markers.js'
import { markTextParts } from '../src/lib/markTextParts.js'

// 読解方法に図形を織り交ぜる（requests/2026-12-20-reading-method-with-marks.json）。
//   ・英語の長文読解ルール30件に「図で確認」。特定の長文に当てはめた「本文で使うと」と、現代文の「このルールを使う問題」はなくした
//   ・問題の解説に書いた図形は、本文に実際に出る図形だけ
//   ・言い換えを追う図解の語句は、その文・設問・正解に実際にある語句だけ

const norm = (text) => `${text}`.replace(/[\s,.;:!?、。]/g, '').toLowerCase()
const GLYPH = { contrast: '▷◁', forward: '▷', reason: '◁', summary: '⬜︎', add: '◯', question: '◇', ref: '〓', wavy: '〰' }
const marksIn = (text) => markTextParts(text).filter((part) => part.kind && part.word != null)

// 英語の本文に出る図形（④文型の判定と同じ）：「記号{語}」の集まりと、例の括弧があるか。
function englishMarks(passage) {
  const found = new Set()
  let example = false
  for (const sentence of passage.sentences) {
    const markup = analyzeReadingSentence(sentence)?.structure?.markup
    if (!markup) continue
    const { words } = discourseMarks(markup)
    words.forEach((word) => {
      if (word.ref) found.add(norm(`〓{${word.text}}`))
      if (word.kind && word.groupLast) found.add(norm(`${GLYPH[word.kind]}{${words.filter((item) => item.group === word.group).map((item) => item.text).join(' ')}}`))
      if (word.questionEnd) found.add(norm('◇{?}'))
      if (word.sentenceOpen || word.parenOpen) example = true
    })
  }
  return { found, example }
}
// 現代文の本文に出る図形（人が読んだ記号の台帳）。
function gendaiMarks(passage) {
  const found = new Set()
  let example = false
  for (const row of GENDAI_DISCOURSE_LEDGER[passage.id] ?? []) {
    const [, word, mark] = row.split(':')
    if (mark === '外') continue
    if (mark === '（）') { example = true; continue }
    found.add(norm(`${mark === '波' ? '〰' : mark}{${word.replace(/\(#\d+\)/, '')}}`))
  }
  if (GENDAI_QUESTION_MARKS[passage.id]?.length) found.add(norm('◇{か}'))
  return { found, example }
}

function checkQuestion({ where, text, paraphrase, sentences, question, answer, marks }, problems) {
  for (const part of marksIn(text)) {
    if (part.kind === 'example') { if (!marks.example) problems.push(`${where}: 本文に例の括弧がない`); continue }
    if (!marks.found.has(norm(`${GLYPH[part.kind]}{${part.word}}`))) problems.push(`${where}: 本文にない図形 ${GLYPH[part.kind]}{${part.word}}`)
  }
  for (const match of text.matchAll(/第(\d+)(?:〜(\d+))?文/g)) {
    if (+match[1] > sentences.length || (match[2] && +match[2] > sentences.length)) problems.push(`${where}: ${match[0]} は本文にない`)
  }
  for (const chain of paraphrase ?? []) {
    if (chain.length < 2) problems.push(`${where}: 言い換えが1つだけ`)
    for (const [at, phrase] of chain) {
      const source = at === '選' ? answer : at === '設' ? question : sentences[at - 1]
      if (!source || !norm(source).includes(norm(phrase))) problems.push(`${where}: ${at === '選' ? '正解' : at === '設' ? '設問' : `第${at}文`}にない語句「${phrase}」`)
    }
  }
}

test('英語の長文の内容の設問227問：解説の図形は本文の④文型に出る図形で、言い換えの語句は本文・設問・正解にある', () => {
  const problems = []
  let count = 0
  let trails = 0
  for (const passage of PASSAGES) {
    const questions = getReadingQuestions(passage.id)
    if (!questions.length) continue
    const marks = englishMarks(passage)
    questions.forEach((item, index) => {
      count += 1
      if (item.paraphrase) trails += 1
      checkQuestion({ where: `${passage.id} 問${index + 1}`, text: item.explain, paraphrase: item.paraphrase, sentences: passage.sentences.map((sentence) => sentence.en), question: item.q, answer: item.answer, marks }, problems)
    })
  }
  assert.deepEqual(problems, [])
  // 2026-12-27、大学入試の段に設問60問を足した（requests/2026-12-27-university-exam-expand.json）。
  assert.equal(count, 227 + 27)
  assert.equal(trails, 227 + 27, '英語の内容の設問は全部、言い換えを追う図解を持つ')
})

test('現代文の131問：解説の図形は記号の台帳にある図形で、言い換えの語句は本文・設問・正解にある', () => {
  const problems = []
  let count = 0
  let trails = 0
  for (const passage of GENDAI_PASSAGES) {
    const marks = gendaiMarks(passage)
    passage.lessons.forEach((lesson, index) => {
      count += 1
      if (lesson.paraphrase) trails += 1
      const answer = lesson.type === 'extract' ? lesson.answerText : lesson.choices[lesson.answer][0]
      checkQuestion({ where: `${passage.id} 問${index + 1}`, text: lesson.how, paraphrase: lesson.paraphrase, sentences: passage.sentences.map((sentence) => sentence.text), question: lesson.question, answer, marks }, problems)
    })
  }
  assert.deepEqual(problems, [])
  assert.equal(count, 131)
  // 言い換えの図解を付けない18問は、抜き出し・空欄・図表の数値・段落の番号・接続語の働きを答える問題（言い換えが決め手にならない）
  assert.equal(trails, 113)
})

test('英語の長文読解ルール30件すべてに「図で確認」があり、例文の図形はもとの例文と同じ字', () => {
  assert.equal(READING_RULES.length, 30)
  for (const rule of READING_RULES) {
    const figure = READING_RULE_FIGURES[rule.id]
    assert.ok(figure, `${rule.id} に図がない`)
    assert.ok(figure.how.length > 30 && figure.flow.length === 3, rule.id)
    for (const id of figure.marks) assert.ok(READING_FIGURE_MARKS[id], `${rule.id} の ${id}`)
    const marked = figure.example || READING_RULE_EXAMPLE_MARKS[rule.id]
    if (marked) {
      const plain = markTextParts(marked).map((part) => part.text ?? part.word ?? '').join('')
      assert.equal(plain.replace(/[\s（）]/g, ''), rule.example.en.replace(/[\s（）]/g, ''), `${rule.id} の例文`)
    }
  }
  assert.deepEqual(Object.keys(READING_RULE_FIGURES).sort(), READING_RULES.map((rule) => rule.id).sort())
})

test('現代文のルールの例文に重ねた図形は、もとの例文と同じ字', () => {
  for (const [id, marked] of Object.entries(GENDAI_RULE_EXAMPLE_MARKS)) {
    const plain = markTextParts(marked).map((part) => part.text ?? part.word ?? '').join('')
    assert.equal(plain.replace(/[（）]/g, ''), GENDAI_RULES_BY_ID[id].example.text.replace(/[（）]/g, ''), id)
  }
})

test('ルールの画面から特定の設問へ行く欄をなくした（英語の「本文で使うと」・現代文の「このルールを使う問題」）', () => {
  assert.equal(existsSync(new URL('../src/data/reading-rule-applications.js', import.meta.url)), false)
  const card = readFileSync(new URL('../src/components/ReadingRuleCard.jsx', import.meta.url), 'utf8')
  assert.doesNotMatch(card, /本文で使うと|ReadingRuleApplication/)
  const rules = readFileSync(new URL('../src/screens/GendaiRules.jsx', import.meta.url), 'utf8')
  assert.doesNotMatch(rules, /このルールを使う問題|data-gendai-rule-practice|navigate\(/)
})

test('記号{語} の書き方は、語に重ねる図形に分かれる', () => {
  assert.deepEqual(markTextParts('前▷◁{However}後 ▷ と 〓{it}・〰{のである}・（{たとえば、A}）'), [
    { text: '前' }, { kind: 'contrast', word: 'However' }, { text: '後 ' }, { kind: 'forward' }, { text: ' と ' },
    { kind: 'ref', word: 'it' }, { text: '・' }, { kind: 'wavy', word: 'のである' }, { text: '・' }, { kind: 'example', word: 'たとえば、A' },
  ])
})
