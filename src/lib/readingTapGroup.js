// 長文の②語句の段で語を押したときに開くまとまり（下線を曲線でつなぐ語の番号）と、その読み上げの文
// （requests/2026-12-16-reading-words-retap-speech.json）。
// 2026-12-16 利用者：タップした下線部が曲線でつながる語の発音もされない。→ 押した1語ではなく、開いたまとまりの語を本文の順に全部読む。
import { readingRoleAt } from '../data/reading-role-labels.js'

/** ②で押した語が開くまとまりの語の番号。働きの印のまとまり → 熟語 → その1語の順（LayeredReadingText の下線の意味と同じ決め方）。 */
export function readingTapGroup(contextId, index, wordIndex, phrase = null) {
  const role = readingRoleAt(contextId, index, wordIndex)
  if (role) return role.indices
  if (phrase) return phrase.indices
  return [wordIndex]
}

/** まとまりの語を本文の順に並べた読み上げの文（words は文の押せる語の並び）。 */
export function readingGroupSpeech(words, indices) {
  return [...indices].sort((a, b) => a - b).map((at) => words[at]).filter(Boolean).join(' ')
}
