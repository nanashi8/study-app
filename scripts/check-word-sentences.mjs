// 5語を含む短い英文（src/data/word-sentences/）を全件確かめる（2026-12-14 依頼 2026-12-14-five-word-sentences）。
//   node scripts/check-word-sentences.mjs              … 形と網羅（全見出し語がどれかの5語に入るか）
//   node scripts/check-word-sentences.mjs --level 5    … その級だけ（書いている途中の確認。網羅はその級の語で見る）
//   node scripts/check-word-sentences.mjs --reviewed   … 加えて、全英文を読んだ記録が今の文と合うか
//   node scripts/check-word-sentences.mjs --stamp 5    … その級の英文を読んだ記録を押す（読んだあとにだけ使う）
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { ALL_WORDS } from '../src/data/vocab.js'
import { allInflectedForms } from '../src/lib/wordInflections.js'
import { WORD_SENTENCES, sentenceParts } from '../src/lib/wordSentences.js'

const REVIEW_PATH = new URL('../docs/audits/word-sentences-reviewed.json', import.meta.url)

const WORDS_BY_ID = new Map(ALL_WORDS.map((word) => [word.id, word]))

// 英文の中の形が、見出し語そのものか、その変化形（word-inflections.js）か。大文字小文字は問わない。
function formMatches(word, form) {
  const lower = form.toLowerCase()
  if (word.word.toLowerCase() === lower) return true
  for (const inflected of allInflectedForms(word.id, word.word)) {
    if (inflected.toLowerCase() === lower) return true
  }
  return false
}

// 読んだ記録：英文・和訳・5語（形・id・文中の意味）の指紋。文を変えたら記録と合わなくなる。
// READ_PASS は読んだ回の印。2026-12-14 依頼 word-sentences-scene で「1つの場面として筋が通るか」を読む回に
// 変えたので、前の回の記録は使えない（全文を読み直して押し直す）。
export const READ_PASS = 'scene-2026-12-14'
export const fingerprint = (sentence) => createHash('sha256')
  .update(JSON.stringify([READ_PASS, sentence.en, sentence.ja, sentence.targets.map((t) => [t.form, t.wordId, t.gloss])]))
  .digest('hex').slice(0, 16)
const readReviewed = () => (existsSync(REVIEW_PATH) ? JSON.parse(readFileSync(REVIEW_PATH, 'utf8')) : {})

// 全件の確かめ。level を渡すとその級の英文と語だけ。problems（形・級・長さなど）・missing（どの英文にも入らない語）・
// unreviewed（読んだ記録と指紋が合わない英文）を返す。
export function auditWordSentences({ level = null } = {}) {
const problems = []
const sentences = WORD_SENTENCES.filter((sentence) => !level || sentence.level === level)
const seenEn = new Map()
for (const sentence of sentences) {
  const where = `${sentence.id}「${sentence.en}」`
  if (sentence.targets.length !== 5) problems.push(`${where}：学ぶ語が5つでない（${sentence.targets.length}）`)
  if (!/[.?!]$/.test(sentence.en)) problems.push(`${where}：英文が . ? ! で終わらない`)
  if (!/[。？！]$/.test(sentence.ja)) problems.push(`${where}：和訳が 。？！ で終わらない`)
  const words = sentence.en.match(/[A-Za-z][A-Za-z'’.-]*/g) ?? []
  if (words.length > 18) problems.push(`${where}：短い英文でない（${words.length}語）`)
  if (seenEn.has(sentence.en)) problems.push(`${where}：同じ英文が ${seenEn.get(sentence.en)} にもある`)
  seenEn.set(sentence.en, sentence.id)
  const ids = new Set()
  for (const target of sentence.targets) {
    const word = WORDS_BY_ID.get(target.wordId)
    if (!word) { problems.push(`${where}：見出し語 ${target.wordId} がない`); continue }
    if (ids.has(target.wordId)) problems.push(`${where}：${target.wordId} が2回`)
    ids.add(target.wordId)
    if (String(word.level) !== sentence.level) problems.push(`${where}：${target.wordId} の級は ${word.level}（英文は ${sentence.level}）`)
    if (!formMatches(word, target.form)) problems.push(`${where}：「${target.form}」は ${word.word} の形でない`)
    if (!target.gloss || !/[ぁ-んァ-ヶ一-龠〜0-9]/.test(target.gloss)) problems.push(`${where}：${target.form} の文中の意味がない`)
  }
  try { sentenceParts(sentence) } catch (error) { problems.push(`${where}：${error.message}`) }
}

// 網羅：全見出し語（--level のときはその級の語）がどれかの英文の5語に入る。
const covered = new Set(sentences.flatMap((sentence) => sentence.targets.map((target) => target.wordId)))
const population = ALL_WORDS.filter((word) => !level || String(word.level) === level)
const missing = population.filter((word) => !covered.has(word.id))
const reviewed = readReviewed()
const unreviewed = sentences.filter((sentence) => reviewed[sentence.en] !== fingerprint(sentence))
return { sentences, population, problems, missing, unreviewed }
}

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
const args = process.argv.slice(2)
const levelArg = args.includes('--level') ? args[args.indexOf('--level') + 1] : null
const stampLevel = args.includes('--stamp') ? args[args.indexOf('--stamp') + 1] : null
const wantReviewed = args.includes('--reviewed')
if (stampLevel) {
  const next = { ...readReviewed() }
  for (const sentence of WORD_SENTENCES.filter((s) => s.level === stampLevel)) next[sentence.en] = fingerprint(sentence)
  // 今ない英文の記録は消す。
  const live = new Set(WORD_SENTENCES.map((s) => s.en))
  for (const key of Object.keys(next)) if (!live.has(key)) delete next[key]
  const sorted = Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b)))
  writeFileSync(REVIEW_PATH, `${JSON.stringify(sorted, null, 2)}\n`)
  console.log(`${stampLevel} 級の ${WORD_SENTENCES.filter((s) => s.level === stampLevel).length} 文を読んだ記録を押した`)
}

const audit = auditWordSentences({ level: levelArg })
const { sentences, population, problems, missing } = audit
const unreviewed = wantReviewed ? audit.unreviewed : []

console.log(`英文 ${sentences.length} 文・見出し語 ${population.length} 語中 ${population.length - missing.length} 語を5語に入れた`)
if (missing.length) {
  console.log(`入っていない語 ${missing.length}：${missing.map((word) => word.id).join(' ')}`)
}
if (wantReviewed) console.log(`読んだ記録と合わない英文 ${unreviewed.length}`)
for (const problem of problems.slice(0, 200)) console.log(`✗ ${problem}`)
if (problems.length || missing.length || unreviewed.length) {
  console.log(`❌ 問題 ${problems.length}・入っていない語 ${missing.length}${wantReviewed ? `・読んでいない英文 ${unreviewed.length}` : ''}`)
  process.exitCode = 1
} else {
  console.log('✅ 5語を含む英文はすべてそろっている')
}
}
