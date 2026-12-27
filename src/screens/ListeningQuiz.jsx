import { useEffect, useMemo, useRef, useState } from 'react'
import { getListeningItem } from '../data/listening.js'
import { useSessionItems, useSessionMemo, useSessionRef, useSessionState } from '../lib/useSessionResume.js'
import { useStore, useContentSettings } from '../store/useStore.js'
import { WordBookToggle } from '../components/WordListSheet.jsx'
import {
  buildListeningDeck,
  LISTENING_PROFILES,
  LISTENING_TYPE_META,
  listeningSpokenSegments,
  shuffledListeningChoices,
} from '../data/listening.js'
import { isTTSSupported } from '../lib/tts.js'
import { listeningSpeakerLabel, playListeningItem, stopListeningAudio } from '../lib/listening.js'
import { UNKNOWN_CHOICE_ID } from '../lib/quizChoices.js'
import { UnknownChoiceButton } from '../components/UnknownChoiceButton.jsx'
import { ChoiceExplanations } from '../components/ChoiceExplanations.jsx'
import { Button, Chip, cx } from '../components/ui.jsx'
import {
  answeredQuizIndexes,
  growDeck,
  restartSessionCount,
  reviseQuizTally,
} from '../lib/session.js'
import {
  ArrowRight,
  Check,
  Close,
  Eye,
  EyeOff,
  SpeakerWave,
} from '../components/Icons.jsx'
import { listeningChoiceNoteFor } from '../data/listening-choice-notes.js'
import { ExamReference } from '../components/ExamReference.jsx'
import { COMPREHENSION_REFERENCE_RANGES } from '../data/exam-references/comprehension.js'
import { expandReferenceRanges } from '../lib/examReferences.js'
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

// 問題の ID → 参考にした入試の名前
const REFERENCES = expandReferenceRanges(COMPREHENSION_REFERENCE_RANGES, '_')

const PROMPTS = Object.freeze({
  response: '最後の発話に対する、最も自然な応答を選んでください。',
  picture: 'イラストの内容に合う英文を選んでください。',
  conversation: '会話と最後の質問を聞き、最も適切な答えを選んでください。',
  passage: '説明と最後の質問を聞き、最も適切な答えを選んでください。',
  realLife: '実生活の案内を聞き、最も適切な答えを選んでください。',
  interview: 'インタビューを聞き、要点や話者の意図に合う答えを選んでください。',
})

const SPEAKER_LABELS = Object.freeze({
  A: '話者A',
  B: '話者B',
  N: 'ナレーター',
  Q: '質問',
})

const clampRate = (rate) => Math.max(0.55, Math.min(1.25, rate))

export function ListeningQuizScreen() {
  const params = useStore((s) => s.params)
  const navigate = useStore((s) => s.navigate)
  const returnTo = useStore((s) => s.returnTo)
  const review = useStore((s) => s.review)
  const reviseReview = useStore((s) => s.reviseReview)
  const settings = useContentSettings()

  const source = params.source ?? { type: 'level', levelId: '5' }
  // size=0 は「絞り込みなし」。登録リストは全問、それ以外は設定した問題数で出す。
  // 出題順は、いまの記録から全教材共通の決まりで並べる（lib/studyOrder.js）。
  const buildFor = (size) => buildListeningDeck(source, { size, srs: useStore.getState().srs, freshShare: currentStudyMixShare() })
  const [poolSize] = useState(() => buildFor(0).length)
  useSessionItems(getListeningItem)
  const sessionSize = useSessionSize(poolSize || Infinity)
  const [deck, setDeck] = useSessionState('deck', () => (
    source.type === 'listeningList' ? buildFor(0) : buildFor(params.size ?? sessionSize)
  ))
  const [i, setI] = useSessionState('i', 0)
  const {
    value: selected,
    setValue: setSelected,
    clear: clearSelections,
    values: selections,
  } = useIndexedSessionState(i)
  const autoAdvanceSequence = useRef(0)
  const [autoAdvanceSignal, setAutoAdvanceSignal] = useState(null)
  const [playsUsed, setPlaysUsed] = useState(0)
  const [practicePlays, setPracticePlays] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [activeSegment, setActiveSegment] = useState(null)
  const [showTranscript, setShowTranscript] = useState(false)
  const results = useSessionRef('results', { correct: 0, wrong: 0, unknown: 0, wrongIds: [] })
  // 1回の問題数を減らして数え直す前に答えた問題。結果の全問数に含める。
  const carried = useCarriedAnswers()
  // 答えた問題ごとの記録の控え。前へ戻って選び直したときに入れ替える。
  const receipts = useAnswerReceipts()

  // 途中でやめても、そこまでに答えた分をこの分野の学習記録へ残す。
  const handOffSession = useUnfinishedSessionRecord({
    skill: 'listening',
    answered: results.current.correct + results.current.wrong + results.current.unknown,
    correct: results.current.correct,
  })

  const item = deck[i]
  const profile =
    LISTENING_PROFILES[item?.level ?? source.levelId] ?? LISTENING_PROFILES['5']
  const typeMeta = LISTENING_TYPE_META[item?.type]
  // 選択肢の並びは設問ごとに一度だけ決める。
  const options = useSessionMemo('options', () => shuffledListeningChoices(item), item?.id)
  const spokenSegments = useMemo(
    () => listeningSpokenSegments(item),
    [item],
  )
  const answered = selected !== null
  // 前に答えてから戻ってきた問題は、答えを選び直せる。
  const reselectable = useRevisitedAnswer(i, answered)
  const answeredIndexes = answeredQuizIndexes(i, selections)
  // 画面下部の「出題」を動かしたら、表示中と答えた問題を残して、先の問題を新しい割合で組み直す。
  useStudyMixRebuild({
    index: i,
    answeredIndexes,
    fixedOrder: source.preserveOrder === true,
    rebuild: (keepCount) => {
      const size = source.type === 'listeningList' ? 0 : params.size ?? sessionSize
      setDeck((current) => growDeck(current, current.length ? keepCount : 0, buildFor(size), size ? Math.max(size, keepCount) : undefined))
    },
  })
  const isCorrectPick = answered && selected === item?.answer
  const correctChoice = item?.choices.find((choice) => choice.id === item.answer)
  const userRateScale = (settings.ttsRate ?? 0.9) / 0.9
  const normalRate = clampRate(profile.rate * userRateScale)
  const slowRate = clampRate(profile.slowRate * userRateScale)
  const remainingPlays = Math.max(0, (item?.plays ?? 0) - playsUsed)

  const play = ({ slow = false, practice = false } = {}) => {
    if (!item || playing) return
    const isPractice = practice || answered
    if (!isPractice && remainingPlays <= 0) return

    setPlaying(true)
    setActiveSegment(null)
    const effectiveRate = slow ? slowRate : normalRate
    const started = playListeningItem(item, {
      rate: settings.ttsRate,
      rateFactor: effectiveRate / settings.ttsRate,
      voiceURI: settings.ttsVoiceURI,
      japaneseVoiceURI: settings.ttsJapaneseVoiceURI,
      navigationLocked: !answered,
      onSegment: (_segment, index) => setActiveSegment(index),
      onStatusChange: (status) => {
        const active = status === 'playing' || status === 'paused'
        setPlaying(active)
        if (!active) setActiveSegment(null)
      },
      onEnd: () => {
        setPlaying(false)
        setActiveSegment(null)
      },
    })
    if (!started) {
      setPlaying(false)
      return
    }
    if (isPractice) setPracticePlays((count) => count + 1)
    else setPlaysUsed((count) => count + 1)
  }

  useEffect(() => {
    setPlaysUsed(0)
    setPracticePlays(0)
    setPlaying(false)
    setActiveSegment(null)
    setShowTranscript(selected !== null)
    return stopListeningAudio
    // リスニングは準備前に始まらないよう、自動再生せず明示的な操作を待つ。
  }, [i, item?.id])

  // コンテンツ画面の「戻る」は履歴でなく、リスニングの内容選択画面へ。
  const backToListening = () => params.returnTo?.screen
    ? returnTo(params.returnTo.screen, params.returnTo.params ?? {})
    : returnTo('listening')

  if (!deck.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="text-5xl">🎧</div>
        <p className="font-display text-lg font-extrabold text-ink">出題できる問題がありません</p>
        <StudyMixEmptyNotice />
        <Button onClick={backToListening}>戻る</Button>
      </div>
    )
  }

  const finish = () => {
    handOffSession()
    stopListeningAudio()
    navigate('sessionResult', {
      title: params.title ?? `英検${profile.label}`,
      mode: 'quiz',
      engine: 'listening',
      replayScreen: 'listeningQuiz',
      total: carried.count + deck.length,
      correct: results.current.correct,
      wrong: results.current.wrong + results.current.unknown,
      reviewIds: results.current.wrongIds,
      source,
      continueTo: params.continueTo,
      returnTo: params.returnTo,
    })
  }

  const resultOf = (choiceId) => (
    choiceId === UNKNOWN_CHOICE_ID ? 'unknown' : choiceId === item.answer ? 'correct' : 'wrong'
  )

  const choose = (choiceId) => {
    if (choiceId === selected || (answered && !reselectable)) return
    const answer = resultOf(choiceId)
    if (answered) {
      // 前へ戻って選び直したときは、この問題の最初の答えを置き換える（正解数も記録も二重に数えない）。
      playResultSound(answer)
      receipts.set(i, reviseReview(receipts.get(i), answer))
      reviseQuizTally(results.current, item.id, resultOf(selected), answer)
      setSelected(choiceId)
      return
    }
    setSelected(choiceId)
    setShowTranscript(true)
    playResultSound(answer)
    receipts.set(i, review(item.id, answer, 'listening'))
    results.current[answer] += 1
    if (answer === 'correct') {
      autoAdvanceSequence.current += 1
      setAutoAdvanceSignal(autoAdvanceSequence.current)
    } else {
      results.current.wrongIds.push(item.id)
    }
  }

  const next = () => {
    stopListeningAudio()
    if (i + 1 >= deck.length) {
      finish()
      return
    }
    setI((current) => current + 1)
    setPlaysUsed(0)
    setPracticePlays(0)
    setPlaying(false)
    setActiveSegment(null)
    setShowTranscript(false)
  }

  return (
    <div className="flex h-full flex-col">
      <QuestionSessionControls
        index={i}
        total={deck.length}
        onPrevious={() => {
          stopListeningAudio()
          setI((current) => Math.max(0, current - 1))
        }}
        onNext={next}
        nextDisabled={!answered}
        showAutoAdvance
        autoAdvanceSignal={isCorrectPick ? autoAdvanceSignal : null}
        progressColor="#0ea5e9"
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
                const next = restartSessionCount(deck, answeredIndexes, i, buildFor(size + deck.length), size)
                carried.carry(next.answeredItems)
                receipts.clear()
                setDeck(next.deck)
                clearSelections()
                setPlaysUsed(0)
                setPracticePlays(0)
                setShowTranscript(false)
                setI(0)
              } else {
                setDeck((current) => growDeck(current, Math.max(i, answeredIndexes.at(-1) ?? 0) + 1, buildFor(size), size))
              }
            }}
          />
        )}
        trailingActions={(
          <WordBookToggle domain="listening" itemId={item?.id} itemLabel={item?.topic ?? 'この問題'} />
        )}
      />

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Chip color="#0ea5e9">{profile.label}</Chip>
          <Chip color="#64748b">{typeMeta?.icon} {typeMeta?.label}</Chip>
          <span className="text-xs font-extrabold text-ink/45">
            {profile.benchmark}
          </span>
        </div>

        <div className="rounded-[2rem] bg-gradient-to-br from-sky-400 to-sky-600 p-5 text-white shadow-card">
          {!isTTSSupported() && (
            <p className="mb-3 rounded-xl bg-white/15 px-3 py-2 text-sm font-bold">
              この端末では音声を再生できません。下の「放送文を表示」から本文をご確認ください。
            </p>
          )}
          <div className="flex items-center gap-4">
            <button
              onClick={() => play()}
              disabled={!isTTSSupported() || playing || (!answered && remainingPlays <= 0)}
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white/20 transition-transform active:scale-90 disabled:opacity-45 disabled:active:scale-100"
              aria-label={answered ? '復習でもう一度聞く' : '音声を再生'}
            >
              <SpeakerWave size={40} />
            </button>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-extrabold">
                {playing
                  ? '音声を再生しています…'
                  : answered
                    ? '音声を聞き直す'
                    : playsUsed === 0
                      ? '問題を再生する'
                      : remainingPlays > 0
                        ? 'もう一度聞く'
                        : '本番形式での再生は終了'}
              </p>
              <p className="mt-1 text-xs font-bold text-white/80">
                本番形式での放送回数：{item.plays}回
              </p>
              <p className="mt-2 text-xs font-extrabold">
                解答前 {playsUsed}/{item.plays}回
                {practicePlays > 0 && (
                  <span className="ml-2 text-white/75">・復習 {practicePlays}回</span>
                )}
              </p>
              {playing && activeSegment !== null && (
                <p className="mt-1 text-[11px] font-bold text-white/70">
                  発話 {activeSegment + 1} を再生中
                </p>
              )}
            </div>
          </div>
          {!answered && playsUsed > 0 && remainingPlays > 0 && (
            <p className="mt-3 rounded-xl bg-white/10 px-3 py-2 text-center text-xs font-bold leading-relaxed">
              あと{remainingPlays}回、本番と同じ条件で聞き直せます。
            </p>
          )}
          {!answered && remainingPlays <= 0 && (
            <p
              aria-live="polite"
              className="mt-3 rounded-xl bg-slate-900/15 px-3 py-2 text-xs font-bold leading-relaxed"
            >
              {playing
                ? 'これが解答前の最後の再生です。'
                : '解答前の再生回数を使い切りました。'}
              聞き取れた内容で答えましょう。解答後は何度でも聞き直せます。
            </p>
          )}
          {answered && (
            <p className="mt-3 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold leading-relaxed">
              解答後は、通常速度・ゆっくり速度のどちらでも何度でも復習できます。
            </p>
          )}
        </div>

        {item.visual && (
          <div
            className="mt-4 rounded-3xl border-2 border-sky-100 bg-white p-5 text-center shadow-card"
            aria-label={`イラスト問題：${item.topic}`}
          >
            <div className="text-5xl leading-relaxed" aria-hidden="true">{item.visual}</div>
            <p className="mt-1 text-xs font-extrabold text-ink/40">
              イラストを見ながら音声をお聞きください。
            </p>
          </div>
        )}

        <p className="mt-4 text-center text-sm font-extrabold text-ink/55">
          {PROMPTS[item.type]}
        </p>

        <div className="mt-3 overflow-hidden rounded-2xl border-2 border-sky-100 bg-white shadow-card">
          <button
            type="button"
            onClick={() => setShowTranscript((visible) => !visible)}
            aria-expanded={showTranscript}
            aria-controls={`listening-transcript-${item.id}`}
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sky-800 active:bg-sky-50"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100">
              {showTranscript ? <EyeOff size={19} /> : <Eye size={19} />}
            </span>
            <span className="flex-1">
              <span className="block text-sm font-extrabold">
                {showTranscript ? '放送文を隠す' : '放送文を表示'}
              </span>
              <span className="mt-0.5 block text-[11px] font-bold leading-relaxed text-sky-700/65">
                英語の本文・質問・音声で読む選択肢を確認できます。
              </span>
            </span>
          </button>

          {showTranscript && (
            <div
              id={`listening-transcript-${item.id}`}
              className="border-t border-sky-100 bg-sky-50/60 px-4 py-3"
            >
              {!answered && (
                <p className="mb-3 rounded-xl bg-white px-3 py-2 text-[11px] font-bold leading-relaxed text-ink/50">
                  本文の表示は学習用のヒントです。本番形式で挑戦する場合は、解答後にご確認ください。
                </p>
              )}
              <div className="space-y-2">
                {spokenSegments.map((segment, index) => (
                  <div key={`${segment.speaker}-${index}`} className="flex items-start gap-2">
                    <span className="mt-0.5 min-w-[6.5rem] shrink-0 rounded-lg bg-white px-2 py-1 text-center text-[10px] font-extrabold text-slate-600">
                      {listeningSpeakerLabel(item, segment.speaker, SPEAKER_LABELS)}
                    </span>
                    <p className="text-english font-bold leading-relaxed text-ink/75">
                      {segment.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {reselectable && <ReselectNote className="mt-3" />}
        <div className="mt-3 space-y-2.5">
          {options.map((choice, displayIndex) => {
            const correct = choice.id === item.answer
            const chosen = selected === choice.id
            let tone = 'idle'
            if (answered) tone = correct ? 'correct' : chosen ? 'wrong' : 'dim'
            const hideText = typeMeta?.spokenChoices && !answered
            return (
              <button
                key={choice.id}
                disabled={answered && !reselectable}
                aria-pressed={answered ? chosen : undefined}
                onClick={() => choose(choice.id)}
                aria-label={hideText ? `第${displayIndex + 1}番を選ぶ` : choice.text}
                className={cx(
                  'flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left font-bold transition-all',
                  tone === 'idle' && 'border-brand-100 bg-white text-ink active:bg-brand-50 active:scale-[0.99]',
                  tone === 'correct' && 'border-emerald-400 bg-correct-soft text-emerald-800',
                  tone === 'wrong' && 'animate-shake border-rose-400 bg-wrong-soft text-rose-800',
                  tone === 'dim' && 'border-transparent bg-paper text-ink/35',
                )}
              >
                {hideText ? (
                  <span className="flex-1 py-0.5 text-center text-lg leading-relaxed">
                    第{displayIndex + 1}番を選ぶ
                  </span>
                ) : (
                  <>
                    <span
                      className={cx(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold',
                        tone === 'idle' && 'bg-sky-100 text-sky-700',
                        tone === 'correct' && 'bg-emerald-200 text-emerald-800',
                        tone === 'wrong' && 'bg-rose-200 text-rose-800',
                        tone === 'dim' && 'bg-ink/5 text-ink/35',
                      )}
                    >
                      {displayIndex + 1}
                    </span>
                    <span className="flex-1 text-english leading-relaxed">{choice.text}</span>
                  </>
                )}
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

        {answered && (
          <div className="mt-4 animate-slide-up rounded-2xl bg-white p-4 shadow-card">
            <p
              className={cx(
                'font-display text-lg font-extrabold',
                isCorrectPick ? 'text-emerald-600' : 'text-rose-500',
              )}
            >
              {isCorrectPick ? '正解！🎉' : selected === UNKNOWN_CHOICE_ID ? '答えはこちら' : 'ざんねん…'}
            </p>
            <p className="mt-1 font-bold leading-relaxed text-ink">
              正解：<span className="text-english">{correctChoice?.text}</span>
            </p>

            <div className="mt-3 rounded-2xl bg-sky-50 p-3">
              <p className="text-english font-extrabold leading-relaxed text-sky-900">
                {item.question}
              </p>
              <p className="mt-1 text-xs font-bold leading-relaxed text-sky-800/70">
                {item.questionJa}
              </p>
            </div>

            {/* この問題固有の説明と、出題した選択肢1件ずつの説明だけを出す（決まり文句の4段解説は置かない）。 */}
            <div className="mt-3 rounded-xl bg-white px-3 py-2.5 ring-1 ring-sky-100" data-listening-explanation>
              <p className="text-[10px] font-extrabold text-sky-700">解説</p>
              <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink/75">{item.explain}</p>
              <ExamReference name={REFERENCES.get(item.id)} className="mt-1" />
            </div>
            <ChoiceExplanations
              title="選択肢解説（3択すべて）"
              name="listening"
              className="mt-3"
              rows={options.map((choice) => ({
                id: choice.id,
                heading: choice.text,
                body: listeningChoiceNoteFor(item, choice.id),
                correct: choice.id === item.answer,
                chosen: selected === choice.id,
              }))}
            />

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => play({ practice: true })}
                disabled={playing}
                className="rounded-xl bg-sky-100 px-3 py-2 text-xs font-extrabold text-sky-700 disabled:opacity-40"
              >
                🔊 通常速度で復習
              </button>
              <button
                onClick={() => play({ slow: true, practice: true })}
                disabled={playing}
                className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-extrabold text-slate-700 disabled:opacity-40"
              >
                🐢 ゆっくり復習
              </button>
              <Chip color="#64748b">{item.topic}</Chip>
            </div>
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-brand-100 bg-white/90 p-4 pb-4 backdrop-blur">
        <Button full size="lg" disabled={!answered} onClick={next}>
          {i + 1 >= deck.length ? '結果を見る' : '次へ'} <ArrowRight size={18} />
        </Button>
      </div>
    </div>
  )
}
