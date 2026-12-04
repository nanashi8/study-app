#!/usr/bin/env node
// 要点の並び（大きさ・年代・手順などの順）が途中までしか書かれていない所をなくす（依頼台帳 requests/2026-12-03-point-complete-sequences.json）。
// 2026-12-03 利用者「中学社会の大陸の大きさの順が全て表示されていない。同じような不完全な表示がないか監査して
// 結果を報告するとともに必要な修正作業を実施しなさい。」
// 大陸の順は「1位〜3位」の文と「4位・6位」の文に分かれ、5位の南極大陸がどこにもなかった。並べる問題は、網羅の検査で
// 「結んだ文に黒塗りがあるか」しか見ていなかったので、並びの一部しか書いていない文でも通っていた。
//   1. 並べる問題（kind: order）の全項目が、答えの順のまま、同じ単元の要点の1つの文に書いてある。
//      問題ごとに、その並びを読んで確かめた文と指紋を docs/audits/point-complete-sequences.json の questions に残す。
//   2. 「N位」と書いた文は、1位から書いた最後の順位まで、番号が飛ばない（1位は「最も」「いちばん」でもよい）。
//      並びを示す言い方（順に・N位・上位 など）をふくむ文は、読んで判断した指紋を rankings に残す。
//
//   node scripts/checks/point-complete-sequences.mjs           … 全件を確かめる
//   node scripts/checks/point-complete-sequences.mjs --show    … 並べる問題ごとに、正しい順と記録した文を並べる
//   node scripts/checks/point-complete-sequences.mjs --stamp   … 読んで確かめたあとに、今の文の指紋を押す（questions の at は人が決める）
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { maskLines, maskUnits } from './subject-point-mask-quality.mjs'
import { coverageUnits } from './subject-point-coverage.mjs'

export const SEQUENCE_LEDGER_PATH = new URL('../../docs/audits/point-complete-sequences.json', import.meta.url)
export const readSequenceLedger = () => (existsSync(SEQUENCE_LEDGER_PATH) ? JSON.parse(readFileSync(SEQUENCE_LEDGER_PATH, 'utf8')) : { questions: {}, rankings: {} })

const plain = (text) => String(text).replace(/[〖〗]/g, '')
const itemText = (item) => (Array.isArray(item) ? item[0] : item)
const sha = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex')
export const RANKING = /[1-9１-９]位|上位|下位|番目に|順に|の順|順は|順で|大きい順|多い順/

/** 中学と高校の社会4冊・物理・化学の並べる問題：{ unit, question, items }（要点が全問題を網羅する冊の並べる問題）。 */
export const orderQuestions = () => coverageUnits().flatMap((unit) => unit.questions.filter((question) => question.kind === 'order')
  .map((question) => ({ unit, question, items: question.items.map(itemText).map(plain) })))

export const lineAt = (unit, at) => maskLines(unit).find((line) => line.at === at)
export const questionFingerprint = (entry, line) => sha([entry.question.text, entry.items, plain(line.text)])

/** 並びを示す言い方をふくむ文（「。」で区切る）：{ key, unit, at, sentence }。 */
export function rankingSentences(units = maskUnits()) {
  const rows = []
  for (const unit of units) for (const line of maskLines(unit)) {
    plain(line.text).split(/(?<=。)/).forEach((sentence) => {
      if (RANKING.test(sentence)) rows.push({ key: `${unit.id}:${line.at}:${sha(sentence).slice(0, 12)}`, unit, at: line.at, sentence })
    })
  }
  return rows
}

/** 1つの文（書き足しの1行・本文）で、「N位」の番号が1位から飛ばずに並ぶか。第N位・N位以下（ある1つの順位を言うだけ）は数えない。 */
export function rankGap(sentence) {
  const ranks = [...sentence.matchAll(/(?<![第0-9])([1-9])位(?!以[上下])/g)].map((match) => Number(match[1]))
  if (!ranks.length) return null
  const have = new Set(ranks)
  if (/最も|いちばん|世界一|次い|次ぐ/.test(sentence)) have.add(1)
  const missing = []
  for (let rank = 1; rank <= Math.max(...have); rank += 1) if (!have.has(rank)) missing.push(rank)
  return missing.length ? missing : null
}

export function sequenceProblems(ledger = readSequenceLedger()) {
  const problems = []
  for (const entry of orderQuestions()) {
    const id = entry.question.id
    const record = ledger.questions?.[id]
    if (!record) { problems.push(`${id}: 並びを書いた文を記録していない`); continue }
    const line = lineAt(entry.unit, record.at)
    if (!line) { problems.push(`${id}: 記録した文 ${record.at} がない`); continue }
    if (record.sha !== questionFingerprint(entry, line)) problems.push(`${id}: 確かめたあとに問題か文 ${record.at} が変わった（読み直して --stamp）`)
  }
  for (const unit of maskUnits()) for (const line of maskLines(unit)) {
    const gap = rankGap(plain(line.text))
    if (gap) problems.push(`${unit.id} ${line.at}: ${gap.join('・')}位が抜けている：${plain(line.text)}`)
  }
  for (const row of rankingSentences()) {
    if (!ledger.rankings?.[row.key]) problems.push(`${row.unit.id} ${row.at}: 並びを示す文を読んだ記録がない（読んで --stamp）：${row.sentence}`)
  }
  return problems
}

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
  const ledger = readSequenceLedger()
  if (process.argv.includes('--show')) {
    for (const entry of orderQuestions()) {
      const record = ledger.questions?.[entry.question.id]
      const line = record && lineAt(entry.unit, record.at)
      console.log(`■ ${entry.question.id} ${entry.question.text}\n  順: ${entry.items.join(' → ')}\n  ${record?.at ?? '（記録なし）'} ${line ? plain(line.text) : ''}\n`)
    }
  } else if (process.argv.includes('--stamp')) {
    for (const entry of orderQuestions()) {
      const record = ledger.questions[entry.question.id]
      const line = record && lineAt(entry.unit, record.at)
      if (line) record.sha = questionFingerprint(entry, line)
    }
    ledger.rankings = Object.fromEntries(rankingSentences().map((row) => [row.key, row.sentence]))
    writeFileSync(SEQUENCE_LEDGER_PATH, `${JSON.stringify(ledger, null, 2)}\n`)
    console.log(`押した: 並べる問題 ${Object.keys(ledger.questions).length}問・並びを示す文 ${Object.keys(ledger.rankings).length}文`)
  } else {
    const problems = sequenceProblems(ledger)
    for (const problem of problems.slice(0, 30)) console.log(`  - ${problem}`)
    console.log(problems.length ? `❌ ${problems.length}件` : `✅ 中学と高校の社会4冊・物理・化学の並べる問題 ${orderQuestions().length}問の並びが要点の1つの文にそろい、並びを示す文 ${rankingSentences().length}文に順位の抜けがない`)
    process.exitCode = problems.length ? 1 : 0
  }
}
