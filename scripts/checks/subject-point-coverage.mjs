#!/usr/bin/env node
// 中学の社会・理科の要点が、全問題の答えと全重要語句を網羅し、黒塗りで隠すかの記録の道具
// （依頼台帳 requests/2026-12-03-subject-point-blackout.json。テストは tests/subject-point-coverage.test.mjs）。
//
//   台帳 docs/audits/subject-point-coverage.json の questions は、問題ごとに、答えを書いた要点の文と指紋。
//     at … 「要点の番号.b」（本文）か「要点の番号.書き足した文の番号」（どちらも1から）
//     sha … 問題（問い・答え・選択肢・観点など）と、その文の指紋。どちらかが変われば読み直す。
//   書き足した文と本文で隠す語句は src/data/subjects/pointNotes*.js。
//
//   node scripts/checks/subject-point-coverage.mjs                  … 食いちがいと、単元ごとの残りの数
//   node scripts/checks/subject-point-coverage.mjs --unit geo-01    … 単元の要点・まだ出ない語句・まだ網羅していない問題を並べる
//   node scripts/checks/subject-point-coverage.mjs --auto geo-01    … 答えが隠す語句として文に出る問題を、その文に結ぶ（読んだ単元だけ）
//   node scripts/checks/subject-point-coverage.mjs --set geo-01-q03 2.4 [geo-01-q07 3.b …]  … 読んで決めた文に結ぶ
//   node scripts/checks/subject-point-coverage.mjs --restamp geo-01 … 読み直した単元の指紋を押し直す
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { ALL_SUBJECT_UNITS } from '../../src/data/subjects/index.js'
import { hiddenPhrases, plainPointText } from '../../src/lib/subjectPointMask.js'
import { stop } from '../stop.mjs'

const ROOT = new URL('../../', import.meta.url)
export const POINT_COVERAGE_PATH = new URL('docs/audits/subject-point-coverage.json', ROOT)
export const JUNIOR_BOOKS = Object.freeze(['geography', 'history', 'civics', 'science1', 'science2', 'science3'])

export const juniorUnits = () => ALL_SUBJECT_UNITS.filter((unit) => JUNIOR_BOOKS.includes(unit.book))
export const juniorQuestions = () => juniorUnits().flatMap((unit) => unit.questions)
export const juniorTerms = () => juniorUnits().flatMap((unit) => unit.terms)
// 高校の冊で、要点が全問題・全語句を網羅する冊（requests/2026-12-04-high-school-common-test-100.json の blackout-coverage）。
export const HIGH_COVERAGE_BOOKS = Object.freeze(['physics', 'chemistry', 'geoSogo', 'hisSogo', 'geoTankyu', 'jhsTankyu'])
export const highCoverageUnits = () => ALL_SUBJECT_UNITS.filter((unit) => HIGH_COVERAGE_BOOKS.includes(unit.book))
/** 要点が全問題・全語句を網羅することを確かめる単元（中学の全冊と、高校の HIGH_COVERAGE_BOOKS）。 */
export const coverageUnits = () => [...juniorUnits(), ...highCoverageUnits()]
export const coverageQuestions = () => coverageUnits().flatMap((unit) => unit.questions)
export const coverageTerms = () => coverageUnits().flatMap((unit) => unit.terms)

export const readPointCoverage = () => (existsSync(POINT_COVERAGE_PATH)
  ? JSON.parse(readFileSync(POINT_COVERAGE_PATH, 'utf8'))
  : { questions: {} })

const termNames = (unit) => unit.terms.map((term) => term.term)
const normalize = (text) => String(text ?? '').normalize('NFKC').replace(/（[^）]*）/g, '').replace(/\s+/g, '')

/** 要点の文の一覧：{ at, text, marks }。 */
export function pointLines(unit) {
  return unit.points.flatMap((point, index) => [
    { at: `${index + 1}.b`, text: point.body, marks: point.marks, show: point.show },
    ...point.add.map((line, at) => ({ at: `${index + 1}.${at + 1}`, text: line, marks: [], show: point.show })),
  ])
}

const lineHidden = (unit, line) => hiddenPhrases(line.text, { terms: termNames(unit), marks: line.marks, show: line.show })

const questionCore = (question) => [question.kind, question.text, question.answer ?? null, question.choices ?? null, question.items ?? null,
  question.model ?? null, question.rubric ?? null, question.steps ?? null, question.unit ?? null]
export const coverageFingerprint = (question, line) => createHash('sha256')
  .update(JSON.stringify([questionCore(question), line.text, line.marks])).digest('hex')

// 答えが短い語句の選ぶ問題（文でない答え）は、答えが文の中で隠れていることを機械でも確かめる。
export const shortAnswer = (question) => {
  if (question.kind !== 'choice') return null
  // 図の記号で区切った組み合わせ（「ア 徳川吉宗　イ 田沼意次　ウ 松平定信」など）は、語句の答えとして見ない。
  if ((String(question.answer).match(/(?:^|[\s　])[ア-オA-Z](?=[\s　]|$)/g) ?? []).length >= 2) return null
  const answer = normalize(question.answer)
  // 2つの文の正誤の組み合わせ（「a 正　b 誤」）は、語句の答えとして見ない。正誤を決める中身を書いた文に結ぶ。
  if (/^a[正誤]b[正誤]$/.test(answer)) return null
  // 組み合わせ（「：」「＝」）や、文の言い切り（〜した・〜する・〜い）は、語句の答えとして見ない。
  // 図の記号だけの答え（ウ・F、並べた「イ→エ→ア→ウ」・「AとB」など）は、要点のページに図がないので、記号でなく中身を書いた文に結ぶ。
  // 「B国」のような仮の国の名前は、その問題の図にその名前が書かれているときだけ同じに扱う（要点のページには、その図がない）。
  if (/^[A-Z]国$/.test(answer) && normalize(JSON.stringify(question.figure ?? '')).includes(answer)) return null
  const symbol = '(?:[A-Za-zア-オ①-⑨]|I{1,3}|IV|V)'
  if (new RegExp(`^${symbol}(?:[→・と]${symbol})*$`).test(answer.replace(/\([^)]*\)/g, ''))) return null
  return answer && [...answer].length <= 16 && !/[、。:=]/.test(answer) && !/[たるいすだ]$/.test(answer) ? answer : null
}
const answerHidden = (unit, question, line) => {
  const answer = shortAnswer(question)
  if (!answer) return true
  const hidden = lineHidden(unit, line).map(normalize)
  return hidden.some((phrase) => phrase === answer || (phrase.length >= 2 && answer.includes(phrase)) || phrase.includes(answer))
    && normalize(plainPointText(line.text)).includes(answer)
}

/** 台帳と今の中身の食いちがい。空なら、全問題と全語句が要点で網羅され、黒塗りになる。 */
export function pointCoverageProblems(ledger = readPointCoverage()) {
  const problems = []
  const ids = new Set()
  for (const unit of coverageUnits()) {
    const lines = new Map(pointLines(unit).map((line) => [line.at, line]))
    unit.points.forEach((point, index) => {
      for (const mark of point.marks) if (!point.body.includes(mark)) problems.push(`${unit.id} 要点${index + 1}: 本文で隠す「${mark}」が本文にない`)
      for (const line of point.add) {
        if (!/〖[^〖〗]+〗/.test(line) && !hiddenPhrases(line, { terms: termNames(unit), show: point.show }).length) problems.push(`${unit.id} 要点${index + 1}: 書き足した文「${line.slice(0, 20)}…」に隠す語句がない`)
        if (/[〖〗]/.test(line.replace(/〖[^〖〗]+〗/g, ''))) problems.push(`${unit.id} 要点${index + 1}: 〖 〗の対がそろわない「${line.slice(0, 20)}…」`)
      }
    })
    for (const question of unit.questions) {
      ids.add(question.id)
      const entry = ledger.questions?.[question.id]
      if (!entry) { problems.push(`${question.id}: 答えを書いた要点の文が決まっていない`); continue }
      const line = lines.get(entry.at)
      if (!line) { problems.push(`${question.id}: 要点の文 ${entry.at} がない`); continue }
      if (!lineHidden(unit, line).length) problems.push(`${question.id}: 要点の文 ${entry.at} に隠す語句がない`)
      if (!answerHidden(unit, question, line)) problems.push(`${question.id}: 答え「${question.answer}」が要点の文 ${entry.at} で隠れていない`)
      if (entry.sha !== coverageFingerprint(question, line)) problems.push(`${question.id}: 結んだあとに問題か要点の文 ${entry.at} が変わった（読み直して --restamp ${unit.id}）`)
    }
    const hidden = new Set(pointLines(unit).flatMap((line) => lineHidden(unit, line)))
    for (const term of unit.terms) if (!hidden.has(term.term)) problems.push(`${term.id}（${term.term}）: 要点に出ない（黒塗りにならない）`)
  }
  for (const id of Object.keys(ledger.questions ?? {})) if (!ids.has(id)) problems.push(`${id}: 台帳にあるが、問題がない`)
  return problems
}

const writeLedger = (ledger) => {
  ledger.readMe = '中学の社会・理科と高校の社会4冊・物理・化学の全問題について、答えを書いた要点の文（at：要点の番号.b は本文、要点の番号.n は書き足したn番目の文）と、問題と文の指紋（sha）。1問ずつ読んで結んだ。問題か文を変えたら、読み直して node scripts/checks/subject-point-coverage.mjs --restamp <単元ID>。'
  ledger.questions = Object.fromEntries(Object.entries(ledger.questions).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })))
  writeFileSync(POINT_COVERAGE_PATH, `${JSON.stringify({ readMe: ledger.readMe, questions: ledger.questions }, null, 2)}\n`)
}

const compact = (question) => {
  const head = `${question.id} [${question.kind}] ${question.text}`
  if (question.kind === 'choice') return `${head}\n    ＝ ${question.answer}`
  if (question.kind === 'number') return `${head}\n    ＝ ${question.answer}${question.unit}（${question.steps.join(' ')}）`
  if (question.kind === 'order') return `${head}\n    ＝ ${question.items.join(' → ')}`
  return `${head}\n    ＝ ${question.model}\n    観点：${question.rubric.map(([point, note]) => `${point}（${note}）`).join(' ／ ')}`
}

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
  const [mode, ...args] = process.argv.slice(2)
  const ledger = readPointCoverage()
  const unitOf = (id) => {
    const unit = coverageUnits().find((item) => item.id === id)
    if (!unit) { console.log(`単元 ${id} がない`); stop(1) }
    return unit
  }
  if (mode === '--unit') {
    const unit = unitOf(args[0])
    console.log(`# ${unit.id} ${unit.title}`)
    unit.points.forEach((point, index) => {
      console.log(`\n## 要点${index + 1} ${point.heading}\n${index + 1}.b ${point.body}${point.marks.length ? `\n    隠す：${point.marks.join('・')}` : ''}`)
      point.add.forEach((line, at) => console.log(`${index + 1}.${at + 1} ${line}`))
    })
    const hidden = new Set(pointLines(unit).flatMap((line) => lineHidden(unit, line)))
    const missingTerms = unit.terms.filter((term) => !hidden.has(term.term))
    console.log(`\n## まだ要点に出ない語句（${missingTerms.length}/${unit.terms.length}）`)
    for (const term of missingTerms) console.log(`- ${term.term}：${term.meaning}`)
    const open = unit.questions.filter((question) => !ledger.questions[question.id])
    console.log(`\n## まだ結んでいない問題（${open.length}/${unit.questions.length}）`)
    for (const question of open) console.log(compact(question))
  } else if (mode === '--auto' || mode === '--restamp') {
    for (const id of args) {
      const unit = unitOf(id)
      const lines = pointLines(unit)
      let linked = 0
      let stamped = 0
      for (const question of unit.questions) {
        const entry = ledger.questions[question.id]
        if (mode === '--restamp') {
          const line = entry && lines.find((item) => item.at === entry.at)
          if (line) { entry.sha = coverageFingerprint(question, line); stamped += 1 }
          continue
        }
        if (entry) continue
        const answer = shortAnswer(question)
        if (!answer) continue
        // 書き足した文を先に、本文をあとに見る。
        const ordered = [...lines.filter((line) => !line.at.endsWith('.b')), ...lines.filter((line) => line.at.endsWith('.b'))]
        const line = ordered.find((item) => answerHidden(unit, question, item) && lineHidden(unit, item).length)
        if (!line) continue
        ledger.questions[question.id] = { at: line.at, sha: coverageFingerprint(question, line) }
        linked += 1
      }
      const left = unit.questions.filter((question) => !ledger.questions[question.id]).length
      console.log(mode === '--auto' ? `${id}: 結んだ ${linked}問・残り ${left}問` : `${id}: 押し直した ${stamped}問・残り ${left}問`)
    }
    writeLedger(ledger)
  } else if (mode === '--set') {
    if (args.length % 2) { console.log('--set のあとは「問題ID 文の番号」の組を並べる'); stop(1) }
    const units = new Map(coverageUnits().flatMap((unit) => unit.questions.map((question) => [question.id, unit])))
    for (let at = 0; at < args.length; at += 2) {
      const [id, place] = [args[at], args[at + 1]]
      const unit = units.get(id)
      if (!unit) { console.log(`${id}: 問題がない`); stop(1) }
      const line = pointLines(unit).find((item) => item.at === place)
      if (!line) { console.log(`${id}: 要点の文 ${place} がない`); stop(1) }
      ledger.questions[id] = { at: place, sha: coverageFingerprint(unit.questions.find((question) => question.id === id), line) }
    }
    writeLedger(ledger)
    console.log(`結んだ: ${args.length / 2}問`)
  } else {
    const problems = pointCoverageProblems(ledger)
    const byUnit = new Map()
    for (const problem of problems) {
      const unit = problem.match(/^([a-z0-9]+-\d+)/)?.[1] ?? '?'
      byUnit.set(unit, (byUnit.get(unit) ?? 0) + 1)
    }
    for (const problem of problems.filter((item) => !/決まっていない|要点に出ない/.test(item)).slice(0, 30)) console.log(`  - ${problem}`)
    const done = coverageUnits().filter((unit) => !byUnit.has(unit.id)).length
    console.log(`単元 ${done}/${coverageUnits().length} が網羅済み。残り：${[...byUnit].map(([unit, count]) => `${unit} ${count}`).join('・')}`)
    console.log(problems.length ? `❌ ${problems.length}件` : `✅ 中学の社会・理科と高校の社会4冊・物理・化学の全問題 ${coverageQuestions().length}問と全語句 ${coverageTerms().length}語が、要点で網羅され黒塗りになる`)
    process.exitCode = problems.length ? 1 : 0
  }
}
