import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '../store/useStore.js'
import { catalogNotebookDomain, catalogWordBookRefs } from '../lib/catalogWordBook.js'
import { wordBookSlotNotice, wordBookSlotStatus } from '../lib/wordBookSlot.js'
import { announceWordBook, openWordBookSettings, registerWordBookButton } from '../lib/studyDock.js'
import { useStudyDock } from './WordBookSlot.jsx'
import { cx } from './ui.jsx'

// 一覧を確認で項目を選び、画面下部の「一覧」から登録先の単語帳（はじめは「マイ単語」）へまとめて入れる
// （2026-12-15、requests/2026-12-15-catalog-select-word-book.json）。
//   ・「一覧」の1段目の右の「選ぶ」で選択モード。そのあいだ行を押すと選ぶ・外す（暗記は開かず、スワイプの記録もしない）
//   ・選択モードの「一覧」は、選択中の数・登録先の空き・全選択・全解除・単語帳に入れる・やめる
//   ・全選択は、いまのしぼり込みで一覧に出る行（隠した行を除く）の全部。まだ描いていない行も選ぶ
//   ・入れたら選択モードを抜ける。入っていない項目が空きより多いときは1つも入れずに知らせ、選んだまま残す
//   ・「外す」は、選んだ項目のうち登録先に入っているものを外す（入っているものがなければ押せない。2026-12-15、
//     requests/2026-12-15-word-book-remove.json）。単語帳の一覧から開いたときは、その単語帳が登録先になっている
// もとから行を押すと選ぶ教材の一覧（英文法など、LearningContentCatalog）は、その選択をそのまま使い（selected・setSelected を渡す）、
// 1つ以上選んでいるあいだ同じ操作を出す。
const count = (value) => value.toLocaleString('ja-JP')
// 下部の枠が単語帳の知らせを前に出す時間（SpeechConsole.jsx の BOOK_NOTICE_MS）より少し長く。
const NOTICE_HOLD_MS = 4500

export function useCatalogWordBookSelection({ contentId, ids = [], selected: givenSelected, setSelected: givenSetSelected }) {
  const supported = Boolean(catalogNotebookDomain(contentId))
  const always = Boolean(givenSetSelected)
  // 選択モードは教材ごとに持つ（一覧の画面のまま教材を替えたら、ふつうの一覧に戻る）。
  const [modeFor, setModeFor] = useState(null)
  const mode = modeFor === contentId
  const [ownSelected, setOwnSelected] = useState(() => new Set())
  const selected = always ? givenSelected : ownSelected
  const setSelected = always ? givenSetSelected : setOwnSelected
  const idKey = ids.join('\u001f')
  // 選択中に数えるのは、いまの一覧に出ている項目だけ（しぼり込みを変えたら、外れた項目は数えず入れない）。
  const chosenIds = useMemo(
    () => ids.filter((id) => selected.has(id)),
    // idKey は ids の中身と並び。
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [idKey, selected],
  )
  const selecting = supported && (always || mode)
  const active = supported && (always ? chosenIds.length > 0 : mode)
  return {
    supported,
    always,
    selecting,
    active,
    contentId,
    ids,
    chosenIds,
    isSelected: (id) => selected.has(id),
    toggle: (id) => setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    }),
    start: () => {
      setOwnSelected(new Set())
      setModeFor(contentId)
    },
    stop: () => {
      setModeFor(null)
      setSelected(new Set())
    },
    selectAll: () => setSelected((current) => new Set([...current, ...ids])),
    clear: () => setSelected(new Set()),
  }
}

/**
 * 画面下部の「一覧」に、選ぶボタン（選んでいないとき）と選択の操作（選んでいるとき）を描く。
 * unit は項目の数え方（語・項目・問など）。
 */
export function CatalogWordBookSelect({ selection, unit = '項目' }) {
  const dock = useStudyDock()
  const { supported, active, always, chosenIds, ids, contentId } = selection
  // 選んでいるあいだと、入れた結果を知らせるあいだ（下部の枠が「単語帳」を前に出す4秒）は、下部に「単語帳」を出す。
  // 登録先の切り替えと結果の知らせはそこにある。いつも出すと左に切り替えの列が入り、「一覧」の2段が狭くなる。
  const [holding, setHolding] = useState(0)
  useEffect(() => {
    if (!holding) return undefined
    const timer = setTimeout(() => setHolding(0), NOTICE_HOLD_MS)
    return () => clearTimeout(timer)
  }, [holding])
  const showBook = supported && (active || holding > 0)
  useEffect(() => (showBook ? registerWordBookButton() : undefined), [showBook])
  const refs = useMemo(() => catalogWordBookRefs(contentId, chosenIds), [contentId, chosenIds])
  const notebook = useStore((store) => store.learningNotebook)
  const status = useMemo(() => wordBookSlotStatus(notebook, refs), [notebook, refs])
  const bookTitle = status.book?.title ?? ''
  if (!supported) return null

  const add = () => {
    const result = useStore.getState().addToWordBookSlot(refs)
    const notice = wordBookSlotNotice(result, { refs })
    setHolding((current) => current + 1)
    if (result.action === 'add' || result.action === 'present') {
      announceWordBook(notice, 'ok')
      selection.stop()
      return
    }
    if (result.action === 'none') return
    announceWordBook(notice, 'warn')
    // 単語帳がないときは設定を開き、作った冊へそのまま入れる。空きが足りないときは選んだまま残し、登録先を替えられるようにする。
    if (result.action === 'noBook') openWordBookSettings({ refs, label: '' })
  }

  const button = !active && dock.catalogSelectButtonSlot && createPortal(
    <button
      type="button"
      onClick={always ? selection.selectAll : selection.start}
      disabled={always && !ids.length}
      aria-label={always
        ? `表示中の${count(ids.length)}${unit}を全部選んで単語帳に入れる`
        : '単語帳に入れる項目を選ぶ'}
      className="min-h-9 rounded-xl border border-brand-300 bg-brand-50 px-2.5 text-[11px] font-extrabold text-brand-700 active:bg-brand-100 disabled:opacity-45"
      data-catalog-select-start
    >
      {always ? '全選択' : '選ぶ'}
    </button>,
    dock.catalogSelectButtonSlot,
  )

  const remove = () => {
    const result = useStore.getState().removeFromWordBookSlot(refs)
    if (result.action === 'none') return
    setHolding((current) => current + 1)
    announceWordBook(wordBookSlotNotice(result, { refs }), result.action === 'remove' ? 'ok' : 'warn')
    if (result.action === 'remove') selection.stop()
  }

  const missing = status.refs.length - status.present
  const over = Boolean(status.book) && missing > status.room
  const bar = active && dock.catalogSelectBarSlot && createPortal(
    <div
      role="group"
      aria-label="単語帳に入れる項目を選ぶ"
      className="flex h-full flex-col justify-center gap-1 bg-white px-2 py-1"
      data-catalog-select-bar
    >
      <div className="flex min-h-8 items-center gap-1.5">
        <p className="min-w-0 flex-1 truncate text-[11px] font-extrabold text-ink/70" aria-live="polite" data-catalog-select-count>
          {`選択中 ${count(chosenIds.length)}${unit}`}
          <span className={cx('ml-1.5', over ? 'text-rose-700' : 'text-ink/50')} data-catalog-select-room={status.book ? status.room : ''}>
            {status.book ? `空き ${count(status.room)}` : '単語帳なし'}
          </span>
        </p>
        <button
          type="button"
          onClick={selection.selectAll}
          disabled={chosenIds.length === ids.length}
          aria-label={`表示中の${count(ids.length)}${unit}を全部選ぶ`}
          className="min-h-8 shrink-0 rounded-lg border border-slate-300 bg-white px-2 text-[11px] font-extrabold text-brand-700 active:bg-brand-50 disabled:text-ink/35"
          data-catalog-select-all
        >
          全選択
        </button>
        <button
          type="button"
          onClick={selection.clear}
          disabled={!chosenIds.length}
          aria-label="選んだ項目を全部外す"
          className="min-h-8 shrink-0 rounded-lg border border-slate-300 bg-white px-2 text-[11px] font-extrabold text-brand-700 active:bg-brand-50 disabled:text-ink/35"
          data-catalog-select-clear
        >
          全解除
        </button>
      </div>
      <div className="flex min-h-11 items-center gap-1.5">
        <button
          type="button"
          onClick={add}
          disabled={!chosenIds.length}
          aria-label={bookTitle
            ? `選んだ${count(chosenIds.length)}${unit}を単語帳「${bookTitle}」に入れる`
            : `選んだ${count(chosenIds.length)}${unit}を入れる単語帳を作る`}
          className="min-h-11 min-w-0 flex-1 truncate rounded-xl bg-brand-600 px-2 text-xs font-extrabold text-white active:bg-brand-700 disabled:bg-slate-200 disabled:text-ink/40"
          data-catalog-select-add
        >
          {bookTitle ? `「${bookTitle}」に入れる` : '単語帳に入れる'}
        </button>
        <button
          type="button"
          onClick={remove}
          disabled={!status.present}
          aria-label={bookTitle
            ? `選んだうち単語帳「${bookTitle}」に入っている${count(status.present)}${unit}を外す`
            : '単語帳から外す'}
          className="min-h-11 shrink-0 rounded-xl border border-rose-300 bg-white px-2.5 text-xs font-extrabold text-rose-700 active:bg-rose-50 disabled:border-slate-200 disabled:text-ink/35"
          data-catalog-select-remove={status.present}
        >
          {status.present ? `外す ${count(status.present)}` : '外す'}
        </button>
        {!always && (
          <button
            type="button"
            onClick={selection.stop}
            aria-label="選ぶのをやめる"
            className="min-h-11 shrink-0 rounded-xl border border-slate-300 bg-white px-3 text-xs font-extrabold text-ink/60 active:bg-slate-100"
            data-catalog-select-stop
          >
            やめる
          </button>
        )}
      </div>
    </div>,
    dock.catalogSelectBarSlot,
  )

  return (
    <>
      {button}
      {bar}
    </>
  )
}
