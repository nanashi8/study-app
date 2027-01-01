import { useEffect, useMemo, useState } from 'react'
import { getWord } from '../data/vocab.js'
import { reviveQuizSession } from '../lib/sessionResume.js'
import { useRecordsAtStart, useSessionItems, useSessionRef, useSessionState } from '../lib/useSessionResume.js'
import { useStore, useContentSettings, currentContentSettings } from '../store/useStore.js'
import {
  answeredSessionIndexes,
  buildDeck,
  growDeck,
  recordStudyAnswer,
  restartSessionCount,
  reviseStudyAnswer,
  vocabularyStockCount,
} from '../lib/session.js'
import { vocabMixEmptyNotice, vocabMixFreshShare } from '../lib/vocabMix.js'
import { phraseGroupsForWord } from '../lib/wordPhrases.js'
import { wordRelationsFor } from '../lib/wordRelations.js'
import { cardSpeechItems, hideSpeechItemLabels } from '../lib/cardSpeech.js'
import { useCardAutoSpeech } from '../components/useCardAutoSpeech.js'
import { RevealAnswersToggle } from '../components/RevealAnswers.jsx'
import { exampleSpeechAllowed } from '../lib/speechGuard.js'
import { WordStudyCard } from '../components/WordStudyCard.jsx'
import { LowerLevelFamilyNote, WordFamilyMark } from '../components/WordFamilyMark.jsx'
import { reviewTrendForEntry } from '../lib/reviewHistory.js'
import { Button } from '../components/ui.jsx'
import { ArrowRight } from '../components/Icons.jsx'
import { SessionCounter, useCarriedAnswers, useSessionSize } from '../components/SessionSize.jsx'
import { useStudyMixRebuild } from '../components/StudyMix.jsx'
import {
  CardSaveToggle,
  CardStudyFooter,
  CardSwipeRegion,
  LastAnsweredReturn,
  StudyAnswerReselect,
} from '../components/CardStudyControls.jsx'
import {
  canTurnRing,
  ringIndexAfter,
  ringPosition,
  ringProgress,
  ringRemaining,
} from '../lib/studyRing.js'
import { useWordBookSlot, wordBookSlotLabel } from '../components/WordBookSlot.jsx'
import { WordSentenceQuestion } from '../components/WordSentenceQuestion.jsx'
import { pickWordSentence, recentForSentence, sentenceDue, wordSentenceInsertOn } from '../lib/wordSentences.js'
import { wordBookRef } from '../lib/wordBooks.js'
import {
  nextUnansweredSessionIndex,
  QuestionSessionControls,
  useAnswerReceipts,
  useIndexedSessionState,
  useRevisitedAnswer,
} from '../components/QuestionSessionControls.jsx'
import { playResultSound } from '../lib/soundEffects.js'
import { CardConfirmDrill, ConfirmDrillButton } from '../components/CardConfirmDrill.jsx'
import { confirmDrillPuzzle } from '../lib/confirmDrill.js'

// まだ・確認・覚えた の3つを並べるときは、375px でも1行に収まるよう文字を一段小さくする。
const THREE_ANSWERS = 'whitespace-nowrap px-1 text-base'

const sessionKey = (params) => (
  `vocab-study|${JSON.stringify(params.source ?? { type: 'due' })}|${params.title ?? ''}|${params.size ?? ''}`
)

export function VocabStudyScreen() {
  const params = useStore((s) => s.params)
  const navigate = useStore((s) => s.navigate)
  const returnTo = useStore((s) => s.returnTo)
  const review = useStore((s) => s.review)
  const reviseReview = useStore((s) => s.reviseReview)
  const settings = useContentSettings()
  const saveQuizSession = useStore((s) => s.saveQuizSession)
  const clearQuizSession = useStore((s) => s.clearQuizSession)

  // 暗記モード：ONなら毎カード、タップせず最初から意味・語源を開いて見せる。
  const revealAll = settings.revealAnswers
  // スペルを隠すモード：意味を先に見せ、スペルと発音はカードを開くまで出さない（上部の目のボタンで切り替え）。
  const hideSpelling = settings.hideSpelling === true

  const source = params.source ?? { type: 'due' }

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

  const srsAtStart = useRecordsAtStart('srs')
  // size=0 は「絞り込みなし」。在庫数を数えて、問題数の選択肢を実態に合わせる。
  const buildFor = (size) =>
    buildDeck(source, {
      srs: srsAtStart.current,
      size,
      purpose: 'study',
      cycleIds: params.vocabCycleIds,
      freshShareOverride: vocabMixFreshShare(currentContentSettings().vocabMix),
    })
  // 「1回のカード数」で選べる上限は、今日の候補ではなく教材の在庫。
  // 今日ぶんを終えかけた級でも、5〜200枚とすべてを選べる状態を保つ。
  const [poolSize] = useState(() => vocabularyStockCount(source, {
    srs: srsAtStart.current,
    purpose: 'study',
    cycleIds: params.vocabCycleIds,
  }))
  const sessionSize = useSessionSize(poolSize || Infinity)
  const [deck, setDeck] = useSessionState('deck', () => (
    restore?.deck ?? buildFor(params.size ?? sessionSize)
  ))
  const [i, setI] = useSessionState('i', restore?.i ?? 0)
  const [flipped, setFlipped] = useSessionState('flipped', restore?.flipped ?? revealAll)
  // 何枚かに1回差し込む「5語を含む短い英文」の確認（2026-12-14 利用者の依頼）。
  // 直前に答えた語を多く含む英文を出し、5語それぞれの覚えた／まだを暗記の記録に入れる。
  const [sentenceQuestion, setSentenceQuestion] = useSessionState('sentenceQuestion', null)
  const answeredWordOrder = useSessionRef('answeredWordOrder', [])
  const usedSentenceIds = useSessionRef('usedSentenceIds', new Set())
  // 直前に「まだ」「覚えた」を押したカードの番号。押したカードは輪から抜けるので、
  // 押し間違えたときだけここへ戻って選び直す。
  const [lastAnswered, setLastAnswered] = useSessionState('lastAnswered', null)
  // 「確認」の書き取りを開いているカードの番号（2026-12-19）。終えると「まだ」と記録する。
  const [confirming, setConfirming] = useSessionState('confirming', null)
  const {
    value: recordedAnswer,
    setValue: setRecordedAnswer,
    clear: clearRecordedAnswers,
    values: recordedAnswers,
  } = useIndexedSessionState(i, null, restore?.ratings ?? {})
  const results = useSessionRef('results', restore
    ? {
        ...restore.results,
        forgotIds: [...(restore.results?.forgotIds ?? [])],
      }
    : { remembered: 0, forgot: 0, forgotIds: [] })
  // 1回のカード数を減らして数え直す前に答えたカード。結果の「今回学んだ語」に含める。
  const carried = useCarriedAnswers(restore?.carried)
  // 答えたカードごとの記録の控え。前へ戻って選び直したとき、最初の答えを置き換える。
  const receipts = useAnswerReceipts(restore?.receipts)
  const beforeBoxesAtStart = useSessionRef('beforeBoxesAtStart',
    restore?.beforeBoxes
    ?? Object.fromEntries(deck.map((item) => [
      item.id,
      Number.isFinite(srsAtStart.current[item.id]?.box)
        ? srsAtStart.current[item.id].box
        : null,
    ])),
  )
  const rememberBoxesAtStart = (items) => {
    for (const item of items) {
      if (!Object.hasOwn(beforeBoxesAtStart.current, item.id)) {
        beforeBoxesAtStart.current[item.id] = Number.isFinite(srsAtStart.current[item.id]?.box)
          ? srsAtStart.current[item.id].box
          : null
      }
    }
  }

  // 出題バランスのバー（画面下部の「出題」）を動かしたら、まだ答えていない先のカードをその割合で組み直す。
  // いま見ているカードと答えたカードはそのまま残す（次の回まで待たせない）。並びを選んで始めた回はその順のまま。
  useStudyMixRebuild({
    index: i,
    answeredIndexes: answeredSessionIndexes(recordedAnswers),
    fixedOrder: source.preserveOrder === true,
    rebuild: (keepCount) => {
      const size = params.size ?? sessionSize
      setDeck((current) => {
        const nextDeck = growDeck(current, current.length ? keepCount : 0, buildFor(size), Math.max(size, keepCount))
        rememberBoxesAtStart(nextDeck)
        return nextDeck
      })
    },
  })
  const word = deck[i]
  // 「確認」はスペルを並べられる項目にだけ出す（英字のない自作単語には出さない）。
  const confirmable = Boolean(confirmDrillPuzzle(word, 'word'))
  const drilling = confirming === i && confirmable
  // 答えたあと戻ってきたカードは、「覚えた／まだ」を選び直せる。
  const reselectable = useRevisitedAnswer(i, recordedAnswer !== null)
  const entry = useStore((state) => (word ? state.srs[word.id] : null))
  // その語を含む熟語・構文は全部見せる（数を絞ると使い方が抜ける）。
  const relatedPhrases = useMemo(() => phraseGroupsForWord(word), [word?.id])
  // 意味が同じ・近い語、同じ意味の熟語、つづりが似た語、カタカナ語のヒント。
  const relations = useMemo(() => wordRelationsFor(word), [word?.id])

  // スペルを隠していて、まだカードを開いていない。
  const spellingHidden = Boolean(word) && hideSpelling && !flipped
  // スペルを隠しているあいだは、単語帳ボタンの読み上げ名や下部の知らせにも語を出さない。
  const wordName = spellingHidden ? 'この単語' : word?.word
  // 単語帳ボタンは、画面下部の「単語帳」で選んだ登録先に入れる・外す。
  const wordBook = useWordBookSlot(word ? [wordBookRef(word.id)] : [], { label: wordName })

  // 読み上げは設定の範囲で、単語→意味→例文→例文の意味。意味と例文の意味は、カードを開いてから読む。
  // 単語を読まないとき（使い方で発音が変わる語、スペルを隠しているあいだ）は、例文と例文の意味も読まない。
  // 読み上げ列の持ち主。自動の読み上げと見出し・例文のボタンで同じものを使い、再生パネルの「範囲」をこのカードへ効かせる。
  const speechKey = word ? `${i}:${word.id}` : null
  const wordSpeechItems = word
    ? cardSpeechItems({
        id: word.id,
        head: word.word,
        meanings: word.meanings,
        meaningReadings: true,
        example: word.example,
        exampleSpeech: exampleSpeechAllowed(word),
        range: settings.speechRange,
        answerOpen: flipped,
        spellingHidden,
        hiddenLabel: 'この単語',
      })
    : []

  // カードが変わるたび自動で読み上げ、カードを開いたら意味から続きを読む。下の再生パネルは閉じず、
  // 自動で読まないときもこのカードの列を「再生」できるように置く。スペルを隠しているあいだは読まず、
  // パネルにもつづり・例文を出さない。カードを開いてスペルが見えたら、そこで読み上げる。
  // 「確認」の書き取りのあいだは、下の再生パネルに答えの英語を出さない（読む中身は同じ）。
  useCardAutoSpeech({
    speechKey,
    items: drilling ? hideSpeechItemLabels(wordSpeechItems) : wordSpeechItems,
    spellingHidden,
    answerOpen: flipped,
    title: '単語カード',
  })

  if (!deck.length) {
    // 「未修だけ」「復習だけ」で出せる語がないときは、そう選んでいることと続け方を示す。
    const mixNotice = source.preserveOrder === true ? null : vocabMixEmptyNotice(settings.vocabMix)
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center" data-vocab-empty-deck>
        <div className="text-5xl">🌳</div>
        <p className="font-display text-lg font-extrabold text-ink">
          {mixNotice?.title ?? '学習できる単語がありません'}
        </p>
        <p className="text-sm font-bold text-ink/50">
          {mixNotice?.detail ?? 'この条件では対象の単語が見つかりませんでした。'}
        </p>
        <Button onClick={backToVocabParent}>戻る</Button>
      </div>
    )
  }

  const answeredIndexes = answeredSessionIndexes(recordedAnswers)
  // 結果として送るのは、実際に答えたカードだけ。途中で枚数を変えてデッキが
  // 組み直されても、まだ見ていない語を「学んだ語」に混ぜない。
  const answeredWordIds = (answers) => (
    Object.keys(answers)
      .map(Number)
      .filter(Number.isInteger)
      .sort((a, b) => a - b)
      .map((index) => deck[index]?.id)
      .filter(Boolean)
  )

  const finish = (answers = recordedAnswers) => {
    const completedAt = Date.now()
    const wordIds = [...carried.ids, ...answeredWordIds(answers)]
    navigate('sessionResult', {
      title: params.title ?? '単語学習',
      mode: 'study',
      total: wordIds.length,
      correct: results.current.remembered,
      wrong: results.current.forgot,
      reviewIds: results.current.forgotIds,
      source,
      size: params.size,
      continueTo: params.continueTo,
      returnTo: params.returnTo,
      vocabSession: {
        cycleIds: params.vocabCycleIds,
        wordIds,
        beforeBoxes: Object.fromEntries(
          wordIds.map((id) => [
            id,
            Object.hasOwn(beforeBoxesAtStart.current, id)
              ? beforeBoxesAtStart.current[id]
              : Number.isFinite(srsAtStart.current[id]?.box)
                ? srsAtStart.current[id].box
                : null,
          ]),
        ),
        completedAt,
      },
    })
  }

  const answer = (remembered) => {
    if (recordedAnswer === remembered) return
    const result = remembered ? 'remembered' : 'forgot'
    if (recordedAnswer !== null) {
      if (!reselectable) return
      // 前へ戻って選び直したときは、このカードの最初の答えを置き換える（記録も集計も二重に数えない）。
      playResultSound(result)
      receipts.set(i, reviseReview(receipts.get(i), result))
      results.current = reviseStudyAnswer(results.current, word.id, recordedAnswer, remembered)
      setRecordedAnswer(remembered)
      return
    }
    playResultSound(result)
    receipts.set(i, review(word.id, result, 'vocab'))
    results.current = recordStudyAnswer(results.current, word.id, remembered)
    const nextAnswers = { ...recordedAnswers, [i]: remembered }
    setRecordedAnswer(remembered)
    setLastAnswered(i)
    answeredWordOrder.current.push(word.id)
    if (Object.keys(nextAnswers).length >= deck.length) finish(nextAnswers)
    else {
      const nextIndex = nextUnansweredSessionIndex(i, deck.length, nextAnswers)
      const sentence = sentenceDue(Object.keys(nextAnswers).length, wordSentenceInsertOn(settings))
        ? pickWordSentence(recentForSentence(answeredWordOrder.current), usedSentenceIds.current)
        : null
      if (sentence) {
        // 英文の確認を先に出し、「次へ」で次のカードへ移る（次のカードの読み上げを英文の上で始めない）。
        usedSentenceIds.current.add(sentence.id)
        setSentenceQuestion({ sentence, nextIndex })
      } else {
        moveToCard(nextIndex, nextAnswers)
      }
    }
  }

  const moveToCard = (nextIndex, answers = recordedAnswers) => {
    setI(nextIndex)
    setFlipped(revealAll || Object.hasOwn(answers, nextIndex))
  }

  // 「まだ」「覚えた」を押したカードは、その回の輪から抜ける。前へ・次へとスワイプは
  // 残っているカードだけを回り、末尾まで行ったら先頭へ戻る。
  const turnRing = (direction) => moveToCard(ringIndexAfter(i, deck.length, recordedAnswers, direction))

  const saveBeforeReference = (screen, referenceParams) => {
    saveQuizSession({
      key: sessionKey(params),
      deck,
      i,
      flipped,
      ratings: { ...recordedAnswers },
      receipts: receipts.snapshot(),
      carried: carried.snapshot(),
      beforeBoxes: { ...beforeBoxesAtStart.current },
      results: {
        ...results.current,
        forgotIds: [...results.current.forgotIds],
      },
    })
    navigate(screen, referenceParams)
  }
  const openRelatedWord = (id) => saveBeforeReference('wordDetail', { id })

  if (drilling) {
    // 「確認」の書き取り。スペルを決めた回数だけ並べ、回ごとに黒塗りの意味を確かめ、最後に選んだ「まだ」「覚えた」を記録する。
    return (
      <CardConfirmDrill
        key={`${i}:${word.id}`}
        item={word}
        engine="word"
        onComplete={(remembered) => {
          setConfirming(null)
          answer(remembered)
        }}
        onCancel={() => setConfirming(null)}
      />
    )
  }

  if (sentenceQuestion) {
    return (
      <div className="flex h-full flex-col overflow-y-auto px-4 py-4" data-vocab-study-sentence>
        <WordSentenceQuestion
          key={sentenceQuestion.sentence.id}
          sentence={sentenceQuestion.sentence}
          mode="study"
          onComplete={(answers) => answers.forEach(({ wordId, result }) => review(wordId, result, 'vocab'))}
          onContinue={() => {
            moveToCard(sentenceQuestion.nextIndex)
            setSentenceQuestion(null)
          }}
        />
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <QuestionSessionControls
        index={i}
        total={deck.length}
        onPrevious={() => turnRing('previous')}
        onNext={() => turnRing('next')}
        previousDisabled={!canTurnRing(i, deck.length, recordedAnswers, 'previous')}
        nextDisabled={!canTurnRing(i, deck.length, recordedAnswers, 'next')}
        progress={ringProgress(deck.length, recordedAnswers)}
        statusLabel={`残り${ringRemaining(deck.length, recordedAnswers)}枚の${ringPosition(i, deck.length, recordedAnswers)}枚目`}
        itemLabel="カード"
        progressColor="var(--color-brand-500)"
        progressControl={(
          <SessionCounter
            index={i}
            total={deck.length}
            remaining={ringRemaining(deck.length, recordedAnswers)}
            position={ringPosition(i, deck.length, recordedAnswers)}
            max={poolSize}
            label="カード"
            className="h-11 w-full min-w-0 px-0 text-center text-xs no-underline"
            reached={Math.max(i, answeredIndexes.at(-1) ?? 0)}
            onResize={(size, { restart }) => {
              if (restart) {
                // 答えたカードの記録と結果は残したまま、まだ答えていないカードを1枚目として数え直す。
                const next = restartSessionCount(deck, answeredIndexes, i, buildFor(size + deck.length), size)
                carried.carry(next.answeredItems)
                receipts.clear()
                rememberBoxesAtStart(next.deck)
                setDeck(next.deck)
                clearRecordedAnswers()
                setLastAnswered(null)
                moveToCard(0, {})
              } else {
                setDeck((current) => {
                  const nextDeck = growDeck(current, Math.max(i, answeredIndexes.at(-1) ?? 0) + 1, buildFor(size), size)
                  rememberBoxesAtStart(nextDeck)
                  return nextDeck
                })
              }
            }}
          />
        )}
        trailingActions={(
          <>
            <RevealAnswersToggle
              label="意味"
              spellingLabel="スペル"
              toolbar
              onChange={(on) => setFlipped(on)}
            />
            {/* 押すと、画面下部の「単語帳」で選んだ登録先に入れる（もう一度押すと外す）。 */}
            <CardSaveToggle
              saved={wordBook.inBook}
              onToggle={wordBook.press}
              label="単語帳"
              savedLabel={wordBookSlotLabel({ itemLabel: wordName, bookTitle: wordBook.bookTitle, inBook: true })}
              unsavedLabel={wordBookSlotLabel({ itemLabel: wordName, bookTitle: wordBook.bookTitle, inBook: false })}
              data-vocab-word-book-toggle
            />
          </>
        )}
      />

      {/* カード */}
      <CardSwipeRegion
        index={i}
        itemId={deck[i]?.id}
        total={deck.length}
        answered={recordedAnswers}
        onIndexChange={moveToCard}
        className="flex-1 overflow-y-auto px-4 pb-4"
      >
        <WordFamilyMark item={word} className="mx-auto mb-2 w-fit" />
        <WordStudyCard
          key={word.id}
          word={word}
          entry={entry}
          flipped={flipped}
          onOpen={() => setFlipped(true)}
          spellingHidden={spellingHidden}
          hideSpelling={hideSpelling}
          showPhonetic={settings.showPhonetic}
          speechItems={wordSpeechItems}
          speechKey={speechKey}
          relations={relations}
          relatedPhrases={relatedPhrases}
          openWord={openRelatedWord}
          navigateTo={saveBeforeReference}
          returnTo={{ screen: 'vocabStudy', params }}
          footer={(
            <button
              onClick={() => saveBeforeReference('wordDetail', { id: word.id })}
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-brand-100 py-3 text-sm font-extrabold text-brand-700 active:bg-brand-200"
            >
              辞書ページで関連語も見る
              <ArrowRight size={16} />
            </button>
          )}
        />
        {/* 最後の答えが「まだ」「不正解」の語は、開いた裏に戻って確かめる基本の語を添える（2026-12-15、12-25）。 */}
        {flipped && reviewTrendForEntry(entry).latest === 0 && (
          <LowerLevelFamilyNote word={word} className="mt-3" />
        )}
      </CardSwipeRegion>

      {/* フッター操作。意味を開いたかに関わらず「まだ／覚えた」だけを置く。
          意味とスペルの出し入れは、上の目のボタンとカードのタップが受け持つ。 */}
      <CardStudyFooter className="vocab-study-actions border-brand-100" data-vocab-study-actions>
        {recordedAnswer === null && lastAnswered !== null && (
          <LastAnsweredReturn onOpen={() => moveToCard(lastAnswered)} />
        )}
        {recordedAnswer !== null && reselectable ? (
          // 答えたあと戻ってきたカード。いまの答えを示したまま、もう一方を押すと選び直せる。
          <StudyAnswerReselect
            remembered={recordedAnswer}
            onAnswer={answer}
            middle={confirmable ? <ConfirmDrillButton onClick={() => setConfirming(i)} /> : null}
          />
        ) : recordedAnswer !== null ? (
          <Button full size="lg" variant={recordedAnswer ? 'success' : 'danger'} disabled>
            {recordedAnswer ? '覚えた' : 'まだ'}（回答済み）
          </Button>
        ) : (
          // 意味を見ずに思い出せた日は、開かないまま答えて次のカードへ進める。
          <div className={confirmable ? 'grid grid-cols-3 gap-2' : 'grid grid-cols-2 gap-2'}>
            <Button variant="danger" size="lg" className={confirmable ? THREE_ANSWERS : ''} onClick={() => answer(false)}>
              まだ🤔
            </Button>
            {confirmable && <ConfirmDrillButton onClick={() => setConfirming(i)} />}
            <Button variant="success" size="lg" className={confirmable ? THREE_ANSWERS : ''} onClick={() => answer(true)}>
              覚えた👍
            </Button>
          </div>
        )}
      </CardStudyFooter>

    </div>
  )
}
