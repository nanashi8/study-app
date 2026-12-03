// 社会・理科の要点の黒塗り（requests/2026-12-03-subject-point-blackout.json）。
// 要点の文を、見せる部分と隠す部分に分ける。隠すのは次の2つ。
//   ・出題箇所：書き足した文の〖 〗でかこんだ語句と、本文で marks に挙げた語句
//   ・重要語句：その単元の重要語句（2字以上）が文に出たところ。1字の語句（鉄・銅など）は〖 〗で書く
// 長い語を先に当て、重ならないように切る（「高気圧」の中の「気圧」は、「高気圧」が語句なら「高気圧」で隠す）。

export const MASK_OPEN = '〖'
export const MASK_CLOSE = '〗'

/** 〖 〗を外した、画面で読む文。 */
export const plainPointText = (text) => String(text ?? '').replaceAll(MASK_OPEN, '').replaceAll(MASK_CLOSE, '')

/** 〖 〗でかこんだ語句（書いた順）。 */
export function explicitMarks(text) {
  const marks = []
  for (const match of String(text ?? '').matchAll(/〖([^〖〗]+)〗/g)) marks.push(match[1])
  return marks
}

const autoTerms = (terms) => [...new Set((terms ?? []).filter((term) => term && [...term].length >= 2))]
  .sort((a, b) => b.length - a.length)

// 見せる部分の中で、語句（長い順）と出てくる語を隠す。
function splitByPhrases(text, phrases, kind) {
  let segments = [{ text, hidden: false }]
  for (const phrase of phrases) {
    if (!phrase) continue
    const next = []
    for (const segment of segments) {
      if (segment.hidden || !segment.text.includes(phrase)) { next.push(segment); continue }
      const parts = segment.text.split(phrase)
      parts.forEach((part, index) => {
        if (part) next.push({ text: part, hidden: false })
        if (index < parts.length - 1) next.push({ text: phrase, hidden: true, kind })
      })
    }
    segments = next
  }
  return segments
}

/**
 * 文を { text, hidden, kind } の並びにする。kind は 'mark'（出題箇所）か 'term'（重要語句）。
 *   text  … 〖 〗をふくむ文（書き足した文）か、本文
 *   terms … 単元の重要語句の名前
 *   marks … 本文で出題箇所として隠す語句（書き足した文では〖 〗を使う）
 *   show  … その要点では隠さずに見せる重要語句
 */
export function maskSegments(text, { terms = [], marks = [], show = [] } = {}) {
  const source = String(text ?? '')
  const base = []
  let last = 0
  for (const match of source.matchAll(/〖([^〖〗]+)〗/g)) {
    if (match.index > last) base.push({ text: source.slice(last, match.index), hidden: false })
    base.push({ text: match[1], hidden: true, kind: 'mark' })
    last = match.index + match[0].length
  }
  if (last < source.length) base.push({ text: source.slice(last), hidden: false })
  const markPhrases = [...new Set(marks)].sort((a, b) => b.length - a.length)
  // show … その要点では見せる語句（本文の語句の並びで手がかりを残すため。同じ単元の別の要点で隠す）。
  const termPhrases = autoTerms(terms.filter((term) => !show.includes(term)))
  return base.flatMap((segment) => {
    if (segment.hidden) return [segment]
    return splitByPhrases(segment.text, markPhrases, 'mark')
      .flatMap((part) => (part.hidden ? [part] : splitByPhrases(part.text, termPhrases, 'term')))
  })
}

/** 文の中で隠れる語句（重なりを除いた並び）。 */
export const hiddenPhrases = (text, options) => maskSegments(text, options).filter((segment) => segment.hidden).map((segment) => segment.text)

/**
 * 見出しで隠す語句：その要点の本文と書き足した文で隠れる2字以上の語句（長い順）。
 * 見出しに答えの語句がそのまま見えると、黒塗りを見なくても答えが分かるので、見出しでも同じ語句を隠す。
 */
export function pointHeadingMarks(point, terms = []) {
  const phrases = new Set()
  const texts = [[point.body, point.marks ?? []], ...(point.add ?? []).map((line) => [line, []])]
  for (const [text, marks] of texts) {
    for (const phrase of hiddenPhrases(text, { terms, marks, show: point.show ?? [] })) {
      if ([...phrase].length >= 2) phrases.add(phrase)
    }
  }
  return [...phrases].sort((a, b) => b.length - a.length)
}
