import { useScreenParam, useStore } from '../store/useStore.js'
import { mathCalcProblemsForUnit, mathCalcUnits } from '../data/math-calc.js'
import { MATH_EXAM_RESULTS } from '../lib/mathExam.js'
import { latestMathExamAttempt, mathExamStatusCounts } from '../lib/mathExamLog.js'
import { readableMathAccent } from '../lib/mathVisualColors.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { LearningStatusBars } from '../components/LearningStatusBars.jsx'
import { summarizeQuizItems } from '../lib/contentProgress.js'
import { MATH_CALC_QUIZ_DOMAIN } from '../lib/mathCalc.js'
import { MathBlock } from '../components/MathText.jsx'
import { Button, Card } from '../components/ui.jsx'
import { ArrowRight, Cards } from '../components/Icons.jsx'
import { CALC_RESULT_LABELS } from './MathCalcSolve.jsx'

// 数学の入試の計算の目次。計算の単元（中学・高校）ごとに、実際の入試の計算問題をもとにした20問を並べる。
// 単元をまとめて解くか、問題を開いて1問を選んで解く。解く画面では一手ずつ選んで、考え方を復習する。
const QUESTION_UNITS = { learning: '問', quiz: '問' }

const STAGES = [
  { id: 'junior', title: '中学（高校入試）', grades: ['中1', '中2', '中3'] },
  { id: 'senior', title: '高校（大学入試）', grades: ['数I', '数A', '数II', '数B', '数C', '数III'] },
]

export function MathCalcScreen() {
  const navigate = useStore((state) => state.navigate)
  const mathExamLog = useStore((state) => state.mathExamLog)
  const contentQuizResults = useStore((state) => state.contentQuizResults)
  const [openUnit, setOpenUnit] = useScreenParam('unit', (value) => (typeof value === 'string' ? value : null))
  const units = mathCalcUnits()
  const returnTo = { screen: 'mathCalc', params: { unit: openUnit } }
  const solve = (unit, extra = {}) => navigate('mathCalcSolve', { unitId: unit.id, title: `${unit.title}の入試の計算`, preserveOrder: true, returnTo, ...extra })

  return (
    <div className="pb-6">
      <ScreenHeader title="入試の計算" subtitle="一手ずつ選んで、紙と鉛筆なしで考え方を復習する" />
      <div className="space-y-5 px-4 pt-3">
        {STAGES.map((stage) => {
          const stageUnits = units.filter((unit) => stage.grades.includes(unit.grade))
          if (!stageUnits.length) return null
          return (
            <section key={stage.id} className="space-y-2" data-math-calc-stage={stage.id}>
              <h2 className="px-1 text-xs font-extrabold text-ink/55">{stage.title}</h2>
              {stageUnits.map((unit) => {
                const problems = mathCalcProblemsForUnit(unit.id)
                const counts = mathExamStatusCounts(mathExamLog, problems.map((problem) => problem.id))
                const accent = readableMathAccent(unit.color)
                const quiz = summarizeQuizItems({ items: problems, quizResults: contentQuizResults, quizDomain: MATH_CALC_QUIZ_DOMAIN })
                const open = openUnit === unit.id
                return (
                  <Card key={unit.id} className="p-3.5" data-math-calc-unit={unit.id} data-return-row={`math-calc-${unit.id}`}>
                    <button type="button" onClick={() => setOpenUnit(open ? null : unit.id)} className="flex w-full items-center gap-3 text-left" aria-expanded={open}>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-2xl" style={{ backgroundColor: `${accent}22` }} aria-hidden="true">{unit.emoji}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-extrabold text-ink">{unit.title}</span>
                        <span className="block text-[11px] font-bold text-ink/50">{`${unit.grade}・${problems.length}問・正解 ${counts.solved}・解き直し ${counts.wrong + counts.unknown + counts.hinted}`}</span>
                      </span>
                      <ArrowRight size={16} className={open ? 'rotate-90 text-ink/40 transition-transform' : 'text-ink/40 transition-transform'} />
                    </button>
                    <LearningStatusBars progress={{ quiz: quiz.counts }} className="mt-2.5" compact units={QUESTION_UNITS} showLearning={false} />
                    <Button full size="sm" className="mt-2.5" onClick={() => solve(unit)} data-math-calc-start={unit.id}>
                      <Cards size={16} /> {`解く（${problems.length}問）`}
                    </Button>
                    {open && (
                      <ol className="mt-2.5 space-y-1.5" data-math-calc-list={unit.id}>
                        {problems.map((problem, index) => {
                          const latest = latestMathExamAttempt(mathExamLog, problem.id)
                          return (
                            <li key={problem.id}>
                              <button
                                type="button"
                                onClick={() => solve(unit, { ids: [problem.id], title: `${unit.title} ${index + 1}問め` })}
                                className="flex w-full items-center gap-2 rounded-xl bg-paper px-3 py-2 text-left transition-transform active:scale-[0.98]"
                                data-math-calc-item={problem.id}
                                data-return-row={problem.id}
                              >
                                <span className="w-6 shrink-0 text-center font-display text-xs font-extrabold text-ink/40">{index + 1}</span>
                                <span className="min-w-0 flex-1">
                                  <MathBlock tex={problem.q} className="overflow-x-auto text-left text-ink [&_.katex-display]:my-0 [&_.katex]:text-[0.95rem]" />
                                  <span className="block text-[10px] font-bold text-ink/45">{problem.type}</span>
                                </span>
                                <span className="shrink-0 text-[10px] font-extrabold" style={{ color: latest ? MATH_EXAM_RESULTS[latest.result].color : '#5f5b78' }}>
                                  {latest ? CALC_RESULT_LABELS[latest.result] : 'まだ'}
                                </span>
                              </button>
                            </li>
                          )
                        })}
                      </ol>
                    )}
                  </Card>
                )
              })}
            </section>
          )
        })}
      </div>
    </div>
  )
}
