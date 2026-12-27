// ── 国語辞書の読解の資料：本文での使われ方・評論のテーマ・本文に出てくる語 ──────────────
// 2026-12-12 の依頼（requests/2026-12-12-kokugo-dictionary-reading-reference.json）。
// 国語辞書を、読解問題の参考になる資料も兼ねるものにする。
//   1. 用例：辞書の項目が、アプリの国語の読解本文（現代文の本文・名作の日本古典と漢文・短文解釈・返り点の訓読文）の
//      どの文で使われているか。名作と短文解釈は、本文に人が結んだ語・文法の id でも当てる。
//   2. 評論のテーマ：抽象語句の語が出てくる評論のテーマと、テーマごとの読解の資料（data/kokugo-vocab/abstract-themes.js）。
//   3. 現代文の本文の要旨・読むときの軸（data/gendai/passage-summaries.js）と、本文に出てくる辞書の語。
// 本文と項目は各教材のデータから毎回作る（写しを持たない）。

import { KOKUGO_DICTIONARY_ENTRIES, KOKUGO_DICTIONARY_BY_ID } from './kokugoDictionary.js'
import { ABSTRACT_THEMES, ABSTRACT_THEME_BY_ID, ABSTRACT_THEME_BY_KEY } from '../data/kokugo-vocab/abstract-themes.js'
import { GENDAI_PASSAGES } from '../data/gendai/index.js'
import { GENDAI_PASSAGE_SUMMARIES } from '../data/gendai/passage-summaries.js'
import { PUBLIC_DOMAIN_LITERATURE } from '../data/public-domain-literature.js'
import { literatureSentences } from '../data/literature-sentences.js'
import { KOTEN_INTERPRETATIONS } from '../data/koten-interpretations.js'
import { KANBUN_KUNDOKU_EXERCISES } from '../data/kanbun-kundoku.js'
import { KANBUN_READING_PASSAGES } from '../data/kanbun-readings.js'
import { KOTEN_WORDS } from '../data/koten.js'

export { ABSTRACT_THEMES, ABSTRACT_THEME_BY_KEY }

// 用例として出す文の数の上限。使われている文の総数は別に数えて見せる。
export const USAGE_LIMIT = 3

// どの教材の項目を、どの本文で探すか。古文単語を現代文で探すと「いと」が「いとおしい」に当たるので、くくりごとに分ける。
const CORPUS_BY_GROUP = Object.freeze({
  vocab: ['gendai'],
  koten: ['classical', 'interpretation'],
  kanbun: ['kanbun', 'kundoku', 'kanbunReading'],
  gendai: [],
})

export const READING_SOURCE_LABELS = Object.freeze({
  gendai: '現代文',
  classical: '名作（日本古典）',
  interpretation: '短文解釈',
  kanbun: '名作（漢文）',
  kundoku: '返り点',
  kanbunReading: '漢文の読解',
})

let corpusCache = null

// 読解本文の全文を、文ごとに並べる。target は押したときの行き先（画面か、辞書の別の項目）。
export function kokugoReadingCorpus() {
  if (corpusCache) return corpusCache
  const sentences = []
  for (const passage of GENDAI_PASSAGES) {
    passage.sentences.forEach((sentence, index) => {
      sentences.push({
        id: `gendai:${passage.id}#${index}`,
        source: 'gendai',
        title: passage.title,
        text: sentence.text,
        searchText: sentence.text,
        ids: [],
        target: { screen: 'gendaiLesson', params: { passageId: passage.id } },
      })
    })
  }
  for (const work of PUBLIC_DOMAIN_LITERATURE) {
    if (work.kind !== 'classical' && work.kind !== 'kanbun') continue
    for (const sentence of literatureSentences(work)) {
      const entry = sentence.entry ?? {}
      const kakikudashi = entry.kakikudashi ?? ''
      sentences.push({
        id: `${work.kind}:${sentence.id}`,
        source: work.kind,
        title: work.title,
        text: kakikudashi ? `${kakikudashi}（${sentence.ja}）` : `${sentence.text}（${sentence.ja}）`,
        searchText: `${sentence.text}\u0001${kakikudashi}`,
        ids: [...(entry.words ?? []), ...(entry.grammar ?? [])].map((item) => item.id).filter(Boolean),
        target: { screen: 'literatureReader', params: { workId: work.id, sentence: sentence.index } },
      })
    }
  }
  for (const item of KOTEN_INTERPRETATIONS) {
    sentences.push({
      id: `interpretation:${item.id}`,
      source: 'interpretation',
      title: '短文解釈',
      text: `${item.text}（${item.translation}）`,
      searchText: item.text,
      ids: [...(item.wordIds ?? []), ...(item.grammarIds ?? [])],
      selfEntryId: `kotenInterpretation:${item.id}`,
      target: { entryId: `kotenInterpretation:${item.id}` },
    })
  }
  for (const item of KANBUN_KUNDOKU_EXERCISES) {
    sentences.push({
      id: `kundoku:${item.id}`,
      source: 'kundoku',
      title: '返り点',
      text: `${item.kakikudashi}（${item.translation}）`,
      searchText: item.kakikudashi,
      ids: [],
      selfEntryId: `kanbunKundoku:${item.id}`,
      target: { entryId: `kanbunKundoku:${item.id}` },
    })
  }
  for (const passage of KANBUN_READING_PASSAGES) {
    for (const [index, line] of passage.lines.entries()) {
      if (line.omitted) continue
      sentences.push({
        id: `kanbunReading:${passage.id}:${index + 1}`,
        source: 'kanbunReading',
        title: passage.title,
        text: `${line.kakikudashi}（${line.translation}）`,
        searchText: line.kakikudashi,
        ids: [],
        target: {
          screen: 'kanbunReadingQuiz',
          params: { ids: [...passage.questionIds], title: passage.title, size: passage.questionIds.length, preserveOrder: true },
        },
      })
    }
  }
  corpusCache = Object.freeze(sentences.map((sentence) => Object.freeze(sentence)))
  return corpusCache
}

const KOTEN_WORD_BY_ID = Object.fromEntries(KOTEN_WORDS.map((word) => [word.id, word]))
const HIRAGANA_END = /[ぁ-ゖ]$/u

const KANA_ONLY = /^[ぁ-ゖー]+$/u

// 見出しから、本文で探す形を作る。1字の形は別の語の中にも当たるので使わない（古文・漢文は id で当てる）。
// かなだけの形も別の語の中に当たる（「かし」が「をかし」に、「なり」がどこにでも、「さび」が錆に）ので、
// 古文・漢文では使わず本文に結んだ id で当て、語彙では4字以上のときだけ使う。
// 活用する語は語幹でも探す（哀れなり → 哀れ、愛想を尽かす → 愛想を尽か）。
export function kokugoUsageTerms(entry) {
  const terms = new Set()
  const add = (text) => {
    const value = String(text ?? '').replace(/[（(].*?[）)]/gu, '').replace(/[〜~…]/gu, '').trim()
    const length = [...value].length
    if (length < 2) return
    if (KANA_ONLY.test(value) && (entry.group !== 'vocab' || length < 4)) return
    terms.add(value)
  }
  if (entry.type === 'kotenWord') {
    const word = KOTEN_WORD_BY_ID[entry.itemId]
    for (const form of [word?.word, word?.kanji]) {
      if (!form) continue
      add(form)
      const pos = word.pos ?? ''
      if (/形容動詞/u.test(pos) && /(なり|たり)$/u.test(form)) add(form.slice(0, -2))
      else if (/(動詞|形容詞)/u.test(pos) && HIRAGANA_END.test(form)) add(form.slice(0, -1))
    }
    return [...terms]
  }
  if (['kotenGrammar', 'kanbunGrammar', 'kotenInterpretation', 'kanbunKundoku', 'kanbunReading', 'gendaiRule', 'gendaiPassage'].includes(entry.type)) {
    // 文法・ルール・問題の見出しは説明の名前なので、本文の字では探さない（文法は本文に結んだ id で当てる）。
    return []
  }
  add(entry.head)
  if (entry.group === 'vocab' && [...entry.head].length >= 4 && /[うくぐすつぬぶむる]$/u.test(entry.head)) add(entry.head.slice(0, -1))
  return [...terms]
}

// 本文の字は当たるが、その項目の意味では使われていない所。現代文の本文で語彙の当たり全671か所を前後の字で読んで決めた（2026-12-12）。
// 項目の id → 本文の中で除く言い回し。
export const USAGE_EXCLUSIONS = Object.freeze({
  'kanjiRead:kr-徒に': ['生徒に'], // 「いたずらに」ではなく「生徒に」
  'abstract:ab-ケース': ['ガラスのケース'], // 「事例・場合」ではなく入れ物
  'abstract:ab-課題': ['課題曲'], // 合唱の曲の名前
  'kanjiWrite:kw-課題': ['課題曲'],
  'kotowaza:kt-腕を振るう': ['腕を振ると'], // 「腕前を見せる」ではなく、指揮で腕を振る
  'abstract:ab-自然': ['自然に', '同じくらい自然'], // 「ありのままの物」ではなく「ひとりでに」「無理がない」
  'kanjiWrite:kw-自然': ['同じくらい自然'], // 「山や川など」ではなく「無理がない」
  'kotowaza:kt-音を上げる': ['マイクの音を上げ', '曲の音を上げ'], // 「弱音をはく」ではなく、音を大きくする
  'kanjiWrite:kw-意地': ['意地悪'], // 「おし通そうとする心」ではなく「意地悪」
  'abstract:ab-目的': ['目的地'], // 「目指す事柄」ではなく、行き先の場所
  'abstract:ab-自由': ['不自由'], // 「束縛されない」ではなく、体の働きのこと
  'abstract:ab-文化': ['文化祭'], // 学校の行事の名前
  'kanjiRead:kr-一人': ['三十一人'], // 「ひとり」ではなく「さんじゅういちにん」
  'kanjiWrite:kw-上る': ['一人に上る'], // 「下から上へ進む」ではなく、数がそこまで達する
})

const withoutExclusions = (entry, text) => (USAGE_EXCLUSIONS[entry.id] ?? [])
  .reduce((rest, phrase) => rest.split(phrase).join('\u0002'), text)

/** 項目が読解本文のどの文で使われているか。{ total, items }（items は本文が重ならないよう選んだ最大 USAGE_LIMIT 文）。 */
export function kokugoEntryUsages(entry) {
  const sources = CORPUS_BY_GROUP[entry.group] ?? []
  if (!sources.length) return { total: 0, items: [] }
  const terms = kokugoUsageTerms(entry)
  const hits = []
  for (const sentence of kokugoReadingCorpus()) {
    if (!sources.includes(sentence.source) || sentence.selfEntryId === entry.id) continue
    const byId = sentence.ids.includes(entry.itemId)
    const searchText = withoutExclusions(entry, sentence.searchText)
    const term = terms.find((value) => searchText.includes(value))
    if (byId || term) hits.push({ sentence, term: term ?? '' })
  }
  // 同じ本文ばかりにならないよう、本文ごとに1文ずつ先に取り、足りなければ残りから取る。
  const picked = []
  const seenTitles = new Set()
  for (const hit of hits) {
    if (picked.length >= USAGE_LIMIT) break
    const key = `${hit.sentence.source}:${hit.sentence.title}`
    if (seenTitles.has(key)) continue
    seenTitles.add(key)
    picked.push(hit)
  }
  for (const hit of hits) {
    if (picked.length >= USAGE_LIMIT) break
    if (!picked.includes(hit)) picked.push(hit)
  }
  return {
    total: hits.length,
    items: picked.map(({ sentence, term }) => ({
      id: sentence.id,
      source: sentence.source,
      sourceLabel: READING_SOURCE_LABELS[sentence.source],
      title: sentence.title,
      text: sentence.text,
      term,
      target: sentence.target,
    })),
  }
}

/** 抽象語句の項目の評論のテーマ（ほかの種類は null）。 */
export function kokugoEntryTheme(entry) {
  if (entry.type !== 'abstract') return null
  return ABSTRACT_THEME_BY_KEY[ABSTRACT_THEME_BY_ID[entry.itemId]] ?? null
}

/** テーマの抽象語句の項目（五十音順）。 */
export function kokugoThemeEntries(themeId) {
  return KOKUGO_DICTIONARY_ENTRIES.filter((entry) => entry.type === 'abstract' && ABSTRACT_THEME_BY_ID[entry.itemId] === themeId)
}

// 本文に出てくる語として見せる種類。漢字の書き・読みは本文の多くの語に当たり、読解の資料としては語句の種類だけを出す。
export const PASSAGE_KEYWORD_TYPES = Object.freeze(['abstract', 'yoji', 'kotowaza'])

/** 現代文の本文の項目の資料：要旨・読むときの軸・テーマ・本文に出てくる辞書の語。ほかの種類は null。 */
export function kokugoPassageReference(entry) {
  if (entry.type !== 'gendaiPassage') return null
  const summary = GENDAI_PASSAGE_SUMMARIES[entry.itemId]
  const passage = GENDAI_PASSAGES.find((item) => item.id === entry.itemId)
  const text = passage.sentences.map((sentence) => sentence.text).join('\u0001')
  const keywords = KOKUGO_DICTIONARY_ENTRIES.filter((item) => PASSAGE_KEYWORD_TYPES.includes(item.type)
    && kokugoUsageTerms(item).some((term) => text.includes(term)))
  return {
    summary: summary?.summary ?? '',
    axis: summary?.axis ?? '',
    theme: ABSTRACT_THEME_BY_KEY[summary?.theme] ?? null,
    keywords,
  }
}

/** 現代文の読み方のルールを使う問題（本文の題と問い）。 */
export function kokugoRuleLessons(entry) {
  if (entry.type !== 'gendaiRule') return []
  const lessons = []
  for (const passage of GENDAI_PASSAGES) {
    for (const lesson of passage.lessons ?? []) {
      if (lesson.rule !== entry.itemId) continue
      lessons.push({
        id: `${passage.id}:${lesson.id}`,
        title: passage.title,
        text: lesson.question,
        target: { screen: 'gendaiLesson', params: { passageId: passage.id } },
      })
    }
  }
  return lessons
}

export { KOKUGO_DICTIONARY_BY_ID }
