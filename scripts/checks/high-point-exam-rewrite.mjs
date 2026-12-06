#!/usr/bin/env node
// 高校の6冊（社会4冊・物理・化学）の要点の本文を、共通テストの出方に合わせて書き直した記録の道具
// （依頼台帳 requests/2026-12-06-high-point-exam-rewrite.json）。
// 2026-12-06 利用者「要点の本文を共通テストの出方に合わせて書き直しなさい。」
//
//   台帳 docs/audits/high-point-exam-rewrite.json
//     before … 書き直す前の本文の指紋（単元ごとに要点の順）。書き直した本文は、これとちがうこと。
//     units  … 単元ごとに
//       items  … 「共通テストでの出方」（exam）に挙がった項目と、それを説明する要点の番号（1から）と本文の文
//       points … 要点ごとに、読んで確かめた本文の指紋（sha）と、
//                why（理由・しくみ・因果を書いた文）、tell（見分け方・比べ方・読み取りの手がかりを書いた文）
//   書き足した文（add）は本文に組み入れたので、6冊の要点に add は残さない。
//
//   node scripts/checks/high-point-exam-rewrite.mjs --check      … 全件を確かめる（食いちがいがあれば終了コード1）
//   node scripts/checks/high-point-exam-rewrite.mjs              … 冊ごとの済みの数と、食いちがいの例
//   node scripts/checks/high-point-exam-rewrite.mjs --items gtk-01 … 単元の exam から取り出した項目を並べる
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { ALL_SUBJECT_UNITS } from '../../src/data/subjects/index.js'
import { stop } from '../stop.mjs'

const ROOT = new URL('../../', import.meta.url)
export const REWRITE_PATH = new URL('docs/audits/high-point-exam-rewrite.json', ROOT)
export const REWRITE_BOOKS = Object.freeze(['geoSogo', 'hisSogo', 'geoTankyu', 'jhsTankyu', 'physics', 'chemistry'])
export const rewriteUnits = () => ALL_SUBJECT_UNITS.filter((unit) => REWRITE_BOOKS.includes(unit.book))

export const bodySha = (body) => createHash('sha256').update(String(body)).digest('hex').slice(0, 16)

/** exam の「共通テストでは、〈項目、項目、…〉が、…出題される」の項目。 */
export function examSegments(exam) {
  const match = String(exam).match(/^共通テストでは、(.+?)が、/) ?? String(exam).match(/^共通テストでは、(.+?)が(?:出題|問われ|よく)/)
  return match ? match[1].split('、').filter(Boolean) : null
}

/** 本文を「。」で区切った文（「。」をふくむ）。1字の語を隠す〖 〗は外して、画面で読む文にする。 */
export const sentencesOf = (body) => (String(body).replace(/[〖〗]/g, '').match(/[^。]+。/g) ?? []).map((text) => text.trim())

export const readRewrite = () => (existsSync(REWRITE_PATH)
  ? JSON.parse(readFileSync(REWRITE_PATH, 'utf8'))
  : { before: {}, units: {} })

/** 台帳と今の中身の食いちがい。 */
export function rewriteProblems(ledger = readRewrite()) {
  const problems = []
  for (const unit of rewriteUnits()) {
    const before = ledger.before?.[unit.id]
    if (!before || before.length !== unit.points.length) { problems.push(`${unit.id}: 書き直す前の本文の指紋が要点の数とそろわない`); continue }
    const entry = ledger.units?.[unit.id]
    if (!entry) { problems.push(`${unit.id}: まだ書き直していない`); continue }
    unit.points.forEach((point, index) => {
      const at = `${unit.id} 要点${index + 1}`
      const record = entry.points?.[index]
      if (!record) { problems.push(`${at}: 記録がない`); return }
      const sha = bodySha(point.body)
      if (sha === before[index]) problems.push(`${at}: 本文が書き直す前と同じ`)
      if (record.sha !== sha) problems.push(`${at}: 読んだあとに本文が変わった（読み直して記録を押し直す）`)
      const sentences = sentencesOf(point.body)
      for (const key of ['why', 'tell']) {
        if (!record[key]) problems.push(`${at}: ${key === 'why' ? '理由・因果' : '見分け方・比べ方'}の文が決まっていない`)
        else if (!sentences.includes(record[key])) problems.push(`${at}: ${key} の文「${record[key].slice(0, 20)}…」が本文の文にない`)
      }
      if (record.why && record.why === record.tell) problems.push(`${at}: why と tell が同じ文`)
      if (point.add.length) problems.push(`${at}: 書き足した文が ${point.add.length} 文残っている（本文に組み入れる）`)
    })
    if ((entry.points?.length ?? 0) !== unit.points.length) problems.push(`${unit.id}: 記録の数（${entry.points?.length ?? 0}）が要点の数（${unit.points.length}）とちがう`)
    const segments = examSegments(unit.exam)
    if (!segments) { problems.push(`${unit.id}: exam から項目を取り出せない`); continue }
    const items = entry.items ?? []
    for (const segment of segments) {
      if (!items.some((item) => item.item.includes(segment) || segment.includes(item.item))) problems.push(`${unit.id}: 出方の項目「${segment}」を説明する文が決まっていない`)
    }
    for (const item of items) {
      if (!unit.exam.includes(item.item)) problems.push(`${unit.id}: 項目「${item.item}」が exam にない`)
      const point = unit.points[item.point - 1]
      if (!point) problems.push(`${unit.id}: 項目「${item.item}」の要点 ${item.point} がない`)
      else if (!sentencesOf(point.body).includes(item.quote)) problems.push(`${unit.id}: 項目「${item.item}」の文「${String(item.quote).slice(0, 20)}…」が要点${item.point}の本文の文にない`)
    }
  }
  const ids = new Set(rewriteUnits().map((unit) => unit.id))
  for (const id of Object.keys(ledger.units ?? {})) if (!ids.has(id)) problems.push(`${id}: 台帳にあるが、単元がない`)
  return problems
}

function summary(ledger) {
  const rows = REWRITE_BOOKS.map((book) => {
    const units = rewriteUnits().filter((unit) => unit.book === book)
    const points = units.flatMap((unit) => unit.points.map((point, index) => ({ unit, point, index })))
    const done = points.filter(({ unit, point, index }) => ledger.units?.[unit.id]?.points?.[index]?.sha === bodySha(point.body)
      && bodySha(point.body) !== ledger.before?.[unit.id]?.[index]).length
    return `${book}: ${done}/${points.length} 要点`
  })
  return rows.join('\n')
}

function initBefore() {
  const ledger = readRewrite()
  if (Object.keys(ledger.before ?? {}).length) { console.log('書き直す前の指紋はもう記録してある（上書きしない）'); stop(1) }
  ledger.before = Object.fromEntries(rewriteUnits().map((unit) => [unit.id, unit.points.map((point) => bodySha(point.body))]))
  writeRewrite(ledger)
  console.log(`書き直す前の本文の指紋を ${rewriteUnits().length} 単元・${rewriteUnits().flatMap((unit) => unit.points).length} 要点で記録した`)
}

export function writeRewrite(ledger) {
  const out = {
    readMe: '高校の6冊（社会4冊・物理・化学）の要点の本文を、共通テストの出方に合わせて書き直した記録（requests/2026-12-06-high-point-exam-rewrite.json）。before は書き直す前の本文の指紋。units は単元ごとに、exam の項目を説明する要点と文（items）、要点ごとに読んだ本文の指紋（sha）と理由・因果の文（why）・見分け方の文（tell）。確かめは node scripts/checks/high-point-exam-rewrite.mjs --check。',
    rules: ledger.rules ?? [],
    before: ledger.before ?? {},
    units: Object.fromEntries(Object.entries(ledger.units ?? {}).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))),
  }
  writeFileSync(REWRITE_PATH, `${JSON.stringify(out, null, 2)}\n`)
}

function main() {
  const args = process.argv.slice(2)
  if (args[0] === '--init') { initBefore(); return }
  if (args[0] === '--items') {
    const unit = rewriteUnits().find((entry) => entry.id === args[1])
    if (!unit) { console.log(`単元 ${args[1]} がない`); stop(1) }
    console.log(unit.exam)
    for (const segment of examSegments(unit.exam) ?? []) console.log(`- ${segment}`)
    return
  }
  const ledger = readRewrite()
  const problems = rewriteProblems(ledger)
  console.log(summary(ledger))
  if (args[0] === '--check') {
    for (const problem of problems.slice(0, 40)) console.log(`❌ ${problem}`)
    if (problems.length) { console.log(`食いちがい ${problems.length} 件`); process.exitCode = 1 } else console.log('✅ 6冊の全要点を書き直し、出方の項目と問い方の文がそろっている')
    return
  }
  console.log(`食いちがい ${problems.length} 件`)
  for (const problem of problems.slice(0, 10)) console.log(`- ${problem}`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main()
