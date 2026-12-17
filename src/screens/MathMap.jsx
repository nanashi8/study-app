import { useStore } from '../store/useStore.js'
import { CustomCardsCard } from '../components/CustomCardsEntry.jsx'
import {
  MATH_PROBLEMS, MATH_UNITS, strandsWithUnits, weakPrereqs, reviewSuggestions,
} from '../data/math.js'
import { Card, ProgressRing, cx } from '../components/ui.jsx'
import { LearningStatusBars } from '../components/LearningStatusBars.jsx'
import { SpeechSettingsButton } from '../components/SpeechSettingsButton.jsx'
import { Check, ArrowRight, Lightbulb, ChevronLeft } from '../components/Icons.jsx'
import { summarizeCompletionItems } from '../lib/contentProgress.js'
import { MATH_HISTORY_CHAPTERS } from '../data/math-history.js'
import { MATH_EXAM_PROBLEMS } from '../data/math-exam.js'
import { mathExamStatusCounts } from '../lib/mathExamLog.js'
import { MATH_CALC_PER_UNIT, MATH_CALC_UNIT_IDS, mathCalcSolvedCount } from '../lib/mathCalc.js'
import { studyLogStatusCounts } from '../lib/studyLog.js'
import { MATH_UNIT_STEPS, mathUnitStepProgress } from '../lib/mathUnitSteps.js'

const MATH_ITEMS = Object.freeze(Object.values(MATH_PROBLEMS).flat())

export function MathMapScreen() {
  const navigate = useStore((s) => s.navigate)
  const goPortal = useStore((s) => s.goPortal)
  const mathDone = useStore((s) => s.mathDone)
  const mathMastery = useStore((s) => s.mathMastery)
  const contentQuizResults = useStore((s) => s.contentQuizResults)
  const mathStoryLog = useStore((s) => s.mathStoryLog)
  const mathExamLog = useStore((s) => s.mathExamLog)
  const examCounts = mathExamStatusCounts(mathExamLog, MATH_EXAM_PROBLEMS.map((problem) => problem.id))
  const strands = strandsWithUnits()
  const storyCounts = studyLogStatusCounts(mathStoryLog, MATH_HISTORY_CHAPTERS.map((chapter) => chapter.id))
  const mathProgress = summarizeCompletionItems({
    items: MATH_ITEMS,
    completedIds: mathDone,
    quizResults: contentQuizResults,
    quizDomain: 'math',
  })

  // 単元ごとの3段の進み具合と、その合計。
  const stepsByUnit = Object.fromEntries(MATH_UNITS.map((u) => [u.id, mathUnitStepProgress(u.id, { mathStoryLog, mathDone, mathExamLog })]))
  const stepTotals = { learn: { done: 0, total: 0 }, examples: { done: 0, total: 0 }, practice: { done: 0, total: 0 } }
  for (const progress of Object.values(stepsByUnit)) {
    for (const id of ['examples', 'practice']) {
      stepTotals[id].done += progress[id].done
      stepTotals[id].total += progress[id].total
    }
  }
  // 歴史の話は複数の単元につながるので、話ごとに1回だけ数える。
  const unitChapterIds = MATH_HISTORY_CHAPTERS.filter((chapter) => chapter.units.length > 0).map((chapter) => chapter.id)
  const unitStoryCounts = studyLogStatusCounts(mathStoryLog, unitChapterIds)
  stepTotals.learn = { done: unitStoryCounts.understood, total: unitChapterIds.length }

  // 弱点ナビ：着手済みの単元が前提にしている弱点単元（土台の復習おすすめ）。
  const suggestions = reviewSuggestions(mathDone, mathMastery).slice(0, 3)

  return (
    <div className="pb-6">
      {/* ヒーロー＋サマリー */}
      <div className="rounded-b-[2.5rem] bg-gradient-to-br from-violet-500 via-violet-600 to-indigo-700 px-5 pb-6 pt-5 text-white">
        <div className="mb-3 flex items-center justify-between">
          <button
            onClick={() => goPortal()}
            className="flex items-center gap-1 rounded-full bg-white/15 py-1 pl-1.5 pr-2.5 text-[11px] font-extrabold text-white/90 active:scale-95 transition-transform"
          >
            <ChevronLeft size={14} /> スタディアプリ
          </button>
          <SpeechSettingsButton compact inverse />
        </div>
        <p className="text-xs font-bold text-white/80">中学〜高校 数III・全{MATH_UNITS.length}単元</p>
        <h1 className="font-display text-2xl font-extrabold tracking-wide">学習マップ</h1>
        <p className="mt-1 text-sm font-bold leading-relaxed text-white/90" data-math-map-steps>
          単元を開いて、①学ぶこと → ②例題 → ③問題演習 の順に進めよう
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <Stat label="①学んだ話" value={`${stepTotals.learn.done}`} sub={`/ ${stepTotals.learn.total}`} />
          <Stat label="②解いた例題" value={`${stepTotals.examples.done}`} sub={`/ ${stepTotals.examples.total}`} />
          <Stat label="③正解した演習" value={`${stepTotals.practice.done}`} sub={`/ ${stepTotals.practice.total}`} />
        </div>
      </div>

      {/* 弱点ナビ：土台の単元が弱いと上でつまずく */}
      {suggestions.length > 0 && (
        <div className="px-4 pt-4">
          <div className="rounded-2xl border-2 border-amber-300 bg-hint-soft p-3.5">
            <div className="flex items-center gap-1.5">
              <Lightbulb size={16} className="text-amber-600" />
              <span className="font-display text-sm font-extrabold text-amber-900">
                つまずきの原因かも — 土台を復習しよう
              </span>
            </div>
            <p className="mt-1 text-[11px] font-bold text-amber-800/75">
              次の単元が弱いまま先へ進んでいます。固め直すと後の単元が伸びます。
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {suggestions.map(({ unit, dependents }) => (
                <button
                  key={unit.id}
                  onClick={() => navigate('mathIntro', { unitId: unit.id })}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-amber-800 shadow-sm active:scale-95"
                >
                  {unit.emoji} {unit.title}
                  <span className="text-amber-500">（{dependents}単元の土台）</span>
                  <ArrowRight size={13} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 分野ごとの学習パス */}
      <div className="space-y-6 px-4 pt-5">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display text-base font-extrabold text-ink/85">分野ごとの単元（学ぶ順）</h2>
          <button
            onClick={() => navigate('mathUnits')}
            className="shrink-0 rounded-full bg-brand-100 px-3 py-1 text-xs font-extrabold text-brand-700 active:bg-brand-200"
          >
            学年別で見る
          </button>
        </div>

        {strands.map(({ strand, color, units }) => {
          const sDone = units.filter((u) => MATH_UNIT_STEPS.every((step) => stepsByUnit[u.id][step.id].done >= stepsByUnit[u.id][step.id].total)).length
          return (
            <section key={strand}>
              <div className="mb-2 flex items-center gap-2 px-1">
                <span className="h-3 w-3 rounded-full" style={{ background: color }} />
                <h2 className="font-display text-base font-extrabold text-ink/85">{strand}</h2>
                <span className="text-xs font-bold text-ink/60">{`3段を終えた単元 ${sDone}/${units.length}`}</span>
              </div>

              <div>
                {units.map((u, i) => (
                  <UnitNode
                    key={u.id}
                    unit={u}
                    color={color}
                    last={i === units.length - 1}
                    steps={stepsByUnit[u.id]}
                    mathDone={mathDone}
                    mathMastery={mathMastery}
                    onOpen={() => navigate('mathIntro', { unitId: u.id })}
                    onOpenUnit={(id) => navigate('mathIntro', { unitId: id })}
                  />
                ))}
              </div>
            </section>
          )
        })}
      </div>

      {/* 単元をまたいで通して学ぶ入口（歴史のコース・入試の総合演習・自作カード・内訳）は、単元の一覧のあとへまとめる。 */}
      <h2 className="px-5 pt-6 font-display text-base font-extrabold text-ink/85" data-math-map-more>通して学ぶ</h2>
      {/* 数学の歴史をたどって、数えることから学び直すコース */}
      <div className="px-4 pt-3">
        <button
          type="button"
          onClick={() => navigate('mathHistory')}
          className="flex w-full items-center gap-3 rounded-2xl bg-white p-4 text-left shadow-card transition-transform active:scale-[0.98]"
          data-math-history-entry
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-2xl" aria-hidden="true">🧭</span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-extrabold text-sky-700">はじめから学び直す</span>
            <span className="block font-display text-base font-extrabold text-ink">数学の歴史をたどる</span>
            <span className="mt-0.5 block text-xs font-bold leading-relaxed text-ink/55">
              {`数えることから微分・積分まで全${MATH_HISTORY_CHAPTERS.length}話。発見の話を読み、図を動かして確かめる`}
            </span>
            <span className="mt-1 block text-[11px] font-extrabold text-emerald-700">
              {`理解した ${storyCounts.understood}/${MATH_HISTORY_CHAPTERS.length}話`}
            </span>
          </span>
          <ArrowRight size={20} className="shrink-0 text-sky-700" />
        </button>
      </div>

      {/* 高校入試・大学入試の基礎〜標準問題を、単元ごとに解く入試演習 */}
      <div className="px-4 pt-3">
        <button
          type="button"
          onClick={() => navigate('mathExam')}
          className="flex w-full items-center gap-3 rounded-2xl bg-white p-4 text-left shadow-card transition-transform active:scale-[0.98]"
          data-math-exam-entry
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-2xl" aria-hidden="true">📝</span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-extrabold text-violet-700">高校入試・大学入試</span>
            <span className="block font-display text-base font-extrabold text-ink">入試演習</span>
            <span className="mt-0.5 block text-xs font-bold leading-relaxed text-ink/55">
              {`全${MATH_UNITS.length}単元の基礎〜標準問題${MATH_EXAM_PROBLEMS.length}問。紙に計算せず、計算の経過を1行ずつタイルで埋めて解く`}
            </span>
            <span className="mt-1 block text-[11px] font-extrabold text-emerald-700">
              {`自力で正解 ${examCounts.solved}/${MATH_EXAM_PROBLEMS.length}問`}
            </span>
          </span>
          <ArrowRight size={20} className="shrink-0 text-violet-700" />
        </button>
      </div>

      {/* 実際の入試の計算問題を、一手ずつ選んで紙と鉛筆なしで復習する入試の計算 */}
      <div className="px-4 pt-3">
        <button
          type="button"
          onClick={() => navigate('mathCalc')}
          className="flex w-full items-center gap-3 rounded-2xl bg-white p-4 text-left shadow-card transition-transform active:scale-[0.98]"
          data-math-calc-entry
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-100 text-2xl" aria-hidden="true">🧮</span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-extrabold text-teal-700">実際の入試の計算問題</span>
            <span className="block font-display text-base font-extrabold text-ink">入試の計算</span>
            <span className="mt-0.5 block text-xs font-bold leading-relaxed text-ink/55">
              {`計算の${MATH_CALC_UNIT_IDS.length}単元に${MATH_CALC_PER_UNIT}問ずつ。紙と鉛筆なしで、次の一手を選んで考え方を復習する`}
            </span>
            <span className="mt-1 block text-[11px] font-extrabold text-emerald-700">
              {`正解 ${mathCalcSolvedCount(mathExamLog)}/${MATH_CALC_UNIT_IDS.length * MATH_CALC_PER_UNIT}問`}
            </span>
          </span>
          <ArrowRight size={20} className="shrink-0 text-teal-700" />
        </button>
      </div>

      {/* 教科「数学」を選んで登録した自作カード（公式・用語・一問一答など）。 */}
      <div className="px-4 pt-3">
        <CustomCardsCard subject="math" />
      </div>

      <div className="px-4 pt-4">
        <Card className="p-4" data-content-status="math">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-extrabold text-ink/40">全数学問題</p>
              <h2 className="font-display text-base font-extrabold text-ink">暗記とテストの内訳</h2>
            </div>
            <span className="text-xs font-extrabold text-ink/45">全{mathProgress.total}問</span>
          </div>
          <LearningStatusBars progress={mathProgress} className="mt-3" units={{ learning: '問', quiz: '問' }} />
        </Card>
      </div>

    </div>
  )
}

function Stat({ label, value, sub }) {
  return (
    <div className="rounded-2xl bg-white/10 px-3 py-2.5 backdrop-blur">
      <div className="flex items-end gap-0.5">
        <span className="font-display text-2xl font-extrabold leading-none">{value}</span>
        <span className="text-[11px] font-bold text-white/70">{sub}</span>
      </div>
      <div className="mt-0.5 text-[10px] font-bold text-white/65">{label}</div>
    </div>
  )
}

// タイムライン1ノード＝1単元。左にレール（学ぶ順のつながり）、右に単元カード（3段の進み具合）。
// 前提の単元は単元ページの見出しに出す。
function UnitNode({ unit, color, last, steps, mathDone, mathMastery, onOpen, onOpenUnit }) {
  const finished = MATH_UNIT_STEPS.every((step) => steps[step.id].done >= steps[step.id].total)
  const started = MATH_UNIT_STEPS.some((step) => steps[step.id].done > 0)
  const doneSum = MATH_UNIT_STEPS.reduce((sum, step) => sum + steps[step.id].done, 0)
  const totalSum = MATH_UNIT_STEPS.reduce((sum, step) => sum + steps[step.id].total, 0)
  const ringColor = finished ? '#10b981' : color
  // この単元を始めていて、前提が弱いものを「弱点」として案内する。
  const weak = weakPrereqs(unit.id, mathDone, mathMastery)
  const showWeakHint = started && weak.length > 0

  return (
    <div className="flex items-stretch gap-3" data-math-map-unit={unit.id}>
      {/* レール */}
      <div className="flex w-11 flex-col items-center">
        <ProgressRing value={totalSum ? doneSum / totalSum : 0} size={44} stroke={5} color={ringColor} track="#e9e7ff">
          {finished ? (
            <Check size={18} className="text-emerald-500" />
          ) : (
            <span className="text-base leading-none">{unit.emoji}</span>
          )}
        </ProgressRing>
        {!last && <div className="my-1 w-0.5 flex-1 rounded bg-violet-100" />}
      </div>

      {/* カード（押すとこの単元のページへ） */}
      <div className="mb-2.5 flex min-w-0 flex-1 flex-col gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="flex w-full items-center gap-2 rounded-2xl bg-white px-3.5 py-3 text-left shadow-card transition-transform active:scale-[0.98]"
        >
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-display font-extrabold text-ink">{unit.title}</span>
              <span className="rounded-full bg-paper px-1.5 py-0.5 text-[10px] font-extrabold text-ink/60">{unit.grade}</span>
            </span>
            <span className="mt-1.5 grid grid-cols-3 gap-1" data-math-map-unit-steps>
              {MATH_UNIT_STEPS.map((step) => {
                const { done, total } = steps[step.id]
                const complete = total > 0 && done >= total
                return (
                  <span
                    key={step.id}
                    className={cx(
                      'rounded-lg px-1 py-1 text-center text-[10px] font-extrabold leading-tight',
                      complete ? 'bg-emerald-50 text-emerald-800' : done > 0 ? 'bg-violet-50 text-violet-800' : 'bg-paper text-ink/60',
                    )}
                  >
                    <span className="block">{`${step.number}${step.label}`}</span>
                    <span className="block">{`${done}/${total}`}</span>
                  </span>
                )
              })}
            </span>
          </span>
          <span style={{ color: finished ? '#10b981' : color }}>
            <ArrowRight size={18} />
          </span>
        </button>

        {/* 弱点ナビ：始めた単元の前提が弱いとき、先に固める案内 */}
        {showWeakHint && (
          <button
            onClick={() => onOpenUnit(weak[0].id)}
            className="flex items-center gap-1.5 rounded-xl bg-hint-soft px-2.5 py-1.5 text-left text-[11px] font-bold text-amber-800 active:scale-[0.98] transition-transform"
          >
            <Lightbulb size={13} className="shrink-0 text-amber-600" />
            <span className="flex-1">前提の「{weak[0].title}」が弱いかも。先に固めよう</span>
            <ArrowRight size={12} className="shrink-0" />
          </button>
        )}
      </div>
    </div>
  )
}
