// 英作文のテーマ別の問題文を段（①語句 ②直訳 ③文型 ④和訳）で読むための、まとまりごとの和訳・直訳・構造
// （requests/2026-12-13-writing-exam-layers.json）。まとまりの切り方は writingExamText.js、台帳は src/data/writing-exam-reading/。
import { WRITING_THEME_EXAMS } from '../data/writing.js'
import { WRITING_EXAM_READING } from '../data/writing-exam-reading/index.js'
import { WRITING_EXAM_WORDS } from '../data/writing-exam-reading/words.js'
import { resolvePassageWord } from '../data/passage-gloss.js'
import { readingWordExtra } from '../data/reading-word-extra.js'
import { buildSentenceStructure } from './reading-sentence-structure.js'
import { literalUnits } from './reading-literal.js'
import { nestedRolePieces } from './nested-role-layout.js'
import { discourseMarks, discourseMarksForWords } from './discourse-markers.js'
import { tokenize } from './text.js'
import { writingExamUnits } from './writingExamText.js'

const CACHE = new Map()

/**
 * 課題の問題文のまとまり（問題文の順）。どれも { index, en, display, where, ja, literal, structure, fragment, errors }。
 * literal は②③の直訳の語句の並び、structure は③の入れ子の構造（文でないまとまりは null）。
 */
export function writingExamReading(exerciseId) {
  if (CACHE.has(exerciseId)) return CACHE.get(exerciseId)
  const units = writingExamUnits(WRITING_THEME_EXAMS[exerciseId])
  const ledger = WRITING_EXAM_READING[exerciseId] ?? []
  const out = units.map((unit, index) => {
    const entry = ledger[index] ?? null
    const errors = []
    if (!entry) errors.push('台帳にない')
    else if (entry.en !== unit.en) errors.push(`台帳の英文が問題文と違う（台帳: ${entry.en}）`)
    const { units: literal, error: literalError } = entry ? literalUnits(unit.en, entry.lit) : { units: [], error: null }
    if (entry && literalError) errors.push(`直訳：${literalError}`)
    if (entry && !`${entry.ja ?? ''}`.trim()) errors.push('和訳がない')
    let structure = null
    if (entry?.st) {
      structure = buildSentenceStructure(unit.en, entry.st)
      if (structure.errors?.length) errors.push(`構造：${structure.errors.join(' / ')}`)
      if (!discourseMarks(entry.st).balanced) errors.push('構造の括弧が閉じない')
      const layout = literal.length ? nestedRolePieces(structure, literal, unit.en) : null
      if (!layout) errors.push('③の入れ子の表示に組めない')
      else if (!discourseMarksForWords(entry.st, layout.pieces.filter((piece) => piece.type === 'word').map((piece) => piece.text))) {
        errors.push('③のつなぎの語の目印が画面の語に移らない')
      }
    }
    return Object.freeze({ ...unit, index, ja: entry?.ja ?? '', literal, structure, fragment: !entry?.st, errors: Object.freeze(errors) })
  })
  if (ledger.length > units.length) {
    out.push(Object.freeze({ index: units.length, en: '', errors: Object.freeze([`台帳が問題文より ${ledger.length - units.length} 件多い`]) }))
  }
  const frozen = Object.freeze(out)
  CACHE.set(exerciseId, frozen)
  return frozen
}

/** 語の意味（①〜④で押した語）。辞書・長文の語義で引けない語は台帳 words.js の意味。 */
export function writingExamWordMeaning(key) {
  const own = WRITING_EXAM_WORDS[String(key ?? '').toLowerCase()]
  if (own) return Array.isArray(own) ? { ja: own[0], id: own[1] } : { ja: own, id: null }
  const found = resolvePassageWord(key)
  if (found?.ja) return found
  const extra = readingWordExtra(key)
  return extra?.ja ? extra : found
}

/** 問題文のすべての語のうち、押しても意味が出ない語（検査用）。数字だけの語は発音だけを出すので数えない。 */
export function writingExamWordsWithoutMeaning(exerciseId) {
  const missing = []
  for (const unit of writingExamReading(exerciseId)) {
    for (const token of tokenize(unit.en ?? '')) {
      if (!token.word || /^\d/.test(token.word)) continue
      if (/['’]$/.test(token.pre) && /^(?:s|ll|ve|re|m|d)$/i.test(token.word)) continue
      if (!writingExamWordMeaning(token.key)?.ja) missing.push(`${unit.index + 1}:${token.key}`)
    }
  }
  return missing
}

/** 台帳の誤り（課題ごと）。空なら①〜④を全部描ける。 */
export function writingExamReadingProblems(exerciseId) {
  return writingExamReading(exerciseId).flatMap((unit) => unit.errors.map((error) => `${exerciseId}#${unit.index + 1}：${error}`))
}
