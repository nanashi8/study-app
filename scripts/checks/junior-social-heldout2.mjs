#!/usr/bin/env node
// 中学の社会を、問題作りに使っていない新しい入試（評価用の6回）で、資料の型まで見て厳しく採点したときの見込み点。
// 依頼台帳 requests/2026-12-01-junior-social-100.json。台帳 docs/audits/junior-social-heldout2-score.json。
//
//   前の道具（junior-social-heldout.mjs）は「要る語がアプリにあるか」だけを数えた。この道具は、小問が資料（地図・雨温図・
//   グラフ・表・年表・史料・地形図・しくみ図）を読ませるとき、その小問の単元に同じ型の資料を読む問題があるかも見る。
//     語句を書く … 答え（または別の見出し）がアプリの語句にあり書いて答えられれば満点、本文にあるだけなら4分の1、なければ0
//     選ぶ・並べる・資料を読む・計算 … 要る語がすべてアプリにあれば満点、なければ0。資料のある小問で、単元に同じ型の
//                  資料の問題がなければ半分
//     文で書く   … 要る語がアプリにあり、それをすべてふくむ文で書く問題があれば満点（資料のある小問は、その問題も資料を
//                  持つときだけ満点、持たなければ半分）。要る語がないとき（資料だけで書く小問）は、単元に資料を読んで書く
//                  問題があれば満点。書く問題がなく要る語だけあれば4分の1
//   写真（photo）は、アプリに写真を載せない決まりのため資料の型として数えない（写真の中身は知識で答える）。
//   この6回からは問題も語句も作らない。小問の中身（items）は作業前に押した指紋で固め、あとから変えると止める。
//
//   node scripts/checks/junior-social-heldout2.mjs                  … 今の見込み点を出す（--verbose で満点でない小問）
//   node scripts/checks/junior-social-heldout2.mjs --stamp-baseline … 作業前の見込み点と小問の指紋を押す（最初の1回だけ）
//   node scripts/checks/junior-social-heldout2.mjs --min 90         … どの回も90点以上かを確かめる
//   node scripts/checks/junior-social-heldout2.mjs --stamp-measured … 作業後に測った見込み点と、満点でない小問とその理由を台帳の measured に押す
//                                                                    （この6回から問題も語句も作らないので、届かない小問は理由を書いて残す）
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import * as subjects from '../../src/data/subjects/index.js'

const ROOT = new URL('../../', import.meta.url)
export const HELDOUT2_PATH = new URL('docs/audits/junior-social-heldout2-score.json', ROOT)
const SOCIAL_BOOKS = ['geography', 'history', 'civics']

/** 小問の資料の型 → アプリの図の型（src/data/subjects/figureKinds.js の type）。 */
export const MATERIAL_FIGURES = Object.freeze({
  map: ['worldMap', 'japanMap', 'azimuthalMap', 'worldOverview'],
  climate: ['climate'],
  graph: ['lines', 'bars', 'ratio'],
  table: ['table'],
  timeline: ['timeline', 'periods'],
  document: ['document'],
  topomap: ['topomap'],
  diagram: ['diagram', 'chain', 'relation', 'tree', 'set', 'decision'],
})
export const MATERIALS = Object.freeze([...Object.keys(MATERIAL_FIGURES), 'photo', 'none'])

export const readHeldout2 = () => JSON.parse(readFileSync(HELDOUT2_PATH, 'utf8'))

const normalize = (text) => String(text ?? '').normalize('NFKC').replace(/\s+/g, '')

const questionText = (question) => [
  question.text, question.explanation, ...(question.read ?? []),
  ...(question.choices ?? []), ...(question.items ?? []), ...Object.values(question.notes ?? {}),
  ...(question.steps ?? []), question.model ?? '', ...(question.rubric ?? []).flat(),
].join('\n')

const figureTypes = (figure) => (figure ? [figure.type, ...(figure.items ?? []).map((item) => item?.type)].filter(Boolean) : [])

/** アプリの中学の社会の中身（引くための文と、単元ごとの資料の問題）。 */
export function socialCorpus2() {
  const units = subjects.ALL_SUBJECT_UNITS.filter((unit) => SOCIAL_BOOKS.includes(unit.book))
  const terms = units.flatMap((unit) => unit.terms)
  const questions = units.flatMap((unit) => unit.questions)
  const text = normalize([
    ...terms.map((term) => `${term.term}\n${term.meaning}\n${term.note}`),
    ...units.flatMap((unit) => unit.points.map((point) => `${point.heading}\n${point.body}`)),
    ...questions.map(questionText),
  ].join('\n'))
  const termNames = new Set(terms.flatMap((term) => [term.term, ...(term.accept ?? [])]).map(normalize))
  // 単元ごとの、資料を読む問題の図の型（演習の問題に図があるもの）。
  const figuresByUnit = new Map()
  for (const question of questions) {
    for (const type of figureTypes(question.figure)) {
      if (!figuresByUnit.has(question.unitId)) figuresByUnit.set(question.unitId, new Set())
      figuresByUnit.get(question.unitId).add(type)
    }
  }
  const written = questions.filter((question) => question.kind === 'written')
    .map((question) => ({ id: question.id, unitId: question.unitId, text: normalize(questionText(question)), figure: Boolean(question.figure) }))
  return { text, termNames, figuresByUnit, written }
}

const hasMaterial = (corpus, units, material) => {
  const wanted = MATERIAL_FIGURES[material]
  if (!wanted) return true
  return units.some((unitId) => wanted.some((type) => corpus.figuresByUnit.get(unitId)?.has(type)))
}

/** 1つの小問の取れる割合と、その理由。 */
export function itemCredit2(item, corpus) {
  const { form, answer, keys = [], accept = [], material = 'none', units = [] } = item
  const missing = keys.filter((key) => !corpus.text.includes(normalize(key)))
  const known = missing.length === 0
  const needsMaterial = Boolean(MATERIAL_FIGURES[material])
  if (form === 'term') {
    const names = [answer, ...accept].map(normalize)
    if (names.some((name) => corpus.termNames.has(name)) && known) return [1, '語句にあり、書いて答えられる']
    if (names.some((name) => corpus.text.includes(name)) && known) return [0.25, '語句になく、本文にあるだけ']
    return [0, `ない：${[answer, ...missing].join('・')}`]
  }
  if (form === 'written') {
    if (!known) return [0, `ない：${missing.join('・')}`]
    if (!keys.length) {
      const reading = corpus.written.find((question) => units.includes(question.unitId) && question.figure)
      return reading ? [1, `資料を読んで書く問題 ${reading.id}`] : [0.25, '単元に資料を読んで書く問題がない']
    }
    const covering = corpus.written.filter((question) => keys.every((key) => question.text.includes(normalize(key))))
    if (!covering.length) return [0.25, '知識はあるが、文で書く問題がない']
    if (!needsMaterial) return [1, `文で書く問題 ${covering[0].id}`]
    const withFigure = covering.find((question) => question.figure)
    return withFigure ? [1, `資料を読んで書く問題 ${withFigure.id}`] : [0.5, `文で書く問題 ${covering[0].id} はあるが、資料を読んで書く形でない`]
  }
  if (!known) return [0, `ない：${missing.join('・')}`]
  if (needsMaterial && !hasMaterial(corpus, units, material)) return [0.5, `単元（${units.join('・')}）に${material}の資料の問題がない`]
  return [1, needsMaterial ? `単元に${material}の資料の問題がある` : 'ある']
}

export function scoreExam2(exam, corpus = socialCorpus2()) {
  const rows = exam.items.map((item) => {
    const [credit, why] = itemCredit2(item, corpus)
    return { no: item.no, points: item.points, form: item.form, material: item.material, credit, score: item.points * credit, why }
  })
  const total = rows.reduce((sum, row) => sum + row.score, 0)
  return { total: Math.round(total * 10) / 10, rows }
}

export const itemsFingerprint2 = (ledger) => createHash('sha256')
  .update(JSON.stringify(Object.fromEntries(Object.entries(ledger.exams).map(([id, exam]) => [id, exam.items]))))
  .digest('hex')

export function heldoutScores2(ledger = readHeldout2()) {
  const corpus = socialCorpus2()
  return Object.fromEntries(Object.entries(ledger.exams).map(([id, exam]) => [id, scoreExam2(exam, corpus)]))
}

/** 台帳の誤り（配点の合計・形・資料の型・単元）。 */
export function ledgerProblems2(ledger) {
  const problems = []
  const unitIds = new Set(subjects.ALL_SUBJECT_UNITS.filter((unit) => SOCIAL_BOOKS.includes(unit.book)).map((unit) => unit.id))
  for (const [id, exam] of Object.entries(ledger.exams)) {
    const sum = exam.items.reduce((total, item) => total + item.points, 0)
    if (sum !== 100) problems.push(`${id}: 配点の合計が ${sum}点`)
    for (const item of exam.items) {
      if (!['term', 'choice', 'order', 'read', 'calc', 'written'].includes(item.form)) problems.push(`${id} ${item.no}: 形 ${item.form}`)
      if (!MATERIALS.includes(item.material)) problems.push(`${id} ${item.no}: 資料の型 ${item.material}`)
      if (!item.units?.length || item.units.some((unitId) => !unitIds.has(unitId))) problems.push(`${id} ${item.no}: 単元 ${item.units}`)
    }
  }
  return problems
}

/** 作業後に測った見込み点（measured）。満点でない小問は [小問, 配点, 取れる割合, 理由]。 */
export function measuredRecord(scores) {
  return {
    scores: Object.fromEntries(Object.entries(scores).map(([id, score]) => [id, score.total])),
    misses: Object.fromEntries(Object.entries(scores).map(([id, score]) => [id, score.rows.filter((row) => row.credit < 1).map((row) => [row.no, row.points, row.credit, row.why])])),
  }
}

function main(args) {
  const ledger = readHeldout2()
  const problems = ledgerProblems2(ledger)
  const fingerprint = itemsFingerprint2(ledger)
  const scores = heldoutScores2(ledger)
  if (args.includes('--stamp-baseline')) {
    if (ledger.baseline) problems.push('作業前の見込み点はもう押してある（押し直さない）')
    else {
      ledger.baseline = { fingerprint, scores: Object.fromEntries(Object.entries(scores).map(([id, score]) => [id, score.total])) }
      writeFileSync(HELDOUT2_PATH, `${JSON.stringify(ledger, null, 2)}\n`)
    }
  }
  if (args.includes('--stamp-measured')) {
    ledger.measured = { note: ledger.measured?.note ?? '', ...measuredRecord(scores) }
    writeFileSync(HELDOUT2_PATH, `${JSON.stringify(ledger, null, 2)}\n`)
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
