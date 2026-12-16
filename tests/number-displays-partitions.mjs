// 親の数を子で分けて見せる画面の組（親の項目・子の項目の並び）。数の合計が合うには、子が親を重なりも抜けもなく分けること。
// 子の作り方は、それぞれの画面と同じ関数を使う（画面の作り方を変えたら、ここも同じに変える）。
// 「仲間」「体系表」のように1つの項目が複数の組に入る画面は、合計を出さないので、ここには入れない。
import { ALL_WORDS, VOCAB_FIELD_GROUPS, wordsByField, wordsByLevel } from '../src/data/vocab.js'
import { LEVELS } from '../src/data/levels.js'
import { LEARNING_FIELD_TOC } from '../src/data/decks.js'
import { PHRASE_KINDS, PHRASES, phrasesByKind } from '../src/data/phrases.js'
import { KOTEN_TOC, KOTEN_WORDS, KOTEN_WORD_LEVELS } from '../src/data/koten.js'
import { KOTEN_GRAMMAR, KOTEN_GRAMMAR_CATEGORIES, kotenGrammarByCategory } from '../src/data/koten-grammar.js'
import { KOTEN_CULTURE, KOTEN_CULTURE_CATEGORIES, kotenCultureByCategory } from '../src/data/koten-culture.js'
import { KOTEN_INTERPRETATIONS, KOTEN_INTERPRETATION_LEVELS, kotenInterpretationsByLevel } from '../src/data/koten-interpretations.js'
import { KANBUN_COLLECTIONS } from '../src/data/kanbun-content.js'
import { KANBUN_VOCAB_CATEGORIES } from '../src/data/kanbun-vocab.js'
import { KANBUN_GRAMMAR_CATEGORIES } from '../src/data/kanbun-grammar.js'
import { KANBUN_CULTURE_CATEGORIES } from '../src/data/kanbun-culture.js'
import { KOKUGO_VOCAB_DOMAINS, KOKUGO_VOCAB_LEVELS, kokugoVocabItems } from '../src/data/kokugo-vocab/index.js'
import { grammarPracticeByLevel, grammarPracticeByTopic } from '../src/data/grammar.js'
import { GRAMMAR_QUESTION_TYPES } from '../src/data/grammar-format-expansion.js'
import { grammarReferenceByLevel } from '../src/data/grammar-reference/index.js'
import { MATH_HISTORY_CHAPTERS, MATH_HISTORY_PARTS, chaptersForPart } from '../src/data/math-history.js'
import { SUBJECTS, subjectQuestions, subjectTerms, subjectUnits } from '../src/data/subjects/index.js'

const KANBUN_CATEGORY_MAP = { vocab: KANBUN_VOCAB_CATEGORIES, grammar: KANBUN_GRAMMAR_CATEGORIES, culture: KANBUN_CULTURE_CATEGORIES }

const subjectBooks = (subject) => [...new Set(subjectUnits(subject).map((unit) => unit.book))]

export const NUMBER_DISPLAY_PARTITIONS = Object.freeze([
  { screen: '単語（vocabLevels）', label: '英検級カード7枚が全英単語を分ける', parent: () => ALL_WORDS, children: () => LEVELS.map((level) => wordsByLevel(level.id)) },
  { screen: '単語・10分野（vocabGroups）', label: '10分野カードが全英単語を分ける', parent: () => ALL_WORDS, children: () => VOCAB_FIELD_GROUPS.map((group) => wordsByField(group.id)) },
  ...LEARNING_FIELD_TOC.map((toc) => ({
    screen: `英検${toc.level.label}の単語（vocabDecks）`,
    label: '級の中の10分野カードが級の語を分ける',
    parent: () => wordsByLevel(toc.level.id),
    children: () => toc.chapters.map((chapter) => chapter.wordIds),
  })),
  { screen: '熟語・構文（phrases）', label: '熟語と構文の2種類が全項目を分ける', parent: () => PHRASES, children: () => PHRASE_KINDS.map((kind) => phrasesByKind(kind.id)) },
  ...PHRASE_KINDS.map((kind) => ({
    screen: `熟語・構文（phrases・${kind.label}）`,
    label: '級カードが種類の全項目を分ける',
    parent: () => phrasesByKind(kind.id),
    children: () => LEVELS.map((level) => phrasesByKind(kind.id).filter((phrase) => phrase.level === level.id)),
  })),
  { screen: '古典単語（kotenList）', label: '重要度のカードが全語を分ける', parent: () => KOTEN_WORDS, children: () => KOTEN_WORD_LEVELS.map((level) => KOTEN_WORDS.filter((word) => word.level === level.id)) },
  { screen: '古典単語（kotenList）', label: '品詞・分野の目次が全語を分ける', parent: () => KOTEN_WORDS, children: () => KOTEN_TOC.map((entry) => entry.words) },
  { screen: '古典文法（kotenGrammar）', label: '分野カードが全項目を分ける', parent: () => KOTEN_GRAMMAR, children: () => KOTEN_GRAMMAR_CATEGORIES.map((meta) => kotenGrammarByCategory(meta.id)) },
  { screen: '古典常識（kotenCulture）', label: '分野カードが全テーマを分ける', parent: () => KOTEN_CULTURE, children: () => KOTEN_CULTURE_CATEGORIES.map((meta) => kotenCultureByCategory(meta.id)) },
  { screen: '古典短文（kotenInterpretationList）', label: '段のカードが全問を分ける', parent: () => KOTEN_INTERPRETATIONS, children: () => KOTEN_INTERPRETATION_LEVELS.map((level) => kotenInterpretationsByLevel(level.id)) },
  ...Object.keys(KANBUN_CATEGORY_MAP).map((domain) => ({
    screen: `漢文（kanbunCatalog・${domain}）`,
    label: '分野カードが全項目を分ける',
    parent: () => KANBUN_COLLECTIONS[domain],
    children: () => KANBUN_CATEGORY_MAP[domain].map((item) => KANBUN_COLLECTIONS[domain].filter((entry) => entry.category === item.id)),
  })),
  ...KOKUGO_VOCAB_DOMAINS.map((domain) => ({
    screen: `国語の語彙（kokugoVocab・${domain.label}）`,
    label: '段のカードが分野の全項目を分ける',
    parent: () => kokugoVocabItems(domain.id),
    children: () => KOKUGO_VOCAB_LEVELS.map((level) => kokugoVocabItems(domain.id, level.id)),
  })),
  ...GRAMMAR_QUESTION_TYPES.flatMap((type) => LEVELS.map((level) => ({
    screen: `英文法（grammar・英検${level.label}・${type}）`,
    label: '単元カードのテストの問題が級カードのテストの問題を分ける',
    parent: () => grammarPracticeByLevel(level.id, type),
    children: () => grammarReferenceByLevel(level.id).map((unit) => grammarPracticeByTopic(level.id, unit.topic, type)),
  }))),
  { screen: '数学の歴史（mathHistory）', label: '部のカードが全話を分ける', parent: () => MATH_HISTORY_CHAPTERS, children: () => MATH_HISTORY_PARTS.map((part) => chaptersForPart(part.id)) },
  ...Object.keys(SUBJECTS).flatMap((subject) => subjectBooks(subject).flatMap((book) => [
    {
      screen: `${subject}（subjectHome・${book}）`,
      label: '単元カードの語句が冊の全語句を分ける',
      parent: () => subjectTerms(subject, book),
      children: () => subjectUnits(subject, book).map((unit) => unit.terms),
    },
    {
      screen: `${subject}（subjectHome・${book}）`,
      label: '単元カードの問題が冊の全問題を分ける',
      parent: () => subjectQuestions(subject, book),
      children: () => subjectUnits(subject, book).map((unit) => unit.questions),
    },
  ])),
])
