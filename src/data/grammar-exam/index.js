// 高校入試（5〜3級の43単元）と大学入試（準2級〜1級の84単元）をもとにした文法・語法の問題。
// 高校入試は1単元10問、大学入試は1単元15問（more-*.js の5問は 2026-12-27 に足した）。
// 文は自分で書き、形と問う点だけを入試にならう（出どころは docs/audits/grammar-exam-basis.json）。
import { GRAMMAR_EXAM_5 } from './level-5.js'
import { GRAMMAR_EXAM_4 } from './level-4.js'
import { GRAMMAR_EXAM_3 } from './level-3.js'
import { GRAMMAR_EXAM_PRE2 } from './level-pre2.js'
import { GRAMMAR_EXAM_PRE2_MORE } from './more-pre2.js'
import { GRAMMAR_EXAM_2 } from './level-2.js'
import { GRAMMAR_EXAM_2_MORE } from './more-2.js'
import { GRAMMAR_EXAM_PRE1 } from './level-pre1.js'
import { GRAMMAR_EXAM_PRE1_MORE } from './more-pre1.js'
import { GRAMMAR_EXAM_1 } from './level-1.js'
import { GRAMMAR_EXAM_1_MORE } from './more-1.js'

export const GRAMMAR_EXAM = Object.freeze([
  ...GRAMMAR_EXAM_5,
  ...GRAMMAR_EXAM_4,
  ...GRAMMAR_EXAM_3,
  ...GRAMMAR_EXAM_PRE2,
  ...GRAMMAR_EXAM_2,
  ...GRAMMAR_EXAM_PRE1,
  ...GRAMMAR_EXAM_1,
  ...GRAMMAR_EXAM_PRE2_MORE,
  ...GRAMMAR_EXAM_2_MORE,
  ...GRAMMAR_EXAM_PRE1_MORE,
  ...GRAMMAR_EXAM_1_MORE,
])

/** 文法の入口の「入試」の2つの区分。 */
export const GRAMMAR_EXAM_TRACKS = Object.freeze([
  Object.freeze({ id: 'high', label: '高校入試', emoji: '🏫', color: '#0ea5e9', levels: Object.freeze(['5', '4', '3']), summary: '公立・私立の高校入試に出る形で、中学の文法を解く' }),
  Object.freeze({ id: 'university', label: '大学入試', emoji: '🎓', color: '#7c3aed', levels: Object.freeze(['pre2', '2', 'pre1', '1']), summary: '共通テストと大学の個別試験に出る形で、高校の文法・語法を解く' }),
])
export const getGrammarExamTrack = (id) => GRAMMAR_EXAM_TRACKS.find((track) => track.id === id) ?? null

/** 入試の区分の問題。単元・形式で絞る。 */
export const grammarExamQuestions = (trackId, { level = null, topic = null, questionType = 'mixed' } = {}) =>
  GRAMMAR_EXAM.filter((item) => item.examTrack === trackId
    && (level == null || item.level === level)
    && (topic == null || item.topic === topic)
    && (questionType === 'mixed' || item.questionType === questionType))
