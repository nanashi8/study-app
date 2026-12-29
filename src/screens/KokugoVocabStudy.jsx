import { useState } from 'react'
import { useRecordsAtStart, useSessionItems, useSessionRef, useSessionState } from '../lib/useSessionResume.js'
import { useStore, useContentSettings } from '../store/useStore.js'
import { WordBookToggle } from '../components/WordListSheet.jsx'
import {
  getKokugoVocab,
  KOKUGO_VOCAB_DOMAIN_BY_ID,
} from '../data/kokugo-vocab/index.js'
import { Button } from '../components/ui.jsx'
import { RevealAnswersToggle } from '../components/RevealAnswers.jsx'
import { ArrowRight } from '../components/Icons.jsx'
import {
  KokugoMarkedSentence,
  KokugoVocabChips,
  KokugoVocabDetail,
  KokugoVocabHeadword,
} from '../components/KokugoVocabParts.jsx'
import { SessionCounter, useSessionSize } from '../components/SessionSize.jsx'
import { StudyMixEmptyNotice, currentStudyMixShare, useStudyMixRebuild } from '../components/StudyMix.jsx'
import { answeredSessionIndexes, growDeck, restartSessionCount } from '../lib/session.js'
import { orderForStudy } from '../lib/studyOrder.js'
import { mixItemsForStudy } from '../lib/studyMix.js'
import {
  CardStudyFooter,
  CardSwipeRegion,
  LastAnsweredReturn,
  StudyAnswerReselect,
  useStudyAnswerLog,
} from '../components/CardStudyControls.jsx'
import { StudyCompletionReport } from '../components/StudyCompletionReport.jsx'
import { StudyReviewHistory } from '../components/StudyReviewHistory.jsx'
import { buildStudyCompletionReport } from '../lib/learningAnalyticsReport.js'
import { nextStudyItems, studyContinueLabel } from '../lib/studyContinuation.js'
import {
  canTurnRing,
  ringIndexAfter,
  ringPosition,
  ringProgress,
  ringRemaining,
} from '../lib/studyRing.js'
import {
  nextUnansweredSessionIndex,
  QuestionSessionControls,
  useAnswerReceipts,
  useIndexedSessionState,
  useRevisitedAnswer,
} from '../components/QuestionSessionControls.jsx'
import { playResultSound } from '../lib/soundEffects.js'
import { CompletionSound } from '../components/CompletionSound.jsx'
import { FootSlot, RailSlot, VerticalScreen } from '../components/VerticalPage.jsx'

const SESSION_SIZE = 20

// size=0 は「絞り込みなし」。一覧で選んだ順でなければ、いまの記録から全教材共通の出題順に並べる。
function buildDeck(ids, size = SESSION_SIZE, preserveOrder = false) {
  const unique = [...new Set(ids ?? [])]
  const selected = unique.map(getKokugoVocab).filter(Boolean)
  const items = preserveOrder
    ? selected
    : mixItemsForStudy(
      orderForStudy(selected, useStore.getState().kokugoVocabSrs, { purpose: 'study' }),
      useStore.getState().kokugoVocabSrs,
      { freshShare: currentStudyMixShare(), size },
    )
  return size > 0 ? items.slice(0, size) : items
}

// 国語の語彙の暗記カード。漢字の書き・読みは例文で問い、四字熟語・ことわざ・抽象語句は見出しから意味を思い出す。
export function KokugoVocabStudyScreen() {
  const params = useStore((state) => state.params)
  const returnTo = useStore((state) => state.returnTo)
  const reviewVocab = useStore((state) => state.reviewKokugoVocab)
  const settings = useContentSettings()
  const revealAll = settings.revealAnswers

  const [poolSize] = useState(() => buildDeck(params.ids, 0, params.preserveOrder).length)
  useSessionItems(getKokugoVocab)
  const sessionSize = useSessionSize(poolSize || Infinity)
  const [deck, setDeck] = useSessionState('deck', () => buildDeck(params.ids, params.size ?? sessionSize, params.preserveOrder))
  const [index, setIndex] = useSessionState('index', 0)
  const [flipped, setFlipped] = useSessionState('flipped', revealAll)
  // 直前に「まだ」「覚えた」を押したカードの番号。押したカードは輪から抜けるので、
  // 押し間違えたときだけここへ戻って選び直す。
  const [lastAnswered, setLastAnswered] = useSessionState('lastAnswered', null)
  const [done, setDone] = useSessionState('done', false)
  const {
    value: recordedAnswer,
    setValue: setRecordedAnswer,
    clear: clearRecordedAnswers,
    values: recordedAnswers,
  } = useIndexedSessionState(index)
  // 答えたカードごとの記録の控え。前へ戻って選び直したとき、最初の答えを置き換える。
  const receipts = useAnswerReceipts()
  // 答えたあと戻ってきたカードは、「覚えた／まだ」を選び直せる。
  const reselectable = useRevisitedAnswer(index, recordedAnswer !== null)
  const reviseReview = useStore((state) => state.reviseReview)
  const srs = useStore((state) => state.kokugoVocabSrs)
  const streak = useStore((state) => state.stats.streak)
  const learningAnalytics = useStore((state) => state.learningAnalytics)
  const skillStats = useStore((state) => state.skillStats)
  // 答える前の記録。終わったときに「復習間隔が延びた項目」を数えるのに使う。
  const srsAtStart = useRecordsAtStart('kokugoVocabSrs')
  // ひと続きの学習で答えた項目。「続けて次の◯へ」で一巡するまで出さない。
  const cycleIds = useSessionRef('cycleIds', new Set())
  const completedAt = useSessionRef('completedAt', null)
  // 終えたあと「一覧で確認」で見せる、今回「覚えた」「まだ」と答えた語。
  const answerLog = useStudyAnswerLog()

  const item = deck[index]
  // 今回答えた項目（前へ戻って選び直した分も、最後の答えで1件だけ数える）。
  const answeredIds = () => {
    const groups = answerLog.groups()
    return [...groups.forgot, ...groups.remembered].map((entry) => entry.id)
  }
  // 開いた分野（単語帳から分野をまたいで開いたときは、いま見ている語の分野）。
  const domain = KOKUGO_VOCAB_DOMAIN_BY_ID[item?.domain ?? params.domain] ?? KOKUGO_VOCAB_DOMAIN_BY_ID.kanjiWrite
  const unit = domain.unit

  // コンテンツ画面の「戻る」は履歴でなく、分野のトップへ。
  const backToDomain = () => params.returnTo?.screen
    ? returnTo(params.returnTo.screen, params.returnTo.params ?? {})
    : returnTo('kokugoVocab', { domain: domain.id })

  // 画面下部の「出題」を動かしたら、表示中と答えた分を残して、先の問題を新しい割合で組み直す。
  useStudyMixRebuild({
    index: index,
    answeredIndexes: answeredSessionIndexes(recordedAnswers),
    fixedOrder: params.preserveOrder === true,
    rebuild: (keepCount) => {
      const size = params.size ?? sessionSize
      setDeck((current) => growDeck(current, current.length ? keepCount : 0, nextStudyItems(buildDeck(params.ids, 0, params.preserveOrder), cycleIds.current, 0), Math.max(size, keepCount)))
    },
  })

  if (!deck.length) {
    return (
      <VerticalScreen>
        <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="text-5xl">{domain.emoji}</div>
          <p className="font-display text-lg font-extrabold text-ink">暗記できる語がありません</p>
          <StudyMixEmptyNotice />
          <Button onClick={backToDomain}>戻る</Button>
        </div>
      </VerticalScreen>
    )
  }

  const restart = (ids = params.ids, size = 0) => {
    // ひと続きの学習で答えた項目は、一巡するまで「続けて次の◯へ」で出さない。
    for (const id of answeredIds()) cycleIds.current.add(id)
    receipts.clear()
    answerLog.reset()
    completedAt.current = null
    setDeck(buildDeck(ids, size, params.preserveOrder))
    setIndex(0)
    setFlipped(revealAll)
    setLastAnswered(null)
    setDone(false)
    clearRecordedAnswers()
  }

  // 答えた項目と、その項目を答える前の段階。全教材共通の暗記完了レポートへ渡す。
  const completionReport = () => {
    const groups = answerLog.groups()
    const ids = [...groups.forgot, ...groups.remembered].map((entry) => entry.id)
    return buildStudyCompletionReport({
      contentId: domain.contentId,
      srs,
      learningAnalytics,
      skillStats,
      ids,
      reviewIds: groups.forgot.map((entry) => entry.id),
      beforeBoxes: Object.fromEntries(ids.map((id) => [
        id,
        Number.isFinite(srsAtStart.current?.[id]?.box) ? srsAtStart.current[id].box : null,
      ])),
      correct: groups.remembered.length,
      wrong: groups.forgot.length,
      dailyGoal: settings.dailyGoal,
      now: completedAt.current ?? Date.now(),
    })
  }

  // 続けて次の回へ。ひと続きで答えた項目を除いて、同じ範囲から次のぶんを出す。
  const remainingForNext = () => (
    nextStudyItems(buildDeck(params.ids, 0, params.preserveOrder), [...cycleIds.current, ...answeredIds()], 0)
  )
  const continueNext = () => {
    const next = remainingForNext()
    if (!next.length) {
      backToDomain()
      return
    }
    restart(next.slice(0, deck.length).map((entry) => entry.id), deck.length)
  }

  const answer = (ok) => {
    if (recordedAnswer === ok) return
    const result = ok ? 'remembered' : 'forgot'
    if (recordedAnswer !== null) {
      if (!reselectable) return
      // 前へ戻って選び直したときは、このカードの最初の答えを置き換える（記録も集計も二重に数えない）。
      playResultSound(result)
      receipts.set(index, reviseReview(receipts.get(index), result))
      setRecordedAnswer(ok)
      answerLog.record(item, ok)
      return
    }
    playResultSound(result)
    receipts.set(index, reviewVocab(item.id, result))
    answerLog.record(item, ok)
    const nextAnswers = { ...recordedAnswers, [index]: ok }
    setRecordedAnswer(ok)
    setLastAnswered(index)
    if (Object.keys(nextAnswers).length >= deck.length) {
      completedAt.current = Date.now()
      setDone(true)
    } else moveToCard(nextUnansweredSessionIndex(index, deck.length, nextAnswers), nextAnswers)
  }

  const moveToCard = (nextIndex, answers = recordedAnswers) => {
    setIndex(nextIndex)
    setFlipped(revealAll || Object.hasOwn(answers, nextIndex))
  }

  // 「まだ」「覚えた」を押したカードは、その回の輪から抜ける。前へ・次へとスワイプは
  // 残っているカードだけを回り、末尾まで行ったら先頭へ戻る。
  const turnRing = (direction) => moveToCard(ringIndexAfter(index, deck.length, recordedAnswers, direction))

  const answeredIndexes = answeredSessionIndexes(recordedAnswers)

  if (done) {
    // 終わったあとは英単語と同じ結果画面。今日の成果・次にすること・復習予定・今回の項目を同じ順で見せる。
    return (
      <VerticalScreen>
        <div className="flex h-full flex-col bg-slate-50">
          <CompletionSound />
          <StudyCompletionReport
            report={completionReport()}
            contentId={domain.contentId}
            contentLabel={domain.label}
            unit={unit}
            title={params.title ?? domain.label}
            streak={streak}
            onReviewNow={() => restart(answerLog.groups().forgot.map((entry) => entry.id))}
            onContinue={continueNext}
            continueLabel={studyContinueLabel(
              Math.min(deck.length, remainingForNext().length),
              unit,
            )}
            onBack={backToDomain}
            backLabel={`${domain.label}へ戻る`}
            onReviewSchedule={(scheduled) => restart(scheduled.ids)}
            answerGroups={answerLog.groups()}
            renderAnswerTitle={(entry) => entry.title}
            renderAnswerMeaning={(entry) => entry.meaning}
          />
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
          onPrevious={() => turnRing('previous')}
          onNext={() => turnRing('next')}
          previousDisabled={!canTurnRing(index, deck.length, recordedAnswers, 'previous')}
          nextDisabled={!canTurnRing(index, deck.length, recordedAnswers, 'next')}
          progress={ringProgress(deck.length, recordedAnswers)}
          statusLabel={`残り${ringRemaining(deck.length, recordedAnswers)}枚の${ringPosition(index, deck.length, recordedAnswers)}枚目`}
          itemLabel="カード"
          progressColor={domain.color}
          progressControl={(
            <SessionCounter
              index={index}
              total={deck.length}
              remaining={ringRemaining(deck.length, recordedAnswers)}
              position={ringPosition(index, deck.length, recordedAnswers)}
              max={poolSize}
              label={unit}
              className="h-11 w-full min-w-0 px-0 text-center text-xs no-underline"
              reached={Math.max(index, answeredIndexes.at(-1) ?? 0)}
              onResize={(size, { restart }) => {
                if (restart) {
                  // 答えたカードの記録と結果は残したまま、まだ答えていないカードを1枚目として数え直す。
                  const next = restartSessionCount(deck, answeredIndexes, index, buildDeck(params.ids, 0, params.preserveOrder), size)
                  receipts.clear()
                  setDeck(next.deck)
                  clearRecordedAnswers()
                  setLastAnswered(null)
                  moveToCard(0, {})
                } else {
                  setDeck((current) => growDeck(current, Math.max(index, answeredIndexes.at(-1) ?? 0) + 1, buildDeck(params.ids, size, params.preserveOrder), size))
                }
              }}
            />
          )}
          trailingActions={(
            <>
              <RevealAnswersToggle
                label="答え"
                toolbar
                onChange={(on) => setFlipped(on)}
              />
              <WordBookToggle domain="kokugoVocab" itemId={item.id} itemLabel={item.title} />
            </>
          )}
        />
      </RailSlot>

      <CardSwipeRegion
        index={index}
        itemId={deck[index]?.id}
        total={deck.length}
        answered={recordedAnswers}
        onIndexChange={moveToCard}
        vertical
      >
        <div
          key={item.id}
          onClick={() => !flipped && setFlipped(true)}
          className="animate-pop-in rounded-[2rem] bg-white p-5 shadow-card"
        >
          <KokugoVocabChips item={item} />

          <div className="mt-5 text-center">
            <p className="text-[11px] font-extrabold" style={{ color: domain.color }}>{domain.label}</p>
            {item.domain === 'kanjiWrite' || item.domain === 'kanjiRead' ? (
              <>
                <p className="mt-2 text-xs font-extrabold text-ink/50">
                  {item.domain === 'kanjiWrite' ? '線のカタカナを漢字で書くと？' : '線の漢字の読みは？'}
                </p>
                <KokugoMarkedSentence sentence={item.sentence} className="mt-3 text-left text-lg" />
              </>
            ) : (
              <>
                <KokugoVocabHeadword item={item} className="mt-2" />
                <p className="mt-3 text-xs font-extrabold text-ink/50">意味は？</p>
              </>
            )}
            {/* この語をいつ答えたか・次にいつ復習するか。英単語のカードと同じ並べ方。 */}
            <StudyReviewHistory entry={srs?.[item.id]} className="mt-3" />
          </div>

          {!flipped ? (
            <div
              className="mt-7 flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed py-9"
              style={{ borderColor: `${domain.color}55`, color: domain.color }}
            >
              <span className="text-sm font-extrabold">思い出してからタップ</span>
              <ArrowRight size={20} className="rotate-90" />
            </div>
          ) : (
            <div className="mt-6 space-y-3 animate-slide-up">
              {(item.domain === 'kanjiWrite' || item.domain === 'kanjiRead') && (
                <KokugoVocabHeadword item={item} className="text-center" />
              )}
              <KokugoVocabDetail item={item} />
            </div>
          )}
        </div>
      </CardSwipeRegion>

      {/* フッター操作。答えを開いたかに関わらず「まだ／覚えた」だけを置く。
          答えの出し入れは、上の目のボタンとカードのタップが受け持つ。 */}
      <FootSlot>
        <CardStudyFooter className="border-slate-100">
          {recordedAnswer === null && lastAnswered !== null && (
            <LastAnsweredReturn onOpen={() => moveToCard(lastAnswered)} />
          )}
          {recordedAnswer !== null && reselectable ? (
            // 答えたあと戻ってきたカード。いまの答えを示したまま、もう一方を押すと選び直せる。
            <StudyAnswerReselect remembered={recordedAnswer} onAnswer={answer} />
          ) : recordedAnswer !== null ? (
            <Button full size="lg" variant={recordedAnswer ? 'success' : 'danger'} disabled>
              {recordedAnswer ? '覚えた' : 'まだ'}（回答済み）
            </Button>
          ) : (
            // 答えを見ずに思い出せた日は、開かないまま答えて次のカードへ進める。
            <div className="grid grid-cols-2 gap-2">
              <Button variant="danger" size="lg" onClick={() => answer(false)}>
                まだ🤔
              </Button>
              <Button variant="success" size="lg" onClick={() => answer(true)}>
                覚えた👍
              </Button>
            </div>
          )}
        </CardStudyFooter>
      </FootSlot>
    </div>
  )
}
