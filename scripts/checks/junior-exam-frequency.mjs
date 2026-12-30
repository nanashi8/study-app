#!/usr/bin/env node
// 公立高校入試と共通テスト（高校の社会）の全小問を単元ごとに数え、実力診断で弱点の単元を並べる順（src/data/subjects/examFrequency.js）を書き出す道具。
// 依頼台帳 requests/2026-12-27-junior-subject-diagnostic.json。テストは tests/junior-exam-frequency.test.mjs。
//
//   もとの記録（小問ごとに units を書いてある台帳）
//     社会28回 … junior-social-exam-units.json（22回）・junior-social-heldout2-score.json（6回）
//     理科35回 … junior-science-creation-items.json（22回）・junior-science-heldout-score.json（9回）・junior-science-heldout2-score.json（4回）
//     高校地理4回・高校歴史4回（令和7・8年度の共通テストの本試験と追試験）… high-common-test-score.json・high-common-test-fresh.json
//       依頼台帳 requests/2026-12-30-high-school-social-diagnostic.json
//   1つの小問が複数の単元にまたがるときは、どの単元にも1問と数える。
//
//   node scripts/checks/junior-exam-frequency.mjs          … 記録と書き出したファイルの食いちがいを並べる
//   node scripts/checks/junior-exam-frequency.mjs --write  … 数え直して書き出す
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { subjectDiagnosticUnits } from '../../src/lib/subjectDiagnostic.js'

const ROOT = new URL('../../', import.meta.url)
const OUTPUT = new URL('src/data/subjects/examFrequency.js', ROOT)

export const EXAM_UNIT_LEDGERS = Object.freeze({
  social: ['junior-social-exam-units', 'junior-social-heldout2-score'],
  science: ['junior-science-creation-items', 'junior-science-heldout-score', 'junior-science-heldout2-score'],
  highGeography: ['high-common-test-score', 'high-common-test-fresh'],
  highHistory: ['high-common-test-score', 'high-common-test-fresh'],
})

// 共通テストの台帳は理科の回もふくむので、この科目の回だけを数える。
const LEDGER_SUBJECT = Object.freeze({ highGeography: 'geography', highHistory: 'japaneseHistory' })

/** 診断の範囲の入試の全部。同じ入試が2つの台帳にあれば止める。 */
export function readExamUnits(subject) {
  const exams = new Map()
  for (const name of EXAM_UNIT_LEDGERS[subject]) {
    const ledger = JSON.parse(readFileSync(new URL(`docs/audits/${name}.json`, ROOT), 'utf8'))
    for (const [id, exam] of Object.entries(ledger.exams)) {
      if (LEDGER_SUBJECT[subject] && exam.subject !== LEDGER_SUBJECT[subject]) continue
      const key = id.replace(/-(sha|ri)$/, '')
      if (exams.has(key)) throw new Error(`${subject} の入試 ${key} が2つの台帳にある`)
      exams.set(key, exam)
    }
  }
  return exams
}

/** 単元を書いていない・ない単元を書いた小問、番号の重なり。空なら全小問に単元がある。 */
export function examUnitProblems(subject) {
  const known = new Set(subjectDiagnosticUnits(subject).map((unit) => unit.id))
  const problems = []
  for (const [id, exam] of readExamUnits(subject)) {
    const seen = new Set()
    for (const item of exam.items) {
      const label = `${subject} ${id} ${item.no}`
      if (seen.has(item.no)) problems.push(`${label}：番号が重なっている`)
      seen.add(item.no)
      if (!Array.isArray(item.units)) problems.push(`${label}：単元を書いていない`)
      else if (!item.units.length && !item.why?.trim()) problems.push(`${label}：単元が空なのに理由がない`)
      else if (new Set(item.units).size !== item.units.length) problems.push(`${label}：同じ単元を2回書いている`)
      for (const unit of item.units ?? []) if (!known.has(unit)) problems.push(`${label}：ない単元 ${unit}`)
    }
  }
  return problems
}

export function countExamFrequency(subject) {
  const counts = Object.fromEntries(subjectDiagnosticUnits(subject).map((unit) => [unit.id, 0]))
  for (const exam of readExamUnits(subject).values()) {
    for (const item of exam.items) for (const unit of item.units) counts[unit] += 1
  }
  return counts
}

export function examFrequencySource() {
  const lines = Object.keys(EXAM_UNIT_LEDGERS).map((subject) => {
    const rows = Object.entries(countExamFrequency(subject)).map(([id, count]) => `    '${id}': ${count},`)
    return `  ${subject}: Object.freeze({\n${rows.join('\n')}\n  }),`
  })
  return `// 公立高校入試（中学の単元）と共通テスト（高校の社会の単元）で、単元ごとに問われた小問の数。実力診断が、弱点の単元を入試によく出る順に並べる。
// 手で直さず、node scripts/checks/junior-exam-frequency.mjs --write で書き出す。
export const EXAM_FREQUENCY = Object.freeze({
${lines.join('\n')}
})
`
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = Object.keys(EXAM_UNIT_LEDGERS).flatMap(examUnitProblems)
  for (const problem of problems) console.log(problem)
  if (!problems.length && process.argv.includes('--write')) writeFileSync(OUTPUT, examFrequencySource())
  for (const subject of Object.keys(EXAM_UNIT_LEDGERS)) {
    const exams = [...readExamUnits(subject).values()]
    console.log(`${subject}：入試${exams.length}回・小問${exams.reduce((sum, exam) => sum + exam.items.length, 0)}`)
  }
  if (problems.length) process.exitCode = 1
}
