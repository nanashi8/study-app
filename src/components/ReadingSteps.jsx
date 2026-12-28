import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { registerReadingSteps } from '../lib/studyDock.js'
import { useStudyDock } from './WordBookSlot.jsx'
import { useHorizontalSwipe } from './useHorizontalSwipe.js'
import { VerticalScroll } from './VerticalScroll.jsx'
import { placeScroll, scrollPlaceOf } from '../lib/verticalText.js'
import { cx } from './ui.jsx'

// 英語の長文を読む画面の6段（受験長文・ロングリーディング・基礎長文・名作の英語で共通。2026-12-07）。
//   ① prep     … 読む前の準備（語彙・読み方・読解ルール）
//   ② words    … 語句。英文だけで、単語・熟語を押すと意味が出る
//   ③ literal  … 英語の語句の真下に直訳
//   ④ svoc     … 文型。文の要素の色分け下線と直訳。難しい文の前に読み方の要点
//   ⑤ japanese … 英文の下に日本語訳
//   ⑥ check    … 問題（読解チェック・ルールの問題）
// 本文を指で右から左へ払うと次の段、左から右へ払うと前の段へ移る。画面下部のコントロールでも移れる。
export const READING_STEPS = Object.freeze([
  Object.freeze({ id: 'prep', number: '①', label: '準備' }),
  Object.freeze({ id: 'words', number: '②', label: '語句' }),
  Object.freeze({ id: 'literal', number: '③', label: '直訳' }),
  Object.freeze({ id: 'svoc', number: '④', label: '文型' }),
  Object.freeze({ id: 'japanese', number: '⑤', label: '和訳' }),
  Object.freeze({ id: 'check', number: '⑥', label: '問題' }),
])
const STEP_IDS = READING_STEPS.map((step) => step.id)
// ②〜⑤は本文を読む段（LayeredReadingText の見え方）。
export const READING_TEXT_STEPS = Object.freeze(['words', 'literal', 'svoc', 'japanese'])
export const isReadingTextStep = (step) => READING_TEXT_STEPS.includes(step)

// 画面の params に置く値を6段のどれかに読みそろえる（戻ってきたときも同じ段で読み続ける）。
export const readReadingStep = (value, fallback = 'words', ids = STEP_IDS) => (ids.includes(value) ? value : fallback)

// 段の一部だけを使う画面（英作文の問題文は ①語句 ②直訳 ③文型 ④和訳 ⑤問題。requests/2026-12-13-writing-exam-layers.json）は、
// 使う段の id を並べて渡す。番号は使う段の順に①から振り直す。
// 段の名前を変える画面（現代文は ①準備 ②本文 ③構造 ④問題。requests/2026-12-18-gendai-reading-structure.json）は、
// id → 名前 を labels で渡す。
export const readingStepsOf = (ids = STEP_IDS, labels = null) => ids.map((id, index) => Object.freeze({
  ...READING_STEPS.find((item) => item.id === id),
  ...(labels?.[id] ? { label: labels[id] } : {}),
  number: String.fromCharCode(0x2460 + index),
}))

export function nextReadingStep(step, direction, ids = STEP_IDS) {
  const index = ids.indexOf(readReadingStep(step, ids[0], ids))
  const next = direction === 'next' ? index + 1 : direction === 'previous' ? index - 1 : index
  return ids[Math.max(0, Math.min(ids.length - 1, next))]
}

// 画面下部の枠（読み上げ・単語帳と同じ枠。左の縦の切り替えで「段」を選ぶ）に出す、細い2段のコントロール。
// 下の段に①〜⑥、上の段にその段で使う道具（ないときは出さない）。
export function ReadingStepBar({ step, onChange, tools = null, steps = READING_STEPS }) {
  return (
    <nav
      className="px-1 pb-1.5 pt-1"
      aria-label="長文の段"
      data-reading-step-bar={step}
    >
      {tools && (
        <div className="flex items-center gap-1.5 overflow-x-auto px-1 pb-1" data-reading-step-tools>
          {tools}
        </div>
      )}
      <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }} role="tablist" aria-label="長文の段を選ぶ">
        {steps.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === step}
            onClick={() => onChange(item.id)}
            data-reading-step-tab={item.id}
            className={cx(
              'flex min-h-11 min-w-0 flex-col items-center justify-center rounded-xl px-0.5 leading-tight transition-colors',
              item.id === step ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-700 active:bg-brand-100',
            )}
          >
            <span className="text-[11px] font-black">{item.number}</span>
            <span className="whitespace-nowrap text-[10px] font-extrabold tracking-[-0.06em]">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}

// 道具の段に置く小さなボタン（全文を読み上げ・段落解説・節の前後など）。
export function ReadingStepTool({ pressed, className, children, ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cx(
        'flex min-h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-[11px] font-extrabold transition-colors disabled:opacity-40',
        pressed ? 'bg-emerald-500 text-white' : 'bg-brand-50 text-brand-700 active:bg-brand-100',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

// ④文型のつなぎの語の目印の出し入れ（2026-12-11 本採用。requests/2026-12-10-discourse-marker-prototype.json）。
// 記号（図形と大きい括弧の外の図形）・二重下線・（ ）を1つずつ、「全て」でまとめて出し入れする。見えなくするだけで場所は
// 残すので、切り替えても本文の文字は動かない（CSS は src/index.css の .dm-hide-*）。学習の記録ではないので保存せず、
// アプリを開いている間は長文を変えても同じにする。
export const DISCOURSE_MARK_TOGGLES = Object.freeze([
  Object.freeze({ id: 'mark', label: 'マーク', hideClass: 'dm-hide-mark' }),
  Object.freeze({ id: 'ref', label: '二重下線', hideClass: 'dm-hide-ref' }),
  Object.freeze({ id: 'paren', label: '（ ）', hideClass: 'dm-hide-paren' }),
  // 強調表現・筆者の主張の波線（2026-12-13「英語の強調表現にも、国語のように波線を付しなさい。」requests/2026-12-13-english-emphasis-wavy.json）
  Object.freeze({ id: 'wavy', label: '波線', hideClass: 'dm-hide-wavy' }),
  // 評論文のキーセンテンスの赤の背景（2026-12-13 requests/2026-12-13-key-sentence-red.json）。名前は読解の用語の
  // 「中心文」（topic sentence）にした（2026-12-16 requests/2026-12-16-reading-terms-prototype.json）。
  // 2026-12-18、英米の呼び名に合わせて「トピックセンテンス」に（requests/2026-12-18-reading-key-points-guides.json。現代文は中心文のまま）。
  Object.freeze({ id: 'key', label: 'トピックセンテンス', hideClass: 'dm-hide-key' }),
])
let shownMarks = Object.freeze({ mark: true, ref: true, paren: true, wavy: true, key: true })

export function DiscourseMarkTools({ shown, onChange }) {
  const all = DISCOURSE_MARK_TOGGLES.every((item) => shown[item.id])
  return (
    <>
      {DISCOURSE_MARK_TOGGLES.map((item) => (
        <ReadingStepTool
          key={item.id}
          pressed={shown[item.id]}
          onClick={() => onChange({ ...shown, [item.id]: !shown[item.id] })}
          data-discourse-mark-toggle={item.id}
        >
          {item.label}
        </ReadingStepTool>
      ))}
      <ReadingStepTool
        pressed={all}
        onClick={() => onChange(Object.fromEntries(DISCOURSE_MARK_TOGGLES.map((item) => [item.id, !all])))}
        className="ring-1 ring-brand-400"
        data-discourse-mark-toggle="all"
      >
        全て
      </ReadingStepTool>
    </>
  )
}

// ②語句の段で開いた語の下線と意味の出し入れ（2026-12-18 利用者：②語句の下線の意味を表示しても、表示した語の状態を
// 表示・非表示切り替えられるようにしなさい。requests/2026-12-18-reading-gloss-visibility.json）。
// 開いた語は押し直しても閉じない（requests/2026-12-16-reading-words-retap-speech.json）ので、1語ずつではなく、開いた語の組を
// 覚えたまま下線と意味をまとめて隠す・出す。隠しているあいだに押した語は、その回（round）の印を持ち、その語だけ出る。
// もう一度隠すと回が進み、それも隠れる。④の目印と同じく学習の記録ではないので保存せず、アプリを開いている間は長文を変えても同じ。
// cleared は「下線を消す」を押した回数。LayeredReadingText は数が変わると、今の長文で開いた語の組を消す
// （2026-12-18 利用者：下線を全部消すボタンを足しなさい。requests/2026-12-18-reading-gloss-clear.json）。
let glossVisibility = Object.freeze({ shown: true, round: 0, cleared: 0 })
const glossListeners = new Set()
const subscribeGlossVisibility = (listener) => {
  glossListeners.add(listener)
  return () => glossListeners.delete(listener)
}
const readGlossVisibility = () => glossVisibility
export function setReadingGlossesShown(shown) {
  if (glossVisibility.shown === shown) return
  glossVisibility = Object.freeze({ ...glossVisibility, shown, round: shown ? glossVisibility.round : glossVisibility.round + 1 })
  for (const listener of glossListeners) listener()
}
// 今の長文で開いた下線と意味を全部消す。隠していたときは、消したあと出す状態に戻す（押せばまた語の下に出る）。
export function clearReadingGlosses() {
  glossVisibility = Object.freeze({ shown: true, round: glossVisibility.round, cleared: glossVisibility.cleared + 1 })
  for (const listener of glossListeners) listener()
}
export function useReadingGlossVisibility() {
  return useSyncExternalStore(subscribeGlossVisibility, readGlossVisibility, readGlossVisibility)
}
// 開いた意味の並びのうち、いま見せるもの（隠しているあいだは、その回に押した語だけ）。
export const visibleReadingGlosses = (entries, visibility) => (
  visibility.shown ? entries : entries.filter((entry) => entry.round === visibility.round)
)

export function ReadingGlossTool() {
  const visibility = useReadingGlossVisibility()
  return (
    <ReadingStepTool
      pressed={visibility.shown}
      onClick={() => setReadingGlossesShown(!visibility.shown)}
      data-reading-gloss-toggle
    >
      下線と意味
    </ReadingStepTool>
  )
}

export function ReadingGlossClearTool() {
  return (
    <ReadingStepTool pressed={false} onClick={clearReadingGlosses} data-reading-gloss-clear>
      下線を消す
    </ReadingStepTool>
  )
}

// 見えている本文の一番上の文（②〜⑤を切り替えても同じ文から読み続けるため）。
function topSentence(scroller) {
  if (!scroller) return null
  const vertical = scroller.hasAttribute('data-vertical-scroll')
  const { top, right } = scroller.getBoundingClientRect()
  for (const node of scroller.querySelectorAll('[data-reading-sentence]')) {
    const rect = node.getBoundingClientRect()
    if (vertical ? rect.left < right - 8 : rect.bottom > top + 8) return node.getAttribute('data-reading-sentence')
  }
  return null
}

/**
 * 6段の本文の欄と、画面下部のコントロール。
 * step / onStepChange … 今の段と、段を変える関数（画面の params に置く）
 * prep / check … ①・⑥に出す中身
 * renderText(view) … ②〜⑤に出す本文（LayeredReadingText）
 * tools … 道具の段（null なら出さない）。toolsFor(step) で段ごとに変えてもよい
 * scrollKey … 戻ったときの位置を残す欄の名前（data-return-scroll）
 * scrollRef … 欄の要素を画面へ渡す（読み上げ中の文へ送るときなど）
 */
// vertical … 左へ続く縦書きの欄にする（現代文）。
// stepLabels … 段の名前の差しかえ（readingStepsOf）。discourseTools … ④文型で英語の目印の出し入れを出すか（現代文は自分の欄を使う）。
export function ReadingSteps({ step, onStepChange, prep, check, renderText, tools = null, toolsFor = null, scrollKey, scrollRef, className, stepIds = STEP_IDS, stepLabels = null, discourseTools = true, vertical = false }) {
  const steps = readingStepsOf(stepIds, stepLabels)
  const innerScrollRef = useRef(null)
  const regionRef = useRef(null)
  const anchorRef = useRef(null)
  const previousStepRef = useRef(step)
  const [marks, setMarks] = useState(shownMarks)
  const changeMarks = (next) => {
    shownMarks = Object.freeze(next)
    setMarks(shownMarks)
  }

  const setScroller = (node) => {
    innerScrollRef.current = node
    if (typeof scrollRef === 'function') scrollRef(node)
    else if (scrollRef) scrollRef.current = node
  }

  const change = (next) => {
    if (next === step) return
    // ②〜⑤のあいだは、見ていた文を控えておき、切り替えたあとも同じ文を上に出す。
    anchorRef.current = isReadingTextStep(step) && isReadingTextStep(next) ? topSentence(innerScrollRef.current) : null
    onStepChange(next)
  }

  useLayoutEffect(() => {
    if (previousStepRef.current === step) return
    previousStepRef.current = step
    const scroller = innerScrollRef.current
    if (!scroller) return
    const anchor = anchorRef.current
    anchorRef.current = null
    const node = anchor ? scroller.querySelector(`[data-reading-sentence="${anchor}"]`) : null
    if (node) {
      const rect = node.getBoundingClientRect()
      const area = scroller.getBoundingClientRect()
      placeScroll(scroller, scrollPlaceOf(scroller) + (vertical ? area.right - rect.right : rect.top - area.top) - 8)
    } else {
      placeScroll(scroller, 0)
    }
  }, [step, vertical])

  // 指に合わせて本文を横へずらす。動かすたびに本文（数千の語）を描き直すと、指の動き1回に
  // 30〜170ms（CPU 4倍減速）かかって指に付いてこなかった（2026-12-16 requests/2026-12-16-swipe-performance.json）。
  // そこで React の state にせず、欄の style を直接書き換える（暗記カードの CardSwipeRegion と同じ）。
  const placeRegion = (offset) => {
    const region = regionRef.current
    if (!region) return
    region.style.transitionDuration = offset ? '0ms' : ''
    region.style.transform = offset ? `translateX(${offset}px)` : ''
  }

  useHorizontalSwipe(regionRef, {
    onDrag: (offset) => placeRegion(Math.max(-60, Math.min(60, offset * 0.35))),
    onEnd: (direction) => {
      placeRegion(0)
      const next = nextReadingStep(step, direction, stepIds)
      if (next !== step) change(next)
    },
  })

  const screenTools = toolsFor ? toolsFor(step) : (isReadingTextStep(step) ? tools : null)
  // ④文型では、道具の段の先頭に目印の出し入れを置く。②語句では、開いた語の下線と意味の出し入れを置く
  // （英語の段だけ。現代文は ② を本文に使い、語を押して意味を開かない）。
  const shownTools = step === 'svoc' && discourseTools
    ? <><DiscourseMarkTools shown={marks} onChange={changeMarks} />{screenTools}</>
    : step === 'words' && discourseTools
      ? <><ReadingGlossTool /><ReadingGlossClearTool />{screenTools}</>
      : screenTools
  const bar = <ReadingStepBar step={step} onChange={change} tools={shownTools} steps={steps} />
  // ①〜⑥の切り替えは、画面下部の枠の「段」の欄へ描く（読み上げ中は左の縦の切り替えで「段」と「音声」を選ぶ）。
  // 枠のないサーバー描画（テスト）では、欄の下にそのまま描く。
  const { readingStepsSlot } = useStudyDock()
  useEffect(() => registerReadingSteps(), [])
  const dockedBar = readingStepsSlot
    ? createPortal(bar, readingStepsSlot)
    : (typeof window === 'undefined' ? <div className="shrink-0 border-t border-brand-100">{bar}</div> : null)

  const region = (
    <div
      ref={regionRef}
      className={cx(
        'min-h-full touch-pan-y transition-transform duration-150',
        ...(discourseTools ? DISCOURSE_MARK_TOGGLES.filter((item) => !marks[item.id]).map((item) => item.hideClass) : []),
      )}
      data-reading-swipe-region
    >
      {step === 'prep' ? prep : step === 'check' ? check : renderText(step)}
    </div>
  )

  return (
    <div className={cx('flex min-h-0 flex-1 flex-col', className)} data-reading-steps={step}>
      {vertical
        ? <VerticalScroll areaRef={setScroller} data-return-scroll={scrollKey}>{region}</VerticalScroll>
        : <div ref={setScroller} className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-1" data-return-scroll={scrollKey}>{region}</div>}
      {dockedBar}
    </div>
  )
}
