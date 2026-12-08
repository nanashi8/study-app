import { useMemo, useState } from 'react'
import { useStore, useScreenParam } from '../store/useStore.js'
import { introForUnit } from '../data/math-intros.js'
import { prereqOf, problemsForUnit, unitById } from '../data/math.js'
import { chaptersForUnit } from '../data/math-history.js'
import { mathExamKind, mathExamKindOf, MATH_EXAM_LEVELS } from '../data/math-exam.js'
import { mathGuidedWork } from '../data/math-guided-work.js'
import { mathUnitGuide, mathUnitTermsForProblem } from '../data/math-unit-guide.js'
import { latestStudyLog } from '../lib/studyLog.js'
import { latestMathExamAttempt } from '../lib/mathExamLog.js'
import { MATH_EXAM_RESULTS } from '../lib/mathExam.js'
import {
  MATH_UNIT_STEPS, MATH_UNIT_STEP_IDS, mathPracticeProblems, mathUnitStepProgress, nextMathUnitStep,
} from '../lib/mathUnitSteps.js'
import { readChoice } from '../lib/screenParams.js'
import { MathVisual } from '../components/MathVisual.jsx'
import { MathBlock, MathText } from '../components/MathText.jsx'
import { SpeechSettingsButton } from '../components/SpeechSettings.jsx'
import { Button, Chip, IconButton, cx } from '../components/ui.jsx'
import { rangeProgress, stepRangeValue } from '../lib/mathVisualControls.js'
import { readableMathAccent } from '../lib/mathVisualColors.js'
import {
  ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, Eye, Lightbulb, Sparkles,
} from '../components/Icons.jsx'
import './MathIntro.css'

// 数学の単元ページ。単元を3段で順に進める（lib/mathUnitSteps.js）。
//  ① この単元で学ぶこと … 考え方のまとめ・歴史上の発見（困っていたこと・使い方）・動かして確かめる図
//  ② 例題 … 単元の用語集と、例題ごとの用語・考え方。例題を解く画面（mathSolve）でも解く前に用語と考え方を出す
//  ③ 問題演習 … 入試演習を基礎→標準の順に、計算の経過を1行ずつ埋めて正解までたどる（mathExamSolve）
// どの段を開いているかは params.step に置き、例題や演習から戻っても同じ段で開く。

const defaultsFor = (intro) =>
  Object.fromEntries((intro?.controls ?? []).map((control) => [control.id, control.initial]))

const readStep = readChoice(MATH_UNIT_STEP_IDS, null)

export function MathIntroScreen() {
  const params = useStore((state) => state.params)
  const navigate = useStore((state) => state.navigate)
  const returnTo = useStore((state) => state.returnTo)
  const mathStoryLog = useStore((state) => state.mathStoryLog)
  const mathDone = useStore((state) => state.mathDone)
  const mathExamLog = useStore((state) => state.mathExamLog)
  const [savedStep, setStep] = useScreenParam('step', readStep)
  const unit = unitById(params.unitId)
  const intro = introForUnit(params.unitId)
  const guide = mathUnitGuide(params.unitId)

  // コンテンツ画面の「戻る」は履歴でなく、単元の選択画面へ。
  const backToMathUnits = () => returnTo('mathUnits')

  if (!unit || !intro || !guide) {
    return (
      <div className="relative flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="absolute right-3 top-3">
          <SpeechSettingsButton compact />
        </div>
        <div className="text-5xl">🧭</div>
        <p className="font-display text-lg font-extrabold text-ink">この単元は準備中です</p>
        <Button onClick={backToMathUnits}>戻る</Button>
      </div>
    )
  }

  const accent = readableMathAccent(unit.color)
  const progress = mathUnitStepProgress(unit.id, { mathStoryLog, mathDone, mathExamLog })
  // 初めて開いたときは、まだ終わっていない最初の段から。
  const step = savedStep ?? nextMathUnitStep(progress) ?? 'learn'
  const stepIndex = MATH_UNIT_STEP_IDS.indexOf(step)
  const returnHere = { screen: 'mathIntro', params: { unitId: unit.id, step } }
  const prereqs = prereqOf(unit.id).map(unitById).filter(Boolean)

  const openStep = (id) => {
    setStep(id)
    document.querySelector('[data-return-scroll="math-intro"]')?.scrollTo?.({ top: 0 })
  }

  const examples = problemsForUnit(unit.id)
  const practice = mathPracticeProblems(unit.id)
  const bottom = {
    learn: { label: '②例題へ進む', onClick: () => openStep('examples') },
    examples: {
      label: `例題を順に解く（${examples.length}問）`,
      onClick: () => navigate('mathSolve', { unitId: unit.id, returnTo: returnHere }),
    },
    practice: {
      label: `基礎から順に解く（${practice.length}問）`,
      onClick: () => navigate('mathExamSolve', {
        unitId: unit.id,
        ids: practice.map((problem) => problem.id),
        preserveOrder: true,
        title: `${unit.title}の問題演習`,
        returnTo: returnHere,
      }),
    },
  }[step]

  return (
    <div className="flex h-full flex-col" data-math-unit-page={unit.id} data-math-unit-step={step}>
      <div className="min-h-0 flex-1 overflow-y-auto" data-return-scroll="math-intro">
        <div
          className="relative overflow-hidden px-4 pb-4 pt-2 text-white"
          style={{ background: `linear-gradient(145deg, ${accent}, #312e81)` }}
        >
          <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-white/10" />
          <div className="relative flex items-center gap-2">
            <IconButton
              onClick={backToMathUnits}
              aria-label="単元一覧へ戻る"
              className="-ml-2 text-white active:bg-white/15"
            >
              <ChevronLeft size={24} />
            </IconButton>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[11px] font-extrabold text-white">
                <span>{unit.grade}</span>
                <span>•</span>
                <span>{unit.strand}</span>
              </div>
              <h1 className="truncate font-display text-xl font-extrabold">{unit.emoji} {unit.title}</h1>
            </div>
            <SpeechSettingsButton compact inverse />
          </div>
          <p className="relative mt-1 text-xs font-bold leading-relaxed text-white/90">{unit.desc}</p>
          {prereqs.length > 0 && (
            <p className="relative mt-1 text-[11px] font-bold text-white/80" data-math-unit-prereqs>
              {`先に学ぶ単元：${prereqs.map((item) => item.title).join('・')}`}
            </p>
          )}
        </div>

        {/* 3段の切り替え。段ごとに進み具合を出す。 */}
        <nav className="sticky top-0 z-10 border-b border-violet-100 bg-white/95 px-3 py-2 backdrop-blur" aria-label="単元の3段">
          <ol className="grid grid-cols-3 gap-1.5">
            {MATH_UNIT_STEPS.map((item) => {
              const selected = item.id === step
              const { done, total } = progress[item.id]
              const complete = total > 0 && done >= total
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => openStep(item.id)}
                    aria-current={selected ? 'step' : undefined}
                    className={cx(
                      'flex min-h-14 w-full flex-col items-center justify-center rounded-xl border-2 px-1 py-1.5 text-center transition-transform active:scale-[0.98]',
                      selected ? 'border-transparent text-white shadow-sm' : 'border-violet-100 bg-white text-ink',
                    )}
                    style={selected ? { backgroundColor: accent } : undefined}
                    data-math-unit-step-tab={item.id}
                  >
                    <span className="text-[13px] font-extrabold leading-tight">{`${item.number}${item.label}`}</span>
                    <span className={cx('mt-0.5 flex items-center gap-0.5 text-[11px] font-extrabold', selected ? 'text-white' : complete ? 'text-emerald-700' : 'text-ink/60')}>
                      {complete && <Check size={12} />}
                      {`${done}/${total}${item.unit}`}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>

        <div className="px-4 pb-6 pt-4">
          <h2 className="font-display text-lg font-extrabold text-ink" data-math-unit-step-title>
            {`${MATH_UNIT_STEPS[stepIndex].number} ${MATH_UNIT_STEPS[stepIndex].title}`}
          </h2>
          {step === 'learn' && (
            <LearnStep unit={unit} intro={intro} guide={guide} accent={accent} mathStoryLog={mathStoryLog} navigate={navigate} />
          )}
          {step === 'examples' && (
            <ExamplesStep unit={unit} guide={guide} examples={examples} mathDone={mathDone} accent={accent} navigate={navigate} returnHere={returnHere} />
          )}
          {step === 'practice' && (
            <PracticeStep unit={unit} practice={practice} mathExamLog={mathExamLog} accent={accent} navigate={navigate} returnHere={returnHere} />
          )}
        </div>
      </div>

      <div className="shrink-0 border-t border-violet-100 bg-white/95 p-3 backdrop-blur">
        <Button full size="lg" onClick={bottom.onClick} className="shadow-pop" data-math-unit-next={step}>
          {bottom.label} <ArrowRight size={19} />
        </Button>
      </div>
    </div>
  )
}

// ① この単元で学ぶこと：考え方のまとめ → 歴史上の発見と使い方 → 動かして確かめる。
function LearnStep({ unit, intro, guide, accent, mathStoryLog, navigate }) {
  const stories = chaptersForUnit(unit.id)
  const defaults = useMemo(() => defaultsFor(intro), [intro])
  const [session, setSession] = useState(() => ({ unitId: unit.id, values: defaults }))
  const values = session.unitId === unit.id ? session.values : defaults
  const setValue = (id, value) => {
    setSession((current) => ({
      unitId: unit.id,
      values: { ...(current.unitId === unit.id ? current.values : defaults), [id]: value },
    }))
  }
  const formula = intro.formula(values)
  const insight = intro.insight(values)

  return (
    <div className="mt-3 space-y-4">
      <section className="rounded-2xl bg-hint-soft px-4 py-3.5" data-math-unit-idea={unit.id}>
        <div className="flex items-center gap-2">
          <Lightbulb size={18} className="shrink-0 text-amber-600" />
          <h3 className="text-sm font-extrabold text-amber-900">身につける考え方</h3>
        </div>
        <ul className="mt-2 space-y-1.5">
          {guide.idea.map((line) => (
            <li key={line} className="flex gap-2 text-sm font-bold leading-relaxed text-amber-950/85">
              <span className="text-amber-600" aria-hidden="true">•</span>
              <span><MathText>{line}</MathText></span>
            </li>
          ))}
        </ul>
      </section>

      <section data-math-unit-history>
        <div className="flex items-center gap-2 px-1">
          <BookOpen size={17} className="shrink-0 text-violet-700" />
          <h3 className="text-sm font-extrabold text-violet-800">歴史上の発見と、画期的な使い方</h3>
        </div>
        <div className="mt-2 space-y-3">
          {stories.map((chapter) => {
            const understood = latestStudyLog(mathStoryLog, chapter.id)?.result === 'understood'
            return (
              <article key={chapter.id} className="rounded-2xl bg-white p-4 shadow-card" data-math-unit-story={chapter.id}>
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden="true">{chapter.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-extrabold text-ink/60">
                      {`${chapter.era}・${chapter.people.join('、') || chapter.place}`}
                    </p>
                    <h4 className="font-display text-base font-extrabold leading-snug text-ink">{chapter.headline}</h4>
                  </div>
                  {understood && <Chip className="shrink-0 bg-emerald-100 text-emerald-800">理解した</Chip>}
                </div>
                <div className="mt-3 rounded-xl bg-paper px-3 py-2.5">
                  <p className="text-[11px] font-extrabold text-violet-700">困っていたこと</p>
                  <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink/85"><MathText>{chapter.question}</MathText></p>
                </div>
                <p className="mt-2 text-sm font-bold leading-relaxed text-ink/80" data-math-unit-story-lead>
                  <MathText>{chapter.story[0]}</MathText>
                </p>
                {chapter.uses.length > 0 && (
                  <div className="mt-3" data-math-unit-uses>
                    <p className="text-[11px] font-extrabold text-emerald-800">今の使われ方</p>
                    <ul className="mt-1 space-y-1.5">
                      {chapter.uses.map((use) => (
                        <li key={use.title} className="flex gap-2 text-sm leading-relaxed">
                          <span aria-hidden="true">{use.emoji}</span>
                          <span className="min-w-0">
                            <span className="font-extrabold text-ink">{use.title}</span>
                            <span className="font-bold text-ink/75">{'：'}<MathText>{use.text}</MathText></span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => navigate('mathStory', { chapterId: chapter.id })}
                  className="mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-violet-50 px-3 text-sm font-extrabold text-violet-800 active:bg-violet-100"
                  data-math-unit-story-open={chapter.id}
                >
                  {understood ? '話を読み返す（図を動かす）' : '話を全部読んで、図を動かす'} <ArrowRight size={15} />
                </button>
              </article>
            )
          })}
        </div>
      </section>

      <section
        className="overflow-hidden rounded-[1.75rem] bg-white shadow-card"
        style={{ '--intro-color': accent }}
        aria-label={`${unit.title}の動く図`}
        data-math-unit-visual
      >
        <div className="px-4 pt-3.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-extrabold text-violet-800">
            <Sparkles size={13} /> 動かして確かめる
          </div>
          <h3 className="mt-2 font-display text-base font-extrabold leading-snug text-ink">{intro.question}</h3>
          <p className="mt-1 text-xs font-bold leading-relaxed text-ink/70">{intro.instruction}</p>
        </div>
        <div className="bg-gradient-to-b from-white to-paper px-2 pb-1 pt-2">
          <MathVisual intro={intro} values={values} unit={unit} label={`${intro.question}。${intro.instruction}`} />
        </div>
        <div className="space-y-3 border-t-2 border-violet-100 bg-violet-50/60 px-3 pb-4 pt-3" aria-label="図を動かす操作">
          {intro.controls.map((control) => (
            <VisualControl
              key={control.id}
              control={control}
              value={values[control.id]}
              color={accent}
              onChange={(value) => setValue(control.id, value)}
            />
          ))}
          <div className="rounded-2xl bg-white px-4 py-3">
            <div className="flex items-center gap-2">
              <Eye size={16} className="shrink-0 text-violet-700" />
              <p className="text-xs font-extrabold text-violet-700">いま図に出ている関係</p>
            </div>
            <MathBlock tex={formula} className="mt-1 text-ink [&_.katex]:text-[1.15rem]" />
            <p className="mt-1 text-sm font-bold leading-relaxed text-amber-900"><MathText>{insight}</MathText></p>
          </div>
        </div>
      </section>
    </div>
  )
}

// ② 例題：単元の用語集 → 例題ごとの用語。解く画面でも、解く前に用語と考え方を出す。
function ExamplesStep({ unit, guide, examples, mathDone, accent, navigate, returnHere }) {
  const doneSet = new Set(mathDone ?? [])
  return (
    <div className="mt-3 space-y-4">
      <p className="text-sm font-bold leading-relaxed text-ink/75">
        {'例題では、出てくる用語と考え方を先に確かめてから、計算の経過を1行ずつ埋めて解く。'}
      </p>
      <section className="rounded-2xl bg-white p-4 shadow-card" data-math-unit-glossary={unit.id}>
        <h3 className="text-sm font-extrabold text-violet-800">{`この単元の用語（${guide.terms.length}語）`}</h3>
        <dl className="mt-2 divide-y divide-violet-50">
          {guide.terms.map((entry) => (
            <div key={entry.term} className="py-2" data-math-unit-term={entry.term}>
              <dt className="font-display text-[15px] font-extrabold text-ink">{entry.term}</dt>
              <dd className="mt-0.5 text-sm font-bold leading-relaxed text-ink/75"><MathText>{entry.meaning}</MathText></dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h3 className="px-1 text-sm font-extrabold text-violet-800">{`例題（${examples.length}問）`}</h3>
        <ol className="mt-2 space-y-2">
          {examples.map((problem, index) => {
            const terms = mathUnitTermsForProblem(unit.id, problem, mathGuidedWork(problem.id))
            const done = doneSet.has(problem.id)
            return (
              <li key={problem.id} data-return-row={problem.id}>
                <button
                  type="button"
                  onClick={() => navigate('mathSolve', { unitId: unit.id, problemIds: [problem.id], title: `${unit.title}の例題${index + 1}`, returnTo: returnHere })}
                  className="flex w-full items-start gap-3 rounded-2xl bg-white p-3.5 text-left shadow-card active:scale-[0.99]"
                  data-math-unit-example={problem.id}
                >
                  <span
                    className={cx('mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold', done ? 'bg-emerald-100 text-emerald-700' : 'bg-violet-100 text-violet-800')}
                    aria-label={done ? `例題${index + 1}（解いた）` : `例題${index + 1}`}
                  >
                    {done ? <Check size={14} /> : index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold leading-relaxed text-ink/85">
                      <MathText>{problem.text ?? ''}</MathText>
                      {problem.prompt && <MathText>{` $${problem.prompt}$`}</MathText>}
                    </span>
                    <span className="mt-1.5 flex flex-wrap gap-1">
                      {terms.map((entry) => (
                        <span key={entry.term} className="rounded-full bg-paper px-2 py-0.5 text-[11px] font-extrabold text-ink/70">{entry.term}</span>
                      ))}
                    </span>
                  </span>
                  <span className="mt-1 shrink-0" style={{ color: accent }}><ArrowRight size={17} /></span>
                </button>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}

// ③ 問題演習：基礎→標準の順に並べ、1行ずつ経過を埋めて正解までたどる。
function PracticeStep({ unit, practice, mathExamLog, accent, navigate, returnHere }) {
  const kind = mathExamKind(mathExamKindOf(unit.id))
  const levels = ['basic', 'standard'].map((level) => ({
    level: MATH_EXAM_LEVELS[level],
    problems: practice.filter((problem) => (level === 'basic' ? problem.level === 'basic' : problem.level !== 'basic')),
  }))
  return (
    <div className="mt-3 space-y-4">
      <p className="text-sm font-bold leading-relaxed text-ink/75">
        {`${kind.title}の基礎から標準へ、段階的に解く。紙に計算はせず、計算の経過を1行ずつタイルで埋めて正解までたどる。行ごとの考え方はヒントで開ける。`}
      </p>
      {levels.map(({ level, problems }, levelIndex) => (
        <section key={level.id} data-math-unit-practice-level={level.id}>
          <div className="flex items-center gap-2 px-1">
            <Chip color={level.color} className="shrink-0 whitespace-nowrap">{`段階${levelIndex + 1}：${level.label}`}</Chip>
            <span className="text-xs font-bold text-ink/60">{level.note}</span>
          </div>
          <ol className="mt-2 space-y-2">
            {problems.map((problem, index) => {
              const latest = latestMathExamAttempt(mathExamLog, problem.id)
              const result = latest ? MATH_EXAM_RESULTS[latest.result] : null
              return (
                <li key={problem.id} data-return-row={problem.id}>
                  <button
                    type="button"
                    onClick={() => navigate('mathExamSolve', {
                      unitId: unit.id,
                      ids: [problem.id],
                      preserveOrder: true,
                      title: `${unit.title}：${level.label}${index + 1}`,
                      returnTo: returnHere,
                    })}
                    className="flex w-full items-start gap-3 rounded-2xl bg-white p-3.5 text-left shadow-card active:scale-[0.99]"
                    data-math-unit-practice={problem.id}
                  >
                    <span className="mt-0.5 shrink-0 text-xs font-extrabold" style={{ color: level.color }}>{`${level.label}${index + 1}`}</span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-3 block text-sm font-bold leading-relaxed text-ink/85"><MathText>{problem.text}</MathText></span>
                      {result && (
                        <span className="mt-1 block text-[11px] font-extrabold" style={{ color: result.color }}>{`前回：${result.short ?? result.label}`}</span>
                      )}
                    </span>
                    <span className="mt-1 shrink-0" style={{ color: accent }}><ArrowRight size={17} /></span>
                  </button>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </div>
  )
}

export function VisualControl({ control, value, color, onChange }) {
  const shown = control.valueLabel ? control.valueLabel(value) : String(value)

  if (control.type === 'options') {
    return (
      <fieldset
        className="rounded-2xl border-2 bg-white p-3 shadow-sm"
        style={{ borderColor: `${color}70` }}
      >
        <legend className="px-1 text-sm font-extrabold text-ink">{control.label}</legend>
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${control.options.length}, minmax(0, 1fr))` }}>
          {control.options.map((option) => {
            const selected = String(value) === String(option.value)
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() => onChange(option.value)}
                className={cx(
                  'flex min-h-12 items-center justify-center gap-1 rounded-xl border-2 px-2 py-2.5 text-sm font-extrabold transition-all focus-visible:outline-3 focus-visible:outline-offset-2 active:scale-[0.98]',
                  selected
                    ? 'text-white shadow-md'
                    : 'border-slate-500 bg-white text-ink/80 shadow-sm active:bg-violet-50',
                )}
                style={selected
                  ? { backgroundColor: color, borderColor: color, outlineColor: color }
                  : { outlineColor: color }}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </fieldset>
    )
  }

  const progress = rangeProgress(control, value)
  const atMin = Number(value) <= Number(control.min)
  const atMax = Number(value) >= Number(control.max)
  const inputId = `math-control-${control.id}`

  return (
    <fieldset
      className="rounded-2xl border-2 bg-white p-3 shadow-sm"
      style={{ borderColor: `${color}70` }}
    >
      <legend className="sr-only">{control.label}</legend>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor={inputId} className="text-sm font-extrabold text-ink">
          {control.label}
        </label>
        <output
          htmlFor={inputId}
          className="min-w-14 rounded-full px-3 py-1.5 text-center text-sm font-extrabold text-white shadow-sm"
          style={{ backgroundColor: color }}
          aria-live="polite"
        >
          {shown}
        </output>
      </div>

      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={() => onChange(stepRangeValue(control, value, -1))}
          disabled={atMin}
          className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 bg-white transition-transform focus-visible:outline-3 focus-visible:outline-offset-2 active:scale-95 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-300"
          style={atMin ? undefined : { color, borderColor: color, outlineColor: color }}
          aria-label={`${control.label}：前の値`}
          aria-controls={inputId}
        >
          <ChevronLeft size={21} />
        </button>

        <div className="min-w-0 flex-1">
          <input
            id={inputId}
            type="range"
            min={control.min}
            max={control.max}
            step={control.step}
            value={value}
            onChange={(event) => onChange(Number(event.target.value))}
            className="math-visual-range"
            style={{
              '--range-color': color,
              '--range-progress': `${progress}%`,
            }}
            aria-label={control.label}
            aria-valuetext={shown}
          />
          <span className="-mt-0.5 flex justify-between gap-3 text-xs font-extrabold text-ink/75" aria-hidden="true">
            <span>{control.valueLabel ? control.valueLabel(control.min) : control.min}</span>
            <span className="text-right">{control.valueLabel ? control.valueLabel(control.max) : control.max}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onChange(stepRangeValue(control, value, 1))}
          disabled={atMax}
          className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 bg-white transition-transform focus-visible:outline-3 focus-visible:outline-offset-2 active:scale-95 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-300"
          style={atMax ? undefined : { color, borderColor: color, outlineColor: color }}
          aria-label={`${control.label}：次の値`}
          aria-controls={inputId}
        >
          <ChevronRight size={21} />
        </button>
      </div>
    </fieldset>
  )
}
