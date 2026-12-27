// ── 国語辞書の見出し索引 ────────────────────────────────────────────────
// 英和辞書（lib/dictionary.js）と同じく、国語アプリの教材の項目を1本の見出しリストにまとめて引く。
// 2026-12-12 の依頼（requests/2026-12-12-kokugo-dictionary.json）。
// 対象は国語アプリの全教材の全項目：
//   語彙（漢字の書き・漢字の読み・四字熟語・ことわざ慣用句・抽象語句）・古文単語・古典文法・古典常識・短文解釈・
//   漢語・漢文法・漢文常識・返り点・漢文の読解・現代文の読み方のルール・現代文の本文
// 見出しは読み（あれば）の五十音順。引くときは、見出し・読みに当たるものを先に、意味、ほかの欄の順に並べる。
// 項目を変えるのは各教材のデータだけで、この索引は毎回そこから作る（写しを持たない）。

import {
  KOKUGO_VOCAB,
  KOKUGO_VOCAB_DOMAIN_BY_ID,
  KOKUGO_VOCAB_LEVEL_BY_ID,
  plainSentence,
} from '../data/kokugo-vocab/index.js'
import { KOTEN_WORDS, KOTEN_WORD_LEVEL_BY_ID } from '../data/koten.js'
import { KOTEN_GRAMMAR, KOTEN_GRAMMAR_ITEM_LEVEL_BY_ID } from '../data/koten-grammar.js'
import { KOTEN_CULTURE, KOTEN_CULTURE_LEVELS } from '../data/koten-culture.js'
import { KOTEN_INTERPRETATIONS, KOTEN_INTERPRETATION_LEVELS } from '../data/koten-interpretations.js'
import { KANBUN_VOCAB } from '../data/kanbun-vocab.js'
import { KANBUN_GRAMMAR } from '../data/kanbun-grammar.js'
import { KANBUN_CULTURE } from '../data/kanbun-culture.js'
import { KANBUN_KUNDOKU_EXERCISES } from '../data/kanbun-kundoku.js'
import { KANBUN_READINGS, getKanbunReadingPassage } from '../data/kanbun-readings.js'
import { KANBUN_LEVEL_BY_ID } from '../data/kanbun-meta.js'
import { GENDAI_COURSES, GENDAI_PASSAGES, GENDAI_RULES } from '../data/gendai/index.js'
import { GENDAI_PASSAGE_SUMMARIES } from '../data/gendai/passage-summaries.js'
import { wordBookLaunchTarget } from './wordBookLaunch.js'

// 大きなくくり（絞り込みのタブ）。
export const KOKUGO_DICTIONARY_GROUPS = Object.freeze([
  Object.freeze({ id: 'vocab', label: '語彙' }),
  Object.freeze({ id: 'koten', label: '古文' }),
  Object.freeze({ id: 'kanbun', label: '漢文' }),
  Object.freeze({ id: 'gendai', label: '現代文' }),
])

// 見出しの種類。notebook は単語帳の教材の名前（入れられない種類は null）。
export const KOKUGO_DICTIONARY_TYPES = Object.freeze([
  { id: 'kanjiWrite', group: 'vocab', label: '漢字の書き', color: '#0f766e', notebook: 'kokugoVocab' },
  { id: 'kanjiRead', group: 'vocab', label: '漢字の読み', color: '#2563eb', notebook: 'kokugoVocab' },
  { id: 'yoji', group: 'vocab', label: '四字熟語', color: '#b45309', notebook: 'kokugoVocab' },
  { id: 'kotowaza', group: 'vocab', label: 'ことわざ', color: '#db2777', notebook: 'kokugoVocab' },
  { id: 'abstract', group: 'vocab', label: '抽象語句', color: '#4338ca', notebook: 'kokugoVocab' },
  { id: 'kotenWord', group: 'koten', label: '古文単語', color: '#c2410c', notebook: 'kotenVocab' },
  { id: 'kotenGrammar', group: 'koten', label: '古典文法', color: '#b45309', notebook: 'kotenGrammar' },
  { id: 'kotenCulture', group: 'koten', label: '古典常識', color: '#6d28d9', notebook: 'kotenCulture' },
  { id: 'kotenInterpretation', group: 'koten', label: '短文解釈', color: '#ea580c', notebook: 'kotenInterpretation' },
  { id: 'kanbunVocab', group: 'kanbun', label: '漢語', color: '#0f766e', notebook: 'kanbunVocab' },
  { id: 'kanbunGrammar', group: 'kanbun', label: '漢文法', color: '#be123c', notebook: 'kanbunGrammar' },
  { id: 'kanbunCulture', group: 'kanbun', label: '漢文常識', color: '#7c3aed', notebook: 'kanbunCulture' },
  { id: 'kanbunKundoku', group: 'kanbun', label: '返り点', color: '#9f1239', notebook: 'kanbunKundoku' },
  { id: 'kanbunReading', group: 'kanbun', label: '漢文の読解', color: '#9f1239', notebook: 'kanbunReading' },
  { id: 'gendaiRule', group: 'gendai', label: '読み方', color: '#0369a1', notebook: null },
  { id: 'gendaiPassage', group: 'gendai', label: '現代文', color: '#0369a1', notebook: null },
].map((type) => Object.freeze(type)))

export const KOKUGO_DICTIONARY_TYPE_BY_ID = Object.freeze(
  Object.fromEntries(KOKUGO_DICTIONARY_TYPES.map((type) => [type.id, type])),
)

// 引くときにそろえる形：全角半角・大文字小文字をそろえ、カタカナはひらがなに、空白と区切りの記号は消す。
export function normalizeKokugoQuery(text = '') {
  return String(text ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/gu, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))
    .replace(/[\s・、。，．,.「」『』（）()〔〕［］【】〈〉《》"'“”‘’!?！？…ー―-]/gu, '')
}

// 読みは「・」「／」で区切って複数書くことがある（し・こ）。
const splitReadings = (value) => String(value ?? '')
  .split(/[・／/、]/u)
  .map((part) => part.trim())
  .filter(Boolean)

const field = (label, text) => {
  const value = Array.isArray(text) ? text.filter(Boolean).join('、') : String(text ?? '').trim()
  return value ? { label, text: value } : null
}

const exampleText = (example) => {
  if (!example) return ''
  if (typeof example === 'string') return example
  const source = example.ja ?? example.kakikudashi ?? example.original ?? ''
  const meaning = example.gendai ?? example.translation ?? ''
  return meaning ? `${source}（${meaning}）` : source
}

const KOTEN_INTERPRETATION_LEVEL_BY_ID = Object.fromEntries(KOTEN_INTERPRETATION_LEVELS.map((level) => [level.id, level]))
const GENDAI_COURSE_BY_ID = Object.fromEntries(GENDAI_COURSES.map((course) => [course.id, course]))

function kokugoVocabEntry(item) {
  const domain = KOKUGO_VOCAB_DOMAIN_BY_ID[item.domain]
  const isWrite = item.domain === 'kanjiWrite'
  return {
    type: item.domain,
    itemId: item.id,
    head: item.title,
    readings: splitReadings(item.yomi),
    level: KOKUGO_VOCAB_LEVEL_BY_ID[item.level]?.label ?? '',
    meaning: item.meaning,
    fields: [
      field('種類', item.kindLabel ?? domain?.label),
      field('読み', item.yomi),
      field('意味', item.meaning),
      field('例文', plainSentence(item.sentence)),
      field('補足', item.note),
      field('似た意味', item.synonyms),
      field('反対の意味', item.antonyms),
      isWrite ? field('取り違えやすい字', (item.wrongChoices ?? []).map((choice) => `${choice.text}（${choice.note}）`)) : null,
    ],
  }
}

function kotenWordEntry(word) {
  return {
    type: 'kotenWord',
    itemId: word.id,
    head: word.word,
    readings: [word.kana, word.word].filter(Boolean),
    level: KOTEN_WORD_LEVEL_BY_ID[word.level]?.label ?? '',
    meaning: (word.meanings ?? [word.meaning]).join('・'),
    fields: [
      field('品詞', word.pos),
      field('漢字', word.kanji),
      field('読み', word.kana),
      field('意味', word.meanings),
      field('解説', word.note),
      field('例文', exampleText(word.example)),
      field('背景', word.background),
    ],
  }
}

function kotenGrammarEntry(item) {
  return {
    type: 'kotenGrammar',
    itemId: item.id,
    head: item.title,
    readings: [],
    level: KOTEN_GRAMMAR_ITEM_LEVEL_BY_ID[item.level]?.label ?? '',
    meaning: item.meaning,
    fields: [
      field('活用', item.forms),
      field('接続', item.connection),
      field('意味', item.meaning),
      field('要点', item.summary),
      field('使い方', item.usage),
      field('例文', exampleText(item.example)),
      field('背景', item.background),
    ],
  }
}

function kotenCultureEntry(item) {
  return {
    type: 'kotenCulture',
    itemId: item.id,
    head: item.title,
    readings: [],
    level: KOTEN_CULTURE_LEVELS[item.level]?.label ?? '',
    meaning: item.core,
    fields: [
      field('ひとことで', item.keyword),
      field('意味', item.core),
      field('解説', item.detail),
      field('場面', item.scene ? `${item.scene.text}（${item.scene.note}）` : ''),
      field('入試の手がかり', item.examTip),
    ],
  }
}

function kotenInterpretationEntry(item) {
  return {
    type: 'kotenInterpretation',
    itemId: item.id,
    head: item.text,
    readings: [],
    level: KOTEN_INTERPRETATION_LEVEL_BY_ID[item.level]?.label ?? '',
    meaning: item.translation,
    fields: [
      field('本文', item.text),
      field('現代語訳', item.translation),
      field('語句の手がかり', item.vocabTip),
      field('文法の手がかり', item.grammarTip),
      field('古典常識', item.culture),
    ],
  }
}

function kanbunEntry(type, item) {
  return {
    type,
    itemId: item.id,
    head: item.title,
    readings: splitReadings(item.reading),
    level: KANBUN_LEVEL_BY_ID[item.level]?.label ?? '',
    meaning: item.answer,
    fields: [
      field('読み', item.reading),
      field('形', item.pattern),
      field('意味', item.answer),
      field('解説', item.detail),
      field('見分け方', item.clue),
      field('使い方', item.usage),
      field('訓読文', item.marked),
      field('書き下し文', item.kakikudashi),
      field('現代語訳', item.translation),
      field('場面', item.scene),
      field('読むときに', item.application),
      field('注意', item.pitfall),
      field('背景', item.background),
    ],
  }
}

function kanbunKundokuEntry(item) {
  return {
    type: 'kanbunKundoku',
    itemId: item.id,
    head: item.title,
    readings: [],
    level: KANBUN_LEVEL_BY_ID[item.level]?.label ?? '',
    meaning: item.kakikudashi,
    fields: [
      field('訓読文', item.marked),
      field('書き下し文', item.kakikudashi),
      field('現代語訳', item.translation),
      field('読む順の手がかり', item.clue),
      field('注意', item.pitfall),
    ],
  }
}

function kanbunReadingEntry(item) {
  const lines = getKanbunReadingPassage(item.passageId).lines.filter((line) => !line.omitted)
  return {
    type: 'kanbunReading',
    itemId: item.id,
    head: item.title,
    readings: [],
    level: KANBUN_LEVEL_BY_ID[item.level]?.label ?? '',
    meaning: item.question,
    fields: [
      field('問い', item.question),
      field('出典', item.source),
      field('傍線部', item.target),
      field('書き下し文', lines.map((line) => line.kakikudashi).join('')),
      field('現代語訳', lines.map((line) => line.translation).join('')),
      field('読み方の手がかり', item.clue),
    ],
  }
}

function gendaiRuleEntry(rule) {
  return {
    type: 'gendaiRule',
    itemId: rule.id,
    head: rule.title,
    readings: [],
    level: (rule.courses ?? []).map((id) => GENDAI_COURSE_BY_ID[id]?.label).filter(Boolean).join('・'),
    meaning: rule.short,
    fields: [
      field('要点', rule.short),
      field('手順', (rule.steps ?? []).map((step, i) => `${i + 1}. ${step}`).join('\n')),
      field('例', rule.example?.text),
      field('注意', rule.caution),
    ],
    target: { screen: 'gendaiRules', params: { course: rule.courses?.[0] ?? GENDAI_COURSES[0].id } },
    targetLabel: '読み方のルールを見る',
  }
}

function gendaiPassageEntry(passage) {
  const reference = GENDAI_PASSAGE_SUMMARIES[passage.id]
  return {
    type: 'gendaiPassage',
    itemId: passage.id,
    head: passage.title,
    readings: [],
    level: GENDAI_COURSE_BY_ID[passage.course]?.label ?? '',
    meaning: `${passage.subkind}。${passage.lead}`,
    fields: [
      field('文章の種類', passage.subkind),
      field('あらすじ', passage.lead),
      // 本文を読んで書いた要旨と読むときの軸（2026-12-12、読解の資料）。
      field('要旨', reference?.summary),
      field(passage.kind === 'novel' ? '心情の動き' : '対比の軸', reference?.axis),
    ],
    target: { screen: 'gendaiLesson', params: { passageId: passage.id } },
    targetLabel: 'この文章を読む',
  }
}

const RAW_ENTRIES = [
  ...KOKUGO_VOCAB.map(kokugoVocabEntry),
  ...KOTEN_WORDS.map(kotenWordEntry),
  ...KOTEN_GRAMMAR.map(kotenGrammarEntry),
  ...KOTEN_CULTURE.map(kotenCultureEntry),
  ...KOTEN_INTERPRETATIONS.map(kotenInterpretationEntry),
  ...KANBUN_VOCAB.map((item) => kanbunEntry('kanbunVocab', item)),
  ...KANBUN_GRAMMAR.map((item) => kanbunEntry('kanbunGrammar', item)),
  ...KANBUN_CULTURE.map((item) => kanbunEntry('kanbunCulture', item)),
  ...KANBUN_KUNDOKU_EXERCISES.map(kanbunKundokuEntry),
  ...KANBUN_READINGS.map(kanbunReadingEntry),
  ...GENDAI_RULES.map(gendaiRuleEntry),
  ...GENDAI_PASSAGES.map(gendaiPassageEntry),
]

const TYPE_ORDER = Object.fromEntries(KOKUGO_DICTIONARY_TYPES.map((type, i) => [type.id, i]))
const collator = new Intl.Collator('ja')

function finishEntry(raw) {
  const type = KOKUGO_DICTIONARY_TYPE_BY_ID[raw.type]
  const fields = raw.fields.filter(Boolean)
  const readings = raw.readings.map(normalizeKokugoQuery).filter(Boolean)
  return Object.freeze({
    id: `${raw.type}:${raw.itemId}`,
    type: raw.type,
    group: type.group,
    itemId: raw.itemId,
    head: raw.head,
    reading: raw.readings[0] ?? '',
    level: raw.level,
    meaning: raw.meaning,
    fields,
    notebook: type.notebook,
    target: raw.target ?? null,
    targetLabel: raw.targetLabel ?? '',
    // 五十音順の並びのキー。読みがなければ見出しをそのまま（カタカナはひらがなに）。
    sortKey: readings[0] ?? normalizeKokugoQuery(raw.head),
    heads: [normalizeKokugoQuery(raw.head), ...readings].filter(Boolean),
    meaningKey: normalizeKokugoQuery(raw.meaning),
    textKey: normalizeKokugoQuery(fields.map((item) => item.text).join('\u0001')),
  })
}

export function compareKokugoEntries(a, b) {
  const byKey = collator.compare(a.sortKey, b.sortKey)
  if (byKey) return byKey
  const order = TYPE_ORDER[a.type] - TYPE_ORDER[b.type]
  if (order) return order
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
}

// 国語アプリの全教材の全項目を、五十音順に並べた見出し。
export const KOKUGO_DICTIONARY_ENTRIES = Object.freeze(RAW_ENTRIES.map(finishEntry).sort(compareKokugoEntries))
export const KOKUGO_DICTIONARY_BY_ID = Object.freeze(
  Object.fromEntries(KOKUGO_DICTIONARY_ENTRIES.map((entry) => [entry.id, entry])),
)

export const KOKUGO_DICTIONARY_COUNTS = Object.freeze(Object.fromEntries([
  ['all', KOKUGO_DICTIONARY_ENTRIES.length],
  ...KOKUGO_DICTIONARY_GROUPS.map((group) => [group.id, KOKUGO_DICTIONARY_ENTRIES.filter((entry) => entry.group === group.id).length]),
]))

/**
 * 一致の強さ。0 見出し・読みと同じ／1 見出し・読みで始まる／2 見出し・読みに含む／3 意味に含む／4 ほかの欄に含む／-1 当たらない。
 */
export function kokugoMatchRank(entry, query) {
  if (!query) return -1
  if (entry.heads.some((head) => head === query)) return 0
  if (entry.heads.some((head) => head.startsWith(query))) return 1
  if (entry.heads.some((head) => head.includes(query))) return 2
  if (entry.meaningKey.includes(query)) return 3
  if (entry.textKey.includes(query)) return 4
  return -1
}

/** 引いた語に当たる見出しを、一致の強い順（同じ強さは五十音順）に返す。 */
export function searchKokugoDictionary(text) {
  const query = normalizeKokugoQuery(text)
  if (!query) return []
  const hits = []
  for (const entry of KOKUGO_DICTIONARY_ENTRIES) {
    const rank = kokugoMatchRank(entry, query)
    if (rank >= 0) hits.push({ entry, rank })
  }
  // 見出しはもう五十音順に並んでいるので、一致の強さだけで安定に並べ直す。
  hits.sort((a, b) => a.rank - b.rank)
  return hits.map((hit) => hit.entry)
}

/**
 * 見出しの項目を学ぶ行き先。mode は 'study'（暗記）／'quiz'（テスト）。
 * 単語帳の教材は単語帳と同じ行き先（暗記のない教材はテスト）、現代文はルールの一覧・本文へ。
 */
export function kokugoEntryTarget(entry, mode, returnTo) {
  if (entry.target) return entry.target
  return wordBookLaunchTarget(entry.notebook, mode, [entry.itemId], { title: entry.head, returnTo })
}
