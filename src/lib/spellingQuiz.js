// 英単語・熟語のテストは「意味」と「スペル」の2つ。入口からスペルのテストへ入るときの共通の決まり。
import { summarizeVocabularySrsItems } from './vocabScheduler.js'

export const SPELLING_QUIZ_TYPE = 'spelling'

// 意味のテストの行き先の params に、スペルのテストの印を足す。
export function spellingQuizParams(params = {}) {
  return { ...params, quizType: SPELLING_QUIZ_TYPE }
}

export function isSpellingQuiz(params = {}) {
  return params?.quizType === SPELLING_QUIZ_TYPE
}

// 入口カードの進み具合に、スペルのテストの帯（正解・不正解・未回答）を足す。
// 記録は意味のテストと別の spellingSrs から数える。
export function withSpellingStatus(status, items, spellingSrs = {}, summarize = summarizeVocabularySrsItems) {
  if (!status) return status
  return { ...status, spelling: summarize(items, spellingSrs).quiz }
}
