// 暗記の「10語を含む文章」の、下線のない語の文の中での意味（src/data/word-sentences/glosses.js）を全件で確かめる
// （依頼 requests/2026-12-22-passage-word-tap.json）。
//   --check              全文章の下線のない語が、どれも意味を1つ持ち、全文章が通しで読んだ記録と合うか
//   --show <文章id> …    文章を、語番号と意味つきで出す（読むとき・直すとき）
//   --stamp <級|文章id …>  英文・和訳・下線の10語の意味・下線のない全部の語の意味を1本ずつ通しで読んだ記録を押す（読まずに押さない）
// 2026-12-23 依頼「10語文を全て監査してみなさい。」で、型ごとの洗い出しや抜き取りの記録（full・type）をやめ、
// 全文章を通しで読んだ記録（read）だけにした。英文・和訳・10語の意味・語の意味のどれを変えても、読み直して押すまで通らない。
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { WORD_SENTENCES } from '../src/lib/wordSentences.js'
import {
  glossDefaults,
  glossLineIds,
  glossOwnIndexes,
  isNumberWord,
  plainWords,
  wordSentenceGlossTable,
} from '../src/lib/wordSentenceGlosses.js'

const REVIEW_PATH = fileURLToPath(new URL('../docs/audits/word-sentence-glosses-reviewed.json', import.meta.url))
const readReviewed = () => {
  try {
    return JSON.parse(readFileSync(REVIEW_PATH, 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT') return {}
    throw error
  }
}
const fingerprint = (sentence) => createHash('sha256')
  .update(JSON.stringify([
    sentence.en,
    sentence.ja,
    sentence.targets.map((target) => [target.form, target.gloss]),
    wordSentenceGlossTable(sentence).map((entry) => [entry.indices, entry.gloss]),
  ]))
  .digest('hex').slice(0, 16)

// 意味は1つだけ：区切り（・、／、；、。）を並べない。（ ）の中の説明と、カタカナの名前の中の「・」は数えない。品詞の名前も書かない。
const bare = (gloss) => gloss.replace(/（[^）]*）/g, '').replace(/([ァ-ヶー])・(?=[ァ-ヶ])/g, '$1')
const glossProblem = (gloss) => {
  if (!gloss) return '意味がない'
  if (/[・／/；;。\t|]/.test(bare(gloss))) return '意味が1つでない'
  if (/^(名詞|動詞|形容詞|副詞|前置詞|接続詞|代名詞)/.test(gloss)) return '品詞の名前がある'
  if ((gloss.match(/（/g) ?? []).length !== (gloss.match(/）/g) ?? []).length) return '括弧がそろわない'
  if (/[A-Za-z]{2,}/.test(bare(gloss)) && !/[ぁ-んァ-ヶ一-龠]/.test(gloss) && !/^[A-Z]+$/.test(gloss)) return '日本語でない'
  return null
}

export function auditWordSentenceGlosses() {
  const reviewed = readReviewed()
  const problems = []
  const unreviewed = []
  const used = new Set()
  let words = 0
  let glossed = 0
  let read = 0
  const ids = new Set(WORD_SENTENCES.map((sentence) => sentence.id))
  for (const id of glossLineIds()) if (!ids.has(id)) problems.push(`${id}：この文章はない`)
  for (const sentence of WORD_SENTENCES) {
    const plain = plainWords(sentence)
    const table = wordSentenceGlossTable(sentence)
    const own = new Set(glossOwnIndexes(sentence.id))
    for (const index of own) if (!(index < plain.length)) problems.push(`${sentence.id}：語番号 ${index} の語はない`)
    plain.forEach((word, index) => {
      words += 1
      if (!own.has(index)) used.add(word.toLowerCase())
      const problem = glossProblem(table[index]?.gloss)
      if (problem) problems.push(`${sentence.id} ${index} ${word}：${problem}「${table[index]?.gloss ?? ''}」`)
      else glossed += 1
    })
    if (reviewed[sentence.id] === `read ${fingerprint(sentence)}`) read += 1
    else unreviewed.push(sentence.id)
  }
  for (const word of glossDefaults().keys()) if (!used.has(word)) problems.push(`${word}：いちばん多い意味を使う文章がない`)
  for (const id of Object.keys(reviewed)) if (!ids.has(id)) problems.push(`${id}：読んだ記録の文章がない`)
  return { sentences: WORD_SENTENCES.length, words, glossed, read, problems, unreviewed }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , mode, ...ids] = process.argv
  if (mode === '--show') {
    for (const sentence of WORD_SENTENCES.filter((item) => ids.includes(item.id))) {
      const table = wordSentenceGlossTable(sentence)
      console.log(`◆${sentence.id} ${sentence.en}\n${sentence.ja}`)
      console.log(plainWords(sentence).map((word, index) => `${index}:${word}(${isNumberWord(word) ? '' : table[index].gloss}${table[index].phrase ? `＝${table[index].indices.join(',')}` : ''})`).join(' '))
    }
  } else {
    if (mode === '--stamp') {
      const live = new Set(WORD_SENTENCES.map((sentence) => sentence.id))
      const next = Object.fromEntries(Object.entries(readReviewed()).filter(([id]) => live.has(id)))
      for (const sentence of WORD_SENTENCES) {
        if (ids.includes(sentence.level) || ids.includes(sentence.id)) next[sentence.id] = `read ${fingerprint(sentence)}`
      }
      writeFileSync(REVIEW_PATH, `${JSON.stringify(Object.fromEntries([...live].filter((id) => next[id]).map((id) => [id, next[id]])), null, 1)}\n`)
    }
    const { sentences, words, glossed, read, problems, unreviewed } = auditWordSentenceGlosses()
    console.log(`文章 ${sentences} 本・下線のない語 ${words} 語中 ${glossed} 語に、文の中での意味が1つある（通しで読んだ文章 ${read} 本）`)
    for (const problem of problems.slice(0, 100)) console.log(`✗ ${problem}`)
    if (unreviewed.length) console.log(`読んだ記録と合わない文章 ${unreviewed.length}：${unreviewed.slice(0, 20).join(' ')}`)
    if (problems.length || unreviewed.length) process.exitCode = 1
    else console.log('✅ 全文章を通しで読み、下線のない語の意味はすべてそろっている')
  }
}
