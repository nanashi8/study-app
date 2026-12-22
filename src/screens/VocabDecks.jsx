import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { spellingQuizParams, withSpellingStatus } from '../lib/spellingQuiz.js'
import { useStore } from '../store/useStore.js'
import { catalogReturnState, readCatalogReturnState } from '../lib/catalogReturnState.js'
import { recallCatalog } from '../lib/catalogMemory.js'
import { useRememberedCatalog } from '../lib/useRememberedCatalog.js'
import { catalogStudyKnows } from '../lib/catalogStudy.js'
import { useRowCallback } from '../lib/useRowCallback.js'
import { useProgressiveCount } from '../lib/useProgressiveCount.js'
import { CatalogListStudySwitch, useCatalogStudy } from '../components/CatalogStudySwitch.jsx'
import { CatalogWordBookSelect, useCatalogWordBookSelection } from '../components/CatalogWordBookSelect.jsx'
import { getLevel } from '../data/levels.js'
import {
  VOCAB_FIELD_GROUPS,
  getWord,
  wordsByField,
  wordsByLevel,
} from '../data/vocab.js'
import { LEARNING_FIELD_TOC } from '../data/decks.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { LearningEntryCard } from '../components/LearningEntryCard.jsx'
import { LearningViewTabs } from '../components/LearningViewTabs.jsx'
import { CatalogTools } from '../components/CatalogTools.jsx'
import { Button, Chip, cx } from '../components/ui.jsx'
import { summarizeVocabularySrsItems } from '../lib/vocabScheduler.js'
import { wordProgress } from '../lib/session.js'
import { scrollScreenToTop } from '../lib/screenScroll.js'
import { findWordBook } from '../lib/wordBooks.js'
import {
  VOCAB_CATALOG_ACTIVITY_OPTIONS,
  VOCAB_CATALOG_DEFAULT_DIRECTIONS,
  VOCAB_CATALOG_SORT_OPTIONS,
  VOCAB_CATALOG_STATUS_FILTER_OPTIONS,
  VOCAB_CATALOG_FIELD_FILTER_ALL,
  vocabularyCatalogActivityRows,
  vocabularyCatalogFieldOptions,
  vocabularyCatalogFieldRows,
  vocabularyCatalogRecordedRows,
  vocabularyCatalogRemainingRows,
  vocabularyCatalogResultForDirection,
  vocabularyCatalogSnapshotRows,
  vocabularyCatalogStatusSnapshot,
} from '../lib/vocabCatalog.js'
import {
  CatalogRecordCounts,
  narrowedScope,
  VOCABULARY_HISTORY_ACTIVITY_META,
  VocabularyHistoryRow,
} from '../components/VocabularyHistoryRow.jsx'
import { LoadMoreButton } from '../components/LoadMoreButton.jsx'
import { playMarkSound } from '../lib/soundEffects.js'
import { useMarkSoundReady } from '../lib/useMarkSoundReady.js'

const CATALOG_PAGE_SIZE = 80

function catalogDirectionLabel(sort, direction) {
  if (sort === 'memoryAt' || sort === 'testAt') {
    return direction === 'asc' ? '古い順' : '新しい順'
  }
  return direction === 'asc' ? '低い順' : '高い順'
}

function statusFilterLabel(statusFilter) {
  return VOCAB_CATALOG_STATUS_FILTER_OPTIONS.find((option) => option.id === statusFilter)?.label ?? ''
}

// 学習の自己判定とテストの結果は別の記録。選択肢もその2群に分けて見せる。
const MEMORY_STATUS_IDS = ['memoryUnlearned', 'memoryLearned', 'memoryReviewing']

const statusFilterOptionsFor = (group) => VOCAB_CATALOG_STATUS_FILTER_OPTIONS.filter((option) => (
  group === 'memory'
    ? MEMORY_STATUS_IDS.includes(option.id)
    : option.id !== 'all' && !MEMORY_STATUS_IDS.includes(option.id)
))

function LevelViewTabs({ view, onChange }) {
  return (
    <LearningViewTabs
      view={view}
      onChange={onChange}
      learnValue="fields"
      learnLabel="10分野から学ぶ"
      listLabel="一覧を確認"
      label="この級の単語の見方"
      data-vocab-level-view-tabs
    />
  )
}

function VocabularyCatalog({
  catalogKey,
  title,
  words,
  srs,
  review,
  onShowFields,
  onOpenWord,
  initialFieldFilter = VOCAB_CATALOG_FIELD_FILTER_ALL,
  returnState,
  onReturnStateRead,
  ...rest
}) {
  // 語の詳細から戻ったときは、離れる前の見え方（しぼり込み・並び・隠した語・スクロール位置）から始める。
  // 語の詳細を通らずに開き直したときも、端末に保存した前の見え方から始める（lib/catalogMemory.js）。
  // 分野の「一覧」から開いたのに前の分野と違うときは、分野で絞った操作の結果（その分野を先頭から）を出す。
  const [restored] = useState(() => {
    const options = {
      key: catalogKey,
      sorts: VOCAB_CATALOG_SORT_OPTIONS.map((option) => option.id),
      defaultSort: 'weight',
      defaultDirections: VOCAB_CATALOG_DEFAULT_DIRECTIONS,
      pageSize: CATALOG_PAGE_SIZE,
    }
    const fromReturn = readCatalogReturnState(returnState, options)
    if (fromReturn) return fromReturn
    const remembered = readCatalogReturnState(recallCatalog(`vocab:${catalogKey}`), options)
    if (!remembered) return null
    const rememberedField = remembered.filters.fieldFilter ?? VOCAB_CATALOG_FIELD_FILTER_ALL
    if (initialFieldFilter !== VOCAB_CATALOG_FIELD_FILTER_ALL && rememberedField !== initialFieldFilter) {
      return {
        ...remembered,
        filters: { ...remembered.filters, fieldFilter: initialFieldFilter },
        visible: CATALOG_PAGE_SIZE,
        scrollTop: 0,
      }
    }
    return remembered
  })
  const [activity, setActivity] = useState(restored?.activity ?? 'memory')
  const [sort, setSort] = useState(restored?.sort ?? 'weight')
  const [direction, setDirection] = useState(
    restored?.direction ?? VOCAB_CATALOG_DEFAULT_DIRECTIONS.weight,
  )
  const [statusFilter, setStatusFilter] = useState(restored?.filters.statusFilter ?? 'all')
  const [fieldFilter, setFieldFilter] = useState(restored?.filters.fieldFilter ?? initialFieldFilter)
  const [swipeMessage, setSwipeMessage] = useState('')
  const [sortOpen, setSortOpen] = useState(restored?.toolsOpen ?? false)
  const [dismissedByActivity, setDismissedByActivity] = useState(() => restored?.dismissedByActivity ?? {
    memory: new Set(),
    test: new Set(),
  })
  // 一覧を作った時刻。「再表示」で今の時刻に取り直す（復習日の来た語・忘れかけの語を、いまの時刻で数え直す）。
  const [now, setNow] = useState(() => Date.now())
  const listRef = useRef(null)
  // しぼり込み・並び・学習とテストの切替を変えたら、表示件数は最初の数へ戻す。
  const pagingKey = [activity, sort, direction, fieldFilter, statusFilter].join('')
  const [paging, setPaging] = useState(() => ({
    key: pagingKey,
    visible: restored?.visible ?? CATALOG_PAGE_SIZE,
  }))
  const visible = paging.key === pagingKey ? paging.visible : CATALOG_PAGE_SIZE
  const rows = useMemo(
    () => vocabularyCatalogActivityRows(words, srs, {
      activity, sort, direction, now,
    }),
    [activity, direction, now, sort, srs, words],
  )
  const fieldOptions = useMemo(() => vocabularyCatalogFieldOptions(rows), [rows])
  const fieldRows = useMemo(
    () => vocabularyCatalogFieldRows(rows, fieldFilter),
    [fieldFilter, rows],
  )
  // 学習状況で絞り込んだ語は、絞り込んだときに固定する。いまの状況で絞り直すと、
  // 「まだ」の語を覚えたとたんに一覧の母数から消え、覚えた・まだの数が動いて見えないため。
  // 詳細から戻ったときは、離れる前に固定していた語をそのまま使う（いまの状況で絞り直さない）。
  const [statusSnapshot, setStatusSnapshot] = useState(() => ({
    filter: statusFilter,
    ids: statusFilter !== 'all' && restored?.pinnedIds
      ? restored.pinnedIds
      : vocabularyCatalogStatusSnapshot(rows, statusFilter),
  }))
  const chooseStatusFilter = (nextFilter) => {
    setStatusFilter(nextFilter)
    setStatusSnapshot({ filter: nextFilter, ids: vocabularyCatalogStatusSnapshot(rows, nextFilter) })
  }
  const filteredRows = useMemo(
    () => vocabularyCatalogSnapshotRows(fieldRows, statusSnapshot.ids),
    [fieldRows, statusSnapshot],
  )
  // 学習・テストの済みの数も、絞り込んだ範囲を母数に数える。
  const memoryRecordedCount = useMemo(
    () => vocabularyCatalogRecordedRows(filteredRows, 'memory').length,
    [filteredRows],
  )
  const testRecordedCount = useMemo(
    () => vocabularyCatalogRecordedRows(filteredRows, 'test').length,
    [filteredRows],
  )
  const fieldFilterLabel = fieldOptions.find((option) => option.id === fieldFilter)?.label
    ?? 'すべての分野'
  const dismissedIds = dismissedByActivity[activity] ?? new Set()
  const remainingRows = vocabularyCatalogRemainingRows(filteredRows, dismissedIds)
  const visibleRows = remainingRows.slice(0, visible)
  // 次の行を足すときは、1コマに20行ずつ描き足す（一度に80行描くとスクロールが止まる、lib/useProgressiveCount.js）。
  const drawnCount = useProgressiveCount(visibleRows.length)
  const activityMeta = VOCABULARY_HISTORY_ACTIVITY_META[activity]
    ?? VOCABULARY_HISTORY_ACTIVITY_META.memory

  useLayoutEffect(() => {
    if (restored && listRef.current) listRef.current.scrollTop = restored.scrollTop
  }, [restored])
  // 読み戻した見え方は履歴から外す。同じ画面で開き直した一覧へ、古い見え方を当てないため。
  useEffect(() => {
    if (restored) onReturnStateRead?.()
  }, [restored])

  const chooseSort = (nextSort) => {
    setSort(nextSort)
    setDirection(VOCAB_CATALOG_DEFAULT_DIRECTIONS[nextSort] ?? 'desc')
  }

  const handleSwipe = (row, swipeDirection) => {
    const result = vocabularyCatalogResultForDirection(activity, swipeDirection)
    if (!result) return
    const label = swipeDirection === 'left' ? activityMeta.leftLabel : activityMeta.rightLabel
    playMarkSound(result)
    review(row.word.id, result, 'vocab')
    setDismissedByActivity((current) => {
      const next = new Set(current[activity])
      next.add(row.word.id)
      return { ...current, [activity]: next }
    })
    setSwipeMessage(`${row.word.word}を「${label}」扱いとして記録し、一覧から一時的に隠しました。`)
  }

  const restoreList = () => {
    setDismissedByActivity((current) => ({ ...current, [activity]: new Set() }))
    setPaging({ key: pagingKey, visible: CATALOG_PAGE_SIZE })
    setSwipeMessage(`スワイプで隠した語を${activity === 'test' ? 'テスト' : '学習'}の一覧へ戻しました。`)
  }

  // 再表示：しぼり込み・並び・学習とテストの切替はそのままに、いまの記録と時刻で一覧を作り直す（2026-12-17）。
  // 学習状況でしぼった語の固定も、いまの状況で取り直す（「まだ」でしぼって覚えた語は、ここで一覧から外れる）。
  // 隠した行も戻す（開き直したときと同じ一覧）。
  const refreshList = () => {
    const latest = Date.now()
    const latestRows = vocabularyCatalogActivityRows(words, srs, { activity, sort, direction, now: latest })
    setNow(latest)
    setStatusSnapshot({ filter: statusFilter, ids: vocabularyCatalogStatusSnapshot(latestRows, statusFilter) })
    setDismissedByActivity({ memory: new Set(), test: new Set() })
    setPaging({ key: pagingKey, visible: CATALOG_PAGE_SIZE })
    if (listRef.current) listRef.current.scrollTop = 0
    setSwipeMessage('同じ条件で、いまの記録の一覧を再表示しました。')
  }

  // 行を押す・下部の「暗記」で、この一覧の並び（隠した語を除く）を暗記で開く（lib/catalogStudy.js）。
  // 戻ったら、暗記で答えた語を学習の一覧から隠し、見ていたカードの語まで表示件数を足す。
  const study = useCatalogStudy({
    contentId: 'vocab',
    listKey: `vocab:${catalogKey}`,
    ids: remainingRows.map((row) => row.word.id),
    onSettled: ({ answered, focusId }) => {
      setDismissedByActivity((current) => {
        const next = new Set(current.memory)
        for (const id of answered) next.add(id)
        return { ...current, memory: next }
      })
      const focusIndex = remainingRows.findIndex((row) => row.word.id === focusId)
      if (focusIndex >= visible) {
        setPaging({ key: pagingKey, visible: Math.ceil((focusIndex + 1) / CATALOG_PAGE_SIZE) * CATALOG_PAGE_SIZE })
      }
      if (answered.length) setSwipeMessage(`暗記で答えた${answered.length.toLocaleString('ja-JP')}語を学習の一覧から隠しました。`)
    },
  })

  // 行に渡す操作は、行ごとに変わらない関数にする（行の memo が効くように、lib/useRowCallback.js）。
  useMarkSoundReady()
  const swipeFor = useRowCallback((row, swipeDirection) => handleSwipe(row, swipeDirection))
  // 下部の「選ぶ」で語を選び、登録先の単語帳へまとめて入れる（2026-12-15）。全選択は、いま一覧に出る語（隠した語を除く）の全部。
  const selection = useCatalogWordBookSelection({ contentId: 'vocab', ids: remainingRows.map((row) => row.word.id) })
  const openFor = useRowCallback((row) => {
    if (selection.selecting) {
      selection.toggle(row.word.id)
      return
    }
    if (!study.open(row.word.id)) openWord(row.word.id)
  })

  // いまの見え方を端末へ保存し続ける。次に開いたとき（アプリを閉じたあとも）ここから始める。
  useRememberedCatalog(`vocab:${catalogKey}`, (scrollTop) => catalogReturnState({
    key: catalogKey,
    activity,
    sort,
    direction,
    filters: { fieldFilter, statusFilter },
    toolsOpen: sortOpen,
    visible,
    dismissedByActivity,
    scrollTop,
    pinnedIds: statusSnapshot.ids,
  }), listRef)

  // 語の詳細へ移る前に、いまの見え方を渡して履歴へ残してもらう。
  const openWord = (wordId) => onOpenWord(wordId, catalogReturnState({
    key: catalogKey,
    activity,
    sort,
    direction,
    filters: { fieldFilter, statusFilter },
    toolsOpen: sortOpen,
    visible,
    dismissedByActivity,
    scrollTop: listRef.current?.scrollTop,
    pinnedIds: statusSnapshot.ids,
  }))

  return (
    <div className="flex h-full min-h-0 flex-col" {...rest}>
      <ScreenHeader title={title} compact />

      <div
        // 記録の切替・件数・しぼり込みは画面下部の枠の「一覧」へ描く（CatalogTools）。ここは読み上げの知らせだけで高さを持たない。
        className="shrink-0 space-y-1.5 px-3"
        data-vocab-catalog-compact-controls
      >
        <CatalogTools
          open={sortOpen}
          onToggle={() => setSortOpen((current) => !current)}
          summary={`${activity === 'test' ? 'テストの記録' : '学習の記録'}・${fieldFilterLabel}・${statusFilter === 'all' ? 'すべての状況' : statusFilterLabel(statusFilter)}`}
          narrowed={fieldFilter !== VOCAB_CATALOG_FIELD_FILTER_ALL || statusFilter !== 'all'}
          // 絞り込んだ範囲の数は、スクロールしても隠れないしぼり込みボタンの左に置く。
          counts={(
            <CatalogRecordCounts
              rows={filteredRows}
              activity={activity}
              remaining={remainingRows.length}
              unit="語"
              scope={narrowedScope([
                fieldFilter !== VOCAB_CATALOG_FIELD_FILTER_ALL ? fieldFilterLabel : '',
                statusFilter !== 'all' ? statusFilterLabel(statusFilter) : '',
              ])}
              compact
              data-vocab-catalog-counts
            />
          )}
          guide={(
            <p
              className="shrink-0 whitespace-nowrap text-[10px] font-extrabold leading-tight text-brand-700"
              aria-label={`左スワイプで${activityMeta.leftLabel}、右スワイプで${activityMeta.rightLabel}。スワイプ後は一時的に非表示になります。`}
              data-vocab-catalog-swipe-guide
            >
              {/* 下部の「選ぶ」のぶん幅を空けるよう、左右の案内を2行に積む（2026-12-15）。 */}
              <span aria-hidden="true" className="block">← {activityMeta.leftLabel}</span>
              <span aria-hidden="true" className="block text-right">{activityMeta.rightLabel} →</span>
            </p>
          )}
          toggleProps={{ 'data-vocab-catalog-tools-toggle': true }}
          toolsProps={{ 'data-vocab-catalog-tools': true }}
          tabs={(
            <div className="grid w-40 shrink-0 grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="確認する記録">
              {VOCAB_CATALOG_ACTIVITY_OPTIONS.map((option) => {
                const count = option.id === 'test' ? testRecordedCount : memoryRecordedCount
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={activity === option.id}
                    onClick={() => {
                      setActivity(option.id)
                      setSwipeMessage('')
                    }}
                    className={cx(
                      'min-h-11 rounded-lg px-1 text-xs font-extrabold',
                      activity === option.id
                        ? 'bg-white text-brand-700 shadow-sm'
                        : 'text-ink/55 active:bg-white/70',
                    )}
                    aria-label={`${option.label}。済み${count.toLocaleString('ja-JP')}語、全${filteredRows.length.toLocaleString('ja-JP')}語`}
                    data-vocab-catalog-activity-tab={option.id}
                  >
                    {/* 済みの数と母数は、横の内訳（覚えた・まだ…）と重なるので画面には出さず、読み上げの名前にだけ残す。 */}
                    {option.id === 'test' ? 'テスト' : '学習'}
                  </button>
                )
              })}
            </div>
          )}
        >
          {onShowFields && (
            <LevelViewTabs
              view="list"
              onChange={(nextView) => {
                if (nextView === 'fields') onShowFields()
              }}
            />
          )}
          <label className="block min-w-0">
            <span className="mb-0.5 block px-1 text-[10px] font-extrabold text-ink/50">10分野でしぼり込み</span>
            <select
              value={fieldFilter}
              onChange={(event) => setFieldFilter(event.target.value)}
              aria-label="10分野でしぼり込み"
              className="h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 text-sm font-extrabold text-ink"
              data-vocab-catalog-field-filter={fieldFilter}
            >
              {fieldOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.id === VOCAB_CATALOG_FIELD_FILTER_ALL
                    ? `すべての分野（${option.count.toLocaleString('ja-JP')}語）`
                    : `${option.emoji} ${option.label}（${option.count.toLocaleString('ja-JP')}語）`}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-0">
            <span className="mb-0.5 block px-1 text-[10px] font-extrabold text-ink/50">学習状況でしぼり込み</span>
            <select
              value={statusFilter}
              onChange={(event) => chooseStatusFilter(event.target.value)}
              aria-label="学習状況でしぼり込み"
              className="h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 text-sm font-extrabold text-ink"
              data-vocab-catalog-status-filter={statusFilter}
            >
              <option value="all">すべての状況を表示</option>
              <optgroup label="学習の記録">
                {statusFilterOptionsFor('memory').map((option) => (
                  <option key={option.id} value={option.id}>{option.label}</option>
                ))}
              </optgroup>
              <optgroup label="テストの記録">
                {statusFilterOptionsFor('test').map((option) => (
                  <option key={option.id} value={option.id}>{option.label}</option>
                ))}
              </optgroup>
            </select>
          </label>
          <div className="min-w-0">
            <span className="mb-0.5 block px-1 text-[10px] font-extrabold text-ink/50">並び替え</span>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-1.5">
              <label className="min-w-0">
                <span className="sr-only">一覧の並び替え</span>
                <select
                  value={sort}
                  onChange={(event) => chooseSort(event.target.value)}
                  aria-label="一覧の並び替え"
                  className="h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 text-sm font-extrabold text-ink"
                  data-vocab-catalog-sort
                >
                  {VOCAB_CATALOG_SORT_OPTIONS.map((option) => (
                    <option key={option.id} value={option.id}>{option.label}</option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={() => setDirection((current) => (current === 'asc' ? 'desc' : 'asc'))}
                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-xs font-extrabold text-brand-700 active:bg-brand-50"
                aria-label={`並び順を変更。現在は${catalogDirectionLabel(sort, direction)}`}
                data-vocab-catalog-direction={direction}
              >
                {catalogDirectionLabel(sort, direction)}
              </button>
            </div>
          </div>
          <div className={dismissedIds.size ? 'grid grid-cols-2 gap-2' : ''}>
            {dismissedIds.size > 0 && (
              <button
                type="button"
                onClick={restoreList}
                className="min-h-11 w-full rounded-xl border border-brand-200 bg-white px-2 text-xs font-extrabold text-brand-700 active:bg-brand-50"
                data-vocab-catalog-restore
              >
                {`スワイプで隠した${dismissedIds.size.toLocaleString('ja-JP')}語を一覧へ戻す`}
              </button>
            )}
            <button
              type="button"
              onClick={refreshList}
              className="min-h-11 w-full rounded-xl border border-brand-200 bg-white px-2 text-xs font-extrabold text-brand-700 active:bg-brand-50"
              aria-label="一覧を再表示"
              data-vocab-catalog-refresh
            >
              {'再表示（同じ条件で最新の状態）'}
            </button>
          </div>
        </CatalogTools>
        <p className="sr-only" aria-live="polite" data-vocab-catalog-swipe-message>
          {swipeMessage}
        </p>
      </div>

      <CatalogListStudySwitch study={study} />
      <CatalogWordBookSelect selection={selection} unit="語" />
      <div ref={listRef} className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-3" data-vocab-catalog-list>
        <div className="space-y-2">
          {visibleRows.slice(0, drawnCount).map((row) => (
            <VocabularyHistoryRow
              key={row.word.id}
              row={row}
              activity={activity}
              onSwipe={swipeFor(row)}
              // 行を押すと、この一覧の並びでその語から暗記を開く。教材にない語（自作の単語など）は今の詳細のまま。
              onOpen={openFor(row)}
              selecting={selection.selecting}
              selected={selection.selecting && selection.isSelected(row.word.id)}
              openLabel={catalogStudyKnows('vocab', row.word.id) ? `${row.word.word}から暗記する` : undefined}
              openHint={catalogStudyKnows('vocab', row.word.id) ? '暗記' : undefined}
            />
          ))}
        </div>
        {!visibleRows.length && (
          <div className="rounded-xl bg-slate-50 px-4 py-8 text-center">
            <p className="text-sm font-bold leading-relaxed text-ink/50">
              {!fieldRows.length
                ? activityMeta.empty
                : filteredRows.length
                  ? 'この一覧をすべて確認しました。同じ語彙をもう一度確認できます。'
                  : `「${statusFilter === 'all' ? fieldFilterLabel : statusFilterLabel(statusFilter)}」の語はありません。しぼり込みを「すべて」に戻すと、全語を確認できます。`}
            </p>
            {(dismissedIds.size > 0 || statusFilter !== 'all') && (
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
            さらに{Math.min(CATALOG_PAGE_SIZE, remainingRows.length - visible).toLocaleString('ja-JP')}語を表示
          </LoadMoreButton>
        )}
      </div>
    </div>
  )
}

// 旧「デッキ」URLから来た保存済み履歴も壊さず、学習者には級内の10分野を見せる。
function FieldCard({ field, level, srs, spellingSrs, onStudy, onQuiz, onSpellingQuiz, onCatalog }) {
  const status = withSpellingStatus(summarizeVocabularySrsItems(field.wordIds, srs), field.wordIds, spellingSrs)
  const progress = wordProgress(field.wordIds.map(getWord).filter(Boolean), srs)
  // 読み上げ名も同じ注記から作り、見えている案内と食い違わせない。
  const note = progress.due > 0
    ? `復習が必要 ${progress.due}語`
    : progress.ready > 0
      ? `次に学ぶ ${progress.ready}語・1回10語`
      : '今日の分は完了・くり返し練習できます'
  return (
    <LearningEntryCard
      data-vocab-level-field={field.fieldId}
      emoji={field.emoji}
      accentColor={field.color}
      title={field.field}
      chip={<Chip color={level.color}>{field.size.toLocaleString('ja-JP')}語</Chip>}
      subtitle={field.description}
      status={status}
      units={{ learning: '語', quiz: '問' }}
      note={note}
      noteTone={progress.due > 0 ? 'alert' : 'muted'}
      // 今日の候補を学び終えても暗記は止めない。次の復習日を待たずにくり返せる。
      studyDisabled={!progress.total}
      studyAriaLabel={`${field.field}を暗記。${note}`}
      onStudy={onStudy}
      quizAriaLabel={`${field.field}の単語の意味をテスト`}
      onQuiz={onQuiz}
      spellingQuizAriaLabel={`${field.field}の単語のスペルをテスト`}
      onSpellingQuiz={onSpellingQuiz}
      catalogLabel="一覧を確認"
      catalogAriaLabel={`英検${level.label}の${field.field}を一覧で確認する`}
      onCatalog={onCatalog}
    />
  )
}

export function VocabDecksScreen() {
  const navigate = useStore((state) => state.navigate)
  const srs = useStore((state) => state.srs)
  const spellingSrs = useStore((state) => state.spellingSrs)
  const review = useStore((state) => state.review)
  const params = useStore((state) => state.params)
  const replaceParams = useStore((state) => state.replaceParams)
  const learningNotebook = useStore((state) => state.learningNotebook)

  // 単語帳の一覧から来たときは、その冊の語を同じ一覧確認（左右スワイプつき）で見せる。
  // 語の出し入れがあればその場で一覧へ反映し、スワイプの記録（srs）では組み直さない。
  const wordBook = useMemo(
    () => (params.wordBookId ? findWordBook({ learningNotebook }, params.wordBookId) : null),
    [learningNotebook, params.wordBookId],
  )
  const wordBookWords = useMemo(
    () => (wordBook ? wordBook.ids.map(getWord).filter(Boolean) : []),
    [wordBook],
  )

  const levelId = params.levelId ?? '5'
  const level = getLevel(levelId)
  const toc = LEARNING_FIELD_TOC.find((item) => item.level.id === levelId)
  const fieldGroup = VOCAB_FIELD_GROUPS.find((item) => item.id === params.field)
  const [view, setView] = useState(params.view === 'list' ? 'list' : 'fields')
  const [listFieldFilter, setListFieldFilter] = useState(
    params.fieldFilter ?? VOCAB_CATALOG_FIELD_FILTER_ALL,
  )
  const showList = (fieldId = VOCAB_CATALOG_FIELD_FILTER_ALL) => {
    scrollScreenToTop()
    setListFieldFilter(fieldId)
    setView('list')
  }

  const open = (field, quiz = false, spelling = false) => navigate(quiz ? 'vocabQuiz' : 'vocabStudy', {
    source: { type: 'levelField', levelId, field: field.fieldId },
    title: `英検${level.label}・${field.field}`,
    ...(quiz ? {} : { mode: 'study' }),
    ...(quiz && spelling ? spellingQuizParams() : {}),
    returnTo: { screen: 'vocabDecks', params: { levelId } },
  })
  // 一覧から語の詳細へ移る前に、一覧の見え方をこの画面の params へ残す。
  // 詳細から戻ると履歴の params ごと戻るので、しぼり込みや隠した語が外れない。
  const openWord = (wordId, catalogState) => {
    replaceParams({ ...params, view, fieldFilter: listFieldFilter, catalogState })
    navigate('wordDetail', { id: wordId })
  }
  // 読み戻したあとは外し、同じ画面で開き直した一覧には当てない。
  const forgetReturnState = () => {
    const current = { ...useStore.getState().params }
    delete current.catalogState
    replaceParams(current)
  }

  if (params.wordBookId) {
    if (!wordBook) {
      return (
        <div className="pb-6" data-vocab-word-book-missing>
          <ScreenHeader title="単語帳の一覧を確認" compact />
          <p className="px-4 pt-4 text-sm font-bold leading-relaxed text-ink/55">
            この単語帳は見つかりませんでした。単語画面の「単語帳」から選び直してください。
          </p>
        </div>
      )
    }
    return (
      <VocabularyCatalog
        key={`book:${wordBook.id}`}
        data-vocab-catalog={`book:${wordBook.id}`}
        catalogKey={`book:${wordBook.id}`}
        title={`${wordBook.title}の一覧を確認`}
        words={wordBookWords}
        srs={srs}
        review={review}
        onOpenWord={openWord}
        returnState={params.catalogState}
        onReturnStateRead={forgetReturnState}
      />
    )
  }

  // 10分野の入口から来たときは、その分野の全級をまとめて一覧にする。
  if (fieldGroup) {
    return (
      <VocabularyCatalog
        key={`field:${fieldGroup.id}`}
        data-vocab-catalog={`field:${fieldGroup.id}`}
        catalogKey={`field:${fieldGroup.id}`}
        title={`${fieldGroup.label}の一覧を確認`}
        words={wordsByField(fieldGroup.id)}
        srs={srs}
        review={review}
        onOpenWord={openWord}
        returnState={params.catalogState}
        onReturnStateRead={forgetReturnState}
      />
    )
  }

  if (view === 'list') {
    return (
      <VocabularyCatalog
        key={`${level.id}:${listFieldFilter}`}
        data-vocab-catalog={level.id}
        catalogKey={level.id}
        title={`英検${level.label}の一覧を確認`}
        words={wordsByLevel(level.id)}
        initialFieldFilter={listFieldFilter}
        srs={srs}
        review={review}
        onShowFields={() => setView('fields')}
        onOpenWord={openWord}
        returnState={params.catalogState}
        onReturnStateRead={forgetReturnState}
      />
    )
  }

  return (
    <div className="pb-6" data-vocab-level-fields>
      <ScreenHeader
        title={`英検${level.label}の単語`}
        subtitle={toc ? `全${toc.size.toLocaleString('ja-JP')}語を10分野から学習` : undefined}
      />
      <div className="space-y-3 px-4">
        <LevelViewTabs
          view="fields"
          onChange={(nextView) => (nextView === 'list' ? showList() : setView(nextView))}
        />
        {!toc && <p className="text-sm font-bold text-ink/50">この級の単語はまだありません。</p>}
        {toc?.chapters.map((field) => (
          <FieldCard
            key={field.fieldId}
            field={field}
            level={level}
            srs={srs}
            spellingSrs={spellingSrs}
            onStudy={() => open(field)}
            onQuiz={() => open(field, true)}
            onSpellingQuiz={() => open(field, true, true)}
            onCatalog={() => showList(field.fieldId)}
          />
        ))}
      </div>
    </div>
  )
}
