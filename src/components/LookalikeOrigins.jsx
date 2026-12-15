// つづりが似た語は語源がつながっているのか（src/lib/lookalikeOrigins.js）を見せる部品。
// 「humiliate と human は同じ語源？」のような疑問に、単語の画面（辞書ページ・暗記カードの裏・テストの答え）と
// 語源カードの画面（同じ語根の単語・カード・カードの暗記・カードのテスト）で答える。
// 欄の見出しは「語源解説」。その下に「同じ語源の語」（遠い親戚・同じまとまりの語を含む）と「違う語源の語」を分けて並べ、
// 1語ずつ語（品詞・つづり・意味）とその語の語源を出す。
import { useState } from 'react'
import {
  lookalikeOriginGroups,
  lookalikePairDifference,
  lookalikeRowsForCard,
  lookalikeSectionsForWord,
  lookalikeWordOrigin,
} from '../lib/lookalikeOrigins.js'
import { lookalikeFormSectionsForWord } from '../lib/lookalikeForms.js'
import { ExplainedText } from './ExplainedText.jsx'
import { defaultMeaningOf } from '../lib/explanationWords.js'
import { cx } from './ui.jsx'
import { ArrowRight } from './Icons.jsx'
import { MeaningText } from './MeaningText.jsx'
import { PosBadge } from './PosBadge.jsx'

const KIND_STYLES = {
  same: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  // 遠い親戚も同じ語源の一つなので、同じ語源と同じ色で出す。
  distant: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  unclear: 'bg-amber-50 text-amber-800 ring-amber-200',
  unrelated: 'bg-slate-100 text-slate-600 ring-slate-200',
}

const GROUP_STYLES = {
  same: 'text-emerald-700',
  different: 'text-slate-600',
  unclear: 'text-amber-800',
}

// 段ごとにはじめに見せる語の数。多い分は押すと開く。
const WORD_LIMIT = 5

/** つながりの種類（同じ語源・違う語源・はっきりしない）の印。 */
export function LookalikeKindChip({ kind, label }) {
  return (
    <span
      className={cx('inline-block shrink-0 rounded px-1.5 py-px text-[10px] font-extrabold leading-tight ring-1', KIND_STYLES[kind])}
      data-lookalike-kind={kind}
    >
      {label}
    </span>
  )
}

/** 語の語源の1行。書いていない語は出さない。 */
function OriginLine({ id, className }) {
  const origin = lookalikeWordOrigin(id)
  if (!origin) return null
  return (
    <span className={cx('block text-[11px] font-bold leading-snug text-ink/60', className)} data-lookalike-word-origin={id}>
      {origin}
    </span>
  )
}

/** つづり注意の行に添える、その2語の語源のつながり。相手の語の語源と、くわしい説明。 */
export function OriginNote({ origin, rowId }) {
  if (!origin) return null
  return (
    <div className="mt-0.5 text-[11px] font-bold leading-snug text-ink/60" data-word-origin-note={origin.kind}>
      {/* 相手の語の語源は、その語の画面の語源と同じ文なので、同じ解説の部品（英単語のリンクと意味）で出す。 */}
      <div className="flex items-start gap-1">
        <LookalikeKindChip kind={origin.kind} label={origin.label} />
        {rowId && lookalikeWordOrigin(rowId) && (
          <p className="min-w-0 text-ink/75" data-lookalike-word-origin={rowId}><ExplainedText>{lookalikeWordOrigin(rowId)}</ExplainedText></p>
        )}
      </div>
      <p className="mt-0.5 text-ink/50"><ExplainedText>{origin.note}</ExplainedText></p>
    </div>
  )
}

/** 見ている語とその語の、何がどう違うか（使い分け）。 */
function DifferenceLine({ baseKey, id }) {
  const text = lookalikePairDifference(baseKey, id)
  if (!text) return null
  return (
    <span className="mt-0.5 block rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-bold leading-snug text-amber-900/85" data-lookalike-difference={id}>
      <span className="mr-1 font-extrabold text-amber-700">違い</span>
      {text}
    </span>
  )
}

/** 似た語1語の箱。中は詰めて、1行目に品詞・単語・意味（代表義）、2行目にその語の語源、3行目に見ている語との違い。 */
function LookalikeWordCard({ word, onWord, baseKey }) {
  const body = (
    <>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-1.5">
          <PosBadge pos={word.pos} />
          <span className="shrink-0 font-display text-sm font-extrabold leading-tight text-ink">{word.word}</span>
          <span className="min-w-0 truncate text-[11px] font-bold text-ink/50">
            <MeaningText>{defaultMeaningOf(word)}</MeaningText>
          </span>
        </span>
        <OriginLine id={word.id} className="mt-px" />
        <DifferenceLine baseKey={baseKey} id={word.id} />
      </span>
    </>
  )
  const className = 'flex w-full items-center gap-1.5 rounded-xl bg-white px-2 py-1.5 text-left ring-1 ring-slate-200'
  if (!onWord) return <li><div className={className} data-lookalike-word-card={word.id}>{body}</div></li>
  return (
    <li>
      <button
        type="button"
        onClick={() => onWord(word.id)}
        className={cx(className, 'active:bg-violet-50')}
        data-lookalike-word-card={word.id}
      >
        {body}
        <ArrowRight size={14} className="shrink-0 text-violet-300" />
      </button>
    </li>
  )
}

/** 「同じ語源の語」「違う語源の語」の段。 */
function OriginGroup({ group, onWord, baseKey }) {
  const [all, setAll] = useState(false)
  const words = all ? group.words : group.words.slice(0, WORD_LIMIT)
  return (
    <div className="mt-2" data-lookalike-group={group.group}>
      <p className={cx('text-[11px] font-extrabold', GROUP_STYLES[group.group])}>
        {group.title}
        <span className="ml-1 font-bold text-ink/40">{group.words.length}語</span>
      </p>
      <ul className="mt-1 space-y-1">
        {words.map((word) => <LookalikeWordCard key={word.id} word={word} onWord={onWord} baseKey={baseKey} />)}
      </ul>
      {group.words.length > words.length && (
        <button
          type="button"
          onClick={() => setAll(true)}
          className="mt-1 min-h-8 w-full rounded-xl bg-violet-50 px-3 text-[11px] font-extrabold text-violet-700 active:bg-violet-100"
        >
          ほか{group.words.length - words.length}語も見る
        </button>
      )}
    </div>
  )
}

function OriginGroups({ groups, onWord, baseKey }) {
  return groups.map((group) => <OriginGroup key={group.group} group={group} onWord={onWord} baseKey={baseKey} />)
}

// テストの答えのように、ほかの説明が多い所では見出しだけを出し、押すと開く。
function Foldable({ title, count, collapsible, children, dataAttrs }) {
  const [open, setOpen] = useState(!collapsible)
  return (
    <div {...dataAttrs}>
      {collapsible ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="flex min-h-10 w-full items-center justify-between gap-2 text-left active:opacity-70"
        >
          <span className="text-xs font-extrabold text-slate-700">{open ? '▼' : '▶'} {title}</span>
          <span className="text-[11px] font-bold text-ink/40">{count}語</span>
        </button>
      ) : (
        <p className="text-xs font-extrabold text-slate-700">{title}</p>
      )}
      {open && children}
    </div>
  )
}

/** 見ている語（語源カードでは語根）の語源。段の語と比べる元になる。 */
function OwnOrigin({ word }) {
  return (
    <div className="mt-1 rounded-lg bg-violet-50 px-2 py-1" data-lookalike-own={word.id}>
      <span className="font-display text-sm font-extrabold leading-tight text-ink" data-explain-kind="self">{word.word}</span>
      <OriginLine id={word.id} className="mt-px" />
    </div>
  )
}

/**
 * 単語の画面の「語源解説」。その語の語源のあと、つづりが似た語を同じ語源の語・違う語源の語に分けて並べる。
 * 語根カードの段と、形の似た語のまとまりの段を合わせ、同じ語は1度だけ出す。
 */
export function LookalikeWordSection({ word, onWord, collapsible = false, className }) {
  const sections = lookalikeSectionsForWord(word)
  const formSections = lookalikeFormSectionsForWord(word)
  if (!sections.length && !formSections.length) return null
  const rows = [...sections, ...formSections].flatMap((section) => section.rows)
  const extraSame = [...sections, ...formSections].flatMap((section) => section.siblings ?? [])
  const groups = lookalikeOriginGroups(rows, { extraSame, exclude: [word.id] })
  const count = groups.reduce((sum, group) => sum + group.words.length, 0)
  const tips = formSections.map((section) => section.tip).filter(Boolean)
  return (
    <Foldable
      title="語源解説"
      count={count}
      collapsible={collapsible}
      dataAttrs={{ className: cx('rounded-2xl bg-white px-3 py-2.5 ring-1 ring-slate-200', className), 'data-lookalike-word': word.id }}
    >
      <OwnOrigin word={word} />
      <OriginGroups groups={groups} onWord={onWord} baseKey={word.id} />
      {tips.map((tip) => (
        <p
          key={tip}
          className="mt-2 rounded-lg bg-amber-50 px-2 py-1 text-[11px] font-bold leading-relaxed text-amber-900/85 ring-1 ring-amber-100"
          data-lookalike-tip
        >
          <span className="mr-1 font-extrabold text-amber-700">見分け方</span>
          <ExplainedText>{tip}</ExplainedText>
        </p>
      ))}
    </Foldable>
  )
}

/** 語源カードの画面の「語源解説」。カードに入れていない似た語を、この語根と同じ語源の語・違う語源の語に分けて並べる。 */
export function LookalikeCardSection({ rootId, onWord, collapsible = false, className }) {
  const rows = lookalikeRowsForCard(rootId)
  if (!rows.length) return null
  const groups = lookalikeOriginGroups(rows)
  const count = groups.reduce((sum, group) => sum + group.words.length, 0)
  return (
    <Foldable
      title="語源解説"
      count={count}
      collapsible={collapsible}
      dataAttrs={{ className: cx('rounded-2xl bg-white p-4 ring-1 ring-slate-200', className), 'data-lookalike-card': rootId }}
    >
      <OriginGroups groups={groups} onWord={onWord} baseKey={`root:${rootId}`} />
    </Foldable>
  )
}
