import { isEnglishSentence } from '../lib/englishText.js'
import { getReadingRulePhase, READING_RULE_LEVELS } from '../data/reading-rules.js'
import { READING_FIGURE_MARKS, READING_RULE_EXAMPLE_MARKS, READING_RULE_FIGURES } from '../data/reading-rule-figures.js'
import { MarkFigure, MarkText } from './MarkFigure.jsx'
import { Chip, cx } from './ui.jsx'
import { InstructorNote } from './ReadingInstructorSections.jsx'
import { RULE_INSTRUCTOR_NOTES } from '../data/reading-instructor-guide.js'

const DIAGRAM_LABELS = Object.freeze({
  flow: '流れ',
  speed: '読む速さ',
  branch: '見分け方',
  layers: '骨組みと補足',
  roles: '文の中心',
  bracket: 'かたまり',
  balance: '対応',
  backlink: 'つながる先',
  scope: 'かかる範囲',
  turn: '逆接',
  scale: '強さ',
  loop: '読み直し',
  rewrite: '言い換え',
  example: 'まとめと具体例',
})

// 横に並べる図の区切り記号。説明が前の語へつながる図は左向き、強さの順は不等号、
// 並べて見比べるだけの図は記号を置かない（ほかは右向きの矢印）。
const DIAGRAM_JOINERS = Object.freeze({
  backlink: '←',
  scale: '＜',
  speed: '',
  roles: '',
  bracket: '',
  balance: '',
})

const VERTICAL_DIAGRAM_TYPES = new Set(['branch', 'layers', 'example'])

function DiagramJoiner({ symbol }) {
  return (
    <span aria-hidden="true" className="shrink-0 px-0.5 text-base font-black text-brand-300">
      {symbol}
    </span>
  )
}

export function ReadingRuleDiagram({ diagram, className }) {
  if (!diagram?.nodes?.length) return null

  const branching = VERTICAL_DIAGRAM_TYPES.has(diagram.type)
  const looping = diagram.type === 'loop'
  const joiner = DIAGRAM_JOINERS[diagram.type] ?? '→'
  // 英文が入る図は、図の中の字をそろって長文の本文と同じ大きさにする。
  const nodeSize = diagram.nodes.some(isEnglishSentence) ? 'text-english' : 'text-xs'

  return (
    <figure
      className={cx('rounded-xl border border-brand-100 bg-brand-50/55 p-3', className)}
      data-reading-rule-diagram={diagram.type}
    >
      <figcaption className="mb-2 text-[10px] font-black tracking-wide text-brand-500">
        図で確認：{DIAGRAM_LABELS[diagram.type] || '読み方'}
      </figcaption>
      <div
        className={cx(
          branching
            ? 'grid gap-1.5'
            : cx('flex flex-wrap items-center gap-y-1.5', !joiner && 'gap-x-1.5'),
        )}
      >
        {diagram.nodes.map((node, index) => (
          // 区切り記号は次の項目と一緒に折り返し、行末に「→」「←」だけが残らないようにする。
          <span key={node + '-' + index} className={cx(!branching && 'inline-flex max-w-full items-center')}>
            {!branching && joiner && index > 0 && <DiagramJoiner symbol={joiner} />}
            <span className={cx('min-w-0 rounded-lg border border-brand-200 bg-white px-2.5 py-1.5 text-center font-extrabold leading-relaxed text-ink/75', nodeSize)}>
              {node}
            </span>
            {looping && index === diagram.nodes.length - 1 && (
              <span className="ml-1 text-xs font-black text-brand-500" aria-label="最初へ戻る">
                ↩ 最初へ
              </span>
            )}
          </span>
        ))}
      </div>
    </figure>
  )
}

// 米英の読解の授業で使う用語を、日本語の名前・英語の名前・一文の説明で出す（requests/2026-12-16-reading-terms-prototype.json）。
export function ReadingRuleTerms({ terms, compact = false, className }) {
  if (!terms?.length) return null
  return (
    <div
      className={cx('rounded-xl border border-sky-100 bg-sky-50/70', compact ? 'px-2.5 py-2' : 'px-3 py-2.5', className)}
      data-reading-rule-terms
    >
      <p className={cx('font-extrabold text-sky-800', compact ? 'text-[11px]' : 'text-xs')}>{'使う言葉'}</p>
      <dl className={cx('mt-1', compact ? 'space-y-1' : 'space-y-1.5')}>
        {terms.map((term) => (
          <div key={term.id} data-reading-term={term.id}>
            <dt className={cx('font-extrabold text-ink', compact ? 'text-xs' : 'text-sm')}>
              {term.name}
              <span lang="en" className="ml-1.5 text-[11px] font-bold text-ink/45">{term.en}</span>
            </dt>
            <dd className={cx('font-bold leading-relaxed text-ink/65', compact ? 'text-[11px]' : 'text-xs')}>{term.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

// ルールを図形でどう使うか（使う目印・図形での読み方・手順）。現代文のルールのカードの「図で確認」と同じ作り
// （requests/2026-12-20-reading-method-with-marks.json）。特定の長文に当てはめた説明の欄は、その長文の問題の解説へ移した。
export function ReadingRuleFigure({ ruleId, compact = false, className }) {
  const figure = READING_RULE_FIGURES[ruleId]
  if (!figure) return null
  return (
    <figure className={cx('rounded-xl border border-violet-100 bg-violet-50/60', compact ? 'px-2.5 py-2' : 'px-3 py-2.5', className)} data-reading-rule-figure={ruleId}>
      <figcaption className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold text-violet-800">
        {'図で確認'}
        {figure.marks.map((id) => (
          <span key={id} className="inline-flex items-center gap-1 rounded-full bg-white px-1.5 py-0.5 ring-1 ring-violet-100" data-reading-rule-figure-mark={id}>
            <MarkFigure kind={id} word={READING_FIGURE_MARKS[id].word} />
            <span className="text-[10px] font-bold text-ink/55">{READING_FIGURE_MARKS[id].label}</span>
          </span>
        ))}
      </figcaption>
      <p className={cx('mt-1.5 font-bold leading-relaxed text-ink/75', compact ? 'text-xs' : 'text-sm')}><MarkText>{figure.how}</MarkText></p>
      <div className="mt-2 flex flex-wrap items-center gap-y-1.5">
        {figure.flow.map((node, index) => (
          <span key={node} className="inline-flex max-w-full items-center">
            {index > 0 && <span aria-hidden="true" className="px-1 text-sm font-black text-violet-300">→</span>}
            <span className="rounded-lg border border-violet-200 bg-white px-2 py-1 text-[11px] font-extrabold leading-snug text-ink/75"><MarkText>{node}</MarkText></span>
          </span>
        ))}
      </div>
    </figure>
  )
}

export function ReadingRuleCard({ rule, compact = false, className, withApplication = true }) {
  if (!rule) return null

  const phase = getReadingRulePhase(rule.phase)
  const level = READING_RULE_LEVELS[rule.level]

  if (compact) {
    return (
      <details
        className={cx('group rounded-xl border border-brand-100 bg-white', className)}
        data-reading-rule-id={rule.id}
      >
        <summary className="flex cursor-pointer list-none items-start gap-2 px-3 py-2.5">
          <span aria-hidden="true" className="mt-0.5 text-base">{phase.icon}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-extrabold text-ink">{rule.title}</span>
            <span className="mt-0.5 block text-xs font-bold leading-relaxed text-ink/55">{rule.short}</span>
          </span>
          <span className="mt-1 text-xs font-black text-brand-400 transition-transform group-open:rotate-90" aria-hidden="true">
            ›
          </span>
        </summary>
        <div className="border-t border-brand-100 px-3 pb-3 pt-2.5">
          <p className="text-xs font-bold leading-relaxed text-ink/60">
            <span className="text-brand-600">目印：</span>{rule.signal}
          </p>
          <ol className="mt-2 space-y-1">
            {rule.steps.map((step, index) => (
              <li key={step} className="flex gap-2 text-xs font-bold leading-relaxed text-ink/70">
                <span className="font-black text-brand-500">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          {rule.diagram && <ReadingRuleDiagram diagram={rule.diagram} className="mt-2" />}
          <ReadingRuleTerms terms={rule.terms} compact className="mt-2" />
          {withApplication && <ReadingRuleFigure ruleId={rule.id} compact className="mt-2" />}
          <InstructorNote text={RULE_INSTRUCTOR_NOTES[rule.id]} compact className="mt-2" />
          <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-2 text-[11px] font-bold leading-relaxed text-amber-900">
            読み違いに注意：{rule.caution}
          </p>
        </div>
      </details>
    )
  }

  return (
    <article
      className={cx('rounded-2xl border border-brand-100 bg-white p-4 shadow-sm', className)}
      data-reading-rule-id={rule.id}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Chip color={phase.color}>{phase.step}. {phase.label}</Chip>
        <Chip color={level.color}>{level.label}</Chip>
      </div>
      <h3 className="mt-2 font-display text-lg font-extrabold text-ink">{rule.title}</h3>
      <p className="mt-1 text-sm font-bold leading-relaxed text-ink/65">{rule.short}</p>

      <div className="mt-3 rounded-xl bg-brand-50 px-3 py-2.5">
        <p className="text-xs font-extrabold text-brand-700">目印</p>
        <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink/65">{rule.signal}</p>
      </div>

      <ol className="mt-3 space-y-2">
        {rule.steps.map((step, index) => (
          <li key={step} className="flex gap-2.5 text-sm font-bold leading-relaxed text-ink/75">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-black text-brand-700">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      {rule.diagram && <ReadingRuleDiagram diagram={rule.diagram} className="mt-3" />}

      <ReadingRuleTerms terms={rule.terms} className="mt-3" />

      <div className="mt-3 rounded-xl border-l-4 border-emerald-300 bg-emerald-50 px-3 py-2.5">
        <p lang="en" className="text-english font-extrabold leading-loose text-ink"><MarkText>{READING_RULE_FIGURES[rule.id]?.example || READING_RULE_EXAMPLE_MARKS[rule.id] || rule.example.en}</MarkText></p>
        <p className="mt-1 text-xs font-bold leading-relaxed text-emerald-800">{rule.example.ja}</p>
      </div>

      {withApplication && <ReadingRuleFigure ruleId={rule.id} className="mt-3" />}

      <InstructorNote text={RULE_INSTRUCTOR_NOTES[rule.id]} className="mt-3" />

      <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2.5 text-xs font-bold leading-relaxed text-amber-950">
        <span className="font-black">読み違いに注意：</span>{rule.caution}
      </p>
    </article>
  )
}
