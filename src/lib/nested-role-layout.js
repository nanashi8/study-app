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

import {
  RELATIVE_CLAUSE_BASES,
  relativeClauseName,
  structureModifierKind,
  structureWordMatches,
  structureWords,
} from './reading-sentence-structure.js'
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
// 名詞の後ろの関係詞節は、その節に「M形容詞節（主格）」の線が別に出るので、外側の要素の名前にしない。
function innerUnit(element) {
  for (const child of element.children ?? []) {
    if (child.kind !== 'unit') continue
    if (child.base === '前' || RELATIVE_CLAUSE_BASES.has(child.base)) continue
    return child
  }
  return null
}

// M の中身が関係詞節だけのとき（先行詞と離れた節・前の内容を受ける which）、その節（要素の線が節の線になる）。
function selfRelativeClause(element) {
  if (element.role !== 'M' || !structureModifierKind(element)) return null
  return (element.children ?? []).find((child) => child.kind === 'unit' && RELATIVE_CLAUSE_BASES.has(child.base)) ?? null
}

// 線の頭の名前。M は働きの名前（M副詞節（時）・M形容詞節（主格））を記号に続けて書き、句と1語の M は M だけ。
// 節・句の名前（to不定詞句・分詞構文など）は、働きの名前がないときだけ1字空けて添える。
function levelLabel(code, modifierName, unitName) {
  if (modifierName) return `${code}${modifierName}`
  return [code, unitName].filter(Boolean).join(' ')
}

/**
 * 語ごとの入れ子の段。返り値は本文の語の順の配列で、1語ごとに外側からの段の並び
 * [{ id, role, code, unitName, modifierName, label, words, text }]。id は要素ごとに1つ（同じ要素の続きの語を見分ける）。
 * modifierName … M の働きの名前（副詞節（時）・形容詞節（主格）など。句と1語の M は ''。
 *                requests/2026-12-10-svoc-modifier-kinds.json）
 * label … 線の頭に書く名前（S・V・O that節・M・M副詞節（時）・M形容詞節（主格）・M to不定詞句など）
 * 名詞の後ろの関係詞節は、その名詞の要素の中に M形容詞節（格）の段を1つ足す（要素を開くと線が出て、押すと節の中の文型）。
 * words・text … その要素の語の数と英語
 */
export function nestedWordLevels(structure) {
  if (!structure?.root) return null
  const words = []
  let nextId = 0
  const walk = (nodes, levels, own = null) => {
    for (const node of nodes) {
      if (node.kind === 'text') {
        for (const match of structureWordMatches(node.text)) words.push({ word: match.word, levels })
        continue
      }
      if (node.kind === 'element') {
        const unit = innerUnit(node)
        const code = NESTED_ROLE_CODE[node.role] ?? node.role
        const unitName = nestedUnitName(unit)
        const modifierName = structureModifierKind(node)
        const label = levelLabel(code, modifierName, unitName)
        walk(node.children, [...levels, { id: nextId++, role: node.role, code, unitName, modifierName, label }], selfRelativeClause(node))
        continue
      }
      // 名詞を後ろから説明する関係詞節は、M形容詞節（格）の段を1つ足す。M の中身がその節だけなら、M の線がその節の線。
      if (RELATIVE_CLAUSE_BASES.has(node.base) && node !== own) {
        const modifierName = relativeClauseName(node)
        walk(node.children, [...levels, { id: nextId++, role: 'M', code: NESTED_ROLE_CODE.M, unitName: '', modifierName, label: levelLabel(NESTED_ROLE_CODE.M, modifierName, ''), relative: true }])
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

// 飛び飛びの V（requests/2026-12-16-svoc-split-verb-arc.json。利用者「文型画面で飛び飛びのVを曲線で繋げないか？」）。
// 構造台帳は will also talk を [V will] [M also] [V talk]、Do you know を [V Do] [S you] [V know] のように V の要素2つで書く。
// 同じ節（同じ親の要素、主節なら文全体）で続く2つの V の組を全部見て、1つの動詞が分かれた組だけを「つなぐ」にする。
//   つなぐ：前の V が助動詞・be・have・do・not だけ（to で始まらない）で、間の語が全部その節の M・S（仮S）・挿入文、
//           前の V の前と間の主語（S・仮S）が1つまでで、間に主語があるときは後ろの V のすぐあとに主語が来ない。
//   つながない：間に 接・O・C などがある（別の動詞 says … and writes・意味の終わった V）、前の V に本動詞がある、
//           間の語がその節の要素に入らない、主語が2つ（別の節 it was indeed: she was）。
const AUXILIARY_WORDS = new Set([
  'can', 'could', 'will', 'would', 'shall', 'should', 'may', 'might', 'must', 'cannot', 'ought',
  'do', 'does', 'did', 'be', 'is', 'am', 'are', 'was', 'were', 'been', 'being', 'have', 'has', 'had',
  'not', 'never', 'to', 'll', 'd', 've', 's', 'm', 're',
  'can’t', 'won’t', 'wouldn’t', 'couldn’t', 'shouldn’t', 'don’t', 'doesn’t', 'didn’t',
  'isn’t', 'aren’t', 'wasn’t', 'weren’t', 'haven’t', 'hasn’t', 'hadn’t', 'n’t',
].flatMap((word) => [word, word.replace(/’/g, "'")]))
// 役割の名前は NESTED_ROLE_CODE の鍵から引く（台帳の役割の名前と同じ）。
const ROLE = Object.freeze(Object.fromEntries(Object.keys(NESTED_ROLE_CODE).map((role) => [role, role])))
const BETWEEN_ROLES = new Set([ROLE.M, ROLE.S, ROLE.仮S, ROLE.挿入文])
const SUBJECT_ROLES = new Set([ROLE.S, ROLE.仮S])
// 決め方では外れるが、読んで1つの動詞と決めた組（前の V|間|後ろの V、小文字）。
// which product do you think can help …：疑問詞の主語のあとに do you think がはさまり、主語が2つに数えられる
// （wt_pre2_technology_japan の19文目）。
const REVIEWED_SPLIT_VERBS = new Set(['do|you|think'])

/**
 * 同じ節で続く V の組の全件と、つなぐかどうか。words は nestedWordLevels の返り値。
 * [{ from, to, fromText, betweenText, toText, link, reason }]。from・to は V の段の id。
 * reason（理由の鍵）：split はつなぐ、between は間に M・S・挿入文でない要素、outside は間の語が節の要素に入らない、
 *   main-verb は前の V に本動詞がある・to で始まる、two-subjects は主語が2つ、split-reviewed は読んで決めた例外（つなぐ）。
 */
export function verbPairDecisions(words) {
  if (!words) return []
  const verbs = new Map()
  words.forEach((word, index) => word.levels.forEach((level, depth) => {
    if (level.role !== 'V') return
    if (!verbs.has(level.id)) verbs.set(level.id, { level, depth, parent: depth ? word.levels[depth - 1].id : null, indices: [] })
    verbs.get(level.id).indices.push(index)
  }))
  const list = [...verbs.values()]
  // 節の中の要素（同じ親・同じ深さ）。間の語がどの要素に入るか。
  const elementAt = (index, depth, parent) => {
    const levels = words[index].levels
    if (depth > 0 && levels[depth - 1]?.id !== parent) return null
    return levels[depth] ?? null
  }
  const pairs = []
  list.forEach((first) => {
    const sameClause = list.filter((other) => other.parent === first.parent && other.depth === first.depth)
    const at = sameClause.indexOf(first)
    const second = sameClause[at + 1]
    if (!second) return
    const previous = sameClause[at - 1] ?? null
    const textOf = (from, to) => words.slice(from, to).map((word) => word.word).join(' ')
    const fromWords = first.indices.map((index) => words[index].word.toLowerCase())
    const start = first.indices.at(-1) + 1
    const end = second.indices[0]
    let outside = false
    const between = []
    for (let index = start; index < end; index++) {
      const element = elementAt(index, first.depth, first.parent)
      if (!element) outside = true
      else if (!between.includes(element)) between.push(element)
    }
    // 主語の数え方：前の V の前（1つ前の V のあとから）と間の主語が2つ以上なら別の節（it was indeed: she was）。
    // 間に主語があり（倒置）、後ろの V のすぐあと（M を飛ばして）に主語が来れば、後ろの V は自分の主語を持つ別の節
    // （There were a king …; there were a king …）。
    const subjectsIn = (from, to) => {
      const found = new Set()
      for (let index = from; index < to; index++) {
        const element = elementAt(index, first.depth, first.parent)
        if (element && SUBJECT_ROLES.has(element.role)) found.add(element.id)
      }
      return found
    }
    const before = subjectsIn(previous ? previous.indices.at(-1) + 1 : 0, first.indices[0])
    const inside = subjectsIn(start, end)
    // 後ろの V のすぐあと（M・挿入文を飛ばして最初の要素）が主語か。
    let subjectAfter = false
    for (let index = second.indices.at(-1) + 1; index < words.length; index++) {
      const element = elementAt(index, first.depth, first.parent)
      if (!element) break
      if (element.role === ROLE.M || element.role === ROLE.挿入文) continue
      subjectAfter = SUBJECT_ROLES.has(element.role)
      break
    }
    const twoSubjects = before.size + inside.size > 1 || (inside.size > 0 && subjectAfter)
    const reason = outside
      ? 'outside'
      : !between.every((element) => BETWEEN_ROLES.has(element.role))
        ? 'between'
        : fromWords[0] === 'to' || !fromWords.every((word) => AUXILIARY_WORDS.has(word))
          ? 'main-verb'
          : twoSubjects
            ? 'two-subjects'
            : 'split'
    const fromText = textOf(first.indices[0], start)
    const betweenText = textOf(start, end)
    const toText = textOf(end, second.indices.at(-1) + 1)
    const reviewed = reason !== 'split' && REVIEWED_SPLIT_VERBS.has(`${fromText}|${betweenText}|${toText}`.toLowerCase())
    pairs.push({
      from: first.level.id,
      to: second.level.id,
      fromText,
      betweenText,
      toText,
      link: reason === 'split' || reviewed,
      reason: reviewed ? 'split-reviewed' : reason,
    })
  })
  return pairs
}

// つなぐ V の組だけ [{ from, to }]（画面で曲線を描く）。
export function splitVerbLinks(words) {
  return verbPairDecisions(words).filter((pair) => pair.link).map(({ from, to }) => ({ from, to }))
}
