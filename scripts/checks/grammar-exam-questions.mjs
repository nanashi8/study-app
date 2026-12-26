#!/usr/bin/env node
// 入試をもとにした文法・語法の問題（src/data/grammar-exam）の全件の検査と、1問ずつ読んだ記録
// （requests/2026-12-26-grammar-exam-questions.json）。
//   node scripts/checks/grammar-exam-questions.mjs          … 問題の形の誤りと、読み直しが要る問題を出す
//   node scripts/checks/grammar-exam-questions.mjs --stamp  … 読み直した問題の指紋を docs/audits/grammar-exam-basis.json に書く
// --stamp は、正解が1つに決まり、ほかの選択肢が成り立たないことを1問ずつ読んだあとに押す。
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { GRAMMAR_PRACTICE } from '../../src/data/grammar.js'
import { ALL_GRAMMAR_QUESTION_TYPES } from '../../src/data/grammar-format-expansion.js'
import { GRAMMAR_EXAM } from '../../src/data/grammar-exam/index.js'
import { GRAMMAR_REFERENCE_UNITS, grammarReferenceById } from '../../src/data/grammar-reference/index.js'
import { USAGE_KINDS } from '../../src/data/grammar-usage-kinds.js'
import { wordOrderFrame } from '../../src/data/word-order-alternatives.js'
import { isWritingTokenOrderCorrect, shuffledWritingTokens, writingWordTokens } from '../../src/lib/writing.js'

export const GRAMMAR_EXAM_BASIS_PATH = new URL('../../docs/audits/grammar-exam-basis.json', import.meta.url)
export const readGrammarExamBasis = () => JSON.parse(readFileSync(GRAMMAR_EXAM_BASIS_PATH, 'utf8'))

const japanese = (text) => /[ぁ-んァ-ヶ一-龠]/u.test(text ?? '')
const plain = (text) => text.toLowerCase().replace(/’/gu, "'")
const words = (text) => writingWordTokens(text).map((token) => token.word)
const sameWords = (a, b) => [...words(a)].sort().join(' ') === [...words(b)].sort().join(' ')
// 空所が1つの形。書き換えのうち「同じ内容の文を選ぶ」問題には空所がない。
const oneBlank = (item) => ['choice', 'usage', 'form', 'dialogue'].includes(item.questionType) || (item.questionType === 'rewrite' && !item.sameSentence)

/** 1問の指紋。問題文・選択肢・正解・説明・和訳のどれかを変えると変わる。 */
export const grammarExamFingerprint = (item) => createHash('sha256').update(JSON.stringify([
  item.questionType, item.q, item.source ?? '', item.baseWord ?? '', item.targetWord ?? '', item.choices, item.answer, item.correction ?? '',
  item.extraWords ?? [], item.orderSpan ?? '', item.orderAlternatives ?? [], item.sentence, item.focus, item.explain, item.choiceNotes ?? {},
])).digest('hex').slice(0, 12)

/** 問題の形の誤り。 */
export function grammarExamIssues() {
  const issues = []
  const others = GRAMMAR_PRACTICE.filter((item) => item.formatSource !== 'grammar-exam')
  const sentences = new Map(others.map((item) => [item.sentence.en, item.id]))
  // 参考書の例文と同じ文は、語法のポイントに載せた自分の完成文だけ。
  const usage = new Set(GRAMMAR_EXAM.filter((item) => item.questionType === 'usage').map((item) => item.sentence.en))
  const examples = new Set(JSON.stringify(GRAMMAR_REFERENCE_UNITS).match(/"en":"[^"]+"/gu).map((text) => text.slice(6, -1)))
  const focuses = new Map(others.filter((item) => item.focus).map((item) => [`${item.unitId} ${item.questionType} ${item.focus}`, item.id]))
  for (const item of GRAMMAR_EXAM) {
    const bad = (message) => issues.push(`${item.id}: ${message}`)
    const { questionType: type, answer, choices, explain } = item
    if (grammarReferenceById(item.unitId)?.topic !== item.topic) bad('単元が参考書とちがう')
    if (!ALL_GRAMMAR_QUESTION_TYPES.includes(type)) bad(`知らない形式 ${type}`)
    if (sentences.has(item.sentence.en)) bad(`完成文が ${sentences.get(item.sentence.en)} と同じ`)
    sentences.set(item.sentence.en, item.id)
    if (examples.has(item.sentence.en) && !usage.has(item.sentence.en)) bad('完成文が参考書の例文と同じ')
    const focusKey = `${item.unitId} ${type} ${item.focus}`
    if (focuses.has(focusKey)) bad(`狙いが ${focuses.get(focusKey)} と同じ`)
    focuses.set(focusKey, item.id)
    if (!japanese(item.focus) || !japanese(item.sentence.ja)) bad('狙いか和訳に日本語がない')
    if (explain.length < 30) bad('解説が30字未満')
    if (type === 'usage' && !USAGE_KINDS[item.usageKind]) bad('語法の型がない')
    if (['choice', 'usage', 'form', 'error', 'common-word'].includes(type) || (type === 'rewrite' && !item.sameSentence)) {
      const shown = [answer, item.correction].filter(Boolean).some((text) => plain(explain).includes(plain(text)))
      if (!shown) bad('解説に正解の語がない')
    }
    const blanks = item.q.split('___').length - 1
    if (blanks !== (oneBlank(item) ? 1 : type === 'common-word' ? 2 : 0)) bad(`空所が${blanks}か所`)
    if (type === 'word-order') {
      if (choices.length || answer !== item.sentence.en) bad('並べかえの答えが完成文とちがう')
      const frame = wordOrderFrame(item.id, answer)
      if (!frame) { bad('並べる部分が文にない'); continue }
      if (item.orderSpan && item.orderSpan !== frame.target) bad('並べる部分が表とちがう')
      if (JSON.stringify(item.orderAlternatives ?? []) !== JSON.stringify(frame.alternatives)) bad('別の正しい並びが表とちがう')
      for (const text of frame.alternatives) if (!sameWords(text, frame.target)) bad(`別の並びの語がちがう ${text}`)
      if (item.extraWords && item.extraWords.length !== 1) bad('使わない語が1つでない')
      const shown = [frame.target, ...(item.extraWords ?? [])].join(' ')
      if (isWritingTokenOrderCorrect(shuffledWritingTokens(shown, item.id), frame.target, frame.alternatives)) bad('最初から正しい並びで出る')
      continue
    }
    if (choices.length !== 4 || new Set(choices).size !== 4 || !choices.includes(answer)) bad('選択肢が4つでない')
    const notes = choices.map((choice) => item.choiceNotes[choice] ?? '')
    if (new Set(notes).size !== 4 || notes.some((note) => note.length < 12 || !/[ぁ-ん]/u.test(note))) bad('選択肢の説明が足りない・同じ')
    if (type === 'error') {
      const marked = item.parts.filter((part) => part.choice).map((part) => part.choice)
      if (JSON.stringify(marked) !== JSON.stringify(choices)) bad('下線部と選択肢の順がちがう')
      if (item.parts.map((part) => part.text).join('') === item.sentence.en) bad('誤りを直しても同じ文')
    }
  }
  return issues
}

const runDirectly = import.meta.url === pathToFileURL(process.argv[1] ?? '').href
if (runDirectly) {
  const basis = readGrammarExamBasis()
  const issues = grammarExamIssues()
  for (const issue of issues) console.error(`❌ ${issue}`)
  if (process.argv.includes('--stamp') && !issues.length) {
    basis.problems = Object.fromEntries(GRAMMAR_EXAM.map((item) => [item.id, { exam: item.examRef, format: item.questionType, read: grammarExamFingerprint(item) }]))
    writeFileSync(GRAMMAR_EXAM_BASIS_PATH, `${JSON.stringify(basis, null, 1)}\n`)
  }
  const stale = GRAMMAR_EXAM.filter((item) => basis.problems[item.id]?.read !== grammarExamFingerprint(item))
  for (const item of stale) console.error(`読み直しが要る: ${item.id}`)
  console.log(`入試をもとにした文法の問題 ${GRAMMAR_EXAM.length}問・形の誤り ${issues.length}件・読み直しが要る ${stale.length}問`)
  if (issues.length || stale.length) process.exitCode = 1
}
