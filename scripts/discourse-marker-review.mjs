// 英語の長文の④文型のつなぎの語の目印（図形・二重下線・例の括弧）を、1文ずつ読んで確かめる道具と、読んだ記録の台帳。
// 2026-12-11 利用者「長文のコンテンツを作成する時は、同様に文型や図形や下線等表示を追加するのでルール化しておきなさい」
// （requests/2026-12-11-reading-passage-display-rule.json）。目印は構造台帳から自動で付くので、新しい長文・目印が変わった長文は
// 全文を読み、誤りは判定（src/lib/discourse-markers.js）か構造台帳を直してから押す。
//
// 使い方：
//   node scripts/discourse-marker-review.mjs --sheet <長文の id>   … 全文の目印を1文ずつ出す（読む）
//   node scripts/discourse-marker-review.mjs --stamp <長文の id>…  … 読んだ記録を押す（--note "…" で読んだときの覚え書き）
//   node scripts/discourse-marker-review.mjs --check              … 押していない・押したあとに目印が変わった長文を出す
//
// 出し方：▷[語] 順接・▷◁[語] 逆接（話の流れが変わる表現だけ）・◁[語] 理由・⬜︎[語] 要約説明・◯[語] 並列追加、
//         ＿語＿ 二重下線（指示語・並べる語）、（ … ） such as の例、【 … 】 for example などの文（例示には図形を付けない）、
//         ◇[?]・◇[whether] 問題提起・問いかけ（どこに付けるかは scripts/english-question-marks.mjs の台帳）、
//         〰{ … } 強調表現・筆者の主張の波線（どこに引くかは scripts/english-emphasis-wavy.mjs の台帳で、1か所ずつ読んで決める）。
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { discourseMarks } from '../src/lib/discourse-markers.js'
import { englishReadingTextsWithAnalyses } from './lib/english-reading-sentences.mjs'

const LEDGER = new URL('../docs/audits/discourse-marker-review.json', import.meta.url)
const SHAPE = { forward: '▷', contrast: '▷◁', reason: '◁', summary: '⬜︎', add: '◯', question: '◇' }

// 1文の目印を、読める1行にする。
export function markedLine(markup) {
  const { words } = discourseMarks(markup)
  return words.map((word) => {
    let text = word.text
    if (word.ref) text = `＿${text}＿`
    if (word.kind && word.groupFirst) text = `${SHAPE[word.kind]}[${text}`
    if (word.kind && word.groupLast) text = `${text}]`
    if (word.questionEnd) text = text.includes('?') ? text.replace('?', ' ◇[?]') : `${text} ◇[?]`
    text = '（'.repeat(word.parenOpen) + text + '）'.repeat(word.parenClose)
    if (word.sentenceOpen) text = `【${text}`
    if (word.sentenceClose) text = `${text}】`
    if (word.wavyFirst) text = `〰{${text}`
    if (word.wavyLast) text = `${text}}`
    return text
  }).join(' ')
}

export function markedLines(text) {
  return text.sentences.map((sentence) => markedLine(sentence.analysis?.structure?.markup ?? ''))
}

export function markerHash(lines) {
  return createHash('sha256').update(lines.join('\n')).digest('hex').slice(0, 16)
}

export function readLedger() {
  return JSON.parse(readFileSync(LEDGER, 'utf8'))
}

// 台帳と今の目印を比べ、押していない・押したあとに変わった長文を返す。
export async function reviewProblems() {
  const ledger = readLedger()
  const texts = await englishReadingTextsWithAnalyses()
  const problems = []
  for (const text of texts) {
    const record = ledger.texts?.[text.id]
    const hash = markerHash(markedLines(text))
    if (!record) problems.push(`${text.id}：目印を読んだ記録がない（--sheet で全文を読み、--stamp で押す）`)
    else if (record.hash !== hash) problems.push(`${text.id}：読んだあとに目印が変わった（--sheet で読み直し、--stamp で押す）`)
  }
  const ids = new Set(texts.map((text) => text.id))
  for (const id of Object.keys(ledger.texts ?? {})) if (!ids.has(id)) problems.push(`${id}：台帳にあるが長文にない`)
  return problems
}

async function main() {
  const args = process.argv.slice(2)
  const texts = await englishReadingTextsWithAnalyses()
  const byId = new Map(texts.map((text) => [text.id, text]))
  if (args[0] === '--sheet') {
    const text = byId.get(args[1])
    if (!text) {
      console.error(`長文 ${args[1]} がない`)
      process.exitCode = 2
      return
    }
    markedLines(text).forEach((line, index) => {
      console.log(`${index + 1}. ${line}`)
    })
    return
  }
  if (args[0] === '--stamp') {
    const noteAt = args.indexOf('--note')
    const note = noteAt >= 0 ? args[noteAt + 1] : ''
    const ids = args.slice(1).filter((arg, index, list) => arg !== '--note' && list[index - 1] !== '--note')
    const ledger = readLedger()
    ledger.texts ??= {}
    const today = new Date().toISOString().slice(0, 10)
    for (const id of ids) {
      const text = byId.get(id)
      if (!text) {
        console.error(`長文 ${id} がない`)
        process.exitCode = 2
        return
      }
      ledger.texts[id] = { sentences: text.sentences.length, hash: markerHash(markedLines(text)), reviewed: today, ...(note ? { note } : {}) }
    }
    ledger.texts = Object.fromEntries(Object.entries(ledger.texts).sort(([a], [b]) => a.localeCompare(b)))
    writeFileSync(LEDGER, `${JSON.stringify(ledger, null, 2)}\n`)
    console.log(`${ids.length}本の目印を読んだ記録を押した`)
    return
  }
  if (args[0] === '--check') {
    const problems = await reviewProblems()
    if (problems.length) {
      console.log(problems.join('\n'))
      process.exitCode = 1
    } else {
      console.log(`✅ 英語の長文 ${texts.length}本・${texts.reduce((sum, text) => sum + text.sentences.length, 0)}文の目印は、どれも読んだ記録と同じ`)
    }
    return
  }
  console.log('使い方: node scripts/discourse-marker-review.mjs --sheet <id> | --stamp <id>… [--note "…"] | --check')
  process.exitCode = 2
}

if (import.meta.url === `file://${process.argv[1]}`) await main()
