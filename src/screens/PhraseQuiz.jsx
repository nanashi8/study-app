import { useRef, useState } from 'react'
import { getPhrase } from '../data/phrases.js'
import { useSessionItems, useSessionMemo, useSessionRef, useSessionState } from '../lib/useSessionResume.js'
import { SpellingQuizScreen } from './SpellingQuiz.jsx'
import { quizForwardIndex } from '../lib/quizSkip.js'
import { useQuizSwipe } from '../components/useQuizSwipe.js'
import { sentenceSize } from '../lib/englishText.js'
import { useStore } from '../store/useStore.js'
import { WordBookToggle } from '../components/WordListSheet.jsx'
import {
  answeredSessionIndexes,
  buildPhraseDeck,
  growDeck,
  pickPhraseDistractors,
  restartSessionCount,
  reviseQuizTally,
} from '../lib/session.js'
import { shuffle } from '../data/vocab.js'
import { quizMeaning } from '../data/compact.js'
import { phraseSpeechText } from '../lib/phrase-speech.js'
import { isGenericPhraseNote, isGenericPhraseOrigin } from '../lib/phraseNotes.js'
import { SpeakButton } from '../components/SpeakButton.jsx'
import { SyntaxFamilyGuide } from '../components/SyntaxFamilyGuide.jsx'
import { IdiomFormGuide } from '../components/IdiomFormGuide.jsx'
import { UnknownChoiceButton } from '../components/UnknownChoiceButton.jsx'
import { ChoiceExplanations } from '../components/ChoiceExplanations.jsx'
import { phraseChoiceSpeechText } from '../lib/quizChoiceSpeech.js'
import { DragonVeinCipherStage } from '../components/DragonVeinCipherStage.jsx'
import { Button, Chip } from '../components/ui.jsx'
import { ArrowRight, Check, Close } from '../components/Icons.jsx'
import { cx } from '../components/ui.jsx'
import { UNKNOWN_CHOICE_ID } from '../lib/quizChoices.js'
import { isDragonVeinSource } from '../lib/dragonVein.js'
import { SessionCounter, useCarriedAnswers, useSessionSize } from '../components/SessionSize.jsx'
import { StudyMixEmptyNotice, currentStudyMixShare, useStudyMixRebuild } from '../components/StudyMix.jsx'
import {
  QuestionSessionControls,
  ReselectNote,
  useAnswerReceipts,
  useIndexedSessionState,
  useRevisitedAnswer,
  useUnfinishedSessionRecord,
} from '../components/QuestionSessionControls.jsx'
import { playResultSound } from '../lib/soundEffects.js'

// 長文の準備で足す固有表現は、暗記カードと同じく「表現」と呼ぶ。
const itemKind = (item) =>
  item.category === 'expression' ? { label: '表現', color: '#0ea5e9' }
  : item.kind === 'syntax' ? { label: '構文', color: '#8b5cf6' }
  : { label: '熟語', color: '#0ea5e9' }

const newSessionId = () => (
  globalThis.crypto?.randomUUID?.()
  ?? `dragon-phrase-${Date.now()}-${Math.random().toString(36).slice(2)}`
)

function streaksFromLog(log) {
  let streak = 0
  let wrongStreak = 0
  for (const answer of log) {
    if (answer === 'correct') {
      streak += 1
      wrongStreak = 0
    } else {
      streak = 0
      wrongStreak += 1
    }
  }
  return { streak, wrongStreak, lastAnswer: log.at(-1) ?? null }
}

// テストは「意味」と「スペル」の2つ。入口で選んだ方（params.quizType）を開く。
export function PhraseQuizScreen() {
  const quizType = useStore((state) => state.params.quizType)
  return quizType === 'spelling'
    ? <SpellingQuizScreen engine="phrase" />
    : <PhraseQuizMeaningScreen />
}

function PhraseQuizMeaningScreen() {
  const params = useStore((state) => state.params)
  const navigate = useStore((state) => state.navigate)
  const returnTo = useStore((state) => state.returnTo)
  const review = useStore((state) => state.review)
  const reviseReview = useStore((state) => state.reviseReview)
  const selectedStudentId = useStore((state) => state.battleStudentId)
  const source = params.source ?? { type: 'phrase', kind: 'idiom' }
  const isDragonVein = isDragonVeinSource(source)

  useSessionItems(getPhrase)
  const sessionId = useSessionRef('sessionId', newSessionId())
  // size=0 は「絞り込みなし」。在庫数から、選べる問題数の上限を決める。
  // 結果画面の「次の◯項目へ」で続けた回は、同じ周回で出し終えた項目を除いて数える。
  const buildFor = (size) => buildPhraseDeck(source, {
    srs: useStore.getState().srs,
    size,
    purpose: 'quiz',
    cycleIds: params.phraseCycleIds,
    freshShare: currentStudyMixShare(),
  })
  const [poolSize] = useState(() => buildFor(0).length)
  const sessionSize = useSessionSize(poolSize || Infinity)
  const [deck, setDeck] = useSessionState('deck', () => buildFor(params.size ?? sessionSize))
  const [index, setIndex] = useSessionState('index', 0)
  const {
    value: selected,
    setValue: setSelected,
    clear: clearSelections,
    values: selections,
  } = useIndexedSessionState(index)
  const autoAdvanceSequence = useRef(0)
  const [autoAdvanceSignal, setAutoAdvanceSignal] = useState(null)
  const results = useSessionRef('results', { correct: 0, wrong: 0, unknown: 0, wrongIds: [], answerLog: [] })
  // 1回の問題数を減らして数え直す前に答えた問題。結果の全問数に含める。
  const carried = useCarriedAnswers()
  // 答えた問題ごとの記録の控えと、答えた順の位置。前へ戻って選び直したときに入れ替える。
  const receipts = useAnswerReceipts()
  const answerLogPositions = useSessionRef('answerLogPositions', {})

  // 途中でやめても、そこまでに答えた分をこの分野の学習記録へ残す。
  const handOffSession = useUnfinishedSessionRecord({
    skill: 'usage',
    answered: results.current.correct + results.current.wrong + results.current.unknown,
    correct: results.current.correct,
  })

  // 画面下部の「出題」を動かしたら、表示中と答えた問題を残して、先の問題を新しい割合で組み直す。
  useStudyMixRebuild({
    index,
    answeredIndexes: answeredSessionIndexes(selections),
    fixedOrder: source.preserveOrder === true,
    rebuild: (keepCount) => {
      const size = params.size ?? sessionSize
      setDeck((current) => growDeck(current, current.length ? keepCount : 0, buildFor(size), Math.max(size, keepCount)))
    },
  })
  const item = deck[index]
  const options = useSessionMemo('options', () => {
    if (!item) return []
    return shuffle([item, ...pickPhraseDistractors(item, 2)])
  }, item?.id)

  // コンテンツ画面の「戻る」は履歴でなく、熟語・構文の内容選択画面へ。
  const backToPhrases = () => params.returnTo
    ? returnTo(params.returnTo.screen, params.returnTo.params ?? {})
    : returnTo('phrases')

  // 前に答えてから戻ってきた問題は、答えを選び直せる。
  const reselectable = useRevisitedAnswer(index, selected !== null)
  // 左右に払って問題を変える（左へ＝次・答える前ならスキップ、右へ＝前）。中身は下で決める。
  const swipe = useRef({})
  const swipeRef = useQuizSwipe({ onNext: () => swipe.current.next?.(), onPrevious: () => swipe.current.previous?.() })

  if (!deck.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="text-5xl">🧩</div>
        <p className="font-display text-lg font-extrabold text-ink">出題できる項目がありません</p>
        <StudyMixEmptyNotice />
        <Button onClick={backToPhrases}>戻る</Button>
      </div>
    )
  }

  const answered = selected !== null
  // 答えた問題の番号。スキップがあるので、今の位置より前でも答えていない問題がある。
  const answeredIndexes = answeredSessionIndexes(selections)
  // 次に開く問題（答える前ならスキップ先）。飛ばした問題は末尾の次に先頭へ回ってまた出る。
  const forwardIndex = quizForwardIndex(index, deck.length, selections)
  const streakState = streaksFromLog(results.current.answerLog)
  const isCorrectPick = answered && selected === item.id

  const finish = () => {
    handOffSession()
    navigate('sessionResult', {
      title: params.title ?? (isDragonVein ? '龍脈の熟語・構文解読' : '熟語・構文'),
      mode: 'quiz',
      engine: 'phrase',
      total: carried.count + deck.length,
      correct: results.current.correct,
      wrong: results.current.wrong + results.current.unknown,
      reviewIds: results.current.wrongIds,
      source,
      size: params.size,
      sessionId: sessionId.current,
      answerLog: [...results.current.answerLog],
      continueTo: params.continueTo,
      returnTo: params.returnTo,
      phraseSession: {
        cycleIds: params.phraseCycleIds,
        itemIds: [...carried.ids, ...deck.map((entry) => entry.id)],
        completedAt: Date.now(),
      },
    })
  }

  const resultOf = (optionId) => (
    optionId === UNKNOWN_CHOICE_ID ? 'unknown' : optionId === item.id ? 'correct' : 'wrong'
  )

  const choose = (optionId) => {
    if (optionId === selected || (answered && !reselectable)) return
    const answer = resultOf(optionId)
    if (answered) {
      // 前へ戻って選び直したときは、この問題の最初の答えを置き換える（正解数も記録も二重に数えない）。
      playResultSound(answer)
      receipts.set(index, reviseReview(receipts.get(index), answer))
      reviseQuizTally(results.current, item.id, resultOf(selected), answer, answerLogPositions.current[index])
      setSelected(optionId)
      return
    }
    setSelected(optionId)
    playResultSound(answer)
    receipts.set(index, review(item.id, answer, 'usage'))
    results.current[answer] += 1
    if (answer === 'correct') {
      autoAdvanceSequence.current += 1
      setAutoAdvanceSignal(autoAdvanceSequence.current)
    } else {
      results.current.wrongIds.push(item.id)
    }
    answerLogPositions.current[index] = results.current.answerLog.length
    results.current.answerLog.push(answer)
  }

  // 次へ。答える前はスキップ（記録しない）。答えていない問題が残っていなければ結果へ。
  const next = () => {
    if (forwardIndex === null) {
      if (answered) finish()
      return
    }
    setIndex(forwardIndex)
  }
  const previous = () => setIndex((current) => Math.max(0, current - 1))
  swipe.current = { next, previous }

  const feedback = isCorrectPick
    ? streakState.streak >= 5
      ? `連続${streakState.streak}正解！ 消えた言い回しが鮮明に戻った`
      : '正解。文脈のつながりを1つ復元した'
    : selected === UNKNOWN_CHOICE_ID
      ? '未解読として記録。意味と成り立ちを確かめよう'
      : '組み合わせが合わない。意味と成り立ちを見直そう'

  return (
    <div className={cx('flex h-full flex-col', isDragonVein && 'dragon-vein-quiz-screen')}>
      <QuestionSessionControls
        index={index}
        total={deck.length}
        onPrevious={previous}
        onNext={next}
        nextDisabled={!answered && forwardIndex === null}
        showAutoAdvance
        autoAdvanceSignal={isCorrectPick ? autoAdvanceSignal : null}
        progressColor={isDragonVein ? '#8b5cf6' : '#0ea5e9'}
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
                const next = restartSessionCount(deck, answeredIndexes, index, buildFor(size + deck.length), size)
                carried.carry(next.answeredItems)
                receipts.clear()
                answerLogPositions.current = {}
                setDeck(next.deck)
                clearSelections()
                setIndex(0)
              } else {
                setDeck((current) => growDeck(current, Math.max(index, answeredIndexes.at(-1) ?? 0) + 1, buildFor(size), size))
              }
            }}
          />
        )}
        trailingActions={(
          <WordBookToggle domain="phrases" itemId={item.id} itemLabel={item.phrase} />
        )}
      />

      <div ref={swipeRef} className="flex-1 overflow-y-auto px-3 pb-4" data-quiz-swipe data-quiz-item={item.id}>
        {isDragonVein && (
          <DragonVeinCipherStage
            source={source}
            studentId={selectedStudentId}
            answered={answered}
            lastAnswer={streakState.lastAnswer}
            streak={streakState.streak}
            wrongStreak={streakState.wrongStreak}
            current={index + 1}
            total={deck.length}
            className="mx-auto mt-2 w-full max-w-xl"
          />
        )}

        <div className={cx(
          'mx-auto mt-3 flex w-full max-w-xl flex-col items-center bg-white text-center shadow-card',
          isDragonVein ? 'rounded-2xl px-4 py-3' : 'rounded-[2rem] p-6',
        )}>
          <Chip color={itemKind(item).color} className="self-start">
            {itemKind(item).label}
          </Chip>
          <div className="mt-2 flex items-center justify-center gap-3">
            <h2 className={cx('font-display font-extrabold tracking-tight text-ink', isDragonVein ? 'text-2xl' : 'text-3xl')}>
              {item.phrase}
            </h2>
            <SpeakButton text={phraseSpeechText(item)} size="md" />
          </div>
          <p className="mt-3 text-sm font-extrabold text-ink/55">
            {isDragonVein ? 'この文脈暗号が指す意味は？' : 'この意味は？'}
          </p>
        </div>

        {reselectable && <ReselectNote className="mx-auto mt-3 max-w-xl" />}
        <div className={cx(
          'mx-auto w-full max-w-xl',
          isDragonVein ? 'mt-2 grid grid-cols-2 gap-2' : 'mt-4 space-y-2.5',
        )}>
          {options.map((option, optionIndex) => {
            const correct = option.id === item.id
            const chosen = selected === option.id
            let tone = 'idle'
            if (answered) tone = correct ? 'correct' : chosen ? 'wrong' : 'dim'
            return (
              <button
                key={option.id}
                disabled={answered && !reselectable}
                aria-pressed={answered ? chosen : undefined}
                onClick={() => choose(option.id)}
                className={cx(
                  'flex w-full items-center gap-3 border-2 text-left font-bold transition-all',
                  isDragonVein ? 'min-h-14 rounded-xl px-3 py-2.5 text-sm' : 'rounded-2xl px-4 py-3.5',
                  tone === 'idle' && 'border-brand-100 bg-white text-ink active:scale-[0.99] active:bg-brand-50',
                  tone === 'correct' && 'border-emerald-400 bg-correct-soft text-emerald-800',
                  tone === 'wrong' && 'animate-shake border-rose-400 bg-wrong-soft text-rose-800',
                  tone === 'dim' && 'border-transparent bg-paper text-ink/35',
                )}
              >
                {isDragonVein && <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-slate-900 text-xs font-black text-amber-100">{optionIndex + 1}</span>}
                <span className="flex-1">{quizMeaning(option)}</span>
                {tone === 'correct' && <Check size={20} className="text-emerald-600" />}
                {tone === 'wrong' && <Close size={18} className="text-rose-500" />}
              </button>
            )
          })}
          <UnknownChoiceButton
            selected={selected === UNKNOWN_CHOICE_ID}
            disabled={answered && !reselectable}
            onClick={() => choose(UNKNOWN_CHOICE_ID)}
            className={isDragonVein ? 'min-h-14 rounded-xl py-2.5' : ''}
          />
        </div>

        {answered && (
          <div className="mx-auto mt-4 w-full max-w-xl animate-slide-up rounded-2xl bg-white p-4 shadow-card">
            <p className={cx('font-display text-lg font-extrabold', isCorrectPick ? 'text-emerald-600' : 'text-rose-500')}>
              {isDragonVein ? feedback : isCorrectPick ? '正解！🎉' : selected === UNKNOWN_CHOICE_ID ? '答えはこちら' : 'ざんねん…'}
            </p>
            <p className="mt-1 font-bold text-ink"><span className={cx('font-display', sentenceSize(item.phrase))}>{item.phrase}</span> ＝ {item.meanings.join('・')}</p>
            {/* 答え合わせは、選択肢の中身と成り立ちだけを出す。例文は暗記カードと辞書で見る。 */}
            <ChoiceExplanations
              title="選択肢の表現と意味"
              name="phrases"
              className="mt-3"
              rows={options.map((option) => ({
                id: option.id,
                heading: option.phrase,
                speech: phraseChoiceSpeechText(option),
                body: option.meanings.join('・'),
                correct: option.id === item.id,
                chosen: selected === option.id,
              }))}
            />
            {/* 表現の種類だけを言う決まり文句の成り立ち・注意書きは出さず、この表現だけの説明を出す。 */}
            {(!isGenericPhraseOrigin(item.origin) || (item.note && !isGenericPhraseNote(item.note))) && (
              <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-left ring-1 ring-slate-200" data-phrase-origin>
                <p className="mb-1 text-sm font-extrabold text-brand-700">
                  {item.kind === 'syntax' ? 'この文のポイント' : '成り立ち'}
                </p>
                {!isGenericPhraseOrigin(item.origin) && (
                  <p className="text-sm font-bold leading-relaxed text-ink">{item.origin}</p>
                )}
                {item.note && !isGenericPhraseNote(item.note) && !item.origin?.includes(item.note) && (
                  <p className="mt-1 text-xs font-bold leading-relaxed text-ink/55">{item.note}</p>
                )}
              </div>
            )}
            <SyntaxFamilyGuide item={item} showExamples={false} className="mt-3 text-left" />
            <IdiomFormGuide item={item}
              familyId={params.idiomFormFamilyId}
              returnTo={params.returnTo}
              className="mt-3 text-left"
            />
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-brand-100 bg-white/90 p-3 pb-3 backdrop-blur">
        <Button
          full
          size="lg"
          variant={answered ? 'primary' : 'secondary'}
          disabled={!answered && forwardIndex === null}
          onClick={next}
          data-quiz-skip={answered ? undefined : true}
        >
          {!answered
            ? 'スキップ'
            : forwardIndex === null
              ? isDragonVein ? '修復結果を確認' : '結果を見る'
              : isDragonVein ? '次の断片へ' : '次の問題へ'} <ArrowRight size={18} />
        </Button>
      </div>
    </div>
  )
}
