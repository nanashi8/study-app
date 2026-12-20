import { GENDAI_KINDS, getGendaiRulePhase } from '../data/gendai/index.js'
import { Chip, cx } from './ui.jsx'
import { GendaiRuleFigure } from './GendaiFigureMarks.jsx'
import { MarkText } from './MarkFigure.jsx'
import { GENDAI_RULE_EXAMPLE_MARKS } from '../data/gendai/rule-figures.js'

// 現代文の読み方のルール1つ。compact は答え合わせの中に置く短い形（要点と手順）。
export function GendaiRuleCard({ rule, compact = false, children, className }) {
  const phase = getGendaiRulePhase(rule.phase)
  return (
    <article
      className={cx('rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200', className)}
      data-gendai-rule={rule.id}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <Chip color={phase.color}>{phase.step}. {phase.label}</Chip>
        {!compact && rule.kinds.map((kind) => (
          <span key={kind} className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-ink/55">{GENDAI_KINDS[kind]}</span>
        ))}
      </div>
      <h3 className="mt-2 font-display text-base font-extrabold leading-snug text-ink">{rule.title}</h3>
      <p className="mt-1 text-sm font-bold leading-relaxed text-ink/70">{rule.short}</p>
      <ol className="mt-2 space-y-1">
        {rule.steps.map((step, index) => (
          <li key={step} className="flex gap-2 text-sm font-bold leading-relaxed text-ink/75">
            <span
              className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-black text-white"
              style={{ backgroundColor: phase.color }}
            >
              {index + 1}
            </span>
            <span className="min-w-0">{step}</span>
          </li>
        ))}
      </ol>
      {/* 図形（記号・論理の印・構造図）でどう使うか（requests/2026-12-18-gendai-reading-structure.json） */}
      <GendaiRuleFigure ruleId={rule.id} compact={compact} />
      {!compact && (
        <>
          <div className="mt-3 rounded-xl bg-sky-50 px-3 py-2.5">
            <p className="text-[10px] font-extrabold text-sky-700">例</p>
            <p className="mt-0.5 text-sm font-bold leading-loose text-ink"><MarkText>{GENDAI_RULE_EXAMPLE_MARKS[rule.id] ?? rule.example.text}</MarkText></p>
            <p className="mt-1 text-xs font-bold leading-relaxed text-ink/60"><MarkText>{rule.example.reading}</MarkText></p>
          </div>
          <p className="mt-2 text-xs font-bold leading-relaxed text-rose-700/80">
            <span className="font-black">気をつけること </span>
            {rule.caution}
          </p>
        </>
      )}
      {children}
    </article>
  )
}
