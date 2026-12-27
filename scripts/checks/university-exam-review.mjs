// 大学入試の充実（requests/2026-12-27-university-exam-expand.json）で足した、古典232問・長文の設問60問・リスニング50問の読み直しの記録。
// 1問ずつ問い・選択肢・答え・解説・和訳を読み、本文と照らしたものの指紋を docs/audits/university-exam-review.json に残す。
// 中身を変えたら読み直してから押す（文法は grammar-exam-questions、現代文は gendai-content-review に同じ記録がある）。
//   node scripts/checks/university-exam-review.mjs          … 記録と今の中身を比べる
//   node scripts/checks/university-exam-review.mjs --stamp  … 読み直したものの指紋を押す
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { KOTEN_CULTURE_CONTEXT_EXAM } from '../../src/data/koten-culture-questions-exam.js'
import { KOTEN_GRAMMAR_CONTEXT_EXAM } from '../../src/data/koten-grammar-questions-exam.js'
import { KOTEN_INTERPRETATION_EXAM } from '../../src/data/koten-interpretations-exam.js'
import { KANBUN_READING_PASSAGES, KANBUN_READINGS } from '../../src/data/kanbun-readings.js'
import { KANBUN_KUNDOKU_EXERCISES } from '../../src/data/kanbun-kundoku.js'
import { UNIVERSITY_READING_QUESTIONS } from '../../src/data/reading-questions-university.js'
import { getReadingQuestions } from '../../src/data/reading-questions.js'
import { READING_CHOICE_NOTES } from '../../src/data/reading-choice-notes.js'
import { UNIVERSITY_LISTENING_ITEMS } from '../../src/data/listening-university.js'
import { listeningByLevel } from '../../src/data/listening.js'
import { LISTENING_CHOICE_NOTES } from '../../src/data/listening-choice-notes.js'

const LEDGER = new URL('../../docs/audits/university-exam-review.json', import.meta.url)
const KUNDOKU_ADDED = 20

/** 足した問題（番号 → 学習者に見える中身）を教材ごとに集める。 */
export function addedUniversityQuestions() {
  const byId = (items) => Object.fromEntries(items.map((item) => [item.id, item]))
  const reading = {}
  for (const [passageId, added] of Object.entries(UNIVERSITY_READING_QUESTIONS)) {
    const questions = getReadingQuestions(passageId)
    questions.forEach((question, index) => {
      if (index < questions.length - added.length) return
      const key = `${passageId}#${index + 1}`
      reading[key] = { ...question, notes: READING_CHOICE_NOTES[key] }
    })
  }
  const listening = {}
  for (const [level, added] of Object.entries(UNIVERSITY_LISTENING_ITEMS)) {
    for (const item of listeningByLevel(level).slice(-added.length)) listening[item.id] = { ...item, notes: LISTENING_CHOICE_NOTES[item.id] }
  }
  return {
    kotenGrammar: byId(KOTEN_GRAMMAR_CONTEXT_EXAM),
    kotenCulture: byId(KOTEN_CULTURE_CONTEXT_EXAM),
    kotenInterpretation: byId(KOTEN_INTERPRETATION_EXAM),
    // 2026-12-27、漢文の読解の本文12編と問い60問（requests/2026-12-27-university-exam-gaps.json）。
    kanbunPassages: byId(KANBUN_READING_PASSAGES),
    kanbunReading: byId(KANBUN_READINGS),
    kanbunKundoku: byId(KANBUN_KUNDOKU_EXERCISES.slice(-KUNDOKU_ADDED)),
    reading,
    listening,
  }
}

export const readUniversityExamReview = () => JSON.parse(readFileSync(LEDGER, 'utf8'))

export const universityExamFingerprints = () => Object.fromEntries(Object.entries(addedUniversityQuestions()).map(([content, items]) => [
  content,
  Object.fromEntries(Object.entries(items).map(([id, item]) => [id, createHash('sha256').update(JSON.stringify(item)).digest('hex').slice(0, 10)])),
]))

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const reviewed = universityExamFingerprints()
  if (process.argv.includes('--stamp')) {
    writeFileSync(LEDGER, `${JSON.stringify({
      request: 'requests/2026-12-27-university-exam-expand.json',
      method: '足した問題を1問ずつ、問い・選択肢・答え・解説・和訳を読み、本文（台本）の根拠の箇所と照らした。答えが2つ成り立つもの、根拠のない説明、本文にない語句を直してから指紋を押した。',
      reviewed,
    }, null, 1)}\n`)
  }
  const recorded = readUniversityExamReview().reviewed
  let stale = 0
  for (const [content, items] of Object.entries(reviewed)) {
    const changed = Object.entries(items).filter(([id, hash]) => recorded[content]?.[id] !== hash).map(([id]) => id)
    stale += changed.length
    console.log(`${content}: ${Object.keys(items).length}問・読み直しが要るもの ${changed.length}${changed.length ? `（${changed.slice(0, 8).join('・')}）` : ''}`)
  }
  if (stale > 0) process.exitCode = 1
}
