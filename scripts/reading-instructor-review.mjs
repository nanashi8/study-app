// 要点のページの講師の解説・文の役割・講師のひとことを、本文と設問を読んで書いた記録
// （2026-12-18 requests/2026-12-18-reading-key-points-guides.json）。
//
//   node scripts/reading-instructor-review.mjs           … 今の中身と記録の指紋を比べる（合わなければ 1）
//   node scripts/reading-instructor-review.mjs --sheet   … 読むための一覧（長文ごとの解説と、引いた文の英文）を出す
//   node scripts/reading-instructor-review.mjs --stamp   … 読み終えた今の中身で記録の指紋を押し直す
//
// 長文ごとの指紋は、解説・役割と、解説が引く文の英文から作る。本文の文が変わったり、解説を書きかえたりすると
// その長文の指紋が合わなくなるので、--sheet で読み直してから --stamp する。
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { READING_KEY_POINT_ITEMS, readingKeyPointSentences } from '../src/lib/readingKeyPoints.js'
import { READING_INSTRUCTOR_NOTES } from '../src/data/reading-instructor-notes.js'
import {
  MARK_INSTRUCTOR_NOTES,
  MARK_STEP_INSTRUCTOR_NOTES,
  PARAGRAPH_READING,
  RULE_INSTRUCTOR_NOTES,
  SENTENCE_ROLES,
  SENTENCE_ROLE_SETS,
} from '../src/data/reading-instructor-guide.js'

const LEDGER = fileURLToPath(new URL('../docs/audits/reading-instructor-review.json', import.meta.url))
const hash = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16)

export function reviewState() {
  const passages = {}
  for (const item of READING_KEY_POINT_ITEMS) {
    const note = READING_INSTRUCTOR_NOTES[item.id]
    if (!note) continue
    const sentences = readingKeyPointSentences(item.id)
    const quoted = [...new Set([...note.points.map(([at]) => at), ...note.roles.map(([at]) => at)])]
      .sort((a, b) => a - b)
      .map((at) => [at, sentences[at - 1]?.en ?? null])
    passages[item.id] = hash([note, quoted])
  }
  return {
    passages,
    common: hash([RULE_INSTRUCTOR_NOTES, MARK_INSTRUCTOR_NOTES, MARK_STEP_INSTRUCTOR_NOTES, PARAGRAPH_READING, SENTENCE_ROLES, SENTENCE_ROLE_SETS]),
  }
}

export const readLedger = () => (existsSync(LEDGER) ? JSON.parse(readFileSync(LEDGER, 'utf8')) : { passages: {}, common: null })

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]
if (isMain) {
  const state = reviewState()
  if (process.argv.includes('--sheet')) {
    for (const item of READING_KEY_POINT_ITEMS) {
      const note = READING_INSTRUCTOR_NOTES[item.id]
      if (!note) continue
      const sentences = readingKeyPointSentences(item.id)
      console.log(`\n=== ${item.id} ${item.title}・${item.genre}\n${note.lead}`)
      for (const [at, text] of note.points) console.log(`  第${at}文 ${sentences[at - 1]?.en}\n    ${text}`)
      console.log(`  設問：${note.exam}`)
      for (const [at, role] of note.roles) console.log(`  [${SENTENCE_ROLES[role]?.name}] 第${at}文 ${sentences[at - 1]?.en}`)
    }
  } else if (process.argv.includes('--stamp')) {
    const ledger = {
      request: 'requests/2026-12-18-reading-key-points-guides.json',
      note: '英語の長文99本を、本文と設問を読んで講師の解説と文の役割を書いた。共通の講師のひとことは読解ルール30件・記号9種類・読む手順6つ。指紋は解説と、解説が引く文の英文から作る',
      common: state.common,
      passages: state.passages,
    }
    writeFileSync(LEDGER, `${JSON.stringify(ledger, null, 2)}\n`)
    console.log(`記録を押し直しました（長文 ${Object.keys(state.passages).length}本）`)
  } else {
    const ledger = readLedger()
    const stale = Object.keys(state.passages).filter((id) => ledger.passages[id] !== state.passages[id])
    if (ledger.common !== state.common) stale.push('共通の講師のひとこと')
    if (stale.length) {
      console.log(`読んだ記録と合わない：${stale.join('・')}（--sheet で読み直してから --stamp）`)
      process.exitCode = 1
    } else {
      console.log('読んだ記録と合っています')
    }
  }
}
