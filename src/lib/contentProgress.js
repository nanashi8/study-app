import { appendReviewMark, normalizeReviewMarks } from './reviewHistory.js'

const isRecord = (value) => (
  !!value && typeof value === 'object' && !Array.isArray(value)
)

const nonNegativeInteger = (value) => (
  Number.isFinite(Number(value)) ? Math.max(0, Math.floor(Number(value))) : 0
)

const itemIdOf = (item) => (
  typeof item === 'string' ? item : item?.id
)

const uniqueItemIds = (items = []) => [
  ...new Set((Array.isArray(items) ? items : []).map(itemIdOf).filter(Boolean)),
]

export const LEARNING_STATUS_KEYS = Object.freeze([
  'learned',
  'reviewing',
  'unlearned',
])

export const QUIZ_STATUS_KEYS = Object.freeze([
  'correct',
  'incorrect',
  'unanswered',
])

// 学習の痕跡（復習日・答えた時刻・箱・正誤・暗記やテストの回数・最後の答え）がある記録か。
// 痕跡のない入れ物（{}・{ box: 0 }・{ memory: {} } など）は、どの画面でも学習前として数える。
// 2026-12-16、英単語の入口カードだけが痕跡を見て学習前にし、一覧と他教材は「まだ（復習中）」に数えて、
// 同じ語の数が画面ごとに食い違っていた。判定をここ1つにそろえる。
const countOf = (value) => (Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0)
export const hasReviewEvidence = (entry) => (
  Number.isFinite(entry?.due)
  || Number.isFinite(entry?.lastAt)
  || Number.isFinite(entry?.last)
  || countOf(entry?.box) > 0
  || countOf(entry?.correct) + countOf(entry?.wrong) > 0
  || countOf(entry?.memory?.passes) > 0
  || countOf(entry?.test?.attempts) > 0
  || ['remembered', 'forgot'].includes(entry?.memory?.lastJudgment)
  || ['correct', 'wrong', 'unknown'].includes(entry?.test?.lastResult)
)

export function learningStatusForSrsEntry(entry) {
  if (!isRecord(entry) || !hasReviewEvidence(entry)) return 'unlearned'

  const judgment = entry.memory?.lastJudgment
  if (judgment === 'remembered') return 'learned'
  if (judgment === 'forgot') return 'reviewing'

  // 現行形式で memory があるのに自己判定が無い項目は、テストだけを解いた項目。
  // テスト結果を暗記済みへ混ぜず、学習側では未学習のままにする。
  if (isRecord(entry.memory)) return 'unlearned'

  // 旧版SRSは暗記とテストの内訳を持たない。既存履歴を消えたように見せないため、
  // 長期箱だけを学習済、それ以外の既習項目を復習中として互換表示する。
  return nonNegativeInteger(entry.box) >= 4 ? 'learned' : 'reviewing'
}

export function quizStatusForSrsEntry(entry) {
  const result = entry?.test?.lastResult
  if (result === 'correct') return 'correct'
  if (result === 'wrong' || result === 'unknown') return 'incorrect'
  // 旧版の top-level correct/wrong は暗記判定とテストが混在するため推測しない。
  return 'unanswered'
}

function emptySummary(total) {
  return {
    total,
    learning: { learned: 0, reviewing: 0, unlearned: 0 },
    quiz: { correct: 0, incorrect: 0, unanswered: 0 },
    activeIds: [],
  }
}

export function summarizeSrsItems(items = [], srs = {}) {
  const ids = uniqueItemIds(items)
  const summary = emptySummary(ids.length)
  const activeIds = []

  for (const id of ids) {
    const entry = isRecord(srs) ? srs[id] : null
    const learning = learningStatusForSrsEntry(entry)
    const quiz = quizStatusForSrsEntry(entry)
    summary.learning[learning] += 1
    summary.quiz[quiz] += 1
    if (learning !== 'unlearned' || quiz !== 'unanswered') activeIds.push(id)
  }

  return { ...summary, activeIds }
}

// 出題単位でテスト結果を数える。1項目に複数問ある教材（古典文法・古典常識）で
// 「全74」ではなく「全136問」と表示できるよう、母数を問題そのものに合わせる。
export function summarizeQuizItems({ items = [], quizResults = {}, quizDomain } = {}) {
  const ids = uniqueItemIds(items)
  const normalized = normalizeContentQuizResults(quizResults)
  const counts = { correct: 0, incorrect: 0, unanswered: 0 }
  const answeredIds = []

  for (const id of ids) {
    const result = normalized[contentQuizKey(quizDomain, id)]?.lastResult
    const status = result === 'correct'
      ? 'correct'
      : result === 'wrong'
        ? 'incorrect'
        : 'unanswered'
    counts[status] += 1
    if (status !== 'unanswered') answeredIds.push(id)
  }

  return { total: ids.length, counts, answeredIds }
}

// 暗記は項目単位、テストは出題単位で数える教材のまとめ。
export function summarizeSrsItemsWithQuestions({
  items = [],
  srs = {},
  questions = [],
  quizResults = {},
  quizDomain,
} = {}) {
  const base = summarizeSrsItems(items, srs)
  const quiz = summarizeQuizItems({ items: questions, quizResults, quizDomain })
  return { ...base, quiz: quiz.counts, quizTotal: quiz.total }
}

export function contentQuizKey(domain, itemId) {
  const safeDomain = String(domain ?? '').trim()
  const safeItemId = String(itemId ?? '').trim()
  return safeDomain && safeItemId ? `${safeDomain}:${safeItemId}` : ''
}

export function normalizeContentQuizResults(value) {
  if (!isRecord(value)) return {}
  return Object.fromEntries(Object.entries(value).flatMap(([key, result]) => {
    if (!key || !isRecord(result)) return []
    const total = nonNegativeInteger(result.total)
    if (total <= 0) return []
    const correct = Math.min(total, nonNegativeInteger(result.correct))
    const lastResult = result.lastResult === 'correct' && correct === total
      ? 'correct'
      : 'wrong'
    // 直近の○×（古い順。1＝正解）。何度もまちがえている問題を先に出すために持つ。以前の保存にはない。
    const marks = normalizeReviewMarks(result.marks)
    return [[key, {
      correct,
      total,
      lastResult,
      lastAt: Number.isFinite(result.lastAt) ? result.lastAt : null,
      ...(marks.length ? { marks } : {}),
    }]]
  }))
}

/** 問題ごとの直近の○×（古い順）。○×を持たない以前の保存は、最後の結果だけを1件として読む。 */
export function contentQuizMarks(result) {
  if (!isRecord(result)) return []
  const marks = normalizeReviewMarks(result.marks)
  if (marks.length) return marks
  if (result.lastResult === 'correct') return [1]
  if (result.lastResult === 'wrong') return [0]
  return []
}

export function recordContentQuizResult(
  current,
  { domain, itemId, correct, total, timestamp = Date.now() } = {},
) {
  const key = contentQuizKey(domain, itemId)
  const normalizedTotal = nonNegativeInteger(total)
  if (!key || normalizedTotal <= 0) return normalizeContentQuizResults(current)
  const normalizedCorrect = Math.min(normalizedTotal, nonNegativeInteger(correct))
  const normalized = normalizeContentQuizResults(current)
  return {
    ...normalized,
    [key]: {
      correct: normalizedCorrect,
      total: normalizedTotal,
      lastResult: normalizedCorrect === normalizedTotal ? 'correct' : 'wrong',
      lastAt: Number.isFinite(timestamp) ? timestamp : Date.now(),
      marks: appendReviewMark(contentQuizMarks(normalized[key]), normalizedCorrect === normalizedTotal),
    },
  }
}

export function summarizeCompletionItems({
  items = [],
  completedIds = [],
  reviewingIds = [],
  quizResults = {},
  quizDomain,
} = {}) {
  const ids = uniqueItemIds(items)
  const completed = new Set(Array.isArray(completedIds) ? completedIds : [])
  const reviewing = new Set(Array.isArray(reviewingIds) ? reviewingIds : [])
  const normalizedQuiz = normalizeContentQuizResults(quizResults)
  const summary = emptySummary(ids.length)
  const activeIds = []

  for (const id of ids) {
    const learning = completed.has(id)
      ? 'learned'
      : reviewing.has(id)
        ? 'reviewing'
        : 'unlearned'
    const result = normalizedQuiz[contentQuizKey(quizDomain, id)]?.lastResult
    const quiz = result === 'correct'
      ? 'correct'
      : result === 'wrong'
        ? 'incorrect'
        : 'unanswered'
    summary.learning[learning] += 1
    summary.quiz[quiz] += 1
    if (learning !== 'unlearned' || quiz !== 'unanswered') activeIds.push(id)
  }

  return { ...summary, activeIds }
}

export function statusTotal(counts, keys) {
  return keys.reduce((sum, key) => sum + nonNegativeInteger(counts?.[key]), 0)
}
