import { useScreenParam, useStore } from '../store/useStore.js'
import { SUBJECTS, bookMeta, getSubjectQuestion } from '../data/subjects/index.js'
import {
  SUBJECT_DIAGNOSTIC_SCOPES,
  SUBJECT_DIAGNOSTIC_VERDICTS,
  examFrequencyOf,
  nextSubjectDiagnosticRun,
  readSubjectDiagnosticScope,
  subjectDiagnosticBooks,
  subjectDiagnosticHistory,
  subjectDiagnosticPracticeIds,
  subjectDiagnosticScopes,
  subjectDiagnosticUnit,
  subjectDiagnosticUnits,
  summarizeSubjectDiagnostic,
} from '../lib/subjectDiagnostic.js'
import { formatNumberAnswer } from '../lib/subjectPractice.js'
import { formatStudyDay } from '../lib/studyLog.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { SubjectText } from '../components/SubjectText.jsx'
import { Button, Card, cx } from '../components/ui.jsx'
import { ArrowRight, BookOpen } from '../components/Icons.jsx'

// 社会・理科の実力診断。始める → 演習の画面で全単元を通しで解く（途中で中断できる）→ 冊ごとのマップと一覧で弱点の単元を見つける。
// 社会は、中学社会・高校地理・高校歴史の範囲を上の切り替えで選ぶ（記録は範囲ごと）。弱点の単元は、入試によく出る順に並べる。受けるたびに前の回と別の問題を出し、回ごとの成績を履歴から開ける。
const VERDICT_TONE = Object.freeze({
  ok: 'bg-emerald-500 text-white',
  unsure: 'bg-amber-300 text-amber-950',
  weak: 'bg-rose-500 text-white',
  pending: 'bg-slate-300 text-slate-700',
  todo: 'bg-slate-100 text-slate-500',
})
const LIST_SHOWN = 5
const readView = (value) => (value === 'start' ? 'start' : 'result')
const readList = (value) => (['weak', 'unsure', 'unchecked'].includes(value) ? value : null)
const readAttempt = (value) => (Number.isSafeInteger(value) ? value : null)
const readText = (value) => (typeof value === 'string' ? value : null)
const attemptLabel = (attempt) => `第${attempt + 1}回`

function SubjectDiagnosticScreen({ subject }) {
  const meta = SUBJECTS[subject]
  const navigate = useStore((state) => state.navigate)
  const record = useStore((state) => state.subjectDiagnostics)
  const startDiagnostic = useStore((state) => state.startSubjectDiagnostic)
  const replaceParams = useStore((state) => state.replaceParams)
  const [scopeId] = useScreenParam('scope', (value) => readSubjectDiagnosticScope(subject, value) ?? subject)
  const scope = SUBJECT_DIAGNOSTIC_SCOPES[scopeId]
  const [view, setView] = useScreenParam('view', readView)
  const [attempt, setAttempt] = useScreenParam('attempt', readAttempt)
  const current = summarizeSubjectDiagnostic(record, scopeId)
  // 履歴から開いた回（受けている回なら、いつもの結果）。
  const summary = attempt != null ? summarizeSubjectDiagnostic(record, scopeId, attempt) ?? current : current
  const history = subjectDiagnosticHistory(record, scopeId)

  const startRun = () => {
    const ids = nextSubjectDiagnosticRun(useStore.getState().subjectDiagnostics, scopeId)
    if (!ids.length) return
    navigate(meta.screens.practice, {
      ids,
      size: ids.length,
      preserveOrder: true,
      mixed: true,
      diagnostic: scopeId,
      title: `${scope.label}の実力診断`,
      returnTo: { screen: meta.screens.diagnostic, params: { scope: scopeId, view: 'result' } },
    })
  }
  const begin = () => {
    startDiagnostic(scopeId)
    setAttempt(null)
    setView('result')
    startRun()
  }

  // 範囲を替えたら、その範囲の受けている回の結果（まだなら始める画面）から見る。
  const switcher = <ScopeSwitch subject={subject} value={scopeId} onChange={(next) => replaceParams({ scope: next })} />

  if (view === 'start' || !summary) {
    return <DiagnosticStart scope={scope} switcher={switcher} current={current} onBegin={begin} onBack={current ? () => setView('result') : null} />
  }
  return (
    <DiagnosticResult
      meta={meta}
      scope={scope}
      switcher={switcher}
      summary={summary}
      history={history}
      onContinue={startRun}
      onRestart={() => setView('start')}
      onOpenAttempt={(next) => setAttempt(next === current?.attempt ? null : next)}
    />
  )
}

function DiagnosticStart({ scope, switcher, current, onBegin, onBack }) {
  const allUnits = subjectDiagnosticUnits(scope.id)
  const books = subjectDiagnosticBooks(scope.id)
  const total = allUnits.length
  const nextAttempt = (current?.attempt ?? -1) + 1
  return (
    <div className="pb-6" data-subject-diagnostic-start={scope.id}>
      <ScreenHeader title={`${scope.label}の実力診断`} subtitle={`${scope.range}の全単元を解いて、弱点の単元を見つける`} />
      <div className="space-y-3 px-4 pt-3">
        {switcher}
        <Card className="p-4">
          <h2 className="font-display text-base font-extrabold text-ink">{'範囲'}</h2>
          <div className={cx('mt-3 grid gap-2', books.length === 2 ? 'grid-cols-2' : 'grid-cols-3')}>
            {books.map((book) => (
              <Stat key={book.id} value={allUnits.filter((unit) => unit.book === book.id).length} label={`${book.label}の単元`} className="text-ink" />
            ))}
          </div>
        </Card>
        <Card className="space-y-2 p-4 text-sm font-bold text-ink/70">
          <h2 className="font-display text-base font-extrabold text-ink">{'すすめ方'}</h2>
          <p>{`${scope.exam}の形の問題を、1単元2問ずつ、${total}単元で${total * 2}問を通しで出します。`}</p>
          <p>{'1問でもまちがえた単元は、数問あとに確かめの問題をもう1問出します。'}</p>
          <p>{'2問とも正解なら「できた」、確かめを入れた3問のうち2問正解なら「あやふや」、正解が1問か0問なら「弱点」です。'}</p>
          <p>{'いつでも「中断して弱点を見る」を押せます。そこまでの弱点が見られ、続きからも解けます。'}</p>
          <p>{'わからない問題は「わからない」を押すと、結果が正確になります。'}</p>
          <p>{'受け直すたびに、前の回と別の問題を出します。'}</p>
        </Card>
        {current && (
          <p className="px-1 text-xs font-bold text-ink/50">
            {current.finished
              ? `始めると${attemptLabel(nextAttempt)}になります。これまでの回の成績は残ります。`
              : `いまの${attemptLabel(current.attempt)}（${current.solved}/${current.total}単元）は途中のまま残り、新しい回は最初からになります。`}
          </p>
        )}
        <Button full size="lg" onClick={onBegin} data-subject-diagnostic-begin>
          {`診断を始める（${attemptLabel(nextAttempt)}）`} <ArrowRight size={18} />
        </Button>
        {onBack && <Button full variant="ghost" onClick={onBack}>{'いまの診断の結果へ戻る'}</Button>}
      </div>
    </div>
  )
}

function DiagnosticResult({ meta, scope, switcher, summary, history, onContinue, onRestart, onOpenAttempt }) {
  const navigate = useStore((state) => state.navigate)
  const [chosenList, setList] = useScreenParam('list', readList)
  // 欄を選ぶまでは弱点。中断して、確かめ前の単元しかないときは、その欄から見せる。
  const list = chosenList ?? (!summary.weak.length && summary.unchecked.length ? 'unchecked' : 'weak')
  const [selectedId, setSelectedId] = useScreenParam('unit', readText)
  const [more, setMore] = useScreenParam('more', (value) => value === true)
  const { counts } = summary
  const { subject } = scope
  const returnTo = {
    screen: meta.screens.diagnostic,
    params: { scope: scope.id, view: 'result', list, unit: selectedId, more, attempt: summary.isCurrent ? null : summary.attempt },
  }
  const openUnit = (unit) => navigate(meta.screens.unit, { unitId: unit.id })
  const practiceUnit = (unit) => navigate(meta.screens.practice, { unitId: unit.id, title: `${unit.title}の演習`, returnTo })
  const practiceWeak = () => navigate(meta.screens.practice, {
    ids: subjectDiagnosticPracticeIds(summary.weak),
    mixed: true,
    title: `弱点の${summary.weak.length}単元`,
    returnTo,
  })
  const rows = summary[list]
  const shown = more ? rows : rows.slice(0, LIST_SHOWN)
  const selected = selectedId ? subjectDiagnosticUnit(scope.id, selectedId) : null

  return (
    <div className="pb-6" data-subject-diagnostic-result={scope.id}>
      <ScreenHeader title={`${scope.label}の実力診断`} subtitle={`${attemptLabel(summary.attempt)}・${scope.exam}・${summary.total}単元`} />
      <div className="space-y-3 px-4 pt-3">
        {switcher}
        <Card className="p-4" data-subject-diagnostic-summary data-attempt={summary.attempt}>
          {!summary.isCurrent && (
            <p className="mb-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-ink/60" data-subject-diagnostic-past>
              {`${attemptLabel(summary.attempt)}（${formatStudyDay(summary.day)}）の結果を見ています。`}
            </p>
          )}
          <h2 className="font-display text-xl font-extrabold text-ink">
            {summary.solved === 0 && !summary.unchecked.length
              ? 'まだ結果の出た単元はありません'
              : summary.finished
                ? counts.weak ? `弱点は ${counts.weak}単元` : '弱点の単元はありません'
                : counts.weak ? `ここまでの弱点は ${counts.weak}単元` : 'ここまでに弱点と決まった単元はありません'}
          </h2>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Stat value={counts.ok} label="できた" className="text-emerald-600" />
            <Stat value={counts.unsure} label="あやふや" className="text-amber-600" />
            <Stat value={counts.weak} label="弱点" className="text-rose-600" />
          </div>
          <p className="mt-3 text-xs font-bold text-ink/50">
            {summary.finished
              ? `${summary.total}単元すべてを解きました。`
              : `${summary.total}単元中 ${summary.solved}単元の結果が出ました。${summary.unchecked.length ? `まちがえて確かめ前の単元が ${summary.unchecked.length}単元あります。` : ''}`}
          </p>
          {summary.isCurrent && !summary.finished && (
            <Button full className="mt-3" onClick={onContinue} data-subject-diagnostic-next>
              {counts.todo === summary.total ? '解き始める' : '続きを解く'} <ArrowRight size={18} />
            </Button>
          )}
          {!summary.isCurrent && (
            <Button full variant="secondary" className="mt-3" onClick={() => onOpenAttempt(null)}>
              {'いまの回の結果へ戻る'}
            </Button>
          )}
        </Card>

        <Card className="p-4">
          <h2 className="font-display text-base font-extrabold text-ink">{'まず直す単元'}</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <ListTab active={list === 'weak'} tone="rose" onClick={() => { setList('weak'); setMore(false) }}>{`弱点 ${counts.weak}`}</ListTab>
            <ListTab active={list === 'unsure'} tone="amber" onClick={() => { setList('unsure'); setMore(false) }}>{`あやふや ${counts.unsure}`}</ListTab>
            {(summary.unchecked.length > 0 || list === 'unchecked') && (
              <ListTab active={list === 'unchecked'} tone="slate" onClick={() => { setList('unchecked'); setMore(false) }}>{`確かめ前 ${summary.unchecked.length}`}</ListTab>
            )}
          </div>
          {list === 'unchecked' && (
            <p className="mt-2 text-xs font-bold text-ink/50">{'まちがえた単元のうち、確かめの問題がまだの単元です。続きを解くと、弱点かあやふやかが決まります。'}</p>
          )}
          <p className="mt-2 text-xs font-bold text-ink/50">{`${scope.exam}によく出る単元から並べています。上から順に直すと、得点につながりやすくなります。`}</p>
          <ol className="mt-2 space-y-2">
            {shown.map((unit) => (
              <li key={unit.id} className="rounded-2xl border border-slate-200 p-3" data-subject-diagnostic-unit={unit.id}>
                <UnitName scope={scope} unit={unit} />
                <UnitActions unit={unit} onRead={openUnit} onPractice={practiceUnit} />
              </li>
            ))}
          </ol>
          {!rows.length && <p className="text-xs font-bold text-ink/45">{'この欄に入る単元はありません。'}</p>}
          {!more && rows.length > LIST_SHOWN && (
            <Button full size="sm" variant="ghost" className="mt-2" onClick={() => setMore(true)} data-subject-diagnostic-more>
              {`残り ${rows.length - LIST_SHOWN}単元も見る`}
            </Button>
          )}
          {list === 'weak' && summary.weak.length > 1 && (
            <Button full className="mt-3" onClick={practiceWeak} data-subject-diagnostic-weak-practice>
              {`弱点の${summary.weak.length}単元をまとめて演習`}
            </Button>
          )}
        </Card>

        <Card className="p-4" data-subject-diagnostic-map>
          <h2 className="font-display text-base font-extrabold text-ink">{'弱点マップ'}</h2>
          <p className="mt-1 text-xs font-bold text-ink/50">{'四角1つが1単元で、教科書の順に並んでいます。押すと、解いた問題が見られます。'}</p>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold text-ink/55">
            {['ok', 'unsure', 'weak', 'pending', 'todo'].map((key) => (
              <span key={key} className="inline-flex items-center gap-1">
                <span className={cx('h-3 w-3 rounded-[3px]', VERDICT_TONE[key])} />
                {SUBJECT_DIAGNOSTIC_VERDICTS[key]}
              </span>
            ))}
          </div>
          <div className="mt-3 space-y-4">
            {summary.books.map((row) => (
              <BookMap key={row.book.id} row={row} summary={summary} selectedId={selected?.id ?? null} onSelect={setSelectedId}>
                {selected?.book === row.book.id && (
                  <UnitSheet scope={scope} unit={selected} summary={summary} onRead={openUnit} onPractice={practiceUnit} />
                )}
              </BookMap>
            ))}
          </div>
        </Card>

        <AttemptHistory history={history} viewing={summary.attempt} onOpen={onOpenAttempt} />

        <Button full variant="secondary" onClick={onRestart} data-subject-diagnostic-restart>{'もう一度、最初から診断する'}</Button>
      </div>
    </div>
  )
}

// 範囲の切り替え（社会だけ。範囲が1つの理科には出さない）。
function ScopeSwitch({ subject, value, onChange }) {
  const scopes = subjectDiagnosticScopes(subject)
  if (scopes.length < 2) return null
  return (
    <div className="grid grid-cols-3 gap-1 rounded-2xl bg-brand-50 p-1" role="group" aria-label="診断の範囲を選ぶ">
      {scopes.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => { if (item.id !== value) onChange(item.id) }}
          aria-pressed={item.id === value}
          className={cx(
            'min-h-11 rounded-xl px-1 py-1.5 font-display text-sm font-extrabold transition-colors',
            item.id === value ? 'bg-white text-brand-700 shadow-sm' : 'text-ink/55 active:bg-white/70',
          )}
          data-subject-diagnostic-scope={item.id}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

function Stat({ value, label, className }) {
  return (
    <div className="rounded-xl bg-slate-50 px-2.5 py-2">
      <p className={cx('font-display text-2xl font-extrabold leading-none', className)}>{value}</p>
      <p className="mt-1 text-[11px] font-bold text-ink/50">{label}</p>
    </div>
  )
}

function ListTab({ active, tone, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cx(
        'min-h-11 rounded-full border px-4 text-xs font-extrabold',
        !active && 'border-slate-200 bg-white text-ink/55',
        active && tone === 'rose' && 'border-rose-300 bg-rose-50 text-rose-600',
        active && tone === 'amber' && 'border-amber-300 bg-amber-50 text-amber-700',
        active && tone === 'slate' && 'border-slate-400 bg-slate-100 text-slate-700',
      )}
      {...props}
    >
      {children}
    </button>
  )
}

function UnitName({ scope, unit, verdict = null }) {
  const book = bookMeta(scope.subject, unit.book)
  return (
    <>
      <p className="font-extrabold leading-relaxed text-ink">
        <SubjectText>{unit.title}</SubjectText>
        {verdict && <span className="ml-2 text-xs font-bold text-ink/50">{SUBJECT_DIAGNOSTIC_VERDICTS[verdict]}</span>}
      </p>
      <p className="mt-0.5 text-[11px] font-bold text-ink/50">
        {`${book.label}・${scope.exam === '共通テスト' ? '共通テスト' : '入試'}での出題 ${examFrequencyOf(unit)}問`}
      </p>
    </>
  )
}

function UnitActions({ unit, onRead, onPractice }) {
  return (
    <div className="mt-2 flex gap-2">
      <Button size="sm" variant="secondary" className="flex-1" onClick={() => onRead(unit)} data-subject-diagnostic-read={unit.id}>
        <BookOpen size={15} /> {'要点を読む'}
      </Button>
      <Button size="sm" className="flex-1" onClick={() => onPractice(unit)} data-subject-diagnostic-practice={unit.id}>
        {'この単元を演習'}
      </Button>
    </div>
  )
}

function BookMap({ row, summary, selectedId, onSelect, children }) {
  const rate = row.rate == null ? null : Math.round(row.rate * 100)
  return (
    <section data-subject-diagnostic-book={row.book.id}>
      <h3 className="flex items-baseline justify-between gap-2 border-b border-slate-200 pb-1 text-sm font-extrabold text-ink">
        <span>{`${row.book.emoji} ${row.book.label}`}</span>
        <span className="text-[11px] font-bold text-ink/50">{rate == null ? 'まだ' : `できた ${rate}%・弱点 ${row.weak}単元`}</span>
      </h3>
      <div className="mt-2 space-y-2">
        {row.parts.map(({ part, units }) => (
          <div key={part}>
            <p className="text-[11px] font-bold leading-relaxed text-ink/55"><SubjectText>{part}</SubjectText></p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {units.map((unit) => {
                const verdict = summary.verdictOf(unit)
                return (
                  <button
                    key={unit.id}
                    type="button"
                    aria-label={`${unit.title}：${SUBJECT_DIAGNOSTIC_VERDICTS[verdict]}`}
                    aria-pressed={selectedId === unit.id}
                    data-subject-diagnostic-cell={unit.id}
                    data-verdict={verdict}
                    onClick={() => onSelect(unit.id)}
                    className={cx(
                      'h-9 w-9 rounded-lg text-xs font-extrabold tabular-nums',
                      VERDICT_TONE[verdict],
                      selectedId === unit.id && 'ring-2 ring-ink ring-offset-1',
                    )}
                  >
                    {row.units.indexOf(unit) + 1}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      {children}
    </section>
  )
}

const answerText = (question) => (question.kind === 'number'
  ? formatNumberAnswer(question)
  : question.kind === 'order' ? question.items.join(' → ') : question.answer)

function UnitSheet({ scope, unit, summary, onRead, onPractice }) {
  const answers = summary.answersOf(unit)
  return (
    <div className="mt-3 rounded-2xl border border-slate-200 p-3" data-subject-diagnostic-sheet={unit.id}>
      <UnitName scope={scope} unit={unit} verdict={summary.verdictOf(unit)} />
      <div className="mt-2 space-y-2">
        {!answers.length && <p className="text-xs font-bold text-ink/45">{'まだ解いていません。'}</p>}
        {answers.map(({ id, ok }) => {
          const question = getSubjectQuestion(id)
          if (!question) return null
          return (
            <div key={id} className="rounded-xl bg-slate-50 px-3 py-2 text-sm" data-subject-diagnostic-answer={id}>
              <p className="font-bold leading-relaxed text-ink"><SubjectText>{question.text}</SubjectText></p>
              <p className="mt-1 text-xs font-extrabold leading-relaxed">
                <span className={ok ? 'text-emerald-600' : 'text-rose-500'}>{ok ? '○ 正解' : '× まちがい'}</span>
                <span className="ml-2 text-ink/60">{'答え '}<SubjectText>{answerText(question)}</SubjectText></span>
              </p>
            </div>
          )
        })}
      </div>
      <UnitActions unit={unit} onRead={onRead} onPractice={onPractice} />
    </div>
  )
}

// 回ごとの成績。新しい回から並べ、前に解き終えた回から弱点がいくつ増減したかを添える。押すとその回の結果を開く。
function AttemptHistory({ history, viewing, onOpen }) {
  if (!history.length) return null
  return (
    <Card className="p-4" data-subject-diagnostic-history>
      <h2 className="font-display text-base font-extrabold text-ink">{'これまでの回'}</h2>
      <p className="mt-1 text-xs font-bold text-ink/50">{'押すと、その回の弱点の一覧とマップが見られます。'}</p>
      <div className="mt-2 space-y-2">
        {history.map((row) => (
          <button
            key={row.attempt}
            type="button"
            aria-pressed={row.attempt === viewing}
            data-subject-diagnostic-attempt={row.attempt}
            onClick={() => onOpen(row.attempt)}
            className={cx(
              'w-full rounded-2xl border px-3 py-2.5 text-left',
              row.attempt === viewing ? 'border-brand-400 bg-brand-50' : 'border-slate-200 bg-white',
            )}
          >
            <span className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-extrabold text-ink">{attemptLabel(row.attempt)}</span>
              <span className="shrink-0 text-[11px] font-bold text-ink/45">{formatStudyDay(row.day)}</span>
            </span>
            <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs font-bold tabular-nums">
              <span className="text-emerald-600">{`できた ${row.counts.ok}`}</span>
              <span className="text-amber-600">{`あやふや ${row.counts.unsure}`}</span>
              <span className="text-rose-600">{`弱点 ${row.counts.weak}`}</span>
              {!row.finished && <span className="text-ink/45">{`途中 ${row.solved}/${row.total}単元`}</span>}
            </span>
            {row.change && (
              <span className={cx('mt-0.5 block text-[11px] font-extrabold', row.change.weak < 0 ? 'text-emerald-600' : row.change.weak > 0 ? 'text-rose-500' : 'text-ink/45')}>
                {row.change.weak === 0
                  ? `${attemptLabel(row.change.attempt)}と弱点の数は同じ`
                  : `${attemptLabel(row.change.attempt)}から弱点 ${row.change.weak > 0 ? '+' : '−'}${Math.abs(row.change.weak)}`}
              </span>
            )}
          </button>
        ))}
      </div>
    </Card>
  )
}

export function SocialDiagnosticScreen() {
  return <SubjectDiagnosticScreen subject="social" />
}

export function ScienceDiagnosticScreen() {
  return <SubjectDiagnosticScreen subject="science" />
}
