// 英文の文字の大きさ（requests/2026-12-24-english-text-size.json）。
// 2026-12-24 利用者: 英文の長文のフォントサイズ以上のフォントサイズを英文で使うようにしなさい。
//
// 英文は、長文の本文（②語句・⑤和訳）と同じ大きさの text-english（src/index.css の --text-english）か、それより大きい字で出す。
// いつも英文が入る所は text-english を直接書く。英単語・日本語・英文のどれも入る共用の部品（一覧の行・選択肢の説明など）は、
// 中身を見てここの関数で決める。

// 正規表現の中の引用符は \u0027・\u0022 で書く（学習者の日本語の検査が、引用符の組を読み違えないように）。
const JAPANESE = /[぀-ヿ㐀-鿿]/
const words = (text) => text.match(/[A-Za-z][A-Za-z\u0027’-]*/g) ?? []

/** 日本語を含まない英語（語・語句・文）か。 */
export function isEnglishText(text) {
  return typeof text === 'string' && !JAPANESE.test(text) && words(text).length > 0
}

/** 英文（3語以上で . ? ! で終わる）か。 */
export function isEnglishSentence(text) {
  return isEnglishText(text) && words(text).length >= 3 && /[.?!…][\u0022”’\u0027)]*$/.test(text.trim())
}

/** 英文なら長文の本文と同じ大きさ、そうでなければ今までの大きさ（other）。 */
export const sentenceSize = (text, other = '') => (isEnglishSentence(text) ? 'text-english' : other)

/** 英語なら（語句だけの選択肢・題名でも）長文の本文と同じ大きさ、日本語なら今までの大きさ（other）。 */
export const englishSize = (text, other = '') => (isEnglishText(text) ? 'text-english' : other)
