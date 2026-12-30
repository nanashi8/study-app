import { useStore } from '../store/useStore.js'
import { unitsByGrade } from '../data/math.js'
import { MATH_UNIT_STEPS, mathUnitStepCount, mathUnitStepProgress } from '../lib/mathUnitSteps.js'
import { Chip, cx } from '../components/ui.jsx'
import { SpeechSettingsButton } from '../components/SpeechSettingsButton.jsx'
import { ArrowRight, Check, ChevronLeft } from '../components/Icons.jsx'

// 単元一覧（中学＋高校を学年ごとにグループ表示）。単元ごとに3段（①学ぶこと ②例題 ③問題演習）の進み具合を出す。
export function MathUnitsScreen() {
  const navigate = useStore((s) => s.navigate)
  const back = useStore((s) => s.back)
  const mathDone = useStore((s) => s.mathDone)
  const mathStoryLog = useStore((s) => s.mathStoryLog)
  const mathExamLog = useStore((s) => s.mathExamLog)
  const groups = unitsByGrade()

  return (
    <div className="pb-6">
      {/* ヒーロー */}
      <div className="rounded-b-[2.5rem] bg-gradient-to-br from-violet-500 via-violet-600 to-indigo-700 px-5 pb-7 pt-5 text-white">
        <div className="mb-3 flex items-center justify-between">
          <button
            onClick={back}
            className="flex items-center gap-1 rounded-full bg-white/15 py-1 pl-1.5 pr-2.5 text-[11px] font-extrabold text-white/90 active:scale-95 transition-transform"
          >
            <ChevronLeft size={14} /> マップへ
          </button>
          <SpeechSettingsButton compact inverse />
        </div>
        <p className="text-xs font-bold text-white/70">中学・高校</p>
        <h1 className="font-display text-2xl font-extrabold tracking-wide">数学アプリ</h1>
        <p className="mt-1 text-sm font-bold text-white/75">
          単元を開いて、①学ぶこと → ②例題 → ③問題演習 の順に進めよう
        </p>
      </div>

      <div className="space-y-6 px-4 pt-5">
        {groups.map(({ grade, units }) => (
          <div key={grade}>
            <h2 className="mb-2.5 px-1 font-display text-base font-extrabold text-ink/80">{grade}</h2>
            <div className="space-y-2.5">
              {units.map((u) => {
                const steps = mathUnitStepProgress(u.id, { mathStoryLog, mathDone, mathExamLog })
                const finished = MATH_UNIT_STEPS.every((step) => steps[step.id].done >= steps[step.id].total)
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => navigate('mathIntro', { unitId: u.id })}
                    className="relative flex w-full items-center gap-3 rounded-3xl bg-white p-4 text-left shadow-card transition-transform active:scale-[0.98]"
                    data-math-units-unit={u.id}
                  >
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl"
                      style={{ background: `${u.color}1a` }}
                    >
                      {finished ? <Check size={22} className="text-emerald-600" /> : u.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-extrabold text-ink">{u.title}</span>
                        <Chip color={u.color}>{u.strand}</Chip>
                      </span>
                      <span className="mt-1.5 grid grid-cols-3 gap-1">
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
                              <span className="block">{mathUnitStepCount(step, { done, total })}</span>
                            </span>
                          )
                        })}
                      </span>
                    </span>
                    <span style={{ color: u.color }}><ArrowRight size={20} /></span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
