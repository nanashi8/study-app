// ④文型に出す、段落ごとの読み方の解説と、文ごとの講師の一言（requests/2026-12-18-reading-key-points-no-spoiler.json）。
// 2026-12-18 利用者「トピックセンテンスはこれと読めてとか、次の段落では言い換えられてとか、流れはこう読めるとかは
//   ④文型に分かりやすく解説しなさい。」確認への回答：④ではいつも出す。
// 要点のページ（読む前）には中身をばらさないので、本文の中身に触れる解説はここ（④）に集める。
import { readingKeyPointGuidesFor } from './readingKeyPointGuides.js'
import { getReadingKeyPointItem } from './readingKeyPoints.js'
import { READING_PARAGRAPH_GUIDES } from '../data/reading-paragraph-guides.js'
import { READING_INSTRUCTOR_NOTES } from '../data/reading-instructor-notes.js'

/**
 * トピックセンテンスと読める手がかり（記号と段落の中の位置から決める）。
 * marks … 段落の文の記号の種類 [{ index, kinds }]、keyIndex … トピックセンテンスの文の index
 */
export function topicSentenceClue(marks, keyIndex) {
  const position = marks.findIndex((row) => row.index === keyIndex)
  const key = marks[position]
  const after = marks.slice(position + 1)
  const has = (row, kind) => row?.kinds.includes(kind)
  if (marks.length === 1) return '1文だけの段落です。前の段落の例や説明を受けて、ここで伝えたいことをまとめています。'
  if (has(key, 'contrast')) return 'but・however（▷◁）で向きが変わった先を述べる主節の文です。逆接・譲歩のあとの主節には、筆者の伝えたいことが来やすい所です。'
  if (has(key, 'forward') || has(key, 'summary')) return 'so・therefore（▷）や言い換え（⬜︎）のマークで、前の内容をまとめた結論を述べています。'
  if (after.some((row) => has(row, 'example'))) return 'あとに for example（括弧）などの具体例が続き、この文を支えています。具体例の前の、いちばん大きな言い方の文です。'
  if (position === 0) return '段落の最初の文で、話題と伝えたいことを先に述べ、あとの文が理由・例・説明で支えています。'
  if (position === marks.length - 1) return '段落の最後の文で、それまでの文の内容をまとめています。'
  return '段落の途中の文ですが、前後の文はこの文の背景や具体的な説明になっていて、この文がいちばん大きな言い方です。'
}

/**
 * 長文1本の④の解説。
 * paragraphs … 段落の順に { number, keyIndex, clue, skip, role, summary, connection, strategy }
 *   keyIndex … トピックセンテンスの文の index（なければ null。skip に理由）
 * sentenceNotes … index → { roles: [役割], point: 講師の一言 | null, restates: [{ from, text }] }
 * whole … 長文ごと評論でないときの理由（物語・案内など。そのときは段落の役割と流れだけを出す）
 */
export function svocReadingGuideFor(id) {
  const item = getReadingKeyPointItem(id)
  if (!item) return null
  const { markGuide } = readingKeyPointGuidesFor(id)
  const note = READING_INSTRUCTOR_NOTES[id] ?? null
  const guides = READING_PARAGRAPH_GUIDES[id] ?? []
  const marks = markGuide.sentenceMarks ?? []
  const count = Math.max(guides.length, markGuide.paragraphs.length)
  const paragraphs = Array.from({ length: count }, (_, p) => {
    const decided = markGuide.paragraphs[p] ?? null
    const keyIndex = decided?.sentence ? decided.sentence.index : null
    const guide = guides[p] ?? {}
    return {
      number: p + 1,
      keyIndex,
      clue: keyIndex == null ? '' : topicSentenceClue(marks.filter((row) => row.paragraph === p + 1), keyIndex),
      skip: keyIndex == null ? decided?.reason ?? '' : '',
      role: guide.role ?? '',
      summary: guide.summary ?? '',
      connection: guide.connection ?? '',
      strategy: guide.strategy ?? '',
    }
  })
  const sentenceNotes = {}
  const at = (index) => (sentenceNotes[index] ??= { roles: [], point: null, restates: [] })
  for (const [number, role] of note?.roles ?? []) at(number - 1).roles.push(role)
  for (const [number, text] of note?.points ?? []) at(number - 1).point = text
  for (const [to, from, text] of note?.restates ?? []) at(to - 1).restates.push({ from, text })
  return { paragraphs, sentenceNotes, whole: markGuide.whole ?? null, wholeAdvice: markGuide.wholeAdvice ?? '' }
}
