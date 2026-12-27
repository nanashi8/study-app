import { useEffect, useRef, useState } from 'react'
import { getWord } from '../data/vocab.js'
import { reviveQuizSession } from '../lib/sessionResume.js'
import { useSessionItems, useSessionMemo, useSessionRef, useSessionState } from '../lib/useSessionResume.js'
import { SpellingQuizScreen } from './SpellingQuiz.jsx'
import { quizForwardIndex } from '../lib/quizSkip.js'
import { useQuizSwipe } from '../components/useQuizSwipe.js'
import { useStore, useContentSettings, currentContentSettings } from '../store/useStore.js'
import {
  answeredSessionIndexes,
  buildDeck,
  growDeck,
  restartSessionCount,
  reviseQuizTally,
  vocabularyStockCount,
} from '../lib/session.js'
import { vocabMixEmptyNotice, vocabMixFreshShare } from '../lib/vocabMix.js'
import {
  etymologyCardsForWord,
  etymologyStoryForWord,
  pickDistractors,
  shuffle,
} from '../data/vocab.js'
import { quizMeaning } from '../data/compact.js'
import { MeaningText } from '../components/MeaningText.jsx'
import { ExplanationScope } from '../components/ExplainedText.jsx'
import { SpeakButton } from '../components/SpeakButton.jsx'
import { PronunciationNote } from '../components/PronunciationNote.jsx'
import { CustomEtymology, EtymologyBlock, PosBadge } from '../components/WordBits.jsx'
import { UnknownChoiceButton } from '../components/UnknownChoiceButton.jsx'
import { WordBookToggle } from '../components/WordListSheet.jsx'
import { ChoiceExplanations } from '../components/ChoiceExplanations.jsx'
import { wordChoiceSpeechText } from '../lib/quizChoiceSpeech.js'
import { DragonVeinCipherStage } from '../components/DragonVeinCipherStage.jsx'
import { Button } from '../components/ui.jsx'
import { Close, Check, ArrowRight } from '../components/Icons.jsx'
import { cx } from '../components/ui.jsx'
import { UNKNOWN_CHOICE_ID } from '../lib/quizChoices.js'
import { WordSentenceQuestion } from '../components/WordSentenceQuestion.jsx'
import { pickWordSentence, recentForSentence, sentenceDue, wordSentenceInsertOn } from '../lib/wordSentences.js'
import { isDragonVeinSource } from '../lib/dragonVein.js'
import { SessionCounter, useCarriedAnswers, useSessionSize } from '../components/SessionSize.jsx'
import { useStudyMixRebuild } from '../components/StudyMix.jsx'
import { StudyReviewHistory } from '../components/StudyReviewHistory.jsx'
import { LowerLevelFamilyNote, WordFamilyMark } from '../components/WordFamilyMark.jsx'
import {
  QuestionSessionControls,
  ReselectNote,
  useAnswerReceipts,
  useIndexedSessionState,
  useRevisitedAnswer,
  useUnfinishedSessionRecord,
} from '../components/QuestionSessionControls.jsx'
import { playResultSound } from '../lib/soundEffects.js'

const sessionKey = (params) => (
  `vocab|${JSON.stringify(params.source ?? { type: 'due' })}|${params.title ?? ''}|${params.size ?? ''}`
)

const newSessionId = () => (
  globalThis.crypto?.randomUUID?.()
  ?? `dragon-${Date.now()}-${Math.random().toString(36).slice(2)}`
)

function restoredAnswerLog(results = {}) {
  if (Array.isArray(results.answerLog)) return [...results.answerLog]
  if (Array.isArray(results.battleLog)) return [...results.battleLog]
  const count = (value) => Math.max(0, Math.floor(Number(value) || 0))
  return [
    ...Array(count(results.correct)).fill('correct'),
    ...Array(count(results.wrong)).fill('wrong'),
    ...Array(count(results.unknown)).fill('unknown'),
  ]
}

function streaksFromLog(log = []) {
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
export function VocabQuizScreen() {
  const quizType = useStore((state) => state.params.quizType)
  return quizType === 'spelling'
    ? <SpellingQuizScreen engine="word" />
    : <VocabQuizMeaningScreen />
}

function VocabQuizMeaningScreen() {
  const params = useStore((state) => state.params)
  const navigate = useStore((state) => state.navigate)
  const returnTo = useStore((state) => state.returnTo)
  const review = useStore((state) => state.review)
  const reviseReview = useStore((state) => state.reviseReview)
  const saveQuizSession = useStore((state) => state.saveQuizSession)
  const clearQuizSession = useStore((state) => state.clearQuizSession)
  const selectedStudentId = useStore((state) => state.battleStudentId)
  const contentSettings = useContentSettings()
  const { vocabMix } = contentSettings
  // 画面下部の枠の「出題」で、文章の問題を差し込むかを切り替える（既定はオン）。
  const insertSentence = wordSentenceInsertOn(contentSettings)
  const source = params.source ?? { type: 'due' }
  const isDragonVein = isDragonVeinSource(source)

  // コンテンツ画面の「戻る」は履歴でなく、単語の種類を選ぶ画面（元の階層）へ。
  const backToVocabParent = () => {
    if (params.returnTo?.screen) {
      returnTo(params.returnTo.screen, params.returnTo.params ?? {})
      return
    }
    if (source?.type === 'field') {
      returnTo('vocabGroups')
      return
    }
    if (source?.type === 'levelField') {
      returnTo('vocabDecks', { levelId: source.levelId })
      return
    }
    returnTo('vocabLevels')
  }

  useSessionItems(getWord)
  const [restore] = useState(() => {
    const saved = useStore.getState().quizSession
    return saved && saved.key === sessionKey(params) ? reviveQuizSession(saved, getWord) : null
  })
  useEffect(() => clearQuizSession(), [clearQuizSession])

  const sessionId = useSessionRef('sessionId', restore?.sessionId ?? newSessionId())
  // size=0 は「絞り込みなし」。在庫数から、選べる問題数の上限を決める。
  // テストは学習待ちの自動抽出ではなく、利用者が選んだ級・分野そのものを出題する。
  const buildFor = (size) => buildDeck(source, {
    srs: useStore.getState().srs,
    size,
    purpose: 'quiz',
    cycleIds: params.vocabCycleIds,
    freshShareOverride: vocabMixFreshShare(currentContentSettings().vocabMix),
  })
  const [poolSize] = useState(() => vocabularyStockCount(source, {
    srs: useStore.getState().srs,
    purpose: 'quiz',
    cycleIds: params.vocabCycleIds,
  }))
  const sessionSize = useSessionSize(poolSize || Infinity)
  const [deck, setDeck] = useSessionState('deck', () => (
    restore?.deck ?? buildFor(params.size ?? sessionSize)
  ))
  const [index, setIndex] = useSessionState('index', restore?.i ?? 0)
  const {
    value: selected,
    setValue: setSelected,
    clear: clearSelections,
    values: selections,
  } = useIndexedSessionState(
    index,
    null,
    restore?.selections
      ?? (restore?.selected == null
        ? {}
        : {
            [restore.i ?? 0]: restore.selected === 'unknown'
              ? UNKNOWN_CHOICE_ID
              : restore.selected,
          }),
  )
  const autoAdvanceSequence = useRef(0)
  const [autoAdvanceSignal, setAutoAdvanceSignal] = useState(null)
  // 何問かに1問差し込む「5語を含む短い英文」の問題（2026-12-14 利用者の依頼）。龍脈の解読には差し込まない。
  // 答えた数が区切りに来たら、次へ進む前に、直前の語を多く含む英文を出す。5語の結果は意味のテストの記録へ。
  const [sentenceQuestion, setSentenceQuestion] = useSessionState('sentenceQuestion', null)
  const answeredWordOrder = useSessionRef('answeredWordOrder', [])
  const usedSentenceIds = useSessionRef('usedSentenceIds', new Set())
  const sentencePending = useSessionRef('sentencePending', false)
  const results = useSessionRef('results',
    restore
      ? {
          ...restore.results,
          wrongIds: [...(restore.results?.wrongIds ?? [])],
          answerLog: restoredAnswerLog(restore.results),
        }
      : { correct: 0, wrong: 0, unknown: 0, wrongIds: [], answerLog: [] },
  )

  // 1回の問題数を減らして数え直す前に答えた問題。結果の全問数と答えた語に含める。
  const carried = useCarriedAnswers(restore?.carried)
  // 答えた問題ごとの記録の控えと、答えた順の位置。前へ戻って選び直したときに入れ替える。
  const receipts = useAnswerReceipts(restore?.receipts)
  const answerLogPositions = useSessionRef('answerLogPositions', { ...(restore?.answerLogPositions ?? {}) })

  // 途中でやめても、そこまでに答えた分をこの分野の学習記録へ残す。
  const handOffSession = useUnfinishedSessionRecord({
    skill: 'vocab',
    answered: results.current.correct + results.current.wrong + results.current.unknown,
    correct: results.current.correct,
  })

  // 出題バランスのバー（画面下部の「出題」）を動かしたら、まだ出していない先の問題をその割合で組み直す。
  // いま表示している問題と答えた問題はそのまま残す（次の回まで待たせない）。並びを選んで始めた回はその順のまま。
  useStudyMixRebuild({
    index,
    answeredIndexes: answeredSessionIndexes(selections),
    fixedOrder: source.preserveOrder === true,
    rebuild: (keepCount) => {
      const size = params.size ?? sessionSize
      setDeck((current) => growDeck(current, current.length ? keepCount : 0, buildFor(size), Math.max(size, keepCount)))
    },
  })

  const word = deck[index]
  const entry = useStore((state) => (word ? state.srs[word.id] : null))
  const options = useSessionMemo('options', () => {
    if (!word) return []
    // 辞書から戻ったときだけ、その問題の選択肢の並びを戻す（数え直したあとの同じ番号には使わない）。
    if (restore?.i === index && restore.deck?.[index]?.id === word.id && restore.options?.length) {
      return restore.options
    }
    return shuffle([word, ...pickDistractors(word, 2)])
  }, `${index}:${word?.id}`)
  // 前に答えてから戻ってきた問題は、答えを選び直せる。
  const reselectable = useRevisitedAnswer(index, selected !== null)
  // 左右に払って問題を変える（左へ＝次・答える前ならスキップ、右へ＝前）。中身は下で決める。
  const swipe = useRef({})
  const swipeRef = useQuizSwipe({ onNext: () => swipe.current.next?.(), onPrevious: () => swipe.current.previous?.() })

  if (!deck.length) {
    // 「未修だけ」「復習だけ」で出せる語がないときは、そう選んでいることと続け方を示す。
    const mixNotice = source.preserveOrder === true ? null : vocabMixEmptyNotice(vocabMix)
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center" data-vocab-empty-deck>
        <div className="text-5xl">🧩</div>
        <p className="font-display text-lg font-extrabold text-ink">
          {mixNotice?.title ?? '出題できる単語がありません'}
        </p>
        {mixNotice && <p className="text-sm font-bold text-ink/50">{mixNotice.detail}</p>}
        <Button onClick={backToVocabParent}>戻る</Button>
      </div>
    )
  }

  const answered = selected !== null
  // 答えた問題の番号。スキップがあるので、今の位置より前でも答えていない問題がある。
  const answeredIndexes = answeredSessionIndexes(selections)
  // 次に開く問題（答える前ならスキップ先）。飛ばした問題は末尾の次に先頭へ回ってまた出る。
  const forwardIndex = quizForwardIndex(index, deck.length, selections)
  const streakState = streaksFromLog(results.current.answerLog)
  const isCorrectPick = answered && selected === word.id

  const finish = () => {
    handOffSession()
    navigate('sessionResult', {
      title: params.title ?? (isDragonVein ? '龍脈の単語解読' : 'テスト'),
      mode: 'quiz',
      engine: 'word',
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
      vocabSession: {
        cycleIds: params.vocabCycleIds,
        wordIds: [...carried.ids, ...deck.map((item) => item.id)],
        completedAt: Date.now(),
      },
    })
  }

  const resultOf = (optionId) => (
    optionId === UNKNOWN_CHOICE_ID ? 'unknown' : optionId === word.id ? 'correct' : 'wrong'
  )

  const choose = (optionId) => {
    if (optionId === selected || (answered && !reselectable)) return
    const answer = resultOf(optionId)
    if (answered) {
      // 前へ戻って選び直したときは、この問題の最初の答えを置き換える（正解数も記録も二重に数えない）。
      playResultSound(answer)
      receipts.set(index, reviseReview(receipts.get(index), answer))
      reviseQuizTally(results.current, word.id, resultOf(selected), answer, answerLogPositions.current[index])
      setSelected(optionId)
      return
    }
    setSelected(optionId)
    playResultSound(answer)
    receipts.set(index, review(word.id, answer, 'vocab'))
    results.current[answer] += 1
    if (answer === 'correct') {
      autoAdvanceSequence.current += 1
      setAutoAdvanceSignal(autoAdvanceSequence.current)
    } else {
      results.current.wrongIds.push(word.id)
    }
    answerLogPositions.current[index] = results.current.answerLog.length
    results.current.answerLog.push(answer)
    answeredWordOrder.current.push(word.id)
    if (!isDragonVein && sentenceDue(answeredWordOrder.current.length, insertSentence)) sentencePending.current = true
  }

  // 次へ。答える前はスキップ（記録しない）。答えていない問題が残っていなければ結果へ。
  const advance = () => {
    if (forwardIndex === null) {
      if (answered) finish()
      return
    }
    setIndex(forwardIndex)
  }
  const next = () => {
    // 区切りに来ていて、まだ問題が残っていれば、先に英文の問題を出す。
    if (answered && sentencePending.current && forwardIndex !== null) {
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
  const previous = () => setIndex((current) => Math.max(0, current - 1))
  swipe.current = { next, previous }

  // 解説の中の語のリンクからは、その語の辞書ページへ（targetId）。
  // screen を渡すと、単語の詳細の代わりにその画面へ（語の成り立ちの元の語から、同じ元の語の単語の一覧へ）。
  const saveBeforeDetail = (targetId = word.id, screen = 'wordDetail', screenParams = { id: targetId }) => {
    // 単語の詳細を見て戻る間は続きを退避するので、ここでは記録しない。
    handOffSession()
    saveQuizSession({
      key: sessionKey(params),
      sessionId: sessionId.current,
      deck,
      i: index,
      selected,
      selections: { ...selections },
      receipts: receipts.snapshot(),
      answerLogPositions: { ...answerLogPositions.current },
      options,
      carried: carried.snapshot(),
      results: {
        ...results.current,
        wrongIds: [...results.current.wrongIds],
        answerLog: [...results.current.answerLog],
        // 旧版の退避セッションを読める期間は同じ値も残す。
        battleLog: [...results.current.answerLog],
      },
    })
    navigate(screen, screenParams)
  }
  const openOrigin = (bundleId) => saveBeforeDetail(word.id, 'originWords', { bundleId })

  const feedback = isCorrectPick
    ? streakState.streak >= 5
      ? `連続${streakState.streak}正解！ 記憶の文脈が一気につながった`
      : '正解。英語の記憶断片を1つ復元した'
    : selected === UNKNOWN_CHOICE_ID
      ? '未解読として記録。意味と語源を確かめよう'
      : '組み合わせが合わない。意味と語源を見直そう'

  if (sentenceQuestion) {
    return (
      <div className="flex h-full flex-col overflow-y-auto px-4 py-4" data-vocab-quiz-sentence>
        <WordSentenceQuestion
          key={sentenceQuestion.id}
          sentence={sentenceQuestion}
          mode="meaning"
          onComplete={(answers) => answers.forEach(({ wordId, result }) => review(wordId, result, 'vocab'))}
          onContinue={() => {
            setSentenceQuestion(null)
            advance()
          }}
        />
      </div>
    )
  }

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
          <WordBookToggle domain="vocab" itemId={word.id} itemLabel={word.word} />
        )}
      />

      <div ref={swipeRef} className="flex-1 overflow-y-auto px-3 pb-4" data-quiz-swipe data-quiz-item={word.id}>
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
          <PosBadge pos={word.pos} className="self-start" />
          <WordFamilyMark item={word} className="mt-1" />
          <div className="flex w-full items-center justify-center gap-3">
            <div>
              <h2 className={cx(
                'font-display font-extrabold tracking-tight text-ink',
                isDragonVein ? 'text-3xl' : 'mt-2 text-4xl',
              )}>{word.word}</h2>
              {word.phonetic && <p className="mt-1 text-sm font-bold text-ink/40">{word.phonetic}</p>}
              {/* 使い方で発音が変わる語は音声を出さない。答える前は意味を書かない短い形で知らせる。 */}
              <PronunciationNote word={word} compact className="mt-1" />
            </div>
            <SpeakButton text={word.word} size="md" />
          </div>
          <p className="mt-2 text-sm font-extrabold text-ink/55">
            {isDragonVein ? 'この記憶断片が指す意味は？' : 'この単語の意味は？'}
          </p>
          <StudyReviewHistory entry={entry} className="mt-2" />
        </div>

        {reselectable && <ReselectNote className="mx-auto mt-3 max-w-xl" />}
        <div className={cx(
          'mx-auto w-full max-w-xl',
          isDragonVein ? 'mt-2 grid grid-cols-2 gap-2' : 'mt-4 space-y-2.5',
        )}>
          {options.map((option, optionIndex) => {
            const correct = option.id === word.id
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
                {isDragonVein && (
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-slate-900 text-xs font-black text-amber-100">
                    {optionIndex + 1}
                  </span>
                )}
                <span className="flex-1"><MeaningText>{quizMeaning(option)}</MeaningText></span>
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
          <ExplanationScope selfId={word.id} onWord={saveBeforeDetail} onOrigin={openOrigin}>
          <div className="mx-auto mt-4 w-full max-w-xl animate-slide-up rounded-2xl bg-white p-4 shadow-card">
            <p className={cx(
              'font-display text-lg font-extrabold',
              isCorrectPick ? 'text-emerald-600' : 'text-rose-500',
            )}>
              {isDragonVein ? feedback : isCorrectPick ? '正解！🎉' : selected === UNKNOWN_CHOICE_ID ? '答えはこちら' : 'ざんねん…'}
            </p>
            <p className="mt-1 font-bold text-ink">
              <span className="font-display">{word.word}</span> ＝ <MeaningText>{word.meanings.join('・')}</MeaningText>
            </p>
            <PronunciationNote word={word} className="mt-3" />
            {/* 不正解・わからないのときは、戻って確かめる基本の語（feasibility なら feasible、obtain なら get）を添える（2026-12-15、12-25）。 */}
            {!isCorrectPick && <LowerLevelFamilyNote word={word} className="mt-3" />}
            {/* 答え合わせは、選択肢の中身と語の成り立ちだけを出す。例文は暗記カードと辞書で見る。 */}
            <ChoiceExplanations
              title="選択肢の単語と意味"
              name="vocab"
              className="mt-3"
              rows={options.map((option) => ({
                id: option.id,
                heading: option.word,
                speech: wordChoiceSpeechText(option),
                body: <MeaningText>{option.meanings.join('・')}</MeaningText>,
                correct: option.id === word.id,
                chosen: selected === option.id,
              }))}
            />
            {(etymologyCardsForWord(word).length > 0 || etymologyStoryForWord(word)) && (
              <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-left ring-1 ring-slate-200">
                {/* 見出しはこの欄に1回だけ置く（EtymologyBlock の本文の箱には見出しを付けない）。 */}
                <p className="mb-2 text-sm font-extrabold text-brand-700" data-etymology-heading>語の成り立ち</p>
                <EtymologyBlock word={word} lookalikeCollapsed />
              </div>
            )}
            {/* 自作単語（英単語のカード）は、自分で書いた語の成り立ちを同じ所に出す。 */}
            {word.custom && word.customEtymology && (
              <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-left ring-1 ring-slate-200">
                <CustomEtymology word={word} />
              </div>
            )}
            <button onClick={() => saveBeforeDetail()} className="mt-2 inline-flex items-center gap-1 text-sm font-extrabold text-brand-600">
              辞書ページで関連語も見る <ArrowRight size={15} />
            </button>
          </div>
          </ExplanationScope>
        )}
      </div>

      <div className="shrink-0 border-t border-brand-100 bg-white/90 p-3 pb-3 backdrop-blur">
        <Button full size={isDragonVein ? 'md' : 'lg'}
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
