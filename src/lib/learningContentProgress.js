import { ALL_WORDS, ETYMOLOGY_PACKS } from '../data/vocab.js'
import { PHRASES } from '../data/phrases.js'
import { GRAMMAR_PRACTICE } from '../data/grammar.js'
import { LISTENING_ITEMS } from '../data/listening.js'
import { DICTATION_ITEMS } from '../data/dictation.js'
import { ALL_PASSAGES } from '../data/passages.js'
import {
  BASIC_READING_PASSAGES,
  BASIC_READING_QUESTIONS,
  BASIC_READING_QUIZ_DOMAIN,
} from '../data/basic-reading/index.js'
import { GENDAI_PASSAGES, GENDAI_QUESTIONS, GENDAI_QUIZ_DOMAIN } from '../data/gendai/index.js'
import { WRITING_EXERCISES } from '../data/writing.js'
import { KOTEN_WORDS } from '../data/koten.js'
import { KOTEN_GRAMMAR } from '../data/koten-grammar.js'
import { KOTEN_GRAMMAR_QUESTIONS } from '../data/koten-grammar-questions.js'
import { KOTEN_CULTURE, KOTEN_CULTURE_QUESTIONS } from '../data/koten-culture.js'
import { KOTEN_INTERPRETATIONS } from '../data/koten-interpretations.js'
import { KANBUN_VOCAB } from '../data/kanbun-vocab.js'
import { KANBUN_GRAMMAR } from '../data/kanbun-grammar.js'
import { KANBUN_CULTURE } from '../data/kanbun-culture.js'
import { KANBUN_KUNDOKU_EXERCISES } from '../data/kanbun-kundoku.js'
import { PUBLIC_DOMAIN_LITERATURE } from '../data/public-domain-literature.js'
import { MATH_PROBLEMS } from '../data/math.js'
import { MATH_HISTORY_CHAPTERS } from '../data/math-history.js'
import { notYetMathStories, understoodMathStories } from './mathStoryLog.js'
import { MATH_EXAM_PROBLEMS, MATH_EXAM_QUIZ_DOMAIN } from '../data/math-exam.js'
import { latestMathExamAttempt } from './mathExamLog.js'
import { MATH_CALC_PROBLEMS } from '../data/math-calc.js'
import { MATH_CALC_QUIZ_DOMAIN } from './mathCalc.js'
import { SUBJECTS, subjectQuestions, subjectTerms } from '../data/subjects/index.js'
import { latestSubjectPractice } from './subjectPractice.js'
import {
  summarizeCompletionItems,
  summarizeQuizItems,
  summarizeSrsItems,
} from './contentProgress.js'
import { summarizeVocabularySrsItems } from './vocabScheduler.js'

import { KOKUGO_VOCAB_DOMAINS, KOKUGO_VOCAB_QUESTIONS, KOKUGO_VOCAB_QUIZ_DOMAIN, kokugoVocabItems } from '../data/kokugo-vocab/index.js'
const MATH_ITEMS = Object.freeze(Object.values(MATH_PROBLEMS).flat())

const localDayIndexAt = (timestamp = Date.now()) => {
  const date = new Date(timestamp)
  return Math.floor((timestamp - date.getTimezoneOffset() * 60000) / 86400000)
}

// quiz は「テストの母数」。1項目に複数問ある教材では questions と domain を渡し、
// 暗記は項目単位・テストは出題単位という別々の数え方で表示する。
const srsContent = (id, group, label, unit, screen, items, store, quiz = {}) => Object.freeze({
  id,
  group,
  label,
  unit,
  quizUnit: quiz.unit ?? '問',
  screen,
  kind: 'srs',
  items,
  store,
  quizItems: quiz.questions ?? null,
  quizDomain: quiz.domain ?? null,
  hasQuiz: quiz.enabled !== false,
})

// 1項目に複数の問題がある教材は、quizItems に問題の一覧と単位を渡す。テストのない教材は hasQuiz: false。
// reviewingIds は「まだまだ」のように、学んだが理解しきれていない項目（復習中として数える）。
const completionContent = (
  id,
  group,
  label,
  unit,
  screen,
  items,
  completedIds,
  quizDomain = id,
  { quizItems = null, quizUnit = unit, reviewingIds = null, hasQuiz = true } = {},
) => Object.freeze({
  id,
  group,
  label,
  unit,
  quizUnit,
  screen,
  kind: 'completion',
  items,
  completedIds,
  reviewingIds,
  quizItems,
  quizDomain,
  hasQuiz,
})

export const LEARNING_CONTENT_GROUPS = Object.freeze([
  { id: 'english', label: '英語' },
  { id: 'classics', label: '古典' },
  { id: 'kanbun', label: '漢文' },
  { id: 'gendai', label: '現代文' },
  { id: 'kokugo', label: '国語の語彙' },
  { id: 'other', label: '名作・数学' },
  { id: 'social', label: '社会' },
  { id: 'science', label: '理科' },
])

// 社会・理科は教科ごとに2教材。重要語句は暗記とテスト（1語句1問）、演習は問題ごとの結果で数える。
// 演習は、いちばん新しい結果が正解の問題を学習を終えた問題、それ以外に解いた問題を解き直し中として数える。
function subjectContents(subject) {
  const meta = SUBJECTS[subject]
  const questions = subjectQuestions(subject)
  const latestOf = (state, question) => latestSubjectPractice(state[meta.practiceLogField], question.id)
  return [
    srsContent(meta.termDomain, subject, `${meta.label}の重要語句`, '語句', meta.screens.home, subjectTerms(subject), meta.termSrsField),
    completionContent(
      meta.practiceDomain,
      subject,
      `${meta.label}の演習`,
      '問',
      meta.screens.home,
      questions,
      (state) => questions.filter((question) => latestOf(state, question)?.result === 'correct').map((question) => question.id),
      meta.practiceDomain,
      {
        reviewingIds: (state) => questions
          .filter((question) => {
            const latest = latestOf(state, question)
            return latest && latest.result !== 'correct'
          })
          .map((question) => question.id),
      },
    ),
  ]
}

// learner-facing の全教材母集団。辞書・診断・保存リスト・設定は教材ではないため除く。
export const LEARNING_CONTENTS = Object.freeze([
  srsContent('vocab', 'english', '英単語', '語', 'vocabLevels', ALL_WORDS, 'srs'),
  srsContent('usage', 'english', '熟語・構文', '項目', 'phrases', PHRASES, 'srs'),
  srsContent('grammar', 'english', '英文法', '問', 'grammar', GRAMMAR_PRACTICE, 'srs'),
  srsContent('listening', 'english', 'リスニング', '問', 'listening', LISTENING_ITEMS, 'srs'),
  srsContent('dictation', 'english', 'ディクテーション', '問', 'dictation', DICTATION_ITEMS, 'srs'),
  // 語源は手動確認済みカードを1件とし、単語・熟語と同じように
  // 語根そのものを暗記・テストする。記録は語源専用SRSへ入る。
  srsContent('etymology', 'english', '語源', 'カード', 'roots', ETYMOLOGY_PACKS, 'etymologySrs'),
  completionContent(
    'reading',
    'english',
    '英語長文',
    '本',
    'readingList',
    ALL_PASSAGES,
    (state) => state.readingsDone,
  ),
  // 基礎長文：学習は長文ごとの答え合わせ、テストはルールの問題ごと（1本に3問）で数える。
  completionContent(
    'basic-reading',
    'english',
    '基礎長文',
    '本',
    'basicReading',
    BASIC_READING_PASSAGES,
    (state) => state.readingsDone,
    BASIC_READING_QUIZ_DOMAIN,
    { quizItems: BASIC_READING_QUESTIONS, quizUnit: '問' },
  ),
  completionContent(
    'writing',
    'english',
    '英作文',
    '題',
    'writing',
    WRITING_EXERCISES,
    (state) => Object.entries(state.writingProgress ?? {}).flatMap(([id, entry]) => (
      (entry?.completed ?? 0) > 0 ? [id] : []
    )),
  ),
  srsContent('koten-vocab', 'classics', '古典単語', '語', 'kotenList', KOTEN_WORDS, 'kotenSrs'),
  srsContent(
    'koten-grammar', 'classics', '古典文法', '項目', 'kotenGrammar', KOTEN_GRAMMAR, 'kotenGrammarSrs',
    { questions: KOTEN_GRAMMAR_QUESTIONS, domain: 'koten-grammar' },
  ),
  srsContent(
    'koten-culture', 'classics', '古典常識', 'テーマ', 'kotenCulture', KOTEN_CULTURE, 'kotenCultureSrs',
    { questions: KOTEN_CULTURE_QUESTIONS, domain: 'koten-culture' },
  ),
  srsContent('koten-reading', 'classics', '古典短文', '問', 'kotenInterpretationList', KOTEN_INTERPRETATIONS, 'kotenInterpretationSrs'),
  srsContent('kanbun-vocab', 'kanbun', '漢語', '語', 'kanbunCatalog', KANBUN_VOCAB, 'kanbunVocabSrs'),
  srsContent('kanbun-grammar', 'kanbun', '漢文法', '項目', 'kanbunCatalog', KANBUN_GRAMMAR, 'kanbunGrammarSrs'),
  srsContent('kanbun-culture', 'kanbun', '漢文常識', '項目', 'kanbunCatalog', KANBUN_CULTURE, 'kanbunCultureSrs'),
  srsContent('kanbun-kundoku', 'kanbun', '返り点・訓読', '問', 'kanbunKundoku', KANBUN_KUNDOKU_EXERCISES, 'kanbunKundokuSrs'),
  // 国語の語彙：5分野を別々の教材として数える。記録は1つ（kokugoVocabSrs）で、テストは1語1問。
  ...KOKUGO_VOCAB_DOMAINS.map((meta) => Object.freeze({
    ...srsContent(
      meta.contentId, 'kokugo', meta.label, meta.unit, 'kokugoVocab', kokugoVocabItems(meta.id), 'kokugoVocabSrs',
      { questions: KOKUGO_VOCAB_QUESTIONS.filter((question) => question.domain === meta.id), domain: KOKUGO_VOCAB_QUIZ_DOMAIN },
    ),
    screenParams: Object.freeze({ domain: meta.id }),
  })),
  // 現代文：学習は本文ごとの答え合わせ、テストはルールの問題ごと（1本に3問）で数える。
  completionContent(
    'gendai',
    'gendai',
    '現代文の読解',
    '本',
    'gendaiHome',
    GENDAI_PASSAGES,
    (state) => state.readingsDone,
    GENDAI_QUIZ_DOMAIN,
    { quizItems: GENDAI_QUESTIONS, quizUnit: '問' },
  ),
  completionContent(
    'literature',
    'other',
    '名作に親しむ',
    '作品',
    'literatureLibrary',
    PUBLIC_DOMAIN_LITERATURE,
    (state) => state.readingsDone,
  ),
  completionContent(
    'math',
    'other',
    '数学',
    '問',
    'mathMap',
    MATH_ITEMS,
    (state) => state.mathDone,
  ),
  // 数学の歴史：学習は話ごとの「理解した」で数える。テストはない。
  completionContent(
    'math-history',
    'other',
    '数学の歴史',
    '話',
    'mathHistory',
    MATH_HISTORY_CHAPTERS,
    (state) => understoodMathStories(state.mathStoryLog),
    null,
    {
      hasQuiz: false,
      reviewingIds: (state) => notYetMathStories(state.mathStoryLog),
    },
  ),
  // 数学の入試演習：いちばん新しい結果が「自力で正解」の問題を学習を終えた問題、それ以外に解いた問題を解き直し中として数える。
  completionContent(
    'math-exam',
    'other',
    '数学の入試演習',
    '問',
    'mathExam',
    MATH_EXAM_PROBLEMS,
    (state) => MATH_EXAM_PROBLEMS
      .filter((problem) => latestMathExamAttempt(state.mathExamLog, problem.id)?.result === 'solved')
      .map((problem) => problem.id),
    MATH_EXAM_QUIZ_DOMAIN,
    {
      reviewingIds: (state) => MATH_EXAM_PROBLEMS
        .filter((problem) => {
          const latest = latestMathExamAttempt(state.mathExamLog, problem.id)
          return latest && latest.result !== 'solved'
        })
        .map((problem) => problem.id),
    },
  ),
  // 数学の入試の計算：入試演習と同じ記録（mathExamLog）。いちばん新しい結果が「自力で正解」の問題を学習を終えた問題として数える。
  completionContent(
    'math-calc',
    'other',
    '数学の入試の計算',
    '問',
    'mathCalc',
    MATH_CALC_PROBLEMS,
    (state) => MATH_CALC_PROBLEMS
      .filter((problem) => latestMathExamAttempt(state.mathExamLog, problem.id)?.result === 'solved')
      .map((problem) => problem.id),
    MATH_CALC_QUIZ_DOMAIN,
    {
      reviewingIds: (state) => MATH_CALC_PROBLEMS
        .filter((problem) => {
          const latest = latestMathExamAttempt(state.mathExamLog, problem.id)
          return latest && latest.result !== 'solved'
        })
        .map((problem) => problem.id),
    },
  ),
  ...['social', 'science'].flatMap((subject) => subjectContents(subject)),
])

export function buildLearningContentProgress(state = {}) {
  const today = localDayIndexAt()
  return LEARNING_CONTENTS.map((content) => {
    const base = content.kind === 'srs'
      ? content.id === 'vocab'
        ? summarizeVocabularySrsItems(content.items, state[content.store])
        : summarizeSrsItems(content.items, state[content.store])
      : summarizeCompletionItems({
          items: content.items,
          completedIds: content.completedIds(state) ?? [],
          reviewingIds: content.reviewingIds?.(state) ?? [],
          quizResults: state.contentQuizResults,
          quizDomain: content.quizDomain,
        })
    // 出題が項目数と違う教材は、テストだけ出題単位で数え直す。
    const questionQuiz = content.quizItems
      ? summarizeQuizItems({
          items: content.quizItems,
          quizResults: state.contentQuizResults,
          quizDomain: content.quizDomain,
        })
      : null
    const progress = !content.hasQuiz
      ? {
          ...base,
          quiz: { correct: 0, incorrect: 0, unanswered: 0 },
          quizTotal: 0,
        }
      : questionQuiz
        ? { ...base, quiz: questionQuiz.counts, quizTotal: questionQuiz.total }
        : { ...base, quizTotal: base.total }
    const due = content.kind === 'srs'
      ? content.id === 'vocab'
        ? base.due
        : content.items.reduce((count, item) => (
            state[content.store]?.[item.id]?.due <= today
              ? count + 1
              : count
          ), 0)
      : 0
    return { ...content, progress, due }
  })
}

export function learningContentProgressById(state = {}) {
  return Object.fromEntries(
    buildLearningContentProgress(state).map((content) => [content.id, content]),
  )
}
