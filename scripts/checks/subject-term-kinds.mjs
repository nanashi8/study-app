#!/usr/bin/env node
// 社会・理科の語句の種類（src/data/subjects/termKinds.js）を1語ずつ読んで決めた記録
// （docs/audits/subject-term-kinds.json）の道具。依頼台帳 requests/2026-12-01-term-quiz-same-kind.json の term-kinds-all。
// テストは tests/subject-term-kinds.test.mjs。
//
//   語句テストの誤りの選択肢は、正解と同じ種類の語句から選ぶ。種類をまちがえると、人物の問題に人物でない選択肢が出る。
//   sha256 は種類を決めたときの語句・説明・種類の指紋。語句を足したり変えたりしたら、termKinds.js に種類を書き、
//   読んで確かめてから --stamp で押し直す。
//
//   node scripts/checks/subject-term-kinds.mjs                    … 記録と中身の食いちがいを並べる
//   node scripts/checks/subject-term-kinds.mjs --stamp geo-01     … 読んだ単元（または語句ID）の指紋を押し直す
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { ALL_SUBJECT_TERMS } from '../../src/data/subjects/index.js'
import { TERM_KINDS, TERM_KIND_LABELS } from '../../src/data/subjects/termKinds.js'
import { stop } from '../stop.mjs'

const ROOT = new URL('../../', import.meta.url)
export const TERM_KINDS_LEDGER_PATH = new URL('docs/audits/subject-term-kinds.json', ROOT)

/** 語句の種類の指紋。語句・説明・種類が1字でも変わると変わる。 */
export const termKindFingerprint = (term) => createHash('sha256').update(JSON.stringify([term.term, term.meaning, TERM_KINDS[term.id] ?? null])).digest('hex')

export const readTermKindsLedger = () => (existsSync(TERM_KINDS_LEDGER_PATH)
  ? JSON.parse(readFileSync(TERM_KINDS_LEDGER_PATH, 'utf8'))
  : { terms: {} })

/** 記録と今の語句・種類の食いちがい。空なら、全語句の種類が読んで決めたときのまま。 */
export function termKindsProblems(ledger = readTermKindsLedger()) {
  const problems = []
  const ids = new Set()
  for (const term of ALL_SUBJECT_TERMS) {
    ids.add(term.id)
    const kind = TERM_KINDS[term.id]
    if (!kind) problems.push(`${term.id}（${term.term}）: 種類が決まっていない（termKinds.js に書く）`)
    else if (!TERM_KIND_LABELS[kind]) problems.push(`${term.id}（${term.term}）: 種類「${kind}」が TERM_KIND_LABELS にない`)
    const recorded = ledger.terms?.[term.id]
    if (!recorded) problems.push(`${term.id}（${term.term}）: 種類を読んで決めた記録がない`)
    else if (recorded !== termKindFingerprint(term)) problems.push(`${term.id}（${term.term}）: 種類を決めたあとに語句・説明・種類が変わった（読んで --stamp ${term.unitId}）`)
  }
  for (const id of Object.keys(TERM_KINDS)) if (!ids.has(id)) problems.push(`${id}: termKinds.js にあるが、語句がない`)
  for (const id of Object.keys(ledger.terms ?? {})) if (!ids.has(id)) problems.push(`${id}: 記録にあるが、語句がない`)
  return problems
}

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
  const at = process.argv.indexOf('--stamp')
  if (at >= 0) {
    const targets = process.argv.slice(at + 1)
    if (!targets.length) {
      console.log('--stamp のあとに、読んだ単元IDか語句IDを書く')
      stop(1)
    }
    const ledger = readTermKindsLedger()
    ledger.readMe ??= '社会・理科の語句の種類（src/data/subjects/termKinds.js）を1語ずつ読んで決めた記録。値は語句・説明・種類の指紋。'
    let stamped = 0
    for (const term of ALL_SUBJECT_TERMS) {
      if (!targets.includes(term.unitId) && !targets.includes(term.id)) continue
      ledger.terms[term.id] = termKindFingerprint(term)
      stamped += 1
    }
    ledger.terms = Object.fromEntries(Object.entries(ledger.terms).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })))
    writeFileSync(TERM_KINDS_LEDGER_PATH, `${JSON.stringify(ledger, null, 2)}\n`)
    console.log(`押した: ${stamped}語`)
  } else {
    const problems = termKindsProblems()
    for (const problem of problems.slice(0, 30)) console.log(`  - ${problem}`)
    console.log(problems.length ? `❌ ${problems.length}件` : `✅ 社会・理科の語句 ${ALL_SUBJECT_TERMS.length}語の種類が、読んで決めた記録と一致`)
    process.exitCode = problems.length ? 1 : 0
  }
}
