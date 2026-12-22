// 英単語の暗記・意味・スペルに何問かに1問差し込む「10語を含む文章」（2026-12-14 の5語の英文を、
// 2026-12-15 の依頼 requests/2026-12-15-ten-word-passages.json で10語の文章に置き換えた）。
// 2026-12-22 の依頼 requests/2026-12-22-recall-passages-all.json で、準2級〜1級は前後を手がかりに思い出す文章
// （100〜140語）に置き換えた。5〜3級は1〜3文・45語以内のまま。
// 文章は src/data/word-sentences/ に級ごとに手で書いた。1つの文章に同じ級の見出し語が10入り、
// 10語にはその文章の中での意味（文中の意味）を添える。題材は入試の長文に出そうなもの（5〜3級は高校入試、
// 準2級〜1級は大学入試）。全見出し語がどれかの文章の10語に入る（scripts/check-word-sentences.mjs が確かめる）。
// 画面下部の枠の「出題」で差し込みをオフにできる（設定 wordSentenceInsert、既定はオン）。
import { WORD_SENTENCE_LEVELS } from '../data/word-sentences/index.js'

// 何問（何枚）答えるごとに文章の問題を1回差し込むか。1つの文章に入る学ぶ語の数と同じ。
export const WORD_SENTENCE_INTERVAL = 10
export const WORD_SENTENCE_WORDS = 10

// 差し込むか（画面下部の枠の「出題」の切り替え）。既定はオン。
export const wordSentenceInsertOn = (settings) => settings?.wordSentenceInsert !== false

// 文章1つを、画面と確認の道具が使う形にする。
// topic は入試の長文の題材。targets は文章に出てくる順。form は文章の中の形（plays・Sunday など）、wordId は見出し語の id。
export function toWordSentence(row, level, index) {
  const [topic, en, ja, targets] = row
  return {
    id: `${level}-${index + 1}`,
    level,
    topic,
    en,
    ja,
    // clue（本文の中の手がかり）と why（手がかりの説明）は、前後から思い出す文章だけが持つ。
    targets: targets.map(([form, wordId, gloss, clue, why]) => (clue ? { form, wordId, gloss, clue, why } : { form, wordId, gloss })),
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

// 前後を手がかりに思い出す文章か（10語とも手がかりを持つ）。暗記の画面はこの文章だけ RecallPassage で出す。
export const isRecallPassage = (sentence) => sentence.targets.every((target) => target.clue)

// 思い出す画面の区切り。index の語の手がかりに当たる所へ clue: true を付ける（index が null なら付けない）。
// 手がかりの中にほかの学ぶ語が入ることもあるので、語の区切りと手がかりの区切りの両方で切る。
export function recallParts(sentence, index = null) {
  const parts = sentenceParts(sentence).map((part) => (part.target === undefined ? part : { ...part, text: sentence.targets[part.target].form }))
  if (index === null) return parts
  const { clue } = sentence.targets[index]
  const from = sentence.en.indexOf(clue)
  const to = from + clue.length
  let at = 0
  return parts.flatMap((part) => {
    const start = at
    at += part.text.length
    const cuts = [0, from - start, to - start, part.text.length].map((cut) => Math.min(Math.max(cut, 0), part.text.length))
    return cuts.slice(1).flatMap((end, n) => (end > cuts[n] ? [{ ...part, text: part.text.slice(cuts[n], end), ...(n === 1 ? { clue: true } : {}) }] : []))
  })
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

// 直前に答えた語（新しい順）のうち、差し込む文章を選ぶのに見る数。
export const recentForSentence = (answeredWordOrder) => [...answeredWordOrder].reverse().slice(0, WORD_SENTENCE_INTERVAL)

// 答えた数が区切りに来たら差し込む。英語の見出し語（辞書の語）だけが文章を持つ。enabled が false なら差し込まない。
export function sentenceDue(answeredCount, enabled = true) {
  return enabled !== false && answeredCount > 0 && answeredCount % WORD_SENTENCE_INTERVAL === 0
}
