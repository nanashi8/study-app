#!/usr/bin/env node
// 社会・理科の選ぶ問題で、問いが求めるもの（人物・場所・年・数・制度など）と、正解・誤りの選択肢の種類がそろっているかを
// 1問ずつ読んで確かめた記録（docs/audits/subject-choice-match.json）の道具。
// 依頼台帳 requests/2026-12-02-choice-match-science-100.json の choice-match-all。テストは tests/subject-choice-match.test.mjs。
//
//   questions … 読んだときの問い・選択肢・正解の指紋。変えたら読み直して --stamp <単元ID か 問題ID> で押し直す。
//   fixes     … 読んで見つけて直した組み合わせの誤り（問題ID・どこがおかしかったか・外した選択肢・入れた選択肢）。
//
//   node scripts/checks/subject-choice-match.mjs                 … 記録と中身の食いちがいと、くり返しやすい型を並べる
//   node scripts/checks/subject-choice-match.mjs --stamp geo-01  … 読み直した単元（または問題）の指紋を押し直す
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { ALL_SUBJECT_QUESTIONS, ALL_SUBJECT_TERMS, termKind } from '../../src/data/subjects/index.js'
import { stop } from '../stop.mjs'

const ROOT = new URL('../../', import.meta.url)
export const CHOICE_MATCH_LEDGER_PATH = new URL('docs/audits/subject-choice-match.json', ROOT)

export const choiceQuestions = () => ALL_SUBJECT_QUESTIONS.filter((question) => question.kind === 'choice')

/** 選ぶ問題の指紋。問い・選択肢・正解が1字でも変わると変わる。 */
export const choiceFingerprint = (question) => createHash('sha256').update(JSON.stringify([question.text, question.choices, question.answer])).digest('hex')

export const readChoiceMatchLedger = () => (existsSync(CHOICE_MATCH_LEDGER_PATH)
  ? JSON.parse(readFileSync(CHOICE_MATCH_LEDGER_PATH, 'utf8'))
  : { questions: {}, fixes: [] })

// 読んで見つけた誤りのうち、機械でくり返しを止められる型。
// ない語（作った誤りの選択肢で、実在しない用語）。見つけたら選択肢にしない。
export const NONEXISTENT_TERMS = Object.freeze(['Oターン', '外助', '中世化', '独立政府', '160世紀'])

const termKinds = (() => {
  const map = new Map()
  for (const term of ALL_SUBJECT_TERMS) {
    const key = `${term.subject}:${term.term}`
    if (!map.has(key)) map.set(key, termKind(term))
  }
  return map
})()

// 人を表す語句の種類（2026-12-09 に語句の種類を細かく分けたので、人物・役職・人々のほか、身分・民族・一族・使節や軍・商人・裁判にかかわる人も人）。
const PEOPLE_KINDS = Object.freeze(['person', 'post', 'group', 'status', 'ethnic', 'clan', 'mission', 'merchant', 'court-role'])

/** くり返しやすい組み合わせの誤りの型。どれも、読んで見つけた誤りから作った。 */
export function choicePatternProblems(questions = choiceQuestions()) {
  const problems = []
  for (const question of questions) {
    const where = `${question.id}「${question.text.replace(/\s+/g, '').slice(-28)}」`
    // 「その他」は特定のものを指さないので、「どれか」の選択肢にしない（グラフの「その他」の行を選択肢にしていた）。
    if (question.choices.includes('その他')) problems.push(`${where}: 選択肢に「その他」がある`)
    // 「〜」の次を問うのに、その「〜」そのものを選択肢にしない。
    const step = question.text.match(/「([^」]+)」の次/)
    if (step && question.choices.includes(step[1])) problems.push(`${where}: 「${step[1]}」の次を問うのに、選択肢に「${step[1]}」がある`)
    // 人を問う（だれか）のに、人物・役職・人々でない語句を選択肢にしない。
    if (/(だれ|誰)か。?$/.test(question.text.replace(/\s+/g, ''))) {
      for (const choice of question.choices) {
        const kind = termKinds.get(`${question.subject}:${choice.replace(/（[^）]*）/g, '')}`)
        if (kind && !PEOPLE_KINDS.includes(kind)) problems.push(`${where}: 人を問うのに、選択肢「${choice}」は人でない`)
      }
    }
    // 年や日付の選択肢で、一方が他方をふくむ（「1945年」と「1945年12月」）と、どちらも正しくなる。
    for (const a of question.choices) {
      for (const b of question.choices) {
        if (a !== b && /^[0-9]/.test(a) && b.startsWith(a) && /^[0-9]*[月日]/.test(b.slice(a.length))) problems.push(`${where}: 選択肢「${a}」が「${b}」をふくむ`)
      }
    }
    for (const choice of question.choices) if (NONEXISTENT_TERMS.includes(choice)) problems.push(`${where}: 選択肢「${choice}」はない語`)
  }
  return problems
}

/** 記録と今の選ぶ問題の食いちがい。空なら、全問が読んで確かめたときのまま。 */
export function choiceMatchLedgerProblems(ledger = readChoiceMatchLedger()) {
  const problems = []
  const ids = new Set()
  for (const question of choiceQuestions()) {
    ids.add(question.id)
    const recorded = ledger.questions?.[question.id]
    if (!recorded) problems.push(`${question.id}: 問いと選択肢の組み合わせを読んだ記録がない`)
    else if (recorded !== choiceFingerprint(question)) problems.push(`${question.id}: 読んだあとに問い・選択肢・正解が変わった（読み直して --stamp ${question.unitId}）`)
  }
  for (const id of Object.keys(ledger.questions ?? {})) if (!ids.has(id)) problems.push(`${id}: 記録にあるが、選ぶ問題がない`)
  return problems
}

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
  const at = process.argv.indexOf('--stamp')
  if (at >= 0) {
    const targets = process.argv.slice(at + 1)
    if (!targets.length) {
      console.log('--stamp のあとに、読んだ単元IDか問題IDを書く')
      stop(1)
    }
    const ledger = readChoiceMatchLedger()
    let stamped = 0
    for (const question of choiceQuestions()) {
      if (!targets.includes(question.unitId) && !targets.includes(question.id)) continue
      ledger.questions[question.id] = choiceFingerprint(question)
      stamped += 1
    }
    ledger.questions = Object.fromEntries(Object.entries(ledger.questions).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })))
    writeFileSync(CHOICE_MATCH_LEDGER_PATH, `${JSON.stringify(ledger, null, 2)}\n`)
    console.log(`押した: ${stamped}問`)
  } else {
    const problems = [...choiceMatchLedgerProblems(), ...choicePatternProblems()]
    for (const problem of problems.slice(0, 30)) console.log(`  - ${problem}`)
    console.log(problems.length ? `❌ ${problems.length}件` : `✅ 社会・理科の選ぶ問題 ${choiceQuestions().length}問の問いと選択肢の組み合わせが、読んで確かめた記録と一致`)
    process.exitCode = problems.length ? 1 : 0
  }
}
