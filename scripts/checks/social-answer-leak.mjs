// 社会の問題文・語句の意味の文に、答えの一部が出ていないかを確かめる（requests/2026-12-10-social-answer-leak.json）。
// 2026-12-10 利用者「社会の問題と答えの組み合わせの品質が悪い。問題文中に答えの一部が表示されているものがある。」
// 手がかり … 答えの一部で、問題文（語句テストでは意味の文）にも出るもの。
//   語句（terms）  … 社会の全語句。書いて答えるテストもあるので、誤りの選択肢と同じ部分も手がかりに数え、正解にする別の書き方（略称）も数える。
//   語句の答え（short）… 答えが語句の選ぶ問題。誤りの選択肢のどれかにも入る部分は、正解を見分ける手がかりにならないので数えない。
//   文の答え（sentence）… 答えが文の選ぶ問題。漢字・カタカナの2字以上の言葉をふくむ部分だけを数える（ひらがなだけの一致は文のつなぎ）。
//   選ぶ問題は、問題文と図の見出しを合わせて確かめる。
//   語句と語句の答えでは、2字以上（ひらがなだけなら3字以上）の部分を数え、手がかりが答えの末尾の種類を表す語
//   （4字以下。「奥羽山脈」の「山脈」、「ポツダム宣言」の「宣言」）だけのものは、種類を示すだけなので数えない。
// 拾ったものは1件ずつ読み、src/data/subjects/answerLeakFixes.js で書き直すか、手がかりにならない理由を
// docs/audits/social-answer-leak.json の allowed に書く。
//   node scripts/checks/social-answer-leak.mjs [--part terms|short|sentence]          確かめる
//   node scripts/checks/social-answer-leak.mjs --list [--part …]                         読んでいないものを1行ずつ出す
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALL_SUBJECT_QUESTIONS, ALL_SUBJECT_TERMS, termQuestion } from '../../src/data/subjects/index.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const ANSWER_LEAK_LEDGER_PATH = path.join(ROOT, 'docs/audits/social-answer-leak.json')
export const PARTS = Object.freeze(['terms', 'short', 'sentence'])

const KANJI_DIGITS = { 〇: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 }
const KANJI_UNITS = { 十: 10, 百: 100, 千: 1000 }
function kanjiNumber(run) {
  if (![...run].some((char) => KANJI_UNITS[char])) return [...run].map((char) => KANJI_DIGITS[char]).join('')
  let total = 0
  let digit = 0
  for (const char of run) {
    if (char in KANJI_DIGITS) digit = KANJI_DIGITS[char]
    else { total += (digit || 1) * KANJI_UNITS[char]; digit = 0 }
  }
  return String(total + digit)
}

/** くらべる形にそろえる（全角・半角、空白・中黒・かっこを除き、漢数字を算用数字に）。 */
export const normalizeLeakText = (text) => String(text ?? '')
  .normalize('NFKC')
  .replace(/[〇一二三四五六七八九十百千]+/g, kanjiNumber)
  .replace(/[\s・･＝=「」『』（）()〔〕［］[\]〈〉《》【】]/g, '')

const WORD_RUN = /[\p{Script=Han}々ァ-ヺーA-Za-z0-9]{2,}/u
const HIRAGANA_ONLY = /^[ぁ-ゖ]+$/
const KATAKANA = /[ァ-ヺーA-Za-z]/

// カタカナ（英字）で始まる・終わる部分は、問題文の中で前後のカタカナまでのばした語が答えにもふくまれるときだけ数える
// （「ロシア」と「ユーラシア」の「シア」、「ベネルクス」と「ルクセンブルク」の「ルク」は別の語の一部が重なっただけ）。
function sameWordInText(text, answer, piece) {
  for (let at = text.indexOf(piece); at >= 0; at = text.indexOf(piece, at + 1)) {
    let start = at
    let end = at + piece.length
    if (KATAKANA.test(piece[0])) while (start > 0 && KATAKANA.test(text[start - 1])) start--
    if (KATAKANA.test(piece[piece.length - 1])) while (end < text.length && KATAKANA.test(text[end])) end++
    if (answer.includes(text.slice(start, end))) return true
  }
  return false
}

/** 答えのうち、問題文にも出る部分（長いものから。ほかの部分にふくまれるものは除く）。 */
export function leakClues(text, answer, { exclude = [], part = 'terms' } = {}) {
  const a = normalizeLeakText(answer)
  const t = normalizeLeakText(text)
  const others = exclude.map(normalizeLeakText)
  const found = []
  for (let length = a.length; length >= 2; length--) {
    for (let at = 0; at + length <= a.length; at++) {
      const piece = a.slice(at, at + length)
      if (!t.includes(piece) || !sameWordInText(t, a, piece)) continue
      const meaningful = WORD_RUN.test(piece) || (part !== 'sentence' && HIRAGANA_ONLY.test(piece) && length >= 3)
      if (!meaningful || piece.startsWith('ー')) continue
      if (others.some((other) => other.includes(piece))) continue
      // 部分の中の言葉（漢字・カタカナの2字以上）がどれも誤りの選択肢に出るなら、助詞がついて長くなっただけで手がかりにならない
      // （「カカオ豆の」の「カカオ豆」が誤りの選択肢にも入る）。
      const words = piece.match(/[\p{Script=Han}々ァ-ヺーA-Za-z0-9]{2,}/gu)
      if (others.length && words && words.every((word) => others.some((other) => other.includes(word)))) continue
      if (found.some((longer) => longer.includes(piece))) continue
      found.push(piece)
    }
  }
  if (part !== 'sentence' && found.length && found.every((piece) => a.endsWith(piece) && piece.length <= 4 && piece.length < a.length)) return []
  return found
}

const isSentenceAnswer = (answer) => /。$/.test(answer) || [...answer].length > 25

/** 確かめる項目（語句・語句の答え・文の答え）。 */
export function leakItems(part) {
  if (part === 'terms') {
    return ALL_SUBJECT_TERMS.filter((term) => term.subject === 'social').map((term) => {
      const question = termQuestion(term)
      // 書いて答えるテストで正解にする別の書き方（略称など）が意味の文に入っていれば、それも答えそのもの。
      const accepted = (term.accept ?? []).filter((name) => normalizeLeakText(term.meaning).includes(normalizeLeakText(name)))
      return { id: term.id, part, text: term.meaning, answer: term.term, others: question.choices.filter((choice) => choice !== term.term), clues: [...leakClues(term.meaning, term.term, { part }), ...accepted] }
    })
  }
  return ALL_SUBJECT_QUESTIONS
    .filter((question) => question.subject === 'social' && question.kind === 'choice')
    .filter((question) => (part === 'sentence') === isSentenceAnswer(question.answer))
    .map((question) => {
      const others = question.choices.filter((choice) => choice !== question.answer)
      // 図の見出しも問題といっしょに見えるので、問題文と合わせて確かめる。
      const shown = [question.text, question.figure?.caption ?? ''].join('\n')
      return { id: question.id, part, text: shown, answer: question.answer, others, clues: leakClues(shown, question.answer, { exclude: others, part }) }
    })
}

export const readAnswerLeakLedger = () => JSON.parse(readFileSync(ANSWER_LEAK_LEDGER_PATH, 'utf8'))

export function answerLeakReport(parts = PARTS, ledger = readAnswerLeakLedger()) {
  const allowed = ledger.allowed ?? {}
  const result = {}
  const problems = []
  const flaggedIds = new Set()
  for (const part of parts) {
    const items = leakItems(part)
    const flagged = items.filter((item) => item.clues.length)
    const unread = flagged.filter((item) => allowed[item.id]?.clues !== item.clues.join('/'))
    for (const item of flagged) flaggedIds.add(item.id)
    result[part] = { items, flagged, unread }
    problems.push(...unread.map((item) => `${item.id}: 答えの一部「${item.clues.join('・')}」が問題文に出る（書き直すか、手がかりにならないなら台帳の allowed に理由を書く）`))
  }
  if (parts.length === PARTS.length) {
    for (const [id, entry] of Object.entries(allowed)) {
      if (!flaggedIds.has(id)) problems.push(`台帳の allowed の ${id}（${entry.clues}）は、もう答えの一部が問題文に出ない`)
      if (!String(entry.reason ?? '').trim()) problems.push(`台帳の allowed の ${id} に理由がない`)
    }
  }
  return { result, problems }
}

const PART_NAMES = { terms: '語句', short: '語句の答えの選ぶ問題', sentence: '文の答えの選ぶ問題' }

function main() {
  const at = process.argv.indexOf('--part')
  const parts = at > 0 ? [process.argv[at + 1]] : PARTS
  if (parts.some((part) => !PARTS.includes(part))) {
    console.error(`--part は ${PARTS.join('・')} のどれか`)
    process.exitCode = 2
    return
  }
  const { result, problems } = answerLeakReport(parts)
  if (process.argv.includes('--list')) {
    for (const part of parts) {
      for (const item of result[part].unread) {
        console.log([item.id, item.clues.join('/'), item.answer, item.text, item.others.join('、')].map((field) => String(field).replace(/\n/g, '⏎')).join('\t'))
      }
    }
    return
  }
  const summary = parts.map((part) => `${PART_NAMES[part]} ${result[part].items.length}件（手がかりの出る ${result[part].flagged.length}件・読んでいない ${result[part].unread.length}件）`).join('、')
  if (problems.length) {
    console.error(`❌ 答えの一部が問題文に出る：${problems.length}件（${summary}）`)
    console.error(problems.slice(0, 20).join('\n'))
    process.exitCode = 1
    return
  }
  console.log(`✅ 答えの一部が問題文に出ない：${summary}。手がかりの出るものはすべて読み、手がかりにならない理由を台帳に書いた`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
