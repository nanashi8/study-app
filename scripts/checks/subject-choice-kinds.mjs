#!/usr/bin/env node
// 社会・理科の選ぶ問題で、選択肢の種類がそろっているか（山を問うのに山でないもの、取り組みを問うのに現象などがまじっていないか）を
// 機械で分け、まじる問題と機械で種類を決められない問題を1問ずつ読んだ記録（docs/audits/subject-choice-kinds.json）の道具。
// 依頼台帳 requests/2026-12-09-subject-choice-kind-audit.json。テストは tests/subject-choice-kind-audit.test.mjs、手順はスキル subject-quiz-quality。
//
//   選択肢の種類の決め方：語句の表（termKinds.js の細かい種類）にある名前ならその種類、なければ語の形（〜山・〜川・〜県・年・数など）、
//   13字以上か読点のある選択肢は「文」、ア〜エなどの記号は「記号」、どれでもなければ「?」（機械では決められない）。
//   読む問題：①種類がまじる（kind-mix）②文と短い語がまじる（mixed-sentence）③機械で種類を2つ以上決められない（unknown）。
//   読んで合わないものは choiceKindFixes.js で同じ種類の誤りの選択肢に入れかえ、合うものはそのまま、--stamp で指紋を押す。
//
//   node scripts/checks/subject-choice-kinds.mjs                 … 読む問題のうち、記録がない・読んだあとに変わったものを並べる
//   node scripts/checks/subject-choice-kinds.mjs --list          … 読む問題を、選択肢の種類つきで1行ずつ並べる（読むための一覧）
//   node scripts/checks/subject-choice-kinds.mjs --stamp geo-01  … 読んだ単元（または問題ID）の指紋を押す
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { ALL_SUBJECT_QUESTIONS, ALL_SUBJECT_TERMS, termKind } from '../../src/data/subjects/index.js'
import { CHOICE_KIND_FIXES, CHOICE_KIND_FIXES_IN_REWRITES } from '../../src/data/subjects/choiceKindFixes.js'
import { TERM_KIND_FALLBACK } from '../../src/data/subjects/termKinds.js'
import { stop } from '../stop.mjs'

const ROOT = new URL('../../', import.meta.url)
// 種類を直した問題（choiceKindFixes.js と、選択肢の質の書き直しの中で直した5問）。
const isKindFixed = (id) => Boolean(CHOICE_KIND_FIXES[id]) || CHOICE_KIND_FIXES_IN_REWRITES.includes(id)
export const CHOICE_KINDS_LEDGER_PATH = new URL('docs/audits/subject-choice-kinds.json', ROOT)

export const choiceQuestions = () => ALL_SUBJECT_QUESTIONS.filter((question) => question.kind === 'choice')

/** 選ぶ問題の指紋。問い・選択肢・正解が1字でも変わると変わる。 */
export const choiceKindFingerprint = (question) => createHash('sha256').update(JSON.stringify([question.text, question.choices, question.answer])).digest('hex')

const KINDS_BY_NAME = (() => {
  const map = new Map()
  for (const term of ALL_SUBJECT_TERMS) {
    const key = `${term.subject}:${term.term}`
    if (!map.has(key)) map.set(key, new Set())
    map.get(key).add(termKind(term))
  }
  return map
})()

const stripNote = (choice) => choice.replace(/（[^）]*）/g, '').replace(/\([^)]*\)/g, '').trim()
// 語句の表にない選択肢の、語の形による種類（〜山・〜川など）。名前の前に ~ をつける。
const SHAPES = [
  ['year', /^(紀元前)?\d+(年|年代|年ごろ)(\d+月)?$/], ['century', /^(紀元前)?\d+世紀(前半|後半|中ごろ|末)?$/],
  ['number', /^[-−+]?[\d.,]+\s*[%％a-zA-Zａ-ｚ°℃個人倍分秒時間日年万億円km㎞m㎡g回度本台頭枚つ倍]*$/],
  ['mountain', /(山|岳)$/], ['range', /(山脈|山地)$/], ['river', /川$/], ['lake', /湖$/], ['sea', /(洋|海|湾|海峡)$/],
  ['island', /(島|諸島)$/], ['peninsula', /半島$/], ['plain', /(平野|盆地|台地|高原|砂漠)$/], ['admin-division', /(県|府|道)$/],
  ['city', /市$/], ['country-ish', /(国|王国|帝国|共和国|連邦)$/], ['era', /時代$/], ['person-title', /(天皇|将軍|上皇)$/],
]

/** 選択肢の種類。語句の表の種類（複数あれば | でつなぐ）、~語の形、sentence、symbol、? のどれか。 */
export function choiceKindOf(subject, choice) {
  const name = stripNote(choice)
  const kinds = KINDS_BY_NAME.get(`${subject}:${name}`)
  if (kinds) return [...kinds].join('|')
  if (name.length >= 13 || /[、。]/.test(name)) return 'sentence'
  for (const [kind, shape] of SHAPES) if (shape.test(name)) return `~${kind}`
  if (/^[ア-ンA-Zａ-ｚ]$|^[ア-エ]$/.test(name)) return 'symbol'
  return '?'
}

const expandKind = (kind) => {
  const set = new Set(kind.split('|').map((item) => item.replace(/^~/, '')))
  for (const item of [...set]) {
    if (TERM_KIND_FALLBACK[item]) set.add(TERM_KIND_FALLBACK[item])
    for (const [from, to] of Object.entries(TERM_KIND_FALLBACK)) if (to === item) set.add(from)
  }
  if (set.has('country-ish')) for (const item of ['country', 'dynasty', 'bloc', 'country-type']) set.add(item)
  if (set.has('person-title')) set.add('person')
  return set
}
const kindsMatch = (a, b) => {
  const left = expandKind(a)
  for (const item of expandKind(b)) if (left.has(item)) return true
  return false
}
const known = (kind) => kind !== '?' && kind !== 'sentence' && kind !== 'symbol'

/** 問題を読む理由（読まなくてよければ null）と、選択肢ごとの種類。 */
export function choiceKindReport(question) {
  const kinds = question.choices.map((choice) => choiceKindOf(question.subject, choice))
  const knownKinds = kinds.filter(known)
  const sentences = kinds.filter((kind) => kind === 'sentence').length
  let reason = null
  if (sentences && sentences < kinds.length) {
    const shortOnes = question.choices.filter((choice, index) => kinds[index] !== 'sentence')
    if (shortOnes.some((choice) => stripNote(choice).length <= 8)) reason = 'mixed-sentence'
  }
  if (!reason && knownKinds.length >= 2) {
    const answerKind = kinds[question.choices.indexOf(question.answer)]
    const base = known(answerKind) ? answerKind : knownKinds[0]
    if (knownKinds.some((kind) => !kindsMatch(base, kind))) reason = 'kind-mix'
  }
  if (!reason && knownKinds.length < 2 && !kinds.every((kind) => kind === 'sentence' || kind === 'symbol')) reason = 'unknown'
  return { kinds, reason }
}

export const readChoiceKindsLedger = () => (existsSync(CHOICE_KINDS_LEDGER_PATH)
  ? JSON.parse(readFileSync(CHOICE_KINDS_LEDGER_PATH, 'utf8'))
  : { questions: {} })

/** 読む問題のうち、読んだ記録がないもの・読んだあとに変わったもの。空なら、読む問題をすべて読んだときのまま。 */
export function choiceKindsProblems(ledger = readChoiceKindsLedger()) {
  const problems = []
  const ids = new Set(choiceQuestions().map((question) => question.id))
  for (const question of choiceQuestions()) {
    const { reason } = choiceKindReport(question)
    const recorded = ledger.questions?.[question.id]
    if (!reason && !isKindFixed(question.id)) continue
    if (!recorded) problems.push(`${question.id}: 選択肢の種類が${reason === 'unknown' ? '機械では決められない' : 'まじる'}のに、読んだ記録がない（読んで --stamp ${question.unitId}）`)
    else if (recorded.fp !== choiceKindFingerprint(question)) problems.push(`${question.id}: 読んだあとに問い・選択肢・正解が変わった（読み直して --stamp ${question.id}）`)
  }
  for (const id of Object.keys(ledger.questions ?? {})) {
    if (!ids.has(id)) problems.push(`${id}: 記録にあるが、選ぶ問題がない`)
    else if (!choiceKindReport(ALL_SUBJECT_QUESTIONS.find((question) => question.id === id)).reason && !isKindFixed(id)) problems.push(`${id}: もう読む問題ではないのに記録がある（--stamp ${id} で消す）`)
  }
  for (const id of [...Object.keys(CHOICE_KIND_FIXES), ...CHOICE_KIND_FIXES_IN_REWRITES]) {
    if (!ids.has(id)) problems.push(`${id}: choiceKindFixes.js にあるが、選ぶ問題がない`)
    else if (ledger.questions?.[id]?.verdict !== 'fixed') problems.push(`${id}: choiceKindFixes.js で直したのに、記録が「直した」になっていない`)
  }
  return problems
}

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
  const stampAt = process.argv.indexOf('--stamp')
  if (process.argv.includes('--list')) {
    for (const question of choiceQuestions()) {
      const { kinds, reason } = choiceKindReport(question)
      if (!reason) continue
      const choices = question.choices.map((choice, index) => `${choice === question.answer ? '◎' : ''}${choice}〔${kinds[index]}〕`).join(' ')
      console.log(`${question.id} | ${reason} | ${question.text.replace(/\s+/g, ' ')} | ${choices}`)
    }
  } else if (stampAt >= 0) {
    const targets = process.argv.slice(stampAt + 1)
    if (!targets.length) {
      console.log('--stamp のあとに、読んだ単元IDか問題IDを書く')
      stop(1)
    }
    const ledger = readChoiceKindsLedger()
    ledger.readMe = '社会・理科の選ぶ問題のうち、選択肢の種類がまじる問題・機械では種類を決められない問題を1問ずつ読んだ記録。fp は問い・選択肢・正解の指紋、verdict は ok（種類がそろっている）か fixed（choiceKindFixes.js で直した）。scripts/checks/subject-choice-kinds.mjs。'
    ledger.questions ??= {}
    let stamped = 0
    for (const question of choiceQuestions()) {
      if (!targets.includes(question.unitId) && !targets.includes(question.id)) continue
      if (!choiceKindReport(question).reason && !isKindFixed(question.id)) {
        delete ledger.questions[question.id]
        continue
      }
      ledger.questions[question.id] = { fp: choiceKindFingerprint(question), verdict: isKindFixed(question.id) ? 'fixed' : 'ok' }
      stamped += 1
    }
    ledger.questions = Object.fromEntries(Object.entries(ledger.questions).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })))
    writeFileSync(CHOICE_KINDS_LEDGER_PATH, `${JSON.stringify(ledger, null, 1)}\n`)
    console.log(`押した: ${stamped}問`)
  } else {
    const problems = choiceKindsProblems()
    for (const problem of problems.slice(0, 40)) console.log(`  - ${problem}`)
    const reading = choiceQuestions().filter((question) => choiceKindReport(question).reason).length
    console.log(problems.length ? `❌ ${problems.length}件` : `✅ 選ぶ問題 ${choiceQuestions().length}問のうち、読む問題 ${reading}問をすべて読んだ記録と一致`)
    process.exitCode = problems.length ? 1 : 0
  }
}
