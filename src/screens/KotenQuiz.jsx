import { useRef, useState } from 'react'
import { useSessionItems, useSessionMemo, useSessionState } from '../lib/useSessionResume.js'
import { useStore } from '../store/useStore.js'
import { WordBookToggle } from '../components/WordListSheet.jsx'
import { getKoten, pickKotenDistractors } from '../data/koten.js'
import { Button } from '../components/ui.jsx'
import { UnknownChoiceButton } from '../components/UnknownChoiceButton.jsx'
import { ChoiceExplanations } from '../components/ChoiceExplanations.jsx'
import { KotenText, KotenWord } from '../components/KotenFurigana.jsx'
import {
  KotenBackground,
  KotenWordConjugation,
  KotenWordGroups,
} from '../components/KotenWordExtras.jsx'
import {
  Close,
  Check,
  ArrowRight,
} from '../components/Icons.jsx'
import { cx } from '../components/ui.jsx'
import { QUIZ_CHOICE_COUNT, UNKNOWN_CHOICE_ID } from '../lib/quizChoices.js'
import { SessionCounter, useCarriedAnswers, useSessionSize } from '../components/SessionSize.jsx'
import { StudyMixEmptyNotice, currentStudyMixShare, useStudyMixRebuild } from '../components/StudyMix.jsx'
import { answeredQuizIndexes, growDeck, restartSessionCount } from '../lib/session.js'
import { orderForStudy } from '../lib/studyOrder.js'
import { mixItemsForStudy } from '../lib/studyMix.js'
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

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 渡された id 群から、いまの記録で全教材共通の出題順に並べて作る（既定は設定した問題数）。
function buildQuizDeck(ids, seed, size = 20) { // eslint-disable-line no-unused-vars
  const words = mixItemsForStudy(orderForStudy(
    (ids ?? []).map(getKoten).filter(Boolean),
    useStore.getState().kotenSrs,
    { purpose: 'quiz' },
  ), useStore.getState().kotenSrs, { freshShare: currentStudyMixShare(), size })
  return size > 0 ? words.slice(0, size) : words
}

export function KotenQuizScreen() {
  const params = useStore((s) => s.params)
  const back = useStore((s) => s.back)
  const reviewKoten = useStore((s) => s.reviewKoten)
  const reviseReview = useStore((state) => state.reviseReview)

  useSessionItems(getKoten)
  const [seed, setSeed] = useSessionState('seed', 0)
  const poolSize = (params.ids ?? []).length
  const sessionSize = useSessionSize(poolSize || Infinity)
  const [deck, setDeck] = useSessionState('deck', () => buildQuizDeck(params.ids, 0, params.size ?? sessionSize))
  const [i, setI] = useSessionState('i', 0)
  const {
    value: selected,
    setValue: setSelected,
    clear: clearSelections,
    values: selections,
  } = useIndexedSessionState(i)
  const autoAdvanceSequence = useRef(0)
  const [autoAdvanceSignal, setAutoAdvanceSignal] = useState(null)
  const [correctCount, setCorrectCount] = useSessionState('correctCount', 0)
  const [done, setDone] = useSessionState('done', false)
  // 1回の問題数を減らして数え直す前に答えた問題。結果の全問数に含める。
  const carried = useCarriedAnswers()
  // 答えた問題ごとの記録の控え。前へ戻って選び直したときに入れ替える。
  const receipts = useAnswerReceipts()

  const word = deck[i]
  const options = useSessionMemo('options', () => {
    if (!word) return []
    // 「3択＋わからない」にそろえるため、誤答は2つだけ作る。
    return shuffle([word, ...pickKotenDistractors(word, QUIZ_CHOICE_COUNT - 1)])
  }, word?.id)

  // 前に答えてから戻ってきた問題は、答えを選び直せる。
  const reselectable = useRevisitedAnswer(i, selected !== null)

  // 画面下部の「出題」を動かしたら、表示中と答えた分を残して、先の問題を新しい割合で組み直す。
  useStudyMixRebuild({
    index: i,
    answeredIndexes: answeredQuizIndexes(i, selections),
    fixedOrder: params.preserveOrder === true,
    rebuild: (keepCount) => {
      const size = params.size ?? sessionSize
      setDeck((current) => growDeck(current, current.length ? keepCount : 0, buildQuizDeck(params.ids, seed, 0), Math.max(size, keepCount)))
    },
  })

  if (!deck.length) {
    return (
      <VerticalScreen>
        <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="text-5xl">🧩</div>
          <p className="font-display text-lg font-extrabold text-ink">出題できる語がありません</p>
          <StudyMixEmptyNotice />
          <Button onClick={back}>戻る</Button>
        </div>
      </VerticalScreen>
    )
  }

  const restart = () => {
    carried.reset()
    receipts.clear()
    const next = seed + 1
    setSeed(next)
    setDeck(buildQuizDeck(params.ids, next, deck.length))
    setI(0)
    clearSelections()
    setCorrectCount(0)
    setDone(false)
  }

  if (done) {
    const total = carried.count + deck.length
    const pct = Math.round((correctCount / total) * 100)
    return (
      <VerticalScreen>
        <div className="flex h-full flex-col items-center justify-center gap-5 p-8 text-center">
          <CompletionSound />
          <div className="text-6xl">{pct >= 80 ? '🏆' : pct >= 50 ? '👏' : '📚'}</div>
          <div>
            <p className="font-display text-2xl font-extrabold text-ink">{correctCount} / {total} 正解</p>
            <p className="mt-1 text-sm font-bold text-ink/55">正答率 {pct}%</p>
          </div>
          {correctCount < total && (
            <p className="max-w-xs text-xs font-bold leading-relaxed text-ink/50">
              間違えた{total - correctCount}語は、「もう一度」で答えを確認できます。
            </p>
          )}
          <div className="grid w-full max-w-xs grid-cols-2 gap-3">
            <Button variant="secondary" onClick={restart}>もう一度</Button>
            <Button onClick={back}>戻る</Button>
          </div>
        </div>
      </VerticalScreen>
    )
  }

  const answered = selected !== null
  const answeredIndexes = answeredQuizIndexes(i, selections)

  const resultOf = (optId) => (
    optId === UNKNOWN_CHOICE_ID ? 'unknown' : optId === word.id ? 'correct' : 'wrong'
  )

  const choose = (optId) => {
    if (optId === selected || (answered && !reselectable)) return
    const result = resultOf(optId)
    if (answered) {
      // 前へ戻って選び直したときは、この問題の最初の答えを置き換える（正解数も記録も二重に数えない）。
      playResultSound(result)
      receipts.set(i, reviseReview(receipts.get(i), result))
      setCorrectCount((n) => n + (result === 'correct') - (resultOf(selected) === 'correct'))
      setSelected(optId)
      return
    }
    setSelected(optId)
    playResultSound(result)
    receipts.set(i, reviewKoten(word.id, result))
    if (result === 'correct') {
      setCorrectCount((n) => n + 1)
      autoAdvanceSequence.current += 1
      setAutoAdvanceSignal(autoAdvanceSequence.current)
    }
  }

  const next = () => {
    if (i + 1 >= deck.length) setDone(true)
    else {
      setI(i + 1)
    }
  }

  const isCorrectPick = answered && selected === word.id

  return (
    <div className="flex h-full flex-col">
      <RailSlot>
        <QuestionSessionControls
          index={i}
          total={deck.length}
          onPrevious={() => setI((current) => Math.max(0, current - 1))}
          onNext={next}
          nextDisabled={!answered}
          showAutoAdvance
          autoAdvanceSignal={isCorrectPick ? autoAdvanceSignal : null}
          progressColor="#f59e0b"
          progressControl={(
            <SessionCounter
              index={i}
              total={deck.length}
              max={poolSize}
              className="h-11"
              reached={Math.max(i, answeredIndexes.at(-1) ?? 0)}
              onResize={(size, { restart }) => {
                if (restart) {
                  // 答えた問題の記録と結果は残したまま、まだ答えていない問題を1問目として数え直す。
                  const next = restartSessionCount(deck, answeredIndexes, i, buildQuizDeck(params.ids, seed + 1, size + deck.length), size)
                  carried.carry(next.answeredItems)
                  receipts.clear()
                  setDeck(next.deck)
                  clearSelections()
                  setI(0)
                } else {
                  setDeck((current) => growDeck(current, Math.max(i, answeredIndexes.at(-1) ?? 0) + 1, buildQuizDeck(params.ids, seed + 1, size), size))
                }
              }}
            />
          )}
          trailingActions={(
            <WordBookToggle domain="kotenVocab" itemId={word.id} itemLabel={word.word} />
          )}
        />
      </RailSlot>

      <VerticalScroll resetKey={i}>
        {/* 出題語 */}
        <div className="mt-2 flex flex-col items-center rounded-[2rem] bg-white p-6 text-center shadow-card">
          <span className="self-start rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-extrabold text-amber-700">
            {word.pos}
          </span>
          <h2 className="mt-2 pt-2 font-display text-4xl font-extrabold tracking-tight text-ink">
            <KotenWord word={word} />
          </h2>
          <p className="mt-4 text-sm font-extrabold text-ink/55">この古語の意味は？</p>
        </div>

        {/* 選択肢 */}
        <div className="mt-4 space-y-2.5">
          {reselectable && <ReselectNote />}
          {options.map((o) => {
            const correct = o.id === word.id
            const chosen = selected === o.id
            let tone = 'idle'
            if (answered) {
              if (correct) tone = 'correct'
              else if (chosen) tone = 'wrong'
              else tone = 'dim'
            }
            return (
              <button
                key={o.id}
                disabled={answered && !reselectable}
                aria-pressed={answered ? selected === o.id : undefined}
                onClick={() => choose(o.id)}
                className={cx(
                  'flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left font-bold transition-all',
                  tone === 'idle' && 'border-amber-100 bg-white text-ink active:bg-amber-50 active:scale-[0.99]',
                  tone === 'correct' && 'border-emerald-400 bg-correct-soft text-emerald-800',
                  tone === 'wrong' && 'animate-shake border-rose-400 bg-wrong-soft text-rose-800',
                  tone === 'dim' && 'border-transparent bg-paper text-ink/35',
                )}
              >
                <span className="flex-1">
                  <KotenText>{o.meanings?.[0] ?? o.meaning}</KotenText>
                </span>
                {tone === 'correct' && <Check size={20} className="text-emerald-600" />}
                {tone === 'wrong' && <Close size={18} className="text-rose-500" />}
              </button>
            )
          })}
          <UnknownChoiceButton
            selected={selected === UNKNOWN_CHOICE_ID}
            disabled={answered && !reselectable}
            onClick={() => choose(UNKNOWN_CHOICE_ID)}
          />
        </div>

        {/* 答え合わせ後 */}
        {answered && (
          <div className="mt-4 animate-slide-up rounded-2xl bg-white p-4 shadow-card">
            <p className={cx('font-display text-lg font-extrabold', isCorrectPick ? 'text-emerald-600' : 'text-rose-500')}>
              {isCorrectPick ? '正解！🎉' : selected === UNKNOWN_CHOICE_ID ? '答えはこちら' : 'ざんねん…'}
            </p>
            <p className="mt-1 font-bold text-ink">
              <span className="font-display"><KotenWord word={word} /></span>
              {' ＝ '}
              <KotenText>{word.meanings.join('・')}</KotenText>
            </p>
            {/* 古語の意味を知っているかを問うテストなので、決まり文句の解説は置かず、選択肢の中身と覚え方を並べる。 */}
            <ChoiceExplanations
              title="選択肢の古語と意味"
              name="kotenVocab"
              className="mt-3"
              rows={options.map((option) => ({
                id: option.id,
                heading: <KotenWord word={option} />,
                body: <>{option.kanji && <span className="mr-1 text-ink/50">{`（${option.kanji}）`}</span>}<KotenText>{option.meanings.join('・')}</KotenText></>,
                correct: option.id === word.id,
                chosen: selected === option.id,
              }))}
            />
            <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-left ring-1 ring-slate-200" data-koten-word-note>
              <p className="mb-1 text-sm font-extrabold text-amber-700">覚え方・ポイント</p>
              <p className="text-sm font-bold leading-relaxed text-ink"><KotenText>{word.note}</KotenText></p>
            </div>
            {/* 正解の語の活用表・仲間と使い分け・時代背景（暗記カードの裏と同じ中身）。 */}
            <div className="mt-3 space-y-3 text-left">
              <KotenWordConjugation word={word} />
              <KotenWordGroups word={word} compact />
              <KotenBackground text={word.background} />
            </div>
          </div>
        )}
      </VerticalScroll>

      <FootSlot>
        <div className="shrink-0 border-t border-amber-100 bg-white/90 p-4 pb-4 backdrop-blur">
          <Button full size="lg" disabled={!answered} onClick={next}>
            {i + 1 >= deck.length ? '結果を見る' : '次へ'} <ArrowRight size={18} />
          </Button>
        </div>
      </FootSlot>
    </div>
  )
}
