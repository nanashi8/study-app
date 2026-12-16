import { vocabularyLearningStatus, vocabularyReviewMetrics } from './vocabScheduler.js'
import { hasReviewEvidence } from './contentProgress.js'

export const ETYMOLOGY_MASTER_BOX = 4
export const ETYMOLOGY_SESSION_SIZE = 10

export const ETYMOLOGY_STATUS_META = {
  all: { label: 'すべて', short: '全件' },
  unstarted: { label: '未着手', short: '未着手' },
  learning: { label: '学習中', short: '学習中' },
  mastered: { label: '習得', short: '習得' },
  due: { label: '復習待ち', short: '復習' },
}

const localDay = () =>
  Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000)

const boxOf = (entry) =>
  Math.max(0, Math.floor(Number(entry?.box) || 0))

const finiteMaximum = (values) => {
  const finite = values.filter(Number.isFinite)
  return finite.length ? Math.max(...finite) : null
}

/**
 * 語源カードに紐づく英単語のほうの進み具合。カード自身の暗記・テストは
 * etymologySrs（etymologyProgress / filterEtymologyPacks）で別に数える。
 */
function etymologyWordCardReviewState(
  pack,
  wordSrs = {},
  options = {},
) {
  const ids = [...new Set(pack?.studyIds ?? pack?.coverageIds ?? [])]
  const entries = ids.map((id) => wordSrs?.[id])
  const metrics = entries.map((entry) => vocabularyReviewMetrics(entry, options))
  const learningRecorded = metrics.some((item) => item.learningStatus !== 'unlearned')
  const testRecorded = entries.some((entry) => Number(entry?.test?.attempts) > 0)
  const needsReview = metrics.some((item) => item.needsReview)
  const failed = entries.some((entry) => (
    entry?.memory?.lastJudgment === 'forgot'
    || entry?.test?.lastResult === 'wrong'
    || entry?.test?.lastResult === 'unknown'
  ))
  const allLearned = ids.length > 0
    && metrics.every((item) => item.learningStatus !== 'unlearned' && !item.needsReview)
  const status = !learningRecorded && !testRecorded
    ? 'unstarted'
    : allLearned
      ? 'mastered'
      : 'learning'
  const lowestScore = metrics.length
    ? Math.min(...metrics.map((item) => item.score))
    : 0

  return {
    status,
    started: learningRecorded || testRecorded,
    due: needsReview,
    memoryAt: finiteMaximum(entries.map((entry) => entry?.memory?.lastAt)),
    testAt: finiteMaximum(entries.map((entry) => entry?.test?.lastAt)),
    learningRecorded,
    testRecorded,
    needsReview,
    priority: failed
      ? 'retry'
      : needsReview
        ? 'due'
        : learningRecorded || testRecorded
          ? 'waiting'
          : 'unlearned',
    weight: learningRecorded || testRecorded
      ? 20 + (needsReview ? 200 : 0) + (failed ? 100 : 0) + (100 - lowestScore)
      : 0,
  }
}

export function etymologyWordProgress(packs = [], wordSrs = {}, options = {}) {
  const result = {
    total: packs.length,
    started: 0,
    unstarted: 0,
    learning: 0,
    mastered: 0,
    due: 0,
    activeIds: [],
  }

  for (const pack of packs) {
    const state = etymologyWordCardReviewState(pack, wordSrs, options)
    result[state.status] += 1
    if (state.started) {
      result.started += 1
      result.activeIds.push(pack.id)
    }
    if (state.due) result.due += 1
  }

  return result
}

/**
 * 語根の画面で次に学ぶ単語。何度もまちがえている語 → 復習する語 → まだ学んでいない語 → 覚えた語の順に size 語まで。
 */
export function nextWordsForRoot(words = [], wordSrs = {}, size = Infinity) {
  const struggling = words.filter((word) => vocabularyReviewMetrics(wordSrs[word.id]).struggling)
  const strugglingIds = new Set(struggling.map((word) => word.id))
  const others = words.filter((word) => !strugglingIds.has(word.id))
  const withStatus = (status) => others.filter((word) => vocabularyLearningStatus(wordSrs[word.id]) === status)
  return [
    ...struggling,
    ...withStatus('reviewing'),
    ...withStatus('unlearned'),
    ...withStatus('learned'),
  ].slice(0, size)
}

/**
 * 語源の一覧（語根）で「おすすめ順」に並べるときの順位（小さいほど先）。
 * 何度もまちがえているカード → 復習待ち → 未着手 → 学習中 → 習得。
 */
export function etymologyCardPriorityRank(entry, day = localDay()) {
  if (vocabularyReviewMetrics(entry).struggling) return -1
  if (isEtymologyDue(entry, day)) return 0
  const status = etymologyKnowledgeStatus(entry)
  if (status === 'unstarted') return 1
  if (status === 'learning') return 2
  return 3
}

export function etymologyKnowledgeStatus(entry) {
  // 学習の痕跡がない入れ物は、ほかの画面の数え方（hasReviewEvidence）と同じく、まだ手を付けていない。
  if (!entry || !hasReviewEvidence(entry)) return 'unstarted'
  return boxOf(entry) >= ETYMOLOGY_MASTER_BOX ? 'mastered' : 'learning'
}

export function isEtymologyDue(entry, day = localDay()) {
  return Boolean(entry && Number.isFinite(entry.due) && entry.due <= day)
}

export function etymologyProgress(packs = [], etymologySrs = {}, day = localDay()) {
  const result = {
    total: packs.length,
    started: 0,
    unstarted: 0,
    learning: 0,
    mastered: 0,
    due: 0,
    points: 0,
    ratio: 0,
  }

  for (const pack of packs) {
    const entry = etymologySrs[pack.id]
    const status = etymologyKnowledgeStatus(entry)
    result[status] += 1
    if (status !== 'unstarted') result.started += 1
    if (isEtymologyDue(entry, day)) result.due += 1
    result.points += Math.min(boxOf(entry), ETYMOLOGY_MASTER_BOX)
  }

  result.ratio = result.total
    ? result.points / (result.total * ETYMOLOGY_MASTER_BOX)
    : 0
  return result
}

export function filterEtymologyPacks(
  packs = [],
  etymologySrs = {},
  { mode = 'all', family = 'all', status = 'all', day = localDay(), packIds } = {},
) {
  const ids = Array.isArray(packIds) && packIds.length
    ? new Set(packIds)
    : null

  return packs.filter((pack) => {
    if (ids && !ids.has(pack.id)) return false
    if (mode !== 'all' && pack.mode !== mode) return false
    if (family !== 'all' && pack.originFamily !== family) return false
    if (status === 'all' || status === 'priority') return true
    const entry = etymologySrs[pack.id]
    if (status === 'due') return isEtymologyDue(entry, day)
    return etymologyKnowledgeStatus(entry) === status
  })
}

const comparePriority = (a, b, etymologySrs, day) => {
  const aEntry = etymologySrs[a.pack.id]
  const bEntry = etymologySrs[b.pack.id]
  const rank = (entry) => {
    if (isEtymologyDue(entry, day)) return 0
    if (!entry) return 1
    if (boxOf(entry) < ETYMOLOGY_MASTER_BOX) return 2
    return 3
  }
  const rankDiff = rank(aEntry) - rank(bEntry)
  if (rankDiff) return rankDiff

  if (isEtymologyDue(aEntry, day) && isEtymologyDue(bEntry, day)) {
    const dueDiff = (aEntry.due ?? day) - (bEntry.due ?? day)
    if (dueDiff) return dueDiff
  }
  const boxDiff = boxOf(aEntry) - boxOf(bEntry)
  return boxDiff || a.index - b.index
}

export function buildEtymologyDeck(
  packs = [],
  etymologySrs = {},
  {
    mode = 'all',
    status = 'priority',
    day = localDay(),
    packIds,
    preserveOrder = false,
    size = ETYMOLOGY_SESSION_SIZE,
  } = {},
) {
  const filtered = filterEtymologyPacks(packs, etymologySrs, {
    mode,
    status,
    day,
    packIds,
  })
  const ordered = preserveOrder && Array.isArray(packIds)
    ? packIds.map((id) => filtered.find((pack) => pack.id === id)).filter(Boolean)
    : filtered
        .map((pack, index) => ({ pack, index }))
        .sort((a, b) => comparePriority(a, b, etymologySrs, day))
        .map(({ pack }) => pack)
  const limit = Math.max(1, Math.floor(Number(size) || ETYMOLOGY_SESSION_SIZE))
  return ordered.slice(0, limit)
}
