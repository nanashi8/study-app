import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '../store/useStore.js'
import { selectProgressState } from '../lib/progressCode.js'
import {
  catalogStudyLaunch,
  catalogStudySupported,
  currentStudyCardId,
  firstVisibleRowId,
  noteCatalogStudyFocus,
  revealCatalogRow,
  settleCatalogStudy,
} from '../lib/catalogStudy.js'
import { useStudyDock } from './WordBookSlot.jsx'
import { cx } from './ui.jsx'

/** 画面下部の「一覧」に置く「一覧｜暗記」の切替。mode は今出している方。 */
export function CatalogStudySwitch({ mode, onChange, className = '' }) {
  return (
    <div
      className={cx('grid w-[5.5rem] shrink-0 grid-cols-2 gap-0.5 rounded-xl bg-slate-100 p-1', className)}
      role="tablist"
      aria-label="一覧と暗記の切り替え"
      data-catalog-study-switch={mode}
    >
      {[['list', '一覧'], ['study', '暗記']].map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={mode === id}
          onClick={() => {
            if (mode !== id) onChange(id)
          }}
          className={cx(
            'min-h-11 rounded-lg px-0.5 text-xs font-extrabold',
            mode === id ? 'bg-white text-brand-700 shadow-sm' : 'text-ink/55 active:bg-white/70',
          )}
          data-catalog-study-switch-option={id}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

/**
 * 一覧の部品から使う。行を押したとき・「暗記」に切り替えたときに暗記を開く open と、
 * 一覧へ戻ったときに答えた項目と見ていたカードを渡す onSettled（行を隠す・表示件数を足す）をつなぐ。
 * ids はいまの一覧の並び（しぼり込み後・隠した行を除く）。暗記のない教材では supported が false。
 */
export function useCatalogStudy({ contentId, listKey, ids, onSettled }) {
  const navigate = useStore((state) => state.navigate)
  const supported = catalogStudySupported(contentId)
  const settled = useRef(onSettled)
  settled.current = onSettled

  useEffect(() => {
    if (!supported) return
    const result = settleCatalogStudy(listKey, selectProgressState(useStore.getState()))
    if (!result) return
    settled.current?.(result)
    // 行を隠し・表示件数を足して描き直したあとに、見ていたカードの行を出す。
    requestAnimationFrame(() => revealCatalogRow(result.focusId))
  }, [listKey, supported])

  const open = (startId = firstVisibleRowId()) => {
    if (!supported) return false
    const { screen, params } = useStore.getState()
    const launch = catalogStudyLaunch({
      contentId,
      ids,
      startId,
      listKey,
      back: { screen, params },
      progressState: selectProgressState(useStore.getState()),
    })
    if (!launch) return false
    navigate(launch.screen, launch.params)
    return true
  }

  return { supported, open }
}

/**
 * 一覧の画面で「一覧｜暗記」を置く。画面下部の枠の「一覧」があればその2段目へ、なければ（長文の準備など）
 * inline で渡した場所に描く。
 */
export function CatalogListStudySwitch({ study, inline = false }) {
  const dock = useStudyDock()
  if (!study.supported) return null
  const control = <CatalogStudySwitch mode="list" onChange={() => study.open()} />
  if (inline) return control
  return dock.catalogSwitchSlot ? createPortal(control, dock.catalogSwitchSlot) : null
}

/** 一覧から開いた暗記の画面で、画面下部の「一覧」に出す切替。「一覧」で見ていたカードを控えて一覧へ戻る。 */
export function CatalogStudyReturnSwitch({ catalogStudy }) {
  const back = useStore((state) => state.back)
  return (
    <section aria-label="一覧と暗記の切り替え" className="flex min-h-11 items-center gap-2 px-2 py-1" data-catalog-study-dock>
      <p className="min-w-0 flex-1 truncate text-[11px] font-extrabold text-ink/50">一覧から開いた暗記</p>
      <CatalogStudySwitch
        mode="study"
        onChange={() => {
          noteCatalogStudyFocus(catalogStudy.listKey, currentStudyCardId())
          back()
        }}
      />
    </section>
  )
}
