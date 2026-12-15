// 長文の②語句の段の、不定詞の to の用法と訳（requests/2026-12-15-infinitive-usage-gloss.json）。
// 2026-12-15 利用者：to deal with で、to が「不」としか表示されない。〜すること、で下に出るボックスには、不定詞の名詞的用法なり、
//   和訳にあった訳を表示するべきではないか？（確認への答え：to から動詞までつなぎ用法と訳／ボックスは用法の名前と文の訳）
// 用法は④文型の構造台帳に人が読んで書いた {to:名詞|}・{to:補語|}・{to:副詞(目的)|}・{to:形容詞>名詞|} などから決める。
// 用法の鍵は src/data/reading-infinitive-usages.js（noun・adjective・purpose など）。構造台帳に不定詞のまとまりがない to は、人が読んだ台帳 scripts/data/reading-infinitive-review.tsv で決める（前置詞なら「-」）。
// 訳は、本動詞の文脈の意味の頭（漢字）を⑤和訳・③直訳の中で探し、そこから続くかなまでを採る（対処するために）。
import { readFileSync } from 'node:fs'
import { tokenize } from '../../src/lib/text.js'
import { READING_SENTENCE_STRUCTURES } from '../../src/data/reading-structures/index.js'
import { BASIC_READING_STRUCTURES } from '../../src/data/basic-reading/structures/index.js'
import { LITERATURE_SENTENCE_STRUCTURES } from '../../src/data/literature-structures/index.js'
import { WRITING_EXAM_READING } from '../../src/data/writing-exam-reading/index.js'
import { INFINITIVE_USAGES, INFINITIVE_LABELS } from '../../src/data/reading-infinitive-usages.js'

const root = new URL('../..', import.meta.url).pathname
export const INFINITIVE_REVIEW_PATH = `${root}scripts/data/reading-infinitive-review.tsv`

const norm = (word) => word.toLowerCase().replace(/’/g, "'")
const words = (text) => tokenize(text).filter((token) => token.word).map((token) => norm(token.word))

/** その文の④文型の構造台帳の書き方（なければ ''）。 */
export function structureMarkupOf(id, index) {
  if (id.startsWith('writing:')) return WRITING_EXAM_READING[id.slice(8)]?.[index]?.st ?? ''
  const table = READING_SENTENCE_STRUCTURES[id] ?? BASIC_READING_STRUCTURES[id] ?? LITERATURE_SENTENCE_STRUCTURES[id]
  return table?.[index]?.markup ?? ''
}

const close = (text, from, open, shut) => {
  let depth = 0
  for (let at = from; at < text.length; at += 1) {
    if (text[at] === open) depth += 1
    else if (text[at] === shut) {
      depth -= 1
      if (!depth) return at
    }
  }
  return text.length
}
const plain = (text) => text.replace(/\{[^|{}]*\|/g, ' ').replace(/[{}|]/g, ' ').replace(/\[[^\s\]]+ /g, ' ').replace(/\]/g, ' ')

// 構造台帳の種類 → 用法の鍵。
const KIND_USAGE = { 名詞: 'noun', 補語: 'complement', '副詞(目的)': 'purpose', '副詞(形容詞)': 'adverbAdjective', '副詞(程度)': 'degree', '副詞(原因)': 'cause', '副詞(結果)': 'result' }
const usageOfKind = (kind) => (kind.startsWith('形容詞') ? 'adjective' : KIND_USAGE[kind] ?? null)
// how to・where to・whether to などの疑問詞＋to は、構造台帳では {疑問詞to| …}。名詞のはたらきをする。

/** まとまりの中身の、入れ子に入っていない [V …] の要素。[{ offset（中身の頭から何語目）, words }] */
function topLevelVerbs(body) {
  const out = []
  let depth = 0
  for (let at = 0; at < body.length; at += 1) {
    const char = body[at]
    if (char === '{') depth += 1
    else if (char === '}') depth -= 1
    else if (depth === 0 && body.startsWith('[V ', at)) {
      const end = close(body, at, '[', ']')
      out.push({ offset: words(plain(body.slice(0, at))).length, words: words(plain(body.slice(at + 3, end))) })
      at = end
    }
  }
  return out
}

/** 構造台帳の不定詞のまとまりと前置詞句。[{ usage, allWords, verbs: [{ offset, words }] }]、前置詞句は usage '-'。 */
export function infinitiveGroups(markup = '') {
  const out = []
  for (const match of markup.matchAll(/\{(to:[^|]*|疑問詞to|前[^|]*)\|/g)) {
    const end = close(markup, match.index, '{', '}')
    const body = markup.slice(match.index + match[0].length, end)
    const allWords = words(plain(body))
    if (match[1].startsWith('前')) {
      out.push({ usage: '-', allWords, verbs: allWords[0] === 'to' ? [{ offset: 0, words: allWords.slice(0, 2) }] : [] })
      continue
    }
    const usage = match[1] === '疑問詞to' ? 'wh' : usageOfKind(match[1].slice(3))
    // in order to protect・so as to keep の V は to から。
    const verbs = topLevelVerbs(body).flatMap((verb) => {
      const at = verb.words.indexOf('to')
      return at < 0 ? [] : [{ offset: verb.offset + at, words: verb.words.slice(at) }]
    })
    out.push({ usage, allWords, verbs })
  }
  return out
}

/** 人が読んだ台帳。`${id}\t${n}\t${at}` → { usage, meaning } */
export function readInfinitiveReview() {
  const review = new Map()
  let text = ''
  try { text = readFileSync(INFINITIVE_REVIEW_PATH, 'utf8') } catch { return review }
  for (const line of text.split('\n')) {
    if (!line || line.startsWith('#')) continue
    const [id, n, at, word, usage, meaning = ''] = line.split('\t')
    review.set(`${id}\t${n}\t${at}`, { word, usage, meaning })
  }
  return review
}

const occurrences = (list, sentenceWords) => {
  const out = []
  for (let start = 0; start + list.length <= sentenceWords.length; start += 1) {
    if (list.every((word, offset) => sentenceWords[start + offset] === word)) out.push(start)
  }
  return out
}

/**
 * 不定詞の to（文の at 番目の語）の用法。構造台帳のまとまりが文のどこにあるかを語の並びで求め、まとまりの中の to で始まる [V …]
 * （並列の to watch, and to follow のように2つ以上あれば、それぞれ）が at から始まるものを採る。{ usage, vWords } か、
 * 前置詞なら { usage: '-' }、決まらなければ null。
 */
export function infinitiveUsageAt(id, index, sentenceWords, at) {
  const groups = infinitiveGroups(structureMarkupOf(id, index))
  const found = []
  for (const group of groups) {
    for (const start of occurrences(group.allWords, sentenceWords)) {
      for (const verb of group.verbs) if (start + verb.offset === at) found.push({ group, verb })
    }
  }
  // 入れ子のまとまり（to 不定詞の中の to 不定詞）は、内側（語の少ないほう）を採る。前置詞句より不定詞を先に。
  found.sort((a, b) => (a.group.usage === '-') - (b.group.usage === '-') || a.group.allWords.length - b.group.allWords.length)
  // まとまりの語の並びが文と合わないとき（引用符の中の短縮形の分け方など）は、to と次の語が合う V を採る。
  if (!found.length) {
    for (const group of groups) {
      for (const verb of group.verbs) if (verb.words.slice(0, 2).every((word, offset) => sentenceWords[at + offset] === word)) found.push({ group, verb })
    }
    if (new Set(found.map((item) => item.group.usage)).size > 1) return null
  }
  const hit = found[0]
  if (!hit) return null
  return hit.group.usage === '-' ? { usage: '-', vWords: [] } : { usage: hit.group.usage, vWords: hit.verb.words }
}

export const usageLabel = (usage) => INFINITIVE_LABELS[usage]
export const usageInfo = (usage) => INFINITIVE_USAGES[usage]

// 訳の頭：文脈の意味から〜・（）・A／B を外し、最初の漢字・カタカナの続き（なければ、頭の助詞を外したかなの頭2字）。
const headOf = (gloss) => {
  const bare = String(gloss ?? '').split(/[・／]/)[0].replace(/[〜（）()A-Za-z]/g, '')
  const kanji = bare.match(/[\u3400-\u9fff々ァ-ヴー]+/u)?.[0]
  if (kanji) return kanji
  return bare.replace(/^(?:に|を|が|へ)/u, '').slice(0, 2)
}
const TRAIL = /(?:を|が|も|、|。|」|』|です|でした|ではありません|(?<![にでと])は)+$/u
// 語尾を整える：頭のかっこ書き（（その部分は））と終わりの助詞を外し、「ために」「ように」「のを」の先（作られた・助けます）を切る。
const trim = (text) => {
  let out = text.trim().replace(/^（[^）]*）/u, '').replace(/^[「『]/u, '')
  out = out.replace(/(ために|ように)[^（）]+$/u, '$1').replace(/のを.+$/u, 'の')
  out = out.replace(TRAIL, '').replace(TRAIL, '')
  if ((out.match(/）/g) ?? []).length > (out.match(/（/g) ?? []).length) out = out.replace(/）$/u, '')
  if ((out.match(/（/g) ?? []).length > (out.match(/）/g) ?? []).length) out += '）'
  return out
}

/**
 * 不定詞のまとまりの訳。③直訳の語句（英語のまとまりに合わせた訳）の中で本動詞の文脈の意味の頭を探し、そこから語句の終わりまでを採る
 * （紙の模型を作るために → 作るために）。頭が直訳になければ、直訳の語句の目的語（〜を）より後ろ（すみかをこわすより → こわすより）。
 * 直訳の語句がなければ⑤和訳の中で、頭から続くかなまで。
 */
export function infinitiveMeaning(gloss, units = [], ja = '') {
  const head = headOf(gloss)
  if (head) {
    for (const unit of units) {
      let at = unit.indexOf(head)
      if (at < 0) continue
      // 頭が熟語の途中（参加の加）なら、熟語の頭まで前へ伸ばす。
      while (at > 0 && /[\u3400-\u9fff々]/u.test(unit[at - 1])) at -= 1
      return trim(unit.slice(at))
    }
  }
  if (units.length) {
    // 目的語（〜を）より後ろ（すみかをこわすより → こわすより）。その中で、助詞のすぐあとに漢字が続くところがあれば、
    // そこから後ろ（この問題に対応するために → 対応するために）。
    const unit = trim(units[0])
    const after = unit.slice(unit.lastIndexOf('を') + 1)
    let cut = -1
    for (let at = 0; at + 1 < after.length; at += 1) if (/[にへでと]/u.test(after[at]) && /[\u3400-\u9fff々ァ-ヴー]/u.test(after[at + 1])) cut = at + 1
    const text = trim(cut > 0 ? after.slice(cut) : after)
    return text.length >= 2 ? text : unit
  }
  const at = head ? ja.indexOf(head) : -1
  if (at < 0) return ''
  let end = at + head.length
  while (end < ja.length && /[ぁ-ゖー]/u.test(ja[end]) && end - at < head.length + 8) end += 1
  return trim(ja.slice(at, end))
}
