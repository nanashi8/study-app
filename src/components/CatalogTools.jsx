import { useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, ChevronUp, Close } from './Icons.jsx'
import { cx } from './ui.jsx'
import { useStudyDock } from './WordBookSlot.jsx'
import {
  registerCatalogTools,
  setCatalogStatusSlot,
  setCatalogSwitchSlot,
  setCatalogSelectBarSlot,
  setCatalogSelectButtonSlot,
  setCatalogTabsSlot,
} from '../lib/studyDock.js'

/**
 * 一覧を確認の操作をまとめる器（2026-12-08、画面下部の枠へ移した）。
 * 読み上げの再生パネルと同じく、画面下部の枠の「一覧」に2段で置く：
 *   1段目 … 絞り込んだ範囲の数と内訳（counts）とスワイプの案内（guide）。数がない一覧は、いまのしぼり込みの文
 *   2段目 … 記録の切替（tabs：学習／テスト、全一覧／学習項目／非表示）と「しぼり込み」ボタン
 * しぼり込み・並び替え・見方の切替（children）は、ボタンで枠のすぐ上に開く欄へ出す。一覧の上には何も残さず、画面を一覧へ渡す。
 * 学ぶ／一覧を確認の切替（viewTabs）は画面の行き来なので、一覧の上に置く。
 * 記録の一覧（NormalLearningRecordList）を使う画面は、その切替と件数を「一覧」の1段目・2段目の左へ描く。
 * 下部の枠のないサーバー描画（画面だけを描くテスト）では、一覧の上に同じ2段を置く。
 */
export function CatalogTools({
  open,
  onToggle,
  // 読み上げる名前と、上に開く欄の見出し。並び替えのない一覧は「しぼり込み」だけにする。
  label = 'しぼり込みと並び替え',
  summary = '',
  // しぼり込みが「すべて」でないときは、閉じていてもボタンの色で分かるようにする。
  narrowed = false,
  tabs,
  // 学ぶ／一覧を確認の切替。一覧の上に残す。
  viewTabs = null,
  // 絞り込んだ範囲の数（CatalogRecordCounts）。記録のたびに変わる数を、一覧をスクロールしても隠れない下部に置く。
  counts,
  // スワイプの案内（← 覚えた｜まだ →）。数の右に置く。
  guide,
  // 上に開く欄の中身どうしの間。
  toolsClassName = 'space-y-3',
  toggleProps,
  toolsProps,
  children,
}) {
  const dock = useStudyDock()
  useLayoutEffect(() => registerCatalogTools(), [])
  const docked = Boolean(dock.catalogSlot && dock.catalogSheetSlot)
  // 記録の一覧が切替と件数を描くときは、ここでは件数の代わりの文を出さない。
  const recordsFromList = Boolean(dock.catalogRecordLists)
  const action = open ? '閉じる' : '開く'
  const toggle = (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={summary ? `${label}を${action}。現在は${summary}` : `${label}を${action}`}
      className={cx(
        'learning-catalog-tools-toggle min-h-11 shrink-0 items-center justify-center gap-0.5 rounded-xl border px-2 text-[10px] font-extrabold text-brand-700 active:bg-brand-50',
        narrowed ? 'border-brand-300 bg-brand-50' : 'border-slate-300 bg-white',
      )}
      {...toggleProps}
    >
      <span>しぼり込み</span>
      {open ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
    </button>
  )
  const status = counts ?? (recordsFromList ? null : (
    <p className="truncate text-[11px] font-extrabold text-ink/50" data-catalog-tools-summary>
      {`表示中：${summary || 'すべて'}`}
    </p>
  ))

  // 下部の枠のない描き方（画面だけを描くテスト）では一覧の上に同じ2段を置く。ブラウザでは枠ができるのを待ち、上下に2つ描かない。
  if (!docked && typeof window !== 'undefined') return viewTabs
  if (!docked) {
    return (
      <>
        {viewTabs}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5" data-catalog-tools-status-row>
            <div className="min-w-0 flex-1">{status}</div>
            {guide}
          </div>
          <div className="flex items-center justify-between gap-1.5" data-catalog-tools-controls-row>
            {tabs}
            {toggle}
          </div>
        </div>
        <div className={cx(toolsClassName, !open && 'learning-catalog-tools-collapsible')} {...toolsProps}>
          {children}
        </div>
      </>
    )
  }

  return (
    <>
      {viewTabs}
      {createPortal(
        <section aria-label="一覧の表示としぼり込み" className="relative px-2 py-1" data-catalog-dock>
          {/* 1段目：絞り込んだ範囲の数と内訳、スワイプの案内。 */}
          <div className="mb-1 flex min-h-8 items-center gap-1.5" data-catalog-tools-status-row>
            <div ref={setCatalogStatusSlot} className="flex min-w-0 flex-1 items-center gap-1.5" data-catalog-dock-status>
              {status && <div className="min-w-0 flex-1">{status}</div>}
            </div>
            {guide}
            {/* 単語帳に入れるための「選ぶ」ボタン。単語帳に入る教材の一覧が描く（CatalogWordBookSelect.jsx）。 */}
            <div ref={setCatalogSelectButtonSlot} className="shrink-0 empty:hidden" data-catalog-dock-select-button />
          </div>
          {/* 2段目：記録の切替としぼり込みボタン。 */}
          <div className="flex min-h-11 items-center justify-between gap-1.5" data-catalog-tools-controls-row>
            <div ref={setCatalogTabsSlot} className="min-w-0 flex-1" data-catalog-dock-tabs>
              {tabs}
            </div>
            {/* 「一覧｜暗記」の切替。暗記のある教材の一覧が描く（CatalogStudySwitch.jsx）。 */}
            <div ref={setCatalogSwitchSlot} className="shrink-0 empty:hidden" data-catalog-dock-switch />
            {toggle}
          </div>
          {/* 選んでいるあいだ、2段の上に選択の操作を重ねる（CatalogWordBookSelect.jsx）。 */}
          <div ref={setCatalogSelectBarSlot} className="absolute inset-0 empty:hidden" data-catalog-dock-select-bar />
        </section>,
        dock.catalogSlot,
      )}
      {createPortal(
        <div
          className={cx(
            'max-h-[min(60dvh,30rem)] overflow-y-auto overscroll-contain rounded-t-2xl border-t border-brand-100 bg-paper px-3 pb-3 pt-2 shadow-[0_-12px_30px_-18px_rgba(15,23,42,0.55)]',
            !open && 'learning-catalog-tools-collapsible',
          )}
          // 開いて検索欄などを打つあいだ、下部の枠ごとキーボードのすぐ上に置く（lib/safeArea.js）。
          data-keyboard-actions={open || undefined}
          data-catalog-sheet
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-ink/60">{label}</p>
            <button
              type="button"
              onClick={onToggle}
              aria-label={`${label}を閉じる`}
              className="grid h-11 w-11 place-items-center rounded-full text-ink/50 active:bg-slate-100"
              data-catalog-sheet-close
            >
              <Close size={18} />
            </button>
          </div>
          <div className={toolsClassName} {...toolsProps}>
            {children}
          </div>
        </div>,
        dock.catalogSheetSlot,
      )}
    </>
  )
}
