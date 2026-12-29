// ── 和英辞書の見出し索引 ────────────────────────────────────────────────
// 英単語（ほかの意味をふくむ）・熟語・構文の意味を、日本語の見出しから引けるようにする。
// 2026-12-25 の依頼（requests/2026-12-25-waei-dictionary.json）。
// 見出しの形は lib/waeiHeads.js の規則と、人が決めた data/waei-heads.js、読みは data/waei-readings.js。
// 英語の側の中身（意味・級・カード）は写さず、英単語・熟語のデータをそのまま指す。

import { ALL_WORDS } from '../data/vocab.js'
import { PHRASES } from '../data/phrases.js'
import { LEVELS } from '../data/levels.js'
import { ALL_USAGE_GUIDES } from '../data/usage-guides.js'
import { WAEI_HEADS, WAEI_NOT_HEADS, WAEI_PHRASE_LABELS, WAEI_SENTENCE_HEADS, WAEI_WORD_EXTRA_HEADS } from '../data/waei-heads.js'
import { WAEI_CHOICE_NOTES } from '../data/waei-choice-notes.js'
import { WAEI_ALTERNATE_READINGS, WAEI_READINGS, WAEI_WORD_READINGS } from '../data/waei-readings.js'
import { ruleHeads, splitMeaning } from './waeiHeads.js'

/** 意味の訳語1つの見出し。人が決めたものが先、なければ規則。 */
export function pieceHeads(piece) {
  if (WAEI_NOT_HEADS[piece]) return []
  return WAEI_HEADS[piece]?.split('|') ?? ruleHeads(piece)
}

// 意味の中の順番の段。先頭の訳語 0／2つめからの訳語 1／ほかの意味 2。
const FIRST = 0
const LATER = 1
const OTHER = 2

/** 英単語・熟語・構文の訳語を全部、{ kind, id, piece, heads, tier } で並べる（画面と検査で同じものを使う）。 */
export function waeiSourcePieces() {
  const rows = []
  const add = (kind, id, piece, heads, tier) => rows.push({ kind, id, piece, heads, tier })
  for (const word of ALL_WORDS) {
    const extra = WAEI_WORD_EXTRA_HEADS[word.id]
    word.meanings.forEach((piece, i) => {
      const heads = extra?.[piece] ? [...pieceHeads(piece), ...extra[piece].split('|')] : pieceHeads(piece)
      add('word', word.id, piece, heads, i ? LATER : FIRST)
    })
    for (const sense of word.otherSenses ?? []) {
      for (const piece of splitMeaning(sense.meaning)) add('word', word.id, piece, pieceHeads(piece), OTHER)
    }
  }
  for (const phrase of PHRASES) {
    const sentence = WAEI_SENTENCE_HEADS[phrase.id]
    if (sentence) add('phrase', phrase.id, phrase.meaning, sentence.split('|'), FIRST)
    else phrase.meanings.forEach((piece, i) => add('phrase', phrase.id, piece, pieceHeads(piece), i ? LATER : FIRST))
  }
  return rows
}

const toHiragana = (text) => text.replace(/[ァ-ヶ]/gu, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))

/**
 * 引くときにそろえる形：全角半角をそろえ、カタカナはひらがなに、空白・区切り・「〜」「…」と、
 * 語の入る所を表す A・B は消す。長い語の終わりの「ー」（コンピューター／コンピュータ）もそろえる。
 */
export function normalizeWaeiQuery(text = '') {
  const plain = toHiragana(String(text ?? '').normalize('NFKC').toLowerCase())
    .replace(/(?<![a-z])[ab](?![a-z])/gu, '')
    .replace(/[\s・、。,.「」『』()[\]"'!?…〜~—―‐-]/gu, '')
  return plain.length > 4 ? plain.replace(/ー$/u, '') : plain
}

// 五十音の行と、行の中のかな。
export const WAEI_KANA_ROWS = Object.freeze([
  ['あ', 'あいうえお'], ['か', 'かきくけこ'], ['さ', 'さしすせそ'], ['た', 'たちつてと'], ['な', 'なにぬねの'],
  ['は', 'はひふへほ'], ['ま', 'まみむめも'], ['や', 'やゆよ'], ['ら', 'らりるれろ'], ['わ', 'わを'],
].map(([id, chars]) => Object.freeze({ id, chars: [...chars] })))

const SMALL = { ぁ: 'あ', ぃ: 'い', ぅ: 'う', ぇ: 'え', ぉ: 'お', っ: 'つ', ゃ: 'や', ゅ: 'ゆ', ょ: 'よ', ゎ: 'わ' }
/** 見出しを置くかな（濁点・小さい字をもとの字にもどす）。かなで始まらなければ空（読みの台帳の漏れ）。 */
function kanaOf(key) {
  const first = [...key][0]?.normalize('NFD')[0] ?? ''
  const kana = SMALL[first] ?? first
  return /[ぁ-ん]/u.test(kana) ? kana : ''
}

const collator = new Intl.Collator('ja')
const LEVEL_ORDER = new Map(LEVELS.map((level, i) => [level.id, i]))

const readingOf = (head, wordId) => WAEI_WORD_READINGS[`${wordId}|${head}`] ?? WAEI_READINGS[head] ?? head

function alternateKeys(head, reading) {
  return WAEI_ALTERNATE_READINGS
    .filter(([start, from]) => head.startsWith(start) && reading.startsWith(from))
    .map(([, from, to]) => normalizeWaeiQuery(to + reading.slice(from.length)))
}

const compareItems = (a, b) => (
  a.tier - b.tier
  || LEVEL_ORDER.get(a.entry.level) - LEVEL_ORDER.get(b.entry.level)
  || (a.kind === b.kind ? 0 : a.kind === 'word' ? -1 : 1)
  || a.order - b.order
)

// 使い分けカードの日本語の文。見出しがここに出てくるカードは、見出しの英語が1つだけでもつなぐ（借りる → borrow / rent / use）。
const guideText = (guide) => [guide.title, guide.summary, ...guide.choices.map((choice) => choice.rule)].join('\n')

function buildEntries() {
  const wordById = new Map(ALL_WORDS.map((word) => [word.id, word]))
  const phraseById = new Map(PHRASES.map((phrase) => [phrase.id, phrase]))
  const byId = new Map()
  waeiSourcePieces().forEach((row, order) => {
    for (const head of row.heads) {
      const reading = readingOf(head, row.id)
      const id = `${head}|${reading}`
      if (!byId.has(id)) byId.set(id, { id, head, reading, items: new Map() })
      const { items } = byId.get(id)
      const key = `${row.kind}:${row.id}`
      const found = items.get(key)
      // 同じ語が2つの訳語から同じ見出しに来たら、先に出る訳語のほうだけを残す。
      if (found && found.tier <= row.tier) continue
      const entry = row.kind === 'word' ? wordById.get(row.id) : phraseById.get(row.id)
      const label = row.kind === 'phrase' ? WAEI_PHRASE_LABELS[row.id] : null
      items.set(key, {
        key, kind: row.kind, id: row.id, entry, tier: row.tier, order,
        // 行に見せる英語と意味。
        text: label?.text ?? entry.word ?? entry.phrase,
        meaning: label?.meaning ?? entry.meaning,
      })
    }
  })
  const guidesByItem = new Map()
  const textByGuide = new Map()
  for (const guide of ALL_USAGE_GUIDES) {
    textByGuide.set(guide, guideText(guide))
    for (const key of [...guide.wordIds.map((id) => `word:${id}`), ...guide.phraseIds.map((id) => `phrase:${id}`)]) {
      if (!guidesByItem.has(key)) guidesByItem.set(key, [])
      guidesByItem.get(key).push(guide)
    }
  }
  return [...byId.values()].map(({ id, head, reading, items }) => {
    // 英語が2つ以上並ぶ見出しは、行ごとの使い分け（data/waei-choice-notes.js）をつける。
    const notes = WAEI_CHOICE_NOTES[id]
    const list = [...items.values()].sort(compareItems).map((item) => ({ ...item, note: notes?.[item.key] ?? '' }))
    const tally = new Map()
    for (const item of list) for (const guide of guidesByItem.get(item.key) ?? []) tally.set(guide, (tally.get(guide) ?? 0) + 1)
    const sortKey = normalizeWaeiQuery(reading)
    const words = head.replace(/[〜…]/gu, '')
    const named = (guide) => words.length > 1 && textByGuide.get(guide).includes(words)
    return Object.freeze({
      id,
      head,
      reading: reading === head ? '' : reading,
      items: list,
      // この見出しの英語が2つ以上入っている使い分けカードと、英語が1つでも見出しの言葉そのものを説明しているカード。
      guides: [...tally].filter(([guide, count]) => count > 1 || named(guide)).sort((a, b) => b[1] - a[1]).map(([guide]) => guide),
      sortKey,
      kana: kanaOf(sortKey),
      keys: [...new Set([normalizeWaeiQuery(head), sortKey, ...alternateKeys(head, reading)])].filter(Boolean),
    })
  }).sort((a, b) => collator.compare(a.sortKey, b.sortKey) || collator.compare(a.head, b.head) || (a.id < b.id ? -1 : 1))
}

/** 全見出し（五十音順）。 */
export const WAEI_ENTRIES = Object.freeze(buildEntries())
export const WAEI_ENTRY_BY_ID = new Map(WAEI_ENTRIES.map((entry) => [entry.id, entry]))

const BY_KANA = new Map()
for (const entry of WAEI_ENTRIES) {
  if (!BY_KANA.has(entry.kana)) BY_KANA.set(entry.kana, [])
  BY_KANA.get(entry.kana).push(entry)
}
/** そのかなで始まる見出し（五十音順）。 */
export const waeiEntriesByKana = (kana) => BY_KANA.get(kana) ?? []

/** 一致の強さ。0 見出し・読みと同じ／1 見出し・読みで始まる／2 見出し・読みに含む／-1 当たらない。 */
export function waeiMatchRank(entry, query) {
  if (!query) return -1
  let best = -1
  for (const key of entry.keys) {
    if (key === query) return 0
    if (key.startsWith(query)) best = 1
    else if (best < 0 && key.includes(query)) best = 2
  }
  return best
}

/** 引いた言葉に当たる見出しを、一致の強い順に返す。同じ強さは、前方・部分の一致では短い見出しから、そのあと五十音順。 */
export function searchWaeiDictionary(text) {
  const query = normalizeWaeiQuery(text)
  if (!query) return []
  const hits = []
  for (const entry of WAEI_ENTRIES) {
    const rank = waeiMatchRank(entry, query)
    if (rank >= 0) hits.push({ entry, rank })
  }
  hits.sort((a, b) => a.rank - b.rank || (a.rank ? a.entry.sortKey.length - b.entry.sortKey.length : 0))
  return hits.map((hit) => hit.entry)
}
