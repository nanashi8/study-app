// 一覧を確認で選んだ項目を単語帳（登録先）へ入れるときの、教材と単語帳の種類の対応（2026-12-15、
// requests/2026-12-15-catalog-select-word-book.json）。一覧の項目の ID は、そのまま単語帳の項目の ID になる
// （tests/catalog-select-word-book.test.mjs が全教材の全項目で確かめる）。
// 単語帳に入る種類がない教材（長文・基礎長文・英作文・現代文・名作・数学4種）は載せず、選ぶ操作を出さない。
import { KOKUGO_VOCAB_DOMAINS } from '../data/kokugo-vocab/index.js'
import { notebookRefs } from './learningNotebook.js'

export const CATALOG_NOTEBOOK_DOMAINS = Object.freeze({
  vocab: 'vocab',
  usage: 'phrases',
  grammar: 'grammar',
  listening: 'listening',
  dictation: 'dictation',
  etymology: 'etymology',
  'koten-vocab': 'kotenVocab',
  'koten-grammar': 'kotenGrammar',
  'koten-culture': 'kotenCulture',
  'koten-reading': 'kotenInterpretation',
  'kanbun-vocab': 'kanbunVocab',
  'kanbun-grammar': 'kanbunGrammar',
  'kanbun-culture': 'kanbunCulture',
  'kanbun-kundoku': 'kanbunKundoku',
  'kanbun-reading': 'kanbunReading',
  ...Object.fromEntries(KOKUGO_VOCAB_DOMAINS.map((domain) => [domain.contentId, 'kokugoVocab'])),
  'social-terms': 'socialTerms',
  'social-practice': 'socialPractice',
  'science-terms': 'scienceTerms',
  'science-practice': 'sciencePractice',
})

/** 教材の一覧の項目を入れる単語帳の種類。入らない教材は null。 */
export const catalogNotebookDomain = (contentId) => CATALOG_NOTEBOOK_DOMAINS[contentId] ?? null

/** 一覧で選んだ項目の ID を、単語帳の「種類:ID」の並びにする（一覧の並びのまま）。 */
export function catalogWordBookRefs(contentId, ids) {
  const domain = catalogNotebookDomain(contentId)
  return domain ? notebookRefs(domain, ids) : []
}
