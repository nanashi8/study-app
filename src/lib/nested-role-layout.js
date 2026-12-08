// 長文の④文型で、文の入れ子（主節の要素 → その中の節・句の要素 → さらに内側…）を語ごとに並べる道具。
// 2026-12-08 利用者の依頼「文型の入れ子構造を解説するようにしなさい」と、利用者の図：
//
//   The class found                  that
//   s----------- v------             o----
//      クラスは 分かりました ということが
//
// 英語の語句（③直訳の台帳の区切り）の真下に、外側から順に役割の線を1段ずつ引き、いちばん下に直訳を置く。
//   The class  found      (that  a list <of ideas>  was  often  helpful).
//   S───────   V──────    O that節─────────────────────────────────────
//                         接──   S──────────────    V──  M────  C──────
//   クラスは    わかりました  アイデアの一覧は〜ということが   しばしば役に立った
//
// 語の段は構造台帳（reading-sentence-structure.js の root の木）から、語句の区切りは直訳の台帳から作る。

import { structureElementSize, structureWordMatches, structureWords } from './reading-sentence-structure.js'
import { MODIFIER_NAMES } from './translation-roles.js'
import { numberWords, textPieces } from './structure-parallel-layout.js'

// 線の頭に書く役割の記号。
export const NESTED_ROLE_CODE = Object.freeze({
  S: 'S',
  V: 'V',
  O: 'O',
  O1: 'O1',
  O2: 'O2',
  C: 'C',
  M: 'M',
  接: '接',
  独: '独',
  仮S: '仮S',
  真S: '真S',
  仮O: '仮O',
  真O: '真O',
  挿入文: '挿入',
})

// 要素の中にある節・句の短い名前（線の頭で役割の記号に続ける）。前置詞句は括弧 < > で分かるので名前を出さない。
const UNIT_NAME = Object.freeze({
  that節: 'that節',
  that省略: 'that節（that省略）',
  同格that: '同格のthat節',
  関係: '関係詞節',
  '関係,': '関係詞節',
  関係省略: '関係詞節（関係詞省略）',
  疑問詞節: '疑問詞節',
  疑問詞to: '疑問詞＋to不定詞',
  what節: 'what節',
  whether節: 'whether節',
  if節: 'if節',
  副詞節: '副詞節',
  to: 'to不定詞句',
  原形: '原形不定詞',
  動名詞: '動名詞句',
  ing限定: '-ing形の句',
  現在分詞: '現在分詞句',
  過去分詞: '過去分詞句',
  分詞構文: '分詞構文',
  同格: '同格の名詞句',
  挿入: '挿入句',
  数量: '数の句',
  反復: 'くり返しの句',
  形容詞: '形容詞句',
  成句: '決まった言い方',
  引用: '引用',
  強調: '強調構文',
})

export function nestedUnitName(unit) {
  if (!unit || unit.base === '前') return ''
  const name = UNIT_NAME[unit.base] ?? unit.base
  // 副詞節（時）・分詞構文（条件）のように、台帳の細かい種類が日本語なら添える。
  if ((unit.base === '副詞節' || unit.base === '分詞構文') && unit.detail && !/[A-Za-z]/.test(unit.detail)) {
    return `${name}（${unit.detail}）`
  }
  return name
}

// 要素の直下にある節・句（前置詞句と並列の箱は除き、並列の中の節は1つ目のもの）。
function innerUnit(element) {
  for (const child of element.children ?? []) {
    if (child.kind !== 'unit') continue
    if (child.base === '前') continue
    return child
  }
  return null
}

/**
 * 語ごとの入れ子の段。返り値は本文の語の順の配列で、1語ごとに外側からの段の並び
 * [{ id, role, code, unitName, modifierName, label, words, text }]。id は要素ごとに1つ（同じ要素の続きの語を見分ける）。
 * modifierName … M の呼び名（1語は修飾語、主語と動詞の組のないまとまりは修飾句、組のあるまとまりは修飾節。
 *                requests/2026-10-29-modifier-word-phrase-clause.json）
 * label … 線の頭に書く名前（S・V・O that節・M 修飾語・M 修飾節・副詞節（時）など）
 * words・text … その要素の語の数と英語
 */
export function nestedWordLevels(structure) {
  if (!structure?.root) return null
  const words = []
  let nextId = 0
  const walk = (nodes, levels) => {
    for (const node of nodes) {
      if (node.kind === 'text') {
        for (const match of structureWordMatches(node.text)) words.push({ word: match.word, levels })
        continue
      }
      if (node.kind === 'element') {
        const unit = innerUnit(node)
        const code = NESTED_ROLE_CODE[node.role] ?? node.role
        const unitName = nestedUnitName(unit)
        const modifierName = node.role === 'M' ? MODIFIER_NAMES[structureElementSize(node)] ?? '' : ''
        const label = [code, [modifierName, unitName].filter(Boolean).join('・')].filter(Boolean).join(' ')
        walk(node.children, [...levels, { id: nextId++, role: node.role, code, unitName, modifierName, label }])
        continue
      }
      // 語り手が文の途中に差し込んだ文（挿入文）は主節の要素ではないので、「挿入」の段を1つ足す。
      if (node.base === '挿入文') {
        walk(node.children, [...levels, { id: nextId++, role: '挿入文', code: NESTED_ROLE_CODE.挿入文, unitName: '', modifierName: '', label: NESTED_ROLE_CODE.挿入文 }])
        continue
      }
      walk(node.children, levels)
    }
  }
  walk(structure.root, [])
  // 要素ごとの語の数と英語を、その要素の段に持たせる。
  const members = new Map()
  for (const word of words) {
    for (const level of word.levels) {
      if (!members.has(level)) members.set(level, [])
      members.get(level).push(word.word)
    }
  }
  for (const [level, list] of members) {
    level.words = list.length
    level.text = list.join(' ')
    Object.freeze(level)
  }
  return words
}

/**
 * ④文型の小片。括弧つきの英文（structure.markedSentence）を語・括弧・記号の小片に分け、語には
 * levels（nestedWordLevels）と phrase（直訳の語句の番号）を付ける。
 * literal … 直訳の語句 [{ en, ja }]。語句の語の数を合わせて本文の語に当てる。合わなければ phrase は付けない。
 * sentenceEn … 本文の英文（括弧つきの英文で語の数が合わないときに使う）。
 */
export function nestedRolePieces(structure, literal = [], sentenceEn = '') {
  const levels = nestedWordLevels(structure)
  if (!levels) return null
  const countWords = (list) => list.filter((piece) => piece.type === 'word').length
  let pieces = numberWords(textPieces(structure.markedSentence ?? ''))
  // 括弧つきの英文で語の数え方がずれる文（keep ’em の ’em が前の語に付く）は、括弧のない本文で組む。
  if (countWords(pieces) !== levels.length) pieces = numberWords(textPieces(sentenceEn))
  const wordCount = countWords(pieces)
  if (wordCount !== levels.length) return null
  // 直訳の語句ごとの語の数（本文の語の数えと同じ数え方）。
  const counts = literal.map((unit) => structureWords(unit.en).length)
  const phraseOf = []
  if (counts.reduce((sum, count) => sum + count, 0) === wordCount && counts.every((count) => count > 0)) {
    counts.forEach((count, phrase) => {
      for (let i = 0; i < count; i++) phraseOf.push(phrase)
    })
  }
  const literalOk = phraseOf.length === wordCount
  return {
    literalOk,
    depth: Math.max(0, ...levels.map((word) => word.levels.length)),
    pieces: pieces.map((piece) => (piece.type === 'word'
      ? { ...piece, levels: levels[piece.word].levels, phrase: literalOk ? phraseOf[piece.word] : null }
      : piece)),
  }
}
