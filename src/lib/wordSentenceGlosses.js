// 暗記の「10語を含む文章」で、下線のない語を押したときに出す、文の中での意味を引く
// （requests/2026-12-22-passage-word-tap.json）。表は src/data/word-sentences/glosses.js。
// 語番号は、下線の10語を除いた語を前から0,1,2…と数えたもの。画面（TapWords）と同じ tokenize で数える。
import { GLOSS_DEFAULTS, GLOSS_LINES } from '../data/word-sentences/glosses.js'
import { sentenceParts } from './wordSentences.js'
import { tokenize } from './text.js'

const rows = (text) => text.split('\n').filter(Boolean).map((line) => line.split('\t'))
const pairs = (text) => (text ? text.split('|') : []).map((item) => {
  const at = item.indexOf(':')
  return [item.slice(0, at), item.slice(at + 1)]
})

const defaults = new Map(rows(GLOSS_DEFAULTS))
const lines = new Map(rows(GLOSS_LINES).map(([id, words, phrases]) => [id, { words, phrases }]))
const tables = new Map()

// 数字だけの語（40・1944）は、表に意味を持たない。
export const isNumberWord = (word) => /^\d+$/.test(word)

// 下線のない語を、画面が数える順に並べる。
export const plainWords = (sentence) => sentenceParts(sentence)
  .flatMap((part) => (part.text === undefined ? [] : tokenize(part.text).filter((token) => token.word).map((token) => token.word)))

// 文章1つの表：語番号 → { indices, gloss, phrase }。熟語の語は、どれを押しても熟語のまとまり。
export function wordSentenceGlossTable(sentence) {
  if (tables.has(sentence.id)) return tables.get(sentence.id)
  const line = lines.get(sentence.id)
  const own = new Map(pairs(line?.words).map(([index, gloss]) => [Number(index), gloss]))
  const table = plainWords(sentence).map((word, index) => ({
    indices: [index],
    gloss: isNumberWord(word) ? `数の${word}` : own.get(index) ?? defaults.get(word.toLowerCase()) ?? '',
    phrase: false,
  }))
  for (const [list, gloss] of pairs(line?.phrases)) {
    const entry = { indices: list.split(',').map(Number), gloss, phrase: true }
    for (const index of entry.indices) table[index] = entry
  }
  tables.set(sentence.id, table)
  return table
}

export const wordSentenceGloss = (sentence, index) => wordSentenceGlossTable(sentence)[index] ?? null

// 検査用：表の行にある文章 id・語番号。
export const glossLineIds = () => [...lines.keys()]
export const glossDefaults = () => defaults
export const glossOwnIndexes = (id) => {
  const line = lines.get(id)
  return [
    ...pairs(line?.words).map(([index]) => Number(index)),
    ...pairs(line?.phrases).flatMap(([list]) => list.split(',').map(Number)),
  ]
}
