import { useRef, useState } from 'react'
import { getKanbunReading } from '../data/kanbun-readings.js'
import { useSessionItems, useSessionMemo, useSessionState } from '../lib/useSessionResume.js'
import { useStore } from '../store/useStore.js'
import { WordBookToggle } from '../components/WordListSheet.jsx'
import { getKanbunGrammar } from '../data/kanbun-grammar.js'
import {
  KANBUN_READING_FOCUS,
  getKanbunReadingPassage,
  kanbunReadingChoiceNoteFor,
  pickKanbunReadings,
} from '../data/kanbun-readings.js'
import { KanbunPatternText, KanbunMarkedText } from '../components/KanbunMarkedText.js'
import { KanbunReadingPassage } from '../components/KanbunReadingPassage.jsx'
import { Button, Chip, cx } from '../components/ui.jsx'
import { ExamReference } from '../components/ExamReference.jsx'
import { UnknownChoiceButton } from '../components/UnknownChoiceButton.jsx'
import { ChoiceExplanations } from '../components/ChoiceExplanations.jsx'
import {
  ArrowRight,
  Check,
  Close,
} from '../components/Icons.jsx'
import { answeredQuizIndexes, growDeck, restartSessionCount } from '../lib/session.js'
import { LENGTH_MIX, limitQuizChoices, UNKNOWN_CHOICE_ID } from '../lib/quizChoices.js'
import { SessionCounter, useCarriedAnswers, useSessionSize } from '../components/SessionSize.jsx'
import { StudyMixEmptyNotice, currentStudyMixShare, useStudyMixRebuild } from '../components/StudyMix.jsx'
import {
  QuestionSessionControls,
  ReselectNote,
  useAnswerReceipts,
  useIndexedSessionState,
  useRevisitedAnswer,
} from '../components/QuestionSessionControls.jsx'
import { playResultSound } from '../lib/soundEffects.js'
import { CompletionSound } from '../components/CompletionSound.jsx'
import { FootSlot, RailSlot, VerticalScreen } from '../components/VerticalPage.jsx'
import { VerticalScroll } from '../components/VerticalScroll.jsx'

function shuffle(items) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

const ALL_QUESTIONS = 9999 // 在庫数を数えるための十分大きな上限

// 出題順は、いまの記録から全教材共通の決まりで並べる（lib/studyOrder.js）。本文から選んだときは、その本文の問いの順。
const buildDeck = (ids, size = 10, preserveOrder = false) => pickKanbunReadings(ids, {
  size: size > 0 ? size : ALL_QUESTIONS,
  preserveOrder,
  srs: useStore.getState().kanbunReadingSrs,
  freshShare: currentStudyMixShare(),
})

export function KanbunReadingQuizScreen() {
  const params = useStore((state) => state.params)
  const returnTo = useStore((state) => state.returnTo)
  const review = useStore((state) => state.reviewKanbunReading)
  const reviseReview = useStore((state) => state.reviseReview)

  useSessionItems(getKanbunReading)
  const [run, setRun] = useSessionState('run', 0)
  const [poolSize] = useState(() => buildDeck(params.ids, 0, params.preserveOrder).length)
  const sessionSize = useSessionSize(poolSize || Infinity)
  const [deck, setDeck] = useSessionState('deck', () => buildDeck(params.ids, params.size ?? sessionSize, params.preserveOrder))
  const [index, setIndex] = useSessionState('index', 0)
  const {
    value: selected,
    setValue: setSelected,
    clear: clearSelections,
    values: selections,
  } = useIndexedSessionState(index)
  const autoAdvanceSequence = useRef(0)
  const [autoAdvanceSignal, setAutoAdvanceSignal] = useState(null)
  const [correct, setCorrect] = useSessionState('correct', 0)
  const [done, setDone] = useSessionState('done', false)
  // 1回の問題数を減らして数え直す前に答えた問題。結果の全問数に含める。
  const carried = useCarriedAnswers()
  // 答えた問題ごとの記録の控え。前へ戻って選び直したときに入れ替える。
  const receipts = useAnswerReceipts()

  const item = deck[index]
  // 教材は4択だが、出題は「3択＋わからない」にそろえる。
  const choices = useSessionMemo(
    'choices',
    () => (item ? shuffle(limitQuizChoices(item.choices, item.answer, { seed: item.id, balanceLength: LENGTH_MIX.kanbunReading })) : []),
    `${run}:${item?.id}`,
  )
  const answered = selected !== null
  const answeredIndexes = answeredQuizIndexes(index, selections)
  const isCorrect = answered && selected === item?.answer

  // 前に答えてから戻ってきた問題は、答えを選び直せる。
  const reselectable = useRevisitedAnswer(index, selected !== null)

  // コンテンツ画面の「戻る」は履歴でなく、漢文の読解の一覧へ。
  const backToKanbunReading = () => params.returnTo?.screen
    ? returnTo(params.returnTo.screen, params.returnTo.params ?? {})
    : returnTo('kanbunReading')

  const restart = () => {
    carried.reset()
    receipts.clear()
    const nextRun = run + 1
    setRun(nextRun)
    setDeck(buildDeck(params.ids, deck.length, params.preserveOrder))
    setIndex(0)
    clearSelections()
    setCorrect(0)
    setDone(false)
  }

  // 画面下部の「出題」を動かしたら、表示中と答えた分を残して、先の問題を新しい割合で組み直す。
  useStudyMixRebuild({
    index: index,
    answeredIndexes: answeredIndexes,
    fixedOrder: params.preserveOrder === true,
    rebuild: (keepCount) => {
      const size = params.size ?? sessionSize
      setDeck((current) => growDeck(current, current.length ? keepCount : 0, buildDeck(params.ids, 0, params.preserveOrder), Math.max(size, keepCount)))
    },
  })

  if (!deck.length) {
    return (
      <VerticalScreen>
        <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="text-5xl">📜</div>
          <p className="font-display text-lg font-extrabold text-ink">出題できる問題がありません</p>
          <StudyMixEmptyNotice />
          <Button onClick={backToKanbunReading}>戻る</Button>
        </div>
      </VerticalScreen>
    )
  }

  if (done) {
    const total = carried.count + deck.length
    const percent = Math.round((correct / total) * 100)
    return (
      <VerticalScreen>
        <div className="flex h-full flex-col items-center justify-center gap-5 p-8 text-center">
          <CompletionSound />
          <div className="text-6xl">{percent >= 80 ? '🏆' : percent >= 50 ? '👏' : '📚'}</div>
          <div>
            <p className="font-display text-2xl font-extrabold text-ink">
              {correct} / {total} 正解
            </p>
            <p className="mt-1 text-sm font-bold text-ink/55">正答率 {percent}%</p>
          </div>
          <div className="grid w-full max-w-xs grid-cols-2 gap-3">
            <Button variant="secondary" onClick={restart}>もう一度</Button>
            <Button onClick={backToKanbunReading}>戻る</Button>
          </div>
        </div>
      </VerticalScreen>
    )
  }

  const resultOf = (choice) => (
    choice === UNKNOWN_CHOICE_ID ? 'unknown' : choice === item.answer ? 'correct' : 'wrong'
  )

  const choose = (choice) => {
    if (choice === selected || (answered && !reselectable)) return
    const result = resultOf(choice)
    if (answered) {
      // 前へ戻って選び直したときは、この問題の最初の答えを置き換える（正解数も記録も二重に数えない）。
      playResultSound(result)
      receipts.set(index, reviseReview(receipts.get(index), result))
      setCorrect((value) => value + (result === 'correct') - (resultOf(selected) === 'correct'))
      setSelected(choice)
      return
    }
    setSelected(choice)
    playResultSound(result)
    receipts.set(index, review(item.id, result))
    if (result === 'correct') {
      setCorrect((value) => value + 1)
      autoAdvanceSequence.current += 1
      setAutoAdvanceSignal(autoAdvanceSequence.current)
    }
  }

  const next = () => {
    if (index + 1 >= deck.length) {
      setDone(true)
      return
    }
    setIndex((value) => value + 1)
  }

  const focus = KANBUN_READING_FOCUS[item.focus]
  const passage = getKanbunReadingPassage(item.passageId)
  const grammarItems = item.grammarIds.map(getKanbunGrammar).filter(Boolean)

  return (
    <div className="flex h-full flex-col">
      <RailSlot>
        <QuestionSessionControls
          index={index}
          total={deck.length}
          onPrevious={() => setIndex((current) => Math.max(0, current - 1))}
          onNext={next}
          nextDisabled={!answered}
          showAutoAdvance
          autoAdvanceSignal={isCorrect ? autoAdvanceSignal : null}
          itemLabel="問題"
          progressColor="#9f1239"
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
                  const next = restartSessionCount(deck, answeredIndexes, index, buildDeck(params.ids, size + deck.length, params.preserveOrder), size)
                  carried.carry(next.answeredItems)
                  receipts.clear()
                  setDeck(next.deck)
                  setRun((current) => current + 1)
                  clearSelections()
                  setIndex(0)
                } else {
                  setDeck((current) => growDeck(current, Math.max(index, answeredIndexes.at(-1) ?? 0) + 1, buildDeck(params.ids, size, params.preserveOrder), size))
                }
              }}
            />
          )}
          trailingActions={(
            <WordBookToggle domain="kanbunReading" itemId={item.id} itemLabel={item.title} />
          )}
        />
      </RailSlot>

      <VerticalScroll resetKey={index}>
        <KanbunReadingPassage key={item.id} passage={passage} target={item.target} revealed={answered} />

        <div className="mt-4 rounded-[2rem] bg-rose-50 p-4" data-kanbun-reading-question={item.id}>
          <Chip color={focus.color}>{focus.emoji} {focus.label}</Chip>
          {item.material && (
            <div className="mt-3 rounded-2xl bg-white p-3" data-kanbun-reading-material>
              <p className="text-[11px] font-extrabold text-ink/50">【資料】{item.material.source}</p>
              <KanbunMarkedText marked={item.material.marked} size="sm" align="start" showLegend={false} className="mt-2" />
              <p className="mt-1 font-serif text-sm font-bold leading-relaxed text-ink/75">{item.material.kakikudashi}</p>
              <p className="mt-1 text-xs font-bold leading-relaxed text-ink/55">{item.material.translation}</p>
            </div>
          )}
          <p className="mt-3 text-sm font-extrabold leading-relaxed text-ink">{item.question}</p>
          <ExamReference name={item.reference} />
        </div>

        <div className="mt-4 space-y-2.5">
          {reselectable && <ReselectNote />}
          {choices.map((choice) => {
            const correctChoice = choice === item.answer
            const chosen = choice === selected
            let tone = 'idle'
            if (answered) {
              if (correctChoice) tone = 'correct'
              else if (chosen) tone = 'wrong'
              else tone = 'dim'
            }
            return (
              <button
                key={choice}
                disabled={answered && !reselectable}
                aria-pressed={answered ? selected === choice : undefined}
                onClick={() => choose(choice)}
                className={cx(
                  'flex w-full items-start gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-bold leading-relaxed transition-all',
                  tone === 'idle' && 'border-rose-100 bg-white text-ink active:scale-[0.99] active:bg-rose-50',
                  tone === 'correct' && 'border-emerald-400 bg-correct-soft text-emerald-900',
                  tone === 'wrong' && 'animate-shake border-rose-400 bg-wrong-soft text-rose-900',
                  tone === 'dim' && 'border-transparent bg-paper text-ink/30',
                )}
              >
                <span className="min-w-0 flex-1"><KanbunPatternText pattern={choice} /></span>
                {tone === 'correct' && <Check size={20} className="mt-0.5 shrink-0 text-emerald-600" />}
                {tone === 'wrong' && <Close size={18} className="mt-0.5 shrink-0 text-rose-500" />}
              </button>
            )
          })}
          <UnknownChoiceButton
            selected={selected === UNKNOWN_CHOICE_ID}
            disabled={answered && !reselectable}
            onClick={() => choose(UNKNOWN_CHOICE_ID)}
          />
        </div>

        {answered && (
          <div className="mt-4 space-y-3 animate-slide-up">
            <div className="rounded-3xl bg-white p-4 shadow-card">
              <p className={cx('font-display text-lg font-extrabold', isCorrect ? 'text-emerald-600' : 'text-rose-500')}>
                {isCorrect ? '正解！' : selected === UNKNOWN_CHOICE_ID ? '答えを確認しよう' : 'ここを確認しよう'}
              </p>
              <p className="mt-2 text-sm font-bold leading-relaxed text-ink/70">{item.clue}</p>
              <ChoiceExplanations
                title="選択肢解説（3択すべて）"
                name="kanbunReading"
                className="mt-3"
                rows={choices.map((choice) => ({
                  id: choice,
                  heading: <KanbunPatternText pattern={choice} />,
                  body: kanbunReadingChoiceNoteFor(item, choice),
                  correct: choice === item.answer,
                  chosen: selected === choice,
                }))}
              />
            </div>

            <div className="rounded-3xl border border-rose-100 bg-rose-50 p-4">
              <h3 className="mb-3 font-display font-extrabold text-rose-950">この問いの漢文法</h3>
              <div className="space-y-2">
                {grammarItems.map((grammar) => (
                  <div key={grammar.id} className="flex items-center gap-2 rounded-2xl bg-white p-3">
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-sm font-extrabold text-ink"><KanbunPatternText pattern={grammar.title} /></div>
                      <div className="mt-0.5 text-xs font-bold leading-relaxed text-ink/55"><KanbunPatternText pattern={grammar.answer} /></div>
                    </div>
                    <WordBookToggle domain="kanbunGrammar" itemId={grammar.id} itemLabel={grammar.title} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </VerticalScroll>

      <FootSlot>
        <div className="shrink-0 border-t border-rose-100 bg-white/90 p-4 pb-4 backdrop-blur">
          <Button full size="lg" disabled={!answered} onClick={next}>
            {index + 1 >= deck.length ? '結果を見る' : '次の問題へ'} <ArrowRight size={18} />
          </Button>
        </div>
      </FootSlot>
    </div>
  )
}
