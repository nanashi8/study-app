import {
  summarizeCompletionItems,
  summarizeQuizItems,
  summarizeSrsItems,
} from './contentProgress.js'
import { summarizeVocabularySrsItems } from './vocabScheduler.js'
import { CORE_LEARNING_CONTENTS } from './learningContentCore.js'
import { SUBJECT_LEARNING_CONTENTS } from './learningContentSubjects.js'

const localDayIndexAt = (timestamp = Date.now()) => {
  const date = new Date(timestamp)
  return Math.floor((timestamp - date.getTimezoneOffset() * 60000) / 86400000)
}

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

// learner-facing の全教材母集団。社会・理科は別のファイルに分けてある（learningContentCore.js）。
export const LEARNING_CONTENTS = Object.freeze([...CORE_LEARNING_CONTENTS, ...SUBJECT_LEARNING_CONTENTS])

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
