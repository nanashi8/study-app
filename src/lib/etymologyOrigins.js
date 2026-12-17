// 英単語の「語の成り立ち」の本文に出る元の語（ラテン語 tempus・接頭辞 in- など）を、同じ元の語の束へつなぐ
// （requests/2026-12-17-etymology-origin-word-lists.json）。
// 本文の英字は lib/explanationWords.js が分ける。そのうち英語でない語・語の部品（foreign）と見出しのない語（word）が元の語の候補。
// どの束に入れるかは、人が全件を読んで決めた scripts/data/etymology-origins.tsv が決め、scripts/etymology-origins-review.mjs build が
// アプリの台帳 src/data/etymology-origins.js（語ごとに、本文の候補の順に束の id を並べたもの）に書き出す。つづりの自動推測はしない。
import { explanationSegments, explanationTextKey } from './explanationWords.js'
import { getEtymologyPack, getWord } from '../data/vocab.js'
import { LEVELS } from '../data/levels.js'
import { ORIGIN_BUNDLES, WORD_ORIGINS } from '../data/etymology-origins.js'

// 本文に出る言語名。「古英語」「中世ラテン語」のように頭の付くものも1つの名前として読む。
const LANGUAGE = /(?:古|中世|中|後期|俗|近代|古典)?(?:ラテン|ギリシャ|ギリシア|フランス|ノルド|オランダ|ドイツ|イタリア|スペイン|ポルトガル|アラビア|タミル|サンスクリット|アイスランド|ペルシャ|ヒンディー|トルコ|スウェーデン|ゲルマン|チェコ|ゲール|マレー|ナワトル|イロコイ|中国|プロバンス|デンマーク|イディッシュ|ヘブライ|広東|ウェールズ|セルビア|ロシア|ノルウェー|ハンガリー|ケルト|英)語/gu

/** その位置より前で、同じ文（。まで）の中のいちばん近い言語名。なければ ''。 */
export function originLanguageAt(text, start) {
  const before = text.slice(0, start)
  const sentence = before.slice(before.lastIndexOf('。') + 1)
  let language = ''
  for (const match of sentence.matchAll(LANGUAGE)) language = match[0]
  return language
}

/** 台帳の鍵（`言語|前後のハイフンを含むつづり`）。 */
export const originFormKey = (language, shape) => `${language}|${shape}`

/**
 * 本文の中の、元の語の候補の所をすべて返す。
 * 各要素は { key（解説の鍵）, run（つづり）, shape（前後のハイフンを含むつづり）, language, form（`言語|つづり`）, start, end, segment }。
 */
export function originCandidates(text, { selfId = null } = {}) {
  const source = String(text ?? '')
  const result = []
  let position = 0
  for (const segment of explanationSegments(source, { selfId })) {
    const start = position
    position += segment.text.length
    if (segment.kind !== 'foreign' && segment.kind !== 'word') continue
    const language = originLanguageAt(source, start)
    // 語の部品は、つづりの前後のハイフンまで含めて読む（in- と in、-ary と ary は別に決める）。
    const shape = `${/[-‐]/u.test(source[start - 1] ?? '') ? '-' : ''}${segment.text}${/[-‐]/u.test(source[position] ?? '') ? '-' : ''}`
    result.push({ key: segment.key, run: segment.text, shape, language, form: originFormKey(language, shape), start, end: position, segment })
  }
  return result
}

/** その語の本文の候補ごとの束の id（束に入れない所は null）。本文が台帳を作ったときと違えば null。 */
export function originIdsOfWord(wordId, text) {
  const entry = WORD_ORIGINS[wordId]
  if (!entry) return null
  const [fingerprint, ...ids] = entry.split(' ')
  if (fingerprint !== explanationTextKey(String(text ?? ''))) return null
  return ids.map((id) => (id === '-' ? null : id))
}

/** 解説の鍵 → 束の id。語の成り立ちの本文を出す部品が、押せる所を決めるのに使う。 */
export function originLinksOf(wordId, text) {
  const links = new Map()
  const ids = originIdsOfWord(wordId, text)
  if (!ids) return links
  const candidates = originCandidates(text)
  if (candidates.length !== ids.length) return links
  candidates.forEach((candidate, index) => {
    if (ids[index] && ORIGIN_BUNDLES[ids[index]]) links.set(candidate.key, ids[index])
  })
  return links
}

// 束の id → 本文にその元の語が出る見出し語の id（読み込んだときに1回だけ作る）。
const WORDS_BY_BUNDLE = new Map()
for (const [wordId, entry] of Object.entries(WORD_ORIGINS)) {
  for (const id of entry.split(' ').slice(1)) {
    if (id === '-') continue
    if (!WORDS_BY_BUNDLE.has(id)) WORDS_BY_BUNDLE.set(id, new Set())
    WORDS_BY_BUNDLE.get(id).add(wordId)
  }
}

/** 束（{ id, language, form, meaning, rootId }）。 */
export const getOriginBundle = (id) => {
  const row = ORIGIN_BUNDLES[id]
  return row ? { id, language: row[0], form: row[1], meaning: row[2], rootId: row[3] || '' } : null
}

const LEVEL_ORDER = new Map(LEVELS.map((level, index) => [level.id, index]))

/**
 * 束の一覧に並べる単語の id。同じ語の語根カードがあればカードの語を先に（カードの並び）、
 * そのあと本文にこの元の語が出る残りの語を、級のやさしい順・つづりの順に。
 */
export function originWordIds(bundleId) {
  const bundle = getOriginBundle(bundleId)
  if (!bundle) return []
  const card = bundle.rootId ? getEtymologyPack(`root:${bundle.rootId}`) : null
  const first = card?.studyIds ?? []
  const seen = new Set(first)
  const rest = [...(WORDS_BY_BUNDLE.get(bundleId) ?? [])]
    .filter((id) => !seen.has(id))
    .map(getWord)
    .filter(Boolean)
    .sort((a, b) => (LEVEL_ORDER.get(a.level) ?? 99) - (LEVEL_ORDER.get(b.level) ?? 99) || a.word.localeCompare(b.word))
    .map((word) => word.id)
  return [...first, ...rest]
}
