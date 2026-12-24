import { englishSize } from '../lib/englishText.js'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useStore } from '../store/useStore.js'
import { catalogReturnState, readCatalogReturnState } from '../lib/catalogReturnState.js'
import { recallCatalog } from '../lib/catalogMemory.js'
import { useRememberedCatalog } from '../lib/useRememberedCatalog.js'
import { catalogStudyKnows } from '../lib/catalogStudy.js'
import { useRowCallback } from '../lib/useRowCallback.js'
import { useProgressiveCount } from '../lib/useProgressiveCount.js'
import { CatalogListStudySwitch, useCatalogStudy } from './CatalogStudySwitch.jsx'
import { CatalogWordBookSelect, useCatalogWordBookSelection } from './CatalogWordBookSelect.jsx'
import { selectProgressState } from '../lib/progressCode.js'
import { LEARNING_CONTENTS } from '../lib/learningContentProgress.js'
import {
  LEARNING_CONTENT_CATALOG_ACTIONS,
  LEARNING_CONTENT_CATALOG_DEFAULT_DIRECTIONS,
  LEARNING_CONTENT_CATALOG_SORT_OPTIONS,
  learningContentCatalogLaunch,
  learningContentCatalogRows,
  learningContentCatalogTotal,
} from '../lib/learningContentCatalog.js'
import { learningContentCatalogSwipeSide } from '../lib/learningContentCatalogSwipe.js'
import { useHorizontalSwipe } from './useHorizontalSwipe.js'
import { learningContentCatalogSupportsReview } from '../lib/learningContentCatalogReview.js'
import {
  VOCAB_CATALOG_ACTIVITY_OPTIONS,
  vocabularyCatalogRecordedRows,
  vocabularyCatalogRemainingRows,
  vocabularyCatalogResultForDirection,
} from '../lib/vocabCatalog.js'
import { ScreenHeader } from './AppShell.jsx'
import { CatalogTools } from './CatalogTools.jsx'
import { Button, cx } from './ui.jsx'
import { MeaningText } from './MeaningText.jsx'
import { SubjectSourceText } from './SubjectText.jsx'
import { BookOpen, Check, Search } from './Icons.jsx'
import {
  CatalogRecordCounts,
  narrowedScope,
  LearningRecordRow,
  VOCABULARY_HISTORY_ACTIVITY_META,
  VocabularyHistoryRow,
  swipeStyle,
} from './VocabularyHistoryRow.jsx'
import { LoadMoreButton } from './LoadMoreButton.jsx'
import { playMarkSound } from '../lib/soundEffects.js'
import { useMarkSoundReady } from '../lib/useMarkSoundReady.js'

const CATALOG_PAGE_SIZE = 80

const CATALOG_VIEW_META = Object.freeze({
  all: {
    label: '全一覧',
    rightLabel: '学習項目に追加',
    leftLabel: '再表示しない',
    rightClassName: 'bg-emerald-600',
    leftClassName: 'bg-slate-600',
  },
  registered: {
    label: '学習項目',
    rightLabel: 'もっと先にする',
    leftLabel: '一覧から外す',
    rightClassName: 'bg-amber-600',
    leftClassName: 'bg-rose-600',
  },
  hidden: {
    label: '非表示',
    rightLabel: '全一覧へ戻す',
    leftLabel: '変更なし',
    rightClassName: 'bg-brand-600',
    leftClassName: 'bg-slate-400',
  },
})

const MANUAL_PRIORITY_LABELS = Object.freeze([
  '通常',
  '先にする',
  'かなり先',
  'いちばん先',
])

const PRIORITY_META = Object.freeze({
  struggling: { label: 'くり返しまちがえている', className: 'bg-rose-100 text-rose-800' },
  retry: { label: 'もう一度取り組む', className: 'bg-rose-50 text-rose-700' },
  due: { label: '復習どき', className: 'bg-amber-50 text-amber-800' },
  steady: { label: '定着の確認', className: 'bg-sky-50 text-sky-700' },
  waiting: { label: '学習記録あり', className: 'bg-emerald-50 text-emerald-700' },
  unlearned: { label: '未学習', className: 'bg-slate-100 text-slate-500' },
})

const ACTIVITY_DATE_FORMATTER = new Intl.DateTimeFormat('ja-JP', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
})

const activityDate = (timestamp, recorded) => {
  if (Number.isFinite(timestamp)) return ACTIVITY_DATE_FORMATTER.format(new Date(timestamp))
  return recorded ? '記録あり（日付なし）' : 'まだ'
}

function directionLabel(sort, direction) {
  if (sort === 'field') return direction === 'asc' ? 'あ→わ' : 'わ→あ'
  if (sort === 'memoryAt' || sort === 'testAt') {
    return direction === 'asc' ? '古い順' : '新しい順'
  }
  return direction === 'asc' ? '低い順' : '高い順'
}

const SWIPE_PREVIEW_MAX_DISTANCE = 88

function CatalogItemRow({
  content,
  row,
  selected,
  catalogView,
  onToggle,
  onSwipe,
}) {
  const meta = PRIORITY_META[row.priority] ?? PRIORITY_META.unlearned
  const swipeMeta = CATALOG_VIEW_META[catalogView] ?? CATALOG_VIEW_META.all
  const rowRef = useRef(null)
  const [swipeOffset, setSwipeOffset] = useState(0)

  useHorizontalSwipe(rowRef, {
    onDrag: (offset) => setSwipeOffset(Math.max(
      -SWIPE_PREVIEW_MAX_DISTANCE,
      Math.min(SWIPE_PREVIEW_MAX_DISTANCE, offset),
    )),
    onEnd: (direction) => {
      setSwipeOffset(0)
      const side = learningContentCatalogSwipeSide(direction)
      if (side) onSwipe(side)
    },
  })

  return (
    <div
      className="relative overflow-hidden rounded-xl"
      data-learning-catalog-swipe-row={row.id}
    >
      <div className="pointer-events-none absolute inset-0 flex" aria-hidden="true">
        <span className={cx('flex flex-1 items-center px-4 text-xs font-extrabold text-white', swipeMeta.rightClassName)}>
          {swipeMeta.rightLabel} →
        </span>
        <span className={cx('flex flex-1 items-center justify-end px-4 text-xs font-extrabold text-white', swipeMeta.leftClassName)}>
          ← {swipeMeta.leftLabel}
        </span>
      </div>
      <button
        ref={rowRef}
        type="button"
        onClick={onToggle}
        aria-pressed={selected}
        aria-label={`${row.title}を${selected ? '選択から外す' : `${LEARNING_CONTENT_CATALOG_ACTIONS[content.id]?.verb || '学習'}に選ぶ`}。右スワイプで${swipeMeta.rightLabel}、左スワイプで${swipeMeta.leftLabel}`}
        className={cx(
          'relative flex min-h-20 w-full touch-pan-y items-start gap-3 rounded-xl border bg-white px-3 py-3 text-left transition-[background-color,border-color,box-shadow,transform]',
          swipeOffset ? 'duration-0' : 'duration-200',
          selected
            ? 'border-brand-400 bg-brand-50 ring-1 ring-brand-300'
            : 'border-slate-200 active:bg-brand-50/60',
        )}
        style={swipeStyle(swipeOffset)}
        data-learning-catalog-item={row.id}
        data-review-priority={row.priority}
        data-learning-catalog-registered={row.registered || undefined}
        data-learning-catalog-hidden={row.hidden || undefined}
        data-learning-catalog-manual-priority={row.manualPriority}
        data-learning-catalog-swipe-offset={swipeOffset}
      >
        <span
          className={cx(
            'mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2',
            selected
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-slate-300 bg-white text-transparent',
          )}
          aria-hidden="true"
        >
          <Check size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <strong className={cx('break-words font-display font-extrabold leading-snug text-ink', englishSize(row.title, 'text-base'))}>
              <SubjectSourceText source={content.id}>{row.title}</SubjectSourceText>
            </strong>
            {row.level && (
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-extrabold text-brand-700">
                {row.level}
              </span>
            )}
            <span className={cx('rounded-full px-2 py-0.5 text-[10px] font-extrabold', meta.className)}>
              {meta.label}
            </span>
            {row.registered && (
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-extrabold text-indigo-700">
                学習項目・{MANUAL_PRIORITY_LABELS[row.manualPriority]}
              </span>
            )}
            {row.hidden && (
              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-extrabold text-slate-600">
                全一覧で非表示
              </span>
            )}
          </span>
          {row.subtitle && (
            <span className="mt-1 block break-words text-sm font-bold leading-snug text-ink/70">
              {/* 英語の教材は意味の読みにくい語に、社会・理科は常用漢字にない字をふくむ語に読みを添える（古典・漢文は専用のルビ表示を使う）。 */}
              {content.group === 'english'
                ? <MeaningText>{row.subtitle}</MeaningText>
                : <SubjectSourceText source={content.id}>{row.subtitle}</SubjectSourceText>}
            </span>
          )}
          <span className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold text-ink/45">
            <span>分野 {row.field}</span>
            <span>学習 {activityDate(row.memoryAt, row.learningRecorded)}</span>
            <span>テスト {activityDate(row.testAt, row.testRecorded)}</span>
          </span>
        </span>
      </button>
    </div>
  )
}

export function LearningContentCatalog({ initialContentId, initialCatalogView, returnState }) {
  const navigate = useStore((state) => state.navigate)
  const replaceParams = useStore((state) => state.replaceParams)
  const reviewLearningContent = useStore((state) => state.reviewLearningContent)
  const updateLearningContentPlanItem = useStore((state) => state.updateLearningContentPlanItem)
  const state = useStore(useShallow(selectProgressState))
  const fallbackId = LEARNING_CONTENTS[0]?.id
  const validInitialId = LEARNING_CONTENTS.some((content) => content.id === initialContentId)
    ? initialContentId
    : fallbackId
  const validInitialView = Object.hasOwn(CATALOG_VIEW_META, initialCatalogView)
    ? initialCatalogView
    : 'all'
  // 語の詳細や学習から戻ったときは、離れる前の見え方（検索・並び・隠した行・スクロール位置）から始める。
  // 語の詳細を通らずに開き直したときも、端末に保存した前の見え方から始める（lib/catalogMemory.js）。
  const [restored] = useState(() => {
    const options = {
      key: `${validInitialId}:${validInitialView}`,
      sorts: LEARNING_CONTENT_CATALOG_SORT_OPTIONS.map((option) => option.id),
      defaultSort: 'weight',
      defaultDirections: LEARNING_CONTENT_CATALOG_DEFAULT_DIRECTIONS,
      pageSize: CATALOG_PAGE_SIZE,
    }
    return readCatalogReturnState(returnState, options)
      ?? readCatalogReturnState(recallCatalog(`content:${validInitialId}:${validInitialView}`), options)
  })
  const [contentId, setContentId] = useState(validInitialId)
  const [catalogView, setCatalogView] = useState(validInitialView)
  const [sort, setSort] = useState(restored?.sort ?? 'weight')
  const [direction, setDirection] = useState(
    restored?.direction ?? LEARNING_CONTENT_CATALOG_DEFAULT_DIRECTIONS.weight,
  )
  const [query, setQuery] = useState(restored?.filters.query ?? '')
  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const [recordActivity, setRecordActivity] = useState(restored?.activity ?? 'memory')
  const [dismissedReviewByActivity, setDismissedReviewByActivity] = useState(() => restored?.dismissedByActivity ?? {
    memory: new Set(),
    test: new Set(),
  })
  const [swipeMessage, setSwipeMessage] = useState('')
  const [toolsOpen, setToolsOpen] = useState(restored?.toolsOpen ?? false)
  // 一覧を作った時刻。「再表示」で今の時刻に取り直す（復習どきを、いまの時刻で数え直す）。
  const [now, setNow] = useState(() => Date.now())
  const listRef = useRef(null)
  const content = LEARNING_CONTENTS.find((item) => item.id === contentId) ?? LEARNING_CONTENTS[0]
  const isVocabulary = content.id === 'vocab'
  const supportsDirectReview = learningContentCatalogSupportsReview(content.id)
  const action = LEARNING_CONTENT_CATALOG_ACTIONS[content.id]
  const rows = useMemo(
    () => learningContentCatalogRows(content, state, { sort, direction, now }),
    [content, direction, now, sort, state],
  )
  const normalizedQuery = query.trim().toLocaleLowerCase('ja')
  // 教材・一覧・並び・検索・学習とテストの切替を変えたら、表示件数は最初の数へ戻す。
  const pagingKey = [contentId, catalogView, sort, direction, normalizedQuery, recordActivity].join('')
  const [paging, setPaging] = useState(() => ({
    key: pagingKey,
    visible: restored?.visible ?? CATALOG_PAGE_SIZE,
  }))
  const visible = paging.key === pagingKey ? paging.visible : CATALOG_PAGE_SIZE
  const viewRows = useMemo(() => {
    if (supportsDirectReview) return rows
    if (catalogView === 'registered') return rows.filter((row) => row.registered)
    if (catalogView === 'hidden') return rows.filter((row) => row.hidden)
    return rows.filter((row) => !row.hidden)
  }, [catalogView, rows, supportsDirectReview])
  const filteredRows = useMemo(
    () => normalizedQuery
      ? viewRows.filter((row) => row.searchText.includes(normalizedQuery))
      : viewRows,
    [normalizedQuery, viewRows],
  )
  // 学習・テストの済みの数は、検索で絞り込んだ範囲を母数に数える。
  const recordedMemoryRows = useMemo(
    () => supportsDirectReview ? vocabularyCatalogRecordedRows(filteredRows, 'memory') : [],
    [filteredRows, supportsDirectReview],
  )
  const recordedTestRows = useMemo(
    () => supportsDirectReview ? vocabularyCatalogRecordedRows(filteredRows, 'test') : [],
    [filteredRows, supportsDirectReview],
  )
  const dismissedReviewIds = dismissedReviewByActivity[recordActivity] ?? new Set()
  const remainingRows = supportsDirectReview
    ? vocabularyCatalogRemainingRows(filteredRows, dismissedReviewIds)
    : filteredRows
  const visibleRows = remainingRows.slice(0, visible)
  // 次の行を足すときは、1コマに20行ずつ描き足す（一度に80行描くとスクロールが止まる、lib/useProgressiveCount.js）。
  const drawnCount = useProgressiveCount(visibleRows.length)
  const dueRows = filteredRows.filter((row) => row.needsReview)
  const selectedRows = rows.filter((row) => selectedIds.has(row.id))
  const recordActivityMeta = VOCABULARY_HISTORY_ACTIVITY_META[recordActivity]
    ?? VOCABULARY_HISTORY_ACTIVITY_META.memory

  useLayoutEffect(() => {
    if (restored && listRef.current) listRef.current.scrollTop = restored.scrollTop
  }, [restored])
  // 読み戻した見え方は履歴から外す。同じ一覧を開き直したときに、古い見え方を当てないため。
  useEffect(() => {
    if (restored) replaceParams({ view: 'catalog', contentId: validInitialId, catalogView: validInitialView })
  }, [restored])

  const chooseContent = (nextContentId) => {
    setContentId(nextContentId)
    replaceParams({ view: 'catalog', contentId: nextContentId, catalogView })
    setQuery('')
    setSelectedIds(new Set())
    setRecordActivity('memory')
    setDismissedReviewByActivity({ memory: new Set(), test: new Set() })
    setSwipeMessage('')
    setSort('weight')
    setDirection(LEARNING_CONTENT_CATALOG_DEFAULT_DIRECTIONS.weight)
    setToolsOpen(false)
  }

  const chooseCatalogView = (nextView) => {
    if (!Object.hasOwn(CATALOG_VIEW_META, nextView)) return
    setCatalogView(nextView)
    replaceParams({ view: 'catalog', contentId, catalogView: nextView })
    setQuery('')
    setSelectedIds(new Set())
    setToolsOpen(false)
  }

  const chooseSort = (nextSort) => {
    setSort(nextSort)
    setDirection(LEARNING_CONTENT_CATALOG_DEFAULT_DIRECTIONS[nextSort] ?? 'desc')
  }

  const toggleItem = (itemId) => setSelectedIds((current) => {
    if (action.selection === 'one') {
      return current.has(itemId) ? new Set() : new Set([itemId])
    }
    const next = new Set(current)
    if (next.has(itemId)) next.delete(itemId)
    else next.add(itemId)
    return next
  })

  const removeSelection = (itemId) => setSelectedIds((current) => {
    if (!current.has(itemId)) return current
    const next = new Set(current)
    next.delete(itemId)
    return next
  })

  const handleRowSwipe = (row, swipeDirection) => {
    if (supportsDirectReview) {
      const result = vocabularyCatalogResultForDirection(recordActivity, swipeDirection)
      if (!result) return
      const label = swipeDirection === 'left'
        ? recordActivityMeta.leftLabel
        : recordActivityMeta.rightLabel
      if (!reviewLearningContent(content.id, row.id, result)) return
      playMarkSound(result)
      setDismissedReviewByActivity((current) => {
        const next = new Set(current[recordActivity])
        next.add(row.id)
        return { ...current, [recordActivity]: next }
      })
      setSwipeMessage(`${row.title}を「${label}」扱いとして記録し、一覧から一時的に隠しました。`)
      return
    }

    if (catalogView === 'all') {
      if (swipeDirection === 'right') {
        if (row.registered) {
          setSwipeMessage(`${row.title}はすでに学習項目に入っています。`)
          return
        }
        updateLearningContentPlanItem(content.id, row.id, 'register')
        setSwipeMessage(`${row.title}を学習項目に追加しました。`)
        return
      }
      updateLearningContentPlanItem(content.id, row.id, 'hide')
      removeSelection(row.id)
      setSwipeMessage(`${row.title}を全一覧に再表示しない設定にしました。`)
      return
    }

    if (catalogView === 'registered') {
      if (swipeDirection === 'right') {
        if (row.manualPriority >= MANUAL_PRIORITY_LABELS.length - 1) {
          setSwipeMessage(`${row.title}はすでにいちばん先です。`)
          return
        }
        const nextPriority = row.manualPriority + 1
        updateLearningContentPlanItem(content.id, row.id, 'raise-priority')
        setSwipeMessage(`${row.title}の順番を「${MANUAL_PRIORITY_LABELS[nextPriority]}」へ上げました。`)
        return
      }
      updateLearningContentPlanItem(content.id, row.id, 'remove')
      removeSelection(row.id)
      setSwipeMessage(`${row.title}を学習項目から外しました。`)
      return
    }

    if (swipeDirection === 'right') {
      updateLearningContentPlanItem(content.id, row.id, 'restore')
      setSwipeMessage(`${row.title}を全一覧へ戻しました。`)
      return
    }
    setSwipeMessage('非表示の項目は、右にスワイプすると全一覧へ戻せます。')
  }

  const restoreReviewList = () => {
    setDismissedReviewByActivity((current) => ({
      ...current,
      [recordActivity]: new Set(),
    }))
    setPaging({ key: pagingKey, visible: CATALOG_PAGE_SIZE })
    setSwipeMessage(`スワイプで隠した${content.unit}を${recordActivity === 'test' ? 'テスト' : '学習'}の一覧へ戻しました。`)
  }

  // 再表示：教材・一覧・並び・検索・学習とテストの切替はそのままに、いまの記録と時刻で一覧を作り直す（2026-12-17）。
  // 隠した行も戻す（開き直したときと同じ一覧）。
  const refreshList = () => {
    setNow(Date.now())
    setDismissedReviewByActivity({ memory: new Set(), test: new Set() })
    setPaging({ key: pagingKey, visible: CATALOG_PAGE_SIZE })
    if (listRef.current) listRef.current.scrollTop = 0
    setSwipeMessage('同じ条件で、いまの記録の一覧を再表示しました。')
  }

  const selectRows = (items) => setSelectedIds((current) => {
    const next = new Set(current)
    for (const row of items) next.add(row.id)
    return next
  })

  // 一覧を離れる前の見え方。語の詳細や学習から戻ったとき、ここから始め直す。
  const currentReturnState = () => catalogReturnState({
    key: `${content.id}:${catalogView}`,
    activity: recordActivity,
    sort,
    direction,
    filters: { query },
    toolsOpen,
    visible,
    dismissedByActivity: dismissedReviewByActivity,
    scrollTop: listRef.current?.scrollTop,
  })

  // 行を押す・下部の「暗記」で、この一覧の並び（隠した行を除く）を暗記で開く。戻ったら、暗記で答えた項目を
  // 学習の一覧から隠し、見ていたカードの行まで表示件数を足す（lib/catalogStudy.js）。
  const study = useCatalogStudy({
    contentId: content.id,
    listKey: `content:${content.id}:${catalogView}`,
    ids: remainingRows.map((row) => row.id),
    onSettled: ({ answered, focusId }) => {
      setDismissedReviewByActivity((current) => {
        const next = new Set(current.memory)
        for (const id of answered) next.add(id)
        return { ...current, memory: next }
      })
      const focusIndex = remainingRows.findIndex((row) => row.id === focusId)
      if (focusIndex >= visible) {
        setPaging({ key: pagingKey, visible: Math.ceil((focusIndex + 1) / CATALOG_PAGE_SIZE) * CATALOG_PAGE_SIZE })
      }
      if (answered.length) setSwipeMessage(`暗記で答えた${answered.length.toLocaleString('ja-JP')}${content.unit}を学習の一覧から隠しました。`)
    },
  })

  // 行に渡す操作は、行ごとに変わらない関数にする（行の memo が効くように、lib/useRowCallback.js）。
  // 呼ばれるのは描き終えたあとなので、下で作る関数を使える。
  useMarkSoundReady()
  const swipeFor = useRowCallback((row, swipeDirection) => handleRowSwipe(row, swipeDirection))
  // 単語帳に入る教材は、下部の「一覧」から選んだ項目を登録先の単語帳へまとめて入れる（2026-12-15）。
  // 記録できる教材は「選ぶ」で選択モードに入り、もとから押すと選ぶ教材（英文法など）はその選択をそのまま使う。
  // 全選択は、いま一覧に出る行（隠した行を除く）の全部。
  const selection = useCatalogWordBookSelection(supportsDirectReview
    ? { contentId: content.id, ids: remainingRows.map((row) => row.id) }
    : { contentId: content.id, ids: remainingRows.map((row) => row.id), selected: selectedIds, setSelected: setSelectedIds })
  const selectingRecords = supportsDirectReview && selection.selecting
  const openFor = useRowCallback((row) => {
    if (selectingRecords) {
      selection.toggle(row.id)
      return
    }
    openRecordRow(row)
  })

  // いまの見え方を端末へ保存し続ける。教材・一覧の種類ごとに別に保つ。
  useRememberedCatalog(`content:${content.id}:${catalogView}`, (scrollTop) => catalogReturnState({
    key: `${content.id}:${catalogView}`,
    activity: recordActivity,
    sort,
    direction,
    filters: { query },
    toolsOpen,
    visible,
    dismissedByActivity: dismissedReviewByActivity,
    scrollTop,
  }), listRef)

  const startSelected = () => {
    const launch = learningContentCatalogLaunch(content, selectedRows, {
      catalogView,
      catalogState: currentReturnState(),
    })
    if (launch) navigate(launch.screen, launch.params)
  }

  const openRecordRow = (row) => {
    // 暗記のある教材は、この一覧の並びでその行から暗記を開く（lib/catalogStudy.js）。
    if (study.open(row.id)) return
    if (isVocabulary) {
      // 語の詳細から戻ると履歴の params ごと戻るので、見え方をいまの params へ残してから移る。
      replaceParams({ view: 'catalog', contentId: content.id, catalogView, catalogState: currentReturnState() })
      navigate('wordDetail', { id: row.id })
      return
    }
    const launch = learningContentCatalogLaunch(content, [row], {
      catalogView,
      catalogState: currentReturnState(),
    })
    if (launch) navigate(launch.screen, launch.params)
  }

  const total = learningContentCatalogTotal(LEARNING_CONTENTS)
  const countLabel = `${content.items.length.toLocaleString('ja-JP')}${content.unit}`
  const viewCounts = {
    all: rows.filter((row) => !row.hidden).length,
    registered: rows.filter((row) => row.registered).length,
    hidden: rows.filter((row) => row.hidden).length,
  }
  const swipeMeta = CATALOG_VIEW_META[catalogView]

  return (
    <div className="flex h-full min-h-0 flex-col" data-learning-content-catalog={content.id}>
      <ScreenHeader
        title="一覧を確認"
        subtitle={`${content.label}・全${countLabel}`}
        compact
      />

      <div
        // 記録の切替・件数・しぼり込みは画面下部の枠の「一覧」へ描く（CatalogTools）。ここは読み上げの知らせだけで高さを持たない。
        className="shrink-0 space-y-1.5 px-3"
        data-learning-catalog-compact-controls={supportsDirectReview || undefined}
      >
        <CatalogTools
          open={toolsOpen}
          onToggle={() => setToolsOpen((current) => !current)}
          summary={`${content.label}${normalizedQuery ? `・検索「${query.trim()}」` : ''}`}
          narrowed={Boolean(normalizedQuery)}
          // 絞り込んだ範囲の数は、スクロールしても隠れないしぼり込みボタンの左に置く。
          counts={supportsDirectReview ? (
            <CatalogRecordCounts
              rows={filteredRows}
              activity={recordActivity}
              remaining={remainingRows.length}
              unit={content.unit}
              scope={narrowedScope([normalizedQuery ? `検索「${query.trim()}」` : ''])}
              compact
              data-learning-catalog-counts
            />
          ) : null}
          guide={supportsDirectReview ? (
            <p
              className="shrink-0 whitespace-nowrap text-[10px] font-extrabold leading-tight text-brand-700"
              aria-label={`左スワイプで${recordActivityMeta.leftLabel}、右スワイプで${recordActivityMeta.rightLabel}。スワイプ後は一時的に非表示になります。`}
              data-learning-catalog-swipe-guide
            >
              {/* 下部の「選ぶ」のぶん幅を空けるよう、左右の案内を2行に積む（2026-12-15）。 */}
              <span aria-hidden="true" className="block">← {recordActivityMeta.leftLabel}</span>
              <span aria-hidden="true" className="block text-right">{recordActivityMeta.rightLabel} →</span>
            </p>
          ) : null}
          toggleProps={{ 'data-learning-catalog-tools-toggle': true }}
          toolsProps={{ 'data-learning-catalog-tools': true }}
          tabs={supportsDirectReview ? (
            <div className="grid w-40 shrink-0 grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="確認する記録">
              {VOCAB_CATALOG_ACTIVITY_OPTIONS.map((option) => {
                const count = option.id === 'test'
                  ? recordedTestRows.length
                  : recordedMemoryRows.length
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={recordActivity === option.id}
                    onClick={() => {
                      setRecordActivity(option.id)
                      setSwipeMessage('')
                    }}
                    className={cx(
                      'min-h-11 rounded-lg px-1 text-xs font-extrabold',
                      recordActivity === option.id
                        ? 'bg-white text-brand-700 shadow-sm'
                        : 'text-ink/55 active:bg-white/70',
                    )}
                    aria-label={`${option.label}。済み${count.toLocaleString('ja-JP')}${content.unit}、全${filteredRows.length.toLocaleString('ja-JP')}${content.unit}`}
                    data-learning-catalog-activity-tab={option.id}
                    data-learning-catalog-vocab-activity-tab={isVocabulary ? option.id : undefined}
                  >
                    {option.id === 'test' ? 'テスト' : '学習'}
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1" aria-label="表示する一覧">
              {Object.entries(CATALOG_VIEW_META).map(([viewId, viewMeta]) => (
                <button
                  key={viewId}
                  type="button"
                  onClick={() => chooseCatalogView(viewId)}
                  aria-pressed={catalogView === viewId}
                  className={cx(
                    'min-h-10 rounded-lg px-1 text-[10px] font-extrabold',
                    catalogView === viewId
                      ? 'bg-white text-brand-700 shadow-sm'
                      : 'text-ink/55 active:bg-white/70',
                  )}
                  data-learning-catalog-view={viewId}
                >
                  {viewMeta.label}<span className="ml-0.5 tabular-nums">{viewCounts[viewId].toLocaleString('ja-JP')}</span>
                </button>
              ))}
            </div>
          )}
        >
          <label className="block min-w-0">
            <span className="mb-0.5 block px-1 text-[10px] font-extrabold text-ink/50">
              {`教材を選ぶ（${LEARNING_CONTENTS.length}教材・全${total.toLocaleString('ja-JP')}項目）`}
            </span>
            <select
              value={content.id}
              onChange={(event) => chooseContent(event.target.value)}
              aria-label="一覧に表示する教材"
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-extrabold text-ink"
              data-learning-catalog-content-select
            >
              {LEARNING_CONTENTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}（{item.items.length.toLocaleString('ja-JP')}{item.unit}）
                </option>
              ))}
            </select>
          </label>

          <label className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3">
            <Search size={17} className="shrink-0 text-ink/35" />
            <span className="sr-only">{content.label}を検索</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`${content.label}を検索`}
              className="min-w-0 flex-1 bg-transparent text-sm font-bold text-ink outline-none"
              data-learning-catalog-search
            />
          </label>

          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <label className="min-w-0">
              <span className="sr-only">一覧の並び替え</span>
              <select
                value={sort}
                onChange={(event) => chooseSort(event.target.value)}
                aria-label="一覧の並び替え"
                className="h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 text-sm font-extrabold text-ink"
                data-learning-catalog-sort
              >
                {LEARNING_CONTENT_CATALOG_SORT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>{option.label}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => setDirection((current) => current === 'asc' ? 'desc' : 'asc')}
              className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-xs font-extrabold text-brand-700 active:bg-brand-50"
              aria-label={`並び順を変更。現在は${directionLabel(sort, direction)}`}
              data-learning-catalog-direction={direction}
            >
              {directionLabel(sort, direction)}
            </button>
          </div>

          {supportsDirectReview ? (
            <div className={dismissedReviewIds.size ? 'grid grid-cols-2 gap-2' : ''}>
              {dismissedReviewIds.size > 0 && (
                <button
                  type="button"
                  onClick={restoreReviewList}
                  className="min-h-11 w-full rounded-xl border border-brand-200 bg-white px-2 text-xs font-extrabold text-brand-700 active:bg-brand-50"
                  data-learning-catalog-restore
                >
                  {`スワイプで隠した${dismissedReviewIds.size.toLocaleString('ja-JP')}${content.unit}を一覧へ戻す`}
                </button>
              )}
              <button
                type="button"
                onClick={refreshList}
                className="min-h-11 w-full rounded-xl border border-brand-200 bg-white px-2 text-xs font-extrabold text-brand-700 active:bg-brand-50"
                aria-label="一覧を再表示"
                data-learning-catalog-refresh
              >
                {'再表示（同じ条件で最新の状態）'}
              </button>
            </div>
          ) : action.selection === 'many' ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!dueRows.length}
                onClick={() => selectRows(dueRows)}
                className="min-h-11 rounded-xl bg-amber-50 px-2 text-xs font-extrabold text-amber-800 active:bg-amber-100 disabled:opacity-45"
              >
                復習どき {dueRows.length.toLocaleString('ja-JP')}{content.unit}を選ぶ
              </button>
              <button
                type="button"
                disabled={!visibleRows.length}
                onClick={() => selectRows(visibleRows)}
                className="min-h-11 rounded-xl bg-brand-50 px-2 text-xs font-extrabold text-brand-700 active:bg-brand-100 disabled:opacity-45"
              >
                表示中の{visibleRows.length.toLocaleString('ja-JP')}{content.unit}を選ぶ
              </button>
            </div>
          ) : (
            <p className="rounded-xl bg-brand-50 px-3 py-2 text-xs font-extrabold text-brand-800">
              この教材は1件ずつ学びます。開く項目を1つ選んでください。
            </p>
          )}
        </CatalogTools>

        <p className="sr-only" aria-live="polite" data-learning-catalog-swipe-message>
          {swipeMessage}
        </p>
      </div>

      <CatalogListStudySwitch study={study} />
      <CatalogWordBookSelect key={content.id} selection={selection} unit={content.unit} />
      <div ref={listRef} className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-3" data-learning-catalog-list>
        {/* 記録できる教材の数と案内は上の部分（しぼり込みの部品）に置く。ここは1件ずつ学ぶ教材だけ。 */}
        {supportsDirectReview ? null : (
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 px-1">
          <p className="text-xs font-extrabold text-ink/50" aria-live="polite">
            {normalizedQuery
                ? `${swipeMeta.label}${viewRows.length.toLocaleString('ja-JP')}${content.unit}から${filteredRows.length.toLocaleString('ja-JP')}${content.unit}が一致・${visibleRows.length.toLocaleString('ja-JP')}${content.unit}を表示`
                : `全${countLabel}・${swipeMeta.label}${viewRows.length.toLocaleString('ja-JP')}${content.unit}のうち${visibleRows.length.toLocaleString('ja-JP')}${content.unit}を表示`}
          </p>
          <p
            className="text-[10px] font-extrabold text-brand-700"
            data-learning-catalog-swipe-guide
          >
            {`右スワイプ：${swipeMeta.rightLabel}／左スワイプ：${swipeMeta.leftLabel}（タップで選ぶ）`}
          </p>
        </div>
        )}
        <div className="space-y-2">
          {visibleRows.slice(0, drawnCount).map((row) => supportsDirectReview ? (
            isVocabulary ? <VocabularyHistoryRow
              key={row.id}
              row={row}
              activity={recordActivity}
              onSwipe={swipeFor(row)}
              onOpen={openFor(row)}
              selecting={selectingRecords}
              selected={selectingRecords && selection.isSelected(row.id)}
              openLabel={catalogStudyKnows(content.id, row.id) ? `${row.title}から暗記する` : undefined}
              openHint={catalogStudyKnows(content.id, row.id) ? '暗記' : undefined}
            /> : <LearningRecordRow
              key={row.id}
              row={row}
              activity={recordActivity}
              onSwipe={swipeFor(row)}
              onOpen={openFor(row)}
              selecting={selectingRecords}
              selected={selectingRecords && selection.isSelected(row.id)}
              openLabel={catalogStudyKnows(content.id, row.id) ? `${row.title}から暗記する` : `この${content.unit}を${action.verb}`}
              openHint={catalogStudyKnows(content.id, row.id) ? '暗記' : action.verb}
              titleLanguage={content.group === 'english' ? 'en' : 'ja'}
              textSource={content.id}
            />
          ) : (
            <CatalogItemRow
              key={row.id}
              content={content}
              row={row}
              selected={selectedIds.has(row.id)}
              catalogView={catalogView}
              onToggle={() => toggleItem(row.id)}
              onSwipe={swipeFor(row)}
            />
          ))}
        </div>
        {!visibleRows.length && (
          <div className="rounded-xl bg-slate-50 px-4 py-8 text-center">
            <p className="text-sm font-bold text-ink/50">
              {supportsDirectReview
                ? normalizedQuery && !filteredRows.length
                  ? `この検索に合う${content.label}はありません。`
                  : viewRows.length
                    ? `この一覧をすべて確認しました。同じ${content.label}をもう一度確認できます。`
                    : recordActivityMeta.empty
                : normalizedQuery
                  ? 'この検索に合う項目はありません。'
                  : catalogView === 'registered'
                    ? '学習項目はまだありません。全一覧で右にスワイプして追加できます。'
                    : catalogView === 'hidden'
                      ? '再表示しない設定の項目はありません。'
                      : '表示できる項目はありません。非表示の一覧から戻せます。'}
            </p>
            {supportsDirectReview && dismissedReviewIds.size > 0 && (
              <Button
                variant="secondary"
                className="mt-3"
                onClick={refreshList}
              >
                同じ条件で再表示
              </Button>
            )}
          </div>
        )}
        {visible < remainingRows.length && (
          <LoadMoreButton
            className="mt-3"
            count={visible}
            onMore={() => setPaging({
              key: pagingKey,
              visible: Math.min(remainingRows.length, visible + CATALOG_PAGE_SIZE),
            })}
          >
            さらに{Math.min(CATALOG_PAGE_SIZE, remainingRows.length - visible).toLocaleString('ja-JP')}{content.unit}を表示
          </LoadMoreButton>
        )}
      </div>

      {!supportsDirectReview && (
        <div className="shrink-0 border-t border-slate-200 bg-white px-3 py-2.5" data-learning-catalog-actions>
        <p className="sr-only" aria-live="polite">{swipeMessage}</p>
        <p className="sr-only" aria-live="polite">
          選択中 {selectedRows.length.toLocaleString('ja-JP')}{content.unit}
        </p>
        <div className="grid grid-cols-[minmax(0,1fr)_4.5rem] gap-2">
          <Button
            full
            disabled={!selectedRows.length}
            onClick={startSelected}
            data-learning-catalog-start
          >
            <BookOpen size={17} />
            {selectedRows.length
              ? `選んだ${selectedRows.length.toLocaleString('ja-JP')}${content.unit}を${action.verb}`
              : `${action.verb}する項目を選ぶ`}
          </Button>
          <button
            type="button"
            disabled={!selectedRows.length}
            onClick={() => setSelectedIds(new Set())}
            aria-label={selectedRows.length
              ? `選択中の${selectedRows.length.toLocaleString('ja-JP')}${content.unit}をすべて解除`
              : '選択中の項目はありません'}
            className="min-h-12 rounded-xl border border-brand-200 bg-white px-1 text-xs font-extrabold text-brand-700 active:bg-brand-50 disabled:text-ink/35"
          >
            {selectedRows.length
              ? `${selectedRows.length.toLocaleString('ja-JP')}${content.unit} 解除`
              : `0${content.unit}`}
          </button>
        </div>
        </div>
      )}
    </div>
  )
}
