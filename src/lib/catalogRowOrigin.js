import { etymologyStoryForWord } from '../data/vocab.js'

// 英単語・熟語の一覧の行に、分野・学習日・テスト日の代わりに出す語源（2026-12-08）。
// 一覧のまま「なぜこの意味か」を確かめられるよう、暗記カードの「語の成り立ち」「成り立ち」と同じ本文を出す。
//   英単語 … 手で確かめた語の成り立ち（etymologyStoryForWord）。自作単語は自分で書いた語の成り立ち
//   熟語   … 成り立ち（語に分けた意味から今の意味への筋道）＝熟語の語源
//   構文   … 語源がないので、カードと同じ「この文のポイント」
const PHRASE_KINDS = new Set(['idiom', 'syntax'])

/** 英単語・熟語・構文の項目か（一覧の行で、分野・学習日の代わりに語源を出す項目）。 */
export function isWordOrPhraseItem(item) {
  if (!item || typeof item !== 'object') return false
  if (PHRASE_KINDS.has(item.kind) && typeof item.phrase === 'string') return true
  return typeof item.word === 'string' && /[A-Za-z]/.test(item.word) && (Boolean(item.etymology) || Boolean(item.custom))
}

/** 一覧の行に出す語源。{ label, text }。英単語・熟語でない項目は null。本文がない自作単語は text が空。 */
export function catalogRowOrigin(item) {
  if (!isWordOrPhraseItem(item)) return null
  if (PHRASE_KINDS.has(item.kind) && typeof item.phrase === 'string') {
    return item.kind === 'syntax'
      ? { label: 'ポイント', text: item.origin ?? '' }
      : { label: '語源', text: item.origin ?? '' }
  }
  if (item.custom) return { label: '語源', text: typeof item.customEtymology === 'string' ? item.customEtymology : '' }
  return { label: '語源', text: etymologyStoryForWord(item)?.note ?? '' }
}
