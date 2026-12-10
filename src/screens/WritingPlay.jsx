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
  branchCompletion,
  branchRemainingSteps,
  branchTrailText,
  currentBranchNode,
  isWritingSegmentComplete,
  resolveBranchTrail,
  shuffledWritingSegmentCards,
  writingSegmentCards,
  writingSegmentNextCard,
  writingSegmentPositionResults,
  writingSegmentText,
  writingWordCountOf,
} from '../lib/writingBranch.js'
import { SpeakButton } from '../components/SpeakButton.jsx'
import { SpeechSettingsButton } from '../components/SpeechSettings.jsx'
import {
  Button,
  Card,
  Chip,
  IconButton,
  ProgressBar,
  cx,
} from '../components/ui.jsx'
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
  Sparkles,
  Target,
} from '../components/Icons.jsx'
import { wordBookRef } from '../lib/wordBooks.js'
import { useWordBookSlot, wordBookSlotButtonText, wordBookSlotLabel } from '../components/WordBookSlot.jsx'
import { MeaningText } from '../components/MeaningText.jsx'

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

function SaveGrammarButton({ grammarId, compact = false }) {
  const myGrammarList = useStore((s) => s.myGrammarList)
  const toggleMyGrammar = useStore((s) => s.toggleMyGrammar)
  const saved = myGrammarList.includes(grammarId)
  return (
    <button
      onClick={() => toggleMyGrammar(grammarId)}
      aria-pressed={saved}
      className={cx(
        'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl font-extrabold transition-transform active:scale-95',
        compact ? 'h-9 px-2.5 text-xs' : 'h-10 px-3 text-sm',
        saved
          ? 'bg-amber-100 text-amber-700'
          : 'border border-brand-200 bg-white text-brand-600',
      )}
    >
      {saved ? <BookmarkFilled size={16} /> : <Bookmark size={16} />}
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
        <div>
          <p className="font-display text-base font-extrabold text-ink">作文に出た単語</p>
          <p className="text-xs font-bold text-ink/45">単語帳に入れると、その冊で暗記・テストできます</p>
        </div>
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
      <div className="mt-3 flex flex-wrap gap-2">
        {wordItems.map((word) => <WrittenWordChip key={word.id} word={word} />)}
      </div>
    </>
  )
}

// はじめの画面：入試のお題と条件、進め方。
function WritingThemeBriefing({ exercise, level, mode, onBack, onStart, resume = false }) {
  return (
    <div className="flex h-full flex-col bg-paper">
      <header className="relative z-20 shrink-0 border-b border-brand-100 bg-white/92 px-3 pb-3 pt-2 backdrop-blur">
        <div className="flex items-center gap-2">
          <IconButton onClick={onBack} aria-label="お題の一覧へ戻る">
            <Close size={21} />
          </IconButton>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-extrabold text-ink/40">入試の自由英作文</p>
            <p className="truncate font-display text-sm font-extrabold text-ink">
              {exercise.emoji} {exercise.title}
            </p>
          </div>
          <SpeechSettingsButton compact />
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-4">
        <section className="overflow-hidden rounded-[1.8rem] bg-gradient-to-br from-slate-950 via-indigo-950 to-brand-800 p-5 text-white shadow-pop">
          <div className="flex items-start justify-between gap-3">
            <Chip className="bg-white/12 text-white">
              {level.emoji} {level.label}・{exercise.genre}
            </Chip>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-cyan-200">
              <Target size={22} />
            </span>
          </div>
          <p className="mt-3 text-xs font-bold leading-relaxed text-white/72">{exercise.scene}</p>
          <div className="mt-3 rounded-2xl border border-white/12 bg-white/8 px-3.5 py-3">
            <div className="flex items-start justify-between gap-2">
              <p className="font-serif text-[15px] font-semibold leading-relaxed text-white" data-writing-question>
                {exercise.question}
              </p>
              <SpeakButton text={exercise.question} size="sm" />
            </div>
          </div>
          <div className="mt-3 rounded-2xl bg-white/8 px-3.5 py-3">
            <p className="text-[10px] font-extrabold tracking-wide text-cyan-200">書くこと</p>
            <p className="mt-1 text-xs font-bold leading-relaxed text-white/80">{exercise.task}</p>
          </div>
        </section>

        <section className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
          <p className="font-display text-sm font-extrabold text-ink">進め方</p>
          <ol className="mt-2 space-y-1.5 text-xs font-bold leading-relaxed text-ink/68">
            <li>1. 書きたい内容の語句を候補から選ぶ</li>
            <li>2. 選んだ語句を含む語句カードを、正しい語順に並べる</li>
            <li>3. 次の候補は、それまでに選んだ語句に合わせて変わる。文章ができるまでくり返す</li>
          </ol>
        </section>

        <section className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-[10px] font-extrabold tracking-wide text-ink/38">採点で見られるところ</p>
          <div className="mt-2 space-y-1.5">
            {exercise.rubric.map((item) => (
              <div key={item} className="flex items-start gap-2 text-xs font-extrabold text-ink/70">
                <Check size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                {item}
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] font-bold text-ink/45">
            語数の目安：{exercise.wordRange[0]}〜{exercise.wordRange[1]}語
          </p>
        </section>
      </main>

      <div className="shrink-0 border-t border-brand-100 bg-white/94 p-4 backdrop-blur">
        <Button full size="lg" onClick={onStart}>
          {resume ? '作文の続きへ戻る' : '書き始める'}
          <ArrowRight size={18} />
        </Button>
        <p className="mt-2 text-center text-[10px] font-bold text-ink/35">
          {mode === 'guide'
            ? 'ヒントあり：候補の意味と、次のカードの頭文字を見ながら進みます'
            : 'チャレンジ：候補は英語だけ。行きづまったらヒントを出せます'}
        </p>
      </div>
    </div>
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
  // 選んだ候補の並び [{ nodeId, optionId }]。最後の1つは並べ替え中のこともある。
  const [trail, setTrail] = useState([])
  const [selected, setSelected] = useState(null)
  const [bank, setBank] = useState([])
  const [placed, setPlaced] = useState([])
  const [showHint, setShowHint] = useState(false)
  const [openedHintKey, setOpenedHintKey] = useState(null)
  const [finished, setFinished] = useState(false)

  const leave = () => {
    if (params.returnTo?.screen) {
      returnTo(params.returnTo.screen, params.returnTo.params ?? {})
      return
    }
    back()
  }

  const node = exercise ? currentBranchNode(exercise, trail) : null
  const completedResult = useMemo(
    () => (exercise && finished ? branchCompletion(exercise, trail) : null),
    [exercise, finished, trail],
  )

  if (!exercise) return <MissingWriting onBack={leave} />
  const level = getLevel(exercise.level)

  if (!started) {
    return (
      <WritingThemeBriefing
        exercise={exercise}
        level={level}
        mode={mode}
        onBack={leave}
        onStart={() => setStarted(true)}
        resume={trail.length > 0 || Boolean(selected)}
      />
    )
  }

  const reset = () => {
    setTrail([])
    setSelected(null)
    setBank([])
    setPlaced([])
    setShowHint(false)
    setOpenedHintKey(null)
    setFinished(false)
  }

  if (finished && completedResult) {
    const completion = completedResult
    const grammarItems = completion.grammarIds.map(getWritingGrammar).filter(Boolean)
    const allGrammarSaved = grammarItems.length > 0 && grammarItems.every((item) => myGrammarList.includes(item.id))
    const wordItems = essayStudyWords(completion.text, exercise.level)
    const [minWords, maxWords] = exercise.wordRange
    return (
      <div className="min-h-full bg-gradient-to-b from-indigo-950 via-brand-800 to-paper">
        <div className="px-4 pb-10 pt-3">
          <div className="flex items-center justify-between text-white">
            <IconButton onClick={leave} className="text-white active:bg-white/10" aria-label="お題へ戻る">
              <Close size={22} />
            </IconButton>
            <Chip className="bg-white/12 text-white">
              {level.emoji} {level.label}・{exercise.genre}
            </Chip>
            <SpeechSettingsButton compact inverse />
          </div>

          <div className="mt-4 text-center text-white">
            <div className="mx-auto flex h-20 w-20 animate-pop-in items-center justify-center rounded-[1.7rem] bg-emerald-400 text-4xl shadow-[0_18px_45px_-15px_rgba(52,211,153,0.8)]">
              ✓
            </div>
            <p className="mt-4 text-xs font-extrabold text-cyan-200">英作文の結果</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold">文章が完成！</h1>
            <p className="mt-1 text-sm font-bold text-white/65">選んだ語句と並べた語順が、ひとつの答案になりました</p>
          </div>

          <Card className="mt-6 overflow-hidden">
            <div className="border-b border-brand-100 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-extrabold text-ink/45">あなたの答案</p>
                  <h2 className="font-display text-lg font-extrabold text-ink">{exercise.title}</h2>
                </div>
                <SpeakButton text={completion.text} />
              </div>
            </div>
            <div className="p-5">
              <p className="font-serif text-[17px] font-semibold leading-[1.9] text-slate-800" data-writing-essay>
                {completion.text}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Chip color={level.color}>{completion.wordCount} words</Chip>
                <Chip color="#0ea5e9">
                  条件 {minWords}〜{maxWords}語
                </Chip>
                <Chip color="#8b5cf6">{mode === 'guide' ? 'ヒントあり' : 'チャレンジ'}</Chip>
              </div>
            </div>
          </Card>

          <Card className="mt-4 p-4">
            <p className="font-display text-base font-extrabold text-ink">採点で見られるところ</p>
            <div className="mt-3 space-y-2">
              {exercise.rubric.map((item) => (
                <div key={item} className="flex items-center gap-2.5 rounded-xl bg-emerald-50 px-3 py-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <Check size={14} />
                  </span>
                  <span className="text-sm font-extrabold text-emerald-900">{item}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="mt-4 p-4">
            <p className="font-display text-base font-extrabold text-ink">模範解答</p>
            <p className="text-xs font-bold text-ink/45">別の立場や理由を選ぶと、また別の答案になります</p>
            <div className="mt-3 space-y-2.5">
              {exercise.models.map((model) => (
                <div key={model} className="rounded-2xl border border-brand-100 bg-white p-3" data-writing-model>
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-serif text-[15px] leading-relaxed text-slate-800">{model}</p>
                    <SpeakButton text={model} size="sm" />
                  </div>
                  <p className="mt-1.5 text-[10px] font-extrabold text-ink/40">{writingWordCountOf(model)} words</p>
                </div>
              ))}
            </div>
          </Card>

          {wordItems.length > 0 && (
            <Card className="mt-4 p-4">
              <WrittenWordsBook wordItems={wordItems} />
            </Card>
          )}

          <Card className="mt-4 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-base font-extrabold text-ink">今回使った文法</p>
                <p className="text-xs font-bold text-ink/45">マイ文法に保存して、カードで反復</p>
              </div>
              <button
                onClick={() => addManyToMyGrammar(grammarItems.map((item) => item.id))}
                disabled={allGrammarSaved}
                className="shrink-0 rounded-xl bg-violet-100 px-3 py-2 text-xs font-extrabold text-violet-700 disabled:opacity-55"
              >
                {allGrammarSaved ? 'すべて保存済み' : 'すべて保存'}
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {grammarItems.map((grammar) => (
                <div key={grammar.id} className="flex items-center gap-3 rounded-2xl border border-brand-100 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm font-extrabold text-ink">{grammar.title}</p>
                    <p className="mt-0.5 truncate font-mono text-[11px] font-bold text-brand-600">{grammar.pattern}</p>
                  </div>
                  <SaveGrammarButton grammarId={grammar.id} compact />
                </div>
              ))}
            </div>
          </Card>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={reset}>
              <Refresh size={17} /> 別の選び方で
            </Button>
            <Button onClick={leave}>
              別のお題 <ArrowRight size={17} />
            </Button>
          </div>
          <button
            onClick={() => navigate('myGrammar')}
            className="mt-3 w-full rounded-2xl py-3 text-sm font-extrabold text-white/75 active:bg-white/10"
          >
            マイ文法を開く
          </button>
        </div>
      </div>
    )
  }

  if (!node) return <MissingWriting onBack={leave} />

  const done = resolveBranchTrail(exercise, trail).steps
  const draft = branchTrailText(exercise, trail)
  const targetCards = selected ? writingSegmentCards(selected.seg) : []
  const alternatives = selected?.alt ?? []
  const positionResults = selected ? writingSegmentPositionResults(placed, selected.seg, alternatives) : []
  const hasIncorrectPosition = positionResults.some((correct) => !correct)
  const segmentComplete = selected ? isWritingSegmentComplete(placed, selected.seg, alternatives) : false
  const previewText = segmentComplete ? `${draft} ${writingSegmentText(selected.seg)}`.trim() : draft
  const selectedGrammar = selected ? getWritingGrammar(selected.grammarId) : null
  const coachVisible = mode === 'guide' || showHint
  const nextCard = selected && !segmentComplete ? writingSegmentNextCard(placed, selected.seg, alternatives) : null
  const hintKey = nextCard ? `${trail.length}:${selected.id}:${nextCard.index}` : null
  const answerCardOpen = Boolean(hintKey) && openedHintKey === hintKey
  const [remainingMin] = branchRemainingSteps(exercise, node.id)
  const progressValue = (done.length + (segmentComplete ? 1 : selected ? 0.5 : 0)) / (done.length + remainingMin)
  const isLastStep = selected && selected.next === null

  const choose = (option) => {
    setSelected(option)
    setBank(shuffledWritingSegmentCards(option.seg, `${exercise.id}:${option.id}:${Date.now()}:${Math.random()}`))
    setPlaced([])
    setOpenedHintKey(null)
  }

  const clearArrangement = () => {
    setSelected(null)
    setBank([])
    setPlaced([])
    setOpenedHintKey(null)
  }

  const placeCard = (card) => {
    if (segmentComplete) return
    setBank((items) => items.filter((item) => item.id !== card.id))
    setPlaced((items) => [...items, card])
  }

  const returnCard = (card) => {
    if (segmentComplete) return
    setPlaced((items) => items.filter((item) => item.id !== card.id))
    setBank((items) => [...items, card])
  }

  const undo = () => {
    if (placed.length && !segmentComplete) {
      const last = placed.at(-1)
      setPlaced((items) => items.slice(0, -1))
      setBank((items) => [...items, last])
      return
    }
    if (selected) {
      clearArrangement()
      return
    }
    if (!trail.length) return
    setTrail((items) => items.slice(0, -1))
    setShowHint(false)
    setOpenedHintKey(null)
  }

  const advance = () => {
    if (!selected || !segmentComplete) return
    const nextTrail = [...trail, { nodeId: node.id, optionId: selected.id }]
    setTrail(nextTrail)
    setSelected(null)
    setBank([])
    setPlaced([])
    setShowHint(false)
    setOpenedHintKey(null)
    if (selected.next === null) {
      const result = branchCompletion(exercise, nextTrail)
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
      <header className="relative z-20 shrink-0 border-b border-brand-100 bg-white/92 px-3 pb-3 pt-2 backdrop-blur">
        <div className="flex items-center gap-2">
          <IconButton onClick={leave} aria-label="やめる">
            <Close size={21} />
          </IconButton>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate font-display text-sm font-extrabold text-ink">
                {exercise.emoji} {exercise.title}
              </p>
              <span className="shrink-0 text-[11px] font-extrabold text-ink/42">
                {done.length + 1}つ目の区切り
              </span>
            </div>
            <ProgressBar className="mt-1.5 h-2" value={Math.min(1, progressValue)} color={level.color} />
          </div>
          <SpeechSettingsButton compact />
          <button
            onClick={undo}
            disabled={!placed.length && !selected && !trail.length}
            className="flex h-10 w-10 items-center justify-center rounded-full text-brand-600 disabled:opacity-25"
            aria-label="ひとつ戻す"
          >
            <ChevronLeft size={20} />
          </button>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-4">
        <section className="mb-3 flex items-start gap-2.5 rounded-2xl bg-white px-3.5 py-3 shadow-sm">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm" style={{ background: `${level.color}18` }}>
            🎯
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-serif text-[13px] font-semibold leading-relaxed text-ink/80">{exercise.question}</p>
            <p className="mt-0.5 text-[11px] font-bold leading-relaxed text-ink/50">{exercise.task}</p>
          </div>
          <button
            onClick={() => setStarted(false)}
            className="shrink-0 rounded-xl bg-brand-50 px-2.5 py-2 text-[10px] font-extrabold text-brand-600"
          >
            お題
          </button>
        </section>

        <section className="rounded-[1.75rem] bg-gradient-to-br from-slate-950 via-indigo-950 to-brand-800 p-4 text-white shadow-card">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] font-extrabold tracking-[0.16em] text-cyan-200">あなたの答案</p>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold text-white/50">
                {writingWordCountOf(previewText)} / {exercise.wordRange[0]}〜{exercise.wordRange[1]} words
              </span>
              {previewText && <SpeakButton text={previewText} size="sm" />}
            </div>
          </div>
          {previewText ? (
            <p className="mt-2 min-h-16 font-serif text-[16px] font-semibold leading-[1.8] text-white" data-writing-draft>
              {previewText}
            </p>
          ) : (
            <div className="mt-2 flex min-h-16 items-center justify-center rounded-2xl border border-dashed border-white/20 bg-white/5 px-4 text-center text-sm font-bold text-white/45">
              語句を選んで並べると、ここに答案が育ちます
            </div>
          )}
          {done.length > 0 && (
            <div className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
              {done.map(({ node: item }, index) => (
                <span key={`${item.id}-${index}`} className="shrink-0 rounded-full bg-white/10 px-2 py-1 text-[10px] font-extrabold text-white/65">
                  ✓ {item.role}
                </span>
              ))}
            </div>
          )}
        </section>

        <section className="mt-4">
          <div className="flex items-start justify-between gap-3 px-1">
            <div>
              <span className="rounded-full px-2.5 py-1 text-[10px] font-extrabold text-white" style={{ background: level.color }}>
                {node.role}
              </span>
              <h1 className="mt-2 font-display text-xl font-extrabold leading-tight text-ink">
                {selected ? '語句カードを並べよう' : node.prompt}
              </h1>
              <p className="mt-1 text-xs font-bold text-ink/52">
                {selected
                  ? '正しい位置ならすぐ緑。赤いカードはタップして戻せます'
                  : '選んだ語句に合わせて、並べるカードと次の候補が変わります'}
              </p>
            </div>
            {mode === 'free' && !showHint && !segmentComplete && (
              <button
                onClick={() => setShowHint(true)}
                className="flex shrink-0 items-center gap-1 rounded-xl bg-amber-100 px-2.5 py-2 text-xs font-extrabold text-amber-700"
              >
                <Lightbulb size={14} /> ヒント
              </button>
            )}
          </div>

          {!selected ? (
            <div className="mt-3 space-y-2.5" data-writing-options>
              {node.options.map((option, index) => (
                <button
                  key={option.id}
                  onClick={() => choose(option)}
                  className="w-full rounded-2xl border-2 border-transparent bg-white p-3.5 text-left shadow-sm transition-all active:scale-[0.99] active:border-brand-300 active:bg-brand-50"
                  data-writing-option={option.id}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 font-display text-xs font-extrabold text-brand-600">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-base font-extrabold text-ink">{option.key.replace(/[[\]]/g, '')}</p>
                      {coachVisible && (
                        <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/60">{option.ja}</p>
                      )}
                    </div>
                    <ArrowRight size={17} className="ml-auto shrink-0 text-brand-300" />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-3 animate-slide-up">
              <div className="flex items-start justify-between gap-3 rounded-2xl bg-white px-3.5 py-3 shadow-sm">
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold tracking-wide text-ink/38">選んだ語句</p>
                  <p className="mt-0.5 font-display text-sm font-extrabold text-amber-700">{selected.key.replace(/[[\]]/g, '')}</p>
                  <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/65">{selected.ja}</p>
                </div>
                {!segmentComplete && (
                  <button onClick={clearArrangement} className="shrink-0 rounded-xl bg-brand-50 px-2.5 py-2 text-[11px] font-extrabold text-brand-600">
                    選び直す
                  </button>
                )}
              </div>

              {coachVisible && nextCard && (
                <div className="mt-3 rounded-2xl bg-cyan-50 px-3 py-2.5 text-cyan-950">
                  <div className="flex items-center justify-between gap-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-cyan-900">
                      <Sparkles size={14} />
                      {nextCard.correction ? `${nextCard.position}枚目を直す` : placed.length ? '次のカード' : '先頭のカード'}
                    </p>
                    <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-extrabold text-indigo-900 shadow-sm">
                      {answerCardOpen ? nextCard.word : nextCard.masked}
                    </span>
                  </div>
                  {!answerCardOpen && (
                    <button
                      onClick={() => setOpenedHintKey(hintKey)}
                      className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-cyan-800 shadow-sm active:scale-95"
                    >
                      <Eye size={14} /> どうしても分からないので答えを開く
                    </button>
                  )}
                </div>
              )}

              <div
                className={cx(
                  'mt-3 min-h-24 rounded-[1.5rem] border-2 bg-white p-3 transition-colors',
                  segmentComplete && 'border-emerald-400 bg-emerald-50',
                  !segmentComplete && hasIncorrectPosition && 'border-rose-300 bg-rose-50',
                  !segmentComplete && !hasIncorrectPosition && placed.length > 0 && 'border-emerald-300 bg-emerald-50/60',
                  !placed.length && 'border-dashed border-brand-200',
                )}
                data-writing-placed
              >
                <div className="mb-2 flex items-center justify-between gap-3 px-0.5">
                  <p className="text-[11px] font-extrabold text-ink/48">あなたの語順</p>
                  <span className="text-[10px] font-extrabold text-ink/35">{placed.length}/{targetCards.length}枚</span>
                </div>
                {placed.length ? (
                  <div className="flex flex-wrap gap-2">
                    {placed.map((card, index) => {
                      const correct = positionResults[index]
                      return (
                        <button
                          key={card.id}
                          onClick={() => returnCard(card)}
                          disabled={segmentComplete}
                          aria-label={`${index + 1}枚目 ${card.word}。${correct ? '正しい位置' : 'この位置ではありません'}${segmentComplete ? '' : '。タップして戻す'}`}
                          className={cx(
                            'inline-flex animate-pop-in items-center gap-1.5 rounded-xl border-2 px-3 py-2 font-display text-sm font-extrabold shadow-sm transition-all',
                            correct ? 'border-emerald-400 bg-emerald-100 text-emerald-900' : 'border-rose-300 bg-rose-50 text-rose-700',
                            !segmentComplete && 'active:scale-95',
                          )}
                        >
                          {card.word}
                          {correct ? <Check size={14} className="text-emerald-600" aria-hidden="true" /> : <Close size={14} className="text-rose-500" aria-hidden="true" />}
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="flex min-h-12 items-center justify-center px-4 text-center text-xs font-bold leading-relaxed text-ink/35">
                    下の語句カードを、先頭からタップしよう
                  </div>
                )}
              </div>

              {hasIncorrectPosition && (
                <div role="alert" className="mt-2 flex items-center gap-2 rounded-2xl bg-rose-100 px-3 py-2.5 text-xs font-extrabold text-rose-700">
                  <Close size={16} /> 赤いカードはその位置ではありません。タップして戻そう。
                </div>
              )}

              {!segmentComplete && (
                <div className="mt-3">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <p className="text-[11px] font-extrabold text-ink/48">語句カード</p>
                    <p className="text-[10px] font-bold text-ink/35">黄色は選んだ語句</p>
                  </div>
                  <div className="flex min-h-20 flex-wrap content-start gap-2 rounded-[1.5rem] bg-brand-100/65 p-3" data-writing-bank>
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
                </div>
              )}

              {segmentComplete && selectedGrammar && (
                <div className="mt-3 overflow-hidden rounded-[1.6rem] border border-amber-200 bg-amber-50 shadow-card">
                  <div className="flex items-center gap-3 border-b border-amber-200/70 bg-white/65 px-4 py-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-amber-950">
                      <Lightbulb size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-extrabold tracking-[0.12em] text-amber-700">この語順になる理由</p>
                      <h2 className="truncate font-display text-base font-extrabold text-ink">{selectedGrammar.title}</h2>
                    </div>
                    <SaveGrammarButton grammarId={selectedGrammar.id} compact />
                  </div>
                  <div className="p-4">
                    <div className="rounded-xl bg-amber-100/75 px-3 py-2 font-mono text-sm font-extrabold text-amber-900">
                      {selectedGrammar.pattern}
                    </div>
                    <div className="mt-3 space-y-2" data-writing-explanation>
                      <div className="rounded-xl bg-white/85 px-3 py-2.5">
                        <p className="text-[10px] font-extrabold text-amber-700">この区切りのポイント</p>
                        <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink/80">{selected.tip}</p>
                      </div>
                      <div className="rounded-xl bg-white/85 px-3 py-2.5">
                        <p className="text-[10px] font-extrabold text-amber-700">文法の説明</p>
                        <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink/80">{selectedGrammar.explanation}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <div className="shrink-0 border-t border-brand-100 bg-white/94 p-4 backdrop-blur">
        <Button full size="lg" disabled={!selected || !segmentComplete} onClick={advance}>
          {!selected
            ? '書きたい語句を選ぼう'
            : segmentComplete
              ? isLastStep ? '答案を完成する' : '次の語句を選ぶ'
              : bank.length > 0
                ? `あと${bank.length}枚を並べよう`
                : '赤いカードを直そう'}
          {segmentComplete ? <ArrowRight size={18} /> : <Check size={18} />}
        </Button>
      </div>
    </div>
  )
}
