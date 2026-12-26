// 読み方の説明の文を、記号の文字（▷◁・▷・◁・⬜︎・◯・◇）とふつうの文字に分ける（requests/2026-12-18-key-points-mark-figures.json）。
// 記号は部品 src/components/MarkFigure.jsx が④文型と同じ図形で描く。長いものから先に照らす。
// 記号のすぐ後ろに {語} を書くと、その語に図形を重ねて描く（▷◁{However}。requests/2026-12-20-reading-method-with-marks.json）。
// 語に重ねるときだけ使える記号：〓{語}＝指す言葉の二重下線、〰{語}＝主張の波線、（{語}）＝例の括弧。
export const MARK_GLYPHS = Object.freeze([
  ['▷◁', 'contrast'],
  ['▷', 'forward'],
  ['◁', 'reason'],
  ['⬜︎', 'summary'],
  ['⬜', 'summary'],
  ['◯', 'add'],
  ['◇', 'question'],
])
// 語に重ねるときだけの記号（語なしでは、ふつうの文字のまま出す）
export const MARK_WORD_GLYPHS = Object.freeze([
  ['〓', 'ref'],
  ['〰', 'wavy'],
])
const glyphs = [...MARK_GLYPHS, ...MARK_WORD_GLYPHS].map(([glyph]) => glyph).join('|')
const PATTERN = new RegExp(`((?:${glyphs})\\{[^{}]*\\}|（\\{[^{}]*\\}）|${MARK_GLYPHS.map(([glyph]) => glyph).join('|')})`, 'u')
const KIND_OF = Object.fromEntries([...MARK_GLYPHS, ...MARK_WORD_GLYPHS])

/** 文を [{ text } | { kind } | { kind, word }] に分ける。 */
export function markTextParts(text) {
  return `${text}`.split(PATTERN).filter((part) => part !== '').map((part) => {
    if (KIND_OF[part]) return { kind: KIND_OF[part] }
    const example = part.match(/^（\{([^{}]*)\}）$/u)
    if (example) return { kind: 'example', word: example[1] }
    const worded = part.match(/^(.+?)\{([^{}]*)\}$/u)
    if (worded && KIND_OF[worded[1]]) return { kind: KIND_OF[worded[1]], word: worded[2] }
    return { text: part }
  })
}
