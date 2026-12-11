import { useEffect, useRef } from 'react'
import { calcFinished, moveOrder } from '../lib/mathCalc.js'
import { MathBlock, MathText } from './MathText.jsx'
import { Check } from './Icons.jsx'
import { cx } from './ui.jsx'

// 数学の入試の計算：一手ずつ選んで進める（lib/mathCalc.js）。
//   いまの段では「次の一手は？」の候補を並べる。正しい一手を選ぶと、その一手・考え方・当てた式が下に積み上がり、
//   画面が新しい段まで下へ送られる。誤りの一手は、なぜ違うかを出して選べなくする（正しい一手を選び直すまで進まない）。
//   最後まで進むと、一手の流れ（1→2→…）を上から通して読める。reviewed のときは誤りの一手の説明もすべて出す。
export function MathCalcMoves({ problem, state, onPick, reviewed = false }) {
  const step = state?.step ?? 0
  const finished = calcFinished(state, problem)
  const shown = problem.steps.slice(0, Math.min(step, problem.steps.length))
  const bottomRef = useRef(null)

  // 段が進んだら、新しい段（または一手の流れ）が見えるところまで下へ送る。
  useEffect(() => {
    if (step === 0) return
    bottomRef.current?.scrollIntoView?.({ block: 'end', behavior: 'smooth' })
  }, [step])

  return (
    <section className="mt-3 space-y-2" aria-label="一手ずつの計算" data-math-calc-moves={problem.id}>
      {shown.map((item, index) => (
        <DoneStep key={index} problem={problem} item={item} index={index} misses={state?.misses?.[index] ?? []} reviewed={reviewed} />
      ))}

      {!finished && (
        <CurrentStep problem={problem} index={step} misses={state?.misses?.[step] ?? []} onPick={onPick} />
      )}

      {finished && (
        <div className="rounded-2xl bg-emerald-50 p-3.5 ring-1 ring-emerald-100 animate-slide-up" data-math-calc-flow>
          <p className="text-[11px] font-extrabold text-emerald-700">一手の流れ</p>
          <ol className="mt-1.5 space-y-1">
            {problem.steps.map((item, index) => (
              <li key={index} className="flex gap-2 text-[13px] font-bold leading-relaxed text-emerald-950/85" data-math-calc-flow-step={index}>
                <span className="shrink-0 font-display font-extrabold text-emerald-700">{index + 1}</span>
                <MathText>{item.move}</MathText>
              </li>
            ))}
          </ol>
          <MathBlock tex={problem.answer} className="mt-2 overflow-x-auto text-ink [&_.katex]:text-[1.15rem]" />
        </div>
      )}
      <div ref={bottomRef} aria-hidden="true" />
    </section>
  )
}

function DoneStep({ problem, item, index, misses, reviewed }) {
  return (
    <div className="rounded-2xl bg-white p-3.5 shadow-card" data-math-calc-done={index}>
      <p className="flex items-start gap-1.5 text-[13px] font-extrabold leading-snug text-violet-800">
        <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-100 text-[11px]">{index + 1}</span>
        <MathText>{item.move}</MathText>
      </p>
      <p className="mt-1.5 text-[13px] font-bold leading-relaxed text-ink/70" data-math-calc-why={index}>
        <MathText>{item.why}</MathText>
      </p>
      <MathBlock tex={item.tex} className="mt-1.5 overflow-x-auto text-left text-ink [&_.katex]:text-[1.1rem]" />
      {(reviewed || misses.length > 0) && (
        <ul className="mt-2 space-y-1.5">
          {item.wrong.map((wrong, wrongIndex) => (reviewed || misses.includes(wrongIndex)) && (
            <li key={wrongIndex} className="rounded-xl bg-rose-50 px-3 py-2 text-[12px] font-bold leading-relaxed text-rose-900/85" data-math-calc-wrong-note={`${index}-${wrongIndex}`}>
              <span className="block font-extrabold text-rose-700"><MathText>{`× ${wrong.label}`}</MathText></span>
              <MathText>{wrong.note}</MathText>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function CurrentStep({ problem, index, misses, onPick }) {
  const item = problem.steps[index]
  const order = moveOrder(problem.id, index, item.wrong.length)
  return (
    <div className="rounded-2xl border-2 border-violet-200 bg-violet-50/60 p-3.5" data-math-calc-current={index}>
      <p className="text-[12px] font-extrabold text-violet-700">{`${index + 1}手め：次の一手は？`}</p>
      <div className="mt-2 space-y-2">
        {order.map((choice) => {
          const missed = choice !== 'ok' && misses.includes(choice)
          const label = choice === 'ok' ? item.move : item.wrong[choice].label
          return (
            <div key={String(choice)}>
              <button
                type="button"
                disabled={missed}
                onClick={() => onPick(choice)}
                data-math-calc-choice={choice === 'ok' ? 'ok' : `wrong-${choice}`}
                className={cx(
                  'flex min-h-12 w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[14px] font-bold leading-snug transition-transform',
                  missed ? 'bg-rose-50 text-rose-800/70 line-through decoration-rose-300' : 'bg-white text-ink shadow-card active:scale-[0.98]',
                )}
              >
                <span className="min-w-0 flex-1"><MathText>{label}</MathText></span>
                {!missed && <Check size={16} className="shrink-0 text-violet-300" />}
              </button>
              {missed && (
                <p className="mt-1 rounded-xl bg-rose-50 px-3 py-2 text-[12px] font-bold leading-relaxed text-rose-900/85" data-math-calc-miss-note={`${index}-${choice}`}>
                  <MathText>{item.wrong[choice].note}</MathText>
                </p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
