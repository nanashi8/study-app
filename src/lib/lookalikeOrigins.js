// つづりが似た語は語源がつながっているのか（src/data/lookalike-origins.js）を、画面と確認スクリプトのために引く。
// - 語根カードの似た語の母集団の決め方（どのカード・どの形・どの語を比べるか）もここに置き、
//   scripts/checks/lookalike-origins.mjs と画面で同じ決まりを使う。
import { LOOKALIKE_WORD_ORIGINS } from '../data/lookalike-word-origins.js'
import { LOOKALIKE_PAIR_DIFFERENCES } from '../data/lookalike-pair-differences.js'
import { LOOKALIKE_WORD_GISTS } from '../data/lookalike-word-gists.js'
import { ETYMOLOGY_PACKS, etymologyStoryForWord, getWord } from '../data/vocab.js'
import { WORD_FORM_GROUPS } from '../data/word-forms.js'
import {
  CONFUSABLE_ORIGINS,
  LOOKALIKE_KINDS,
  ROOT_LOOKALIKES,
  ROOT_LOOKALIKE_LINKS,
} from '../data/lookalike-origins.js'

/** 接頭辞・接尾辞のカード（語ではなく語の一部の形を教えるカード）か。 */
export const isAffixCard = (card) =>
  card.rootId.startsWith('pf-') ||
  card.rootId.startsWith('sf-') ||
  /^-|-$/.test(String(card.rootForm).split('/')[0].trim())

const formsOf = (card) => [...new Set(
  String(card.rootForm).split('/').map((form) => form.trim().replace(/-/g, '')).filter(Boolean),
)]

/** 似た語を拾うのに使う、カードの3文字以上の形。 */
export const lookalikeFormsOf = (card) => formsOf(card).filter((form) => form.length >= 3)

/** 似た語を比べる語根カード（接頭辞・接尾辞のカードを除く）。 */
export const LOOKALIKE_ROOT_CARDS = Object.freeze(ETYMOLOGY_PACKS.filter((card) => !isAffixCard(card)))

const FORM_GROUPS_BY_WORD = new Map()
for (const group of WORD_FORM_GROUPS) {
  for (const id of group) {
    if (!FORM_GROUPS_BY_WORD.has(id)) FORM_GROUPS_BY_WORD.set(id, [])
    FORM_GROUPS_BY_WORD.get(id).push(group)
  }
}

/** カードの語と、その語の形のまとまり（humiliate に対する humiliation）。 */
export function cardFamilyIds(card) {
  const ids = new Set()
  for (const id of card.coverageIds) {
    ids.add(id)
    for (const group of FORM_GROUPS_BY_WORD.get(id) ?? []) for (const member of group) ids.add(member)
  }
  return ids
}

// 比べるつづり。大文字で始まる語（Monday）も小文字にしてカードの形と比べる。
const spellingOf = (word) => String(word.word).toLowerCase()

// 接頭辞のカードに入っている語の、頭にある接頭辞の形（suppose の sup）。
const PREFIXES_BY_WORD = new Map()
for (const card of ETYMOLOGY_PACKS.filter((pack) => pack.rootId.startsWith('pf-'))) {
  const forms = formsOf(card)
  for (const id of card.coverageIds) {
    const word = getWord(id)
    if (!word) continue
    for (const form of forms) {
      if (!spellingOf(word).startsWith(form)) continue
      if (!PREFIXES_BY_WORD.has(id)) PREFIXES_BY_WORD.set(id, new Set())
      PREFIXES_BY_WORD.get(id).add(form)
    }
  }
}

/** 語がカードの形とどう似ているか（^hum はつづりの頭、ex+hum は接頭辞のすぐあと）。似ていなければ空。 */
export function lookalikeMatches(card, word) {
  const spelling = spellingOf(word)
  const matches = []
  for (const form of lookalikeFormsOf(card)) {
    if (spelling.startsWith(form)) matches.push(`^${form}`)
    for (const prefix of PREFIXES_BY_WORD.get(word.id) ?? []) {
      if (spelling.slice(prefix.length).startsWith(form)) matches.push(`${prefix}+${form}`)
    }
  }
  return matches
}

/** 語のつづりに、似た語を拾ったカードの形（3文字以上）が見えるか。active・exact は act が見え、mitigate は見えない。 */
export const cardFormShownIn = (card, word) => lookalikeFormsOf(card).some((form) => spellingOf(word).includes(form))

/** 比べる見出し語（自作の単語を除く全見出し語。Monday・post office のような語も、小文字にして比べる）。 */
export const lookalikeWordPool = (words) => words.filter((word) => word?.id && !word.custom)

/**
 * 語根カードの似た語の母集団。カード id → Map(語の id → 似ている所)。
 * カードの形で始まるか、接頭辞のすぐあとにその形が続き、カードの語にもその形のまとまりにも入っていない語。
 */
export function rootLookalikeCandidates(words) {
  const pool = lookalikeWordPool(words)
  const out = new Map()
  for (const card of LOOKALIKE_ROOT_CARDS) {
    const family = cardFamilyIds(card)
    const found = new Map()
    for (const word of pool) {
      if (family.has(word.id)) continue
      const matches = lookalikeMatches(card, word)
      if (matches.length) found.set(word.id, matches)
    }
    if (found.size) out.set(card.rootId, found)
  }
  return out
}

const splitWords = (text) => String(text).trim().split(/\s+/).filter(Boolean)

/**
 * 台帳のカードごとのまとまり。[{ kind, ids, note, affix }]
 * affix は、似て見える部分が接頭辞（para-・de- など）で、まとまりの語どうしは接頭辞だけが同じもの。
 */
export function lookalikeGroupsOf(rootId) {
  return (ROOT_LOOKALIKES[rootId] ?? []).map(([kind, ids, note, flag]) => ({
    kind,
    ids: splitWords(ids),
    note,
    affix: flag === 'affix',
  }))
}

const CARDS_BY_ROOT = new Map(ETYMOLOGY_PACKS.map((card) => [card.rootId, card]))
const RELATED = new Set(['same', 'distant'])

/**
 * 同じカードの2つのまとまりのつながり（ROOT_LOOKALIKE_LINKS に書いた組はそれを使う）。
 * カードの語根を通して決まる組だけを返す。どちらもカードの語根とつながる → 遠い親戚（どちらも same なら同じ語源）、
 * 一方だけつながる → 別の語源。どちらもつながらない組・はっきりしない組は、台帳に書いたときだけ返す（ほかは null）。
 */
export function groupRelation(rootId, a, b) {
  const groups = lookalikeGroupsOf(rootId)
  const [x, y] = [groups[a], groups[b]]
  if (!x || !y) return null
  // 接頭辞だけが同じまとまりの語どうしは、後ろの語がちがうので決めない。
  if (a === b) return x.affix ? null : { kind: 'same', note: '' }
  for (const [first, second, kind, note] of ROOT_LOOKALIKE_LINKS[rootId] ?? []) {
    const hit = (group, id) => group.ids.includes(id)
    if ((hit(x, first) && hit(y, second)) || (hit(x, second) && hit(y, first))) return { kind, note }
  }
  if (RELATED.has(x.kind) && RELATED.has(y.kind)) {
    return { kind: x.kind === 'same' && y.kind === 'same' ? 'same' : 'distant', note: '' }
  }
  if ((RELATED.has(x.kind) && y.kind === 'unrelated') || (x.kind === 'unrelated' && RELATED.has(y.kind))) {
    return { kind: 'unrelated', note: '' }
  }
  return null
}

// 語の id → その語が出てくるカード（カードの語として・似た語として）。
const SECTIONS_BY_WORD = new Map()
const addSection = (id, entry) => {
  if (!SECTIONS_BY_WORD.has(id)) SECTIONS_BY_WORD.set(id, [])
  SECTIONS_BY_WORD.get(id).push(entry)
}
for (const rootId of Object.keys(ROOT_LOOKALIKES)) {
  const card = CARDS_BY_ROOT.get(rootId)
  if (!card) continue
  for (const id of cardFamilyIds(card)) addSection(id, { rootId, group: -1 })
  lookalikeGroupsOf(rootId).forEach((group, index) => {
    for (const id of group.ids) addSection(id, { rootId, group: index })
  })
}

const KIND_ORDER = { same: 0, distant: 1, unclear: 2, unrelated: 3 }
const byKind = (a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind]
const wordsOf = (ids) => ids.map((id) => getWord(id)).filter(Boolean)

// 画面に出す印の名前。遠い親戚（さかのぼると同じ古い語根）も同じ語源の一つなので「同じ語源」と出す。
const DISPLAY_KIND_LABELS = { distant: '同じ語源', unrelated: '違う語源' }
export const lookalikeKindLabel = (kind) => DISPLAY_KIND_LABELS[kind] ?? LOOKALIKE_KINDS[kind] ?? ''

/** 語源解説で語ごとに添える短い語源。書いていない語は空。 */
/**
 * 語源解説に出す語の語源の1行。手で短く書いた語（lookalike-word-origins.js）はそれを、
 * ほかは単語カードに出す確認済みの語源の本文（etymologyStoryForWord）を出す。
 */
export function lookalikeWordOrigin(id) {
  if (LOOKALIKE_WORD_ORIGINS[id]) return LOOKALIKE_WORD_ORIGINS[id]
  const word = getWord(id)
  return (word && etymologyStoryForWord(word)?.note) || ''
}
/** 語の「何をする・何を言う語か」の一言（lookalike-word-gists.js）。 */
export const lookalikeWordGist = (id) => LOOKALIKE_WORD_GISTS[id] ?? ''

/**
 * 語源解説の箱の「何がどう違うか」。baseKey は見ている語の id（語源カードは 'root:語根の id'）。
 * 組ごとに手で書いた対比の文（lookalike-pair-differences.js）があればそれを、なければ2語の一言を並べて文にする。
 */
export function lookalikePairDifference(baseKey, id) {
  const pairKey = String(baseKey).startsWith('root:') ? `${baseKey}|${id}` : [baseKey, id].sort().join('|')
  if (LOOKALIKE_PAIR_DIFFERENCES[pairKey]) return LOOKALIKE_PAIR_DIFFERENCES[pairKey]
  const partner = getWord(id)
  const partnerGist = lookalikeWordGist(id)
  if (!partner || !partnerGist) return ''
  if (String(baseKey).startsWith('root:')) {
    const card = ETYMOLOGY_PACKS.find((pack) => pack.rootId === String(baseKey).slice(5))
    if (!card) return ''
    return `語根 ${card.rootForm} の語は「${card.rootMeaning}」を表す。${partner.word} は${partnerGist}。`
  }
  const base = getWord(baseKey)
  const baseGist = lookalikeWordGist(baseKey)
  if (!base || !baseGist) return ''
  return `${base.word} は${baseGist}。${partner.word} は${partnerGist}。`
}

// 語源解説の段。同じ語源（遠い親戚を含む）・違う語源・はっきりしない。
const GROUP_OF_KIND = { same: 'same', distant: 'same', unrelated: 'different', unclear: 'unclear' }
export const ORIGIN_GROUP_TITLES = Object.freeze({ same: '同じ語源の語', different: '違う語源の語', unclear: '語源のつながりがはっきりしない語' })

/**
 * 似た語の行を、語源解説の段ごとの語の並びにまとめる。同じ語を2度並べない。
 * extraSame は同じまとまりの語（humane に対する human）で、同じ語源の段の先頭に入れる。
 * [{ group, title, words: [語] }]
 */
export function lookalikeOriginGroups(rows, { extraSame = [], exclude = [] } = {}) {
  const seen = new Set(exclude)
  const groups = { same: [], different: [], unclear: [] }
  const add = (group, word) => {
    if (!word?.id || seen.has(word.id)) return
    seen.add(word.id)
    groups[group].push(word)
  }
  for (const word of extraSame) add('same', word)
  for (const row of rows) for (const word of row.words) add(GROUP_OF_KIND[row.kind], word)
  return Object.entries(groups)
    .filter(([, words]) => words.length)
    .map(([group, words]) => ({ group, title: ORIGIN_GROUP_TITLES[group], words }))
}

/** 語源カードの画面で比べる相手の名前（語根 hum）。 */
export function lookalikeCardBase(rootId) {
  const card = CARDS_BY_ROOT.get(rootId)
  return card ? `語根 ${String(card.rootForm).split('/')[0].trim()}` : ''
}

/**
 * 語根カードの似た語の欄（カードの画面用）。カードの語根とのつながりの近い順に、まとまりを並べる。
 * [{ kind, label, words, note }]
 */
export function lookalikeRowsForCard(rootId) {
  return lookalikeGroupsOf(rootId)
    .map((group) => ({ kind: group.kind, label: lookalikeKindLabel(group.kind), words: wordsOf(group.ids), note: group.note }))
    .filter((row) => row.words.length)
    .sort(byKind)
}

// 「このカードと同じ stāre から」→「語根 sta のカードと同じ stāre から」
const cardNamedNotes = (card) => {
  const name = `語根 ${String(card.rootForm).split('/')[0].trim()} のカード`
  return (row) => (row.note.includes('このカード') ? { ...row, note: row.note.replaceAll('このカード', name) } : row)
}

/**
 * 単語の画面に出す「語源解説」の元の欄。語が出てくるカードごとに1つの欄を返す。
 * - カードの語（とその形のまとまり）: カードの似た語のまとまりを、カードの語根とのつながりで並べる。
 *   語根の形がつづりに見えない語（ag のカードの mitigate）には、この欄を出さない。
 * - 似た語: まずカードの語とのつながり（その語のまとまりの説明）、続けて同じカードのほかの似た語とのつながり。
 * [{ card, role: 'family' | 'lookalike', siblings?: [語], rows: [{ kind, label, words, note, card? }] }]
 */
export function lookalikeSectionsForWord(word) {
  if (!word?.id || word.custom) return []
  const sections = []
  for (const { rootId, group } of SECTIONS_BY_WORD.get(word.id) ?? []) {
    const card = CARDS_BY_ROOT.get(rootId)
    // 台帳の説明の「このカード」は語源カードの画面の言い方なので、単語の画面では語根の名前で言う。
    const named = cardNamedNotes(card)
    if (group < 0) {
      // 似た語は語根の形に似た語なので、その形がつづりに見えない語（mitigate・navigate）には出さない。
      if (!cardFormShownIn(card, word)) continue
      const rows = lookalikeRowsForCard(rootId).map(named)
      if (rows.length) sections.push({ card, role: 'family', rows })
      continue
    }
    const groups = lookalikeGroupsOf(rootId)
    const own = groups[group]
    const rows = [{
      kind: own.kind,
      label: lookalikeKindLabel(own.kind),
      words: wordsOf(card.coverageIds),
      note: own.note,
      card: true,
    }]
    const others = []
    groups.forEach((other, index) => {
      if (index === group) return
      const relation = groupRelation(rootId, group, index)
      const words = wordsOf(other.ids)
      if (!relation || !words.length) return
      others.push({
        kind: relation.kind,
        label: lookalikeKindLabel(relation.kind),
        words,
        note: relation.note ? `${relation.note}${other.note}` : other.note,
      })
    })
    // 同じまとまりのほかの語（humane に対する human）は、同じ説明なので語だけ並べる。
    // 接頭辞だけが同じまとまり（affix）の語どうしは由来がちがうので並べない。
    const siblings = own.affix ? [] : wordsOf(own.ids.filter((id) => id !== word.id))
    sections.push({ card, role: 'lookalike', siblings, rows: [...rows, ...others.sort(byKind)].map(named) })
  }
  return sections
}

const pairKey = (a, b) => [String(a), String(b)].sort().join('|')

/** つづり注意の組の語源のつながり。{ kind, label, note } か null。 */
export function confusableOriginBetween(a, b) {
  const entry = CONFUSABLE_ORIGINS[pairKey(a, b)]
  if (!entry) return null
  const [kind, note] = entry
  return { kind, label: lookalikeKindLabel(kind), note }
}
