import { useMemo, useState } from 'react'
import { todayIndex, useStore, useScreenParam } from '../store/useStore.js'
import { introForUnit } from '../data/math-intros.js'
import { prereqOf, problemsForUnit, unitById } from '../data/math.js'
import { chaptersForUnit } from '../data/math-history.js'
import { mathExamKind, mathExamKindOf, MATH_EXAM_LEVELS } from '../data/math-exam.js'
import { mathGuidedWork } from '../data/math-guided-work.js'
import { mathUnitGuide, mathUnitTermsForProblem } from '../data/math-unit-guide.js'
import { mathUnitArticle } from '../data/math-unit-articles.js'
import { toolboxForUnit } from '../data/math-unit-tools.js'
import { latestStudyLog } from '../lib/studyLog.js'
import { latestMathExamAttempt } from '../lib/mathExamLog.js'
import { MATH_EXAM_RESULTS, examProblemPreview } from '../lib/mathExam.js'
import { MATH_CALC_PER_UNIT, isMathCalcUnit, mathCalcSolvedCount } from '../lib/mathCalc.js'
import {
  MATH_UNIT_STEPS, MATH_UNIT_STEP_IDS, mathPracticeProblems, mathUnitStepProgress, nextMathUnitStep,
} from '../lib/mathUnitSteps.js'
import { readChoice } from '../lib/screenParams.js'
import { MathVisual } from '../components/MathVisual.jsx'
import { MathHistoryVisual } from '../components/MathHistoryVisual.jsx'
import { MathUnitToolVisual } from '../components/MathUnitTools.jsx'
import { StudySelfCheck } from '../components/GrammarStudyRecord.jsx'
import { MathBlock, MathText } from '../components/MathText.jsx'
import { SpeechSettingsButton } from '../components/SpeechSettingsButton.jsx'
import { Button, Chip, IconButton, cx } from '../components/ui.jsx'
import { rangeProgress, stepRangeValue } from '../lib/mathVisualControls.js'
import { readableMathAccent } from '../lib/mathVisualColors.js'
import {
  ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, Eye, Lightbulb, Sparkles,
} from '../components/Icons.jsx'
import './MathIntro.css'

// 数学の単元ページ。単元を3段で順に進める（lib/mathUnitSteps.js）。
//  ① この単元で学ぶこと … 読み物（歴史上の発見を、見出し・リード文・年表・話の全文・使われ方・まとめで読む）と、
//                         そのあとの道具箱（単元の図・確かめの道具・歴史の話の図を、手で動かして確かめる）
//  ② 例題 … 単元の用語集と、例題ごとの用語・考え方。例題を解く画面（mathSolve）でも解く前に用語と考え方を出す
//  ③ 問題演習 … 入試演習を基礎→標準の順に、計算の経過を1行ずつ埋めて正解までたどる（mathExamSolve）
// どの段を開いているかは params.step に置き、例題や演習から戻っても同じ段で開く。

const defaultsFor = (tool) =>
  Object.fromEntries((tool?.controls ?? []).map((control) => [control.id, control.initial]))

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

// ① この単元で学ぶこと：読み物（見出し・リード文・年表・歴史の話の全文・使われ方・まとめ）→ 道具箱（手で動かす道具）。
function LearnStep({ unit, intro, guide, accent, mathStoryLog, navigate }) {
  const stories = chaptersForUnit(unit.id)
  const article = mathUnitArticle(unit.id)
  const tools = toolboxForUnit(unit.id, intro, stories)
  const recordMathStory = useStore((state) => state.recordMathStory)
  return (
    <div className="mt-3 space-y-6">
      <UnitArticle
        unit={unit}
        article={article}
        guide={guide}
        stories={stories}
        accent={accent}
        mathStoryLog={mathStoryLog}
        navigate={navigate}
        onRecord={(result) => stories.forEach((chapter) => recordMathStory(chapter.id, result))}
      />
      <section aria-label="道具箱" data-math-unit-toolbox={tools.length}>
        <div className="rounded-2xl px-4 py-3.5 text-white" style={{ background: `linear-gradient(135deg, ${accent}, #312e81)` }}>
          <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-white/90"><Sparkles size={13} /> 読んだら、さわって確かめる</p>
          <h3 className="mt-0.5 font-display text-lg font-extrabold">{`道具箱（${tools.length}個）`}</h3>
          <p className="mt-1 text-[13px] font-bold leading-relaxed text-white/90">
            {'つまみやボタンを動かすと、図と式がいっしょに変わる。読み物に出てきた考えを、自分の手で確かめよう。'}
          </p>
        </div>
        <div className="mt-3 space-y-4">
          {tools.map((tool, index) => (
            <ToolCard key={tool.key} tool={tool} number={index + 1} unit={unit} accent={accent} />
          ))}
        </div>
      </section>
    </div>
  )
}

const readingMinutes = (texts) => Math.max(1, Math.ceil(texts.join('').replace(/\$[^$]*\$/g, '').length / 500))

/** 読み物。雑誌や百科事典の記事のように、見出し → リード文 → 年表 → 話ごとの本文 → まとめ の順に読む。 */
function UnitArticle({ unit, article, guide, stories, accent, mathStoryLog, navigate, onRecord }) {
  const timeline = [...stories].sort((a, b) => a.year - b.year)
  const minutes = readingMinutes([
    article.lead,
    ...stories.flatMap((chapter) => [chapter.question, ...chapter.story, ...chapter.uses.map((use) => use.text)]),
    ...guide.idea,
  ])
  return (
    <article className="overflow-hidden rounded-[1.5rem] bg-white shadow-card" data-math-unit-article={unit.id}>
      <header className="px-5 pb-4 pt-5" style={{ background: `linear-gradient(180deg, ${accent}14, #ffffff)` }}>
        <p className="flex items-center gap-1.5 text-[11px] font-extrabold" style={{ color: accent }}>
          <BookOpen size={13} />
          <span>{`読み物・${unit.strand}`}</span>
          <span className="text-ink/45">{`・読む時間 約${minutes}分`}</span>
        </p>
        <h3 className="mt-1.5 font-display text-[1.45rem] font-extrabold leading-snug text-ink" data-math-unit-article-headline>
          {article.headline}
        </h3>
        <p className="mt-3 border-l-4 pl-3 text-[15px] font-bold leading-[1.9] text-ink/80" style={{ borderColor: accent }} data-math-unit-article-lead>
          <MathText>{article.lead}</MathText>
        </p>
      </header>

      {timeline.length > 1 && (
        <aside className="mx-5 rounded-xl bg-paper px-3.5 py-3" aria-label="年表" data-math-unit-timeline>
          <p className="text-[11px] font-extrabold text-ink/60">年表</p>
          <ol className="mt-1.5 space-y-1.5 border-l-2 pl-3" style={{ borderColor: `${accent}55` }}>
            {timeline.map((chapter) => (
              <li key={chapter.id} className="relative text-[13px] leading-snug" data-math-unit-timeline-item={chapter.id}>
                <span className="absolute -left-[1.05rem] top-1.5 h-2 w-2 rounded-full" style={{ background: accent }} aria-hidden="true" />
                <span className="block text-[11px] font-extrabold text-ink/55">{chapter.era}</span>
                <span className="font-extrabold text-ink">{chapter.title}</span>
              </li>
            ))}
          </ol>
        </aside>
      )}

      <div className="divide-y divide-violet-50" data-math-unit-history>
        {stories.map((chapter, index) => {
          const understood = latestStudyLog(mathStoryLog, chapter.id)?.result === 'understood'
          return (
            <section key={chapter.id} className="px-5 py-5" data-math-unit-story={chapter.id}>
              <p className="text-[11px] font-extrabold text-ink/55">
                {`${stories.length > 1 ? `話${index + 1}・` : ''}${chapter.era}・${chapter.place}`}
              </p>
              <h4 className="mt-1 font-display text-[1.1rem] font-extrabold leading-snug text-ink">
                <span className="mr-1" aria-hidden="true">{chapter.emoji}</span>{chapter.headline}
              </h4>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                {chapter.people.length > 0 && (
                  <span className="text-[11px] font-bold text-ink/55">{`人物：${chapter.people.join('・')}`}</span>
                )}
                {understood && <Chip className="bg-emerald-100 text-emerald-800">理解した</Chip>}
              </div>
              <blockquote className="mt-3 rounded-r-xl border-l-4 px-3 py-2.5" style={{ borderColor: accent, background: `${accent}0d` }} data-math-unit-story-question>
                <p className="text-[11px] font-extrabold" style={{ color: accent }}>困っていたこと</p>
                <p className="mt-0.5 text-[15px] font-extrabold leading-relaxed text-ink/85"><MathText>{chapter.question}</MathText></p>
              </blockquote>
              <div className="mt-3 space-y-3" data-math-unit-story-body>
                {chapter.story.map((paragraph, paragraphIndex) => (
                  <p key={paragraphIndex} className="indent-[1em] text-[15px] font-medium leading-[1.95] text-ink/90" data-math-unit-story-paragraph>
                    <MathText>{paragraph}</MathText>
                  </p>
                ))}
              </div>
              {chapter.uses.length > 0 && (
                <div className="mt-4 rounded-xl bg-emerald-50/70 px-3.5 py-3" data-math-unit-uses>
                  <p className="text-[11px] font-extrabold text-emerald-800">コラム　いまの使われ方</p>
                  <ul className="mt-1.5 space-y-2">
                    {chapter.uses.map((use) => (
                      <li key={use.title} className="flex gap-2 text-[14px] leading-relaxed">
                        <span aria-hidden="true">{use.emoji}</span>
                        <span className="min-w-0">
                          <span className="font-extrabold text-ink">{use.title}</span>
                          <span className="font-medium text-ink/80">{'　'}<MathText>{use.text}</MathText></span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <button
                type="button"
                onClick={() => navigate('mathStory', { chapterId: chapter.id })}
                className="mt-3 inline-flex min-h-11 items-center gap-1 text-[13px] font-extrabold active:opacity-70"
                style={{ color: accent }}
                data-math-unit-story-open={chapter.id}
              >
                {'この話だけのページで読む'} <ArrowRight size={14} />
              </button>
            </section>
          )
        })}
      </div>

      <section className="mx-5 mb-5 rounded-2xl bg-hint-soft px-4 py-3.5" data-math-unit-idea={unit.id}>
        <div className="flex items-center gap-2">
          <Lightbulb size={18} className="shrink-0 text-amber-600" />
          <h4 className="text-sm font-extrabold text-amber-900">まとめ：この単元で身につける考え方</h4>
        </div>
        <ul className="mt-2 space-y-1.5">
          {guide.idea.map((line) => (
            <li key={line} className="flex gap-2 text-[14px] font-bold leading-relaxed text-amber-950/85">
              <span className="text-amber-600" aria-hidden="true">•</span>
              <span><MathText>{line}</MathText></span>
            </li>
          ))}
        </ul>
      </section>

      {stories.length > 0 && (
        <div className="px-5 pb-5" data-math-unit-article-check>
          <StudySelfCheck
            pageId={stories[0].id}
            log={mathStoryLog}
            today={todayIndex()}
            question="読み物の話は理解できましたか。"
            onRecord={onRecord}
          />
        </div>
      )}
    </article>
  )
}

const TOOL_SOURCE_LABELS = Object.freeze({ intro: 'この単元の図', extra: '確かめの道具', history: '歴史の話の図' })

/** 道具箱の1つの道具。図・つまみ・いまの関係を1枚にまとめ、はじめの値にもどせる。 */
function ToolCard({ tool, number, unit, accent }) {
  const defaults = useMemo(() => defaultsFor(tool), [tool])
  const [values, setValues] = useState(defaults)
  const changed = tool.controls.some((control) => String(values[control.id]) !== String(defaults[control.id]))
  const label = `${tool.title}。${tool.instruction}`
  return (
    <section
      className="overflow-hidden rounded-[1.5rem] bg-white shadow-card"
      style={{ '--intro-color': accent }}
      aria-label={`道具${number}：${tool.title}`}
      data-math-unit-tool={tool.key}
      data-math-unit-tool-source={tool.source}
      {...(tool.source === 'intro' ? { 'data-math-unit-visual': true } : {})}
    >
      <div className="px-4 pt-3.5">
        <div className="flex items-center gap-2">
          <span className="rounded-full px-2.5 py-1 text-[11px] font-extrabold text-white" style={{ background: accent }}>{`道具${number}`}</span>
          <span className="text-[11px] font-extrabold text-ink/55">{TOOL_SOURCE_LABELS[tool.source]}</span>
        </div>
        <h4 className="mt-2 font-display text-base font-extrabold leading-snug text-ink">{tool.title}</h4>
        <p className="mt-1 text-[13px] font-bold leading-relaxed text-ink/70">{tool.instruction}</p>
      </div>
      <div className="bg-gradient-to-b from-white to-paper px-2 pb-1 pt-2" data-math-unit-tool-figure>
        {tool.source === 'intro' && <MathVisual intro={tool.intro} values={values} unit={unit} label={label} />}
        {tool.source === 'extra' && <MathUnitToolVisual tool={tool.tool} values={values} color={accent} label={label} />}
        {tool.source === 'history' && <MathHistoryVisual visual={tool.chapter.visual} values={values} color={accent} label={label} />}
      </div>
      <div className="space-y-3 border-t-2 border-violet-100 bg-violet-50/60 px-3 pb-4 pt-3" aria-label="図を動かす操作">
        {tool.controls.map((control) => (
          <VisualControl
            key={control.id}
            control={control}
            value={values[control.id]}
            color={accent}
            onChange={(value) => setValues((current) => ({ ...current, [control.id]: value }))}
          />
        ))}
        <div className="rounded-2xl bg-white px-4 py-3" data-math-unit-tool-relation>
          <div className="flex items-center gap-2">
            <Eye size={16} className="shrink-0 text-violet-700" />
            <p className="text-xs font-extrabold text-violet-700">いま図に出ている関係</p>
          </div>
          <MathBlock tex={tool.formula(values)} className="mt-1 overflow-x-auto text-ink [&_.katex]:text-[1.1rem]" />
          <p className="mt-1 text-sm font-bold leading-relaxed text-amber-900" data-math-unit-tool-insight><MathText>{tool.insight(values)}</MathText></p>
        </div>
        {changed && (
          <button
            type="button"
            onClick={() => setValues(defaults)}
            className="flex min-h-11 w-full items-center justify-center rounded-xl border-2 border-violet-200 bg-white text-sm font-extrabold text-violet-800 active:bg-violet-50"
            data-math-unit-tool-reset
          >
            はじめの値にもどす
          </button>
        )}
      </div>
    </section>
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
                      <span className="line-clamp-4 block text-sm font-bold leading-relaxed text-ink/85"><MathText>{examProblemPreview(problem)}</MathText></span>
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
      {/* 計算の単元は、実際の入試の計算問題を一手ずつ選んで復習する「入試の計算」へつなぐ。 */}
      {isMathCalcUnit(unit.id) && (
        <section data-math-unit-practice-calc>
          <div className="flex items-center gap-2 px-1">
            <Chip color="#0f766e" className="shrink-0 whitespace-nowrap">{`段階${levels.length + 1}：入試の計算`}</Chip>
            <span className="text-xs font-bold text-ink/60">実際の入試の計算を、一手ずつ選んで考え方を確かめる</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('mathCalcSolve', {
              unitId: unit.id,
              preserveOrder: true,
              title: `${unit.title}の入試の計算`,
              returnTo: returnHere,
            })}
            className="mt-2 flex w-full items-center gap-3 rounded-2xl bg-white p-3.5 text-left shadow-card active:scale-[0.99]"
            data-math-unit-calc={unit.id}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-xl" aria-hidden="true">🧮</span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-extrabold text-ink">{`入試の計算 ${MATH_CALC_PER_UNIT}問`}</span>
              <span className="block text-[11px] font-bold text-ink/55">{`紙と鉛筆なしで解く・正解 ${mathCalcSolvedCount(mathExamLog, unit.id)}/${MATH_CALC_PER_UNIT}`}</span>
            </span>
            <span className="shrink-0" style={{ color: accent }}><ArrowRight size={17} /></span>
          </button>
        </section>
      )}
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
        {/* 選ぶものが多いときは、1行に押しこまず折り返して並べる（文字が縦に割れないように）。 */}
        <div
          className={control.options.length > 4 ? 'flex flex-wrap gap-2' : 'grid gap-2'}
          style={control.options.length > 4 ? undefined : { gridTemplateColumns: `repeat(${control.options.length}, minmax(0, 1fr))` }}
        >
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
                  control.options.length > 4 && 'min-w-12 whitespace-nowrap px-3',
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
