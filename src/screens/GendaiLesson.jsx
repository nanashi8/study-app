import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store/useStore.js'
import {
  GENDAI_CHOICE_LABELS,
  GENDAI_PASSAGES,
  GENDAI_QUIZ_DOMAIN,
  GENDAI_RULES_BY_ID,
  getGendaiPassage,
  getGendaiRulePhase,
  gendaiChoiceOrder,
  gendaiParagraphs,
  gendaiQuestionId,
  gendaiSentenceParts,
} from '../data/gendai/index.js'
import { UNKNOWN_CHOICE_ID } from '../lib/quizChoices.js'
import { ChoiceExplanations } from '../components/ChoiceExplanations.jsx'
import { GendaiRuleCard } from '../components/GendaiRuleCard.jsx'
import { UnknownChoiceButton } from '../components/UnknownChoiceButton.jsx'
import { Button, Chip, IconButton, cx } from '../components/ui.jsx'
import { ArrowRight, Close, Lightbulb, Refresh } from '../components/Icons.jsx'
import { GENDAI_COLOR } from './GendaiHome.jsx'

const PARAGRAPH_NUMBERS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩']
const draftKey = (passageId) => `study-app:gendai:v1:${passageId}`

// 答えている途中でルールの画面へ移っても、戻ったときに同じ回答から続けられるよう、端末の一時保存に置く。
function readDraft(passageId) {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(draftKey(passageId)) ?? 'null')
    return {
      answers: parsed?.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      checked: parsed?.checked === true,
    }
  } catch {
    return { answers: {}, checked: false }
  }
}

function writeDraft(passageId, draft) {
  try {
    sessionStorage.setItem(draftKey(passageId), JSON.stringify(draft))
  } catch {
    // 一時保存を使えない環境では、この画面の中だけで回答を持つ。
  }
}

function StepTitle({ step, children }) {
  return (
    <h2 className="flex items-center gap-2 px-1 font-display text-base font-extrabold text-ink">
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sky-700 text-xs font-black text-white">{step}</span>
      {children}
    </h2>
  )
}

// 文の番号（解説の「第N文」の目印）。文の書き出しの左上に小さく重ねて、行の幅をとらない。
function SentenceNumber({ number }) {
  return (
    <span
      className="pointer-events-none absolute -left-1 -top-2 select-none text-[9px] font-black leading-none text-ink/30"
      aria-hidden="true"
      data-sentence-number
    >
      {number}
    </span>
  )
}

// 1文を、傍線部（下線と記号）・空欄（【X】）の印をつけて描く。
function SentenceText({ passage, index, checked }) {
  return gendaiSentenceParts(passage, index).map((part, partIndex) => {
    if (part.mark) {
      return (
        <span key={partIndex} className="underline decoration-sky-600 decoration-2 underline-offset-[5px]" data-gendai-mark={part.mark}>
          {part.text}
          <sup className="ml-0.5 text-[10px] font-black text-sky-700">{part.mark}</sup>
        </span>
      )
    }
    if (part.blank) {
      return (
        <span key={partIndex} className="mx-0.5 rounded border border-sky-600 px-1.5 font-black text-sky-700" data-gendai-blank={part.blank}>
          {checked ? `${part.blank}：${part.text}` : `【 ${part.blank} 】`}
        </span>
      )
    }
    return <span key={partIndex}>{part.text}</span>
  })
}

function RuleQuestion({ passage, lesson, index, answer, checked, onChoose }) {
  const rule = GENDAI_RULES_BY_ID[lesson.rule]
  const phase = getGendaiRulePhase(rule.phase)
  const questionId = gendaiQuestionId(passage, lesson)
  const order = gendaiChoiceOrder(passage, lesson)
  const correctText = lesson.choices[lesson.answer][0]
  const rows = order.map((choiceIndex, position) => {
    const [text, note] = lesson.choices[choiceIndex]
    return {
      id: text,
      heading: `${GENDAI_CHOICE_LABELS[position]}　${text}`,
      body: note,
      correct: text === correctText,
      chosen: answer === text,
    }
  })
  const unknown = answer === UNKNOWN_CHOICE_ID

  return (
    <fieldset className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200" data-gendai-question={questionId}>
      <legend className="sr-only">{`問${index + 1}`}</legend>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-black text-ink/45">問{index + 1}</span>
        <Chip color={phase.color}>{phase.step}. {phase.label}</Chip>
      </div>
      <p className="mt-1.5 text-xs font-extrabold text-sky-700">ルール：{rule.title}</p>
      <p className="mt-1.5 text-sm font-extrabold leading-relaxed text-ink">{lesson.question}</p>
      <div className="mt-3 space-y-2">
        {order.map((choiceIndex, position) => {
          const text = lesson.choices[choiceIndex][0]
          const selected = answer === text
          const isCorrect = text === correctText
          const tone = checked
            ? isCorrect
              ? 'border-emerald-400 bg-correct-soft text-emerald-800'
              : selected
                ? 'border-rose-400 bg-wrong-soft text-rose-800'
                : 'border-transparent bg-paper text-ink/35'
            : selected
              ? 'border-brand-400 bg-brand-50 text-brand-800'
              : 'border-brand-100 bg-white text-ink'
          return (
            <button
              key={text}
              type="button"
              disabled={checked}
              aria-pressed={selected}
              onClick={() => onChoose(text)}
              className={cx('flex w-full gap-2 rounded-xl border-2 px-3 py-2.5 text-left text-sm font-bold leading-relaxed transition-colors', tone)}
            >
              <span className="shrink-0 font-black">{GENDAI_CHOICE_LABELS[position]}</span>
              <span className="min-w-0">{text}</span>
            </button>
          )
        })}
        <UnknownChoiceButton
          selected={unknown}
          disabled={checked}
          onClick={() => onChoose(UNKNOWN_CHOICE_ID)}
          className="rounded-xl py-2.5"
        />
      </div>
      {checked && (
        <div className="mt-3 space-y-2" data-gendai-explanation={questionId}>
          <p className={cx('text-sm font-extrabold', answer === correctText ? 'text-emerald-600' : 'text-rose-600')}>
            {answer === correctText ? '正解' : unknown ? 'わからない（正解を確かめよう）' : '不正解'}
          </p>
          <div className="rounded-xl bg-sky-50 px-3 py-2.5">
            <p className="text-[10px] font-extrabold text-sky-700">この本文での使い方</p>
            <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink/75">{lesson.how}</p>
          </div>
          <ul className="space-y-1" aria-label="根拠になる文">
            {lesson.sentences.map((sentenceIndex) => (
              <li key={sentenceIndex} className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold leading-relaxed text-ink/80">
                <span className="text-xs font-black text-amber-700">第{sentenceIndex + 1}文 </span>
                <SentenceText passage={passage} index={sentenceIndex} checked />
              </li>
            ))}
          </ul>
          <ChoiceExplanations title={`選択肢の説明（${rows.length}つすべて）`} name="gendai" rows={rows} />
          <GendaiRuleCard rule={rule} compact />
        </div>
      )}
    </fieldset>
  )
}

// 次の本文へ進むと同じ画面のまま params だけが変わるので、本文ごとに中身を作り直す。
export function GendaiLessonScreen() {
  const passageId = useStore((state) => state.params.passageId)
  return <GendaiLesson key={passageId ?? ''} passageId={passageId} />
}

function GendaiLesson({ passageId }) {
  const navigate = useStore((state) => state.navigate)
  const back = useStore((state) => state.back)
  const markReadingDone = useStore((state) => state.markReadingDone)
  const recordContentQuizResult = useStore((state) => state.recordContentQuizResult)
  const passage = getGendaiPassage(passageId)
  const initial = useRef(readDraft(passageId)).current
  const [answers, setAnswers] = useState(initial.answers)
  const [checked, setChecked] = useState(initial.checked)
  const questionsRef = useRef(null)

  useEffect(() => {
    if (passage) writeDraft(passage.id, { answers, checked })
  }, [answers, checked, passage])

  if (!passage) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
        <p className="font-bold text-ink/50">本文が見つかりませんでした。</p>
        <Button onClick={back}>戻る</Button>
      </div>
    )
  }

  const paragraphs = gendaiParagraphs(passage)
  const lessons = passage.lessons
  const answeredAll = lessons.every((lesson) => answers[lesson.rule] != null)
  const correctCount = lessons.filter((lesson) => answers[lesson.rule] === lesson.choices[lesson.answer][0]).length
  const nextPassage = GENDAI_PASSAGES[GENDAI_PASSAGES.findIndex((item) => item.id === passage.id) + 1] ?? null

  const choose = (rule, value) => {
    if (checked) return
    setAnswers((current) => ({ ...current, [rule]: value }))
  }

  const check = () => {
    if (!answeredAll) {
      questionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    setChecked(true)
    markReadingDone(passage.id)
    for (const lesson of lessons) {
      const correct = answers[lesson.rule] === lesson.choices[lesson.answer][0]
      recordContentQuizResult(GENDAI_QUIZ_DOMAIN, gendaiQuestionId(passage, lesson), correct ? 1 : 0, 1)
    }
  }

  const retry = () => {
    setAnswers({})
    setChecked(false)
    questionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="flex h-full flex-col" data-gendai-lesson={passage.id}>
      <header
        className="flex items-center gap-1 px-2 py-2.5"
        style={{ background: `linear-gradient(to bottom, ${GENDAI_COLOR}22, transparent)` }}
      >
        <IconButton onClick={back} aria-label="閉じる">
          <Close size={22} />
        </IconButton>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-base font-extrabold text-ink">{passage.title}</h1>
          <p className="truncate text-xs font-bold text-ink/50">{passage.subkind}</p>
        </div>
        <span className="text-2xl" aria-hidden="true">{passage.emoji}</span>
      </header>

      {/* relative：問題の sr-only の見出しをこの欄の中に置き、スクロールで外枠ごと動かないようにする。 */}
      <div className="relative flex-1 space-y-4 overflow-y-auto px-4 pb-6 pt-1" data-return-scroll="gendaiLesson">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('gendaiRules')}
            className="flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1.5 text-xs font-extrabold text-sky-700"
          >
            <Lightbulb size={14} /> 読み方のルール
          </button>
        </div>

        <section className="space-y-2">
          <StepTitle step={1}>本文を読む</StepTitle>
          <p className="px-1 text-xs font-bold text-ink/45">
            {'文の左上の小さな数字は、解説で使う文の番号です。'}
          </p>
          <div className="space-y-5 rounded-3xl bg-white p-5 text-base leading-loose text-ink shadow-card" data-gendai-passage-text>
            {paragraphs.map((paragraph, paragraphIndex) => (
              <p key={paragraphIndex} className="indent-[1em]" data-reading-paragraph>
                {passage.numbered && (
                  <span className="mr-1 font-black text-sky-700" data-gendai-paragraph-number>{PARAGRAPH_NUMBERS[paragraphIndex]}</span>
                )}
                {paragraph.map(({ index }) => (
                  <span key={index} className="relative" data-gendai-sentence={index + 1}>
                    <SentenceNumber number={index + 1} />
                    <SentenceText passage={passage} index={index} checked={checked} />
                  </span>
                ))}
              </p>
            ))}
          </div>
        </section>

        <section className="scroll-mt-3 space-y-2" ref={questionsRef}>
          <StepTitle step={2}>ルールを使って解く</StepTitle>
          <div className="space-y-3">
            {lessons.map((lesson, index) => (
              <RuleQuestion
                key={lesson.rule}
                passage={passage}
                lesson={lesson}
                index={index}
                answer={answers[lesson.rule]}
                checked={checked}
                onChoose={(value) => choose(lesson.rule, value)}
              />
            ))}
          </div>
          {checked && (
            <div className="rounded-2xl bg-sky-50 p-3 text-center" data-gendai-score={`${correctCount}/${lessons.length}`}>
              <p className="font-display text-lg font-extrabold text-sky-800">{correctCount}/{lessons.length}問 正解</p>
              <p className="text-xs font-bold text-sky-700/70">読んだ本文として記録しました</p>
            </div>
          )}
        </section>
      </div>

      <div className="shrink-0 border-t border-brand-100 bg-white/90 p-4 backdrop-blur">
        {checked ? (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" className="min-h-12" onClick={retry}>
              <Refresh size={16} /> 解き直す
            </Button>
            <Button
              className="min-h-12"
              onClick={() => (nextPassage
                ? navigate('gendaiLesson', { passageId: nextPassage.id })
                : navigate('gendaiHome'))}
            >
              {nextPassage ? '次の本文へ' : '一覧へ'} <ArrowRight size={18} />
            </Button>
          </div>
        ) : (
          <Button full size="lg" onClick={check} data-gendai-check>
            {answeredAll ? '答え合わせ' : `問題へ（${Object.keys(answers).length}/${lessons.length}問）`}
            <ArrowRight size={18} />
          </Button>
        )}
      </div>
    </div>
  )
}
