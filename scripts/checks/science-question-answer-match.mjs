#!/usr/bin/env node
// 理科の問題すべて（選ぶ・数・並べる・書く）と語句すべてで、問い・図・図の読み方・選択肢・正解・説明・解説・模範解答・採点の観点・
// 語句の意味がたがいに食いちがわないかを、1問ずつ読んで確かめた記録（docs/audits/science-question-answer-match.json）の道具。
// 依頼台帳 requests/2026-12-03-science-question-answer-match.json。テストは tests/science-question-answer-match.test.mjs。
//
//   questions … 読んだときの問題の全欄の指紋。1字でも変えたら読み直して --stamp <単元ID か 問題ID> で押し直す。
//   terms     … 読んだときの語句（語・意味・補足・別の答え）の指紋。
//   fixes     … 読んで見つけて直した食いちがい（ID・欄・どこがおかしかったか・直したあとの欄にある文）。
//
//   node scripts/checks/science-question-answer-match.mjs                 … 記録と中身の食いちがいを並べる
//   node scripts/checks/science-question-answer-match.mjs --stamp sc2-11  … 読み直した単元（または問題・語句）の指紋を押し直す
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { ALL_SUBJECT_QUESTIONS, ALL_SUBJECT_TERMS } from '../../src/data/subjects/index.js'
import { stop } from '../stop.mjs'

const ROOT = new URL('../../', import.meta.url)
export const SCIENCE_MATCH_LEDGER_PATH = new URL('docs/audits/science-question-answer-match.json', ROOT)

export const QUESTION_FIELDS = Object.freeze(['kind', 'text', 'figure', 'read', 'explanation', 'choices', 'answer', 'notes', 'unit', 'steps', 'items', 'model', 'rubric'])
export const TERM_FIELDS = Object.freeze(['term', 'meaning', 'note', 'accept'])

export const scienceQuestions = () => ALL_SUBJECT_QUESTIONS.filter((question) => question.subject === 'science')
export const scienceTerms = () => ALL_SUBJECT_TERMS.filter((term) => term.subject === 'science')

const fingerprint = (item, fields) => createHash('sha256').update(JSON.stringify(fields.map((field) => item[field] ?? null))).digest('hex')
export const questionFingerprint = (question) => fingerprint(question, QUESTION_FIELDS)
export const termFingerprint = (term) => fingerprint(term, TERM_FIELDS)

export const readScienceMatchLedger = () => (existsSync(SCIENCE_MATCH_LEDGER_PATH)
  ? JSON.parse(readFileSync(SCIENCE_MATCH_LEDGER_PATH, 'utf8'))
  : { questions: {}, terms: {}, fixes: [] })

/** 記録と今の理科の問題・語句の食いちがい。空なら、全件が読んで確かめたときのまま。 */
export function scienceMatchLedgerProblems(ledger = readScienceMatchLedger()) {
  const problems = []
  for (const [kind, items, print] of [['questions', scienceQuestions(), questionFingerprint], ['terms', scienceTerms(), termFingerprint]]) {
    const ids = new Set()
    for (const item of items) {
      ids.add(item.id)
      const recorded = ledger[kind]?.[item.id]
      if (!recorded) problems.push(`${item.id}: 問いと答えの組み合わせを読んだ記録がない`)
      else if (recorded !== print(item)) problems.push(`${item.id}: 読んだあとに中身が変わった（読み直して --stamp ${item.unitId}）`)
    }
    for (const id of Object.keys(ledger[kind] ?? {})) if (!ids.has(id)) problems.push(`${id}: 記録にあるが、理科の${kind === 'terms' ? '語句' : '問題'}にない`)
  }
  return problems
}

/** 直した食いちがいが、直したままになっているか。 */
export function scienceFixProblems(ledger = readScienceMatchLedger()) {
  const problems = []
  const byId = new Map([...scienceQuestions(), ...scienceTerms()].map((item) => [item.id, item]))
  for (const fix of ledger.fixes ?? []) {
    const item = byId.get(fix.id)
    if (!item) { problems.push(`${fix.id}: 問題・語句がない`); continue }
    if (!fix.problem) problems.push(`${fix.id}: どこがおかしかったかの記録がない`)
    if (fix.field === 'figure') {
      if (fix.now === null ? item.figure : JSON.stringify(item.figure ?? null).indexOf(fix.now) < 0) problems.push(`${fix.id}: 図が直したときのままでない`)
      continue
    }
    if (!JSON.stringify(item[fix.field] ?? null).includes(fix.now)) problems.push(`${fix.id}: ${fix.field} に直したときの文「${fix.now}」がない`)
  }
  return problems
}

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
  const at = process.argv.indexOf('--stamp')
  if (at >= 0) {
    const targets = process.argv.slice(at + 1)
    if (!targets.length) {
      console.log('--stamp のあとに、読んだ単元IDか問題ID・語句IDを書く')
      stop(1)
    }
    const ledger = readScienceMatchLedger()
    let stamped = 0
    for (const [kind, items, print] of [['questions', scienceQuestions(), questionFingerprint], ['terms', scienceTerms(), termFingerprint]]) {
      ledger[kind] ??= {}
      for (const item of items) {
        if (!targets.includes(item.unitId) && !targets.includes(item.id)) continue
        ledger[kind][item.id] = print(item)
        stamped += 1
      }
      ledger[kind] = Object.fromEntries(Object.entries(ledger[kind]).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })))
    }
    writeFileSync(SCIENCE_MATCH_LEDGER_PATH, `${JSON.stringify(ledger, null, 2)}\n`)
    console.log(`押した: ${stamped}件`)
  } else {
    const problems = [...scienceMatchLedgerProblems(), ...scienceFixProblems()]
    for (const problem of problems.slice(0, 30)) console.log(`  - ${problem}`)
    console.log(problems.length ? `❌ ${problems.length}件` : `✅ 理科の問題 ${scienceQuestions().length}問・語句 ${scienceTerms().length}語の問いと答えの組み合わせが、読んで確かめた記録と一致`)
    process.exitCode = problems.length ? 1 : 0
  }
}
