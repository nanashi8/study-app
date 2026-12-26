import { Fragment } from 'react'
import { cx } from './ui.jsx'
import { MarkFigure, MarkText } from './MarkFigure.jsx'
import { GENDAI_FIGURE_MARKS, GENDAI_RULE_FIGURES } from '../data/gendai/rule-figures.js'

// 現代文の記号と論理の印の見本・札と、読解ルールを図形でどう使うかの図（requests/2026-12-18-gendai-reading-structure.json）。

// 論理の印の札の色（③構造の本文の下線と同じ色）。
export const LOGIC_TONES = Object.freeze({
  A: 'bg-sky-100 text-sky-800 ring-sky-300',
  B: 'bg-orange-100 text-orange-800 ring-orange-300',
  '＝': 'bg-emerald-100 text-emerald-800 ring-emerald-300',
  具: 'bg-slate-100 text-slate-700 ring-slate-300',
  抽: 'bg-violet-100 text-violet-800 ring-violet-300',
  因: 'bg-teal-100 text-teal-800 ring-teal-300',
  果: 'bg-rose-100 text-rose-800 ring-rose-300',
  動: 'bg-amber-100 text-amber-800 ring-amber-300',
  言: 'bg-amber-100 text-amber-800 ring-amber-300',
  景: 'bg-amber-100 text-amber-800 ring-amber-300',
  情: 'bg-amber-100 text-amber-800 ring-amber-300',
})

/** 論理の印の札（A・B・＝・具・抽・因・果・動・言・景・情。組の番号つきは ＝1 など）。 */
export function LogicBadge({ mark, label = mark, className }) {
  return (
    <span
      className={cx('mx-px inline-block rounded px-[3px] indent-0 align-[0.15em] text-[10px] font-black leading-[1.3] ring-1', LOGIC_TONES[mark] ?? LOGIC_TONES['＝'], className)}
      data-gendai-logic-badge={mark}
    >
      {label}
    </span>
  )
}

// 印の見本（つなぎの語の記号は本文と同じ図形、論理の印は札）。
const SHAPE_OF = Object.freeze({ gyaku: 'contrast', jun: 'forward', riyu: 'reason', setsumei: 'summary', heiretsu: 'add', toi: 'question', rei: 'example', wavy: 'wavy', key: 'key' })
const LOGIC_SAMPLE = Object.freeze({ contrast: ['A', 'B'], restate: ['＝'], abstract: ['具', '抽'], cause: ['因', '果'], evidence: ['動', '言', '景', '情'] })
const SAMPLE_WORDS = Object.freeze({ gyaku: 'しかし', jun: 'だから', riyu: 'からだ', setsumei: 'つまり', heiretsu: 'また', toi: 'か', rei: '', wavy: 'のである', key: '中心文' })

export function FigureMarkSample({ id }) {
  if (SHAPE_OF[id]) return <span lang="ja"><MarkFigure kind={SHAPE_OF[id]} word={SAMPLE_WORDS[id]} /></span>
  const marks = LOGIC_SAMPLE[id] ?? []
  return (
    <span className="inline-flex items-center gap-0.5">
      {marks.map((mark, index) => (
        <Fragment key={mark}>
          {index > 0 && <span className="text-[10px] font-black text-ink/35">{id === 'contrast' ? '⇔' : id === 'evidence' ? '' : '→'}</span>}
          <LogicBadge mark={mark} />
        </Fragment>
      ))}
    </span>
  )
}

/** ルールを図形でどう使うか（使う印・図での読み方・手順の図）。 */
export function GendaiRuleFigure({ ruleId, compact = false }) {
  const figure = GENDAI_RULE_FIGURES[ruleId]
  if (!figure) return null
  return (
    <figure className={cx('rounded-xl border border-sky-100 bg-sky-50/60', compact ? 'mt-2 px-2.5 py-2' : 'mt-3 px-3 py-2.5')} data-gendai-rule-figure={ruleId}>
      <figcaption className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold text-sky-800">
        {'図で確認'}
        {figure.marks.map((id) => (
          <span key={id} className="inline-flex items-center gap-1 rounded-full bg-white px-1.5 py-0.5 ring-1 ring-sky-100" data-gendai-rule-figure-mark={id}>
            <FigureMarkSample id={id} />
            <span className="text-[10px] font-bold text-ink/55">{GENDAI_FIGURE_MARKS[id].label}</span>
          </span>
        ))}
      </figcaption>
      <p className={cx('mt-1.5 font-bold leading-relaxed text-ink/75', compact ? 'text-xs' : 'text-sm')}><MarkText>{figure.how}</MarkText></p>
      <div className="mt-2 flex flex-wrap items-center gap-y-1.5" data-gendai-rule-flow>
        {figure.flow.map((node, index) => (
          <span key={node} className="inline-flex max-w-full items-center">
            {index > 0 && <span aria-hidden="true" className="px-1 text-sm font-black text-sky-300">→</span>}
            <span className="rounded-lg border border-sky-200 bg-white px-2 py-1 text-[11px] font-extrabold leading-snug text-ink/75">{node}</span>
          </span>
        ))}
      </div>
    </figure>
  )
}

