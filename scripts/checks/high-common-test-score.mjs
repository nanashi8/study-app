#!/usr/bin/env node
// 高校の6冊（地理総合・地理探究・歴史総合・日本史探究・物理・化学）を、過去の共通テストの本試験（評価用の8回）で
// 採点したときの見込み点。依頼台帳 requests/2026-12-04-high-school-common-test-100.json の exam-measure。
// 台帳 docs/audits/high-common-test-score.json（小問ごとの配点・正解・要る語・資料の型・アプリの単元）。
//
//   評価用は令和7・8年度の本試験（地理総合，地理探究／歴史総合，日本史探究／物理／化学）。この8回からは問題も語句も作らない。
//   足りないところを足すのに使うのは、令和7・8年度の追試験。小問の中身（items）は作業前に押した指紋で固める。
//   共通テストはすべてマークで答えるので、形は次の5つ。小問の取れる割合は、当てはまる決まりのうちいちばん低いもの。
//     要る語   … 要る語がすべて、その試験の冊の語句・要点・問題にあれば先へ、1つでもなければ0（alt があれば、その別の組でもよい）
//     練習     … 要る語がどれも、語句（語句テストで問われる）か問題の文にあれば満点。要点の文にあるだけの語があれば半分
//     資料     … 資料を読んで答える小問（形が read）で、資料の型が（map・graph・table・document・timeline・diagram・climate・topomap）は、小問の単元に同じ型の
//                図を持つ問題があれば満点、なければ半分。知識で選ぶ小問（choice・calc・order）についた図（物理の装置の図など）は
//                数えない。写真（photo）は図の型として数えない（写真は知識で答える）
//     計算     … 小問の単元に、計算の鍵をふくむ数を答える問題があれば満点、なければ4分の1
//   形：choice（知識で選ぶ・正誤の組み合わせ）・read（資料を読んで選ぶ）・order（年代順に並べる）・calc（計算して選ぶ）
//
//   node scripts/checks/high-common-test-score.mjs                  … 今の見込み点（--verbose で満点でない小問）
//   node scripts/checks/high-common-test-score.mjs --stamp-baseline … 作業前の見込み点と小問の指紋を押す（最初の1回だけ）
//   node scripts/checks/high-common-test-score.mjs --min 90         … どの回も90点以上かを確かめる
//   node scripts/checks/high-common-test-score.mjs --stamp-measured … 作業後の見込み点と、満点でない小問とその理由を measured に押す
//   --only geo,jhs をつけると、試験IDにその文字をふくむ回だけを表示し、--min もその回だけで確かめる。
//   どれも --fresh をつけると、改善のあとに初めて読んだ追試験8回（docs/audits/high-common-test-fresh.json）で同じことをする。
//   追試験の8回は、本試験の8回の改善を終えてから読んだので、汚染のない見込み点になる（追試験からは問題も語句も作らない）。
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import * as subjects from '../../src/data/subjects/index.js'

const ROOT = new URL('../../', import.meta.url)
export const HIGH_SCORE_PATH = new URL('docs/audits/high-common-test-score.json', ROOT)
/** 汚染のない見込み点のための、読んでいない追試験8回（令和7・8年度）の台帳。--fresh で測る（requests/2026-12-04-high-school-common-test-100.json の exam-fresh）。 */
export const HIGH_FRESH_PATH = new URL('docs/audits/high-common-test-fresh.json', ROOT)

/** 試験の科目 → アプリの冊。 */
export const EXAM_BOOKS = Object.freeze({
  geography: ['geoSogo', 'geoTankyu'],
  japaneseHistory: ['hisSogo', 'jhsTankyu'],
  physics: ['physics'],
  chemistry: ['chemistry'],
})
/** 小問の資料の型 → アプリの図の型（src/data/subjects/figureKinds.js の type）。 */
export const HIGH_MATERIAL_FIGURES = Object.freeze({
  map: ['worldMap', 'japanMap', 'azimuthalMap', 'worldOverview', 'topomap'],
  climate: ['climate'],
  graph: ['lines', 'bars', 'ratio'],
  table: ['table'],
  timeline: ['timeline', 'periods'],
  document: ['document'],
  topomap: ['topomap'],
  diagram: ['diagram', 'chain', 'relation', 'tree', 'set', 'decision'],
})
export const HIGH_MATERIALS = Object.freeze([...Object.keys(HIGH_MATERIAL_FIGURES), 'photo', 'none'])
export const HIGH_FORMS = Object.freeze(['choice', 'read', 'order', 'calc'])

export const readHighScore = (path = HIGH_SCORE_PATH) => JSON.parse(readFileSync(path, 'utf8'))

const normalize = (text) => String(text ?? '').normalize('NFKC').replace(/\s+/g, '')

const questionText = (question) => [
  question.text, question.explanation, ...(question.read ?? []),
  ...(question.choices ?? []), ...(question.items ?? []).flat(), ...Object.values(question.notes ?? {}),
  ...(question.steps ?? []), question.model ?? '', ...(question.rubric ?? []).flat(), question.answer ?? '',
  question.figure ? JSON.stringify(question.figure) : '',
].join('\n')

const figureTypes = (figure) => {
  if (!figure) return []
  return [figure.type, ...(figure.items ?? []).filter((item) => item && typeof item === 'object' && !Array.isArray(item) && item.type).flatMap(figureTypes)].filter(Boolean)
}

/** 試験の科目ごとの、アプリの中身。 */
export function highCorpus(subject) {
  const books = EXAM_BOOKS[subject]
  const units = subjects.ALL_SUBJECT_UNITS.filter((unit) => books.includes(unit.book))
  const terms = units.flatMap((unit) => unit.terms)
  const questions = units.flatMap((unit) => unit.questions)
  const pointsText = normalize(units.flatMap((unit) => unit.points.map((point) => `${point.heading}\n${point.body}\n${point.figureNote ?? ''}\n${point.figure ? JSON.stringify(point.figure) : ''}`)).join('\n'))
  const practiced = normalize([
    ...terms.map((term) => [term.term, ...(term.accept ?? []), term.meaning, term.note ?? ''].join('\n')),
    ...questions.map(questionText),
  ].join('\n'))
  const figuresByUnit = new Map()
  for (const question of questions) {
    for (const type of figureTypes(question.figure)) {
      if (!figuresByUnit.has(question.unitId)) figuresByUnit.set(question.unitId, new Set())
      figuresByUnit.get(question.unitId).add(type)
    }
  }
  const numbers = questions.filter((question) => question.kind === 'number')
    .map((question) => ({ id: question.id, unitId: question.unitId, text: normalize(questionText(question)) }))
  return { unitIds: new Set(units.map((unit) => unit.id)), pointsText, practiced, figuresByUnit, numbers }
}

const hasMaterial = (corpus, units, material) => {
  const wanted = HIGH_MATERIAL_FIGURES[material]
  if (!wanted) return true
  return units.some((unitId) => wanted.some((type) => corpus.figuresByUnit.get(unitId)?.has(type)))
}

/** 要る語の組1つの、取れる割合と理由。 */
function keysCredit(keys, corpus) {
  const missing = keys.filter((key) => !corpus.practiced.includes(normalize(key)) && !corpus.pointsText.includes(normalize(key)))
  if (missing.length) return [0, `ない：${missing.join('・')}`]
  const onlyPoints = keys.filter((key) => !corpus.practiced.includes(normalize(key)))
  if (onlyPoints.length) return [0.5, `要点にあるだけで、語句・問題で問われない：${onlyPoints.join('・')}`]
  return [1, 'ある']
}

/** 1つの小問の取れる割合と、その理由。 */
export function highItemCredit(item, corpus) {
  const { form, keys = [], alt, material = 'none', units = [], calc } = item
  const sets = [keys, ...(alt ? [alt] : [])]
  const [credit, why] = sets.map((set) => keysCredit(set, corpus)).sort((a, b) => b[0] - a[0])[0]
  if (credit === 0) return [0, why]
  const parts = [[credit, why]]
  if (form === 'calc') {
    const key = normalize(calc ?? keys[0])
    const solving = corpus.numbers.find((question) => units.includes(question.unitId) && question.text.includes(key))
    parts.push(solving ? [1, `計算の問題 ${solving.id}`] : [0.25, `単元に「${calc}」を計算する問題がない`])
  }
  if (form === 'read' && HIGH_MATERIAL_FIGURES[material]) {
    parts.push(hasMaterial(corpus, units, material) ? [1, `単元に${material}の図の問題がある`] : [0.5, `単元（${units.join('・')}）に${material}の図の問題がない`])
  }
  const low = Math.min(...parts.map(([value]) => value))
  return [low, parts.filter(([value]) => value === low).map(([, reason]) => reason).join('／')]
}

export function scoreHighExam(exam, corpus = highCorpus(exam.subject)) {
  const rows = exam.items.map((item) => {
    const [credit, why] = highItemCredit(item, corpus)
    return { no: item.no, points: item.points, form: item.form, material: item.material, credit, score: item.points * credit, why }
  })
  const total = rows.reduce((sum, row) => sum + row.score, 0)
  return { total: Math.round(total * 10) / 10, rows }
}

export const highItemsFingerprint = (ledger) => createHash('sha256')
  .update(JSON.stringify(Object.fromEntries(Object.entries(ledger.exams).map(([id, exam]) => [id, exam.items]))))
  .digest('hex')

export function highScores(ledger = readHighScore()) {
  const corpora = {}
  return Object.fromEntries(Object.entries(ledger.exams).map(([id, exam]) => {
    corpora[exam.subject] ??= highCorpus(exam.subject)
    return [id, scoreHighExam(exam, corpora[exam.subject])]
  }))
}

/** 台帳の誤り（配点の合計・形・資料の型・単元）。 */
export function highLedgerProblems(ledger) {
  const problems = []
  for (const [id, exam] of Object.entries(ledger.exams)) {
    if (!EXAM_BOOKS[exam.subject]) { problems.push(`${id}: 科目 ${exam.subject}`); continue }
    const unitIds = highCorpus(exam.subject).unitIds
    const sum = exam.items.reduce((total, item) => total + item.points, 0)
    if (sum !== 100) problems.push(`${id}: 配点の合計が ${sum}点`)
    const seen = new Set()
    for (const item of exam.items) {
      if (seen.has(item.no)) problems.push(`${id} ${item.no}: 解答番号が重なる`)
      seen.add(item.no)
      if (!HIGH_FORMS.includes(item.form)) problems.push(`${id} ${item.no}: 形 ${item.form}`)
      if (!HIGH_MATERIALS.includes(item.material)) problems.push(`${id} ${item.no}: 資料の型 ${item.material}`)
      if (!item.units?.length || item.units.some((unitId) => !unitIds.has(unitId))) problems.push(`${id} ${item.no}: 単元 ${item.units}`)
      if (!item.keys?.length) problems.push(`${id} ${item.no}: 要る語がない`)
      if (!item.answer) problems.push(`${id} ${item.no}: 正解がない`)
      if (item.form === 'calc' && !item.calc) problems.push(`${id} ${item.no}: 計算の鍵がない`)
    }
  }
  return problems
}

/** 作業後に測った見込み点（measured）。満点でない小問は [小問, 配点, 取れる割合, 理由]。 */
export function highMeasuredRecord(scores) {
  return {
    scores: Object.fromEntries(Object.entries(scores).map(([id, score]) => [id, score.total])),
    misses: Object.fromEntries(Object.entries(scores).map(([id, score]) => [id, score.rows.filter((row) => row.credit < 1).map((row) => [row.no, row.points, row.credit, row.why])])),
  }
}

function main(args) {
  const path = args.includes('--fresh') ? HIGH_FRESH_PATH : HIGH_SCORE_PATH
  const ledger = readHighScore(path)
  const problems = highLedgerProblems(ledger)
  const fingerprint = highItemsFingerprint(ledger)
  const scores = highScores(ledger)
  // --only geo,jhs … 試験IDにその文字をふくむ回だけを見る（表示と --min）。台帳に押すものは全回のまま。
  const onlyAt = args.indexOf('--only')
  const only = onlyAt >= 0 ? args[onlyAt + 1].split(',') : null
  const shown = Object.entries(scores).filter(([id]) => !only || only.some((part) => id.includes(part)))
  if (args.includes('--stamp-baseline')) {
    if (ledger.baseline) problems.push('作業前の見込み点はもう押してある（押し直さない）')
    else {
      ledger.baseline = { fingerprint, scores: Object.fromEntries(Object.entries(scores).map(([id, score]) => [id, score.total])) }
      writeFileSync(path, `${JSON.stringify(ledger, null, 2)}\n`)
    }
  }
  if (args.includes('--stamp-measured')) {
    ledger.measured = { note: ledger.measured?.note ?? '', ...highMeasuredRecord(scores) }
    writeFileSync(path, `${JSON.stringify(ledger, null, 2)}\n`)
  }
  if (!ledger.baseline) problems.push('作業前の見込み点が台帳にない')
  else if (ledger.baseline.fingerprint !== fingerprint) problems.push('小問の中身が、作業前に押した指紋から変わっている')
  for (const [id, score] of shown) {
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
    for (const [id, score] of shown) if (score.total < min) problems.push(`${id}: ${score.total}点で ${min}点に届かない`)
  }
  for (const problem of problems) console.log(`❌ ${problem}`)
  if (problems.length) process.exitCode = 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2))
