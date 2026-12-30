import { useEffect, useMemo, useState } from 'react'
import { useSessionItems, useSessionRef, useSessionState } from '../lib/useSessionResume.js'
import { useStore } from '../store/useStore.js'
import {
  practiceKindLabel,
  PRACTICE_LEVELS,
  SUBJECTS,
  bookMeta,
  getSubjectQuestion,
  getSubjectUnit,
  pickSubjectPractice,
  practicePool,
} from '../data/subjects/index.js'
import {
  SUBJECT_PRACTICE_RESULTS,
  arrangeTileOrder,
  arrangeTileTexts,
  checkSubjectPractice,
  formatNumberAnswer,
  gradeArrange,
  latestSubjectPractice,
  pressNumberKey,
} from '../lib/subjectPractice.js'
import { SUBJECT_DIAGNOSTIC_VERDICTS, readSubjectDiagnosticScope, summarizeSubjectDiagnosticRound } from '../lib/subjectDiagnostic.js'
import { limitQuizChoices, shuffledOrderItems, UNKNOWN_CHOICE_ID } from '../lib/quizChoices.js'
import { answeredQuizIndexes, growDeck, restartSessionCount } from '../lib/session.js'
import { UnknownChoiceButton } from '../components/UnknownChoiceButton.jsx'
import { ChoiceExplanations } from '../components/ChoiceExplanations.jsx'
import { SubjectFigure } from '../components/SubjectFigure.jsx'
import { SubjectText } from '../components/SubjectText.jsx'
import { WordBookToggle } from '../components/WordListSheet.jsx'
import { Button, Chip, cx } from '../components/ui.jsx'
import { ArrowRight, BookOpen, Check, Close, Refresh } from '../components/Icons.jsx'
import { SessionCounter, useCarriedAnswers, useSessionSize } from '../components/SessionSize.jsx'
import { StudyMixEmptyNotice, currentStudyMixShare, useStudyMixRebuild } from '../components/StudyMix.jsx'
import { QuestionSessionControls, useIndexedSessionState } from '../components/QuestionSessionControls.jsx'
import { playResultSound } from '../lib/soundEffects.js'
import { CompletionSound } from '../components/CompletionSound.jsx'
import { ExamReference } from '../components/ExamReference.jsx'
import { SUBJECT_REFERENCE_RANGES } from '../data/exam-references/subjects.js'
import { expandReferenceRanges } from '../lib/examReferences.js'

const REFERENCES = expandReferenceRanges(SUBJECT_REFERENCE_RANGES, '-q')

// 社会・理科の演習。選ぶ（3択＋わからない）・数を入れる（数字キー）・並べる（順に押す）・文で書く（書いてから模範解答と
// 採点の観点を見て、観点ごとに自分で採点する）の4つの形。中学理科の文で書く問題は、札を並べて文にする（question.arrange）。
// 開き方：1つの単元（unitId、段階 level）・冊（bookId、mixed で単元を混ぜる）・選んだ問題（ids）・実力診断の1区切り（ids と、診断の範囲 diagnostic）。
// 出題の順は、問題ごとの結果（contentQuizResults の social-practice / science-practice）から全教材共通の決まりで組む。
// 答え合わせのあとは、正解・この問題の解説・出した選択肢すべての説明（計算は解き方、並べる問題は順の理由）を見せる。

const ALL_QUESTIONS = 9999 // 在庫数を数えるための十分大きな上限

const NUMBER_KEYS = Object.freeze(['7', '8', '9', '4', '5', '6', '1', '2', '3', 'minus', '0', '.'])
const KEY_LABELS = Object.freeze({ minus: '−', '.': '．' })

function NumberPad({ value, onChange, unit }) {
  return (
    <div className="space-y-2" data-subject-number-pad>
      <div className="flex min-h-12 items-center justify-end gap-1 rounded-2xl bg-white px-4 py-2 ring-2 ring-emerald-300" aria-live="polite">
        <span className="font-display text-2xl font-extrabold tabular-nums text-ink" data-subject-number-value>
          {value || <span className="text-ink/25">数を入れる</span>}
        </span>
        {unit && <span className="text-sm font-extrabold text-ink/55">{unit}</span>}
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        <div className="col-span-3 grid grid-cols-3 gap-1.5">
          {NUMBER_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onChange(pressNumberKey(value, key))}
              className="min-h-11 rounded-xl bg-white font-display text-lg font-extrabold text-ink shadow-sm active:bg-emerald-50"
              aria-label={key === 'minus' ? '符号を入れかえる' : key === '.' ? '小数点' : key}
              data-subject-number-key={key}
            >
              {KEY_LABELS[key] ?? key}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onChange(pressNumberKey(value, 'back'))}
          className="min-h-11 rounded-xl bg-slate-100 text-sm font-extrabold text-ink/70 active:bg-slate-200"
          aria-label="1字消す"
          data-subject-number-key="back"
        >
          ⌫
        </button>
      </div>
    </div>
  )
}

function OrderBoard({ question, order, onChange, disabled }) {
  const shuffled = useMemo(() => shuffledOrderItems(question.items, question.id), [question])
  const remaining = shuffled.filter((item) => !order.includes(item))
  return (
    <div className="space-y-3" data-subject-order-board>
      <ol className="space-y-1.5" aria-label="並べた順">
        {question.items.map((_, position) => {
          const item = order[position]
          return (
            <li key={position}>
              <button
                type="button"
                disabled={disabled || !item}
                onClick={() => onChange(order.filter((entry) => entry !== item))}
                className={cx(
                  'flex min-h-11 w-full items-center gap-2 rounded-xl border-2 px-3 py-2 text-left text-sm font-bold leading-relaxed',
                  item ? 'border-emerald-300 bg-white text-ink' : 'border-dashed border-slate-300 bg-paper text-ink/30',
                )}
                aria-label={item ? `${position + 1}番目：${item}（押すと外す）` : `${position + 1}番目は空き`}
                data-subject-order-slot={position + 1}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-extrabold text-emerald-800">
                  {position + 1}
                </span>
                <span className="min-w-0 flex-1">{item ? <SubjectText>{item}</SubjectText> : '下から選ぶ'}</span>
              </button>
            </li>
          )
        })}
      </ol>
      {remaining.length > 0 && (
        <div className="space-y-1.5" aria-label="並べるもの">
          {remaining.map((item) => (
            <button
              key={item}
              type="button"
              disabled={disabled}
              onClick={() => onChange([...order, item])}
              className="flex min-h-11 w-full items-center rounded-xl bg-white px-3 py-2 text-left text-sm font-bold leading-relaxed text-ink shadow-sm active:bg-emerald-50"
              data-subject-order-item={item}
            >
              <SubjectText>{item}</SubjectText>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// 文で書く問題の答える欄。書く → 模範解答と見比べる（書いた答えは残す）→ 観点ごとに「書けた／書けていない」を選ぶ。
function WrittenBoard({ question, draft, onChange, record }) {
  const text = record ? (record.response?.text ?? '') : draft.text
  const revealed = Boolean(record) || draft.revealed
  const checks = record ? (record.response?.checks ?? []) : draft.checks
  return (
    <div className="space-y-3" data-subject-written-board>
      <label className="block">
        <span className="px-1 text-[11px] font-extrabold text-ink/50">あなたの答え</span>
        <textarea
          value={text}
          readOnly={revealed}
          onChange={(event) => onChange({ ...draft, text: event.target.value })}
          rows={4}
          placeholder="ここに文で書く"
          className={cx(
            'mt-1 block w-full resize-none rounded-2xl border-2 px-3 py-2.5 text-sm font-bold leading-relaxed text-ink outline-none',
            revealed ? 'border-slate-200 bg-paper' : 'border-emerald-300 bg-white focus:border-emerald-500',
          )}
          data-subject-written-input
        />
        <span className="mt-0.5 block px-1 text-right text-[10px] font-bold text-ink/40">{`${[...text].length}字`}</span>
      </label>
      {revealed && (
        <section className="rounded-2xl bg-white p-4 shadow-card" data-subject-written-model>
          <p className="text-[10px] font-extrabold text-emerald-600">模範解答</p>
          <p className="mt-0.5 text-sm font-extrabold leading-relaxed text-emerald-900"><SubjectText>{question.model}</SubjectText></p>
          <p className="mt-3 text-[11px] font-extrabold text-ink/55">{record ? '採点の観点' : '採点の観点（自分の答えに入っているか選ぶ）'}</p>
          <ol className="mt-1.5 space-y-2">
            {question.rubric.map(([point, note], pointIndex) => {
              const value = checks[pointIndex]
              const choose = (next) => {
                if (record) return
                const nextChecks = [...draft.checks]
                nextChecks[pointIndex] = next
                onChange({ ...draft, checks: nextChecks })
              }
              return (
                <li key={pointIndex} className="rounded-xl bg-paper px-3 py-2.5" data-subject-written-point={pointIndex + 1}>
                  <p className="text-sm font-extrabold leading-relaxed text-ink"><SubjectText>{point}</SubjectText></p>
                  <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/60"><SubjectText>{note}</SubjectText></p>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {[[true, '書けた'], [false, '書けていない']].map(([option, label]) => (
                      <button
                        key={label}
                        type="button"
                        disabled={Boolean(record)}
                        aria-pressed={value === option}
                        onClick={() => choose(option)}
                        className={cx(
                          'min-h-10 rounded-lg border-2 px-2 text-xs font-extrabold',
                          value === option
                            ? option ? 'border-emerald-400 bg-correct-soft text-emerald-900' : 'border-rose-300 bg-wrong-soft text-rose-900'
                            : 'border-transparent bg-white text-ink/55',
                        )}
                        data-subject-written-check={option ? 'yes' : 'no'}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      )}
    </div>
  )
}

// 要点を読み直す単元の行。押すと単元の要点を開く。verdict は実力診断の出来（弱点・あやふや）。
// 札を並べて文にする問題（中学理科の文で書く問題）の答える欄。札を押すと上の文につながり、並べた札を押すと外れる。
// 外した所には印が残り、次に押した札がそこに入る（requests/2026-12-30-science-written-arrange-prototype.json）。
function ArrangeBoard({ question, draft, onChange, record }) {
  const texts = arrangeTileTexts(question)
  const size = question.arrange.tiles.length
  const placed = record ? (Array.isArray(record.response) ? record.response : []) : draft.placed
  const caret = record ? -1 : draft.caret
  const bank = arrangeTileOrder(question).filter((tile) => !placed.includes(tile))
  const mark = <li key="caret" aria-hidden="true" className="h-8 w-1 rounded-full bg-amber-500" data-subject-arrange-caret />
  return (
    <div className="space-y-3" data-subject-arrange-board>
      <section className={cx('min-h-28 rounded-2xl border-2 bg-white px-3 py-2.5', record ? 'border-slate-200' : 'border-emerald-300')}>
        <div className="flex min-h-11 items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-ink/55">あなたの答え</p>
          {!record && (
            <button
              type="button"
              disabled={!placed.length}
              onClick={() => onChange({ placed: [], caret: 0 })}
              className="min-h-11 px-2 text-xs font-extrabold text-emerald-700 disabled:text-ink/35"
              data-subject-arrange-clear
            >
              全部外す
            </button>
          )}
        </div>
        <ol className="flex flex-wrap items-center gap-x-1 gap-y-1.5" aria-label="並べた札">
          {placed.flatMap((tile, position) => [
            ...(position === caret ? [mark] : []),
            <li key={tile} className="min-w-0 max-w-full">
              <button
                type="button"
                disabled={Boolean(record)}
                onClick={() => onChange({ placed: placed.filter((entry) => entry !== tile), caret: position })}
                aria-label={record ? `${texts[tile]}${tile >= size ? '（使わない札）' : ''}` : `${texts[tile]}（押すと外す）`}
                className={cx(
                  'min-h-11 max-w-full rounded-xl px-2.5 py-1.5 text-left text-sm font-bold leading-relaxed text-ink',
                  record && tile >= size ? 'bg-wrong-soft line-through decoration-rose-600' : 'bg-emerald-100',
                )}
                data-subject-arrange-placed={tile}
              >
                <SubjectText>{texts[tile]}</SubjectText>
              </button>
            </li>,
          ])}
          {caret === placed.length && mark}
          {!placed.length && <li className="text-sm font-bold text-ink/55">{record ? '札を並べていない' : '下の札を順に押すと、ここで文になる'}</li>}
        </ol>
      </section>
      {!record && (
        <>
          <p className="px-1 text-xs font-bold leading-relaxed text-ink/60">
            {`使わない札が${question.arrange.extras.length}枚まじっている。並べた札を押すと外れ、次の札はその場所に入る。`}
          </p>
          <div className="flex flex-wrap gap-2" aria-label="札">
            {bank.map((tile) => (
              <button
                key={tile}
                type="button"
                onClick={() => {
                  const next = [...placed.slice(0, caret), tile, ...placed.slice(caret)]
                  // 使う札の数だけ並んだら、続きは文の終わりに足す
                  onChange({ placed: next, caret: next.length >= size ? next.length : caret + 1 })
                }}
                className="min-h-11 max-w-full rounded-xl bg-white px-2.5 py-1.5 text-left text-sm font-bold leading-relaxed text-ink shadow-sm active:bg-emerald-50"
                data-subject-arrange-tile={tile}
              >
                <SubjectText>{texts[tile]}</SubjectText>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// 札を並べて文にする問題の答え合わせ：どこがちがうか（結果の下）と、模範解答・観点・使わない札の理由。
function ArrangeFeedback({ question, record }) {
  const unknown = record.response === UNKNOWN_CHOICE_ID
  const { extraCount, missing } = gradeArrange(question, record.response)
  if (record.result === 'correct') return null
  return (
    <div className="mt-2 space-y-1 text-sm font-bold leading-relaxed text-ink/75" data-subject-arrange-feedback>
      {!unknown && extraCount > 0 && <p>{`使わない札が${extraCount}枚入っている。`}</p>}
      {!unknown && missing.length > 0 && <p><SubjectText>{`足りない札：${missing.map((text) => `「${text}」`).join('')}`}</SubjectText></p>}
      {!unknown && !extraCount && !missing.length && <p>札は全部合っている。並べる順がちがう。</p>}
      <p><SubjectText>{question.arrange.hint}</SubjectText></p>
    </div>
  )
}

function ArrangeAnswer({ question, record }) {
  const { points } = gradeArrange(question, record.response)
  const otherOrder = record.result === 'correct' && Array.isArray(record.response) && record.response.some((tile, index) => tile !== index)
  return (
    <>
      <section className="rounded-2xl bg-white p-4 shadow-card" data-subject-arrange-model>
        <p className="text-xs font-extrabold text-emerald-700">模範解答</p>
        <p className="mt-0.5 text-sm font-extrabold leading-relaxed text-emerald-900"><SubjectText>{question.model}</SubjectText></p>
        {otherOrder && <p className="mt-1 text-xs font-bold leading-relaxed text-ink/60">あなたの並べ方でも、同じ意味の正しい文になる。</p>}
        <p className="mt-3 text-xs font-extrabold text-ink/55">採点の観点</p>
        <ul className="mt-1 space-y-1.5">
          {question.rubric.map(([point], index) => (
            <li key={point} className="flex gap-2 text-sm font-bold leading-relaxed text-ink" data-subject-arrange-point={points[index] ? 'yes' : 'no'}>
              <span className={cx('shrink-0 font-extrabold', points[index] ? 'text-emerald-700' : 'text-rose-700')}>{points[index] ? '○ できた' : '× まだ'}</span>
              <span className="min-w-0"><SubjectText>{point}</SubjectText></span>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl bg-white p-4 shadow-card" data-subject-arrange-extras>
        <p className="text-xs font-extrabold text-emerald-700">使わない札の理由</p>
        <ul className="mt-1.5 space-y-2.5">
          {question.arrange.extras.map(([text, reason]) => (
            <li key={text} className="leading-relaxed">
              <p className="text-sm font-extrabold text-ink"><SubjectText>{text}</SubjectText></p>
              <p className="text-sm font-bold text-ink/70"><SubjectText>{reason}</SubjectText></p>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

function ReviewUnitButton({ meta, subject, unit, verdict = null }) {
  const navigate = useStore((state) => state.navigate)
  return (
    <button
      type="button"
      onClick={() => navigate(meta.screens.unit, { unitId: unit.id })}
      className={cx(
        'flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition-transform active:scale-[0.98]',
        verdict === 'unsure' ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-rose-200 bg-rose-50 text-rose-800',
      )}
      data-subject-review-unit={unit.id}
      data-verdict={verdict ?? undefined}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-extrabold"><SubjectText>{unit.title}</SubjectText></span>
        <span className="block text-[11px] font-bold opacity-75">
          {`${verdict ? `${SUBJECT_DIAGNOSTIC_VERDICTS[verdict]}・` : ''}${bookMeta(subject, unit.book)?.label}・要点と重要語句`}
        </span>
      </span>
      <BookOpen size={18} />
    </button>
  )
}

// 実力診断の1区切りの終わり。すすめる単元は診断の判定で決め、結果の画面の弱点・あやふやとそろえる。
function DiagnosticRoundUnits({ meta, subject, scopeId, questionIds }) {
  const diagnostics = useStore((state) => state.subjectDiagnostics)
  const { weak, unsure, pending } = summarizeSubjectDiagnosticRound(diagnostics, scopeId, questionIds)
  return (
    <>
      {weak.length + unsure.length > 0 && (
        <section className="w-full space-y-2 text-left" data-subject-round-review>
          <p className="px-1 text-xs font-extrabold text-rose-700">{'弱点・あやふやの単元の要点を読み直す'}</p>
          {weak.map((unit) => <ReviewUnitButton key={unit.id} meta={meta} subject={subject} unit={unit} verdict="weak" />)}
          {unsure.map((unit) => <ReviewUnitButton key={unit.id} meta={meta} subject={subject} unit={unit} verdict="unsure" />)}
        </section>
      )}
      {pending.length > 0 && (
        <section className="w-full rounded-2xl bg-white p-3 text-left shadow-card" data-subject-round-pending>
          <p className="text-xs font-extrabold text-ink/60">{'次の区切りで確かめる単元'}</p>
          <ul className="mt-1.5 space-y-1">
            {pending.map((unit) => (
              <li key={unit.id} className="text-sm font-bold leading-relaxed text-ink" data-subject-pending-unit={unit.id}>
                <SubjectText>{unit.title}</SubjectText>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

const emptyWrittenDraft = (question) => ({ text: '', revealed: false, checks: question.rubric.map(() => null) })

const emptyDraft = (question) => {
  if (question.arrange) return { placed: [], caret: 0 }
  if (question.kind === 'written') return emptyWrittenDraft(question)
  return question.kind === 'order' ? [] : ''
}

function SubjectPracticeScreen({ subject }) {
  const meta = SUBJECTS[subject]
  const params = useStore((state) => state.params)
  const navigate = useStore((state) => state.navigate)
  const returnTo = useStore((state) => state.returnTo)
  const practiceLog = useStore((state) => state[meta.practiceLogField])
  const recordPractice = useStore((state) => state.recordSubjectPractice)
  const recordDiagnosticAnswer = useStore((state) => state.recordSubjectDiagnosticAnswer)
  // 実力診断の1区切り（SubjectDiagnostic から開く）。答えを診断の記録にも残す。
  const diagnostic = readSubjectDiagnosticScope(subject, params.diagnostic)
  const mixed = Boolean(params.mixed)
  const pool = useMemo(() => practicePool({
    subject,
    unitId: params.unitId ?? null,
    bookId: params.bookId ?? null,
    level: params.level ?? 'all',
    ids: params.ids ?? null,
  }), [subject, params])

  const pickQuestions = (size) => {
    if (params.preserveOrder) return size > 0 ? pool.slice(0, size) : pool
    const state = useStore.getState()
    return pickSubjectPractice(pool, {
      subject,
      quizResults: state.contentQuizResults,
      size,
      freshShare: currentStudyMixShare(),
      mixed,
    })
  }
  const [poolSize] = useState(() => pickQuestions(ALL_QUESTIONS).length)
  useSessionItems(getSubjectQuestion)
  const sessionSize = useSessionSize(poolSize || Infinity)
  const [deck, setDeck] = useSessionState('deck', () => pickQuestions(params.size ?? sessionSize))
  const [index, setIndex] = useSessionState('index', 0)
  // 答え合わせした問題の記録（位置ごと）。前へ戻っても、その問題の答えと結果を見せる。
  const {
    value: record,
    setValue: setRecord,
    clear: clearRecords,
    values: records,
  } = useIndexedSessionState(index)
  // 答え合わせ前の入力（位置ごと）：数を入れる問題の文字列・並べる問題の順。
  const [drafts, setDrafts] = useSessionState('drafts', {})
  const startedAt = useSessionRef('startedAt', {})
  const [tally, setTally] = useSessionState('tally', { correct: 0, wrong: 0, unknown: 0 })
  const [missedIds, setMissedIds] = useSessionState('missedIds', [])
  const [done, setDone] = useSessionState('done', false)
  const carried = useCarriedAnswers()

  const question = deck[index] ?? null
  // 資料のまとまりの設問は、題を除いて同じ図を使う。最初の設問の図を資料として上に出す。
  const materialFigure = params.materialSet ? deck[0]?.figure ?? null : null
  const unit = question ? getSubjectUnit(question.unitId) : null
  const book = unit ? bookMeta(subject, unit.book) : null

  useEffect(() => {
    if (question && startedAt.current[index] === undefined) startedAt.current[index] = Date.now()
  }, [index, question])

  useStudyMixRebuild({
    index,
    answeredIndexes: answeredQuizIndexes(index, records),
    fixedOrder: Boolean(params.preserveOrder),
    rebuild: (keepCount) => {
      const size = params.size ?? sessionSize
      setDeck((current) => growDeck(current, current.length ? keepCount : 0, pickQuestions(ALL_QUESTIONS), Math.max(size, keepCount)))
    },
  })

  const leave = () => (params.returnTo?.screen
    ? returnTo(params.returnTo.screen, params.returnTo.params ?? {})
    : returnTo(meta.screens.home))

  if (!deck.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="text-5xl">{meta.emoji}</div>
        <p className="font-display text-lg font-extrabold text-ink">出題できる問題がありません</p>
        <StudyMixEmptyNotice />
        <Button onClick={leave}>戻る</Button>
      </div>
    )
  }

  const restart = (ids = null) => {
    carried.reset()
    const nextPool = ids?.length ? ids.map(getSubjectQuestion).filter(Boolean) : null
    setDeck(nextPool ?? pickQuestions(deck.length || sessionSize))
    setIndex(0)
    clearRecords()
    setDrafts({})
    startedAt.current = {}
    setTally({ correct: 0, wrong: 0, unknown: 0 })
    setMissedIds([])
    setDone(false)
  }

  // 途中からの再開で、前の形（打ちこんだ文）の入力が残っていたら、札の並びは空から始める。
  const savedDraft = question.arrange && !Array.isArray(drafts[index]?.placed) ? null : drafts[index]
  const draft = savedDraft ?? emptyDraft(question)
  const setDraft = (value) => setDrafts((current) => ({ ...current, [index]: value }))

  const finish = (response) => {
    if (record) return
    const unknown = response === UNKNOWN_CHOICE_ID
    const checked = unknown ? { filled: true, correct: false } : checkSubjectPractice(question, response)
    if (!checked.filled) return
    const result = unknown ? 'unknown' : checked.correct ? 'correct' : 'wrong'
    const seconds = Math.max(1, Math.round((Date.now() - (startedAt.current[index] ?? Date.now())) / 1000))
    playResultSound(result)
    recordPractice(subject, question.id, result, seconds)
    if (diagnostic) recordDiagnosticAnswer(diagnostic, question.unitId, question.id, result === 'correct')
    setRecord({ result, response })
    setTally((current) => ({ ...current, [result]: current[result] + 1 }))
    if (result !== 'correct') setMissedIds((ids) => [...new Set([...ids, question.id])])
  }

  const next = () => {
    if (index + 1 >= deck.length) setDone(true)
    else setIndex((current) => current + 1)
  }

  if (done) {
    const total = carried.count + deck.length
    const missedUnits = [...new Set(missedIds.map((id) => getSubjectQuestion(id)?.unitId))]
      .map(getSubjectUnit)
      .filter(Boolean)
    return (
      <div className="flex h-full flex-col overflow-y-auto p-6 text-center" data-subject-practice-result>
        <CompletionSound />
        <div className="m-auto flex w-full max-w-sm flex-col items-center gap-5 py-5">
          <div className="text-6xl">{tally.correct === total ? '🏆' : tally.correct * 2 >= total ? '✨' : '📚'}</div>
          <div>
            <p className="text-xs font-extrabold text-emerald-700"><SubjectText>{`${params.title ?? `${meta.label}の演習`}の結果`}</SubjectText></p>
            <p className="mt-1 font-display text-2xl font-extrabold text-ink">{`${tally.correct} / ${total}問 正解`}</p>
          </div>
          <div className="grid w-full grid-cols-3 gap-2 text-left" data-subject-practice-result-counts>
            {Object.entries(SUBJECT_PRACTICE_RESULTS).map(([id, row]) => (
              <div key={id} className="rounded-2xl bg-white px-3 py-2.5 shadow-card">
                <p className="text-[11px] font-extrabold" style={{ color: row.color }}>{row.label}</p>
                <p className="font-display text-xl font-extrabold text-ink">{`${tally[id]}問`}</p>
              </div>
            ))}
          </div>

          {diagnostic && <DiagnosticRoundUnits meta={meta} subject={subject} scopeId={diagnostic} questionIds={params.ids ?? []} />}
          {!diagnostic && missedUnits.length > 0 && (
            <section className="w-full space-y-2 text-left" data-subject-missed-units>
              <p className="px-1 text-xs font-extrabold text-rose-700">解き直す前に、単元の要点を読み直す</p>
              {missedUnits.map((item) => <ReviewUnitButton key={item.id} meta={meta} subject={subject} unit={item} />)}
            </section>
          )}

          <div className="grid w-full grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => restart(missedIds)} disabled={!missedIds.length}>
              <Refresh size={17} /> {missedIds.length ? `解き直す（${missedIds.length}問）` : '解き直しなし'}
            </Button>
            <Button onClick={leave}>{diagnostic ? '診断の結果へ' : '戻る'}</Button>
          </div>
        </div>
      </div>
    )
  }

  const answeredIndexes = answeredQuizIndexes(index, records)
  const level = PRACTICE_LEVELS[question.level]
  const revealUnit = !mixed || Boolean(record)
  const previous = record ? null : latestSubjectPractice(practiceLog, question.id)
  const choices = question.kind === 'choice'
    ? limitQuizChoices(question.choices, question.answer, { seed: question.id, balanceLength: true })
    : []
  const resultRow = record ? SUBJECT_PRACTICE_RESULTS[record.result] : null
  const filled = question.arrange
    ? checkSubjectPractice(question, draft.placed).filled
    : question.kind === 'number' || question.kind === 'written'
    ? checkSubjectPractice(question, draft).filled
    : question.kind === 'order'
      ? draft.length === question.items.length
      : false

  return (
    <div className="flex h-full flex-col">
      <QuestionSessionControls
        index={index}
        total={deck.length}
        onPrevious={() => setIndex((current) => Math.max(0, current - 1))}
        onNext={next}
        nextDisabled={!record}
        progressColor={meta.color}
        progressControl={(
          <SessionCounter
            index={index}
            total={deck.length}
            max={poolSize}
            className="h-11"
            reached={Math.max(index, answeredIndexes.at(-1) ?? 0)}
            onResize={(size, { restart }) => {
              if (restart) {
                const next = restartSessionCount(deck, answeredIndexes, index, pickQuestions(size + deck.length), size)
                carried.carry(next.answeredItems)
                setDeck(next.deck)
                clearRecords()
                setDrafts({})
                startedAt.current = {}
                setIndex(0)
              } else {
                setDeck((current) => growDeck(current, Math.max(index, answeredIndexes.at(-1) ?? 0) + 1, pickQuestions(size), size))
              }
            }}
          />
        )}
        trailingActions={(
          <WordBookToggle domain={meta.notebookPractice} itemId={question.id} itemLabel="この問題" />
        )}
      />

      <div className="flex-1 overflow-y-auto px-4 pb-4" data-return-scroll="subject-practice">
        {/* 資料のまとまりで解くとき：資料は設問の上に1回だけ出し、設問を続けて解く（requests/2026-12-01-material-sets.json）。 */}
        {materialFigure && (
          <section className="mt-3 rounded-[1.75rem] bg-white p-4 shadow-card" data-subject-material-figure={params.materialSet}>
            <p className="text-[11px] font-extrabold text-ink/45" data-subject-material-progress>{`資料　設問 ${index + 1}／${deck.length}`}</p>
            <div className="mt-2 rounded-2xl bg-paper p-2">
              <SubjectFigure figure={materialFigure} />
            </div>
          </section>
        )}
        <section className="mt-3 rounded-[1.75rem] bg-white p-5 shadow-card" data-subject-practice-question={question.id}>
          <div className="flex flex-wrap items-center gap-2">
            <Chip color={level.color}>{level.label}</Chip>
            <span className="text-[11px] font-extrabold text-ink/45">{practiceKindLabel(question)}</span>
            {revealUnit && unit && (
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-extrabold text-slate-500">
                {book?.label}・<SubjectText>{unit.title}</SubjectText>
              </span>
            )}
          </div>
          {previous && (
            <p className="mt-2 text-[11px] font-bold text-ink/45" data-subject-practice-previous>
              {`前回：${SUBJECT_PRACTICE_RESULTS[previous.result].label}`}
            </p>
          )}
          <ExamReference name={REFERENCES.get(question.id)} />
          <p className="mt-3 text-[15px] font-bold leading-relaxed text-ink"><SubjectText>{question.text}</SubjectText></p>
          {question.figure && !materialFigure && (
            <div className="mt-3 rounded-2xl bg-paper p-2">
              <SubjectFigure figure={question.figure} />
            </div>
          )}
        </section>

        {/* 答える欄 */}
        <div className="mt-4 space-y-2.5">
          {question.kind === 'choice' && (
            <>
              {choices.map((choice, choiceIndex) => {
                const correct = choice === question.answer
                const chosen = record?.response === choice
                let tone = 'idle'
                if (record) tone = correct ? 'correct' : chosen ? 'wrong' : 'dim'
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={Boolean(record)}
                    aria-pressed={record ? chosen : undefined}
                    onClick={() => finish(choice)}
                    className={cx(
                      'flex w-full items-start gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all',
                      tone === 'idle' && 'border-emerald-100 bg-white text-ink active:scale-[0.99] active:bg-emerald-50',
                      tone === 'correct' && 'border-emerald-400 bg-correct-soft text-emerald-900',
                      tone === 'wrong' && 'animate-shake border-rose-400 bg-wrong-soft text-rose-900',
                      tone === 'dim' && 'border-transparent bg-paper text-ink/35',
                    )}
                    data-subject-choice={choiceIndex}
                  >
                    <span className={cx(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold',
                      tone === 'correct' ? 'bg-emerald-500 text-white' : tone === 'wrong' ? 'bg-rose-500 text-white' : 'bg-emerald-100 text-emerald-700',
                    )}>
                      {String.fromCharCode(65 + choiceIndex)}
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-bold leading-relaxed"><SubjectText>{choice}</SubjectText></span>
                    {tone === 'correct' && <Check size={19} className="mt-0.5 shrink-0 text-emerald-600" />}
                    {tone === 'wrong' && <Close size={17} className="mt-0.5 shrink-0 text-rose-500" />}
                  </button>
                )
              })}
              <UnknownChoiceButton
                selected={record?.response === UNKNOWN_CHOICE_ID}
                disabled={Boolean(record)}
                onClick={() => finish(UNKNOWN_CHOICE_ID)}
              />
            </>
          )}

          {question.kind === 'number' && (
            record ? (
              <div className="rounded-2xl bg-white px-4 py-3 shadow-card" data-subject-number-answered>
                <p className="text-[11px] font-extrabold text-ink/50">あなたの答え</p>
                <p className="font-display text-xl font-extrabold text-ink">
                  {record.response === UNKNOWN_CHOICE_ID ? 'わからない' : `${record.response}${question.unit}`}
                </p>
              </div>
            ) : (
              <NumberPad value={draft} onChange={setDraft} unit={question.unit} />
            )
          )}

          {question.arrange && (
            <ArrangeBoard question={question} draft={draft} onChange={setDraft} record={record} />
          )}

          {question.kind === 'written' && !question.arrange && (
            <WrittenBoard question={question} draft={draft} onChange={setDraft} record={record} />
          )}

          {question.kind === 'order' && (
            <OrderBoard
              question={question}
              order={record ? (record.response === UNKNOWN_CHOICE_ID ? [] : record.response) : draft}
              onChange={setDraft}
              disabled={Boolean(record)}
            />
          )}
        </div>

        {/* 答え合わせのあと：結果・正解・解説・選択肢すべての説明（計算は解き方、並べる問題は順の理由）。 */}
        {record && (
          <section className="mt-4 space-y-3 animate-slide-up" data-subject-practice-review>
            <div className="rounded-2xl bg-white p-4 shadow-card">
              <p className="font-display text-lg font-extrabold" style={{ color: resultRow.color }} data-subject-practice-result-label>
                {record.result === 'correct' ? '正解！' : record.result === 'wrong' ? 'ここを確かめよう' : '答えを確かめよう'}
              </p>
              {question.kind !== 'written' && (
              <div className="mt-2 rounded-xl bg-emerald-50 px-3 py-2.5">
                <p className="text-[10px] font-extrabold text-emerald-600">正解</p>
                <p className="mt-0.5 text-sm font-extrabold leading-relaxed text-emerald-900">
                  <SubjectText>
                    {question.kind === 'number'
                      ? formatNumberAnswer(question)
                      : question.kind === 'order'
                        ? question.items.join(' → ')
                        : question.answer}
                  </SubjectText>
                </p>
              </div>
              )}
              {question.arrange && <ArrangeFeedback question={question} record={record} />}
              {question.kind === 'written' && !question.arrange && (
                <p className="mt-2 text-xs font-bold leading-relaxed text-ink/60" data-subject-written-summary>
                  {record.response === UNKNOWN_CHOICE_ID
                    ? '模範解答と採点の観点を読んで、もう一度書いてみよう。'
                    : `観点 ${question.rubric.length}つのうち ${(record.response?.checks ?? []).filter(Boolean).length}つを書けた。`}
                </p>
              )}
              {question.explanation && (
                <div className="mt-3 rounded-xl bg-white px-3 py-2.5 ring-1 ring-emerald-100" data-subject-practice-explanation>
                  <p className="text-[10px] font-extrabold text-emerald-700">解説</p>
                  <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink/75"><SubjectText>{question.explanation}</SubjectText></p>
                </div>
              )}
            </div>

            {question.arrange && <ArrangeAnswer question={question} record={record} />}

            {question.read.length > 0 && (
              <section className="rounded-2xl bg-white p-4 shadow-card" data-subject-practice-read aria-label="図の読み取り方">
                <p className="text-xs font-extrabold tracking-wide text-emerald-700">図の読み取り方</p>
                <ol className="mt-2 space-y-2">
                  {question.read.map((step, stepIndex) => (
                    <li key={stepIndex} className="flex gap-2.5">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-extrabold text-emerald-700">
                        {stepIndex + 1}
                      </span>
                      <p className="min-w-0 flex-1 text-sm font-bold leading-relaxed text-ink/80"><SubjectText>{step}</SubjectText></p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {question.kind === 'choice' && (
              <ChoiceExplanations
                title="選択肢解説（3択すべて）"
                name={`${subject}-practice`}
                renderText={(text) => <SubjectText>{text}</SubjectText>}
                rows={choices.map((choice) => ({
                  id: choice,
                  heading: choice,
                  body: question.notes[choice],
                  correct: choice === question.answer,
                  chosen: record.response === choice,
                }))}
              />
            )}

            {question.kind === 'number' && (
              <section className="rounded-2xl bg-white p-4 shadow-card" data-subject-practice-steps aria-label="解き方">
                <p className="text-xs font-extrabold tracking-wide text-emerald-700">解き方</p>
                <ol className="mt-2 space-y-2">
                  {question.steps.map((step, stepIndex) => (
                    <li key={stepIndex} className="flex gap-2.5">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-extrabold text-emerald-700">
                        {stepIndex + 1}
                      </span>
                      <p className="min-w-0 flex-1 text-sm font-bold leading-relaxed text-ink/80"><SubjectText>{step}</SubjectText></p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {question.kind === 'order' && (
              <ChoiceExplanations
                title="正しい順とその理由"
                name={`${subject}-practice-order`}
                renderText={(text) => <SubjectText>{text}</SubjectText>}
                rows={question.items.map((item, position) => ({
                  id: item,
                  heading: `${position + 1}. ${item}`,
                  body: question.notes[item],
                  correct: false,
                  chosen: false,
                }))}
              />
            )}

            {unit && (
              <button
                type="button"
                onClick={() => navigate(meta.screens.unit, { unitId: unit.id })}
                className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-brand-50 px-2 text-xs font-extrabold text-brand-700 transition-transform active:scale-[0.98]"
                data-subject-practice-unit-link
              >
                <BookOpen size={15} /> <SubjectText>{unit.title}</SubjectText>の要点を読む
              </button>
            )}
          </section>
        )}
      </div>

      <div className="shrink-0 border-t border-emerald-100 bg-white/90 px-3 py-2.5 backdrop-blur">
        {record ? (
          <Button full size="lg" onClick={next}>
            {index + 1 >= deck.length ? '結果を見る' : '次の問題へ'} <ArrowRight size={18} />
          </Button>
        ) : question.kind === 'choice' ? (
          <p className="py-2 text-center text-xs font-bold text-ink/45">答えを選ぶと、答え合わせをします。</p>
        ) : question.kind === 'written' && !question.arrange && !draft.revealed ? (
          <div className="grid grid-cols-[auto_1fr] gap-2">
            <Button variant="secondary" onClick={() => finish(UNKNOWN_CHOICE_ID)} data-subject-practice-unknown>
              わからない
            </Button>
            <Button disabled={!draft.text.trim()} onClick={() => setDraft({ ...draft, revealed: true })} data-subject-written-reveal>
              模範解答と見比べる
            </Button>
          </div>
        ) : question.kind === 'written' && !question.arrange ? (
          <Button full size="lg" disabled={!filled} onClick={() => finish({ text: draft.text, checks: draft.checks })} data-subject-practice-check>
            {filled ? '採点する' : '観点ごとに選ぶ'}
          </Button>
        ) : (
          <div className="grid grid-cols-[auto_1fr] gap-2">
            <Button variant="secondary" onClick={() => finish(UNKNOWN_CHOICE_ID)} data-subject-practice-unknown>
              わからない
            </Button>
            <Button disabled={!filled} onClick={() => finish(question.arrange ? draft.placed : draft)} data-subject-practice-check>
              答え合わせ
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export function SocialPracticeScreen() {
  return <SubjectPracticeScreen subject="social" />
}

export function SciencePracticeScreen() {
  return <SubjectPracticeScreen subject="science" />
}
