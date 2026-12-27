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
import { CONVERSATION_EXPRESSIONS, CONVERSATION_TURNS, conversationTurnsForExpression } from '../data/conversation/index.js'
import { expressionProgress } from './conversationStory.js'
import { CONVERSATION_QUIZ_DOMAIN, normalizeConversationStory } from './conversationStoryState.js'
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
import { KANBUN_READINGS } from '../data/kanbun-readings.js'
import { PUBLIC_DOMAIN_LITERATURE } from '../data/public-domain-literature.js'
import { MATH_PROBLEMS } from '../data/math.js'
import { MATH_HISTORY_CHAPTERS } from '../data/math-history.js'
import { notYetMathStories, understoodMathStories } from './mathStoryLog.js'
import { MATH_EXAM_PROBLEMS, MATH_EXAM_QUIZ_DOMAIN } from '../data/math-exam.js'
import { latestMathExamAttempt } from './mathExamLog.js'
import { MATH_CALC_PROBLEMS } from '../data/math-calc.js'
import { MATH_CALC_QUIZ_DOMAIN } from './mathCalc.js'
import { completionContent, srsContent } from './learningContentBuilders.js'
import { KOKUGO_VOCAB_DOMAINS, KOKUGO_VOCAB_QUESTIONS, KOKUGO_VOCAB_QUIZ_DOMAIN, kokugoVocabItems } from '../data/kokugo-vocab/index.js'

// 会話表現の表現ごとの進み（2つの滞在を合わせる）。
const conversationProgress = (state) => expressionProgress(Object.values(normalizeConversationStory(state.conversationStory).stays))

const MATH_ITEMS = Object.freeze(Object.values(MATH_PROBLEMS).flat())

// 社会・理科を除く教材の登録表。社会・理科のデータは重い（圧縮しても約3.6MB）ので learningContentSubjects.js に分け、
// 英単語などの一覧を開くときに読まない（2026-12-22、requests/2026-12-22-catalog-response-regression.json）。
// 並びと全教材の表は learningContentProgress.js。
// learner-facing の全教材母集団。辞書・診断・保存リスト・設定は教材ではないため除く。
export const CORE_LEARNING_CONTENTS = Object.freeze([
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
  // 会話表現：学習は滞在の中で使った表現、テストは会話の中の三択（1問ごとに直近の結果）で数える。
  completionContent(
    'conversation',
    'english',
    '会話表現',
    '表現',
    'conversation',
    CONVERSATION_EXPRESSIONS,
    (state) => conversationProgress(state).completedIds,
    CONVERSATION_QUIZ_DOMAIN,
    {
      quizItems: CONVERSATION_TURNS,
      quizUnit: '問',
      reviewingIds: (state) => conversationProgress(state).reviewingIds,
      quizIdsFor: (item) => conversationTurnsForExpression(item.id).map((turn) => turn.id),
    },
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
  srsContent('kanbun-reading', 'kanbun', '漢文の読解', '問', 'kanbunReading', KANBUN_READINGS, 'kanbunReadingSrs'),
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
])

const contents = new Map(CORE_LEARNING_CONTENTS.map((content) => [content.id, content]))

/** 後から読んだ教材（社会・理科）を足す。 */
export const addLearningContents = (list) => list.forEach((content) => contents.set(content.id, content))

/** 教材を1つ引く。社会・理科は learningContentSubjects.js を読んだあとだけ見つかる。 */
export const findLearningContent = (contentId) => contents.get(contentId) ?? null
