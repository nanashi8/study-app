// 英作文のテーマ別の問題文（src/data/writing-theme-exams-*.js）を、段（①語句 ②直訳 ③文型 ④和訳）で読むための
// 英文のまとまり（文・見出し・表の行）に切り分ける（requests/2026-12-13-writing-exam-layers.json）。
// まとまりは問題文の順に番号を振り、台帳 src/data/writing-exam-reading/<課題id>.js の並びと1つずつ対応する。
//
// - 日本語の指示・導入の文・注・条件の日本語は切り分けない（どの段でもそのまま出す）。
// - 「〔ウェブサイト 2 〕 Get Your …」「設問 6 Write …」のように日本語の頭がつく文字列は、頭を日本語のまま残し、後ろの英語を切り分ける。
// - 英語の部分は行（\n）ごと、そのあと文の終わり（. ! ? と閉じ引用符）と全角の括弧の前で切る。
// - en は記号を外した本文（*・[[③|…]] の印を外す）。display は画面の①④で出す形（* と下線の印を残す）。

// 中黒「・」（行頭の印）は日本語に数えない。
const JAPANESE = /[ぁ-ヺー-ヿ㐀-鿿]/u
const LATIN = /[A-Za-z]/
const MARK = /\[\[([^|\]]*)\|([^\]]+)\]\]/gu
const ABBREVIATIONS = /(?:\b(?:Mr|Ms|Mrs|Dr|St|vs|e\.g|i\.e|a\.m|p\.m|U\.S|U\.K))\.$/u

export const plainWritingText = (text) => text.replace(MARK, '$2').replace(/\*(?=[A-Za-z])/gu, '')

// 文字列を、日本語の頭（そのまま出す）と英語の部分に分ける。日本語が英語の後ろにくる文字列は作らない（テストが止める）。
export function splitJapaneseHead(text) {
  let last = -1
  for (let index = 0; index < text.length; index += 1) if (JAPANESE.test(text[index])) last = index
  if (last < 0) return { head: '', english: text }
  let cut = last + 1
  // 日本語の頭は、英語の最初の文字（英字・注の * ・開きの引用符）の手前まで（「〔ウェブサイト 2 〕 Get …」の 2 〕 も頭）。
  while (cut < text.length && !/[A-Za-z*“"‘(\[]/u.test(text[cut])) cut += 1
  return { head: text.slice(0, cut), english: text.slice(cut) }
}

// 英語の部分を文のまとまりに切る（印 [[…]] は切らない）。
export function splitWritingSentences(english) {
  const out = []
  for (const line of english.split('\n')) {
    let start = 0
    let depth = 0
    for (let index = 0; index < line.length; index += 1) {
      if (line.startsWith('[[', index)) depth += 1
      if (line.startsWith(']]', index)) {
        depth = Math.max(0, depth - 1)
        // 印の中で文が終わり、すぐ印が閉じるとき（[[③|…to you?]] Thank you …）は、閉じたところで切る。
        if (!depth && /[.!?]/.test(line[index - 1] ?? '') && /^\s+[“"‘(A-Z*]/u.test(line.slice(index + 2))) {
          out.push(line.slice(start, index + 2).trim())
          start = index + 2
        }
        index += 1
        continue
      }
      if (depth) continue
      const char = line[index]
      // 全角の括弧（（Kumi, Tokyo, …）・（James））の前で切る。
      if (char === '（' && index > start && line.slice(start, index).trim()) {
        out.push(line.slice(start, index).trim())
        start = index
        continue
      }
      if (!/[.!?]/.test(char)) continue
      let end = index + 1
      while (end < line.length && /[”’)\]]/u.test(line[end])) end += 1
      const rest = line.slice(end)
      const piece = line.slice(start, end)
      if (!/^\s+(?:\[\[[^|\]]*\|)?[“"‘(A-Z*]/u.test(rest)) continue
      if (ABBREVIATIONS.test(piece.replace(/[”’)\]]+$/u, ''))) continue
      out.push(piece.trim())
      start = end
      index = end - 1
    }
    if (line.slice(start).trim()) out.push(line.slice(start).trim())
  }
  return out.filter((piece) => LATIN.test(piece))
}

// 1つの文字列を、日本語の頭と英文のまとまりの並びにする。
export function writingTextPieces(text) {
  const { head, english } = splitJapaneseHead(text)
  const sentences = LATIN.test(english) ? splitWritingSentences(english) : []
  return { head: sentences.length ? head : text, sentences: sentences.map((display) => ({ display, en: plainWritingText(display) })) }
}

// 問題文の英文のまとまりを、問題文の順に並べる（台帳の並びの正本）。
// 返す形：{ en, display, where }。where は「段落」「会話」などの置き場所（台帳と並びを見比べるため）。
export function writingExamUnits(exam) {
  const units = []
  const push = (text, where) => {
    for (const piece of writingTextPieces(text).sentences) units.push({ ...piece, where })
  }
  for (const [blockIndex, block] of (exam?.blocks ?? []).entries()) {
    const at = (label) => `${blockIndex + 1}:${block.t}${label ? `:${label}` : ''}`
    switch (block.t) {
      case 'text':
      case 'ask':
      case 'question':
        if (block.label) push(block.label, at('label'))
        push(block.text, at())
        break
      case 'passage':
        if (block.title) push(block.title, at('title'))
        block.paras.forEach((para, index) => push(para, at(`p${index + 1}`)))
        break
      case 'chat':
        block.lines.forEach(([, line], index) => push(line, at(`l${index + 1}`)))
        break
      case 'ads':
        for (const item of block.items) {
          push(item.title, at('title'))
          item.lines.forEach((line) => push(line, at('line')))
        }
        break
      case 'figures':
        for (const item of block.items) {
          push(item.title, at('title'))
          item.rows.forEach(([label]) => push(label, at('row')))
        }
        break
      case 'conditions':
        if (block.lead) push(block.lead, at('lead'))
        block.items.forEach((item) => push(item, at('item')))
        break
      default:
        break
    }
  }
  return units
}
