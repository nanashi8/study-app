// 社会・理科の文で、常用漢字にない字をふくむ語や読み方が特別な語に読みがな（ルビ）を重ねる。
// 教材の文そのものは変えず、表示するときに src/data/subjects/readings.js の辞書を当てる。
// すでに「琵琶湖（びわこ）」「シャンハイ（上海）」のように読みを書いてある語には、重ねない。
import { BASE_SUBJECT_READINGS, SUBJECT_READINGS } from '../data/subjects/readings.js'
import { SOCIAL_TERM_ONLY_READINGS } from '../data/subjects/socialTermReadings.js'

// 長い語から先に当てる。先頭の1字で引けるようにする（辞書は2,000語をこえ、1字ごとに全語を試すと長い文で遅くなる）。
const indexEntries = (readings) => {
  const byFirst = new Map()
  const entries = [...readings].map(([text, reading]) => ({ text, reading })).sort((a, b) => b.text.length - a.text.length)
  for (const entry of entries) {
    if (!byFirst.has(entry.text[0])) byFirst.set(entry.text[0], [])
    byFirst.get(entry.text[0]).push(entry)
  }
  return byFirst
}
const ENTRIES_BY_FIRST = indexEntries(SUBJECT_READINGS)
// 図の中の文字（SVG で描く地図・グラフ・図解）は、これまでの辞書だけを当てる。図は文字の場所を1つずつ決めてあり、
// 読みがなを描けない種類の図や、描くと隣の文字に重なる図が100か所をこえたため（requests/2026-12-05-social-term-furigana.json）。
const FIGURE_ENTRIES_BY_FIRST = indexEntries(BASE_SUBJECT_READINGS)
// 「シャンハイ（上海）」のように読みが先に書いてあるか、「上海（シャンハイ）」のように後に書いてあるか。
// かっこの中が辞書の読みで始まるときだけ、読みとみなす。「九十九里浜（いわし）」「年貢（その年の収穫で変わる）」の
// ように、かっこの中のひらがなが産物や説明のときは、読みがなを付ける（2026-10-01 に教材の全文で確かめた）。
const writtenAround = (text, start, entry) => {
  const end = start + entry.text.length
  if (text.startsWith(`（${entry.reading}`, end) || text.startsWith(`(${entry.reading}`, end)) return true
  const before = text.slice(Math.max(0, start - entry.reading.length - 1), start)
  return before === `${entry.reading}（` || before === `${entry.reading}(`
}

// 1字の語句（明＝みん・元＝げん・大王＝おおきみなど）は、文字がその語句だけのとき（語句カード・選択肢・
// 要点の赤いマーカーの語）にだけ読みを付ける（requests/2026-12-05-social-term-furigana.json）。
const TERM_ONLY = new Map(SOCIAL_TERM_ONLY_READINGS)

/** 文を、読みがなを付ける語と、そのままの文に分ける。figure は図の中の文字（これまでの辞書だけを当てる）。 */
export function tokenizeSubjectText(value, { figure = false } = {}) {
  const text = value == null ? '' : String(value)
  if (!text) return []
  if (!figure && TERM_ONLY.has(text)) return [{ text, reading: TERM_ONLY.get(text) }]
  const byFirst = figure ? FIGURE_ENTRIES_BY_FIRST : ENTRIES_BY_FIRST
  const segments = []
  let cursor = 0
  let plainStart = 0
  while (cursor < text.length) {
    const match = byFirst.get(text[cursor])?.find((entry) => text.startsWith(entry.text, cursor))
    if (!match || writtenAround(text, cursor, match)) {
      cursor += match ? match.text.length : 1
      continue
    }
    if (cursor > plainStart) segments.push({ text: text.slice(plainStart, cursor) })
    segments.push({ text: match.text, reading: match.reading })
    cursor += match.text.length
    plainStart = cursor
  }
  if (plainStart < text.length) segments.push({ text: text.slice(plainStart) })
  return segments
}

/** 図の中の文字（地図・関係図・図解のラベル）を分ける。 */
export const tokenizeFigureText = (value) => tokenizeSubjectText(value, { figure: true })

// 社会・理科の教材（単語帳・学習の記録の domain と、一覧の教材 ID）。
// この教材の文は、一覧・単語帳・学習の記録の画面でも読みがなを付けて出す。
const SUBJECT_TEXT_SOURCES = new Set([
  'socialTerms', 'socialPractice', 'scienceTerms', 'sciencePractice',
  'social-terms', 'social-practice', 'science-terms', 'science-practice',
])

/** 社会・理科の教材の項目か（domain・教材 ID のどちらでも引ける）。 */
export const isSubjectTextSource = (source) => SUBJECT_TEXT_SOURCES.has(source)

/** 検索用：文と、読みがなに置きかえた文をつなげたもの（「あそさん」でも「阿蘇山」を見つけられる）。 */
export function subjectTextForSearch(value) {
  const text = value == null ? '' : String(value)
  const reading = tokenizeSubjectText(text).map((segment) => segment.reading ?? segment.text).join('')
  return `${text} ${reading}`
}
