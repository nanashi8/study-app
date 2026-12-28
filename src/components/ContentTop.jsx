import { Children, cloneElement, isValidElement, lazy, Suspense, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { importWithRetry } from '../lib/appRecovery.js'
import { countNotebookSetsWithDomain } from '../lib/learningNotebook.js'

// 単語帳の窓は全教材の単語帳を引き当てるので（英単語の辞書などを使う）、押して開いたときに読む。
// 各アプリのホームが静的に読むと、漢文・数学のホームでも英単語の辞書を読んでいた（2026-12-17）。
const WordBookStudySheet = lazy(() =>
  importWithRetry(() => import('./WordListSheet.jsx')).then((module) => ({ default: module.WordBookStudySheet })))
import { cx } from './ui.jsx'
import { Cards, Check, ChevronRight, Refresh } from './Icons.jsx'

// 各コンテンツのトップの上部。英語アプリの単語画面と同じ並び
//（「今日の学習」の1枚 → 級・分野のほかの選び方の入口 → 級・分野のカード）で、どのコンテンツも同じ形にそろえる。

/** 「今日の学習」の1枚。今日すること（復習や、先に固める案内）を行で並べる。 */
export function TodayCard({ children, className = '', ...props }) {
  return (
    <section
      aria-label="今日の学習"
      className={cx(
        'divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-card',
        className,
      )}
      {...props}
    >
      {children}
    </section>
  )
}

/** 「今日の学習」の1行。復習も、先に固める案内も同じ形で並べる。 */
export function TodayRow({ icon, iconClassName = '', iconStyle, title, detail, detailClassName = 'text-ink/55', ...props }) {
  // 2文の案内は文の切れ目（。）で折り返し、「あ／と352語」のように語の途中で行を割らない。
  // 1文が1行に収まらない狭い画面では、対応するブラウザで文節の切れ目を選ぶ（auto-phrase）。
  const sentences = String(detail).split(/(?<=。)/)
  return (
    <button
      type="button"
      className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors active:bg-slate-50 disabled:cursor-default disabled:opacity-50"
      {...props}
    >
      <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-xl', iconClassName)} style={iconStyle}>
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <strong className="block text-sm font-extrabold text-ink">{title}</strong>
        <span className={cx('mt-0.5 block text-[11px] font-bold leading-snug [word-break:auto-phrase]', detailClassName)}>
          {sentences.map((sentence, index) => <span key={index} className="inline-block">{sentence}</span>)}
        </span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-ink/25" />
    </button>
  )
}

/**
 * 復習の行。今日の復習があれば「今日の復習」、学んだけれど今日の分がなければ「復習日より前に練習」、
 * まだ何も学んでいなければ押せない「復習」を出す。unit は数え方（語・項目・問など）。
 */
export function ReviewTodayRow({ state, due = 0, nextInDays = Infinity, unit = '語', onStart, ...props }) {
  const complete = state === 'complete'
  const label = state === 'due' ? '今日の復習' : complete ? '復習日より前に練習' : '復習'
  const timing = state === 'due'
    ? `${due}${unit}を今日復習`
    : complete
      ? nextInDays === 1
        ? '次の復習日は明日'
        : Number.isFinite(nextInDays)
          ? `次の復習日まであと${nextInDays}日`
          : `学習済みの${unit}を確認`
      : '学習後に表示'
  return (
    <TodayRow
      disabled={state === 'empty'}
      onClick={onStart}
      aria-label={`${label}。${timing}`}
      data-review-state={state}
      icon={complete ? <Check size={20} /> : <Refresh size={20} />}
      iconClassName={complete ? 'bg-emerald-100 text-emerald-600' : 'bg-hint/20 text-amber-600'}
      title={label}
      detail={timing}
      detailClassName={state === 'due' ? 'text-amber-700' : complete ? 'text-emerald-700' : 'text-ink/50'}
      {...props}
    />
  )
}

/**
 * 級・分野のほかの選び方の入口を、同じ大きさ・同じ形でそろえて並べる。1つだけなら横長の1行にする。
 * 単語帳の入口は、その教材の項目が入った単語帳があるときだけ並べる（2026-12-28）。
 */
export function ChooserTiles({ children, className = '', ...props }) {
  const sets = useStore((state) => state.learningNotebook.sets)
  // 単語帳の窓を開いている間は、窓の中で最後の項目を外しても、窓ごと消えないように入口を残す。
  const [openDomain, setOpenDomain] = useState(null)
  const tiles = Children.toArray(children)
    .filter(isValidElement)
    .filter((tile) => tile.type !== WordBookTile
      || openDomain === tile.props.domain
      || countNotebookSetsWithDomain(sets, tile.props.domain) > 0)
    .map((tile) => (tile.type === WordBookTile
      ? cloneElement(tile, { onOpenChange: (open) => setOpenDomain(open ? tile.props.domain : null) })
      : tile))
  if (!tiles.length) return null
  // 4枚は1段に収まらないので、2枚ずつ2段に並べる。
  const columns = tiles.length === 3 ? 'grid-cols-3' : tiles.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
  return (
    <div className={cx('grid gap-2', columns, className)} {...props}>
      {tiles.length === 1 ? cloneElement(tiles[0], { wide: true }) : tiles}
    </div>
  )
}

/** 選び方の入口1つ。下の数だけが中身を表す。 */
export function ChooserTile({ icon, iconClassName, label, children, wide = false, ...props }) {
  if (wide) {
    return (
      <button
        type="button"
        className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-slate-200/70 bg-white px-3.5 py-2.5 text-left shadow-card transition-colors active:bg-brand-50"
        {...props}
      >
        <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-xl', iconClassName)}>{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-extrabold text-ink">{label}</span>
          <span className="block text-[11px] font-bold text-ink/50">{children}</span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-ink/25" />
      </button>
    )
  }
  return (
    <button
      type="button"
      className="flex min-w-0 flex-col items-center rounded-2xl border border-slate-200/70 bg-white px-1 pb-2.5 pt-3 text-center shadow-card transition-colors active:bg-brand-50"
      {...props}
    >
      <span className={cx('grid h-9 w-9 place-items-center rounded-xl', iconClassName)}>{icon}</span>
      <span className="mt-1.5 text-sm font-extrabold text-ink">{label}</span>
      <span className="text-[11px] font-bold text-ink/50">{children}</span>
    </button>
  )
}

/**
 * 単語帳の入口。押すと、その教材（domain）を冊ごとに暗記・テストする単語帳の窓を開く。
 * 数は、その教材の項目が入った単語帳の冊数。0冊のときは ChooserTiles が入口ごと出さない。
 */
export function WordBookTile({ domain, returnTo, onOpenChange, ...props }) {
  const [open, setOpen] = useState(false)
  // 一度開いたら置いたままにして、閉じる動きを残す。
  const [opened, setOpened] = useState(false)
  const count = useStore((state) => countNotebookSetsWithDomain(state.learningNotebook.sets, domain))
  return (
    <>
      <ChooserTile
        onClick={() => {
          setOpened(true)
          setOpen(true)
          onOpenChange?.(true)
        }}
        aria-haspopup="dialog"
        aria-label={`単語帳を選んで学ぶ。${count}冊`}
        data-content-word-books={domain}
        icon={<Cards size={19} />}
        iconClassName="bg-sky-100 text-sky-600"
        label="単語帳"
        {...props}
      >
        {count}冊
      </ChooserTile>
      {opened && (
        <Suspense fallback={null}>
          <WordBookStudySheet
            open={open}
            onClose={() => {
              setOpen(false)
              onOpenChange?.(false)
            }}
            domain={domain}
            returnTo={returnTo}
          />
        </Suspense>
      )}
    </>
  )
}
