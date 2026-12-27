#!/usr/bin/env node
// 教材を1件ずつ全文読んだ記録（docs/audits/content-full-read.json）の道具。
// 依頼台帳 requests/2026-12-27-rest-of-content-read.json。テストは tests/content-full-read.test.mjs。
//
//   組ごとに、学習者に見える中身の全件（母集団）と、読んだときの指紋を持つ。中身を変えたら、読み直して押し直す。
//   node scripts/checks/content-full-read.mjs                     … 組ごとの読んだ数と、読み直しの要る件を並べる
//   node scripts/checks/content-full-read.mjs --show words 0 300  … 組の 0〜299件目を1行ずつ書き出す
//   node scripts/checks/content-full-read.mjs --stamp words 0 300 … 読んだ範囲の指紋を押す
//   node scripts/checks/content-full-read.mjs --stamp-ids words tight … 直して読み直した件の指紋を押す
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { ALL_WORDS, etymologyStoryForWord } from '../../src/data/vocab.js'
import { PHRASES } from '../../src/data/phrases.js'
import { KOTEN_WORDS } from '../../src/data/koten.js'
import { KOTEN_WORD_GROUPS } from '../../src/data/koten-word-groups.js'
import { KOTEN_GRAMMAR } from '../../src/data/koten-grammar.js'
import { KOTEN_GRAMMAR_SYSTEMS } from '../../src/data/koten-grammar-systems.js'
import { KOTEN_CULTURE } from '../../src/data/koten-culture.js'
import { KOTEN_INTERPRETATIONS } from '../../src/data/koten-interpretations.js'
import { KANBUN_VOCAB } from '../../src/data/kanbun-vocab.js'
import { KANBUN_VOCAB_GROUPS } from '../../src/data/kanbun-vocab-groups.js'
import { KANBUN_GRAMMAR } from '../../src/data/kanbun-grammar.js'
import { KANBUN_GRAMMAR_SYSTEMS } from '../../src/data/kanbun-grammar-systems.js'
import { KANBUN_CULTURE } from '../../src/data/kanbun-culture.js'
import { KANBUN_READING_PASSAGES, KANBUN_READINGS } from '../../src/data/kanbun-readings.js'
import { KANBUN_KUNDOKU_EXERCISES } from '../../src/data/kanbun-kundoku.js'
import { GRAMMAR_RULE_EXPLANATIONS } from '../../src/data/grammar-rule-explanations.js'
import { LOANWORD_HINTS } from '../../src/data/loanword-hints.js'
import { CONFUSABLE_ORIGINS } from '../../src/data/lookalike-confusables.js'
import { LOOKALIKE_PAIR_DIFFERENCES } from '../../src/data/lookalike-pair-differences.js'
import { ROOT_LOOKALIKES } from '../../src/data/lookalike-root-cards.js'
import { LOOKALIKE_WORD_GISTS } from '../../src/data/lookalike-word-gists.js'
import { WAEI_CHOICE_NOTES } from '../../src/data/waei-choice-notes.js'
import { WORD_IDIOM_NOTES, WORD_RELATION_NOTES } from '../../src/data/word-relation-notes.js'
import { WORD_FORM_GROUPS, WORD_FORM_EXTRAS } from '../../src/data/word-forms.js'
import { LOOKALIKE_FORMS } from '../../src/data/lookalike-forms.js'
import { WORD_SENSES } from '../../src/data/word-senses.js'
import { HOMOGRAPH_WORDS } from '../../src/data/homograph-words.js'
import { HETERONYMS } from '../../src/data/heteronyms.js'
import { SYNTAX_FAMILY_GUIDES } from '../../src/data/syntax-families.js'
import { DICTATION_EXPLANATIONS } from '../../src/data/dictation-explanations.js'
import { WORD_INFLECTIONS } from '../../src/data/word-inflections.js'
import { READING_INSTRUCTOR_NOTES } from '../../src/data/reading-instructor-notes.js'
import { READING_KEYPOINTS } from '../../src/data/reading-keypoints.js'
import { READING_PARAGRAPH_APPLICATIONS } from '../../src/data/reading-paragraph-applications.js'
import { READING_PARAGRAPH_GUIDES } from '../../src/data/reading-paragraph-guides.js'
import { READING_RULES } from '../../src/data/reading-rules.js'
import { READING_RULE_FIGURES } from '../../src/data/reading-rule-figures.js'
import { READING_GISTS } from '../../src/data/reading-gists.js'
import { READING_STUDY } from '../../src/data/reading-study.js'
import { READING_QUESTIONS } from '../../src/data/reading-questions.js'
import { READING_CHOICE_NOTES } from '../../src/data/reading-choice-notes.js'
import { READING_PRACTICE_QUESTIONS } from '../../src/data/reading-current-affairs-practice-questions.js'
import { EXTENDED_READING_PRACTICE_QUESTIONS } from '../../src/data/reading-extended-practice-questions.js'
import { BASIC_READING_PASSAGES } from '../../src/data/basic-reading/index.js'
import { BASIC_READING_APPROACHES } from '../../src/data/basic-reading/approaches.js'
import { READING_LITERAL } from '../../src/data/reading-literal/index.js'
import { GENDAI_PASSAGES, GENDAI_RULES, gendaiLessonKey } from '../../src/data/gendai/index.js'
import { GENDAI_RULE_FIGURES } from '../../src/data/gendai/rule-figures.js'
import { GENDAI_BEFORE_READING } from '../../src/data/gendai/key-points.js'
import { GENDAI_PASSAGE_SUMMARIES } from '../../src/data/gendai/passage-summaries.js'
import { GENDAI_STRUCTURE_READINGS } from '../../src/data/gendai/structure-readings.js'
import { GENDAI_LOGIC_FIGURES } from '../../src/data/gendai/logic-figures.js'
import { GENDAI_DIAGRAMS } from '../../src/data/gendai/diagrams.js'
import { WRITING_EXERCISES, WRITING_GRAMMAR, WRITING_THEME_EXAMS } from '../../src/data/writing.js'
import { WRITING_EXAM_UNITS } from '../../src/data/writing-exam.js'
import { WRITING_EXAM_EXTRAS } from '../../src/data/writing-exam-extras.js'
import { WRITING_EXAM_READING } from '../../src/data/writing-exam-reading/index.js'
import { LITERATURE_CLASSICS_NOTES } from '../../src/data/literature-classics-notes.js'
import { LITERATURE_NARRATION_SEGMENTS } from '../../src/data/literature-narration-segments.js'
import { LITERATURE_READING_CHOICE_NOTES } from '../../src/data/literature-reading-choice-notes.js'
import { LITERATURE_READING_QUESTIONS } from '../../src/data/literature-reading.js'
import { literatureSentences } from '../../src/data/literature-sentences.js'
import { LITERATURE_SENTENCE_STRUCTURES } from '../../src/data/literature-structures/index.js'
import { GRAMMAR_REFERENCE_UNITS, GRAMMAR_STRAND_REFERENCES } from '../../src/data/grammar-reference/index.js'
import { GRAMMAR_REFERENCE_TERMS } from '../../src/data/grammar-reference/terms.js'
import { GRAMMAR_REFERENCE_WORDS } from '../../src/data/grammar-reference/words.js'
import { READING_REFERENCES } from '../../src/data/reading-references.js'
import { READING_STRATEGY_TOOLS } from '../../src/data/reading-strategy-tools.js'
import { EXTENDED_PASSAGE_READING_APPROACHES } from '../../src/data/reading-extended-approaches.js'
import { PASSAGE_SENSE_GLOSSES } from '../../src/data/passage-sense-glosses.js'
import { LONG_SENTENCE_TRANSLATIONS } from '../../src/data/long-sentence-translations.js'
import { EXPANDED_READING_WORD_DEFINITIONS } from '../../src/data/reading-expansion-word-definitions.js'
import { CURRENT_AFFAIRS_READING_WORD_DEFINITIONS } from '../../src/data/reading-current-affairs-word-definitions.js'
import { ROOTS } from '../../src/data/roots.js'
import { DIAGNOSTIC_QUESTIONS, DIAGNOSTIC_READING_BANK } from '../../src/data/diagnostic.js'
import { DIAGNOSTIC_CHOICE_NOTES } from '../../src/data/diagnostic-choice-notes.js'
import { WORD_IDIOM_EQUIVALENTS } from '../../src/data/word-idiom-equivalents.js'
import { WORD_GRAMMAR_ROLES } from '../../src/data/word-grammar-roles.js'
import { LONG_SENTENCE_MEANING_PHRASES } from '../../src/data/long-sentence-meaning-phrases.js'
import { resolveLiteratureSentenceWord } from '../../src/data/literature-vocabulary.js'
import { PUBLIC_DOMAIN_LITERATURE } from '../../src/data/public-domain-literature.js'
import { tokenize } from '../../src/lib/text.js'

export const FULL_READ_LEDGER_PATH = new URL('../../docs/audits/content-full-read.json', import.meta.url)
const senses = (item) => (item.otherSenses ?? []).map((sense) => JSON.stringify(sense)).join(' ')

// 画面に出ない印（id・分類の略号など）を除いた、中身の文字列を出てくる順に全部つなぐ。
const HIDDEN_KEYS = new Set(['id', 'ids', 'category', 'level', 'type', 'format', 'answerIndex', 'grammarIds', 'wordIds', 'relatedIds', 'itemIds', 'conj'])
function visibleText(value) {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map(visibleText).filter(Boolean).join('／')
  if (value && typeof value === 'object') return Object.entries(value).filter(([key]) => !HIDDEN_KEYS.has(key)).map(([, part]) => visibleText(part)).filter(Boolean).join('｜')
  return ''
}
// 「a|b」を鍵にした組の説明。語の意味は「英単語」「熟語・構文」の組で読むので、ここでは鍵と説明だけを指紋に入れる。
const everyEntry = (table) => () => Object.entries(table).map(([key, value]) => [key, visibleText(value)])
const everyItem = (list) => () => list.map((item, index) => [item.id ?? String(index), visibleText(item)])

const literatureWordSenses = (work, sentence) => [
  sentence.text,
  ...[...new Set(tokenize(sentence.text).filter((token) => token.key).map((token) => token.key))]
    .map((key) => `${key}：${resolveLiteratureSentenceWord(work, sentence, key)?.ja ?? ''}`),
].join('｜')

/** 組の名前 → { title, items: [id, 読む文] の全件 }。 */
export const READ_GROUPS = {
  words: {
    title: '英単語の品詞・級・意味・例文・和訳',
    items: () => ALL_WORDS.map((word) => [word.id, [`${word.word}〔${word.pos}・${word.level}〕${word.meaning}`, word.example.en, word.example.ja, word.usage, senses(word)].filter(Boolean).join('｜')]),
  },
  'word-origins': {
    title: '英単語の語の成り立ち',
    items: () => ALL_WORDS.map((word) => [word.id, `${word.word}＝${word.meaning}｜${etymologyStoryForWord(word)?.note ?? ''}`]),
  },
  phrases: {
    title: '熟語・構文の意味・例文・和訳・成り立ち・注意',
    items: () => PHRASES.map((phrase) => [phrase.id, [`${phrase.phrase}〔${phrase.level}〕${phrase.meaning}`, phrase.example.en, phrase.example.ja, phrase.origin, phrase.note].filter(Boolean).join('｜')]),
  },
  'koten-words': { title: '古典単語', items: everyItem(KOTEN_WORDS) },
  'koten-word-groups': { title: '古典単語の仲間と使い分け', items: everyItem(KOTEN_WORD_GROUPS) },
  'koten-grammar': { title: '古典文法', items: everyItem(KOTEN_GRAMMAR) },
  'koten-grammar-systems': { title: '古典文法の体系表', items: everyItem(KOTEN_GRAMMAR_SYSTEMS) },
  'koten-culture': { title: '古典常識', items: everyItem(KOTEN_CULTURE) },
  'koten-interpretations': { title: '古文の読解', items: everyItem(KOTEN_INTERPRETATIONS) },
  'kanbun-vocab': { title: '漢語', items: everyItem(KANBUN_VOCAB) },
  'kanbun-vocab-groups': { title: '漢語の仲間と使い分け', items: everyItem(KANBUN_VOCAB_GROUPS) },
  'kanbun-grammar': { title: '漢文法', items: everyItem(KANBUN_GRAMMAR) },
  'kanbun-grammar-systems': { title: '漢文法の体系表', items: everyItem(KANBUN_GRAMMAR_SYSTEMS) },
  'kanbun-culture': { title: '漢文の常識', items: everyItem(KANBUN_CULTURE) },
  'word-idiom-notes': { title: '単語と熟語の使い分け', items: everyEntry(WORD_IDIOM_NOTES) },
  'word-relation-notes': { title: '関連語の使い分け', items: everyEntry(WORD_RELATION_NOTES) },
  'waei-choice-notes': { title: '和英の訳語の使い分け', items: everyEntry(WAEI_CHOICE_NOTES) },
  'grammar-rules': { title: '文法の決まりの解説', items: everyEntry(GRAMMAR_RULE_EXPLANATIONS) },
  loanwords: { title: 'カタカナ語', items: everyEntry(LOANWORD_HINTS) },
  'lookalike-gists': { title: '似た語の一言', items: everyEntry(LOOKALIKE_WORD_GISTS) },
  'lookalike-origins': { title: '似た語の語源', items: everyEntry(CONFUSABLE_ORIGINS) },
  'lookalike-pairs': { title: '似た語の対比', items: everyEntry(LOOKALIKE_PAIR_DIFFERENCES) },
  'lookalike-roots': { title: '語根カードの似た語', items: everyEntry(ROOT_LOOKALIKES) },
  'kanbun-kundoku': { title: '漢文の訓読の練習', items: everyItem(KANBUN_KUNDOKU_EXERCISES) },
  'kanbun-readings': { title: '漢文の読解の本文と問い', items: () => [...everyItem(KANBUN_READING_PASSAGES)(), ...everyItem(KANBUN_READINGS)()] },
  'word-forms': { title: 'ほかの品詞の形の組', items: everyItem(WORD_FORM_GROUPS) },
  'word-form-extras': { title: 'ほかの品詞の形（見出しにない語）', items: everyItem(WORD_FORM_EXTRAS) },
  'lookalike-forms': { title: '形は似ているが別の語', items: everyItem(LOOKALIKE_FORMS) },
  'word-senses': { title: '単語のほかの意味', items: everyEntry(WORD_SENSES) },
  homographs: { title: '同じつづりの別の語', items: everyItem(HOMOGRAPH_WORDS) },
  heteronyms: { title: '発音が変わる語', items: everyEntry(HETERONYMS) },
  'syntax-families': { title: '構文の仲間の解説', items: everyItem(SYNTAX_FAMILY_GUIDES) },
  dictation: { title: '書き取りの解説', items: everyEntry(DICTATION_EXPLANATIONS) },
  inflections: { title: '変化形', items: everyEntry(WORD_INFLECTIONS) },
  'reading-instructor': { title: '長文の講師の解説', items: everyEntry(READING_INSTRUCTOR_NOTES) },
  'reading-keypoints': { title: '長文のキーポイント', items: everyEntry(READING_KEYPOINTS) },
  'reading-applications': { title: '長文の段落へのルールの当てはめ', items: everyEntry(READING_PARAGRAPH_APPLICATIONS) },
  'reading-paragraphs': { title: '長文の段落の解説', items: everyEntry(READING_PARAGRAPH_GUIDES) },
  'reading-rules': { title: '長文読解ルール', items: everyItem(READING_RULES) },
  'reading-rule-figures': { title: '長文読解ルールの図', items: everyEntry(READING_RULE_FIGURES) },
  'reading-gists': { title: '長文の主張・結末', items: everyEntry(READING_GISTS) },
  'reading-study': { title: '長文を読む前の表現', items: everyEntry(READING_STUDY) },
  'reading-questions': { title: '長文の設問と解説', items: everyEntry(READING_QUESTIONS) },
  'reading-choice-notes': { title: '長文の設問の選択肢の説明', items: everyEntry(READING_CHOICE_NOTES) },
  'reading-practice': { title: '長文の練習問題', items: everyEntry({ ...READING_PRACTICE_QUESTIONS, ...EXTENDED_READING_PRACTICE_QUESTIONS }) },
  'basic-reading-questions': { title: '基礎長文の設問と解説', items: () => BASIC_READING_PASSAGES.flatMap((passage) => passage.lessons.map((lesson, index) => [`${passage.id}#${index + 1}`, visibleText(lesson)])) },
  'basic-reading-approaches': { title: '基礎長文の読み方', items: everyEntry(BASIC_READING_APPROACHES) },
  'reading-literal': { title: '長文の直訳', items: everyEntry(READING_LITERAL) },
  'gendai-passages': { title: '現代文の本文', items: () => GENDAI_PASSAGES.map((passage) => [passage.id, [passage.title, passage.lead, ...passage.sentences.map((sentence) => sentence.text)].filter(Boolean).join('｜')]) },
  'gendai-questions': { title: '現代文の問題と解説', items: () => GENDAI_PASSAGES.flatMap((passage) => passage.lessons.map((lesson) => [`${passage.id}#${gendaiLessonKey(lesson)}`, visibleText(lesson)])) },
  'gendai-rules': { title: '現代文の読み方のルール', items: everyItem(GENDAI_RULES) },
  'gendai-rule-figures': { title: '現代文のルールの図', items: everyEntry(GENDAI_RULE_FIGURES) },
  'gendai-before-reading': { title: '現代文を読む前の要点', items: everyEntry(GENDAI_BEFORE_READING) },
  'gendai-summaries': { title: '現代文の要旨', items: everyEntry(GENDAI_PASSAGE_SUMMARIES) },
  'gendai-structure': { title: '現代文の読み取り方', items: everyEntry(GENDAI_STRUCTURE_READINGS) },
  'gendai-logic': { title: '現代文の論理の図', items: everyEntry(GENDAI_LOGIC_FIGURES) },
  'gendai-diagrams': { title: '現代文の問題の図解', items: everyEntry(GENDAI_DIAGRAMS) },
  'writing-themes': { title: '英作文のテーマ', items: everyItem(WRITING_EXERCISES) },
  'writing-theme-exams': { title: '英作文のもとの入試の問題', items: everyEntry(WRITING_THEME_EXAMS) },
  'writing-theme-reading': { title: '英作文の問題文の和訳と直訳', items: everyEntry(WRITING_EXAM_READING) },
  'writing-grammar': { title: '英作文の文法カード', items: everyItem(WRITING_GRAMMAR) },
  'writing-units': { title: '英作文の文法別の問題', items: everyItem(WRITING_EXAM_UNITS) },
  'writing-extras': { title: '英作文の使わない語の説明', items: everyEntry(WRITING_EXAM_EXTRAS) },
  'literature-works': { title: '名作の本文・和訳・紹介', items: () => PUBLIC_DOMAIN_LITERATURE.map((work) => [work.id, visibleText([work.titleJa, work.blurb, work.focus, work.scenes.map((scene) => [scene.original, scene.translation, scene.guide, scene.speech, scene.marked, scene.kakikudashi])])]) },
  'literature-notes': { title: '名作の古文・漢文の文の解説', items: everyEntry(LITERATURE_CLASSICS_NOTES) },
  'literature-questions': { title: '名作の設問と解説', items: everyEntry(LITERATURE_READING_QUESTIONS) },
  'literature-choice-notes': { title: '名作の設問の選択肢の説明', items: everyEntry(LITERATURE_READING_CHOICE_NOTES) },
  'literature-structures': { title: '名作の英文の構造と解説', items: everyEntry(LITERATURE_SENTENCE_STRUCTURES) },
  'literature-narration': { title: '名作の朗読の区切り', items: everyEntry(LITERATURE_NARRATION_SEGMENTS) },
  'grammar-reference-units': { title: '文法の参考書の単元', items: everyItem(GRAMMAR_REFERENCE_UNITS) },
  'grammar-reference-strands': { title: '文法の参考書の系統', items: everyItem(GRAMMAR_STRAND_REFERENCES) },
  'grammar-reference-terms': { title: '文法の参考書の用語', items: everyItem(GRAMMAR_REFERENCE_TERMS) },
  'grammar-reference-words': { title: '文法の参考書の単語の意味', items: () => [...GRAMMAR_REFERENCE_WORDS].map(([key, value]) => [String(key), visibleText(value)]) },
  'reading-references': { title: '長文の指示語が指すもの', items: everyEntry(READING_REFERENCES) },
  'reading-strategy-tools': { title: '長文の読み方の道具', items: everyItem(READING_STRATEGY_TOOLS) },
  'reading-extended-approaches': { title: '語彙強化の長文の読み方', items: everyEntry(EXTENDED_PASSAGE_READING_APPROACHES) },
  'passage-senses': { title: '長文の語の文脈の意味', items: everyEntry(PASSAGE_SENSE_GLOSSES) },
  'long-sentences': { title: '長い文の区切り訳', items: everyEntry(LONG_SENTENCE_TRANSLATIONS) },
  'reading-word-definitions': { title: '長文で初めて出る語の意味', items: everyItem([...EXPANDED_READING_WORD_DEFINITIONS, ...CURRENT_AFFAIRS_READING_WORD_DEFINITIONS]) },
  'word-roots': { title: '語根のカードの説明', items: everyItem(ROOTS) },
  // 実力診断。問題・解説・本文の和訳・選択肢ごとの説明をいっしょに読む。
  'diagnostic-questions': {
    title: '実力診断の問題と説明',
    items: () => [...new Map([...DIAGNOSTIC_QUESTIONS, ...DIAGNOSTIC_READING_BANK].map((question) => [question.id, question])).values()]
      .map((question) => [question.id, visibleText([question, Object.entries(DIAGNOSTIC_CHOICE_NOTES[question.id] ?? {})])]),
  },
  'word-idiom-equivalents': { title: '単語を言いかえる熟語', items: () => Object.entries(WORD_IDIOM_EQUIVALENTS).map(([id, phraseIds]) => [id, phraseIds.join('｜')]) },
  'word-grammar-roles': { title: '疑問詞・関係詞の働き', items: everyEntry(WORD_GRAMMAR_ROLES) },
  'long-sentence-phrases': { title: '長い文の意味のまとまり', items: everyEntry(LONG_SENTENCE_MEANING_PHRASES) },
  // 本文で押した語に出る意味。文ごとに、語と意味を並べて読む。
  'literature-word-senses': { title: '名作の英文の語の意味', items: () => PUBLIC_DOMAIN_LITERATURE.filter((work) => work.kind === 'english').flatMap((work) => literatureSentences(work).map((sentence) => [`${work.id}#${sentence.number}`, literatureWordSenses(work, sentence)])) },
}

const fingerprint = (text) => createHash('sha256').update(text).digest('hex').slice(0, 12)
export const readFullReadLedger = () => (existsSync(FULL_READ_LEDGER_PATH) ? JSON.parse(readFileSync(FULL_READ_LEDGER_PATH, 'utf8')) : { groups: {} })

/** 組ごとの 全件・読んだ件・読んだあとに変わった件・まだの件。 */
export function fullReadReport(ledger = readFullReadLedger()) {
  return Object.entries(READ_GROUPS).map(([name, group]) => {
    const read = ledger.groups?.[name] ?? {}
    const items = group.items()
    const changed = items.filter(([id, text]) => read[id] && read[id] !== fingerprint(text)).map(([id]) => id)
    const unread = items.filter(([id]) => !read[id]).map(([id]) => id)
    return { name, title: group.title, total: items.length, read: items.length - changed.length - unread.length, changed, unread }
  })
}

function main() {
  const [command, name, ...rest] = process.argv.slice(2)
  if (!command) {
    for (const row of fullReadReport()) {
      console.log(`${row.name}（${row.title}）: ${row.total}件中 ${row.read}件を読んだ・読み直しが要る ${row.changed.length}件${row.changed.length ? `（${row.changed.slice(0, 20).join(' ')}）` : ''}・まだ ${row.unread.length}件`)
      if (row.changed.length || row.unread.length) process.exitCode = 1
    }
    return
  }
  const items = READ_GROUPS[name].items()
  const picked = command === '--stamp-ids' ? items.filter(([id]) => rest.includes(id)) : items.slice(Number(rest[0]), Number(rest[1]))
  if (command === '--show') {
    for (const [id, text] of picked) console.log(`${id}｜${text}`)
    return
  }
  const ledger = readFullReadLedger()
  const read = { ...ledger.groups[name], ...Object.fromEntries(picked.map(([id, text]) => [id, fingerprint(text)])) }
  ledger.groups[name] = Object.fromEntries(items.filter(([id]) => read[id]).map(([id]) => [id, read[id]]))
  writeFileSync(FULL_READ_LEDGER_PATH, `${JSON.stringify(ledger, null, 1)}\n`)
  console.log(`押した: ${name} ${picked.length}件（計 ${Object.keys(ledger.groups[name]).length} / ${items.length}件）`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main()
