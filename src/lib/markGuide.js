// 英語の長文の①準備に出す「④文型の記号の見方」の中身を、その長文の文から集める（2026-12-17 requests/2026-12-17-prep-mark-guide.json）。
// 記号は④文型と同じ判定（discourseMarks）で付けるので、①の実例と④の記号は必ず同じになる。
import { discourseMarks } from './discourse-markers.js'
import { MARK_GUIDE_KINDS, WHOLE_TEXT_ADVICE } from '../data/mark-guide.js'
import { ENGLISH_KEY_PARAGRAPHS, KEY_SKIP_REASONS, KEY_SKIP_WHOLE } from '../data/key-sentences.js'

const SHAPE_KINDS = new Set(['contrast', 'forward', 'reason', 'summary', 'add'])

// 1文の中で、その記号の種類が付く語の印。返すのは [{ text, on, open, close }]（open・close は括弧の数）。
// 該当がなければ null。
function markedWords(kind, marks) {
  const { words } = marks
  if (kind === 'key') return marks.key ? words.map((word) => ({ text: word.text, on: true, open: 0, close: 0 })) : null
  if (kind === 'wavy') return marks.wavy ? words.map((word) => ({ text: word.text, on: word.wavy, open: 0, close: 0 })) : null
  if (kind === 'ref') return words.some((word) => word.ref) ? words.map((word) => ({ text: word.text, on: word.ref, open: 0, close: 0 })) : null
  if (kind === 'example') {
    if (!words.some((word) => word.parenOpen || word.sentenceOpen)) return null
    return words.map((word) => ({
      text: word.text,
      on: false,
      open: word.parenOpen + (word.sentenceOpen ? 1 : 0),
      close: word.parenClose + (word.sentenceClose ? 1 : 0),
    }))
  }
  if (!SHAPE_KINDS.has(kind) || !words.some((word) => word.kind === kind)) return null
  return words.map((word) => ({ text: word.text, on: word.kind === kind, open: 0, close: 0 }))
}

// 1文の中の、その種類の記号の数（図形はまとまりごと、二重下線は語ごと、括弧は組ごと、波線・赤は文ごと）。
function countIn(kind, marks) {
  if (kind === 'key') return marks.key ? 1 : 0
  if (kind === 'wavy') return marks.wavy ? 1 : 0
  if (kind === 'ref') return marks.words.filter((word) => word.ref).length
  if (kind === 'example') return marks.marks.filter((mark) => mark.kind === 'example' && (mark.sentence || mark.example)).length
  return marks.marks.filter((mark) => mark.kind === kind).length
}

/**
 * id        … 長文・作品の id（中心文の段落の判断を引く）
 * sentences … 本文の順の [{ en, ja, markup, paragraphStart }]（markup は④文型の構造台帳。ない文は記号なし）
 * 返すもの：
 *   kinds      … MARK_GUIDE_KINDS の順に [{ ...kind, count, example }]。example は最初に出る文
 *                { index, paragraph, en, ja, words }（この長文に出なければ count 0・example null）
 *   paragraphs … 段落ごとの中心文 [{ paragraph, sentence: { index, en, ja, words } | null, reason }]
 *   whole      … 長文ごと評論でないときの理由（そのときは paragraphs は空）
 *   wholeAdvice … そのとき代わりに追う点
 */
export function markGuideForText(id, sentences = []) {
  let paragraph = 0
  const rows = sentences.map((sentence, index) => {
    if (index === 0 || sentence.paragraphStart) paragraph += 1
    return { index, paragraph, en: sentence.en, ja: sentence.ja, marks: sentence.markup ? discourseMarks(sentence.markup) : null }
  })
  const kinds = MARK_GUIDE_KINDS.map((kind) => {
    let count = 0
    let example = null
    let fallback = null
    for (const row of rows) {
      if (!row.marks) continue
      const found = countIn(kind.id, row.marks)
      if (!found) continue
      count += found
      // 波線の実例は、赤（中心文）と重ならない文を先に選ぶ（赤の実例と同じ文にならないように）
      if (kind.id === 'wavy' && row.marks.key) {
        if (!fallback) fallback = row
        continue
      }
      if (!example) {
        const words = markedWords(kind.id, row.marks)
        if (words) example = { index: row.index, paragraph: row.paragraph, en: row.en, ja: row.ja, words }
      }
    }
    if (!example && fallback) {
      example = { index: fallback.index, paragraph: fallback.paragraph, en: fallback.en, ja: fallback.ja, words: markedWords(kind.id, fallback.marks) }
    }
    return { ...kind, count, example }
  })
  const decision = ENGLISH_KEY_PARAGRAPHS[id]
  const whole = typeof decision === 'string' ? KEY_SKIP_WHOLE[decision] ?? null : null
  const paragraphs = Array.isArray(decision)
    ? decision.map((item, p) => {
      if (typeof item === 'string') return { paragraph: p + 1, sentence: null, reason: KEY_SKIP_REASONS[item] ?? '' }
      const row = rows[item]
      const words = row?.marks ? markedWords('key', row.marks) ?? row.marks.words.map((word) => ({ text: word.text, on: true, open: 0, close: 0 })) : null
      return { paragraph: p + 1, sentence: row ? { index: row.index, en: row.en, ja: row.ja, words } : null, reason: '' }
    })
    : []
  return { kinds, paragraphs, whole, wholeAdvice: whole ? WHOLE_TEXT_ADVICE[decision] ?? '' : '' }
}
