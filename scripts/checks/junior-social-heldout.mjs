#!/usr/bin/env node
// 中学の社会を、問題作りに使っていない実際の高校入試（評価用の5回）で採点したときの見込み点。
// 依頼台帳 requests/2026-12-01-junior-social-80.json。台帳 docs/audits/junior-social-heldout-score.json。
//
//   小問ごとに、解くのに要る語（keys）・形（form）・配点を台帳に書き、アプリの中身（中学の社会3冊の語句・要点・問題）を
//   機械で引いて、何割取れるかを数える（人が手で丸をつけない）。
//     選ぶ・並べる・資料を読む・計算 … 要る語がすべてアプリにあれば満点、なければ0
//     語句を書く … 答えの語句（または別の見出し）がアプリの語句にあり、語句テストで書いて答えられれば満点。
//                  語句にあっても選ぶだけなら半分、語句になく本文にあるだけなら4分の1
//     文で書く   … 要る語がアプリにあり、それをすべてふくむ「文で書く」問題があれば満点。
//                  要る語がないとき（資料だけで書く問題）は、資料を読んで書く「文で書く」問題があれば満点。
//                  文で書く問題がなく、要る語だけあれば4分の1
//   この5回からは問題も語句も作らない。小問の中身（items）は最初に押した指紋で固め、あとから変えると止める。
//
//   node scripts/checks/junior-social-heldout.mjs              … 今の見込み点を出す
//   node scripts/checks/junior-social-heldout.mjs --baseline   … 作業前の見込み点と指紋が台帳にあり、小問が変わっていないかを確かめる
//   node scripts/checks/junior-social-heldout.mjs --stamp-baseline … 作業前の見込み点と小問の指紋を台帳に押す（最初の1回だけ）
//   node scripts/checks/junior-social-heldout.mjs --min 80     … どの回も80点以上かを確かめる
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import * as subjects from '../../src/data/subjects/index.js'

const ROOT = new URL('../../', import.meta.url)
export const HELDOUT_PATH = new URL('docs/audits/junior-social-heldout-score.json', ROOT)
const SOCIAL_BOOKS = ['geography', 'history', 'civics']

export const readHeldout = () => JSON.parse(readFileSync(HELDOUT_PATH, 'utf8'))

const normalize = (text) => String(text ?? '').normalize('NFKC').replace(/\s+/g, '')

const questionText = (question) => [
  question.text, question.explanation, ...(question.read ?? []),
  ...(question.choices ?? []), ...(question.items ?? []), ...Object.values(question.notes ?? {}),
  ...(question.steps ?? []), question.model ?? '', ...(question.rubric ?? []).flat(),
].join('\n')

/** アプリの中学の社会の中身（引くための文）。 */
export function socialCorpus() {
  const units = subjects.ALL_SUBJECT_UNITS.filter((unit) => SOCIAL_BOOKS.includes(unit.book))
  const terms = units.flatMap((unit) => unit.terms)
  const questions = units.flatMap((unit) => unit.questions)
  const text = normalize([
    ...terms.map((term) => `${term.term}\n${term.meaning}\n${term.note}`),
    ...units.flatMap((unit) => unit.points.map((point) => `${point.heading}\n${point.body}`)),
    ...questions.map(questionText),
  ].join('\n'))
  const termNames = new Set(terms.flatMap((term) => [term.term, ...(term.accept ?? [])]).map(normalize))
  const written = questions.filter((question) => question.kind === 'written')
    .map((question) => ({ id: question.id, text: normalize(questionText(question)), reading: Boolean(question.figure) || /資料|図|グラフ|表/.test(question.text) }))
  const termWrite = typeof subjects.termWriteAnswers === 'function'
  return { text, termNames, written, termWrite }
}

/** 1つの小問の取れる割合と、その理由。 */
export function itemCredit(item, corpus) {
  const { form, answer, keys = [], accept = [] } = item
  const has = (key) => corpus.text.includes(normalize(key))
  const missing = keys.filter((key) => !has(key))
  const known = missing.length === 0
  if (form === 'term') {
    const names = [answer, ...accept].map(normalize)
    const asTerm = names.some((name) => corpus.termNames.has(name))
    if (asTerm && known) return corpus.termWrite ? [1, '語句にあり、書いて答えられる'] : [0.5, '語句にあるが、選ぶだけ']
    if (names.some((name) => corpus.text.includes(name)) && known) return [0.25, '語句になく、本文にあるだけ']
    return [0, `ない：${[answer, ...missing].join('・')}`]
  }
  if (form === 'written') {
    if (!known) return [0, `ない：${missing.join('・')}`]
    const covering = keys.length
      ? corpus.written.find((question) => keys.every((key) => question.text.includes(normalize(key))))
      : corpus.written.find((question) => question.reading)
    if (covering) return [1, `文で書く問題 ${covering.id}`]
    return [0.25, '知識はあるが、文で書く問題がない']
  }
  return known ? [1, keys.length ? 'ある' : '資料を読めば解ける'] : [0, `ない：${missing.join('・')}`]
}

export function scoreExam(exam, corpus = socialCorpus()) {
  const rows = exam.items.map((item) => {
    const [credit, why] = itemCredit(item, corpus)
    return { no: item.no, points: item.points, form: item.form, credit, score: item.points * credit, why }
  })
  const total = rows.reduce((sum, row) => sum + row.score, 0)
  return { total: Math.round(total * 10) / 10, rows }
}

export const itemsFingerprint = (ledger) => createHash('sha256')
  .update(JSON.stringify(Object.fromEntries(Object.entries(ledger.exams).map(([id, exam]) => [id, exam.items]))))
  .digest('hex')

export function heldoutScores(ledger = readHeldout()) {
  const corpus = socialCorpus()
  return Object.fromEntries(Object.entries(ledger.exams).map(([id, exam]) => [id, scoreExam(exam, corpus)]))
}

function main(args) {
  const ledger = readHeldout()
  const problems = []
  for (const [id, exam] of Object.entries(ledger.exams)) {
    const sum = exam.items.reduce((total, item) => total + item.points, 0)
    if (sum !== 100) problems.push(`${id}: 配点の合計が ${sum}点`)
  }
  const fingerprint = itemsFingerprint(ledger)
  const scores = heldoutScores(ledger)
  if (args.includes('--stamp-baseline')) {
    if (ledger.baseline) problems.push('作業前の見込み点はもう押してある（押し直さない）')
    else {
      ledger.baseline = { fingerprint, scores: Object.fromEntries(Object.entries(scores).map(([id, score]) => [id, score.total])) }
      writeFileSync(HELDOUT_PATH, `${JSON.stringify(ledger, null, 2)}\n`)
    }
  }
  if (!ledger.baseline) problems.push('作業前の見込み点が台帳にない')
  else if (ledger.baseline.fingerprint !== fingerprint) problems.push('小問の中身が、作業前に押した指紋から変わっている')
  for (const [id, score] of Object.entries(scores)) {
    const forms = {}
    for (const row of score.rows) {
      forms[row.form] ??= [0, 0]
      forms[row.form][0] += row.score
      forms[row.form][1] += row.points
    }
    const byForm = Object.entries(forms).map(([form, [got, all]]) => `${form} ${Math.round(got * 10) / 10}/${all}`).join('・')
    console.log(`${id}: ${score.total}点（作業前 ${ledger.baseline?.scores?.[id] ?? '—'}点）  ${byForm}`)
    if (args.includes('--verbose')) for (const row of score.rows) if (row.credit < 1) console.log(`  ${row.no} ${row.points}点×${row.credit}  ${row.why}`)
  }
  const minIndex = args.indexOf('--min')
  if (minIndex >= 0) {
    const min = Number(args[minIndex + 1])
    for (const [id, score] of Object.entries(scores)) if (score.total < min) problems.push(`${id}: ${score.total}点で ${min}点に届かない`)
  }
  for (const problem of problems) console.log(`❌ ${problem}`)
  if (problems.length) process.exitCode = 1
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2))
