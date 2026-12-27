import { useEffect, useMemo, useRef, useState } from 'react'
import { getPhrase } from '../data/phrases.js'
import { getWord } from '../data/vocab.js'
import { reviveQuizSession } from '../lib/sessionResume.js'
import { useSessionItems, useSessionRef, useSessionState } from '../lib/useSessionResume.js'
import { useStore, useContentSettings, currentContentSettings } from '../store/useStore.js'
import {
  answeredSessionIndexes,
  buildDeck,
  buildPhraseDeck,
  growDeck,
  restartSessionCount,
} from '../lib/session.js'
import { vocabMixFreshShare } from '../lib/vocabMix.js'
import { etymologyCardsForWord, etymologyStoryForWord } from '../data/vocab.js'
import { quizMeaning } from '../data/compact.js'
import { phraseSpeechText } from '../lib/phrase-speech.js'
import { isGenericPhraseNote, isGenericPhraseOrigin } from '../lib/phraseNotes.js'
import { canSpell, spellingPuzzleFor, spellingTiles } from '../lib/spellingPuzzle.js'
import { MeaningText } from '../components/MeaningText.jsx'
import { ExplanationScope } from '../components/ExplainedText.jsx'
import { SpeakButton } from '../components/SpeakButton.jsx'
import { PronunciationNote } from '../components/PronunciationNote.jsx'
import { CustomEtymology, EtymologyBlock, PosBadge } from '../components/WordBits.jsx'
import { UnknownChoiceButton } from '../components/UnknownChoiceButton.jsx'
import { WordBookToggle } from '../components/WordListSheet.jsx'
import { StudyReviewHistory } from '../components/StudyReviewHistory.jsx'
import { StudyMixEmptyNotice, currentStudyMixShare, useStudyMixRebuild } from '../components/StudyMix.jsx'
import { SessionCounter, useCarriedAnswers, useSessionSize } from '../components/SessionSize.jsx'
import {
  QuestionSessionControls,
  useIndexedSessionState,
  useUnfinishedSessionRecord,
} from '../components/QuestionSessionControls.jsx'
import { Button, Chip, cx } from '../components/ui.jsx'
import { ArrowRight, Lightbulb } from '../components/Icons.jsx'
import { quizForwardIndex } from '../lib/quizSkip.js'
import { useQuizSwipe } from '../components/useQuizSwipe.js'
import { LowerLevelFamilyNote, WordFamilyMark } from '../components/WordFamilyMark.jsx'
import { WordSentenceQuestion } from '../components/WordSentenceQuestion.jsx'
import { pickWordSentence, recentForSentence, sentenceDue, wordSentenceInsertOn } from '../lib/wordSentences.js'
import { playResultSound } from '../lib/soundEffects.js'

// スペルのテスト（つづりの並び替え）。英単語（engine: word）と熟語・構文（engine: phrase）で共通。
//   意味を見て、文字数の枠に1文字ずつタイルを置く。次の枠に合う文字だけが置け、
//   違う文字を押すとその場で揺れて置けない。1回でも間違えたら不正解として記録する。
//   記録は意味のテスト（srs）と別の spellingSrs に残す。
const ENGINES = {
  word: {
    skill: 'vocab',
    title: 'スペルのテスト',
    sessionKey: 'vocabSession',
    idsKey: 'wordIds',
    cycleKey: 'vocabCycleIds',
    defaultSource: { type: 'due' },
    back: 'vocabLevels',
  },
  phrase: {
    skill: 'usage',
    title: '熟語・構文のスペル',
    sessionKey: 'phraseSession',
    idsKey: 'itemIds',
    cycleKey: 'phraseCycleIds',
    defaultSource: { type: 'phrase', kind: 'idiom' },
    back: 'phrases',
  },
}

// 問題ごとの途中の状態（置いた文字の数・間違えた回数・ヒントの数・使った文字のボタン）。
const EMPTY_PROGRESS = Object.freeze({ placed: 0, mistakes: 0, hints: 0, used: [] })

const sessionKey = (engine, params) => (
  `spelling|${engine}|${JSON.stringify(params.source ?? null)}|${params.title ?? ''}|${params.size ?? ''}`
)

const newSessionId = () => (
  globalThis.crypto?.randomUUID?.()
  ?? `spelling-${Date.now()}-${Math.random().toString(36).slice(2)}`
)

const phraseKind = (item) => (
  item.category === 'expression' ? '表現' : item.kind === 'syntax' ? '構文' : '熟語'
)

// 枠を並べる。置いた文字は答えの文字、次に置く枠は色で示す。
function SpellingSlots({ puzzle, placed, finished, revealAll }) {
  let slotIndex = 0
  return (
    <div className="flex flex-wrap items-end justify-center gap-x-3 gap-y-2" data-spelling-slots>
      {puzzle.words.map((word, wordIndex) => (
        // 長い語（indistinguishable など17文字）は、語の中で枠を折り返して横にはみ出さない。
        <span key={wordIndex} className="inline-flex max-w-full flex-wrap items-end justify-center gap-0.5">
          {word.cells.map((cell, cellIndex) => {
            if (!cell.slot) {
              return (
                <span key={cellIndex} className="px-0.5 font-display text-xl font-extrabold text-ink/70" data-spelling-fixed>
                  {cell.char}
                </span>
              )
            }
            const position = slotIndex
            slotIndex += 1
            const filled = position < placed
            const shown = filled || revealAll
            const isNext = !finished && position === placed
            return (
              <span
                key={cellIndex}
                data-spelling-slot={filled ? 'filled' : isNext ? 'next' : 'empty'}
                className={cx(
                  'grid h-10 w-7 place-items-center rounded-lg border-b-4 font-display text-xl font-extrabold',
                  // 置いた枠・次に置く枠・答えを見せた枠（置けなかった文字）・空の枠で、色は1つだけ当てる。
                  filled
                    ? 'border-brand-400 bg-brand-50 text-ink'
                    : isNext
                      ? 'border-sky-500 bg-sky-100'
                      : revealAll
                        ? 'border-rose-300 bg-rose-50 text-rose-500'
                        : 'border-slate-300 bg-slate-100',
                )}
              >
                {shown ? cell.char : ''}
              </span>
            )
          })}
        </span>
      ))}
    </div>
  )
}

export function SpellingQuizScreen({ engine: engineId = 'word' }) {
  const engine = ENGINES[engineId] ?? ENGINES.word
  const isPhrase = engineId === 'phrase'
  const params = useStore((state) => state.params)
  const navigate = useStore((state) => state.navigate)
  const returnTo = useStore((state) => state.returnTo)
  const reviewSpelling = useStore((state) => state.reviewSpelling)
  // 画面下部の枠の「出題」で、文章の問題を差し込むかを切り替える（既定はオン。英単語だけ）。
  const contentSettings = useContentSettings()
  const insertSentence = engineId === 'word' && wordSentenceInsertOn(contentSettings)
  const saveQuizSession = useStore((state) => state.saveQuizSession)
  const clearQuizSession = useStore((state) => state.clearQuizSession)
  const source = params.source ?? engine.defaultSource

  const itemOf = isPhrase ? getPhrase : getWord
  useSessionItems(itemOf)
  const [restore] = useState(() => {
    const saved = useStore.getState().quizSession
    return saved && saved.key === sessionKey(engineId, params) ? reviveQuizSession(saved, itemOf) : null
  })
  useEffect(() => clearQuizSession(), [clearQuizSession])

  const sessionId = useSessionRef('sessionId', restore?.sessionId ?? newSessionId())
  // 出題の順と在庫は、スペルの記録（spellingSrs）で決める。意味のテストの記録とは別に数える。
  const buildFor = (size) => {
    const spellingSrs = useStore.getState().spellingSrs
    const deck = isPhrase
      ? buildPhraseDeck(source, {
          srs: spellingSrs,
          size,
          purpose: 'quiz',
          cycleIds: params[engine.cycleKey],
          freshShare: currentStudyMixShare(),
        })
      : buildDeck(source, {
          srs: spellingSrs,
          size,
          purpose: 'quiz',
          cycleIds: params[engine.cycleKey],
          freshShareOverride: vocabMixFreshShare(currentContentSettings().vocabMix),
        })
    // 英字のない自作単語など、枠が1つもない項目は出さない。
    return deck.filter((item) => canSpell(item, engineId))
  }
  const [poolSize] = useState(() => buildFor(0).length)
  const sessionSize = useSessionSize(poolSize || Infinity)
  const [deck, setDeck] = useSessionState('deck', () => restore?.deck ?? buildFor(params.size ?? sessionSize))
  const [index, setIndex] = useSessionState('index', restore?.i ?? 0)
  // 答え終えた問題の結果（correct / wrong / unknown）。答え終えるまでは入れない。
  const {
    value: outcome,
    setValue: setOutcome,
    clear: clearOutcomes,
    values: outcomes,
  } = useIndexedSessionState(index, null, restore?.outcomes ?? {})
  // 置いた文字の数と、間違えた回数。
  const {
    value: progress,
    setValue: setProgress,
    clear: clearProgress,
    values: progressValues,
  } = useIndexedSessionState(index, EMPTY_PROGRESS, restore?.progress ?? {}, 'progress')
  const [shake, setShake] = useState(null)
  const autoAdvanceSequence = useRef(0)
  const [autoAdvanceSignal, setAutoAdvanceSignal] = useState(null)
  // 何問かに1問差し込む「5語を含む短い英文」の空所の問題（2026-12-14 利用者の依頼）。英単語のスペルだけ。
  // 答えた数が区切りに来たら、次へ進む前に、直前の語を多く含む英文を出す。5語の結果はスペルの記録へ。
  const [sentenceQuestion, setSentenceQuestion] = useSessionState('sentenceQuestion', null)
  const answeredWordOrder = useSessionRef('answeredWordOrder', [])
  const usedSentenceIds = useSessionRef('usedSentenceIds', new Set())
  const sentencePending = useSessionRef('sentencePending', false)
  const results = useSessionRef('results', restore?.results
    ? { ...restore.results, wrongIds: [...restore.results.wrongIds], answerLog: [...restore.results.answerLog] }
    : { correct: 0, wrong: 0, unknown: 0, wrongIds: [], answerLog: [] })
  const carried = useCarriedAnswers(restore?.carried)
  // 問題ごとのタイルの並び。前の問題へ戻っても同じ並びで見せる。
  const tileOrders = useSessionRef('tileOrders', { ...(restore?.tileOrders ?? {}) })

  const handOffSession = useUnfinishedSessionRecord({
    skill: engine.skill,
    answered: results.current.correct + results.current.wrong + results.current.unknown,
    correct: results.current.correct,
  })

  // 答えた問題の番号。スキップがあるので、今の位置より前でも答えていない問題がある。
  const answeredIndexes = answeredSessionIndexes(outcomes)
  useStudyMixRebuild({
    index,
    answeredIndexes,
    fixedOrder: source.preserveOrder === true,
    rebuild: (keepCount) => {
      const size = params.size ?? sessionSize
      setDeck((current) => growDeck(current, current.length ? keepCount : 0, buildFor(size), Math.max(size, keepCount)))
    },
  })

  const item = deck[index]
  const puzzle = useMemo(() => (item ? spellingPuzzleFor(item, engineId) : null), [item?.id, engineId]) // eslint-disable-line react-hooks/exhaustive-deps
  const tiles = useMemo(() => {
    if (!item || !puzzle) return []
    const key = `${index}:${item.id}`
    if (!tileOrders.current[key]) tileOrders.current[key] = spellingTiles(puzzle)
    return tileOrders.current[key]
  }, [index, item?.id, puzzle]) // eslint-disable-line react-hooks/exhaustive-deps
  const entry = useStore((state) => (item ? state.spellingSrs?.[item.id] : null))
  // 左右に払って問題を変える（左へ＝次・答える前ならスキップ、右へ＝前）。中身は下で決める。
  const swipe = useRef({})
  const swipeRef = useQuizSwipe({ onNext: () => swipe.current.next?.(), onPrevious: () => swipe.current.previous?.() })

  const backToParent = () => {
    if (params.returnTo?.screen) {
      returnTo(params.returnTo.screen, params.returnTo.params ?? {})
      return
    }
    returnTo(engine.back)
  }

  if (!deck.length || !item) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center" data-spelling-empty-deck>
        <div className="text-5xl">🧩</div>
        <p className="font-display text-lg font-extrabold text-ink">スペルを出題できる{isPhrase ? '項目' : '単語'}がありません</p>
        <StudyMixEmptyNotice />
        <Button onClick={backToParent}>戻る</Button>
      </div>
    )
  }

  const finished = outcome !== null
  const used = new Set(progress.used)

  const finish = () => {
    handOffSession()
    navigate('sessionResult', {
      title: params.title ?? engine.title,
      mode: 'quiz',
      quizType: 'spelling',
      engine: engineId,
      total: carried.count + deck.length,
      correct: results.current.correct,
      wrong: results.current.wrong + results.current.unknown,
      reviewIds: results.current.wrongIds,
      source,
      size: params.size,
      continueTo: params.continueTo,
      returnTo: params.returnTo,
      sessionId: sessionId.current,
      answerLog: [...results.current.answerLog],
      [engine.sessionKey]: {
        cycleIds: params[engine.cycleKey],
        [engine.idsKey]: [...carried.ids, ...deck.map((entry) => entry.id)],
        completedAt: Date.now(),
      },
    })
  }

  const settle = (answer) => {
    setOutcome(answer)
    playResultSound(answer)
    reviewSpelling(item.id, answer, engine.skill)
    results.current[answer] += 1
    if (answer === 'correct') {
      autoAdvanceSequence.current += 1
      setAutoAdvanceSignal(autoAdvanceSequence.current)
    } else {
      results.current.wrongIds.push(item.id)
    }
    results.current.answerLog.push(answer)
    answeredWordOrder.current.push(item.id)
    if (engineId === 'word' && sentenceDue(answeredWordOrder.current.length, insertSentence)) sentencePending.current = true
  }

  const press = (tile) => {
    if (finished || used.has(tile.id)) return
    const expected = puzzle.answer[progress.placed]
    if (tile.char !== expected) {
      setProgress((current) => ({ ...current, mistakes: current.mistakes + 1 }))
      setShake({ id: tile.id, at: Date.now() })
      return
    }
    const next = { ...progress, placed: progress.placed + 1, used: [...progress.used, tile.id] }
    setProgress(next)
    if (next.placed >= puzzle.answer.length) settle(next.mistakes || next.hints ? 'wrong' : 'correct')
  }

  // ヒントは次の枠へ正しい1文字を入れる（2026-12-11 利用者の依頼）。自分でつづれていないので、使った問題は不正解として記録する。
  const hint = () => {
    if (finished) return
    const expected = puzzle.answer[progress.placed]
    const tile = tiles.find((candidate) => candidate.char === expected && !used.has(candidate.id))
    if (!tile) return
    const next = { ...progress, placed: progress.placed + 1, used: [...progress.used, tile.id], hints: (progress.hints ?? 0) + 1 }
    setProgress(next)
    if (next.placed >= puzzle.answer.length) settle('wrong')
  }

  const giveUp = () => {
    if (finished) return
    settle('unknown')
  }

  // 次に開く問題（答える前ならスキップ先）。飛ばした問題は末尾の次に先頭へ回ってまた出る。
  const forwardIndex = quizForwardIndex(index, deck.length, outcomes)
  // 答える前に離れた問題は、戻ったとき最初から解き直す（置いた文字・間違えた回数・ヒントを空に。2026-12-11 利用者の決定）。
  const leaveTo = (target) => {
    if (target === index) return
    if (!finished) setProgress(EMPTY_PROGRESS)
    setShake(null)
    setIndex(target)
  }
  // 次へ。答える前はスキップ（記録しない）。答えていない問題が残っていなければ結果へ。
  const advance = () => {
    if (forwardIndex === null) {
      if (finished) finish()
      return
    }
    leaveTo(forwardIndex)
  }
  const next = () => {
    // 区切りに来ていて、まだ問題が残っていれば、先に英文の問題を出す。
    if (finished && sentencePending.current && forwardIndex !== null) {
      sentencePending.current = false
      const sentence = insertSentence ? pickWordSentence(recentForSentence(answeredWordOrder.current), usedSentenceIds.current) : null
      if (sentence) {
        usedSentenceIds.current.add(sentence.id)
        setSentenceQuestion(sentence)
        return
      }
    }
    advance()
  }
  const previous = () => leaveTo(Math.max(0, index - 1))
  swipe.current = { next, previous }

  // 解説の中の語のリンクや辞書を開くときは、続きを退避してから移る（戻ると同じ問題から）。
  // screen を渡すと、単語の詳細の代わりにその画面へ（語の成り立ちの元の語から、同じ元の語の単語の一覧へ）。
  const saveBeforeDetail = (targetId = item.id, screen = 'wordDetail', screenParams = { id: targetId }) => {
    handOffSession()
    saveQuizSession({
      key: sessionKey(engineId, params),
      sessionId: sessionId.current,
      deck,
      i: index,
      outcomes: { ...outcomes },
      progress: { ...progressValues },
      tileOrders: { ...tileOrders.current },
      carried: carried.snapshot(),
      results: {
        ...results.current,
        wrongIds: [...results.current.wrongIds],
        answerLog: [...results.current.answerLog],
      },
    })
    navigate(screen, screenParams)
  }
  const openOrigin = (bundleId) => saveBeforeDetail(item.id, 'originWords', { bundleId })

  const isCorrect = outcome === 'correct'
  const heading = isPhrase ? item.phrase : item.word
  const speech = isPhrase ? phraseSpeechText(item) : item.word
  // 構文の例文は、和訳を見て決まった語を埋める。ほかは意味を見てつづる。
  const prompt = isPhrase
    ? (item.category === 'grammar-example' ? item.example?.ja ?? item.meaning : quizMeaning(item))
    : quizMeaning(item)

  if (sentenceQuestion) {
    return (
      <div className="flex h-full flex-col overflow-y-auto px-4 py-4" data-spelling-quiz-sentence>
        <WordSentenceQuestion
          key={sentenceQuestion.id}
          sentence={sentenceQuestion}
          mode="spelling"
          onComplete={(answers) => answers.forEach(({ wordId, result }) => reviewSpelling(wordId, result, engine.skill))}
          onContinue={() => {
            setSentenceQuestion(null)
            advance()
          }}
        />
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col" data-spelling-quiz={engineId}>
      <QuestionSessionControls
        index={index}
        total={deck.length}
        onPrevious={previous}
        onNext={next}
        nextDisabled={!finished && forwardIndex === null}
        showAutoAdvance
        autoAdvanceSignal={isCorrect ? autoAdvanceSignal : null}
        progressColor="#0ea5e9"
        progressControl={(
          <SessionCounter
            index={index}
            total={deck.length}
            max={poolSize}
            className="h-11"
            reached={Math.max(index, answeredIndexes.at(-1) ?? 0)}
            onResize={(size, { restart }) => {
              if (restart) {
                const next = restartSessionCount(deck, answeredIndexes, index, buildFor(size + deck.length), size)
                carried.carry(next.answeredItems)
                tileOrders.current = {}
                setDeck(next.deck)
                clearOutcomes()
                clearProgress()
                setIndex(0)
              } else {
                setDeck((current) => growDeck(current, Math.max(index, answeredIndexes.at(-1) ?? 0) + 1, buildFor(size), size))
              }
            }}
          />
        )}
        trailingActions={(
          <WordBookToggle domain={isPhrase ? 'phrases' : 'vocab'} itemId={item.id} itemLabel={heading} />
        )}
      />

      <div ref={swipeRef} className="flex-1 overflow-y-auto px-3 pb-4" data-quiz-swipe data-quiz-item={item.id}>
        <div className="mx-auto mt-3 flex w-full max-w-xl flex-col items-center rounded-[2rem] bg-white p-5 text-center shadow-card">
          {isPhrase
            ? <Chip color={item.kind === 'syntax' ? '#8b5cf6' : '#0ea5e9'} className="self-start">{phraseKind(item)}</Chip>
            : <PosBadge pos={item.pos} className="self-start" />}
          {!isPhrase && <WordFamilyMark item={item} hideHeadWord className="mt-1" />}
          <p className="mt-2 text-lg font-extrabold leading-relaxed text-ink" data-spelling-prompt>
            <MeaningText>{prompt}</MeaningText>
          </p>
          <p className="mt-1 text-sm font-extrabold text-ink/55">
            {isPhrase && item.category === 'grammar-example'
              ? '枠に入る語のスペルを1文字ずつ選ぼう'
              : 'スペルを1文字ずつ選ぼう'}
          </p>
          <div className="mt-4 w-full">
            <SpellingSlots
              puzzle={puzzle}
              placed={progress.placed}
              finished={finished}
              revealAll={finished}
            />
          </div>
          <StudyReviewHistory entry={entry} className="mt-3" />
        </div>

        {!finished && (
          <div className="mx-auto mt-4 w-full max-w-xl">
            <div className="flex flex-wrap justify-center gap-2" data-spelling-tiles>
              {tiles.map((tile) => {
                const isUsed = used.has(tile.id)
                const shaking = shake?.id === tile.id
                return (
                  <button
                    key={`${tile.id}-${shaking ? shake.at : 0}`}
                    type="button"
                    disabled={isUsed}
                    onClick={() => press(tile)}
                    onAnimationEnd={() => setShake((current) => (current?.id === tile.id ? null : current))}
                    data-spelling-tile={tile.char}
                    data-spelling-tile-used={isUsed ? 'true' : undefined}
                    className={cx(
                      // 2026-12-11 利用者の依頼で少し大きく（48×44px → 56×48px、文字も一段大きく）。
                      'grid h-14 w-12 place-items-center rounded-xl border-2 font-display text-2xl font-extrabold transition-all',
                      isUsed
                        ? 'border-transparent bg-paper text-transparent'
                        : 'border-brand-100 bg-white text-ink shadow-sm active:scale-95 active:bg-brand-50',
                      shaking && 'animate-shake border-rose-400 bg-wrong-soft text-rose-700',
                    )}
                  >
                    {tile.char}
                  </button>
                )
              })}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <UnknownChoiceButton onClick={giveUp} />
              <button
                type="button"
                onClick={hint}
                data-spelling-hint
                className="inline-flex w-full items-center justify-center gap-1 rounded-2xl border-2 border-amber-300 bg-hint-soft px-4 py-3 text-sm font-extrabold text-amber-800 transition-all active:scale-95"
              >
                <Lightbulb size={16} className="text-amber-500" /> ヒント
              </button>
            </div>
          </div>
        )}

        {finished && (
          <ExplanationScope selfId={isPhrase ? null : item.id} onWord={saveBeforeDetail} onOrigin={openOrigin}>
            <div className="mx-auto mt-4 w-full max-w-xl animate-slide-up rounded-2xl bg-white p-4 shadow-card" data-spelling-answer>
              {/* 2026-12-11 利用者の依頼で、違う文字を選んだときは「ざんねん…」と選んだ回数を出さない。 */}
              {outcome !== 'wrong' && (
                <p className={cx('font-display text-lg font-extrabold', isCorrect ? 'text-emerald-600' : 'text-rose-500')}>
                  {isCorrect ? '正解！🎉' : '答えはこちら'}
                </p>
              )}
              <div className="mt-1 flex items-center gap-2">
                <p className="font-display text-2xl font-extrabold text-ink" data-spelling-correct>{heading}</p>
                <SpeakButton text={speech} size="sm" />
              </div>
              {!isPhrase && item.phonetic && <p className="text-sm font-bold text-ink/40">{item.phonetic}</p>}
              <p className="mt-1 font-bold text-ink">
                <MeaningText>{item.meanings.join('・')}</MeaningText>
              </p>
              {!isPhrase && <PronunciationNote word={item} className="mt-3" />}
              {/* 不正解・わからないのときは、戻って確かめる基本の語を添える（2026-12-15、12-25）。 */}
              {!isPhrase && !isCorrect && <LowerLevelFamilyNote word={item} className="mt-3" />}
              {!isPhrase && (etymologyCardsForWord(item).length > 0 || etymologyStoryForWord(item)) && (
                <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-left ring-1 ring-slate-200">
                  <p className="mb-2 text-sm font-extrabold text-brand-700" data-etymology-heading>語の成り立ち</p>
                  <EtymologyBlock word={item} lookalikeCollapsed />
                </div>
              )}
              {!isPhrase && item.custom && item.customEtymology && (
                <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-left ring-1 ring-slate-200">
                  <CustomEtymology word={item} />
                </div>
              )}
              {isPhrase && (!isGenericPhraseOrigin(item.origin) || (item.note && !isGenericPhraseNote(item.note))) && (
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
              {!isPhrase && (
                <button onClick={() => saveBeforeDetail()} className="mt-2 inline-flex items-center gap-1 text-sm font-extrabold text-brand-600">
                  辞書ページで関連語も見る <ArrowRight size={15} />
                </button>
              )}
            </div>
          </ExplanationScope>
        )}
      </div>

      <div className="shrink-0 border-t border-brand-100 bg-white/90 p-3 pb-3 backdrop-blur">
        <Button
          full
          size="lg"
          variant={finished ? 'primary' : 'secondary'}
          disabled={!finished && forwardIndex === null}
          onClick={next}
          data-quiz-skip={finished ? undefined : true}
        >
          {!finished ? 'スキップ' : forwardIndex === null ? '結果を見る' : '次の問題へ'} <ArrowRight size={18} />
        </Button>
      </div>
    </div>
  )
}
