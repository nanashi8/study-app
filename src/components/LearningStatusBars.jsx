import {
  LEARNING_STATUS_KEYS,
  QUIZ_STATUS_KEYS,
  statusTotal,
} from '../lib/contentProgress.js'
import { cx } from './ui.jsx'

export const LEARNING_STATUS_META = Object.freeze({
  learned: { label: '学習済', color: '#059669' },
  reviewing: { label: '復習中', color: '#f59e0b' },
  unlearned: { label: '未学習', color: '#cbd5e1' },
})

export const QUIZ_STATUS_META = Object.freeze({
  correct: { label: '正解', color: '#0284c7' },
  incorrect: { label: '不正解', color: '#e11d48' },
  unanswered: { label: '未回答', color: '#cbd5e1' },
})

// 文法の参考書：読み終えて押した「理解した／まだまだ」の、いちばん新しい結果。
export const REFERENCE_STATUS_KEYS = Object.freeze(['understood', 'notYet', 'unstudied'])
export const REFERENCE_STATUS_META = Object.freeze({
  understood: { label: '理解した', color: '#059669' },
  notYet: { label: 'まだまだ', color: '#f59e0b' },
  unstudied: { label: '未学習', color: '#cbd5e1' },
})

function LegendGroup({ title, items }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <b className="text-xs font-extrabold text-slate-900">{title}</b>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {items.map(({ label, color, note }) => (
          <div key={label} className="min-w-0">
            <span className="flex items-center gap-1 text-[10px] font-extrabold text-slate-700">
              <i className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: color }} />
              {label}
            </span>
            <span className="mt-0.5 block text-[9px] font-bold leading-snug text-slate-500">{note}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function LearningStatusLegend({ className = '' }) {
  return (
    <div className={cx('grid gap-2', className)} data-learning-status-legend>
      <LegendGroup
        title="暗記"
        items={[
          { ...LEARNING_STATUS_META.learned, note: '「覚えた」' },
          { ...LEARNING_STATUS_META.reviewing, note: '「まだ」' },
          { ...LEARNING_STATUS_META.unlearned, note: 'まだ学習していない' },
        ]}
      />
      <LegendGroup
        title="テスト"
        items={[
          { ...QUIZ_STATUS_META.correct, note: '最後は正解' },
          { ...QUIZ_STATUS_META.incorrect, note: '最後は不正解' },
          { ...QUIZ_STATUS_META.unanswered, note: 'まだ答えていない' },
        ]}
      />
    </div>
  )
}

function statusScheme(kind) {
  if (kind === 'quiz') return { keys: QUIZ_STATUS_KEYS, meta: QUIZ_STATUS_META, title: 'テスト' }
  if (kind === 'spelling') return { keys: QUIZ_STATUS_KEYS, meta: QUIZ_STATUS_META, title: 'スペル' }
  if (kind === 'reference') return { keys: REFERENCE_STATUS_KEYS, meta: REFERENCE_STATUS_META, title: '学習' }
  return { keys: LEARNING_STATUS_KEYS, meta: LEARNING_STATUS_META, title: '暗記' }
}

export function StatusDistributionBar({
  kind = 'learning',
  counts = {},
  className = '',
  compact = false,
  showLegend = true,
  unit = '',
  title: titleOverride,
}) {
  const scheme = statusScheme(kind)
  const { keys, meta } = scheme
  const title = titleOverride ?? scheme.title
  const total = statusTotal(counts, keys)
  const aria = `${title}: 全${total}${unit}中 ${keys.map((key) => `${meta[key].label} ${counts?.[key] ?? 0}`).join('、')}`

  return (
    <div className={cx('min-w-0', className)} data-status-distribution={kind}>
      <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-extrabold text-slate-600">
        <span>{title}</span>
        <span className="tabular-nums text-slate-400">全{total.toLocaleString('ja-JP')}{unit}</span>
      </div>
      <div
        role="img"
        aria-label={aria}
        className={cx(
          'flex w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200',
          compact ? 'h-2.5' : 'h-3',
        )}
        data-status-bar={kind}
      >
        {keys.map((key) => {
          const count = Math.max(0, Number(counts?.[key]) || 0)
          const width = total ? (count / total) * 100 : key === keys.at(-1) ? 100 : 0
          return (
            <span
              key={key}
              title={`${meta[key].label} ${count}`}
              data-status-segment={key}
              className="h-full transition-[inline-size] duration-500 first:rounded-l-full last:rounded-r-full"
              style={{ inlineSize: `${width}%`, backgroundColor: meta[key].color }}
            />
          )
        })}
      </div>
      {showLegend && (
        <div className="mt-1.5 grid grid-cols-3 gap-x-1" aria-hidden="true">
          {keys.map((key) => (
            <span key={key} className="flex min-w-0 items-center gap-1 text-[9px] font-bold text-slate-500">
              <i className="h-2 w-2 shrink-0 rounded-sm" style={{ backgroundColor: meta[key].color }} />
              <span className="truncate">{meta[key].label}</span>
              <b className="ml-auto tabular-nums text-slate-700">{(counts?.[key] ?? 0).toLocaleString('ja-JP')}</b>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

// units で「全74項目」「全136問」のように、暗記とテストそれぞれの数え方を示す。
export function LearningStatusBars({
  progress,
  className = '',
  compact = false,
  units = {},
  learningKind = 'learning',
  showLearning = true,
  showQuiz = true,
  showLegend = true,
  // 英単語・熟語は、テストを意味とスペルの2本で見せる（progress.spelling があるとき）。
  quizTitle,
  spellingTitle = 'スペル',
}) {
  return (
    <div className={cx('space-y-2.5', className)} data-learning-status-bars>
      {showLearning && (
        <StatusDistributionBar
          kind={learningKind}
          counts={progress?.learning}
          compact={compact}
          showLegend={showLegend}
          unit={units.learning ?? ''}
        />
      )}
      {showQuiz && (
        <StatusDistributionBar
          kind="quiz"
          counts={progress?.quiz}
          compact={compact}
          showLegend={showLegend}
          unit={units.quiz ?? ''}
          title={progress?.spelling ? quizTitle ?? '意味' : quizTitle}
        />
      )}
      {showQuiz && progress?.spelling && (
        <StatusDistributionBar
          kind="spelling"
          counts={progress.spelling}
          compact={compact}
          showLegend={showLegend}
          unit={units.quiz ?? ''}
          title={spellingTitle}
        />
      )}
    </div>
  )
}
