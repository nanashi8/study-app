#!/usr/bin/env node
// 数学の入試の計算（src/data/math-calc）の全問を、出どころの入試の小問と照らして1問ずつ読んだ記録
// （docs/audits/math-calc-review.json）の道具。依頼台帳 requests/2026-12-11-math-calc-from-exams.json の calc-read。
// テストは tests/math-calc-drill.test.mjs。
//
//   読むこと：問題が出どころの小問の数・式のままか（docs/audits/math-calc-basis.json）、正しい一手がその段で
//   ふつうに選ぶ一手か、考え方が一手の理由になっているか、誤りの一手が本当にまちがいで（遠回りの正しい計算でない）、
//   説明がその誤りの出どころと合うか、言葉がその学年の生徒に読めるか。
//
//   node scripts/checks/math-calc-review.mjs                          … 記録と今の中身の食いちがいを並べる
//   node scripts/checks/math-calc-review.mjs --stamp mc-pn-01 mc-pn-02 … 読み直した問題の指紋を押す
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { MATH_CALC_PROBLEMS } from '../../src/data/math-calc.js'

const ROOT = new URL('../../', import.meta.url)
export const CALC_REVIEW_PATH = new URL('docs/audits/math-calc-review.json', ROOT)

/** 問題の指紋。問題文・式・答え・段（一手・考え方・式・誤りの一手・確かめ）のどれかが変わると変わる。 */
export const calcFingerprint = (problem) => createHash('sha256').update(JSON.stringify(problem)).digest('hex')

export const readCalcReview = () => (existsSync(CALC_REVIEW_PATH)
  ? JSON.parse(readFileSync(CALC_REVIEW_PATH, 'utf8'))
  : { problems: {}, fixes: [] })

export function calcReviewProblems(ledger = readCalcReview()) {
  const problems = []
  for (const problem of MATH_CALC_PROBLEMS) {
    const recorded = ledger.problems?.[problem.id]
    if (!recorded) problems.push(`${problem.id}: 読んだ記録がない`)
    else if (recorded !== calcFingerprint(problem)) problems.push(`${problem.id}: 読んだあとに変わった（読み直して --stamp ${problem.id}）`)
  }
  const ids = new Set(MATH_CALC_PROBLEMS.map((problem) => problem.id))
  for (const id of Object.keys(ledger.problems ?? {})) if (!ids.has(id)) problems.push(`${id}: 記録にあるが、問題がない`)
  for (const [index, fix] of (ledger.fixes ?? []).entries()) {
    if (!ids.has(fix.problem) || !fix.what?.trim() || !fix.fix?.trim()) problems.push(`fixes[${index}]: problem・what（見つけたこと）・fix（直し方）がそろっていない`)
  }
  return problems
}

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
  const ledger = readCalcReview()
  const stampAt = process.argv.indexOf('--stamp')
  if (stampAt > 0) {
    ledger.readMe = '数学の入試の計算の全問を、出どころの入試の小問（docs/audits/math-calc-basis.json）と照らして1問ずつ読んだ記録。problems は問題ごとの中身の指紋、fixes は読んで直したこと。中身を変えたら読み直して node scripts/checks/math-calc-review.mjs --stamp <問題ID>。'
    ledger.problems ??= {}
    ledger.fixes ??= []
    const byId = new Map(MATH_CALC_PROBLEMS.map((problem) => [problem.id, problem]))
    for (const id of process.argv.slice(stampAt + 1).filter((arg) => !arg.startsWith('--'))) {
      const problem = byId.get(id)
      if (!problem) throw new Error(`問題がない: ${id}`)
      ledger.problems[id] = calcFingerprint(problem)
    }
    ledger.problems = Object.fromEntries(MATH_CALC_PROBLEMS.filter((problem) => ledger.problems[problem.id]).map((problem) => [problem.id, ledger.problems[problem.id]]))
    writeFileSync(CALC_REVIEW_PATH, `${JSON.stringify(ledger, null, 2)}\n`)
    console.log(`押した記録 ${Object.keys(ledger.problems).length}問`)
  } else {
    const problems = calcReviewProblems(ledger)
    for (const problem of problems) console.log(problem)
    console.log(problems.length ? `食いちがい ${problems.length}件` : `${MATH_CALC_PROBLEMS.length}問すべて読んだ記録と一致`)
    if (problems.length) process.exitCode = 1
  }
}
