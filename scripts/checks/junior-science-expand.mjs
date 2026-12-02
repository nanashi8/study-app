#!/usr/bin/env node
// 中学の理科を、入試で問われる形（用語を書く・資料や実験の結果を読む・計算する・式を書く・文で書く）で広げたかを確かめる。
// 依頼台帳 requests/2026-12-02-choice-match-science-100.json の science-expand。台帳 docs/audits/junior-science-creation-items.json は、
// 問題作りに使った入試の理科22回の全小問（形・要る語・単元）。この道具は次を確かめる。
//   小問ごと … 要る語がすべてアプリ（中学の理科の語句・要点・問題）にある。
//              語句を書く小問は、要る語がどれも語句にあり書いて答えられる。
//              文で書く小問は、単元に、要る語をすべてふくむ文で書く問題がある。
//              計算の小問は、単元に数を答える問題がある。式を書く小問は、単元に式を組み立てる問題がある。
//              作図の小問は、アプリが線を引かせないので、要る語があることだけを確かめる。
//   単元ごと … 全44単元に、文で書く問題・数を答える問題（計算のある単元）・図を読む問題が SCIENCE_UNIT_MINIMUMS 以上ある。
//
//   node scripts/checks/junior-science-expand.mjs            … 足りないものを並べる
//   node scripts/checks/junior-science-expand.mjs --units    … 単元ごとの数も出す
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import * as subjects from '../../src/data/subjects/index.js'
import { scienceCorpus } from './junior-science-heldout.mjs'

const ROOT = new URL('../../', import.meta.url)
export const CREATION_ITEMS_PATH = new URL('docs/audits/junior-science-creation-items.json', ROOT)
const SCIENCE_BOOKS = ['science1', 'science2', 'science3']

/** 単元ごとに置く問題の数の下限。 */
export const SCIENCE_UNIT_MINIMUMS = Object.freeze({ written: 5, figure: 3 })
/** 計算がない単元（数を答える問題を置かない）。 */
export const SCIENCE_NO_CALC_UNITS = Object.freeze(['sc1-02', 'sc1-03', 'sc2-06', 'sc2-13', 'sc3-06', 'sc3-13', 'sc3-14', 'sc3-15', 'sc3-16'])

export const readCreationItems = () => JSON.parse(readFileSync(CREATION_ITEMS_PATH, 'utf8'))

const normalize = (text) => String(text ?? '').normalize('NFKC').replace(/\s+/g, '')

export function scienceUnits() {
  return subjects.ALL_SUBJECT_UNITS.filter((unit) => SCIENCE_BOOKS.includes(unit.book))
}

/** 問題作りに使った入試の小問で、まだ足りないもの。 */
export function creationItemProblems(ledger = readCreationItems(), corpus = scienceCorpus()) {
  const problems = []
  const unitIds = new Set(scienceUnits().map((unit) => unit.id))
  for (const [examId, exam] of Object.entries(ledger.exams)) {
    for (const item of exam.items) {
      const where = `${examId} ${item.no}`
      if (!item.keys?.length) problems.push(`${where}: 要る語がない`)
      if (!item.units?.length || item.units.some((unitId) => !unitIds.has(unitId))) problems.push(`${where}: 単元 ${item.units}`)
      const missing = item.keys.filter((key) => !corpus.text.includes(normalize(key)))
      if (missing.length) {
        problems.push(`${where}: 話題がアプリにない：${missing.join('・')}`)
        continue
      }
      if (item.form === 'term') {
        const notTerm = item.keys.filter((key) => !corpus.termNames.has(normalize(key)))
        if (notTerm.length) problems.push(`${where}: 語句にない：${notTerm.join('・')}`)
        else if (!corpus.canWrite) problems.push(`${where}: 理科の語句を書いて答えられない`)
      }
      if (item.form === 'written' && !corpus.written.some((question) => item.units.includes(question.unitId) && item.keys.every((key) => question.text.includes(normalize(key))))) {
        problems.push(`${where}: 単元（${item.units.join('・')}）に「${item.keys.join('・')}」をふくむ文で書く問題がない`)
      }
      if (item.form === 'calc' && !corpus.numbers.some((question) => item.units.includes(question.unitId))) {
        problems.push(`${where}: 単元（${item.units.join('・')}）に数を答える問題がない`)
      }
      if (item.form === 'equation' && !corpus.equations.some((question) => item.units.includes(question.unitId))) {
        problems.push(`${where}: 単元（${item.units.join('・')}）に式を組み立てる問題がない`)
      }
    }
  }
  return problems
}

/** 単元ごとの問題の数。 */
export function scienceUnitCounts() {
  return scienceUnits().map((unit) => ({
    id: unit.id,
    written: unit.questions.filter((question) => question.kind === 'written').length,
    number: unit.questions.filter((question) => question.kind === 'number').length,
    figure: unit.questions.filter((question) => question.figure).length,
    terms: unit.terms.length,
  }))
}

export function scienceUnitProblems(counts = scienceUnitCounts()) {
  const problems = []
  for (const row of counts) {
    if (row.written < SCIENCE_UNIT_MINIMUMS.written) problems.push(`${row.id}: 文で書く問題 ${row.written}問（${SCIENCE_UNIT_MINIMUMS.written}問以上）`)
    if (row.figure < SCIENCE_UNIT_MINIMUMS.figure) problems.push(`${row.id}: 図を読む問題 ${row.figure}問（${SCIENCE_UNIT_MINIMUMS.figure}問以上）`)
    if (!SCIENCE_NO_CALC_UNITS.includes(row.id) && row.number < 1) problems.push(`${row.id}: 数を答える問題がない`)
  }
  if (!subjects.TERM_WRITE_SUBJECTS.includes('science')) problems.push('理科の語句を書いて答えられない')
  return problems
}

function main(args) {
  const counts = scienceUnitCounts()
  if (args.includes('--units')) for (const row of counts) console.log(`${row.id} 語句${row.terms} 書く${row.written} 数${row.number} 図${row.figure}`)
  const problems = [...creationItemProblems(), ...scienceUnitProblems(counts)]
  for (const problem of problems) console.log(`  - ${problem}`)
  const items = Object.values(readCreationItems().exams).reduce((sum, exam) => sum + exam.items.length, 0)
  console.log(problems.length ? `❌ ${problems.length}件` : `✅ 作りに使った入試の理科 ${items}小問と全${counts.length}単元がそろっている`)
  if (problems.length) process.exitCode = 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2))
