import { memo, useMemo, useRef, useState } from 'react'
import { cx } from './ui.jsx'
import { learningContentCatalogSwipeSide } from '../lib/learningContentCatalogSwipe.js'
import { useHorizontalSwipe } from './useHorizontalSwipe.js'
import { useVerticalText } from '../lib/verticalText.js'
import { MeaningText } from './MeaningText.jsx'
import { SubjectSourceText } from './SubjectText.jsx'
import { SpeakButton } from './SpeakButton.jsx'
import { ChevronRight } from './Icons.jsx'
import { VOCAB_CATALOG_STATUS_COUNT_KEYS, vocabularyCatalogStatusCounts } from '../lib/vocabCatalog.js'
import { catalogRowOrigin } from '../lib/catalogRowOrigin.js'

const SWIPE_PREVIEW_MAX_DISTANCE = 88

export const VOCABULARY_HISTORY_ACTIVITY_META = Object.freeze({
  memory: {
    leftLabel: '覚えた',
    rightLabel: 'まだ',
    leftClassName: 'bg-emerald-600',
    rightClassName: 'bg-rose-500',
    empty: '表示できる語彙はありません。',
  },
  test: {
    leftLabel: '正解',
    rightLabel: '不正解',
    leftClassName: 'bg-emerald-600',
    rightClassName: 'bg-rose-500',
    empty: '表示できる語彙はありません。',
  },
})

// 横に引いている間だけ行を動かす。動かしていない行に transform（translate3d）を付けると、
// iPhone の Safari が行ごとに描画の層を作り（表示中の80行で160枚ほど）、一覧のスクロールが重くカクついた（2026-12-09）。
// 縦書きの一覧（国語）では、上下に動かす。
export const swipeStyle = (offset, vertical = false) => (offset ? { transform: vertical ? `translate3d(0, ${offset}px, 0)` : `translate3d(${offset}px, 0, 0)` } : undefined)

const RESULT_META = Object.freeze({
  unlearned: { label: '学習前', symbol: '−', className: 'bg-slate-100 text-slate-500' },
  learned: { label: '覚えた', symbol: '✓', className: 'bg-emerald-50 text-emerald-700' },
  reviewing: { label: 'まだ', symbol: '↺', className: 'bg-rose-50 text-rose-700' },
  unanswered: { label: 'テスト前', symbol: '−', className: 'bg-slate-100 text-slate-500' },
  correct: { label: '正解', symbol: '✓', className: 'bg-emerald-50 text-emerald-700' },
  incorrect: { label: '不正解', symbol: '×', className: 'bg-rose-50 text-rose-700' },
})

// 一覧の件数の行。母数は絞り込んだあとの行だけで、学習は覚えた・まだ・学習前、テストは正解・不正解・テスト前の内訳を出す。
// 行は記録のたびに作り直されるので、スワイプで記録するとその場で数が動く。
/** 件数の行の頭に付ける絞り込みの条件。条件がなければ「全」、あれば「条件・条件：」。 */
export function narrowedScope(parts) {
  const shown = parts.filter(Boolean)
  return shown.length ? `${shown.join('・')}：` : '全'
}

export function CatalogRecordCounts({
  rows,
  activity,
  remaining,
  unit,
  // 絞り込みの条件（「分野名・」など）。絞り込んでいないときは空。
  scope = '',
  // しぼり込みボタンの左に置くとき。字を詰め、内訳を1行に収める。
  compact = false,
  className = '',
  ...rest
}) {
  const summary = vocabularyCatalogStatusCounts(rows, activity)
  const parts = VOCAB_CATALOG_STATUS_COUNT_KEYS[summary.activity].map((key) => ({
    key,
    ...RESULT_META[key],
    count: summary.counts[key],
  }))
  const format = (count) => count.toLocaleString('ja-JP')
  return (
    <div className={cx('min-w-0', className)} aria-live="polite" data-catalog-record-counts={summary.activity} {...rest}>
      <p className={cx('font-extrabold text-ink/50', compact ? 'text-[11px] leading-tight' : 'text-xs')} data-catalog-record-counts-total>
        {scope}
        {/* 数と単位は1つのまとまりで折り返さない（条件の文が長くても「4」と「語」を分けない）。 */}
        <span className="whitespace-nowrap">{`${format(summary.total)}${unit}・残り${format(remaining)}${unit}`}</span>
      </p>
      <p className={cx('mt-1 flex gap-1', compact ? 'flex-nowrap' : 'flex-wrap')}>
        {parts.map((part) => (
          <span
            key={part.key}
            className={cx(
              'inline-flex items-center gap-1 whitespace-nowrap rounded-full py-0.5 font-extrabold tabular-nums',
              compact ? 'px-1.5 text-[10px]' : 'px-2 text-[11px]',
              part.className,
            )}
            data-catalog-record-count={part.key}
          >
            <span aria-hidden="true">{part.symbol}</span>
            {`${part.label} ${format(part.count)}`}
          </span>
        ))}
      </p>
    </div>
  )
}

const ACTIVITY_DATE_FORMATTER = new Intl.DateTimeFormat('ja-JP', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
})

// 縦書きの一覧（国語）では「2026年12月29日」と書く（「/」で区切ると、縦では1つの日付に見えない）。
const VERTICAL_DATE_FORMATTER = new Intl.DateTimeFormat('ja-JP', { dateStyle: 'long' })

const activityDate = (timestamp, recorded, vertical = false) => (
  Number.isFinite(timestamp)
    ? (vertical ? VERTICAL_DATE_FORMATTER : ACTIVITY_DATE_FORMATTER).format(new Date(timestamp))
    : recorded ? '記録あり' : 'なし'
)

const rowWord = (row) => row.word ?? row.item ?? {}

const rowResult = (row, activity) => (
  activity === 'test'
    ? RESULT_META[row.testStatus] ?? RESULT_META.unanswered
    : RESULT_META[row.memoryStatus] ?? RESULT_META.unlearned
)

// 一覧の行。中身（row）と操作が変わらなければ描き直さない（memo、2026-12-09）。
// 1回記録するたびに表示中の全行（80行）を描き直していたため。操作は useRowCallback で行ごとに変わらない関数にして渡す。
// 見出しのふりがな（国語の語彙。漢字のまとまりごとに読みを上に出す。12-11）。
function TitleRuby({ segments }) {
  return segments.map((segment, index) => (
    segment.reading ? (
      <ruby key={index} className="kokugo-title-ruby" data-title-ruby>
        {segment.text}
        <rp>（</rp>
        <rt className="text-[0.55em] font-bold text-ink/55">{segment.reading}</rt>
        <rp>）</rp>
      </ruby>
    ) : (
      <span key={index}>{segment.text}</span>
    )
  ))
}

export const LearningRecordRow = memo(function LearningRecordRow({
  row,
  activity,
  onSwipe,
  onOpen,
  openLabel = '単語の詳細',
  openHint = '詳細',
  titleLanguage = 'en',
  // どの教材の行か（一覧の教材 ID）。社会・理科の行は、語句と意味に読みがなを付ける。
  textSource = null,
  // 行の中に一行だけ足せる補足。語源や今回の答えのように、
  // 一覧のまま「一目で確認」したい情報をここへ入れる。
  note = '',
  // 見出しの行（品詞の隣）に足す印。行そのものが button なので、押せないもの（級の印など）だけを渡す。
  badge = null,
  // カードの右下に重ねて置くボタン（発音・単語帳など）。button の入れ子にしないよう行の外に置き、行と一緒に横へ動かす。
  // 語源を出す行（英単語・熟語）は、語源をカードの幅いっぱいに使うため右上に置く。
  actions = null,
  // 右上に置いたボタンのぶん、見出しの行の右に空ける幅（ボタン1つ＝pr-16、2つ＝pr-24）。
  // ボタンの押せる範囲（見た目の丸の外へ 16px ずつ広げた分）まで空け、「暗記 ›」の印と重ねない（2026-12-12）。
  actionsSpace = 'pr-16',
  // 単語帳に入れる項目を選んでいるあいだ（2026-12-15、CatalogWordBookSelect.jsx）。行を押すと選ぶ・外す（onOpen が切り替える）。
  // スワイプの記録はしない。selected は選んでいるか。
  selecting = false,
  selected = false,
}) {
  const word = rowWord(row)
  const id = word.id ?? row.id
  const title = word.word ?? row.title
  const meaning = word.meaning ?? row.subtitle
  const pos = word.pos ?? row.level
  const activityMeta = VOCABULARY_HISTORY_ACTIVITY_META[activity]
    ?? VOCABULARY_HISTORY_ACTIVITY_META.memory
  const resultMeta = rowResult(row, activity)
  // 英単語・熟語の行は、分野・学習日・テスト日の代わりに語源を出す（2026-12-08）。補足が同じ語源なら重ねない。
  const origin = catalogRowOrigin(word)
  const shownNote = origin && note === origin.text ? '' : note
  // 語源の行は、ボタンを右上に置いて語源の欄に右の余白を取らない（2026-12-08）。
  const actionsTop = Boolean(actions && origin)
  const canOpen = typeof onOpen === 'function'
  const rowRef = useRef(null)
  const vertical = useVerticalText()
  const [swipeOffset, setSwipeOffset] = useState(0)

  // 行は指に合わせて横へずれ、下に敷いた左右の操作名が見える。
  useHorizontalSwipe(rowRef, {
    across: vertical,
    onDrag: (offset) => !selecting && setSwipeOffset(Math.max(
      -SWIPE_PREVIEW_MAX_DISTANCE,
      Math.min(SWIPE_PREVIEW_MAX_DISTANCE, offset),
    )),
    onEnd: (direction) => {
      setSwipeOffset(0)
      if (selecting) return
      const side = learningContentCatalogSwipeSide(direction)
      if (side) onSwipe(side)
    },
  })

  const openDetails = () => {
    if (canOpen) onOpen(id)
  }

  const handleKeyDown = (event) => {
    const [left, right] = vertical ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight']
    if (selecting || (event.key !== left && event.key !== right)) return
    event.preventDefault()
    onSwipe(event.key === left ? 'left' : 'right')
  }

  return (
    <div
      className="relative overflow-hidden rounded-xl"
      data-vocabulary-history-swipe-row={id}
      data-vocab-catalog-swipe-row={id}
      data-learning-record-swipe-row={id}
    >
      {/* 縦書きの一覧では、払っていないときは下敷きを消す（丸い角のふちから赤と緑がにじむ）。 */}
      <div className={cx('pointer-events-none absolute inset-0 flex', vertical && (swipeOffset ? '' : 'opacity-0 transition-opacity delay-200'))} aria-hidden="true">
        <span className={cx('flex flex-1 items-center px-4 text-xs font-extrabold text-white', activityMeta.rightClassName)}>
          {activityMeta.rightLabel} →
        </span>
        <span className={cx('flex flex-1 items-center justify-end px-4 text-xs font-extrabold text-white', activityMeta.leftClassName)}>
          ← {activityMeta.leftLabel}
        </span>
      </div>
      <button
        ref={rowRef}
        type="button"
        onClick={openDetails}
        onKeyDown={handleKeyDown}
        aria-label={selecting
          ? `${title}、${meaning}。${selected ? '選んでいます。タップで外す' : 'タップで選ぶ'}`
          : `${title}、${meaning}、${origin?.text ? `${origin.label}：${origin.text}、` : ''}${shownNote ? `${shownNote}、` : ''}現在は${resultMeta.label}。${canOpen ? `タップで${openLabel}。` : ''}${vertical ? '上' : '左'}にスワイプで${activityMeta.leftLabel}、${vertical ? '下' : '右'}にスワイプで${activityMeta.rightLabel}`}
        aria-pressed={selecting ? selected : undefined}
        className={cx(
          'relative block min-h-20 w-full touch-pan-y rounded-xl border px-3 py-3 text-left outline-none transition-[background-color,border-color,box-shadow,transform] focus-visible:border-brand-400 focus-visible:ring-2 focus-visible:ring-brand-200',
          selecting && selected ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-slate-200 bg-white',
          swipeOffset ? 'duration-0' : 'duration-200',
        )}
        style={swipeStyle(swipeOffset, vertical)}
        data-vocabulary-history-word={id}
        data-vocab-catalog-word={id}
        data-vocab-catalog-activity={activity}
        data-vocab-catalog-status={resultMeta.label}
        data-vocab-catalog-swipe-offset={swipeOffset}
        data-vocab-catalog-open-word={canOpen ? id : undefined}
        data-learning-record-item={id}
        data-learning-record-activity={activity}
        data-learning-record-status={resultMeta.label}
        data-learning-record-selected={selecting ? String(selected) : undefined}
      >
        <span className="flex w-full items-start gap-3">
        {/* 選んでいるあいだは、記録の印の代わりに選んだかの印を出す。 */}
        {selecting ? (
          <span
            className={cx(
              'mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 text-xl font-extrabold',
              selected ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white text-transparent',
            )}
            aria-hidden="true"
          >
            ✓
          </span>
        ) : (
          <span className={cx('mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-xl text-xl font-extrabold', resultMeta.className)} aria-hidden="true">
            {resultMeta.symbol}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className={cx('flex flex-wrap items-center gap-x-2 gap-y-1', actionsTop && actionsSpace)}>
            <strong lang={titleLanguage || undefined} className="break-words font-display text-lg font-extrabold leading-tight text-ink">
              {row.titleRuby && !word.word
                ? <TitleRuby segments={row.titleRuby} />
                : <SubjectSourceText source={textSource}>{title}</SubjectSourceText>}
            </strong>
            {pos && (
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-extrabold text-brand-700">
                {pos}
              </span>
            )}
            {badge}
            <span className={cx('rounded-full px-2 py-0.5 text-[10px] font-extrabold', resultMeta.className)}>
              {resultMeta.label}
            </span>
            {canOpen && !selecting && (
              <span className={cx('ml-auto shrink-0 text-[10px] font-extrabold text-brand-600', vertical && 'inline-flex items-center gap-0.5')}>
                {openHint} {vertical ? <ChevronRight size={12} /> : '›'}
              </span>
            )}
          </span>
          <span className="mt-1 block break-words text-sm font-bold leading-snug text-ink/75">
            {/* 英語の教材は意味の読みにくい語に、社会・理科は常用漢字にない字をふくむ語に読みを添える（古典・漢文は専用のルビ表示を使う）。 */}
            {titleLanguage === 'en'
              ? <MeaningText>{meaning}</MeaningText>
              : <SubjectSourceText source={textSource}>{meaning}</SubjectSourceText>}
          </span>
          {shownNote && (
            <span
              className="mt-1 block break-words rounded-lg bg-slate-50 px-2 py-1 text-[11px] font-bold leading-relaxed text-ink/60"
              data-learning-record-note
            >
              <SubjectSourceText source={textSource}>{shownNote}</SubjectSourceText>
            </span>
          )}
          {!origin && (
            <span className={cx('mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold text-ink/45', actions && 'pr-16')} data-learning-record-dates>
              <span>分野 {row.field}</span>
              <span>学習 {activityDate(row.memoryAt, row.memoryStatus !== 'unlearned', vertical)}</span>
              <span>テスト {activityDate(row.testAt, row.testStatus !== 'unanswered', vertical)}</span>
            </span>
          )}
        </span>
        </span>
        {/* 語源は記録の印の下からカードの右端まで使い、補足より大きな字で読む（2026-12-08）。 */}
        {origin?.text && (
          <span
            className="mt-2 block break-words rounded-lg bg-violet-50/70 px-2.5 py-2 text-xs font-bold leading-relaxed text-ink/70"
            data-learning-record-origin={origin.label}
          >
            <span className="mr-1.5 rounded bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-violet-700 ring-1 ring-violet-100">{origin.label}</span>
            {origin.text}
          </span>
        )}
      </button>
      {/* ボタンの丸（32px）の外を 16px ずつ押せるようにする（2026-12-12）。丸を少し外すと下の行に当たり、
          詳細や暗記へ進んでいたため。外側の余白は負の margin で打ち消し、丸の位置は変えない。
          余白を押したら、いちばん近いボタンを押したことにする。 */}
      {actions && (
        <div
          className={cx(
            'absolute right-1.5 -m-4 flex items-center gap-0.5 p-4 transition-transform',
            actionsTop ? 'top-1.5' : 'bottom-1',
            swipeOffset ? 'duration-0' : 'duration-200',
          )}
          style={swipeStyle(swipeOffset, vertical)}
          onClick={pressNearestAction}
          data-learning-record-actions={id}
          data-learning-record-actions-hit-slop="16"
        >
          {actions}
        </div>
      )}
    </div>
  )
})

// 行のボタンの余白を押したとき、押した点にいちばん近いボタンを押す（ボタンそのものを押したときは何もしない）。
export function pressNearestAction(event) {
  if (event.target.closest?.('button')) return
  const buttons = [...event.currentTarget.querySelectorAll('button')]
    .filter((button) => !button.disabled)
  let nearest = null
  let best = Infinity
  for (const button of buttons) {
    const box = button.getBoundingClientRect()
    const dx = event.clientX - (box.left + box.width / 2)
    const dy = event.clientY - (box.top + box.height / 2)
    const distance = dx * dx + dy * dy
    if (distance < best) {
      best = distance
      nearest = button
    }
  }
  nearest?.click()
}

// 英単語の一覧の行。カードの右下にその語の発音ボタンを置く。
export function VocabularyHistoryRow(props) {
  const word = rowWord(props.row)
  const text = word.word ?? props.row.title
  // 発音ボタンは語が同じなら同じ物を渡す（行の memo が効くように）。
  const speak = useMemo(() => (text ? <SpeakButton text={text} size="sm" /> : null), [text])
  return (
    <LearningRecordRow
      {...props}
      actions={speak}
    />
  )
}
