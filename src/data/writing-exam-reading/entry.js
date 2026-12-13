// 英作文のテーマ別の問題文を段（①語句 ②直訳 ③文型 ④和訳）で読む台帳の1まとまり分
// （requests/2026-12-13-writing-exam-layers.json）。並びは src/lib/writingExamText.js の writingExamUnits と同じ。
//   en  … まとまりの英文（* と下線の印を外した形）。問題文と一字一句同じ
//   ja  … ④の和訳
//   lit … ②③の直訳（「英語の語句=訳 / …」。src/lib/reading-literal.js）。語句をつなぐと en と一語も違わない
//   st  … ③の入れ子の構造（記法は src/lib/reading-sentence-structure.js、決まりは docs/reading-passage-spec.md）。
//         見出し・時刻・表の行・名前だけの行のような文でないまとまりは書かない（③で文型の線を引かず、直訳だけを出す）
export const wr = (en, { ja, lit, st = null } = {}) => Object.freeze({ en, ja, lit, st, fragment: !st })
