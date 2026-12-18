// 中学・高校の社会・理科の図が、分かりにくくないか（表現が乏しくないか）を1枚ずつ見た台帳を確かめる
// （依頼台帳 requests/2026-12-18-subject-figure-clarity.json）。
// 2026-12-18 利用者「中学高校社会理科の図の表現度が低く分かりづらいものについて改善しなさい。」
//
//   node scripts/checks/subject-figure-clarity.mjs                 … 全図が台帳にあり、分かりにくいまま残る図がないかを確かめる
//   node scripts/checks/subject-figure-clarity.mjs --list          … 分かりにくいまま残る図の一覧
//   node scripts/checks/subject-figure-clarity.mjs --stamp <場所…> … 描いて見直した図（要点・問題の場所、例 phy-04-p1）を「分かりやすい」と押す
//                                                                   （--note "直したこと" で、直した内容を残す）
//
// 台帳 docs/audits/subject-figure-clarity.json の figures は、図の指紋（中身の JSON）ごとの判定。
//   verdict: 'ok' … 描いて見て分かりやすい（how: 'eye' 目で見た / 'machine' 文の図で、はみ出し・空の機械の確かめと見本）
//   verdict: 'weak' … 分かりにくい。reason に理由。直したら描いて見直し、--stamp で ok にする（improved に直したことを残す）
// 図の中身を変えると指紋が変わり、台帳にない図として止まる。描いて見てから --stamp する（見ずに押さない）。
// 描いて見る道具は figshot.local/（gitignore）の shoot.mjs（図を並べて撮る）・metrics.mjs（文字の重なり・はみ出しを測る）。
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { ALL_SUBJECT_UNITS } from '../../src/data/subjects/index.js'
import { figureFingerprint } from './social-figure-check.mjs'

const ROOT = path.resolve(import.meta.dirname, '../..')
export const CLARITY_LEDGER = path.join(ROOT, 'docs/audits/subject-figure-clarity.json')

/** 社会・理科の全部の図（要点の図・問題の図・図の組の中の図）。同じ図は1つにまとめ、使われる場所（where）を並べる。 */
export function subjectFigures(units = ALL_SUBJECT_UNITS) {
  const all = new Map()
  const add = (unit, where, figure) => {
    if (!figure) return
    const parts = figure.figures ?? (figure.type === 'set' ? figure.items : null)
    if (parts) {
      parts.forEach((part, index) => add(unit, `${where}.${index + 1}`, part))
      return
    }
    const key = figureFingerprint(figure)
    if (!all.has(key)) all.set(key, { key, type: figure.type, subject: unit.subject, where: [], figure })
    all.get(key).where.push(where)
  }
  for (const unit of units) {
    ;(unit.points ?? []).forEach((point, index) => add(unit, `${unit.id}-p${index + 1}`, point.figure))
    for (const question of unit.questions ?? []) add(unit, question.id, question.figure)
  }
  return [...all.values()]
}

export const readClarityLedger = () => JSON.parse(readFileSync(CLARITY_LEDGER, 'utf8'))

/** 台帳にない図・分かりにくいまま残る図。 */
export function clarityProblems(figures = subjectFigures(), ledger = readClarityLedger()) {
  const problems = []
  for (const item of figures) {
    const entry = ledger.figures[item.key]
    const at = `${item.where.join('・')}［${item.type}］`
    if (!entry) problems.push(`${at} の図が台帳にない（描いて見てから --stamp する）`)
    else if (entry.verdict !== 'ok') problems.push(`${at} が分かりにくいまま：${entry.reason}`)
  }
  return problems
}

function stamp(places, note) {
  const ledger = readClarityLedger()
  const figures = subjectFigures()
  const wanted = new Set(places)
  const hit = figures.filter((item) => item.where.some((where) => wanted.has(where) || wanted.has(where.replace(/\.\d+$/, ''))))
  const found = new Set(hit.flatMap((item) => item.where.flatMap((where) => [where, where.replace(/\.\d+$/, '')])))
  const missing = places.filter((place) => !found.has(place))
  if (missing.length) throw new Error(`図が見つからない場所：${missing.join('・')}`)
  const byWhere = new Map(Object.entries(ledger.figures).map(([key, entry]) => [entry.where, key]))
  for (const item of hit) {
    const before = ledger.figures[item.key] ?? ledger.figures[byWhere.get(item.where[0])]
    if (before?.verdict === 'weak') {
      ledger.improved.push({ where: item.where[0], type: item.type, reason: before?.reason ?? '', note: note ?? '' })
    }
    ledger.figures[item.key] = { where: item.where[0], type: item.type, verdict: 'ok', how: 'eye' }
  }
  // 中身を変えて指紋が変わった図の古い判定は消す（今の図にない指紋は残さない）
  const current = new Set(figures.map((item) => item.key))
  for (const key of Object.keys(ledger.figures)) if (!current.has(key)) delete ledger.figures[key]
  writeLedger(ledger)
  return hit.length
}

export function writeLedger(ledger) {
  const entries = Object.entries(ledger.figures).sort(([, a], [, b]) => a.where.localeCompare(b.where))
  const figures = Object.fromEntries(entries)
  const counts = { all: entries.length, ok: entries.filter(([, e]) => e.verdict === 'ok').length, weak: entries.filter(([, e]) => e.verdict === 'weak').length }
  writeFileSync(CLARITY_LEDGER, `${JSON.stringify({ ...ledger, counts, figures }, null, 1)}\n`)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2)
  if (args[0] === '--stamp') {
    const noteAt = args.indexOf('--note')
    const note = noteAt >= 0 ? args[noteAt + 1] : null
    const places = args.slice(1, noteAt >= 0 ? noteAt : undefined)
    console.log(`台帳に ${stamp(places, note)} 枚を「分かりやすい」と押した → ${path.relative(ROOT, CLARITY_LEDGER)}`)
  } else {
    const figures = subjectFigures()
    const problems = clarityProblems(figures)
    if (args[0] === '--list') for (const problem of problems) console.log(problem)
    else for (const problem of problems.slice(0, 40)) console.log(`❌ ${problem}`)
    console.log(`社会・理科の図 ${figures.length}枚（同じ図はまとめた数）・分かりにくいまま／台帳にない ${problems.length}枚`)
    process.exitCode = problems.length ? 1 : 0
  }
}
