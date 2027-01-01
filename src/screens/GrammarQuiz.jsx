import { useEffect, useMemo, useRef, useState, useLayoutEffect } from 'react'
import { getGrammar } from '../data/grammar.js'
import { useSessionItems, useSessionMemo, useSessionRef, useSessionState } from '../lib/useSessionResume.js'
import { useStore } from '../store/useStore.js'
import { WordBookToggle } from '../components/WordListSheet.jsx'
import { shuffle } from '../data/vocab.js'
import { samePatternExamplesFor } from '../data/grammar.js'
import {
  GRAMMAR_QUESTION_TYPE_META,
  grammarQuestionType,
} from '../data/grammar-format-expansion.js'
import { longSentenceTranslationFor } from '../data/long-sentence-translations.js'
import { buildGrammarDeck } from '../lib/grammarDeck.js'
import {
  answeredQuizIndexes,
  growDeck,
  restartSessionCount,
  reviseQuizTally,
} from '../lib/session.js'
import { todayIndex } from '../store/useStore.js'
import { SpeakButton } from '../components/SpeakButton.jsx'
import { LongSentenceTranslation } from '../components/LongSentenceTranslation.jsx'
import { UnknownChoiceButton } from '../components/UnknownChoiceButton.jsx'
import { grammarWhysForQuestion } from '../data/grammar-whys/index.js'
import { GrammarWhys } from '../components/GrammarWhys.jsx'
import { GrammarChoiceExplanations } from '../components/GrammarChoiceExplanations.jsx'
import { ExamReference } from '../components/ExamReference.jsx'
import { BlankText, CIRCLED, GrammarExamQuestion, isGrammarExamLayout } from '../components/GrammarExamQuestion.jsx'
import { GRAMMAR_EXAM_REFERENCES } from '../data/exam-references/english.js'
import { WordOrderExercise } from '../components/WordOrderExercise.jsx'
import { isAcceptedAnswer, wordOrderExerciseProps } from '../data/word-order-alternatives.js'
import { InflectionTableExercise, InflectionTableExplanations } from '../components/InflectionTableExercise.jsx'
import { Button, Chip, cx } from '../components/ui.jsx'
import { ArrowRight, Check, Close } from '../components/Icons.jsx'
import { grammarLengthBalance, limitQuizChoices, UNKNOWN_CHOICE_ID } from '../lib/quizChoices.js'
import {
  grammarQuestionNeedsMeaningCue,
  grammarRuleExplanationFor,
} from '../lib/grammarQuestionExplanations.js'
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
import { playResultSound, playSound } from '../lib/soundEffects.js'
import { grammarDiagnosticRunAfter } from '../lib/grammarDiagnostic.js'
import { DiagnosticStopButton } from '../components/DiagnosticStopButton.jsx'
import { scrollScreenToTop } from '../lib/screenScroll.js'

const EMPTY_ORDER_DRAFT = Object.freeze({ text: '', complete: false })

export function GrammarQuizScreen() {
  const params = useStore((s) => s.params)
  const navigate = useStore((s) => s.navigate)
  const back = useStore((s) => s.back)
  const returnTo = useStore((s) => s.returnTo)
  const review = useStore((s) => s.review)
  const reviseReview = useStore((s) => s.reviseReview)
  const recordDiagnosticAnswer = useStore((s) => s.recordGrammarDiagnosticAnswer)
  // 文法の実力診断（残りの全単元を通しで解く）。答え（選び直しを含む）を診断の記録にも残す。
  const diagnostic = params.source?.diagnostic === true
  const color = params.levelColor ?? '#6366f1'

  // size=0 は「絞り込みなし」。在庫数から、選べる問題数の上限を決める。
  const buildFor = (size) =>
    buildGrammarDeck(
      params.source ?? { type: 'grammar', level: '5' },
      { srs: useStore.getState().srs, day: todayIndex(), size, freshShare: currentStudyMixShare() },
    )
  const [poolSize] = useState(() => buildFor(0).length)
  useSessionItems(getGrammar)
  const sessionSize = useSessionSize(poolSize || Infinity)
  const [deck, setDeck] = useSessionState('deck', () => buildFor(params.size ?? sessionSize))
  const [i, setI] = useSessionState('i', 0)
  const {
    value: selected,
    setValue: setSelected,
    clear: clearSelections,
    values: selections,
  } = useIndexedSessionState(i)
  const autoAdvanceSequence = useRef(0)
  const [autoAdvanceSignal, setAutoAdvanceSignal] = useState(null)
  const {
    value: orderDraft,
    setValue: setOrderDraft,
    clear: clearOrderDrafts,
  } = useIndexedSessionState(i, EMPTY_ORDER_DRAFT, {}, 'orderDrafts')
  const [orderAttempt, setOrderAttempt] = useSessionState('orderAttempt', 0)
  const results = useSessionRef('results', { correct: 0, wrong: 0, unknown: 0, wrongIds: [] })
  // 1回の問題数を減らして数え直す前に答えた問題。結果の全問数に含める。
  const carried = useCarriedAnswers()
  // 答えた問題ごとの記録の控え。前へ戻って選び直したときに入れ替える。
  const receipts = useAnswerReceipts()
  // 答えたあと戻ってきた並べ替え問題で「並べ直す」を押した問題の番号と、並べ直している途中の答え。
  // 答え合わせまでは、前の答え（orderDraft）をそのまま残す。
  const [rearrangingIndex, setRearrangingIndex] = useSessionState('rearrangingIndex', null)
  const [rearrangeDraft, setRearrangeDraft] = useSessionState('rearrangeDraft', EMPTY_ORDER_DRAFT)

  // 途中でやめても、そこまでに答えた分をこの分野の学習記録へ残す。
  const handOffSession = useUnfinishedSessionRecord({
    skill: 'grammar',
    answered: results.current.correct + results.current.wrong + results.current.unknown,
    correct: results.current.correct,
  })

  // 画面下部の「出題」を動かしたら、表示中と答えた問題を残して、先の問題を新しい割合で組み直す。
  useStudyMixRebuild({
    index: i,
    answeredIndexes: answeredQuizIndexes(i, selections),
    fixedOrder: params.source?.preserveOrder === true,
    rebuild: (keepCount) => {
      const size = params.size ?? sessionSize
      setDeck((current) => growDeck(current, current.length ? keepCount : 0, buildFor(size), Math.max(size, keepCount)))
    },
  })
  const item = deck[i]
  // 教材は4択だが、出題は「3択＋わからない」にそろえる。
  const options = useSessionMemo('options', () => {
    if (!item) return []
    // 誤りを見つける問題は、4つの下線部を文に出てくる順に全部並べる。
    if (item.questionType === 'error') return item.choices
    return shuffle(limitQuizChoices(item.choices ?? [], item.answer, { seed: item.id, balanceLength: grammarLengthBalance(item.questionType) }))
  }, item?.id)
  const patternExamples = useMemo(
    () => samePatternExamplesFor(item),
    [item?.id], // eslint-disable-line react-hooks/exhaustive-deps
  )
  // 次の問題へ移ったら、問題文の頭から見せる（対話文・書き換え・下線の問題は問題文が長い）。
  // 画面を開いたとき・戻ったときの位置は AppShell が置くので、問題が変わったときだけ動かす。
  const shownIndex = useRef(i)
  useLayoutEffect(() => {
    if (shownIndex.current === i) return
    shownIndex.current = i
    scrollScreenToTop()
  }, [i])
  // 前に答えてから戻ってきた問題は、答えを選び直せる（並べ替え問題は並べ直せる）。
  const reselectable = useRevisitedAnswer(i, selected !== null)
  // 並べ直しの途中で別の問題へ移ったら、並べ直しはやめて前の答えのまま残す。
  useEffect(() => setRearrangingIndex(null), [i])
  if (!deck.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="text-5xl">📝</div>
        <p className="font-display text-lg font-extrabold text-ink">出題できる問題がありません</p>
        <StudyMixEmptyNotice />
        <Button onClick={back}>戻る</Button>
      </div>
    )
  }

  const answered = selected !== null
  const answeredIndexes = answeredQuizIndexes(i, selections)
  const questionType = grammarQuestionType(item)
  const questionTypeMeta = GRAMMAR_QUESTION_TYPE_META[questionType]
  const orderQuestion = questionType === 'word-order'
  // 語形変化の表の問題：空所を埋めてから「答え合わせ」で答える（並べ替えと同じ流れ）。
  const tableQuestion = Boolean(item.table)
  const draftQuestion = orderQuestion || tableQuestion
  const rearranging = orderQuestion && rearrangingIndex === i && answered
  const isCorrectPick = answered && isAcceptedAnswer(item.id, item.answer, selected)
  const longSentenceTranslation = longSentenceTranslationFor(item)
  const needsMeaningCue = orderQuestion
    || questionType === 'usage'
    || grammarQuestionNeedsMeaningCue(item)

  // 診断は、中断しても最後まで解いても、診断の結果（弱点）の画面へ移る。答えた分の学習記録は画面が変わるときに残る。
  const leaveDiagnostic = () => returnTo(params.returnTo?.screen ?? 'grammarDiagnostic', params.returnTo?.params ?? {})
  const recordDiagnostic = (answer) => {
    recordDiagnosticAnswer(item.id, answer === 'correct')
    const state = useStore.getState()
    const ids = deck.map((question) => question.id)
    const next = grammarDiagnosticRunAfter(state.grammarDiagnostic, ids, item.id, Math.max(i, answeredIndexes.at(-1) ?? 0), { srs: state.srs })
    if (next !== ids) setDeck(next.map((id) => deck.find((question) => question.id === id) ?? getGrammar(id)))
  }

  const finish = () => {
    handOffSession()
    navigate('sessionResult', {
      title: params.title ?? '文法',
      mode: 'quiz',
      engine: 'grammar',
      replayScreen: 'grammarQuiz',
      total: carried.count + deck.length,
      correct: results.current.correct,
      wrong: results.current.wrong + results.current.unknown,
      reviewIds: results.current.wrongIds,
      source: params.source,
      continueTo: params.continueTo,
      returnTo: params.returnTo,
    })
  }

  const resultOf = (opt) => (
    opt === UNKNOWN_CHOICE_ID ? 'unknown' : isAcceptedAnswer(item.id, item.answer, opt) ? 'correct' : 'wrong'
  )

  const choose = (opt) => {
    if (answered && !reselectable) return
    const answer = resultOf(opt)
    if (answered) {
      if (rearranging) {
        setOrderDraft(rearrangeDraft)
        setRearrangingIndex(null)
      }
      if (opt === selected) return
      // 前へ戻って選び直したときは、この問題の最初の答えを置き換える（正解数も記録も二重に数えない）。
      playResultSound(answer)
      receipts.set(i, reviseReview(receipts.get(i), answer))
      reviseQuizTally(results.current, item.id, resultOf(selected), answer)
      if (diagnostic) recordDiagnostic(answer)
      setSelected(opt)
      return
    }
    setSelected(opt)
    playResultSound(answer)
    receipts.set(i, review(item.id, answer, 'grammar'))
    if (diagnostic) recordDiagnostic(answer)
    results.current[answer]++
    if (answer === 'correct') {
      autoAdvanceSequence.current += 1
      setAutoAdvanceSignal(autoAdvanceSequence.current)
    } else {
      results.current.wrongIds.push(item.id)
    }
  }

  // 並べ替え問題を並べ直す。答え合わせを押すと、選び直しと同じく最初の答えを置き換える。
  const rearrange = () => {
    setRearrangeDraft(EMPTY_ORDER_DRAFT)
    setOrderAttempt((value) => value + 1)
    setRearrangingIndex(i)
  }
  const activeOrderDraft = rearranging ? rearrangeDraft : orderDraft

  const next = () => {
    if (i + 1 < deck.length) setI(i + 1)
    else if (diagnostic) {
      playSound('complete')
      leaveDiagnostic()
    } else finish()
  }

  return (
    <div className="flex h-full flex-col">
      <QuestionSessionControls
        index={i}
        total={deck.length}
        onPrevious={() => setI((current) => Math.max(0, current - 1))}
        onNext={next}
        nextDisabled={!answered}
        showAutoAdvance
        autoAdvanceSignal={isCorrectPick ? autoAdvanceSignal : null}
        progressColor={color}
        progressControl={(
          <SessionCounter
            fixed={diagnostic}
            index={i}
            total={deck.length}
            max={poolSize}
            className="h-11"
            reached={Math.max(i, answeredIndexes.at(-1) ?? 0)}
            onResize={(size, { restart }) => {
              if (restart) {
                // 答えた問題の記録と結果は残したまま、まだ答えていない問題を1問目として数え直す。
                const next = restartSessionCount(deck, answeredIndexes, i, buildFor(size + deck.length), size)
                carried.carry(next.answeredItems)
                receipts.clear()
                setRearrangingIndex(null)
                setDeck(next.deck)
                clearSelections()
                clearOrderDrafts()
                setOrderAttempt((value) => value + 1)
                setI(0)
              } else {
                setDeck((current) => growDeck(current, Math.max(i, answeredIndexes.at(-1) ?? 0) + 1, buildFor(size), size))
              }
            }}
          />
        )}
        trailingActions={(
          <WordBookToggle domain="grammar" itemId={item.id} itemLabel={`${item.topic}の問題`} />
        )}
      />
      {diagnostic && <DiagnosticStopButton onStop={leaveDiagnostic} />}

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {/* 大きくするのは問題の中身（英文・並び替えの和文）だけ。指示は小さく添える。どの形も同じ大きさ・左寄せ。 */}
        <div className="mt-2 rounded-[2rem] bg-white p-5 text-left shadow-card">
          <Chip color={color} className="self-start">{item.topic}・{questionTypeMeta.short}</Chip>
          {orderQuestion ? (
            <>
              <p className="mt-3 text-sm font-bold leading-relaxed text-ink/60" data-grammar-instruction>
                {item.q.match(/[^。]+。?/g).map((sentence) => <span key={sentence} className="block">{sentence}</span>)}
              </p>
              <h2
                className="mt-2 rounded-xl bg-brand-50 px-3 py-2.5 font-display text-[17px] font-extrabold leading-relaxed text-ink"
                data-grammar-question-body
                data-grammar-target-meaning
                data-grammar-meaning-required="true"
              >
                {item.sentence.ja}
              </h2>
            </>
          ) : isGrammarExamLayout(item) ? <GrammarExamQuestion item={item} className="mt-3" /> : (
            <h2 className="mt-3 font-display text-xl font-extrabold leading-relaxed text-ink" data-grammar-question-body>
              <BlankText text={item.q} />
            </h2>
          )}
          {needsMeaningCue && !orderQuestion && (
            <div
              className="mt-3 rounded-xl bg-brand-50 px-3 py-2.5"
              data-grammar-target-meaning
              data-grammar-meaning-required="true"
            >
              <p className="text-[10px] font-extrabold tracking-wide text-brand-500">判断に必要な意味</p>
              <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink/70">
                {item.sentence.ja}
              </p>
            </div>
          )}
          {!orderQuestion && (
            <p className="mt-3 text-sm font-extrabold text-ink/55" data-grammar-instruction>
              {item.prompt ?? (questionType === 'usage'
                ? '意味と語の組み合わせの両方に合うのは？'
                : needsMeaningCue
                  ? '英文と意味の両方に合うのは？'
                  : '空所に入る正しい形は？')}
            </p>
          )}
          <ExamReference name={GRAMMAR_EXAM_REFERENCES[item.examRef]} />
        </div>

        {reselectable && !rearranging && !tableQuestion && <ReselectNote className="mt-3" />}
        <div className="mt-4 space-y-2.5">
          {tableQuestion ? (
            <InflectionTableExercise
              key={`${item.id}:${orderAttempt}`}
              item={item}
              value={answered ? (selected === UNKNOWN_CHOICE_ID ? '' : selected) : orderDraft.text}
              checked={answered}
              onChange={(text, status) => setOrderDraft({ text, complete: status.complete })}
            />
          ) : orderQuestion ? (
            <>
              <WordOrderExercise
                key={`${item.id}:${orderAttempt}`}
                {...wordOrderExerciseProps(item.id, item.answer)}
                extraWords={item.extraWords}
                seed={`${item.id}:${orderAttempt}`}
                initialText={rearranging ? '' : orderDraft.text}
                checked={answered && !rearranging}
                onChange={(text, status) => (rearranging
                  ? setRearrangeDraft({ text, complete: status.filled })
                  : setOrderDraft({ text, complete: status.filled }))}
              />
              {reselectable && !rearranging && (
                <Button full size="sm" variant="secondary" onClick={rearrange} data-word-order-rearrange>
                  並べ直す
                </Button>
              )}
            </>
          ) : options.map((o) => {
            const correct = o === item.answer
            const chosen = selected === o
            let tone = 'idle'
            if (answered) tone = correct ? 'correct' : chosen ? 'wrong' : 'dim'
            return (
              <button
                key={o}
                disabled={answered && !reselectable}
                aria-pressed={answered ? chosen : undefined}
                onClick={() => choose(o)}
                className={cx(
                  'flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left font-bold transition-all',
                  tone === 'idle' && 'border-brand-100 bg-white text-ink active:bg-brand-50 active:scale-[0.99]',
                  tone === 'correct' && 'border-emerald-400 bg-correct-soft text-emerald-800',
                  tone === 'wrong' && 'animate-shake border-rose-400 bg-wrong-soft text-rose-800',
                  tone === 'dim' && 'border-transparent bg-paper text-ink/35',
                )}
              >
                {questionType === 'error' && <span className="text-brand-500">{CIRCLED[item.choices.indexOf(o)]}</span>}
                <span className="flex-1 text-english">{o}</span>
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

        {answered && !rearranging && (
          <div className="mt-4 animate-slide-up rounded-2xl bg-white p-4 shadow-card">
            <p className={cx('font-display text-lg font-extrabold', isCorrectPick ? 'text-emerald-600' : 'text-rose-500')}>
              {isCorrectPick ? '正解！🎉' : selected === UNKNOWN_CHOICE_ID ? '答えはこちら' : 'ざんねん…'}
            </p>
            {questionType === 'error' && (
              <p className="mt-1 text-sm font-bold text-ink/70" data-grammar-correction>
                {`${CIRCLED[item.choices.indexOf(item.answer)]} `}
                <span className="text-english line-through decoration-rose-400">{item.answer}</span>
                {' → '}
                <span className="text-english font-extrabold text-emerald-700">{item.correction}</span>
              </p>
            )}
            {item.sentence && (
              <div className="mt-2 flex items-start gap-2">
                {item.speech !== false && <SpeakButton text={item.sentence.en} size="sm" />}
                <div>
                  <p className="text-english font-bold text-ink">{item.sentence.en}</p>
                  <p className="mt-0.5 text-sm font-bold text-ink/55">
                    {longSentenceTranslation && <span className="mr-1 text-[11px] text-ink/35">自然な和訳</span>}
                    {item.sentence.ja}
                  </p>
                </div>
              </div>
            )}
            <LongSentenceTranslation guide={longSentenceTranslation} className="mt-3" />
            {/* 形がどう決まるかを規則ごとに書いた解説（決まり文句の4段解説は置かない）。 */}
            {/* 語形変化の表は、空所ごとの解説（下）に作り方を書くので、まとめの解説は置かない。 */}
            {!tableQuestion && (
              <div className="mt-3 rounded-xl bg-brand-50/60 px-3 py-2.5 ring-1 ring-brand-100" data-grammar-explanation>
                <p className="text-[10px] font-extrabold text-brand-600">解説</p>
                <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink/75">{grammarRuleExplanationFor(item)}</p>
              </div>
            )}
            {tableQuestion && <InflectionTableExplanations item={item} value={selected === UNKNOWN_CHOICE_ID ? '' : selected} className="mt-3" />}
            <GrammarWhys whys={grammarWhysForQuestion(item)} className="mt-3" />
            {!orderQuestion && !tableQuestion && (
              <GrammarChoiceExplanations
                item={item}
                choices={options}
                selected={selected}
                className="mt-3"
              />
            )}
            {patternExamples.length > 0 && <div className="mt-3 border-t border-brand-100 pt-3">
              <p className="font-display text-sm font-extrabold text-ink/70">同じ形の例</p>
              <div className="mt-2 space-y-2">
                {patternExamples.map((example, index) => (
                  <div key={example.id} className="flex items-start gap-2 rounded-xl bg-brand-50/70 p-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[11px] font-extrabold text-brand-600">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-english font-bold leading-relaxed text-ink">{example.en}</p>
                      <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/50">{example.ja}</p>
                    </div>
                    {example.speech !== false && <SpeakButton text={example.en} size="sm" />}
                  </div>
                ))}
              </div>
            </div>}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-brand-100 bg-white/90 p-4 pb-4 backdrop-blur">
        <Button
          full
          size="lg"
          disabled={draftQuestion ? (!answered || rearranging) && !activeOrderDraft.complete : !answered}
          onClick={draftQuestion && (!answered || rearranging) ? () => choose(activeOrderDraft.text) : next}
        >
          {draftQuestion && (!answered || rearranging)
            ? '答え合わせ'
            : i + 1 >= deck.length
              ? '結果を見る'
              : '次へ'} <ArrowRight size={18} />
        </Button>
      </div>
    </div>
  )
}
