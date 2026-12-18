// 読み方の説明の文を、記号の文字（▷◁・▷・◁・⬜︎・◯）とふつうの文字に分ける（requests/2026-12-18-key-points-mark-figures.json）。
// 記号は部品 src/components/MarkFigure.jsx が④文型と同じ図形で描く。長いものから先に照らす。
export const MARK_GLYPHS = Object.freeze([
  ['▷◁', 'contrast'],
  ['▷', 'forward'],
  ['◁', 'reason'],
  ['⬜︎', 'summary'],
  ['⬜', 'summary'],
  ['◯', 'add'],
])
const PATTERN = new RegExp(`(${MARK_GLYPHS.map(([glyph]) => glyph).join('|')})`, 'u')
const KIND_OF = Object.fromEntries(MARK_GLYPHS)

/** 文を [{ text } | { kind }] に分ける。 */
export function markTextParts(text) {
  return `${text}`.split(PATTERN).filter((part) => part !== '').map((part) => (KIND_OF[part] ? { kind: KIND_OF[part] } : { text: part }))
}
