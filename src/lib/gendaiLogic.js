// 現代文の論理の印と段落の構造（src/data/gendai/logic-figures.js）を、画面で使う形にする。
// requests/2026-12-18-gendai-reading-structure.json
import { GENDAI_BLOCK_ROLES, GENDAI_LOGIC_FIGURES, GENDAI_LOGIC_KINDS } from '../data/gendai/logic-figures.js'
import { gendaiParagraphs } from '../data/gendai/index.js'
import { gendaiDiscourseMarks } from '../data/gendai/discourse-marks.js'
import { GENDAI_PASSAGE_SUMMARIES } from '../data/gendai/passage-summaries.js'
import { GENDAI_LITERARY_GISTS } from '../data/gendai/key-points.js'
import { KOKUGO_VOCAB } from '../data/kokugo-vocab/index.js'

const cache = new Map()

// 本文の語句を、文の中の位置（start〜end）に読み替える。同じ語句が文に2回以上あるときは止める（どちらか分からない）。
function locate(passage, sentenceNumber, text) {
  const sentence = passage.sentences[sentenceNumber - 1]
  if (!sentence) return { error: `第${sentenceNumber}文がない` }
  const start = sentence.text.indexOf(text)
  if (start < 0) return { error: `第${sentenceNumber}文に「${text}」がない` }
  if (sentence.text.indexOf(text, start + 1) >= 0) return { error: `第${sentenceNumber}文に「${text}」が2回以上ある` }
  return { start, end: start + text.length }
}

const parseRange = (text) => {
  const match = /^P(\d+)(?:-P(\d+))?$/u.exec(text)
  if (!match) return null
  const from = Number(match[1])
  return [from, Number(match[2] ?? from)]
}

/**
 * 1本分の印と構造をまとめる。
 * marks[文の位置] … その文の印 [{ start, end, labels: [{ link, kind, mark, label }] }]（同じ範囲は1つにまとめる）
 * links … 印の組（番号つき）。blocks … 段落のまとまり（段落・役割・中心文・まとまりの中の印）。errors … 台帳の誤り
 */
export function gendaiLogicFor(passage) {
  if (!passage) return null
  if (cache.has(passage.id)) return cache.get(passage.id)
  const entry = GENDAI_LOGIC_FIGURES[passage.id]
  if (!entry) return null
  const errors = []
  const marks = passage.sentences.map(() => [])
  const counts = {}
  const links = entry.links.map((link, linkIndex) => {
    const kind = GENDAI_LOGIC_KINDS[link.k]
    if (!kind) errors.push(`印の種類「${link.k}」がない`)
    counts[link.k] = (counts[link.k] ?? 0) + 1
    const members = link.m.map((member) => {
      const restate = link.k === 'restate'
      const [mark, sentence, text] = restate ? ['＝', member[0], member[1]] : member
      if (kind && !kind.marks.includes(mark)) errors.push(`${link.k} に印「${mark}」はない`)
      const place = locate(passage, sentence, text)
      if (place.error) errors.push(place.error)
      return { mark, sentence, text, ...place }
    })
    return { index: linkIndex, kind: link.k, number: counts[link.k], members }
  })
  // 同じ種類が2つ以上ある本文では、印に組の番号を添える（＝1・＝2）。
  for (const link of links) {
    const numbered = counts[link.kind] > 1 && link.kind !== 'evidence'
    for (const member of link.members) {
      if (member.error) continue
      const label = `${member.mark}${numbered ? link.number : ''}`
      const list = marks[member.sentence - 1]
      const same = list.find((item) => item.start === member.start && item.end === member.end)
      const tag = { link: link.index, kind: link.kind, mark: member.mark, label }
      if (same) {
        if (!same.labels.some((item) => item.label === label)) same.labels.push(tag)
        continue
      }
      const blankText = (passage.blanks ?? []).find((blank) => blank.sentence === member.sentence - 1)?.text
      const blankStart = blankText ? passage.sentences[member.sentence - 1].text.indexOf(blankText) : -1
      if (blankStart >= 0 && blankStart < member.end && member.start < blankStart + blankText.length) {
        errors.push(`第${member.sentence}文の「${member.text}」が空欄の答えにかかる`)
        continue
      }
      const crossing = list.find((item) => item.start < member.end && member.start < item.end)
      if (crossing) {
        errors.push(`第${member.sentence}文の「${member.text}」がほかの印の語句と重なる`)
        continue
      }
      list.push({ start: member.start, end: member.end, labels: [tag] })
    }
  }
  for (const list of marks) list.sort((a, b) => a.start - b.start)

  const paragraphs = gendaiParagraphs(passage)
  const discourse = gendaiDiscourseMarks(passage)
  const covered = new Map()
  const blocks = entry.blocks.map(([rangeText, roleId]) => {
    const range = parseRange(rangeText)
    const role = GENDAI_BLOCK_ROLES[roleId]
    if (!range) errors.push(`まとまり「${rangeText}」の書き方`)
    if (!role) errors.push(`役割「${roleId}」がない`)
    const [from, to] = range ?? [0, -1]
    const paragraphNumbers = []
    for (let number = from; number <= to; number += 1) {
      if (!paragraphs[number - 1]) errors.push(`第${number}段落がない`)
      if (covered.has(number)) errors.push(`第${number}段落が2つのまとまりに入る`)
      covered.set(number, roleId)
      paragraphNumbers.push(number)
    }
    const sentences = paragraphNumbers.flatMap((number) => (paragraphs[number - 1] ?? []).map(({ index }) => index + 1))
    const inBlock = new Set(sentences)
    return {
      range: [from, to],
      role: roleId,
      label: role?.label ?? roleId,
      how: role?.how ?? '',
      sentences,
      centers: sentences.filter((number) => discourse[number - 1]?.key),
      // まとまりの中に語句がある印（語句はまとまりの中のものだけ）。
      links: links
        .map((link) => ({ ...link, members: link.members.filter((member) => inBlock.has(member.sentence) && !member.error) }))
        .filter((link) => link.members.length > 0),
    }
  })
  paragraphs.forEach((_, index) => {
    if (!covered.has(index + 1)) errors.push(`第${index + 1}段落がどのまとまりにも入らない`)
  })
  // 印のない段落は、理由が要る。
  paragraphs.forEach((paragraph, index) => {
    const has = paragraph.some(({ index: sentenceIndex }) => marks[sentenceIndex].length > 0)
    const reason = entry.plain[index + 1]
    if (!has && !reason) errors.push(`第${index + 1}段落に印も理由もない`)
    if (has && reason) errors.push(`第${index + 1}段落は印があるのに理由もある`)
  })

  const result = Object.freeze({ id: passage.id, marks, links, blocks, plain: entry.plain, errors })
  cache.set(passage.id, result)
  return result
}

// 1文を、印の語句の切れ目で分けるための位置。
export function gendaiLogicMarksOf(passage, sentenceIndex) {
  return gendaiLogicFor(passage)?.marks[sentenceIndex] ?? []
}

// ③構造の本文で押すと意味が出る語：国語アプリの語彙のうち、評論に出る抽象語句・四字熟語・ことわざと慣用句の見出し語。
// 長い語から当て、重なる所は先に当てた語を残す。空欄の答えの中の語は押せない（答えが分かる）。
export const GENDAI_WORD_DOMAINS = Object.freeze(['abstract', 'yoji', 'kotowaza'])
// ひらがなだけの見出し語（さび など）は、本文の別の語（さびの浮いたハンドル）に当たりやすいので外す。
const KANJI_OR_KATAKANA = /[\u4e00-\u9fff\u30a0-\u30ff]/u
const KANJI = /[\u4e00-\u9fff]/u
const WORD_ITEMS = KOKUGO_VOCAB
  .filter((item) => GENDAI_WORD_DOMAINS.includes(item.domain) && item.title && item.title.length >= 2 && KANJI_OR_KATAKANA.test(item.title))
  .sort((a, b) => b.title.length - a.title.length)
const wordCache = new Map()

export function gendaiWordRanges(passage, sentenceIndex) {
  const key = `${passage.id}:${sentenceIndex}`
  if (wordCache.has(key)) return wordCache.get(key)
  const text = passage.sentences[sentenceIndex]?.text ?? ''
  const taken = []
  for (const blank of passage.blanks ?? []) {
    if (blank.sentence !== sentenceIndex) continue
    const start = text.indexOf(blank.text)
    if (start >= 0) taken.push({ start, end: start + blank.text.length, blank: true })
  }
  const ranges = []
  for (const item of WORD_ITEMS) {
    let from = 0
    for (;;) {
      const start = text.indexOf(item.title, from)
      if (start < 0) break
      const end = start + item.title.length
      from = start + 1
      // 前に漢字が続く所（美意識 の 意識）は別の語なので当てない。
      if (start > 0 && KANJI.test(text[start - 1])) continue
      if (taken.some((range) => range.start < end && start < range.end)) continue
      const range = { start, end, id: item.id, title: item.title }
      taken.push(range)
      ranges.push(range)
    }
  }
  ranges.sort((a, b) => a.start - b.start)
  wordCache.set(key, ranges)
  return ranges
}

// ③構造の最後の要旨。小説・随筆は客観的に書いた要旨（key-points.js）、評論・実用的な文章は国語辞書の資料と同じ要旨。
const GIST_LABELS = Object.freeze({
  criticism: '要旨（筆者の主張）',
  practical: '要旨（文章の目的と要点）',
  essay: '要旨（体験と、筆者の考え）',
  novel: '要旨（場面の流れ）',
})
export function gendaiGistOf(passage) {
  if (!passage) return null
  const literary = passage.kind === 'novel' || passage.kind === 'essay'
  const text = literary ? GENDAI_LITERARY_GISTS[passage.id] : GENDAI_PASSAGE_SUMMARIES[passage.id]?.summary
  return text ? { label: GIST_LABELS[passage.kind] ?? '要旨', text } : null
}
