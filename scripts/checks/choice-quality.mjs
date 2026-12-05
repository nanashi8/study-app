// 社会・理科の選ぶ問題で、正解だけが目立つ選択肢がないかを確かめる（requests/2026-12-05-choice-quality.json）。
// 2026-12-05 利用者「問題の選択肢の質を上げられないか？」（範囲は「社会・理科の目立つ問題」）。
//   目立って長い … 正解がほかのどの選択肢より長く、いちばん長い誤りの1.5倍以上かつ6字以上長い（読まずに「いちばん長いもの」で当たる）
//   問題文の言葉 … 問題文の2字以上の言葉（漢字・カタカナの並び）が、正解にだけ入る（読まずに言葉の一致で当たる）
// 目立って長い問題は0にし、「正解がいちばん長い」割合を32%以下にする。問題文の言葉が正解にだけ入る問題は全件読み、
// 書き直すか、選択肢として自然なものを理由とともに台帳 docs/audits/choice-quality.json の natural に残す。
//   node scripts/checks/choice-quality.mjs          確かめる
//   node scripts/checks/choice-quality.mjs --list   目立って長い問題と、まだ読んでいない「問題文の言葉」の問題を並べる
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALL_SUBJECT_QUESTIONS } from '../../src/data/subjects/index.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const CHOICE_QUALITY_LEDGER_PATH = path.join(ROOT, 'docs/audits/choice-quality.json')
export const LONGEST_RATE_LIMIT = 0.32

const length = (text) => [...String(text)].length
export const choiceQuestions = () => ALL_SUBJECT_QUESTIONS.filter((question) => question.kind === 'choice' && question.choices.length >= 3)

export function isAnswerLongest(question) {
  const answer = length(question.answer)
  return question.choices.filter((choice) => choice !== question.answer).every((choice) => answer > length(choice))
}

export function isAnswerProminent(question) {
  if (!isAnswerLongest(question)) return false
  const answer = length(question.answer)
  const longestWrong = Math.max(...question.choices.filter((choice) => choice !== question.answer).map(length))
  return answer >= 1.5 * longestWrong && answer - longestWrong >= 6
}

/** 問題文の言葉のうち、正解にだけ入るもの。 */
export function stemEchoes(question) {
  const runs = [...new Set([...question.text.matchAll(/[\p{Script=Han}ァ-ヺー]{2,}/gu)].map((match) => match[0]))]
  const wrong = question.choices.filter((choice) => choice !== question.answer)
  return runs.filter((run) => String(question.answer).includes(run) && wrong.every((choice) => !String(choice).includes(run)))
}

export const readChoiceQualityLedger = () => JSON.parse(readFileSync(CHOICE_QUALITY_LEDGER_PATH, 'utf8'))

export function choiceQualityReport(ledger = readChoiceQualityLedger()) {
  const questions = choiceQuestions()
  const prominent = questions.filter(isAnswerProminent)
  const longest = questions.filter(isAnswerLongest)
  const echoes = questions.filter((question) => stemEchoes(question).length)
  const natural = ledger.natural ?? {}
  const unread = echoes.filter((question) => !natural[question.id])
  const echoIds = new Set(echoes.map((question) => question.id))
  const stale = Object.keys(natural).filter((id) => !echoIds.has(id))
  const problems = [
    ...prominent.map((question) => `${question.id}: 正解だけが目立って長い（正解${length(question.answer)}字、いちばん長い誤り${Math.max(...question.choices.filter((choice) => choice !== question.answer).map(length))}字）`),
    ...(longest.length / questions.length > LONGEST_RATE_LIMIT ? [`正解がいちばん長い問題が ${longest.length}／${questions.length}（${(100 * longest.length / questions.length).toFixed(1)}%）で、${LONGEST_RATE_LIMIT * 100}%をこえる`] : []),
    ...unread.map((question) => `${question.id}: 問題文の言葉「${stemEchoes(question).join('・')}」が正解にだけ入る（書き直すか、自然なら台帳の natural に理由を書く）`),
    ...stale.map((id) => `台帳の natural の ${id} は、もう問題文の言葉が正解にだけ入る問題ではない`),
  ]
  return { questions, prominent, longest, echoes, unread, problems }
}

function main() {
  const report = choiceQualityReport()
  if (process.argv.includes('--list')) {
    for (const question of report.prominent) {
      const wrong = question.choices.filter((choice) => choice !== question.answer)
      console.log(['長', question.id, question.text.replace(/\s+/g, ' '), question.answer, ...wrong].join('\t'))
    }
    for (const question of report.unread) {
      const wrong = question.choices.filter((choice) => choice !== question.answer)
      console.log(['言', question.id, stemEchoes(question).join('・'), question.text.replace(/\s+/g, ' '), question.answer, ...wrong].join('\t'))
    }
    return
  }
  const rate = (100 * report.longest.length / report.questions.length).toFixed(1)
  if (report.problems.length) {
    console.error(`❌ 選択肢の質：${report.problems.length}件（選ぶ問題 ${report.questions.length}問・目立って長い ${report.prominent.length}問・正解がいちばん長い ${rate}%・問題文の言葉で読んでいない ${report.unread.length}問）`)
    console.error(report.problems.slice(0, 20).join('\n'))
    process.exitCode = 1
    return
  }
  console.log(`✅ 選択肢の質：選ぶ問題 ${report.questions.length}問で、目立って長い問題 0・正解がいちばん長い ${rate}%・問題文の言葉が正解にだけ入る ${report.echoes.length}問はすべて読んで自然と決めた`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
