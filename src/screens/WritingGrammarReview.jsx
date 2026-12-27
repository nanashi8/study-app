import { useMemo, useState } from 'react'
import { useSessionItems, useSessionState } from '../lib/useSessionResume.js'
import { useStore, isDue } from '../store/useStore.js'
import { getLevel } from '../data/levels.js'
import { getWritingGrammar } from '../data/writing.js'
import { grammarWhysForWriting } from '../data/grammar-whys/index.js'
import { GrammarWhys } from '../components/GrammarWhys.jsx'
import { SpeakButton } from '../components/SpeakButton.jsx'
import { SpeechSettingsButton } from '../components/SpeechSettingsButton.jsx'
import { Button, Chip } from '../components/ui.jsx'
import { StudyAnswerReselect } from '../components/CardStudyControls.jsx'
import { SessionCounter, useSessionSize } from '../components/SessionSize.jsx'
import { StudyMixEmptyNotice, currentStudyMixShare, useStudyMixRebuild } from '../components/StudyMix.jsx'
import { answeredSessionIndexes, growDeck, restartSessionCount } from '../lib/session.js'
import { orderForStudy } from '../lib/studyOrder.js'
import { mixItemsForStudy } from '../lib/studyMix.js'
import {
  nextUnansweredSessionIndex,
  QuestionSessionControls,
  useAnswerReceipts,
  useIndexedSessionState,
  useRevisitedAnswer,
} from '../components/QuestionSessionControls.jsx'
import {
  ArrowRight,
  Check,
  Eye,
  Refresh,
} from '../components/Icons.jsx'
import { playResultSound } from '../lib/soundEffects.js'
import { CompletionSound } from '../components/CompletionSound.jsx'

export function WritingGrammarReviewScreen() {
  const navigate = useStore((s) => s.navigate)
  const myGrammarList = useStore((s) => s.myGrammarList)
  const srs = useStore((s) => s.srs)
  const review = useStore((s) => s.review)
  // 復習どきのカード（まだ学習していないカードを含む）を優先し、なければ保存カード全体から出す。
  // その中は全教材共通の出題順（lib/studyOrder.js）で、段も点数も同じなら保存した順。size=0 は「絞り込みなし」。
  const buildFor = (size) => {
    const state = useStore.getState()
    const items = state.myGrammarList.map(getWritingGrammar).filter(Boolean)
    const due = items.filter((item) => isDue(state.srs[item.id]))
    const pool = mixItemsForStudy(
      orderForStudy(due.length ? due : items, state.srs, { purpose: 'study', rng: null }),
      state.srs,
      { freshShare: currentStudyMixShare(), size },
    )
    return size > 0 ? pool.slice(0, size) : pool
  }
  const [poolSize] = useState(() => buildFor(0).length)
  useSessionItems(getWritingGrammar)
  const sessionSize = useSessionSize(poolSize || Infinity)
  const [deck, setDeck] = useSessionState('deck', () => buildFor(sessionSize))
  const [index, setIndex] = useSessionState('index', 0)
  const [revealed, setRevealed] = useSessionState('revealed', false)
  const [results, setResults] = useSessionState('results', { remembered: 0, forgot: 0 })
  const {
    value: recordedAnswer,
    setValue: setRecordedAnswer,
    clear: clearRecordedAnswers,
    values: recordedAnswers,
  } = useIndexedSessionState(index)
  // 答えたカードごとの記録の控え。前へ戻って選び直したとき、最初の答えを置き換える。
  const receipts = useAnswerReceipts()
  // 答えたあと戻ってきたカードは、「わかった／もう一度」を選び直せる。
  const reselectable = useRevisitedAnswer(index, recordedAnswer !== null)
  const reviseReview = useStore((s) => s.reviseReview)

  const item = deck[index]
  const level = item ? getLevel(item.level) : null
  const finished = deck.length > 0 && index >= deck.length

  const savedCount = useMemo(
    () =>
      myGrammarList
        .map(getWritingGrammar)
        .filter(Boolean)
        .filter((grammar) => isDue(srs[grammar.id])).length,
    [myGrammarList, srs],
  )

  // 画面下部の「出題」を動かしたら、表示中と答えた分を残して、先の問題を新しい割合で組み直す。
  useStudyMixRebuild({
    index: index,
    answeredIndexes: answeredSessionIndexes(recordedAnswers),
    fixedOrder: false,
    rebuild: (keepCount) => {
      const size = sessionSize
      setDeck((current) => growDeck(current, current.length ? keepCount : 0, buildFor(0), Math.max(size, keepCount)))
    },
  })

  if (!deck.length) {
    return (
      <div className="relative flex min-h-full flex-col items-center justify-center gap-4 px-8 text-center">
        <div className="absolute right-3 top-3">
          <SpeechSettingsButton compact />
        </div>
        <div className="text-5xl">🧩</div>
        <p className="font-display text-lg font-extrabold text-ink">
          復習する文法がありません
        </p>
        <StudyMixEmptyNotice />
        <Button onClick={() => navigate('writing')}>英作文へ</Button>
      </div>
    )
  }

  if (finished) {
    return (
      <div className="relative flex min-h-full flex-col bg-gradient-to-b from-violet-700 to-brand-900 px-5 pb-10 pt-8 text-white">
        <CompletionSound />
        <div className="absolute right-3 top-3">
          <SpeechSettingsButton compact inverse />
        </div>
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-white/15 text-5xl shadow-pop">
            🧠
          </div>
          <p className="mt-5 text-xs font-extrabold text-violet-200">復習の結果</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold">
            文法の型を復習しました
          </h1>
          <div className="mt-6 grid w-full grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="font-display text-3xl font-extrabold">
                {results.remembered}
              </p>
              <p className="text-xs font-bold text-white/60">わかった</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="font-display text-3xl font-extrabold">
                {results.forgot}
              </p>
              <p className="text-xs font-bold text-white/60">もう一度</p>
            </div>
          </div>
          <p className="mt-4 text-xs font-bold text-white/55">
            現在の復習どき：{savedCount}項目
          </p>
        </div>
        <Button
          className="bg-white text-violet-700 shadow-none active:bg-violet-50"
          full
          size="lg"
          onClick={() => navigate('myGrammar')}
        >
          マイ文法へ <ArrowRight size={18} />
        </Button>
      </div>
    )
  }

  const answer = (result) => {
    if (recordedAnswer === result) return
    if (recordedAnswer !== null) {
      if (!reselectable) return
      // 前へ戻って選び直したときは、このカードの最初の答えを置き換える（記録も集計も二重に数えない）。
      playResultSound(result)
      receipts.set(index, reviseReview(receipts.get(index), result))
      setResults((current) => ({
        remembered: Math.max(0, current.remembered + (result === 'remembered' ? 1 : -1)),
        forgot: Math.max(0, current.forgot + (result === 'remembered' ? -1 : 1)),
      }))
      setRecordedAnswer(result)
      return
    }
    playResultSound(result)
    receipts.set(index, review(item.id, result, 'grammar'))
    setResults((current) => ({
      ...current,
      [result === 'remembered' ? 'remembered' : 'forgot']:
        current[result === 'remembered' ? 'remembered' : 'forgot'] + 1,
    }))
    const nextAnswers = { ...recordedAnswers, [index]: result }
    setRecordedAnswer(result)
    if (Object.keys(nextAnswers).length >= deck.length) setIndex(deck.length)
    else moveToCard(nextUnansweredSessionIndex(index, deck.length, nextAnswers), nextAnswers)
  }

  const moveToCard = (nextIndex, answers = recordedAnswers) => {
    setIndex(nextIndex)
    setRevealed(Object.hasOwn(answers, nextIndex))
  }

  const answeredIndexes = answeredSessionIndexes(recordedAnswers)

  return (
    <div className="flex min-h-full flex-col bg-paper">
      <QuestionSessionControls
        index={index}
        total={deck.length}
        onPrevious={() => moveToCard(Math.max(0, index - 1))}
        onNext={() => moveToCard(Math.min(deck.length - 1, index + 1))}
        nextDisabled={index + 1 >= deck.length}
        itemLabel="カード"
        progressColor={level.color}
        progressControl={(
          <SessionCounter
            index={index}
            total={deck.length}
            max={poolSize}
            label="カード"
            className="h-11"
            reached={Math.max(index, answeredIndexes.at(-1) ?? 0)}
            onResize={(size, { restart }) => {
              if (restart) {
                // 答えたカードの記録と結果（わかった・もう一度の数）は残したまま、
                // まだ答えていないカードを1枚目として数え直す。
                const next = restartSessionCount(deck, answeredIndexes, index, buildFor(0), size)
                receipts.clear()
                setDeck(next.deck)
                clearRecordedAnswers()
                moveToCard(0, {})
              } else {
                setDeck((current) => growDeck(current, Math.max(index, answeredIndexes.at(-1) ?? 0) + 1, buildFor(size), size))
              }
            }}
          />
        )}
      />

      <main className="flex flex-1 flex-col px-4 pb-4">
        <div className="mb-3 text-center">
          <Chip color={level.color}>
            {level.emoji} {level.label}
          </Chip>
          <p className="mt-2 text-xs font-extrabold tracking-[0.14em] text-ink/38">
            この型を説明できる？
          </p>
        </div>

        <div
          className="relative flex min-h-[25rem] flex-1 flex-col overflow-hidden rounded-[2rem] bg-white p-5 shadow-card"
          style={{ borderTop: `6px solid ${level.color}` }}
        >
          <div className="text-center">
            <h1 className="font-display text-2xl font-extrabold text-ink">
              {item.title}
            </h1>
            <p className="mt-3 rounded-2xl bg-brand-50 px-4 py-3 font-mono text-english font-extrabold text-brand-700">
              {item.pattern}
            </p>
          </div>

          {!revealed ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                <Eye size={28} />
              </div>
              <p className="mt-4 max-w-xs text-sm font-bold leading-relaxed text-ink/50">
                形の意味と、語順のポイントを頭の中で説明してから答えを開きます。
              </p>
            </div>
          ) : (
            <div className="mt-5 animate-slide-up">
              <div className="rounded-2xl bg-amber-50 p-4">
                <p className="text-[10px] font-extrabold tracking-wider text-amber-600">
                  ポイント
                </p>
                <p className="mt-1 text-sm font-bold leading-relaxed text-amber-950/80">
                  {item.explanation}
                </p>
              </div>
              <GrammarWhys whys={grammarWhysForWriting(item.id)} className="mt-3" />
              <div className="mt-3 flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
                <SpeakButton text={item.example.en} size="sm" />
                <div>
                  <p className="font-display text-english font-extrabold leading-relaxed text-ink">
                    {item.example.en}
                  </p>
                  <p className="mt-1 text-xs font-bold text-ink/45">
                    {item.example.ja}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <div className="border-t border-brand-100 bg-white/92 p-4 pb-4 backdrop-blur">
        {recordedAnswer !== null && reselectable ? (
          // 答えたあと戻ってきたカード。いまの答えを示したまま、もう一方を押すと選び直せる。
          <StudyAnswerReselect
            remembered={recordedAnswer === 'remembered'}
            onAnswer={(remembered) => answer(remembered ? 'remembered' : 'forgot')}
            forgotLabel="もう一度"
            rememberedLabel="わかった"
            forgotVariant="hint"
          />
        ) : recordedAnswer !== null ? (
          <Button
            full
            size="lg"
            variant={recordedAnswer === 'remembered' ? 'success' : 'hint'}
            disabled
          >
            {recordedAnswer === 'remembered' ? 'わかった' : 'もう一度'}（回答済み）
          </Button>
        ) : !revealed ? (
          <Button full size="lg" onClick={() => setRevealed(true)}>
            <Eye size={18} /> 解説を見る
          </Button>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="hint"
              size="lg"
              onClick={() => answer('forgot')}
            >
              <Refresh size={17} /> もう一度
            </Button>
            <Button
              variant="success"
              size="lg"
              onClick={() => answer('remembered')}
            >
              <Check size={17} /> わかった
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
