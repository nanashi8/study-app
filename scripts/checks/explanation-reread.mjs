#!/usr/bin/env node
// 全教材の解説と説明を、もう一度1件ずつ読んだ記録（docs/audits/explanation-reread.json）の道具。
// 依頼台帳 requests/2026-12-27-explanation-reread.json。テストは tests/explanation-reread.test.mjs。
//
//   node scripts/checks/explanation-reread.mjs                      … 組ごとの読んだ数
//   node scripts/checks/explanation-reread.mjs --show 組 0 100      … 組の 0〜99件目を、問い・答えとならべて書き出す
//   node scripts/checks/explanation-reread.mjs --stamp 組 0 100     … 読んだ範囲の指紋を押す
//   node scripts/checks/explanation-reread.mjs --stamp-ids 組 id …  … 直して読み直した件の指紋を押す
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { READ_GROUPS } from './content-full-read.mjs'
import { ALL_SUBJECT_QUESTIONS, ALL_SUBJECT_TERMS, ALL_SUBJECT_UNITS } from '../../src/data/subjects/index.js'
import { ORIGIN_BUNDLES } from '../../src/data/etymology-origins.js'
import { GRAMMAR_PRACTICE } from '../../src/data/grammar.js'
import { GRAMMAR_WHYS } from '../../src/data/grammar-whys/index.js'
import { GRAMMAR_STRANDS } from '../../src/data/grammar-strands.js'
import { grammarChoiceNoteFor } from '../../src/lib/grammarChoiceNotes.js'
import { LISTENING_ITEMS } from '../../src/data/listening.js'
import { listeningChoiceNoteFor } from '../../src/data/listening-choice-notes.js'
import { KOTEN_GRAMMAR_QUESTIONS } from '../../src/data/koten-grammar-questions.js'
import { KOTEN_CULTURE_QUESTIONS } from '../../src/data/koten-culture.js'
import { kotenGrammarChoiceNoteFor } from '../../src/lib/kotenGrammarChoiceNotes.js'
import { kotenCultureChoiceNoteFor } from '../../src/lib/kotenCultureChoiceNotes.js'
import { kotenInterpretationChoiceNoteFor } from '../../src/data/koten-interpretation-choice-notes.js'
import { KOTEN_INTERPRETATIONS } from '../../src/data/koten-interpretations.js'
import { MATH_PROBLEMS } from '../../src/data/math.js'
import { MATH_CALC_PROBLEMS } from '../../src/data/math-calc.js'
import { MATH_EXAM_PROBLEMS } from '../../src/data/math-exam.js'
import { MATH_EXAM_WORK_ROWS } from '../../src/data/math-exam-work.js'
import { MATH_GUIDED_WORK_ROWS } from '../../src/data/math-guided-work.js'
import { MATH_HISTORY_CHAPTERS } from '../../src/data/math-history.js'
import { MATH_INTROS } from '../../src/data/math-intros.js'
import { MATH_UNIT_ARTICLES } from '../../src/data/math-unit-articles.js'
import { MATH_UNIT_GUIDE } from '../../src/data/math-unit-guide.js'
import { MATH_UNIT_TOOLS } from '../../src/data/math-unit-tools.js'
import { KOKUGO_VOCAB, KOKUGO_VOCAB_BY_ID, KOKUGO_VOCAB_QUESTIONS } from '../../src/data/kokugo-vocab/index.js'
import { ALL_USAGE_GUIDES } from '../../src/data/usage-guides.js'
import { WORD_USAGE_NOTES } from '../../src/data/word-usage-notes.js'
import { WORD_USAGE_JUNIOR } from '../../src/data/word-usage-junior.js'
import { WORD_USAGE_HIGH } from '../../src/data/word-usage-high.js'
import { WORD_USAGE_TOP } from '../../src/data/word-usage-top.js'
import { MARK_GUIDE_KINDS } from '../../src/data/mark-guide.js'
import { CONVERSATION_EPISODES, CONVERSATION_EXPRESSIONS, CONVERSATION_TOPICS } from '../../src/data/conversation/index.js'
import { READING_PHRASE_EXPLANATIONS } from '../../src/data/reading-phrase-explanations.js'
import { RULE_INSTRUCTOR_NOTES, SENTENCE_ROLES } from '../../src/data/reading-instructor-guide.js'
import { shownGlossTargets } from '../reading-gloss-translation-read.mjs'

export const REREAD_LEDGER_PATH = new URL('../../docs/audits/explanation-reread.json', import.meta.url)

const text = (value) => (typeof value === 'string' ? value : JSON.stringify(value))
const list = (items) => () => items.map((item, index) => [item.id ?? String(index), text(item)])
const entries = (table) => () => Object.entries(table).map(([key, value]) => [key, text(value)])
const choiceLines = (choices, answer, noteFor) => choices.map((choice) => `${choice === answer ? '◎' : '・'}${choice}＝${noteFor(choice) ?? ''}`)
// 図の座標は読む文ではないので外す（題・ラベル・読み方だけを残す）
const GEOMETRY_KEYS = new Set(['points', 'ticks', 'segments', 'pts', 'at', 'size', 'view', 'curve', 'dots', 'fill', 'color', 'lon', 'lat'])
const captions = (figure) => (figure ? JSON.stringify(figure, (key, value) => (typeof value === 'number' || GEOMETRY_KEYS.has(key) ? undefined : value)) : '')

function subjectQuestionText(question) {
  const lines = [question.text]
  if (question.figure) lines.push(`図：${captions(question.figure)}`)
  if (question.kind === 'choice') lines.push(...choiceLines(question.choices, question.answer, (choice) => question.notes[choice]))
  if (question.kind === 'number') lines.push(`◎${question.answer}${question.unit ?? ''}／手順：${(question.steps ?? []).join('／')}`)
  if (question.kind === 'order') lines.push(`順：${question.items.map((item) => `${item}（${question.notes?.[item] ?? ''}）`).join('→')}`)
  if (question.kind === 'written') lines.push(`模範：${question.model}／観点：${(question.rubric ?? []).map((row) => row.join('：')).join('／')}`)
  lines.push(`解：${question.explanation ?? ''}`)
  if (question.read?.length) lines.push(`図の読み方：${question.read.map(text).join('／')}`)
  return lines.join('\n ')
}

const books = [...new Set(ALL_SUBJECT_UNITS.map((unit) => unit.book))]
const subjectGroups = Object.fromEntries(books.flatMap((book) => [
  [`q-${book}`, { items: () => ALL_SUBJECT_QUESTIONS.filter((item) => item.book === book).map((item) => [item.id, subjectQuestionText(item)]) }],
  [`t-${book}`, { items: () => ALL_SUBJECT_TERMS.filter((item) => item.book === book).map((item) => [item.id, `${item.term}＝${item.meaning}／${item.note ?? ''}`]) }],
  [`u-${book}`, { items: () => ALL_SUBJECT_UNITS.filter((item) => item.book === book).flatMap((unit) => [
    [unit.id, [unit.title, unit.goal, unit.exam].filter(Boolean).join('｜')],
    ...unit.points.map((point, index) => [`${unit.id}#${index + 1}`, [point.heading, point.body, ...(point.add ?? []), point.figure ? `図：${captions(point.figure)}` : ''].filter(Boolean).join('\n ')]),
  ]) }],
]))

const withNotes = (questions, noteFor) => () => questions.map((question) => [question.id, `${text({ ...question, notes: undefined })}\n ${(question.choices ?? []).map((choice) => `${typeof choice === 'string' ? choice : choice.text}＝${noteFor(question, choice) ?? ''}`).join('\n ')}`])

// 長文②の下線の下に出る意味を、1文ずつ、英文と和訳にならべる（requests/2026-12-28-reread-leftovers.json）
function readingGlossItems() {
  const sentences = new Map()
  for (const target of shownGlossTargets()) {
    const id = `${target.id}:${target.n}`
    if (!sentences.has(id)) sentences.set(id, [`${target.en}\n ${target.sentenceJa}`])
    sentences.get(id).push(`${target.slot} ${target.word}＝${target.gloss}`)
  }
  return [...sentences].map(([id, lines]) => [id, lines.join('\n ')])
}

// 国語の語彙の説明から、見出し・読み・意味・選択肢・引用を記号に置きかえた「文の型」（同じ依頼）
export function kokugoNoteTemplates() {
  const templates = new Map()
  for (const question of KOKUGO_VOCAB_QUESTIONS) {
    const item = KOKUGO_VOCAB_BY_ID[question.itemId]
    for (const [choice, note] of Object.entries(question.notes)) {
      const parts = [[item.title, 'T'], [item.yomi, 'Y'], [item.meaning, 'M'], [choice, 'C']].filter(([part]) => part).sort(([a], [b]) => b.length - a.length)
      const filled = parts.reduce((body, [part, mark]) => body.split(part).join(mark), note)
        .replace(/「[^」]*」/g, (quote) => (/^「[TYMC]+」$/.test(quote) ? quote : '「…」'))
        .replace(/（[^）]*）/g, (quote) => (/^（[TYMC]+）$/.test(quote) ? quote : '（…）'))
      const key = `${question.domain}|${choice === question.answer ? '正' : '誤'}|${filled}`
      if (!templates.has(key)) templates.set(key, `${item.title}：${choice}＝${note}`)
    }
  }
  return templates
}

export const REREAD_GROUPS = {
  'reading-glosses': { items: readingGlossItems },
  'kokugo-note-templates': { items: () => [...kokugoNoteTemplates()].map(([key]) => [createHash('sha256').update(key).digest('hex').slice(0, 10), key]) },
  ...READ_GROUPS,
  ...subjectGroups,
  grammar: { items: withNotes(GRAMMAR_PRACTICE, grammarChoiceNoteFor) },
  'grammar-whys': { items: list(GRAMMAR_WHYS) },
  'grammar-strands': { items: list(GRAMMAR_STRANDS) },
  listening: { items: withNotes(LISTENING_ITEMS, (question, choice) => listeningChoiceNoteFor(question, choice.id)) },
  'koten-grammar-questions': { items: withNotes(KOTEN_GRAMMAR_QUESTIONS, kotenGrammarChoiceNoteFor) },
  'koten-culture-questions': { items: withNotes(KOTEN_CULTURE_QUESTIONS, kotenCultureChoiceNoteFor) },
  'koten-interpretation-notes': { items: withNotes(KOTEN_INTERPRETATIONS, kotenInterpretationChoiceNoteFor) },
  'math-problems': { items: () => Object.values(MATH_PROBLEMS).flat().map((item) => [item.id, `${text(item)}\n ${text(MATH_GUIDED_WORK_ROWS[item.id] ?? '')}`]) },
  'math-exam': { items: () => MATH_EXAM_PROBLEMS.map((item) => [item.id, `${text(item)}\n ${text(MATH_EXAM_WORK_ROWS[item.id] ?? '')}`]) },
  'math-calc': { items: list(MATH_CALC_PROBLEMS) },
  'math-history': { items: list(MATH_HISTORY_CHAPTERS) },
  'math-intros': { items: entries(MATH_INTROS) },
  'math-articles': { items: entries(MATH_UNIT_ARTICLES) },
  'math-guide': { items: entries(MATH_UNIT_GUIDE) },
  'math-tools': { items: list(MATH_UNIT_TOOLS) },
  'kokugo-vocab': { items: () => KOKUGO_VOCAB.map((item, index) => [item.id, `${text(item)}\n ${text(KOKUGO_VOCAB_QUESTIONS[index].notes)}`]) },
  'usage-guides': { items: list(ALL_USAGE_GUIDES) },
  'word-usage-notes': { items: entries(WORD_USAGE_NOTES) },
  'word-usage': { items: entries(WORD_USAGE_JUNIOR) },
  'word-usage-high': { items: entries(WORD_USAGE_HIGH) },
  'word-usage-top': { items: entries(WORD_USAGE_TOP) },
  'origin-bundles': { items: entries(ORIGIN_BUNDLES) },
  'mark-guide': { items: list(MARK_GUIDE_KINDS) },
  'conversation-episodes': { items: list(CONVERSATION_EPISODES) },
  'conversation-expressions': { items: list(CONVERSATION_EXPRESSIONS) },
  'conversation-topics': { items: list(CONVERSATION_TOPICS) },
  'reading-phrase-explanations': { items: list(READING_PHRASE_EXPLANATIONS) },
  'reading-rule-notes': { items: entries(RULE_INSTRUCTOR_NOTES) },
  'reading-sentence-roles': { items: entries(SENTENCE_ROLES) },
}

const fingerprint = (value) => createHash('sha256').update(value).digest('hex').slice(0, 12)
export const readRereadLedger = () => (existsSync(REREAD_LEDGER_PATH) ? JSON.parse(readFileSync(REREAD_LEDGER_PATH, 'utf8')) : { groups: {} })

export function rereadReport(ledger = readRereadLedger()) {
  return Object.entries(REREAD_GROUPS).map(([name, group]) => {
    const read = ledger.groups[name] ?? {}
    const items = group.items()
    return {
      name,
      total: items.length,
      chars: items.reduce((sum, [, value]) => sum + value.length, 0),
      unread: items.filter(([id]) => !read[id]).map(([id]) => id),
      changed: items.filter(([id, value]) => read[id] && read[id] !== fingerprint(value)).map(([id]) => id),
    }
  })
}

function main() {
  const [command, name, ...rest] = process.argv.slice(2)
  if (!command) {
    const rows = rereadReport()
    for (const row of rows) console.log(`${row.name}: ${row.total}件（${row.chars}字）中 ${row.total - row.unread.length - row.changed.length}件・読み直しが要る ${row.changed.length}件・まだ ${row.unread.length}件`)
    const sum = (key) => rows.reduce((total, row) => total + (Array.isArray(row[key]) ? row[key].length : row[key]), 0)
    console.log(`合計: ${sum('total')}件・${sum('chars')}字。まだ ${sum('unread')}件・読み直しが要る ${sum('changed')}件`)
    if (sum('unread') + sum('changed')) process.exitCode = 1
    return
  }
  const items = REREAD_GROUPS[name].items()
  const picked = command === '--stamp-ids' ? items.filter(([id]) => rest.includes(id)) : items.slice(Number(rest[0]), Number(rest[1]))
  if (command === '--show') {
    for (const [id, value] of picked) console.log(`${id}｜${value}`)
    return
  }
  const ledger = readRereadLedger()
  const read = { ...ledger.groups[name], ...Object.fromEntries(picked.map(([id, value]) => [id, fingerprint(value)])) }
  ledger.groups[name] = Object.fromEntries(items.filter(([id]) => read[id]).map(([id]) => [id, read[id]]))
  writeFileSync(REREAD_LEDGER_PATH, `${JSON.stringify(ledger, null, 1)}\n`)
  console.log(`押した: ${name} ${picked.length}件（計 ${Object.keys(ledger.groups[name]).length} / ${items.length}件）`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main()
