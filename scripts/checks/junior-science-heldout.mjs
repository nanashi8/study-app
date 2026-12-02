#!/usr/bin/env node
// 中学の理科を、問題作りに使っていない公立高校入試（評価用の9回）で厳しく採点したときの見込み点。
// 依頼台帳 requests/2026-12-02-choice-match-science-100.json。台帳 docs/audits/junior-science-heldout-score.json。
//
//   小問ごとに形・配点・答え・要る語（keys）・資料の型（material）・アプリの単元（units）・計算の鍵（calc）を書き、次の決まりで数える。
//     語句を書く … 要る語がすべてアプリの語句にあり、書いて答える練習ができれば満点。語句にあるが書く練習がなければ半分、
//                  本文にあるだけなら4分の1、なければ0（要る語のうちいちばん低いもの）
//     選ぶ・資料を読む … 要る語がすべてアプリにあれば満点、なければ0。資料のある小問で、単元に同じ型の資料の問題がなければ半分
//     計算       … 要る語がアプリにあり、単元に計算の鍵をふくむ数を答える問題があれば満点。なければ4分の1
//     文で書く   … 要る語がアプリにあり、それをすべてふくむ文で書く問題があれば満点（資料のある小問は、その問題も資料を
//                  持つときだけ満点、持たなければ半分）。書く問題がなく要る語だけあれば4分の1
//     式を書く   … 単元に、化学反応式・イオンの式を書く（組み立てる）問題があり要る語もあれば満点。なければ4分の1
//     作図       … アプリは線を引かせない。要る語があり、単元に同じ図を選ぶ・読む問題があれば半分、なければ4分の1
//   写真（photo）は資料の型として数えない。この9回からは問題も語句も作らない。小問の中身（items）は作業前に押した指紋で固める。
//
//   node scripts/checks/junior-science-heldout.mjs                  … 今の見込み点（--verbose で満点でない小問）
//   node scripts/checks/junior-science-heldout.mjs --stamp-baseline … 作業前の見込み点と小問の指紋を押す（最初の1回だけ）
//   node scripts/checks/junior-science-heldout.mjs --min 90         … どの回も90点以上かを確かめる
//   node scripts/checks/junior-science-heldout.mjs --stamp-measured … 作業後の見込み点と、満点でない小問とその理由を measured に押す
//   どれも --second をつけると、新しい評価用の回（docs/audits/junior-science-heldout2-score.json）で同じことをする
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import * as subjects from '../../src/data/subjects/index.js'

const ROOT = new URL('../../', import.meta.url)
export const SCIENCE_HELDOUT_PATH = new URL('docs/audits/junior-science-heldout-score.json', ROOT)
/** 前の9回を問題作りに回したあとの、新しい評価用の回（秋田 令和7・8年度、静岡 令和7・8年度）。--second で測る。 */
export const SCIENCE_HELDOUT2_PATH = new URL('docs/audits/junior-science-heldout2-score.json', ROOT)
const SCIENCE_BOOKS = ['science1', 'science2', 'science3']

/** 小問の資料の型 → アプリの図の型（src/data/subjects/figureKinds.js）。地図（map）は天気図・日本地図（火山灰や震央）・地形図（柱状図の地点）で数える。 */
export const SCIENCE_MATERIAL_FIGURES = Object.freeze({
  graph: ['lines', 'bars', 'ratio'],
  table: ['table'],
  diagram: ['diagram', 'chain', 'relation', 'tree', 'set', 'decision'],
  map: ['weatherMap', 'japanMap', 'topomap'],
})
export const SCIENCE_MATERIALS = Object.freeze([...Object.keys(SCIENCE_MATERIAL_FIGURES), 'photo', 'none'])
export const SCIENCE_FORMS = Object.freeze(['term', 'choice', 'read', 'calc', 'written', 'equation', 'draw'])

export const readScienceHeldout = (path = SCIENCE_HELDOUT_PATH) => JSON.parse(readFileSync(path, 'utf8'))

const normalize = (text) => String(text ?? '').normalize('NFKC').replace(/\s+/g, '')

const questionText = (question) => [
  question.text, question.explanation, ...(question.read ?? []),
  ...(question.choices ?? []), ...(question.items ?? []), ...Object.values(question.notes ?? {}),
  ...(question.steps ?? []), question.model ?? '', ...(question.rubric ?? []).flat(), question.answer ?? '',
].join('\n')

const figureTypes = (figure) => {
  if (!figure) return []
  const own = figure.type === 'diagram' && figure.name ? ['diagram', `diagram:${figure.name}`] : [figure.type]
  return [...own, ...(figure.items ?? []).flatMap(figureTypes)].filter(Boolean)
}

/** アプリの中学の理科の中身。 */
export function scienceCorpus() {
  const units = subjects.ALL_SUBJECT_UNITS.filter((unit) => SCIENCE_BOOKS.includes(unit.book))
  const terms = units.flatMap((unit) => unit.terms)
  const questions = units.flatMap((unit) => unit.questions)
  const text = normalize([
    ...terms.map((term) => `${term.term}\n${term.meaning}\n${term.note ?? ''}`),
    ...units.flatMap((unit) => unit.points.map((point) => `${point.heading}\n${point.body}`)),
    ...questions.map(questionText),
  ].join('\n'))
  const termNames = new Set(terms.flatMap((term) => [term.term, ...(term.accept ?? [])]).map(normalize))
  const canWrite = subjects.TERM_WRITE_SUBJECTS.includes('science')
  const figuresByUnit = new Map()
  for (const question of questions) {
    for (const type of figureTypes(question.figure)) {
      if (!figuresByUnit.has(question.unitId)) figuresByUnit.set(question.unitId, new Set())
      figuresByUnit.get(question.unitId).add(type)
    }
  }
  const pack = (question) => ({ id: question.id, unitId: question.unitId, kind: question.kind, text: normalize(questionText(question)), figure: Boolean(question.figure) })
  const written = questions.filter((question) => question.kind === 'written').map(pack)
  const numbers = questions.filter((question) => question.kind === 'number').map(pack)
  // 式を組み立てる問題：化学反応式・イオンの式を、並べる・選ぶ・書く形で答えさせるもの。
  const equations = questions.filter((question) => /化学反応式|イオンの式|電離の式|式で表/.test(question.text ?? '')).map(pack)
  return { text, termNames, canWrite, figuresByUnit, written, numbers, equations }
}

const hasMaterial = (corpus, units, material) => {
  const wanted = SCIENCE_MATERIAL_FIGURES[material]
  if (!wanted) return true
  return units.some((unitId) => wanted.some((type) => corpus.figuresByUnit.get(unitId)?.has(type)))
}

const termCredit = (corpus, key) => {
  const name = normalize(key)
  if (corpus.termNames.has(name)) return corpus.canWrite ? 1 : 0.5
  return corpus.text.includes(name) ? 0.25 : 0
}

/** 1つの小問の取れる割合と、その理由。 */
export function scienceItemCredit(item, corpus) {
  const { form, keys = [], material = 'none', units = [], calc } = item
  const missing = keys.filter((key) => !corpus.text.includes(normalize(key)))
  const known = missing.length === 0
  const needsMaterial = Boolean(SCIENCE_MATERIAL_FIGURES[material])
  if (form === 'term') {
    const credits = keys.map((key) => [key, termCredit(corpus, key)])
    const low = credits.reduce((min, [, credit]) => Math.min(min, credit), 1)
    if (low === 1) return [1, '語句にあり、書いて答えられる']
    const weak = credits.filter(([, credit]) => credit === low).map(([key]) => key).join('・')
    if (low === 0.5) return [0.5, `語句にあるが、書いて答える練習がない：${weak}`]
    if (low === 0.25) return [0.25, `語句になく、本文にあるだけ：${weak}`]
    return [0, `ない：${weak}`]
  }
  if (!known) return [0, `ない：${missing.join('・')}`]
  if (form === 'written') {
    const covering = corpus.written.filter((question) => units.includes(question.unitId) && keys.every((key) => question.text.includes(normalize(key))))
    if (!covering.length) return [0.25, '知識はあるが、単元に文で書く問題がない']
    if (!needsMaterial) return [1, `文で書く問題 ${covering[0].id}`]
    const withFigure = covering.find((question) => question.figure)
    return withFigure ? [1, `資料を読んで書く問題 ${withFigure.id}`] : [0.5, `文で書く問題 ${covering[0].id} はあるが、資料を読んで書く形でない`]
  }
  if (form === 'calc') {
    const key = normalize(calc ?? keys[0])
    const solving = corpus.numbers.find((question) => units.includes(question.unitId) && question.text.includes(key))
    if (!solving) return [0.25, `単元に「${calc}」を計算する問題がない`]
    if (needsMaterial && !hasMaterial(corpus, units, material)) return [0.5, `計算の問題 ${solving.id} はあるが、単元に${material}の資料の問題がない`]
    return [1, `計算の問題 ${solving.id}`]
  }
  if (form === 'equation') {
    const building = corpus.equations.find((question) => units.includes(question.unitId))
    return building ? [1, `式を組み立てる問題 ${building.id}`] : [0.25, '単元に式を組み立てる問題がない']
  }
  if (form === 'draw') {
    return hasMaterial(corpus, units, material === 'none' ? 'diagram' : material)
      ? [0.5, 'アプリは線を引かせない（同じ図を読む問題はある）']
      : [0.25, 'アプリは線を引かせず、単元に同じ図を読む問題もない']
  }
  if (needsMaterial && !hasMaterial(corpus, units, material)) return [0.5, `単元（${units.join('・')}）に${material}の資料の問題がない`]
  return [1, needsMaterial ? `単元に${material}の資料の問題がある` : 'ある']
}

export function scoreScienceExam(exam, corpus = scienceCorpus()) {
  const rows = exam.items.map((item) => {
    const [credit, why] = scienceItemCredit(item, corpus)
    return { no: item.no, points: item.points, form: item.form, material: item.material, credit, score: item.points * credit, why }
  })
  const total = rows.reduce((sum, row) => sum + row.score, 0)
  return { total: Math.round(total * 10) / 10, rows }
}

export const scienceItemsFingerprint = (ledger) => createHash('sha256')
  .update(JSON.stringify(Object.fromEntries(Object.entries(ledger.exams).map(([id, exam]) => [id, exam.items]))))
  .digest('hex')

export function scienceHeldoutScores(ledger = readScienceHeldout()) {
  const corpus = scienceCorpus()
  return Object.fromEntries(Object.entries(ledger.exams).map(([id, exam]) => [id, scoreScienceExam(exam, corpus)]))
}

/** 台帳の誤り（配点の合計・形・資料の型・単元）。 */
export function scienceLedgerProblems(ledger) {
  const problems = []
  const unitIds = new Set(subjects.ALL_SUBJECT_UNITS.filter((unit) => SCIENCE_BOOKS.includes(unit.book)).map((unit) => unit.id))
  for (const [id, exam] of Object.entries(ledger.exams)) {
    const sum = exam.items.reduce((total, item) => total + item.points, 0)
    if (sum !== 100) problems.push(`${id}: 配点の合計が ${sum}点`)
    for (const item of exam.items) {
      if (!SCIENCE_FORMS.includes(item.form)) problems.push(`${id} ${item.no}: 形 ${item.form}`)
      if (!SCIENCE_MATERIALS.includes(item.material)) problems.push(`${id} ${item.no}: 資料の型 ${item.material}`)
      if (!item.units?.length || item.units.some((unitId) => !unitIds.has(unitId))) problems.push(`${id} ${item.no}: 単元 ${item.units}`)
      if (!item.keys?.length) problems.push(`${id} ${item.no}: 要る語がない`)
      if (item.form === 'calc' && !item.calc) problems.push(`${id} ${item.no}: 計算の鍵がない`)
    }
  }
  return problems
}

/** 作業後に測った見込み点（measured）。満点でない小問は [小問, 配点, 取れる割合, 理由]。 */
export function scienceMeasuredRecord(scores) {
  return {
    scores: Object.fromEntries(Object.entries(scores).map(([id, score]) => [id, score.total])),
    misses: Object.fromEntries(Object.entries(scores).map(([id, score]) => [id, score.rows.filter((row) => row.credit < 1).map((row) => [row.no, row.points, row.credit, row.why])])),
  }
}

function main(args) {
  const path = args.includes('--second') ? SCIENCE_HELDOUT2_PATH : SCIENCE_HELDOUT_PATH
  const ledger = readScienceHeldout(path)
  const problems = scienceLedgerProblems(ledger)
  const fingerprint = scienceItemsFingerprint(ledger)
  const scores = scienceHeldoutScores(ledger)
  if (args.includes('--stamp-baseline')) {
    if (ledger.baseline) problems.push('作業前の見込み点はもう押してある（押し直さない）')
    else {
      ledger.baseline = { fingerprint, scores: Object.fromEntries(Object.entries(scores).map(([id, score]) => [id, score.total])) }
      writeFileSync(path, `${JSON.stringify(ledger, null, 2)}\n`)
    }
  }
  if (args.includes('--stamp-measured')) {
    ledger.measured = { note: ledger.measured?.note ?? '', ...scienceMeasuredRecord(scores) }
    writeFileSync(path, `${JSON.stringify(ledger, null, 2)}\n`)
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

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2))
