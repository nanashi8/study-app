import { basicReadingThemeLabel } from '../data/basic-reading/index.js'
import { conversationTurnsForExpression } from '../data/conversation/index.js'
import { CONVERSATION_FUNCTIONS } from '../data/conversation/functions.js'
import { vocabFieldFor } from '../data/vocab.js'
import { ETYMOLOGY_MODE_META } from '../data/etymology-compression.js'
import { KOTEN_CATEGORIES } from '../data/koten.js'
import { KOTEN_GRAMMAR_CATEGORIES } from '../data/koten-grammar.js'
import {
  KOTEN_CULTURE_CATEGORIES,
  KOTEN_CULTURE_LEVELS,
} from '../data/koten-culture.js'
import {
  KOTEN_INTERPRETATION_FOCUS,
  KOTEN_INTERPRETATION_LEVELS,
} from '../data/koten-interpretations.js'
import { KANBUN_VOCAB_CATEGORIES } from '../data/kanbun-vocab.js'
import { KANBUN_GRAMMAR_CATEGORIES } from '../data/kanbun-grammar.js'
import { KANBUN_CULTURE_CATEGORIES } from '../data/kanbun-culture.js'
import { KANBUN_READING_FOCUS } from '../data/kanbun-readings.js'
import { KOKUGO_VOCAB_DOMAIN_BY_ID, KOKUGO_VOCAB_DOMAINS, KOKUGO_VOCAB_LEVEL_BY_ID } from '../data/kokugo-vocab/index.js'
import { kokugoRubySegments } from '../data/kokugo-vocab/ruby.js'
import { KANBUN_LEVEL_BY_ID } from '../data/kanbun-meta.js'
import { LITERATURE_KIND_META } from '../data/public-domain-literature.js'
import { MATH_PROBLEMS, MATH_UNITS } from '../data/math.js'
import { mathHistoryPart } from '../data/math-history.js'
import { MATH_EXAM_LEVELS, mathExamPattern } from '../data/math-exam.js'
import {
  contentQuizKey,
  contentQuizMarks,
  learningStatusForSrsEntry,
  normalizeContentQuizResults,
  quizStatusForSrsEntry,
} from './contentProgress.js'
import { REVIEW_TREND, reviewTrend } from './reviewHistory.js'
import { vocabularyReviewMetrics } from './vocabScheduler.js'
import { learningContentPlanEntry, learningContentPlanRef } from './learningContentPlan.js'

export const LEARNING_CONTENT_CATALOG_SORT_OPTIONS = Object.freeze([
  { id: 'weight', label: '復習のおすすめ順' },
  { id: 'memoryAt', label: '最終学習日' },
  { id: 'testAt', label: '最終テスト日' },
  { id: 'field', label: '分野' },
])

export const LEARNING_CONTENT_CATALOG_DEFAULT_DIRECTIONS = Object.freeze({
  weight: 'desc',
  memoryAt: 'desc',
  testAt: 'desc',
  field: 'asc',
})

const DAY_MS = 86_400_000
const JA_COLLATOR = new Intl.Collator('ja', { sensitivity: 'base', numeric: true })
const LEVEL_BY_RANK = Object.freeze(['5級', '4級', '3級', '準2級', '2級', '準1級', '1級'])
const EXAM_LEVEL_LABELS = Object.freeze({
  '5': '5級',
  '4': '4級',
  '3': '3級',
  pre2: '準2級',
  '2': '2級',
  pre1: '準1級',
  '1': '1級',
})

const categoryLabels = (categories) => Object.freeze(
  Object.fromEntries(categories.map((category) => [category.id, category.label])),
)

const KOTEN_CATEGORY_LABELS = categoryLabels(KOTEN_CATEGORIES)
const KOTEN_GRAMMAR_CATEGORY_LABELS = categoryLabels(KOTEN_GRAMMAR_CATEGORIES)
const KOTEN_CULTURE_CATEGORY_LABELS = categoryLabels(KOTEN_CULTURE_CATEGORIES)
const KOTEN_READING_LEVEL_LABELS = categoryLabels(KOTEN_INTERPRETATION_LEVELS)
const KANBUN_VOCAB_CATEGORY_LABELS = categoryLabels(KANBUN_VOCAB_CATEGORIES)
const KANBUN_GRAMMAR_CATEGORY_LABELS = categoryLabels(KANBUN_GRAMMAR_CATEGORIES)
const KANBUN_CULTURE_CATEGORY_LABELS = categoryLabels(KANBUN_CULTURE_CATEGORIES)

const MATH_ITEM_META = new Map()
for (const unit of MATH_UNITS) {
  for (const item of MATH_PROBLEMS[unit.id] ?? []) {
    MATH_ITEM_META.set(item.id, unit)
  }
}

const finiteTimestamp = (value) => Number.isFinite(value) ? value : null

const localDayTimestamp = (value) => (
  Number.isFinite(value) ? Number(value) * DAY_MS : null
)

const labelFor = (labels, id, fallback = 'その他') => labels[id] ?? fallback

const examLevel = (level) => EXAM_LEVEL_LABELS[level]
  ? `英検${EXAM_LEVEL_LABELS[level]}`
  : ''

function presentationFor(contentId, item) {
  if (contentId === 'vocab') {
    return {
      title: item.word,
      subtitle: item.meaning,
      field: vocabFieldFor(item),
      level: examLevel(item.level),
    }
  }
  if (contentId === 'usage') {
    return {
      title: item.phrase,
      subtitle: item.meaning,
      // 長文の準備で足す固有表現は、熟語・構文と分けて「表現」と呼ぶ。
      field: item.category === 'expression' ? '表現' : item.kind === 'idiom' ? '熟語' : '構文',
      level: examLevel(item.level),
    }
  }
  if (contentId === 'grammar') {
    return {
      title: item.q,
      subtitle: item.sentence?.ja || item.explain,
      field: item.topic || '英文法',
      level: examLevel(item.level),
    }
  }
  if (contentId === 'listening') {
    return {
      title: item.questionJa || item.question,
      subtitle: item.question,
      field: item.topic || 'リスニング',
      level: examLevel(item.level),
    }
  }
  if (contentId === 'dictation') {
    return {
      title: item.text,
      subtitle: item.ja,
      field: item.topic || item.kind || 'ディクテーション',
      level: examLevel(item.level),
    }
  }
  if (contentId === 'etymology') {
    return {
      title: item.title,
      subtitle: item.rootOrigin || item.subtitle || item.description,
      field: ETYMOLOGY_MODE_META[item.mode]?.label || '語源',
      level: LEVEL_BY_RANK[item.levelRank] || '',
    }
  }
  if (contentId === 'reading') {
    return {
      title: item.titleJa || item.title,
      subtitle: item.titleJa ? item.title : item.blurb,
      field: '英語長文',
      level: examLevel(item.level),
    }
  }
  if (contentId === 'basic-reading') {
    return {
      title: item.titleJa,
      subtitle: item.title,
      field: basicReadingThemeLabel(item) || '基礎長文',
      level: examLevel(item.level),
    }
  }
  if (contentId === 'gendai') {
    return {
      title: item.title,
      subtitle: item.subkind,
      field: '現代文の読解',
      level: '',
    }
  }
  if (contentId === 'conversation') {
    return {
      title: item.en,
      subtitle: item.ja,
      field: CONVERSATION_FUNCTIONS[item.fn].label,
      level: item.stage === 'senior' ? '大学受験' : '高校受験',
    }
  }
  if (contentId === 'writing') {
    return {
      title: item.title,
      subtitle: item.task || item.scene,
      field: item.genre || '英作文',
      level: examLevel(item.level),
    }
  }
  if (contentId === 'koten-vocab') {
    return {
      title: item.word,
      subtitle: item.meaning || item.meanings?.[0],
      field: labelFor(KOTEN_CATEGORY_LABELS, item.category),
      level: item.pos || '',
    }
  }
  if (contentId === 'koten-grammar') {
    return {
      title: item.title,
      subtitle: item.meaning || item.summary,
      field: labelFor(KOTEN_GRAMMAR_CATEGORY_LABELS, item.category),
      level: '',
    }
  }
  if (contentId === 'koten-culture') {
    return {
      title: item.title,
      subtitle: item.keyword || item.core,
      field: labelFor(KOTEN_CULTURE_CATEGORY_LABELS, item.category),
      level: KOTEN_CULTURE_LEVELS[item.level]?.label || '',
    }
  }
  if (contentId === 'koten-reading') {
    return {
      title: item.text,
      subtitle: item.question,
      field: KOTEN_INTERPRETATION_FOCUS[item.focus]?.label || '古典短文',
      level: labelFor(KOTEN_READING_LEVEL_LABELS, item.level, ''),
    }
  }
  if (contentId.startsWith('kanbun-') && !['kanbun-kundoku', 'kanbun-reading'].includes(contentId)) {
    const labels = contentId === 'kanbun-vocab'
      ? KANBUN_VOCAB_CATEGORY_LABELS
      : contentId === 'kanbun-grammar'
        ? KANBUN_GRAMMAR_CATEGORY_LABELS
        : KANBUN_CULTURE_CATEGORY_LABELS
    return {
      title: item.title,
      subtitle: item.answer || item.detail,
      field: labelFor(labels, item.category),
      level: KANBUN_LEVEL_BY_ID[item.level]?.shortLabel || '',
    }
  }
  if (contentId.startsWith('kokugo-')) {
    // 見出しにふりがなを付ける（12-11）。読みは見出しの上に出るので、説明の行には意味だけを出し、読みは検索の文に入れる。
    return {
      title: item.title,
      titleRuby: kokugoRubySegments(item),
      searchExtra: item.yomi || '',
      subtitle: item.meaning,
      field: KOKUGO_VOCAB_DOMAIN_BY_ID[item.domain]?.label || '国語の語彙',
      level: KOKUGO_VOCAB_LEVEL_BY_ID[item.level]?.label || '',
    }
  }
  if (contentId === 'kanbun-reading') {
    return {
      title: item.title,
      subtitle: item.question,
      field: KANBUN_READING_FOCUS[item.focus]?.label || '漢文の読解',
      level: KANBUN_LEVEL_BY_ID[item.level]?.shortLabel || '',
    }
  }
  if (contentId === 'kanbun-kundoku') {
    return {
      title: item.title,
      subtitle: item.kakikudashi || item.translation,
      field: '返り点・訓読',
      level: KANBUN_LEVEL_BY_ID[item.level]?.shortLabel || '',
    }
  }
  if (contentId === 'literature') {
    const kind = LITERATURE_KIND_META[item.kind]
    return {
      title: item.titleJa || item.title,
      subtitle: [item.titleJa ? item.title : '', item.authorJa || item.author].filter(Boolean).join('・'),
      field: kind?.label || '名作',
      level: item.level || '',
    }
  }
  if (contentId === 'math-history') {
    return {
      title: item.title,
      subtitle: item.headline,
      field: item.theme,
      level: mathHistoryPart(item.part)?.title ?? '',
    }
  }
  if (contentId === 'math-exam') {
    const unit = MATH_UNITS.find((candidate) => candidate.id === item.unit)
    return {
      title: item.text,
      subtitle: [unit?.title, mathExamPattern(item.unit, item.pattern)?.title].filter(Boolean).join('・'),
      field: unit?.strand || '数学',
      level: [unit?.grade, MATH_EXAM_LEVELS[item.level]?.label].filter(Boolean).join('・'),
      unitId: unit?.id || null,
    }
  }
  if (contentId === 'math-calc') {
    const unit = MATH_UNITS.find((candidate) => candidate.id === item.unit)
    return {
      title: item.type,
      subtitle: unit?.title || '',
      field: unit?.strand || '数学',
      level: unit?.grade || '',
      unitId: unit?.id || null,
    }
  }
  if (contentId === 'math') {
    const unit = MATH_ITEM_META.get(item.id)
    return {
      title: item.text || item.prompt || `${unit?.title || '数学'}の問題`,
      subtitle: unit ? `${unit.title}・${unit.desc}` : '数学の問題',
      field: unit?.strand || '数学',
      level: unit?.grade || '',
      unitId: unit?.id || null,
    }
  }
  return {
    title: item.title || item.word || item.id,
    subtitle: '',
    field: 'その他',
    level: '',
  }
}

// 何度もまちがえている項目（苦手）の重み。ほかのどの項目の重み（最大450）よりも上に置く。
const STRUGGLING_REVIEW_WEIGHT = 500

function srsReviewState(entry, options) {
  const metrics = vocabularyReviewMetrics(entry, options)
  const learningStatus = learningStatusForSrsEntry(entry)
  const testStatus = quizStatusForSrsEntry(entry)
  const failed = entry?.memory?.lastJudgment === 'forgot'
    || entry?.test?.lastResult === 'wrong'
    || entry?.test?.lastResult === 'unknown'
  // 何度もまちがえている項目（苦手）はいちばん上に置く。
  // 何度も・続けて「覚えた」「正解」になった項目の確認（metrics.steady）は、忘れかけの項目より下に置く。
  const weight = metrics.struggling
    ? STRUGGLING_REVIEW_WEIGHT + (100 - metrics.score)
    : learningStatus === 'unlearned' && testStatus === 'unanswered'
      ? 0
      : 20
        + (metrics.needsReview ? (metrics.steady ? 40 : 200) : 0)
        + (failed ? 100 : 0)
        + (metrics.due ? 30 : 0)
        + (100 - metrics.score)
  return {
    memoryAt: finiteTimestamp(entry?.memory?.lastAt),
    testAt: finiteTimestamp(entry?.test?.lastAt),
    memoryStatus: learningStatus,
    testStatus,
    learningRecorded: learningStatus !== 'unlearned',
    testRecorded: testStatus !== 'unanswered',
    needsReview: metrics.needsReview,
    priority: metrics.struggling
      ? 'struggling'
      : failed
        ? 'retry'
        : metrics.steady
          ? 'steady'
          : metrics.needsReview
            ? 'due'
            : learningStatus !== 'unlearned' || testStatus !== 'unanswered'
              ? 'waiting'
              : 'unlearned',
    weight,
  }
}

const quizIdsForItem = (content, item) => (content.hasQuiz === false ? [] : content.quizIdsFor?.(item) ?? [item.id])

function completionReviewState(content, item, state, normalizedQuiz) {
  const completedIds = new Set(content.completedIds(state) ?? [])
  const results = quizIdsForItem(content, item)
    .map((id) => normalizedQuiz[contentQuizKey(content.quizDomain, id)])
    .filter(Boolean)
  const result = results.length
    ? {
        lastResult: results.some((entry) => entry.lastResult === 'wrong') ? 'wrong' : 'correct',
        lastAt: Math.max(...results.map((entry) => entry.lastAt ?? 0)) || null,
      }
    : null
  const completed = completedIds.has(item.id)
  const wrong = result?.lastResult === 'wrong'
  // 最後に間違えた問題を、直近5回のうち2回以上間違えている（何度もまちがえている）。
  const struggling = results.some((entry) => (
    entry.lastResult === 'wrong'
    && reviewTrend(contentQuizMarks(entry)).kind === REVIEW_TREND.struggling
  ))
  const learningAt = content.id === 'writing'
    ? localDayTimestamp(state.writingProgress?.[item.id]?.lastDay)
    : null
  return {
    memoryAt: learningAt,
    testAt: finiteTimestamp(result?.lastAt),
    learningRecorded: completed,
    testRecorded: Boolean(result),
    needsReview: wrong,
    priority: struggling ? 'struggling' : wrong ? 'retry' : completed || result ? 'waiting' : 'unlearned',
    weight: struggling ? STRUGGLING_REVIEW_WEIGHT + 100 : wrong ? 320 : completed || result ? 20 : 0,
  }
}

// 項目ごとに、教材ごとの前の行（記録・登録・並び・時刻が同じなら使い回す）。項目が消えれば一緒に消える。
const ROW_CACHE = new WeakMap()
function rowCacheFor(item) {
  let cache = ROW_CACHE.get(item)
  if (!cache) {
    cache = new Map()
    ROW_CACHE.set(item, cache)
  }
  return cache
}

function compareNullableNumber(a, b, direction) {
  const hasA = Number.isFinite(a)
  const hasB = Number.isFinite(b)
  // 日付記録のない項目は、古い順・新しい順のどちらでも最後に置く。
  if (hasA !== hasB) return hasA ? -1 : 1
  if (!hasA) return 0
  return direction === 'asc' ? a - b : b - a
}

export function learningContentCatalogRows(
  content,
  state = {},
  {
    sort = 'weight',
    direction = LEARNING_CONTENT_CATALOG_DEFAULT_DIRECTIONS[sort] ?? 'desc',
    now = Date.now(),
    day,
  } = {},
) {
  if (!content?.id || !Array.isArray(content.items)) return []
  const normalizedSort = LEARNING_CONTENT_CATALOG_SORT_OPTIONS.some((option) => option.id === sort)
    ? sort
    : 'weight'
  const normalizedDirection = direction === 'asc' ? 'asc' : 'desc'
  const normalizedQuiz = normalizeContentQuizResults(state.contentQuizResults)
  const metricOptions = day === undefined ? { now } : { now, day }
  const metricKey = day === undefined ? `now:${now}` : `day:${day}:${now}`
  const rows = content.items.map((item, order) => {
    // 暗記・テストの記録と登録が前と同じ項目は、前に作った行をそのまま使う（2026-12-09）。
    // 1回記録するたびに全項目（英単語は8,929語）を作り直し、変わっていない行まで描き直していたため。
    const entry = content.kind === 'srs' ? state[content.store]?.[item.id] : undefined
    const rawPlan = state.learningNotebook?.contentPlan?.entries?.[learningContentPlanRef(content.id, item.id)]
    const cacheable = content.kind === 'srs'
    if (cacheable) {
      const cached = rowCacheFor(item).get(content.id)
      if (cached && cached.entry === entry && cached.plan === rawPlan && cached.order === order && cached.metricKey === metricKey) {
        return cached.row
      }
    }
    // 社会・理科は、教材の表が行の見出し・説明の作り方と行き先を持つ（learningContentSubjects.js）。
    const presentation = content.present ? content.present(item) : presentationFor(content.id, item)
    const reviewState = content.kind === 'srs'
      ? srsReviewState(state[content.store]?.[item.id], metricOptions)
      : completionReviewState(content, item, state, normalizedQuiz)
    const planEntry = learningContentPlanEntry(
      state.learningNotebook?.contentPlan,
      content.id,
      item.id,
    )
    const manualPriority = planEntry?.registered ? planEntry.priority : 0
    const searchText = [
      presentation.title,
      presentation.searchExtra,
      presentation.subtitle,
      presentation.field,
      presentation.level,
      item.id,
    ].filter(Boolean).join(' ').toLocaleLowerCase('ja')
    const row = {
      id: item.id,
      item,
      ...presentation,
      ...reviewState,
      registered: planEntry?.registered === true,
      hidden: planEntry?.hidden === true,
      manualPriority,
      weight: reviewState.weight + manualPriority * 1000,
      searchText,
      order,
    }
    if (cacheable) rowCacheFor(item).set(content.id, { entry, plan: rawPlan, order, metricKey, row })
    return row
  })

  return rows.sort((a, b) => {
    let compared = 0
    if (normalizedSort === 'memoryAt' || normalizedSort === 'testAt') {
      compared = compareNullableNumber(a[normalizedSort], b[normalizedSort], normalizedDirection)
    } else if (normalizedSort === 'field') {
      compared = JA_COLLATOR.compare(a.field, b.field)
      if (normalizedDirection === 'desc') compared *= -1
    } else {
      compared = normalizedDirection === 'asc'
        ? a.weight - b.weight
        : b.weight - a.weight
    }
    // 重みや日付が同じ項目どうしは、教材の並び（基本の項目から）のまま。ABC順にしない。
    return compared || a.order - b.order
  })
}

export const LEARNING_CONTENT_CATALOG_ACTIONS = Object.freeze({
  vocab: { selection: 'many', verb: '復習' },
  usage: { selection: 'many', verb: '暗記' },
  grammar: { selection: 'many', verb: 'テスト' },
  listening: { selection: 'many', verb: 'テスト' },
  dictation: { selection: 'many', verb: '練習' },
  etymology: { selection: 'many', verb: '暗記' },
  reading: { selection: 'one', verb: '読む' },
  'basic-reading': { selection: 'one', verb: '読む' },
  conversation: { selection: 'many', verb: '練習' },
  writing: { selection: 'one', verb: '書く' },
  'koten-vocab': { selection: 'many', verb: '暗記' },
  'koten-grammar': { selection: 'many', verb: '暗記' },
  'koten-culture': { selection: 'many', verb: '暗記' },
  'koten-reading': { selection: 'many', verb: '問題へ' },
  'kanbun-vocab': { selection: 'many', verb: '暗記' },
  'kanbun-grammar': { selection: 'many', verb: '暗記' },
  'kanbun-culture': { selection: 'many', verb: '暗記' },
  'kanbun-kundoku': { selection: 'many', verb: '問題へ' },
  'kanbun-reading': { selection: 'many', verb: '問題へ' },
  // 国語の語彙は、公開した分野だけ。
  ...Object.fromEntries(KOKUGO_VOCAB_DOMAINS.map((domain) => [domain.contentId, { selection: 'many', verb: '暗記' }])),
  gendai: { selection: 'one', verb: '解く' },
  literature: { selection: 'one', verb: '読む' },
  math: { selection: 'one', verb: '解く' },
  'math-history': { selection: 'one', verb: '読む' },
  'math-exam': { selection: 'many', verb: '解く' },
  'math-calc': { selection: 'many', verb: '解く' },
  'social-terms': { selection: 'many', verb: '暗記' },
  'social-practice': { selection: 'many', verb: '解く' },
  'science-terms': { selection: 'many', verb: '暗記' },
  'science-practice': { selection: 'many', verb: '解く' },
})

export function learningContentCatalogLaunch(
  content,
  rows = [],
  { catalogView = 'all', catalogState } = {},
) {
  if (!content?.id || !rows.length) return null
  const action = LEARNING_CONTENT_CATALOG_ACTIONS[content.id]
  if (!action) return null
  const selectedRows = action.selection === 'one' ? rows.slice(0, 1) : rows
  const ids = selectedRows.map((row) => row.id)
  // 学び終えて（または途中で）一覧へ戻ったとき、離れる前の見え方から始められるよう一緒に運ぶ。
  const returnTo = {
    screen: 'myLearning',
    params: {
      view: 'catalog',
      contentId: content.id,
      catalogView,
      ...(catalogState ? { catalogState } : {}),
    },
  }
  const common = {
    title: `${content.label}・一覧で選択`,
    size: ids.length,
    returnTo,
  }

  if (content.id === 'vocab') {
    return {
      screen: 'vocabStudy',
      params: { ...common, mode: 'study', source: { type: 'deck', ids, preserveOrder: true } },
    }
  }
  if (content.id === 'usage') {
    return {
      screen: 'phraseStudy',
      params: { ...common, source: { type: 'phraseList', ids, preserveOrder: true } },
    }
  }
  if (content.id === 'grammar') {
    return {
      screen: 'grammarQuiz',
      params: { ...common, source: { type: 'grammarList', ids, preserveOrder: true } },
    }
  }
  if (content.id === 'listening') {
    return {
      screen: 'listeningQuiz',
      params: { ...common, source: { type: 'listeningList', ids, preserveOrder: true } },
    }
  }
  if (content.id === 'dictation') {
    return {
      screen: 'dictationPlay',
      params: { ...common, source: { type: 'dictationList', ids, preserveOrder: true } },
    }
  }
  if (content.id === 'etymology') {
    return {
      screen: 'etymologyStudy',
      params: { ...common, ids, preserveOrder: true },
    }
  }
  if (content.id === 'reading') {
    return { screen: 'readingPrep', params: { passageId: ids[0], returnTo } }
  }
  if (content.id === 'basic-reading') {
    return { screen: 'basicReadingLesson', params: { passageId: ids[0], returnTo } }
  }
  if (content.id === 'gendai') {
    return { screen: 'gendaiLesson', params: { passageId: ids[0], returnTo } }
  }
  if (content.id === 'conversation') {
    // 一覧の1行は表現。会話では、その表現を選ぶ問題を並べる。
    const turnIds = [...new Set(ids.flatMap((id) => conversationTurnsForExpression(id).map((turn) => turn.id)))]
    return { screen: 'conversationPlay', params: { ...common, size: turnIds.length, ids: turnIds, preserveOrder: true } }
  }
  if (content.id === 'writing') {
    return { screen: 'writingPlay', params: { exerciseId: ids[0], mode: 'guide', returnTo } }
  }
  if (content.id === 'koten-vocab') {
    return { screen: 'kotenStudy', params: { ...common, ids, preserveOrder: true } }
  }
  if (content.id === 'koten-grammar') {
    return { screen: 'kotenGrammarStudy', params: { ...common, ids, preserveOrder: true } }
  }
  if (content.id === 'koten-culture') {
    return { screen: 'kotenCultureStudy', params: { ...common, ids, preserveOrder: true } }
  }
  if (content.id === 'koten-reading') {
    return { screen: 'kotenInterpretationPrep', params: { ...common, ids, preserveOrder: true } }
  }
  if (content.id.startsWith('kanbun-') && !['kanbun-kundoku', 'kanbun-reading'].includes(content.id)) {
    return {
      screen: 'kanbunStudy',
      params: {
        ...common,
        domain: content.id.replace('kanbun-', ''),
        ids,
        preserveOrder: true,
      },
    }
  }
  if (content.id === 'kanbun-reading') {
    return { screen: 'kanbunReadingQuiz', params: { ...common, ids, preserveOrder: true } }
  }
  if (content.id === 'kanbun-kundoku') {
    return { screen: 'kanbunKundokuQuiz', params: { ...common, ids, preserveOrder: true } }
  }
  if (content.id.startsWith('kokugo-')) {
    return { screen: 'kokugoVocabStudy', params: { ...common, domain: content.screenParams?.domain, ids, preserveOrder: true } }
  }
  if (content.id === 'literature') {
    return { screen: 'literatureReader', params: { workId: ids[0], returnTo } }
  }
  if (content.id === 'math-history') {
    return { screen: 'mathStory', params: { chapterId: ids[0], returnTo } }
  }
  if (content.id === 'math-exam') {
    return {
      screen: 'mathExamSolve',
      params: { ...common, ids, preserveOrder: true },
    }
  }
  if (content.id === 'math-calc') {
    return {
      screen: 'mathCalcSolve',
      params: { ...common, ids, preserveOrder: true },
    }
  }
  if (content.launchScreen) {
    return { screen: content.launchScreen, params: { ...common, ids, preserveOrder: true } }
  }
  if (content.id === 'math') {
    return {
      screen: 'mathSolve',
      params: {
        unitId: selectedRows[0].unitId,
        problemIds: ids,
        title: `${content.label}・一覧で選択`,
        returnTo,
      },
    }
  }
  return null
}

export function learningContentCatalogTotal(contents = []) {
  return contents.reduce((sum, content) => sum + (content.items?.length ?? 0), 0)
}
