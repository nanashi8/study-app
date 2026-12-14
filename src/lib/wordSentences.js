// 英単語の暗記・意味・スペルに何問かに1問差し込む「5語を含む短い英文」（2026-12-14 利用者の依頼）。
// 英文は src/data/word-sentences/ に級ごとに手で書いた。1文に同じ級の見出し語が5つ入り、
// 5語にはその英文の中での意味（文中の意味）を添える。全見出し語がどれかの英文の5語に入る
// （scripts/check-word-sentences.mjs が確かめる）。
import { WORD_SENTENCE_LEVELS } from '../data/word-sentences/index.js'

// 何問（何枚）答えるごとに英文の問題を1回差し込むか。
export const WORD_SENTENCE_INTERVAL = 5

// 英文1つを、画面と確認の道具が使う形にする。
// targets は英文に出てくる順。form は英文の中の形（plays・Sunday など）、wordId は見出し語の id。
export function toWordSentence(row, level, index) {
  const [en, ja, targets] = row
  return {
    id: `${level}-${index + 1}`,
    level,
    en,
    ja,
    targets: targets.map(([form, wordId, gloss]) => ({ form, wordId, gloss })),
  }
}

export const WORD_SENTENCES = Object.entries(WORD_SENTENCE_LEVELS)
  .flatMap(([level, rows]) => rows.map((row, index) => toWordSentence(row, level, index)))

const sentencesByWord = new Map()
for (const sentence of WORD_SENTENCES) {
  for (const target of sentence.targets) {
    if (!sentencesByWord.has(target.wordId)) sentencesByWord.set(target.wordId, [])
    sentencesByWord.get(target.wordId).push(sentence)
  }
}

export function sentencesForWord(wordId) {
  return sentencesByWord.get(wordId) ?? []
}

// 英文を、5語の位置で区切る。{ text } はそのままの文字、{ target } は5語の何番目か。
// 語は英文に出てくる順に、前から1つずつ探す（同じつづりが2回出ても前から順に当てる）。
export function sentenceParts(sentence) {
  const parts = []
  let rest = sentence.en
  sentence.targets.forEach((target, index) => {
    const at = findWord(rest, target.form)
    if (at < 0) throw new Error(`英文に「${target.form}」が見つからない：${sentence.en}`)
    if (at > 0) parts.push({ text: rest.slice(0, at) })
    parts.push({ target: index })
    rest = rest.slice(at + target.form.length)
  })
  if (rest) parts.push({ text: rest })
  return parts
}

// 語の切れ目で一致する位置（ice cream のような空白入りの語も）。
function findWord(text, form) {
  let from = 0
  while (from <= text.length) {
    const at = text.indexOf(form, from)
    if (at < 0) return -1
    const before = at === 0 ? '' : text[at - 1]
    const after = text[at + form.length] ?? ''
    if (!/[A-Za-z'’-]/.test(before) && !/[A-Za-z]/.test(after)) return at
    from = at + 1
  }
  return -1
}

// 直前に答えた語（新しい順）から、差し込む英文を1つ選ぶ。
// その回にまだ出していない英文のうち、直前の語を多く含むものを選ぶ。同じ数なら新しく答えた語の英文。
export function pickWordSentence(recentWordIds = [], usedSentenceIds = new Set()) {
  const recent = new Set(recentWordIds)
  let best = null
  let bestScore = 0
  for (const wordId of recentWordIds) {
    for (const sentence of sentencesForWord(wordId)) {
      if (usedSentenceIds.has(sentence.id)) continue
      const score = sentence.targets.filter((target) => recent.has(target.wordId)).length
      if (score > bestScore) {
        best = sentence
        bestScore = score
      }
    }
  }
  return best
}

// 答えた数が区切りに来たら差し込む。英語の見出し語（辞書の語）だけが英文を持つ。
export function sentenceDue(answeredCount) {
  return answeredCount > 0 && answeredCount % WORD_SENTENCE_INTERVAL === 0
}
