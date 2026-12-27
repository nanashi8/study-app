import { useEffect, useMemo, useState } from 'react'
import { useSessionItems, useSessionState } from '../lib/useSessionResume.js'
import { useStore } from '../store/useStore.js'
import {
  MATH_CALC_QUIZ_DOMAIN,
  mathCalcProblem,
  mathCalcProblemsForUnit,
  mathCalcPrompt,
} from '../data/math-calc.js'
import { unitById } from '../data/math.js'
import { MATH_EXAM_RESULTS, formatSeconds } from '../lib/mathExam.js'
import { latestMathExamAttempt } from '../lib/mathExamLog.js'
import { calcFinished, calcResult, giveUp, initialCalcState, pickMove } from '../lib/mathCalc.js'
import { pickInStudyOrder, rankQuestionsForStudy } from '../lib/studyOrder.js'
import { mixRankedForStudy, questionMixStockOf } from '../lib/studyMix.js'
import { answeredQuizIndexes, growDeck, restartSessionCount } from '../lib/session.js'
import { readableMathAccent } from '../lib/mathVisualColors.js'
import { MathCalcChoices, MathCalcMoves } from '../components/MathCalcMoves.jsx'
import { MathUnknownButton } from '../components/MathWork.jsx'
import { MathBlock, MathText } from '../components/MathText.jsx'
import { Button, Chip } from '../components/ui.jsx'
import { ArrowRight, BookOpen, Refresh } from '../components/Icons.jsx'
import { SessionCounter, useCarriedAnswers, useSessionSize } from '../components/SessionSize.jsx'
import { StudyMixEmptyNotice, currentStudyMixShare, useStudyMixRebuild } from '../components/StudyMix.jsx'
import { QuestionSessionControls, useIndexedSessionState } from '../components/QuestionSessionControls.jsx'
import { playAnswerSound, playResultSound } from '../lib/soundEffects.js'
import { CompletionSound } from '../components/CompletionSound.jsx'
import { ExamReference } from '../components/ExamReference.jsx'
import { MATH_REFERENCE_RANGES } from '../data/exam-references/math.js'
import { expandReferenceRanges } from '../lib/examReferences.js'

const REFERENCES = expandReferenceRanges(MATH_REFERENCE_RANGES, '-')

// 数学の入試の計算。紙と鉛筆を使わずに、一手ずつ選んで考え方を復習する（lib/mathCalc.js）。
// 段ごとに次の一手を選ぶと、考え方とその一手を当てた式が下に積み上がる。誤りの一手は、なぜ違うかを出して選び直させる。
// 開き方：1つの単元（unitId）・選んだ問題（ids）。出題の順は、問題ごとの結果（contentQuizResults の math-calc）から全教材共通の決まりで組む。

const ALL_QUESTIONS = 9999 // 在庫数を数えるための十分大きな上限
const EMPTY_TALLY = Object.freeze({ solved: 0, hinted: 0, wrong: 0, unknown: 0, seconds: 0 })

function poolFor(params) {
  if (Array.isArray(params.ids) && params.ids.length) return params.ids.map(mathCalcProblem).filter(Boolean)
  if (params.unitId) return mathCalcProblemsForUnit(params.unitId)
  return []
}

export function MathCalcSolveScreen() {
  const params = useStore((state) => state.params)
  const navigate = useStore((state) => state.navigate)
  const returnTo = useStore((state) => state.returnTo)
  const mathExamLog = useStore((state) => state.mathExamLog)
  const recordAttempt = useStore((state) => state.recordMathCalcAttempt)
  const pool = useMemo(() => poolFor(params), [params])

  // 出題順は、いまの記録から全教材共通の決まりで並べる（lib/studyOrder.js）。同じ段の中は教材の順のまま。
  const pickProblems = (size) => {
    const state = useStore.getState()
    const ranked = rankQuestionsForStudy(pool, {
      quizResults: state.contentQuizResults,
      quizDomain: MATH_CALC_QUIZ_DOMAIN,
      rng: null,
    })
    return pickInStudyOrder(mixRankedForStudy(ranked, { freshShare: currentStudyMixShare(), stockOf: questionMixStockOf }), size)
  }
  const [poolSize] = useState(() => pickProblems(ALL_QUESTIONS).length)
  useSessionItems(mathCalcProblem)
  const sessionSize = useSessionSize(poolSize || Infinity)
  const [deck, setDeck] = useSessionState('deck', () => pickProblems(params.size ?? sessionSize))
  const [index, setIndex] = useSessionState('index', 0)
  const {
    value: record,
    setValue: setRecord,
    clear: clearRecords,
    values: records,
  } = useIndexedSessionState(index)
  // 解き終わる前の進み具合（位置ごと）：段の番号・選んだ誤り（lib/mathCalc.js）と、解き始めた時刻。
  const [drafts, setDrafts] = useSessionState('drafts', {})
  const [tally, setTally] = useSessionState('tally', EMPTY_TALLY)
  const [missedIds, setMissedIds] = useSessionState('missedIds', [])
  const [done, setDone] = useSessionState('done', false)
  const carried = useCarriedAnswers()

  const problem = deck[index] ?? null
  const unit = problem ? unitById(problem.unit) : null
  const accent = readableMathAccent(unit?.color ?? '#7c3aed')
  const draft = drafts[index] ?? null

  useEffect(() => {
    if (!problem) return
    setDrafts((current) => (current[index] ? current : { ...current, [index]: { calc: initialCalcState(), startedAt: Date.now() } }))
  }, [index, problem])

  useStudyMixRebuild({
    index,
    answeredIndexes: answeredQuizIndexes(index, records),
    fixedOrder: Boolean(params.preserveOrder),
    rebuild: (keepCount) => {
      const size = params.size ?? sessionSize
      setDeck((current) => growDeck(current, current.length ? keepCount : 0, pickProblems(ALL_QUESTIONS), Math.max(size, keepCount)))
    },
  })

  const leave = () => {
    if (params.returnTo?.screen) {
      returnTo(params.returnTo.screen, params.returnTo.params ?? {})
      return
    }
    returnTo('mathCalc')
  }

  if (!deck.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="text-5xl">🧮</div>
        <p className="font-display text-lg font-extrabold text-ink">出題できる問題がありません</p>
        <StudyMixEmptyNotice />
        <Button onClick={leave}>戻る</Button>
      </div>
    )
  }

  const startAgain = (ids = null) => {
    carried.reset()
    const nextPool = ids?.length ? ids.map(mathCalcProblem).filter(Boolean) : null
    setDeck(nextPool ?? pickProblems(deck.length || sessionSize))
    setIndex(0)
    clearRecords()
    setDrafts({})
    setTally(EMPTY_TALLY)
    setMissedIds([])
    setDone(false)
  }

  const finish = (calc) => {
    if (!problem || record) return
    const result = calcResult(calc)
    const seconds = Math.max(1, Math.floor((Date.now() - (draft?.startedAt ?? Date.now())) / 1000))
    recordAttempt(problem.id, result, seconds)
    setRecord({ result, seconds, calc })
    setTally((current) => ({ ...current, [result]: current[result] + 1, seconds: current.seconds + seconds }))
    if (result !== 'solved') setMissedIds((ids) => [...new Set([...ids, problem.id])])
  }

  const change = (next) => {
    setDrafts((current) => ({ ...current, [index]: { ...(current[index] ?? { startedAt: Date.now() }), calc: next } }))
    if (calcFinished(next, problem)) finish(next)
  }

  const next = () => {
    if (index + 1 >= deck.length) setDone(true)
    else setIndex((current) => current + 1)
  }

  if (done) {
    const total = carried.count + deck.length
    const answered = tally.solved + tally.hinted + tally.wrong + tally.unknown
    const missed = missedIds.map(mathCalcProblem).filter(Boolean)
    const missedUnits = [...new Set(missed.map((item) => item.unit))].map(unitById).filter(Boolean)
    const counts = { solved: tally.solved, wrong: tally.wrong, unknown: tally.unknown }
    return (
      <div className="flex h-full flex-col overflow-y-auto p-6 text-center" data-math-calc-result>
        <CompletionSound />
        <div className="m-auto flex w-full max-w-sm flex-col items-center gap-5 py-5">
          <div className="text-6xl">{tally.solved === total ? '🏆' : tally.solved * 2 >= total ? '✨' : '📚'}</div>
          <div>
            <p className="text-xs font-extrabold text-violet-700">{`${params.title ?? '入試の計算'}の結果`}</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-ink">{`一手もまちがえずに ${tally.solved} / ${total}問`}</p>
            <p className="mt-1 text-sm font-bold text-ink/55">{`考えた時間 ${formatSeconds(tally.seconds)}（${answered}問）`}</p>
          </div>

          <div className="grid w-full grid-cols-3 gap-2 text-left" data-math-calc-result-counts>
            {Object.entries(counts).map(([id, count]) => (
              <div key={id} className="rounded-2xl bg-white px-3 py-2.5 shadow-card">
                <p className="text-[11px] font-extrabold" style={{ color: MATH_EXAM_RESULTS[id].color }}>{CALC_RESULT_LABELS[id]}</p>
                <p className="font-display text-xl font-extrabold text-ink">{`${count}問`}</p>
              </div>
            ))}
          </div>

          {missedUnits.length > 0 && (
            <section className="w-full space-y-2 text-left" data-math-calc-missed-units>
              <p className="px-1 text-xs font-extrabold text-rose-700">選び直した問題の単元の、考え方のまとめを確かめる</p>
              {missedUnits.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate('mathIntro', { unitId: item.id })}
                  className="flex w-full items-center gap-3 rounded-2xl border-2 border-rose-200 bg-rose-50 p-3 text-left text-rose-800 transition-transform active:scale-[0.98]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-xl">{item.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-extrabold">{item.title}</span>
                    <span className="block text-[11px] font-bold text-rose-700/75">{`${item.grade}・学ぶこと`}</span>
                  </span>
                  <BookOpen size={18} />
                </button>
              ))}
            </section>
          )}

          <div className="grid w-full grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => startAgain(missedIds)} disabled={!missedIds.length}>
              <Refresh size={17} /> {missedIds.length ? `解き直す（${missedIds.length}問）` : '解き直しなし'}
            </Button>
            <Button onClick={leave}>戻る</Button>
          </div>
        </div>
      </div>
    )
  }

  const answeredIndexes = answeredQuizIndexes(index, records)
  const previous = latestMathExamAttempt(mathExamLog, problem.id)
  const shownPrevious = record ? null : previous
  const calc = record?.calc ?? draft?.calc ?? initialCalcState()

  return (
    <div className="flex h-full flex-col">
      <QuestionSessionControls
        index={index}
        total={deck.length}
        onPrevious={() => setIndex((current) => Math.max(0, current - 1))}
        onNext={next}
        nextDisabled={!record}
        progressColor={accent}
        progressControl={(
          <SessionCounter
            index={index}
            total={deck.length}
            max={poolSize}
            className="h-11"
            reached={Math.max(index, answeredIndexes.at(-1) ?? 0)}
            onResize={(size, { restart }) => {
              if (restart) {
                // 答えた問題の記録と結果は残したまま、まだ答えていない問題を1問目として数え直す。
                const next = restartSessionCount(deck, answeredIndexes, index, pickProblems(size + deck.length), size)
                carried.carry(next.answeredItems)
                setDeck(next.deck)
                clearRecords()
                setDrafts({})
                setIndex(0)
              } else {
                setDeck((current) => growDeck(current, Math.max(index, answeredIndexes.at(-1) ?? 0) + 1, pickProblems(size), size))
              }
            }}
          />
        )}
      />

      <div className="flex-1 overflow-y-auto px-4 pb-4" data-return-scroll="math-calc-solve">
        <section className="mt-3 rounded-[1.75rem] bg-white p-5 shadow-card" data-math-calc-question={problem.id}>
          <div className="flex flex-wrap items-center gap-2">
            {unit && <Chip color={accent}>{`${unit.emoji} ${unit.title}`}</Chip>}
            <Chip color="#6d28d9">入試の計算</Chip>
          </div>
          <p className="mt-2 text-[11px] font-extrabold text-ink/50" data-math-calc-type>{`型：${problem.type}`}</p>
          <ExamReference name={REFERENCES.get(problem.id)} className="mt-1" />
          {shownPrevious && (
            <p className="mt-1 text-[11px] font-bold text-ink/45" data-math-calc-previous>
              {`前回：${CALC_RESULT_LABELS[shownPrevious.result] ?? MATH_EXAM_RESULTS[shownPrevious.result].label}`}
            </p>
          )}
          <p className="mt-3 text-[15px] font-bold leading-relaxed text-ink">
            <MathText>{mathCalcPrompt(problem)}</MathText>
          </p>
          {problem.q && (
            <MathBlock tex={problem.q} className="mt-3 overflow-x-auto text-ink [&_.katex]:text-[1.25rem]" />
          )}
          {!record && (
            <p className="mt-3 text-[11px] font-bold text-ink/50">{'紙に計算はしなくてよい。画面の下から次の一手を選ぶと、計算した式が続きに出る。'}</p>
          )}
        </section>

        <MathCalcMoves
          problem={problem}
          state={calc}
          reviewed={Boolean(record)}
        />

        {record && (
          <section className="mt-3 rounded-2xl bg-white p-4 shadow-card animate-slide-up" data-math-calc-review>
            <p className="font-display text-lg font-extrabold" style={{ color: MATH_EXAM_RESULTS[record.result].color }} data-math-calc-result-label>
              {record.result === 'solved' ? '一手もまちがえずに解けた！' : record.result === 'wrong' ? '選び直した一手を確かめよう' : '一手の流れを読もう'}
            </p>
            {record.result !== 'solved' && (
              <p className="mt-1 text-xs font-bold text-ink/60">{'この問題は解き直しに入りました。上の × の一手が、なぜ違うのかを読んでおこう。'}</p>
            )}
          </section>
        )}
      </div>

      <div className="shrink-0 border-t border-violet-100 bg-white/90 px-3 py-2.5 backdrop-blur">
        {record ? (
          <Button full size="lg" onClick={next}>
            {index + 1 >= deck.length ? '結果を見る' : '次の問題へ'} <ArrowRight size={18} />
          </Button>
        ) : (
          <MathCalcChoices
            problem={problem}
            state={calc}
            onPick={(choice) => {
              const next = pickMove(calc, problem, choice)
              // 一手ごとに、正しい一手（○）・まちがえた一手（×）の音を鳴らす。
              if (next !== calc) playAnswerSound(choice === 'ok')
              change(next)
            }}
            unknown={(
              <MathUnknownButton
                onClick={() => {
                  playResultSound('unknown')
                  change(giveUp(calc, problem))
                }}
                data-math-calc-unknown
              />
            )}
          />
        )}
      </div>
    </div>
  )
}

// 入試の計算の結果の呼び方（記録は入試演習と同じ区分を使う）。
export const CALC_RESULT_LABELS = Object.freeze({
  solved: '一手もまちがえずに正解',
  hinted: 'ヒントで正解',
  wrong: '選び直して正解',
  unknown: 'わからない',
})
