import { useMemo, useState } from 'react'
import { useStore } from '../store/useStore.js'
import {
  WRITING_LEVEL_ORDER,
  getWritingExercise,
  getWritingGrammar,
} from '../data/writing.js'
import { getLevel } from '../data/levels.js'
import { ALL_WORDS } from '../data/vocab.js'
import {
  availableWritingExprs,
  availableWritingOptions,
  branchCompletion,
  composeWritingSteps,
  isWritingSegmentComplete,
  joinWritingText,
  resolveBranchTrail,
  writingPlan,
  writingSegmentNextCard,
  writingSegmentPositionResults,
  writingStepAlternativesInPlan,
  writingStepSegInPlan,
  writingStepStartCards,
  writingWordCountOf,
} from '../lib/writingBranch.js'
import { SpeakButton } from '../components/SpeakButton.jsx'
import { SpeechSettingsButton } from '../components/SpeechSettings.jsx'
import { Button, IconButton, ProgressBar, cx } from '../components/ui.jsx'
import {
  ArrowRight,
  Bookmark,
  BookmarkFilled,
  Check,
  ChevronLeft,
  Close,
  Eye,
  Lightbulb,
  Refresh,
} from '../components/Icons.jsx'
import { wordBookRef } from '../lib/wordBooks.js'
import { useWordBookSlot, wordBookSlotButtonText, wordBookSlotLabel } from '../components/WordBookSlot.jsx'
import { MeaningText } from '../components/MeaningText.jsx'

// テーマ別英作文の練習画面（2026-12-12 に作り直し。requests/2026-12-12-writing-compose-choices.json）。
// 1画面に選ぶことは1つ：お題と構成 → 区切りごとに 書き出し・表現 → 内容 → 並べる → 結果。
// 選んだ書き出しは先頭のカードとして並べる欄に置いた状態で始めるので、「先頭のカード」の頭文字は出さない。

function MissingWriting({ onBack }) {
  return (
    <div className="relative flex min-h-full flex-col items-center justify-center gap-4 px-8 text-center">
      <div className="absolute right-3 top-3">
        <SpeechSettingsButton compact />
      </div>
      <div className="text-5xl">🧭</div>
      <p className="font-display text-lg font-extrabold text-ink">
        お題を読み込めませんでした
      </p>
      <Button onClick={onBack}>お題へ戻る</Button>
    </div>
  )
}

function SaveGrammarButton({ grammarId }) {
  const myGrammarList = useStore((s) => s.myGrammarList)
  const toggleMyGrammar = useStore((s) => s.toggleMyGrammar)
  const saved = myGrammarList.includes(grammarId)
  return (
    <button
      onClick={() => toggleMyGrammar(grammarId)}
      aria-pressed={saved}
      className={cx(
        'inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-extrabold transition-transform active:scale-95',
        saved ? 'bg-amber-100 text-amber-700' : 'border border-brand-200 bg-white text-brand-600',
      )}
    >
      {saved ? <BookmarkFilled size={15} /> : <Bookmark size={15} />}
      {saved ? '保存済み' : 'マイ文法'}
    </button>
  )
}

// 作文に出た学習語（課題の級と1つ下の級の見出し語）を単語帳へ入れる。
const WORD_BY_SPELLING = new Map()
for (const word of ALL_WORDS) {
  const key = String(word.word ?? '').toLowerCase()
  if (key && !WORD_BY_SPELLING.has(key)) WORD_BY_SPELLING.set(key, word)
}

function essayStudyWords(text, level) {
  const rank = WRITING_LEVEL_ORDER.indexOf(level)
  const allowed = new Set(WRITING_LEVEL_ORDER.slice(Math.max(0, rank - 1), rank + 1))
  const found = []
  const seen = new Set()
  for (const raw of String(text).toLowerCase().match(/[a-z]+(?:-[a-z]+)*/g) ?? []) {
    const word = WORD_BY_SPELLING.get(raw) ?? (raw.endsWith('s') ? WORD_BY_SPELLING.get(raw.slice(0, -1)) : null)
    if (!word || seen.has(word.id) || !allowed.has(word.level)) continue
    seen.add(word.id)
    found.push(word)
  }
  return found.slice(0, 12)
}

function WrittenWordChip({ word }) {
  const wordBook = useWordBookSlot([wordBookRef(word.id)], { label: word.word })
  const saved = wordBook.inBook
  return (
    <button
      onClick={wordBook.press}
      aria-pressed={saved}
      aria-label={wordBookSlotLabel({ itemLabel: word.word, bookTitle: wordBook.bookTitle, inBook: saved })}
      className={cx(
        'rounded-xl border px-2.5 py-2 text-left',
        saved ? 'border-amber-300 bg-amber-50' : 'border-brand-100 bg-white',
      )}
    >
      <span className="flex items-center gap-1.5">
        <span className="font-display text-sm font-extrabold text-ink">{word.word}</span>
        {saved ? <BookmarkFilled size={14} className="text-amber-500" /> : <Bookmark size={14} className="text-ink/30" />}
      </span>
      <span className="mt-0.5 block max-w-36 truncate text-[10px] font-bold text-ink/45">
        <MeaningText>{word.meaning}</MeaningText>
      </span>
    </button>
  )
}

function WrittenWordsBook({ wordItems }) {
  const wordBook = useWordBookSlot(wordItems.map((item) => wordBookRef(item.id)), {
    label: `作文に出た${wordItems.length}語`,
  })
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-sm font-extrabold text-ink">作文に出た単語</p>
        <button
          onClick={wordBook.press}
          aria-pressed={wordBook.inBook}
          aria-label={wordBookSlotButtonText({ bookTitle: wordBook.bookTitle, inBook: wordBook.inBook, what: `作文に出た${wordItems.length}語を` })}
          data-writing-word-book
          className="shrink-0 rounded-xl bg-amber-100 px-3 py-2 text-xs font-extrabold text-amber-700"
        >
          {wordBook.inBook ? 'すべて単語帳から外す' : 'すべて単語帳へ'}
        </button>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {wordItems.map((word) => <WrittenWordChip key={word.id} word={word} />)}
      </div>
    </>
  )
}

// 画面の上の帯。閉じる・題名・進み具合・ひとつ戻る。
function PlayHeader({ exercise, level, value, label, onClose, onBack, backLabel }) {
  return (
    <header className="relative z-20 shrink-0 border-b border-brand-100 bg-white/92 px-3 pb-3 pt-2 backdrop-blur">
      <div className="flex items-center gap-2">
        <IconButton onClick={onClose} aria-label="お題の一覧へ戻る">
          <Close size={21} />
        </IconButton>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate font-display text-sm font-extrabold text-ink">
              {exercise.emoji} {exercise.title}
            </p>
            {label && <span className="shrink-0 text-[11px] font-extrabold text-ink/45">{label}</span>}
          </div>
          {value !== null && <ProgressBar className="mt-1.5" heightClassName="h-1.5" value={Math.min(1, value)} color={level.color} />}
        </div>
        <SpeechSettingsButton compact />
        {onBack && (
          <button
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-full text-brand-600"
            aria-label={backLabel}
          >
            <ChevronLeft size={20} />
          </button>
        )}
      </div>
    </header>
  )
}

// 選ぶ候補の1行。見出しと、その下の短い説明。
function ChoiceRow({ title, note, onClick, dataAttr }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-brand-100 bg-white px-4 py-3.5 text-left shadow-sm transition-all active:scale-[0.99] active:border-brand-300 active:bg-brand-50"
      {...dataAttr}
    >
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-extrabold leading-snug text-ink">{title}</span>
        {note && <span className="mt-1 block text-xs font-bold leading-relaxed text-ink/55">{note}</span>}
      </span>
      <ArrowRight size={17} className="shrink-0 text-brand-300" />
    </button>
  )
}

// はじめの画面：お題と、書く構成を選ぶ。
function WritingThemeBriefing({ exercise, onClose, onChoosePlan, onResume }) {
  return (
    <div className="flex h-full flex-col bg-paper">
      <PlayHeader exercise={exercise} level={getLevel(exercise.level)} value={null} onClose={onClose} />
      <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-4">
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-xs font-bold leading-relaxed text-ink/55">{exercise.scene}</p>
          <div className="mt-3 flex items-start justify-between gap-2">
            <p className="font-serif text-[15px] font-semibold leading-relaxed text-ink" data-writing-question>
              {exercise.question}
            </p>
            <SpeakButton text={exercise.question} size="sm" />
          </div>
          <p className="mt-3 text-xs font-bold leading-relaxed text-ink/70">{exercise.task}</p>
          <ul className="mt-2 space-y-1" data-writing-rubric>
            {exercise.rubric.map((item) => (
              <li key={item} className="flex items-start gap-1.5 text-[11px] font-bold leading-relaxed text-ink/55">
                <Check size={13} className="mt-0.5 shrink-0 text-emerald-600" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        {onResume && (
          <Button full size="lg" className="mt-4" onClick={onResume}>
            書きかけの答案へ戻る <ArrowRight size={18} />
          </Button>
        )}

        <section className="mt-5">
          <h1 className="px-1 font-display text-xl font-extrabold text-ink">どの構成で書く？</h1>
          <p className="mt-1 px-1 text-xs font-bold text-ink/50">
            {exercise.wordRange[0]}〜{exercise.wordRange[1]}語の答案を、区切りごとに組み立てます
          </p>
          <div className="mt-3 space-y-2.5" data-writing-plans>
            {exercise.plans.map((plan) => (
              <ChoiceRow
                key={plan.id}
                title={plan.label}
                note={plan.note}
                onClick={() => onChoosePlan(plan.id)}
                dataAttr={{ 'data-writing-plan': plan.id }}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

// 書いた答案（ここまでの区切り）。長くなったら枠の中で送って読む。
function DraftBox({ text, words, range }) {
  return (
    <section className="rounded-2xl bg-white px-4 py-3 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-extrabold text-ink/45">あなたの答案</p>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-extrabold text-ink/40">
            {words} / {range[0]}〜{range[1]}語
          </span>
          {text && <SpeakButton text={text} size="sm" />}
        </div>
      </div>
      {text ? (
        <p className="mt-1.5 max-h-28 overflow-y-auto font-serif text-[15px] font-semibold leading-relaxed text-ink" data-writing-draft data-return-scroll>
          {text}
        </p>
      ) : (
        <p className="mt-1.5 text-xs font-bold text-ink/35">選んで並べた英文が、ここにつながっていきます</p>
      )}
    </section>
  )
}

// 課題や進め方が変わったら、選んだ候補・並べたカードを持ち越さないように作り直す。
export function WritingPlayScreen() {
  const exerciseId = useStore((s) => s.params.exerciseId)
  const mode = useStore((s) => s.params.mode)
  return <WritingPlayBody key={`${exerciseId}:${mode}`} />
}

function WritingPlayBody() {
  const params = useStore((s) => s.params)
  const back = useStore((s) => s.back)
  const returnTo = useStore((s) => s.returnTo)
  const navigate = useStore((s) => s.navigate)
  const recordWritingCompletion = useStore((s) => s.recordWritingCompletion)
  const addManyToMyGrammar = useStore((s) => s.addManyToMyGrammar)
  const myGrammarList = useStore((s) => s.myGrammarList)

  const exercise = getWritingExercise(params.exerciseId)
  const mode = params.mode === 'free' ? 'free' : 'guide'
  const [started, setStarted] = useState(false)
  const [planId, setPlanId] = useState(null)
  // 選んだものの並び [{ nodeId, exprKey, optionId }]。
  const [trail, setTrail] = useState([])
  // 今の区切りで選んでいるところ：expr（書き出し）→ content（内容）→ arrange（並べる）。
  const [phase, setPhase] = useState('expr')
  const [expr, setExpr] = useState(null)
  const [option, setOption] = useState(null)
  const [placed, setPlaced] = useState([])
  const [bank, setBank] = useState([])
  const [showMeanings, setShowMeanings] = useState(false)
  const [hintKey, setHintKey] = useState(null)
  const [answerKey, setAnswerKey] = useState(null)
  const [finished, setFinished] = useState(false)

  const leave = () => {
    if (params.returnTo?.screen) {
      returnTo(params.returnTo.screen, params.returnTo.params ?? {})
      return
    }
    back()
  }

  const completedResult = useMemo(
    () => (exercise && finished ? branchCompletion(exercise, planId, trail) : null),
    [exercise, finished, planId, trail],
  )

  if (!exercise) return <MissingWriting onBack={leave} />
  const level = getLevel(exercise.level)

  const clearStep = () => {
    setPhase('expr')
    setExpr(null)
    setOption(null)
    setPlaced([])
    setBank([])
    setShowMeanings(false)
    setHintKey(null)
    setAnswerKey(null)
  }

  const reset = () => {
    setTrail([])
    clearStep()
    setFinished(false)
    setStarted(false)
    setPlanId(null)
  }

  if (!started) {
    const resumable = Boolean(planId) && (trail.length > 0 || phase !== 'expr')
    return (
      <WritingThemeBriefing
        exercise={exercise}
        onClose={leave}
        onResume={resumable ? () => setStarted(true) : null}
        onChoosePlan={(id) => {
          setPlanId(id)
          setTrail([])
          clearStep()
          setStarted(true)
        }}
      />
    )
  }

  if (finished && completedResult) {
    const completion = completedResult
    const grammarItems = completion.grammarIds.map(getWritingGrammar).filter(Boolean)
    const allGrammarSaved = grammarItems.length > 0 && grammarItems.every((item) => myGrammarList.includes(item.id))
    const wordItems = essayStudyWords(completion.text, exercise.level)
    const plan = writingPlan(exercise, planId)
    return (
      <div className="flex h-full flex-col bg-paper">
        <PlayHeader exercise={exercise} level={level} value={1} label="完成" onClose={leave} />
        <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-4">
          <section className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 font-display text-base font-extrabold text-emerald-700">
                <Check size={18} /> 答案が完成しました
              </p>
              <SpeakButton text={completion.text} size="sm" />
            </div>
            <p className="mt-2.5 font-serif text-[16px] font-semibold leading-[1.85] text-ink" data-writing-essay>
              {completion.text}
            </p>
            <p className="mt-2.5 text-[11px] font-extrabold text-ink/45">
              {completion.wordCount}語（条件 {exercise.wordRange[0]}〜{exercise.wordRange[1]}語）・{plan?.label}
            </p>
          </section>

          <details className="mt-3 rounded-2xl bg-white p-4 shadow-sm" data-writing-models>
            <summary className="cursor-pointer font-display text-sm font-extrabold text-ink">
              模範解答を見る（{exercise.models.length}つ）
            </summary>
            <div className="mt-3 space-y-2.5">
              {exercise.models.map((model) => (
                <div key={model} className="rounded-xl bg-paper p-3" data-writing-model>
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-serif text-[14px] leading-relaxed text-ink">{model}</p>
                    <SpeakButton text={model} size="sm" />
                  </div>
                  <p className="mt-1 text-[10px] font-extrabold text-ink/40">{writingWordCountOf(model)}語</p>
                </div>
              ))}
            </div>
          </details>

          <section className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-sm font-extrabold text-ink">使った文法・表現</p>
              <button
                onClick={() => addManyToMyGrammar(grammarItems.map((item) => item.id))}
                disabled={allGrammarSaved}
                className="shrink-0 rounded-xl bg-violet-100 px-3 py-2 text-xs font-extrabold text-violet-700 disabled:opacity-55"
              >
                {allGrammarSaved ? 'すべて保存済み' : 'すべてマイ文法へ'}
              </button>
            </div>
            <ul className="mt-2 divide-y divide-brand-50">
              {grammarItems.map((grammar) => (
                <li key={grammar.id} className="flex items-center gap-3 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold text-ink">{grammar.title}</p>
                    <p className="truncate font-mono text-[11px] font-bold text-brand-600">{grammar.pattern}</p>
                  </div>
                  <SaveGrammarButton grammarId={grammar.id} />
                </li>
              ))}
            </ul>
          </section>

          {wordItems.length > 0 && (
            <section className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
              <WrittenWordsBook wordItems={wordItems} />
            </section>
          )}

          <button
            onClick={() => navigate('myGrammar')}
            className="mt-3 w-full rounded-2xl py-3 text-sm font-extrabold text-brand-600 active:bg-brand-50"
          >
            マイ文法を開く
          </button>
        </main>
        <div className="shrink-0 border-t border-brand-100 bg-white/94 p-4 backdrop-blur">
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={reset}>
              <Refresh size={17} /> 別の構成で
            </Button>
            <Button onClick={leave}>
              別のお題 <ArrowRight size={17} />
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const plan = writingPlan(exercise, planId)
  const { steps, nextNodeId } = resolveBranchTrail(exercise, planId, trail)
  const node = nextNodeId ? exercise.nodes[nextNodeId] : null
  if (!plan || !node) return <MissingWriting onBack={leave} />

  const total = plan.slots.length
  const exprs = availableWritingExprs(node, steps.at(-1))
  const options = availableWritingOptions(node, plan)
  const draft = composeWritingSteps(steps, { finish: false })
  // 文を終える区切りは、最後のカードに "." が付く（語順が1つに決まる）。
  const seg = expr && option ? writingStepSegInPlan(exercise, plan, steps.length, expr, option) : ''
  const alternatives = expr && option ? writingStepAlternativesInPlan(exercise, plan, steps.length, expr, option) : []
  const positionResults = seg ? writingSegmentPositionResults(placed, seg, alternatives) : []
  const hasIncorrectPosition = positionResults.some((correct) => !correct)
  const segmentComplete = seg ? isWritingSegmentComplete(placed, seg, alternatives) : false
  const placedText = placed.map((card) => card.word).join(' ')
  const shownText = phase === 'arrange' ? joinWritingText(draft, placedText, expr?.join ?? '') : draft
  const nextCard = seg && !segmentComplete ? writingSegmentNextCard(placed, seg, alternatives) : null
  const stepKey = nextCard ? `${trail.length}:${option?.id}:${expr?.key}:${nextCard.index}` : null
  const isLastStep = steps.length + 1 === total
  const progressValue = (steps.length + (segmentComplete ? 1 : phase === 'arrange' ? 0.6 : phase === 'content' ? 0.3 : 0)) / total
  const grammar = expr ? getWritingGrammar(expr.grammarId) : null
  const optionGrammar = option?.grammarId && option.grammarId !== expr?.grammarId ? getWritingGrammar(option.grammarId) : null

  const chooseExpr = (item) => {
    setExpr(item)
    setPhase('content')
  }

  const chooseOption = (item) => {
    const nextSeg = writingStepSegInPlan(exercise, plan, steps.length, expr, item)
    const start = writingStepStartCards(nextSeg, `${exercise.id}:${item.id}:${expr.key}:${Date.now()}:${Math.random()}`)
    setOption(item)
    setPlaced(start.placed)
    setBank(start.bank)
    setHintKey(null)
    setAnswerKey(null)
    setPhase('arrange')
  }

  const placeCard = (card) => {
    if (segmentComplete) return
    setBank((items) => items.filter((item) => item.id !== card.id))
    setPlaced((items) => [...items, card])
  }

  const returnCard = (card) => {
    if (segmentComplete || card.locked) return
    setPlaced((items) => items.filter((item) => item.id !== card.id))
    setBank((items) => [...items, card])
  }

  // ひとつ戻る：並べたカード → 内容を選び直す → 書き出しを選び直す → 前の区切り → お題と構成。
  const goBack = () => {
    if (phase === 'arrange') {
      const last = placed.at(-1)
      if (!segmentComplete && last && !last.locked) {
        returnCard(last)
        return
      }
      setOption(null)
      setPlaced([])
      setBank([])
      setPhase('content')
      return
    }
    if (phase === 'content') {
      setExpr(null)
      setPhase('expr')
      return
    }
    if (trail.length) {
      setTrail((items) => items.slice(0, -1))
      clearStep()
      return
    }
    setStarted(false)
  }

  const advance = () => {
    if (!segmentComplete) return
    const nextTrail = [...trail, { nodeId: node.id, exprKey: expr.key, optionId: option.id }]
    setTrail(nextTrail)
    clearStep()
    if (isLastStep) {
      const result = branchCompletion(exercise, planId, nextTrail)
      recordWritingCompletion({
        exerciseId: exercise.id,
        text: result.text,
        mode,
        wordCount: result.wordCount,
        grammarIds: result.grammarIds,
      })
      setFinished(true)
    }
  }

  return (
    <div className="flex h-full flex-col bg-paper">
      <PlayHeader
        exercise={exercise}
        level={level}
        value={progressValue}
        label={`${steps.length + 1} / ${total}`}
        onClose={leave}
        onBack={goBack}
        backLabel="ひとつ戻る"
      />

      <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-3">
        <DraftBox text={shownText} words={writingWordCountOf(shownText)} range={exercise.wordRange} />

        <div className="mt-4 px-1">
          <span className="rounded-full px-2.5 py-1 text-[11px] font-extrabold text-white" style={{ background: level.color }} data-writing-role>
            {node.role}
          </span>
        </div>

        {phase === 'expr' && (
          <section className="mt-2">
            <h1 className="px-1 font-display text-xl font-extrabold leading-tight text-ink">{node.exprPrompt}</h1>
            <div className="mt-3 space-y-2.5" data-writing-exprs>
              {exprs.map((item) => (
                <ChoiceRow
                  key={item.key}
                  title={item.label}
                  note={item.note}
                  onClick={() => chooseExpr(item)}
                  dataAttr={{ 'data-writing-expr': item.key }}
                />
              ))}
            </div>
          </section>
        )}

        {phase === 'content' && expr && (
          <section className="mt-2">
            <h1 className="px-1 font-display text-xl font-extrabold leading-tight text-ink">{node.prompt}</h1>
            <p className="mt-1 px-1 text-xs font-bold text-ink/50">
              書き出し：<span className="font-display font-extrabold text-brand-700" data-writing-chosen-expr>{expr.label}</span>
            </p>
            <div className="mt-3 space-y-2.5" data-writing-options>
              {options.map((item) => (
                <ChoiceRow
                  key={item.id}
                  title={item.key.replace(/[[\]]/g, '')}
                  note={mode === 'guide' || showMeanings ? item.ja : null}
                  onClick={() => chooseOption(item)}
                  dataAttr={{ 'data-writing-option': item.id }}
                />
              ))}
            </div>
            {mode === 'free' && !showMeanings && (
              <button
                onClick={() => setShowMeanings(true)}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-3 py-2 text-xs font-extrabold text-amber-700"
              >
                <Lightbulb size={14} /> 意味を見る
              </button>
            )}
          </section>
        )}

        {phase === 'arrange' && expr && option && (
          <section className="mt-2">
            <h1 className="px-1 font-display text-xl font-extrabold leading-tight text-ink">
              {segmentComplete ? 'できました' : '続きを並べよう'}
            </h1>
            <p className="mt-1 px-1 text-xs font-bold text-ink/50">
              {segmentComplete
                ? 'この語順になる理由を読んでから次へ'
                : '選んだ書き出しは置いてあります。正しい位置ならすぐ緑、赤いカードは押して戻せます'}
            </p>

            <div
              className={cx(
                'mt-3 min-h-20 rounded-2xl border-2 bg-white p-3 transition-colors',
                segmentComplete && 'border-emerald-400 bg-emerald-50',
                !segmentComplete && hasIncorrectPosition && 'border-rose-300 bg-rose-50',
                !segmentComplete && !hasIncorrectPosition && 'border-dashed border-brand-200',
              )}
              data-writing-placed
            >
              <div className="flex flex-wrap gap-2">
                {placed.map((card, index) => {
                  const correct = positionResults[index]
                  return (
                    <button
                      key={card.id}
                      onClick={() => returnCard(card)}
                      disabled={segmentComplete || card.locked}
                      data-writing-locked={card.locked ? '' : undefined}
                      aria-label={`${index + 1}枚目 ${card.word}。${card.locked ? '選んだ書き出し' : correct ? '正しい位置' : 'この位置ではありません'}`}
                      className={cx(
                        'inline-flex items-center gap-1 rounded-xl border-2 px-3 py-2 font-display text-sm font-extrabold shadow-sm transition-all',
                        card.locked
                          ? 'border-brand-300 bg-brand-100 text-brand-800'
                          : correct
                            ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                            : 'border-rose-300 bg-rose-50 text-rose-700',
                        !segmentComplete && !card.locked && 'active:scale-95',
                      )}
                    >
                      {card.word}
                      {!card.locked && (correct ? <Check size={13} className="text-emerald-600" aria-hidden="true" /> : <Close size={13} className="text-rose-500" aria-hidden="true" />)}
                    </button>
                  )
                })}
              </div>
            </div>

            {hasIncorrectPosition && (
              <p role="alert" className="mt-2 rounded-xl bg-rose-100 px-3 py-2 text-xs font-extrabold text-rose-700">
                赤いカードはその位置ではありません。押して戻そう。
              </p>
            )}

            {!segmentComplete && (
              <>
                <div className="mt-3 flex min-h-16 flex-wrap content-start gap-2 rounded-2xl bg-brand-100/60 p-3" data-writing-bank>
                  {bank.map((card) => (
                    <button
                      key={card.id}
                      onClick={() => placeCard(card)}
                      aria-label={`${card.word}を次に置く`}
                      className={cx(
                        'rounded-xl border px-3 py-2 font-display text-sm font-extrabold shadow-[0_3px_8px_-4px_rgba(30,27,75,0.45)] transition-transform active:scale-95',
                        card.key ? 'border-amber-300 bg-amber-100 text-amber-900' : 'border-white bg-white text-ink',
                      )}
                    >
                      {card.word}
                    </button>
                  ))}
                </div>
                {nextCard && (
                  <div className="mt-3 flex flex-wrap items-center gap-2" data-writing-hint>
                    {hintKey === stepKey ? (
                      <>
                        <span className="rounded-lg bg-white px-2.5 py-1.5 font-mono text-xs font-extrabold text-indigo-900 shadow-sm">
                          {nextCard.correction ? `${nextCard.position}枚目：` : '次：'}
                          {answerKey === stepKey ? nextCard.word : nextCard.masked}
                        </span>
                        {answerKey !== stepKey && (
                          <button
                            onClick={() => setAnswerKey(stepKey)}
                            className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-cyan-800 shadow-sm"
                          >
                            <Eye size={14} /> 答えを開く
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        onClick={() => setHintKey(stepKey)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-3 py-2 text-xs font-extrabold text-amber-700"
                      >
                        <Lightbulb size={14} /> ヒント
                      </button>
                    )}
                  </div>
                )}
              </>
            )}

            {segmentComplete && (
              <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5" data-writing-explanation>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold text-amber-700">選んだ書き出し</p>
                    <p className="font-display text-sm font-extrabold text-ink">{expr.label}</p>
                    <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/70">{expr.note}</p>
                  </div>
                  {grammar && <SaveGrammarButton grammarId={grammar.id} />}
                </div>
                <p className="mt-2.5 border-t border-amber-200/70 pt-2.5 text-sm font-bold leading-relaxed text-ink/80">
                  {option.tip}
                </p>
                {optionGrammar && (
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <p className="min-w-0 text-[11px] font-bold text-ink/55">
                      {optionGrammar.title}：<span className="font-mono text-brand-600">{optionGrammar.pattern}</span>
                    </p>
                    <SaveGrammarButton grammarId={optionGrammar.id} />
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      {phase === 'arrange' && (
        <div className="shrink-0 border-t border-brand-100 bg-white/94 p-4 backdrop-blur">
          <Button full size="lg" disabled={!segmentComplete} onClick={advance}>
            {segmentComplete
              ? isLastStep ? '答案を完成する' : '次の区切りへ'
              : bank.length > 0
                ? `あと${bank.length}枚`
                : '赤いカードを直そう'}
            {segmentComplete && <ArrowRight size={18} />}
          </Button>
        </div>
      )}
    </div>
  )
}
