// 和英辞書の見出しと読みを確かめる（requests/2026-12-25-waei-dictionary.json）。
//   node scripts/checks/waei-dictionary.mjs            足りない読み・使われない台帳の行・読んだ記録とのずれを出す
//   node scripts/checks/waei-dictionary.mjs --list あ   そのかなで始まる見出しを、読み・英語といっしょに並べる
//   node scripts/checks/waei-dictionary.mjs --stamp    全見出しを読んだ記録（docs/audits/waei-dictionary-review.json）を押す
// 英単語・熟語を足した、意味を変えたときは、出た見出しを読み、おかしければ data/waei-heads.js と data/waei-readings.js を直してから押す。
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { PHRASES } from '../../src/data/phrases.js'
import { WAEI_HEADS, WAEI_NOT_HEADS, WAEI_PHRASE_LABELS, WAEI_SENTENCE_HEADS, WAEI_WORD_EXTRA_HEADS } from '../../src/data/waei-heads.js'
import { WAEI_READINGS, WAEI_WORD_READINGS } from '../../src/data/waei-readings.js'
import { WAEI_ENTRIES, WAEI_KANA_ROWS, waeiEntriesByKana, waeiSourcePieces } from '../../src/lib/waeiDictionary.js'

const LEDGER = new URL('../../docs/audits/waei-dictionary-review.json', import.meta.url)
const NEEDS_READING = /[\p{Script=Han}々〆ヶ0-9A-Za-z]/u
// 語の入る所を表す A・B は読まない。
const needsReading = (head) => NEEDS_READING.test(head.replace(/(?<![A-Za-z])[AB](?![A-Za-z])/gu, ''))
const KANA_ONLY = /^[\p{Script=Hiragana}\p{Script=Katakana}ー〜…、。・—―\-?？AB]+$/u

const english = (item) => item.text

/** 台帳の誤り（なければ空）。 */
export function waeiProblems() {
  const problems = []
  const pieces = waeiSourcePieces()
  const usedPieces = new Set(pieces.map((row) => row.piece))
  for (const row of pieces) {
    if (!row.heads.length && !WAEI_NOT_HEADS[row.piece]) problems.push(`見出しがない訳語: ${row.id}「${row.piece}」`)
  }
  for (const piece of [...Object.keys(WAEI_HEADS), ...Object.keys(WAEI_NOT_HEADS)]) {
    if (!usedPieces.has(piece)) problems.push(`使われていない訳語（data/waei-heads.js）:「${piece}」`)
  }
  const phraseIds = new Set(PHRASES.map((phrase) => phrase.id))
  for (const id of [...Object.keys(WAEI_SENTENCE_HEADS), ...Object.keys(WAEI_PHRASE_LABELS)]) if (!phraseIds.has(id)) problems.push(`ない構文の id（data/waei-heads.js）: ${id}`)

  for (const [id, extra] of Object.entries(WAEI_WORD_EXTRA_HEADS)) {
    for (const piece of Object.keys(extra)) {
      if (!pieces.some((row) => row.kind === 'word' && row.id === id && row.piece === piece)) problems.push(`使われていない見出しの追加（data/waei-heads.js）: ${id}「${piece}」`)
    }
  }

  const heads = new Set(WAEI_ENTRIES.map((entry) => entry.head))
  const split = new Set(Object.keys(WAEI_WORD_READINGS).map((key) => key.slice(key.indexOf('|') + 1)))
  for (const entry of WAEI_ENTRIES) {
    if (needsReading(entry.head) && !WAEI_READINGS[entry.head] && !split.has(entry.head)) {
      problems.push(`読みがない見出し:「${entry.head}」（${entry.items.map(english).join('・')}）`)
    } else if (!KANA_ONLY.test(entry.reading || entry.head)) {
      problems.push(`かなでない読み:「${entry.head}」=「${entry.reading}」`)
    }
  }
  for (const [head, reading] of Object.entries(WAEI_READINGS)) {
    if (!heads.has(head)) problems.push(`使われていない読み（data/waei-readings.js）:「${head}」`)
    if (!reading) problems.push(`空の読み:「${head}」`)
  }
  return problems
}

/** かなごとの、見出しと読みの指紋。 */
export function waeiFingerprints() {
  return Object.fromEntries(WAEI_KANA_ROWS.flatMap((row) => row.chars).map((kana) => {
    const lines = waeiEntriesByKana(kana).map((entry) => entry.id).sort()
    return [kana, { heads: lines.length, hash: createHash('sha256').update(lines.join('\n')).digest('hex').slice(0, 16) }]
  }))
}

export function readWaeiLedger() {
  return JSON.parse(readFileSync(LEDGER, 'utf8'))
}

/** 読んだ記録と今の見出しがずれているかな。 */
export function staleWaeiKana(ledger = readWaeiLedger()) {
  const now = waeiFingerprints()
  return Object.keys(now).filter((kana) => ledger.kana?.[kana]?.hash !== now[kana].hash)
}

function main(args) {
  const listAt = args.indexOf('--list')
  if (listAt >= 0) {
    for (const entry of waeiEntriesByKana(args[listAt + 1])) {
      console.log(`${entry.head}${entry.reading ? `（${entry.reading}）` : ''}\t${entry.items.map(english).join(' / ')}`)
    }
    return
  }
  const problems = waeiProblems()
  problems.forEach((problem) => console.log(`❌ ${problem}`))
  if (args.includes('--stamp')) {
    if (problems.length) {
      console.log('先に上の行を直してください（記録は押していません）')
      process.exitCode = 1
      return
    }
    writeFileSync(LEDGER, `${JSON.stringify({ note: '和英辞書の全見出しの形と読みを人が読んだ記録。押し直しは node scripts/checks/waei-dictionary.mjs --stamp', heads: WAEI_ENTRIES.length, kana: waeiFingerprints() }, null, 2)}\n`)
    console.log(`✅ ${WAEI_ENTRIES.length}見出しの記録を押した`)
    return
  }
  const stale = staleWaeiKana()
  if (stale.length) console.log(`❌ 読んだ記録とちがうかな: ${stale.join(' ')}（--list <かな> で読んでから --stamp）`)
  if (problems.length || stale.length) process.exitCode = 1
  else console.log(`✅ ${WAEI_ENTRIES.length}見出し：読みの漏れ・使われない行・記録とのずれなし`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2))
