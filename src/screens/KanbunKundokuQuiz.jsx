import { useMemo, useRef, useState } from 'react'
import { getKanbunKundokuExercise } from '../data/kanbun-kundoku.js'
import { useSessionItems, useSessionRef, useSessionState } from '../lib/useSessionResume.js'
import { useStore } from '../store/useStore.js'
import { WordBookToggle } from '../components/WordListSheet.jsx'
import {
  KANBUN_KUNDOKU_LEVELS,
  isCorrectKanbunKundokuOrder,
  pickKanbunKundokuExercises,
} from '../data/kanbun-kundoku.js'
import { Button, Chip, cx } from '../components/ui.jsx'
import { KanbunText } from '../components/KanbunFurigana.jsx'
import { KanbunMarkedText } from '../components/KanbunMarkedText.js'
import { Check, Close, Lightbulb, Refresh } from '../components/Icons.jsx'
import { SessionCounter, useCarriedAnswers, useSessionSize } from '../components/SessionSize.jsx'
import { StudyMixEmptyNotice, currentStudyMixShare, useStudyMixRebuild } from '../components/StudyMix.jsx'
import { answeredQuizIndexes, growDeck, restartSessionCount } from '../lib/session.js'
import {
  QuestionSessionControls,
  useAnswerReceipts,
  useRevisitedAnswer,
} from '../components/QuestionSessionControls.jsx'
import { playResultSound } from '../lib/soundEffects.js'
import { CompletionSound } from '../components/CompletionSound.jsx'
import { FootSlot, RailSlot, VerticalScreen } from '../components/VerticalPage.jsx'
import { VerticalScroll } from '../components/VerticalScroll.jsx'

const ALL_EXERCISES = 9999 // 在庫数を数えるための十分大きな上限

export function KanbunKundokuQuizScreen() {
  const params = useStore((state) => state.params)
  const returnTo = useStore((state) => state.returnTo)
  const review = useStore((state) => state.reviewKanbunKundoku)
  const reviseReview = useStore((state) => state.reviseReview)
  // 出題順は、いまの記録から全教材共通の決まりで並べる（lib/studyOrder.js）。一覧で選んだ順ならそのまま。
  const pickExercises = (ids, size) => pickKanbunKundokuExercises(ids, {
    size,
    preserveOrder: params.preserveOrder,
    srs: useStore.getState().kanbunKundokuSrs,
    freshShare: currentStudyMixShare(),
  })
  const [poolSize] = useState(() => pickExercises(params.ids, ALL_EXERCISES).length)
  useSessionItems(getKanbunKundokuExercise)
  const sessionSize = useSessionSize(poolSize || Infinity)
  const [deck, setDeck] = useSessionState('deck', () => pickExercises(params.ids, params.size ?? sessionSize))
  const [index, setIndex] = useSessionState('index', 0)
  const [selectedIds, setSelectedIds] = useSessionState('selectedIds', [])
  const [answered, setAnswered] = useSessionState('answered', false)
  const [correctCount, setCorrectCount] = useSessionState('correctCount', 0)
  const [weakIds, setWeakIds] = useSessionState('weakIds', [])
  const [done, setDone] = useSessionState('done', false)
  // 1回の問題数を減らして数え直す前に答えた問題。結果の全問数に含める。
  const carried = useCarriedAnswers()
  // 答えた問題ごとの記録の控え。前へ戻って並べ直したとき、最初の答えを置き換える。
  const receipts = useAnswerReceipts()
  // 前へ戻って「並べ直す」を押した問題と、並べ直す前の状態（途中でほかの問題へ移ったら戻す）。
  const [redo, setRedo] = useSessionState('redo', null)
  const questionStates = useSessionRef('questionStates', {})
  const autoAdvanceSequence = useRef(0)
  const [autoAdvanceSignal, setAutoAdvanceSignal] = useState(null)
  const exercise = deck[index]
  const correct = answered && isCorrectKanbunKundokuOrder(exercise, selectedIds)
  const level = KANBUN_KUNDOKU_LEVELS.find((item) => item.id === exercise?.level)
  const tokenById = useMemo(
    () => new Map((exercise?.tokens ?? []).map((token) => [token.id, token])),
    [exercise],
  )

  // コンテンツ画面の「戻る」は履歴でなく、返り点の内容選択画面へ。
  const backToKanbunKundoku = () => params.returnTo?.screen
    ? returnTo(params.returnTo.screen, params.returnTo.params ?? {})
    : returnTo('kanbunKundoku')

  // 答えてから戻ってきた問題は、読む順を並べ直せる。
  const reselectable = useRevisitedAnswer(index, answered)

  // 画面下部の「出題」を動かしたら、表示中と答えた分を残して、先の問題を新しい割合で組み直す。
  useStudyMixRebuild({
    index: index,
    answeredIndexes: answeredQuizIndexes(index, {
      ...Object.fromEntries(
        Object.entries(questionStates.current).map(([position, state]) => [position, state?.answered ? true : null]),
      ),
      [index]: answered ? true : null,
    }),
    fixedOrder: params.preserveOrder === true,
    rebuild: (keepCount) => {
      const size = params.size ?? sessionSize
      setDeck((current) => growDeck(current, current.length ? keepCount : 0, pickExercises(params.ids, ALL_EXERCISES), Math.max(size, keepCount)))
    },
  })

  if (!exercise) {
    return (
      <VerticalScreen>
        <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="text-5xl">↩️</div>
          <p className="font-display text-lg font-extrabold text-ink">出題できる返り点問題がありません</p>
          <StudyMixEmptyNotice />
          <Button onClick={backToKanbunKundoku}>戻る</Button>
        </div>
      </VerticalScreen>
    )
  }

  const available = exercise.tokens.filter((token) => !selectedIds.includes(token.id))
  const selectToken = (id) => {
    if (answered || selectedIds.includes(id)) return
    setSelectedIds((ids) => [...ids, id])
  }
  const unselectToken = (id) => {
    if (answered) return
    setSelectedIds((ids) => ids.filter((selectedId) => selectedId !== id))
  }
  const submit = () => {
    if (answered || selectedIds.length !== exercise.order.length) return
    const isCorrect = isCorrectKanbunKundokuOrder(exercise, selectedIds)
    if (redo?.index === index) {
      // 並べ直した問題は、最初の答えの記録を置き換える（正解数も記録も二重に数えない）。
      const wasCorrect = isCorrectKanbunKundokuOrder(exercise, redo.state.selectedIds)
      playResultSound(isCorrect ? 'correct' : 'wrong')
      receipts.set(index, reviseReview(receipts.get(index), isCorrect ? 'correct' : 'wrong'))
      setCorrectCount((count) => count + (isCorrect ? 1 : 0) - (wasCorrect ? 1 : 0))
      if (isCorrect) setWeakIds((ids) => ids.filter((id) => id !== exercise.id))
      else setWeakIds((ids) => [...new Set([...ids, exercise.id])])
      setRedo(null)
      setAnswered(true)
      return
    }
    playResultSound(isCorrect ? 'correct' : 'wrong')
    receipts.set(index, review(exercise.id, isCorrect ? 'correct' : 'wrong'))
    if (isCorrect) {
      setCorrectCount((count) => count + 1)
      autoAdvanceSequence.current += 1
      setAutoAdvanceSignal(autoAdvanceSequence.current)
    }
    else setWeakIds((ids) => [...new Set([...ids, exercise.id])])
    setAnswered(true)
  }
  // 答えた問題を、はじめから並べ直す。
  const startRedo = () => {
    setRedo({ index, state: { selectedIds, answered } })
    setSelectedIds([])
    setAnswered(false)
  }
  const moveTo = (nextIndex) => {
    // 並べ直しの途中で移ったときは、並べ直す前の答えのまま残す。
    questionStates.current[index] = redo?.index === index ? redo.state : { selectedIds, answered }
    setRedo(null)
    const restored = questionStates.current[nextIndex]
    setIndex(nextIndex)
    setSelectedIds(restored?.selectedIds ?? [])
    setAnswered(restored?.answered ?? false)
  }
  const next = () => {
    if (index + 1 >= deck.length) setDone(true)
    else moveTo(index + 1)
  }
  // 答えた問題の位置。表示中の問題は state、ほかは移動するときに退避した状態から数える。
  const answeredIndexes = answeredQuizIndexes(index, {
    ...Object.fromEntries(
      Object.entries(questionStates.current).map(([position, state]) => [position, state?.answered ? true : null]),
    ),
    [index]: answered ? true : null,
  })
  const restart = (ids = params.ids) => {
    carried.reset()
    receipts.clear()
    setRedo(null)
    setDeck(pickExercises(ids, deck.length || sessionSize))
    setIndex(0)
    setSelectedIds([])
    setAnswered(false)
    setCorrectCount(0)
    setWeakIds([])
    setDone(false)
    questionStates.current = {}
  }

  if (done) {
    const total = carried.count + deck.length
    const percentage = Math.round((correctCount / total) * 100)
    return (
      <VerticalScreen>
        <div className="flex h-full flex-col overflow-y-auto p-6 text-center">
          <CompletionSound />
          <div className="m-auto flex w-full max-w-sm flex-col items-center gap-5 py-5">
            <div className="text-6xl">{percentage >= 80 ? '🏆' : '↩️'}</div>
            <div>
              <p className="text-xs font-extrabold text-rose-700">返り点の結果</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-ink">{correctCount} / {total} 正解</p>
              <p className="mt-1 text-sm font-bold text-ink/50">返り点の読む順・正答率 {percentage}%</p>
            </div>
            {weakIds.length > 0 && (
              <button
                type="button"
                onClick={() => restart(weakIds)}
                className="w-full rounded-2xl border-2 border-rose-200 bg-rose-50 p-4 text-left text-sm font-extrabold text-rose-900"
              >
                間違えた {weakIds.length}題だけ解き直す
              </button>
            )}
            <div className="grid w-full grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => restart()}>もう一度</Button>
              <Button onClick={backToKanbunKundoku}>返り点へ戻る</Button>
            </div>
          </div>
        </div>
      </VerticalScreen>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <RailSlot>
        <QuestionSessionControls
          index={index}
          total={deck.length}
          onPrevious={() => moveTo(Math.max(0, index - 1))}
          onNext={next}
          nextDisabled={!answered}
          showAutoAdvance
          autoAdvanceSignal={correct ? autoAdvanceSignal : null}
          progressColor="#be123c"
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
                  const next = restartSessionCount(deck, answeredIndexes, index, pickExercises(params.ids, size + deck.length), size)
                  carried.carry(next.answeredItems)
                  receipts.clear()
                  setRedo(null)
                  setDeck(next.deck)
                  setIndex(0)
                  setSelectedIds([])
                  setAnswered(false)
                  questionStates.current = {}
                } else {
                  setDeck((current) => growDeck(current, Math.max(index, answeredIndexes.at(-1) ?? 0) + 1, pickExercises(params.ids, size), size))
                }
              }}
            />
          )}
          trailingActions={(
            <WordBookToggle domain="kanbunKundoku" itemId={exercise?.id} itemLabel={exercise?.title} />
          )}
        />
      </RailSlot>

      <VerticalScroll resetKey={index}>
        <section className="rounded-[2rem] bg-white p-5 shadow-card">
          <div className="flex flex-wrap gap-2">
            <Chip color={level?.color}>{level?.label}</Chip>
            <Chip color="#be123c">{exercise.title}</Chip>
          </div>
          <p className="mt-4 text-xs font-extrabold text-ink/50">返り点に従い、読む順に漢字をタップ</p>
          <div className="mt-3 rounded-2xl bg-gradient-to-br from-slate-950 to-rose-950 px-4 py-6 text-center text-white">
            <KanbunMarkedText marked={exercise.marked} inverse />
          </div>

          <div className="mt-5">
            <div className="flex min-h-20 flex-wrap content-start gap-2 rounded-2xl border-2 border-dashed border-rose-200 bg-rose-50/50 p-3">
              {selectedIds.length ? selectedIds.map((id, selectedIndex) => (
                <button
                  type="button"
                  key={id}
                  disabled={answered}
                  onClick={() => unselectToken(id)}
                  className={cx(
                    'rounded-xl border-2 px-3 py-2 text-sm font-extrabold shadow-sm',
                    answered && exercise.order[selectedIndex] === id
                      ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                      : answered
                        ? 'border-rose-400 bg-rose-100 text-rose-900'
                        : 'border-rose-200 bg-white text-rose-950',
                  )}
                >
                  <span className="mr-1 text-[10px] text-ink/35">{selectedIndex + 1}</span>
                  {tokenById.get(id)?.label}
                </button>
              )) : (
                <p className="m-auto text-xs font-bold text-rose-900/40">ここに読む順が並びます</p>
              )}
            </div>
            {!answered && selectedIds.length > 0 && (
              <button type="button" onClick={() => setSelectedIds([])} className="mt-2 inline-flex items-center gap-1 text-[11px] font-extrabold text-ink/45">
                <Refresh size={14} /> 並びをやり直す
              </button>
            )}
          </div>

          {!answered && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {available.map((token) => (
                <button
                  type="button"
                  key={token.id}
                  onClick={() => selectToken(token.id)}
                  className="min-h-12 rounded-xl border-2 border-slate-200 bg-white px-2 py-2 font-serif text-base font-extrabold text-ink active:scale-95 active:border-rose-400"
                >
                  {token.label}
                </button>
              ))}
            </div>
          )}
        </section>

        {answered && (
          <section className="mt-4 animate-slide-up rounded-2xl bg-white p-4 shadow-card">
            <p className={cx('flex items-center gap-2 font-display text-lg font-extrabold', correct ? 'text-emerald-700' : 'text-rose-700')}>
              {correct ? <Check size={20} /> : <Close size={20} />} {correct ? '正しい読む順です' : '返る階層を確認しよう'}
            </p>
            {!correct && (
              <div className="mt-3 rounded-xl bg-emerald-50 p-3">
                <p className="text-[10px] font-extrabold text-emerald-700">正しい順</p>
                <p className="mt-1 flex flex-wrap gap-1 text-sm font-extrabold text-emerald-950">
                  {exercise.order.map((id, orderIndex) => (
                    <span key={id}>{orderIndex > 0 && '→'} {tokenById.get(id)?.label}</span>
                  ))}
                </p>
              </div>
            )}
            <div className="mt-3 rounded-xl bg-slate-50 p-3">
              <p className="text-[10px] font-extrabold text-slate-500">書き下し文</p>
              <p className="mt-1 font-serif text-base font-bold leading-relaxed text-ink"><KanbunText>{exercise.kakikudashi}</KanbunText></p>
              <p className="mt-1 text-xs font-bold leading-relaxed text-ink/50">{exercise.translation}</p>
            </div>
            <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
              <p className="flex items-center gap-1 text-[10px] font-extrabold text-amber-700"><Lightbulb size={14} /> 解き方</p>
              <p className="mt-1 text-xs font-bold leading-relaxed text-amber-950/70">{exercise.clue}</p>
            </div>
            <div className="mt-2 rounded-xl border border-rose-200 bg-rose-50 p-3">
              <p className="text-[10px] font-extrabold text-rose-700">間違えやすい点</p>
              <p className="mt-1 text-xs font-bold leading-relaxed text-rose-950/70">{exercise.pitfall}</p>
            </div>
          </section>
        )}
      </VerticalScroll>

      <FootSlot>
        <div className="shrink-0 border-t border-rose-100 bg-white/90 p-4 pb-4 backdrop-blur">
          <Button
            full
            size="lg"
            disabled={!answered && selectedIds.length !== exercise.order.length}
            onClick={answered ? next : submit}
          >
            {answered ? index + 1 >= deck.length ? '結果を見る' : '次の問題へ' : 'この順で答える'}
          </Button>
          {answered && reselectable && (
            <Button full size="sm" variant="secondary" className="mt-2" onClick={startRedo} data-kundoku-redo>
              並べ直す
            </Button>
          )}
        </div>
      </FootSlot>
    </div>
  )
}
