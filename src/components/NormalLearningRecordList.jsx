import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useShallow } from 'zustand/react/shallow'
import { useScreenParam, useStore } from '../store/useStore.js'
import { selectProgressState } from '../lib/progressCode.js'
import { findLearningContent } from '../lib/learningContentCore.js'
import { learningContentCatalogRows } from '../lib/learningContentCatalog.js'
import {
  VOCAB_CATALOG_ACTIVITY_OPTIONS,
  vocabularyCatalogRecordedRows,
  vocabularyCatalogRemainingRows,
  vocabularyCatalogResultForDirection,
} from '../lib/vocabCatalog.js'
import { Button, cx } from './ui.jsx'
import {
  CatalogRecordCounts,
  LearningRecordRow,
  VOCABULARY_HISTORY_ACTIVITY_META,
} from './VocabularyHistoryRow.jsx'
import { LoadMoreButton } from './LoadMoreButton.jsx'
import { useStudyDock } from './WordBookSlot.jsx'
import { useVerticalText } from '../lib/verticalText.js'
import { registerCatalogRecordList } from '../lib/studyDock.js'
import { CatalogListStudySwitch, useCatalogStudy } from './CatalogStudySwitch.jsx'
import { catalogStudyKnows } from '../lib/catalogStudy.js'
import { useRowCallback } from '../lib/useRowCallback.js'
import { useProgressiveCount } from '../lib/useProgressiveCount.js'
import { CatalogWordBookSelect, useCatalogWordBookSelection } from './CatalogWordBookSelect.jsx'
import { playMarkSound } from '../lib/soundEffects.js'
import { useMarkSoundReady } from '../lib/useMarkSoundReady.js'

const DEFAULT_PAGE_SIZE = 80
const NO_ROWS = new Set()

// 一覧の見え方（学習とテストの切替・スワイプで隠した行・表示件数）は画面の params に置き、
// 行から別の画面へ移って戻ったときも同じ行が同じ所に出るようにする。
const readListState = (value) => ({
  activity: value?.activity === 'test' ? 'test' : 'memory',
  dismissed: {
    memory: value?.dismissed?.memory instanceof Set ? value.dismissed.memory : NO_ROWS,
    test: value?.dismissed?.test instanceof Set ? value.dismissed.test : NO_ROWS,
  },
  shown: typeof value?.shown?.key === 'string' && Number.isInteger(value.shown.count) ? value.shown : null,
})

// 表示件数を続けて使えるのは、同じ一覧（学習とテストの切替・項目・1回に出す数が同じ）のときだけ。
const pagingKeyFor = (activity, itemKey, pageSize) => {
  let hash = 0
  for (let index = 0; index < itemKey.length; index++) hash = (hash * 31 + itemKey.charCodeAt(index)) | 0
  return `${activity}:${pageSize}:${itemKey.length}:${hash}`
}

/**
 * 各教材の通常画面に置く、学習・テスト記録用の共通一覧。
 * 一覧用の一時状態だけをここで持ち、結果は既存の教材別SRSへ保存する。
 */
// 一覧のタブと件数の行を、スクロールしても見えるように、同じスクロールの中の見出し（上に貼りつく header）の下へ貼りつける。
// 見出しの高さは画面ごとに違い、文字の大きさで変わるので、測って合わせる。見出しがなければ上端に貼りつく。
function useStickyBelowHeader(ref) {
  const [top, setTop] = useState(0)
  useEffect(() => {
    const element = ref.current
    if (!element) return undefined
    let scroller = element.parentElement
    while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement
    const header = [...(scroller ?? document).querySelectorAll('header')]
      .find((candidate) => !candidate.contains(element) && getComputedStyle(candidate).position === 'sticky')
    if (!header) {
      setTop(0)
      return undefined
    }
    const measure = () => setTop(header.getBoundingClientRect().height)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(header)
    return () => observer.disconnect()
  }, [ref])
  return top
}

export function NormalLearningRecordList({
  entryId,
  contentId,
  items = [],
  unit,
  pageSize = DEFAULT_PAGE_SIZE,
  onOpen,
  openLabel = '説明を見る',
  openHint = '説明',
  titleLanguage = 'ja',
  // 行の中へ一行だけ足す補足。語源のように、一覧のまま確かめたい情報を返す。
  noteFor,
  // 行の見出しの行に足す印（押せないもの）と、カードの右下に置くボタンを返す。
  badgeFor,
  actionsFor,
  // 右上に置くボタンのぶん見出しの右に空ける幅（ボタンが2つなら pr-24）。
  actionsSpace,
  renderAfter,
  // renderAfter の中身が「項目」とこの値だけで決まるときに渡す。同じなら前の中身を使い、行の下を描き直さない
  // （漢文の振り仮名つきの文を、1回記録するたびに全行作り直していたため、2026-12-09）。
  afterKey,
  emptyMessage,
  className = '',
}) {
  const reviewLearningContent = useStore((state) => state.reviewLearningContent)
  const progressState = useStore(useShallow(selectProgressState))
  const [listState, setListState] = useScreenParam(`recordList:${entryId}`, readListState)
  const { activity, dismissed: dismissedByActivity } = listState
  const [message, setMessage] = useState('')
  // 縦書きの一覧（国語）は横に送るので、行は上下に払う。
  const vertical = useVerticalText()
  const stickyRef = useRef(null)
  const stickyTop = useStickyBelowHeader(stickyRef)
  // 一覧を確認の画面（CatalogTools がある画面）では、切替・案内・件数を画面下部の枠の「一覧」へ描く（2026-12-08）。
  const dock = useStudyDock()
  useLayoutEffect(() => registerCatalogRecordList(), [])
  const docked = Boolean(dock.catalogTools && dock.catalogStatusSlot && dock.catalogTabsSlot)
  // 一覧を作った時刻。「再表示」で今の時刻に取り直す。
  const [now, setNow] = useState(() => Date.now())
  const content = findLearningContent(contentId)
  const normalizedItems = Array.isArray(items) ? items : []
  const itemKey = normalizedItems.map((item) => item?.id ?? item).join('\u001f')
  const itemUnit = unit ?? content?.unit ?? '項目'

  const rows = useMemo(() => {
    if (!content) return []
    const itemById = new Map(content.items.map((item) => [item.id, item]))
    // ID指定は教材の母集団から引く。長文ごとの固有表現のように母集団へ載らない
    // 項目も、同じ教材のSRSへ同じ形で記録するため、そのまま一覧へ通す。
    const selectedItems = normalizedItems
      .map((item) => typeof item === 'string' ? itemById.get(item) : item)
      .filter((item) => item?.id)
    const rowById = new Map(
      learningContentCatalogRows(
        { ...content, items: selectedItems },
        progressState,
        { now },
      ).map((row) => [row.id, row]),
    )
    return selectedItems
      .map((item) => rowById.get(item.id))
      .filter(Boolean)
  // itemKey is the stable identity and order of the caller's current filtered list.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, itemKey, now, progressState])

  const recordedMemory = vocabularyCatalogRecordedRows(rows, 'memory').length
  const recordedTest = vocabularyCatalogRecordedRows(rows, 'test').length
  const dismissedIds = dismissedByActivity[activity] ?? NO_ROWS
  const remainingRows = vocabularyCatalogRemainingRows(rows, dismissedIds)
  const pagingKey = pagingKeyFor(activity, itemKey, pageSize)
  const visible = listState.shown?.key === pagingKey ? listState.shown.count : pageSize
  const visibleRows = remainingRows.slice(0, visible)
  // 次の行を足すときは、1コマに20行ずつ描き足す（一度に80行描くとスクロールが止まる、lib/useProgressiveCount.js）。
  const drawnCount = useProgressiveCount(visibleRows.length)
  const activityMeta = VOCABULARY_HISTORY_ACTIVITY_META[activity]
    ?? VOCABULARY_HISTORY_ACTIVITY_META.memory

  useEffect(() => {
    setMessage('')
  }, [activity, entryId, itemKey, pageSize])

  // 行を押す・下部の「暗記」で、この一覧の並び（隠した行を除く）を暗記の画面で開く（lib/catalogStudy.js）。
  // 戻ったら、暗記で答えた項目を学習の一覧から隠し、見ていたカードの行まで表示件数を足す。
  const study = useCatalogStudy({
    contentId,
    listKey: `record:${entryId}`,
    ids: remainingRows.map((row) => row.id),
    onSettled: ({ answered, focusId }) => {
      const focusIndex = remainingRows.findIndex((row) => row.id === focusId)
      setListState((current) => {
        const next = new Set(current.dismissed.memory)
        for (const id of answered) next.add(id)
        const needed = focusIndex >= 0 ? Math.ceil((focusIndex + 1) / pageSize) * pageSize : 0
        return {
          ...current,
          dismissed: { ...current.dismissed, memory: next },
          shown: needed > visible ? { key: pagingKey, count: needed } : current.shown,
        }
      })
      if (answered.length) setMessage(`暗記で答えた${answered.length.toLocaleString('ja-JP')}${itemUnit}を学習の一覧から隠しました。`)
    },
  })

  // 一覧を確認の画面では、下部の「選ぶ」で項目を選び、登録先の単語帳へまとめて入れる（2026-12-15）。
  // 全選択は、いま一覧に出る行（隠した行を除く）の全部。
  const selection = useCatalogWordBookSelection({ contentId, ids: remainingRows.map((row) => row.id) })
  const selecting = docked && selection.selecting

  const afterCache = useRef(new WeakMap())
  const afterFor = (row) => {
    if (afterKey === undefined) return renderAfter(row.item, row)
    const cached = afterCache.current.get(row.item)
    if (cached && cached.key === afterKey) return cached.element
    const element = renderAfter(row.item, row)
    afterCache.current.set(row.item, { key: afterKey, element })
    return element
  }

  // 行に渡す操作は、行ごとに変わらない関数にする（行の memo が効くように、lib/useRowCallback.js）。
  // 呼ばれるのは描き終えたあとなので、下で作る swipeRow を使える。
  useMarkSoundReady()
  const swipeFor = useRowCallback((row, direction) => swipeRow(row, direction))
  const openFor = useRowCallback((row) => {
    if (selecting) {
      selection.toggle(row.id)
      return
    }
    if (study.open(row.id)) return
    if (typeof onOpen === 'function') onOpen(row.item, row)
  })

  if (!content) return null

  const swipeRow = (row, direction) => {
    const result = vocabularyCatalogResultForDirection(activity, direction)
    if (!result || !reviewLearningContent(contentId, row.id, result)) return
    playMarkSound(result)
    const label = direction === 'left' ? activityMeta.leftLabel : activityMeta.rightLabel
    setListState((current) => {
      const next = new Set(current.dismissed[activity])
      next.add(row.id)
      return { ...current, dismissed: { ...current.dismissed, [activity]: next } }
    })
    setMessage(`${row.title}を「${label}」として記録しました。`)
  }

  const restoreRows = () => {
    setListState((current) => ({
      ...current,
      dismissed: { ...current.dismissed, [activity]: NO_ROWS },
      shown: null,
    }))
    setMessage(`スワイプで隠した${itemUnit}を${activity === 'test' ? 'テスト' : '学習'}の一覧へ戻しました。`)
  }

  // 再表示：学習とテストの切替はそのままに、いまの記録と時刻で一覧を作り直す。隠した行も戻す（2026-12-17）。
  const refreshRows = () => {
    setNow(Date.now())
    setListState((current) => ({
      ...current,
      dismissed: { memory: NO_ROWS, test: NO_ROWS },
      shown: null,
    }))
    setMessage('同じ条件で、いまの記録の一覧を再表示しました。')
  }

  const activityTabs = (
    <div className="grid w-40 shrink-0 grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="一覧で記録する内容">
      {VOCAB_CATALOG_ACTIVITY_OPTIONS.map((option) => {
        const count = option.id === 'test' ? recordedTest : recordedMemory
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={activity === option.id}
            onClick={() => setListState((current) => ({ ...current, activity: option.id }))}
            className={cx(
              'min-h-11 rounded-lg px-1 text-xs font-extrabold',
              activity === option.id
                ? 'bg-white text-brand-700 shadow-sm'
                : 'text-ink/55 active:bg-white/70',
            )}
            aria-label={`${option.label}。済み${count.toLocaleString('ja-JP')}${itemUnit}、全${rows.length.toLocaleString('ja-JP')}${itemUnit}`}
            data-normal-learning-record-activity-tab={option.id}
          >
            {option.id === 'test' ? 'テスト' : '学習'}
          </button>
        )
      })}
    </div>
  )
  const swipeGuide = (
    <p
      className="shrink-0 whitespace-nowrap text-[10px] font-extrabold leading-tight text-brand-700"
      aria-label={`${vertical ? '上' : '左'}スワイプで${activityMeta.leftLabel}、${vertical ? '下' : '右'}スワイプで${activityMeta.rightLabel}`}
      data-normal-learning-record-swipe-guide
    >
      {/* 下部の「選ぶ」のぶん幅を空けるよう、左右の案内を2行に積む（2026-12-15）。 */}
              <span aria-hidden="true" className="block">{vertical ? '↑' : '←'} {activityMeta.leftLabel}</span>
              <span aria-hidden="true" className="block text-right">{activityMeta.rightLabel} {vertical ? '↓' : '→'}</span>
    </p>
  )
  // 数えるのは呼び出し側が絞り込んだ項目だけ。内訳はスワイプで記録するたびに動く。
  const recordCounts = (
    <CatalogRecordCounts
      rows={rows}
      activity={activity}
      remaining={remainingRows.length}
      unit={itemUnit}
      className={docked ? 'flex-1' : 'px-1'}
      compact={docked}
      data-normal-learning-record-counts
    />
  )

  return (
    <div
      className={cx('space-y-2.5', className)}
      data-normal-learning-record-list={entryId}
      data-normal-learning-record-content={contentId}
    >
      {docked ? (
        <>
          {createPortal(<>{recordCounts}{swipeGuide}</>, dock.catalogStatusSlot)}
          {createPortal(activityTabs, dock.catalogTabsSlot)}
          <CatalogListStudySwitch study={study} />
          <CatalogWordBookSelect selection={selection} unit={itemUnit} />
        </>
      ) : dock.catalogTools && typeof window !== 'undefined' ? null : (
        // タブと件数の行は、スクロールしても見えるように見出しの下へ貼りつける。数は記録のたびに変わる。
        // 一覧がこの下を通るので、背景のぼかしは付けない（iPhone でスクロールのたびに描き直して重くなる、2026-12-09）。
        <div
          ref={stickyRef}
          className="sticky z-10 -mx-1 space-y-2 bg-paper px-1 pb-1.5 pt-1"
          style={{ top: stickyTop }}
          data-normal-learning-record-sticky
        >
          {/* 1段目は学習・テストの切替とスワイプの案内、2段目は数と内訳。 */}
          <div className="flex items-center justify-between gap-2">
            {activityTabs}
            {swipeGuide}
          </div>
          {study.supported ? (
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">{recordCounts}</div>
              <CatalogListStudySwitch study={study} inline />
            </div>
          ) : recordCounts}
        </div>
      )}
      <p className="sr-only" aria-live="polite" data-normal-learning-record-message>{message}</p>

      <div className="space-y-2" data-normal-learning-record-rows>
        {visibleRows.slice(0, drawnCount).map((row) => (
          <div
            key={row.id}
            data-normal-learning-record-row-container={row.id}
            data-return-row={`${entryId}:${row.id}`}
          >
            <LearningRecordRow
              row={row}
              activity={activity}
              onSwipe={swipeFor(row)}
              // 暗記のある教材は、行を押すとその行から暗記を開く。教材にない項目（長文だけの表現など）は今の詳細のまま。
              onOpen={selecting || study.supported || typeof onOpen === 'function' ? openFor(row) : undefined}
              selecting={selecting}
              selected={selecting && selection.isSelected(row.id)}
              openLabel={catalogStudyKnows(contentId, row.id) ? `${row.title}から暗記する` : openLabel}
              openHint={catalogStudyKnows(contentId, row.id) ? '暗記' : openHint}
              titleLanguage={titleLanguage}
              textSource={contentId}
              note={typeof noteFor === 'function' ? noteFor(row.item, row) : ''}
              badge={typeof badgeFor === 'function' ? badgeFor(row.item, row) : null}
              actions={typeof actionsFor === 'function' ? actionsFor(row.item, row) : null}
              actionsSpace={actionsSpace}
            />
            {typeof renderAfter === 'function' && afterFor(row)}
          </div>
        ))}
      </div>

      {!visibleRows.length && (
        <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm font-bold text-ink/50">
          {rows.length
            ? `この一覧をすべて確認しました。同じ${content.label}をもう一度確認できます。`
            : emptyMessage ?? `表示できる${content.label}はありません。`}
        </p>
      )}

      <div className={dismissedIds.size ? 'grid grid-cols-2 gap-2' : ''}>
        {dismissedIds.size > 0 && (
          <Button
            full
            variant="secondary"
            onClick={restoreRows}
            data-normal-learning-record-restore
          >
            {`スワイプで隠した${dismissedIds.size.toLocaleString('ja-JP')}${itemUnit}を一覧へ戻す`}
          </Button>
        )}
        <Button
          full
          variant="secondary"
          onClick={refreshRows}
          aria-label="一覧を再表示"
          data-normal-learning-record-refresh
        >
          {'再表示（同じ条件で最新の状態）'}
        </Button>
      </div>

      {visible < remainingRows.length && (
        <LoadMoreButton
          count={visible}
          onMore={() => setListState((current) => ({
            ...current,
            shown: { key: pagingKey, count: Math.min(remainingRows.length, visible + pageSize) },
          }))}
        >
          さらに{Math.min(pageSize, remainingRows.length - visible).toLocaleString('ja-JP')}{itemUnit}を表示
        </LoadMoreButton>
      )}
    </div>
  )
}
