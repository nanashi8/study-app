import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { getReadingQuestions } from '../data/reading-questions.js'
import {
  getReadingPracticeQuestions,
  READING_PRACTICE_TYPE_META,
} from '../data/reading-current-affairs-practice-questions.js'
import { READING_RULES_BY_ID, readingRuleForQuestion } from '../data/reading-rules.js'
import { limitQuizChoices, UNKNOWN_CHOICE_ID } from '../lib/quizChoices.js'
import { ReadingChoiceExplanations } from './ReadingChoiceExplanations.jsx'
import { ReadingPracticeExplanation } from './ReadingPracticeExplanation.jsx'
import { ReadingRuleCard } from './ReadingRuleCard.jsx'
import { MarkText } from './MarkFigure.jsx'
import { ParaphraseTrail } from './ParaphraseTrail.jsx'
import { ExamReference } from './ExamReference.jsx'
import { COMPREHENSION_REFERENCE_RANGES } from '../data/exam-references/comprehension.js'
import { expandReferenceRanges } from '../lib/examReferences.js'
import { UnknownChoiceButton } from './UnknownChoiceButton.jsx'
import { WordOrderExercise } from './WordOrderExercise.jsx'
import { isAcceptedAnswer, wordOrderExerciseProps } from '../data/word-order-alternatives.js'
import { Button, Card, cx } from './ui.jsx'
import { Refresh } from './Icons.jsx'
import { playAnswerSound, playCompleteSoon } from '../lib/soundEffects.js'
import { ExamAfterAnswer } from './SvocReadingGuide.jsx'

// 長文の設問（長文 ID#番号）→ 参考にした入試の名前
const REFERENCES = expandReferenceRanges(COMPREHENSION_REFERENCE_RANGES, '#')

const draftKey = (passageId) => `study-app:reading-check:v2:${passageId}`

function readDraft(passageId) {
  if (typeof sessionStorage === 'undefined') return { answers: {}, checked: false }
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
  if (typeof sessionStorage === 'undefined') return
  try {
    sessionStorage.setItem(draftKey(passageId), JSON.stringify(draft))
  } catch {
    // 学習機能は続行し、保存領域を使えない環境だけ一時保持に戻す。
  }
}

export function ReadingComprehensionCheck({ passageId, onStatusChange }) {
  const markReadingDone = useStore((state) => state.markReadingDone)
  const recordSkillResult = useStore((state) => state.recordSkillResult)
  const recordContentQuizResult = useStore((state) => state.recordContentQuizResult)
  const initial = useRef(readDraft(passageId)).current
  const [answers, setAnswers] = useState(initial.answers)
  const [attempt, setAttempt] = useState(0)
  const recorded = useRef(initial.checked)
  const contentQuestions = getReadingQuestions(passageId)
  const practiceQuestions = getReadingPracticeQuestions(passageId)
  const questions = [...contentQuestions, ...practiceQuestions]
  const answeredAll = questions.length > 0 && questions.every((_, index) => (
    Object.prototype.hasOwnProperty.call(answers, index)
  ))
  const correct = questions.filter((question, index) => (
    isAcceptedAnswer(question.id, question.answer, answers[index])
  )).length
  // 選んだ問題（並び替えは並べ終えた問題）は、その場で答え合わせする（2026-12-07）。全問に答えたら全体を記録する。
  const graded = (questionIndex) => Object.prototype.hasOwnProperty.call(answers, questionIndex)
  const checked = answeredAll

  useEffect(() => {
    writeDraft(passageId, { answers, checked })
  }, [answers, checked, passageId])

  useEffect(() => {
    onStatusChange?.(checked)
  }, [checked, onStatusChange])

  useEffect(() => {
    if (!checked || recorded.current) return
    recorded.current = true
    playCompleteSoon()
    markReadingDone(passageId)
    recordContentQuizResult('reading', passageId, correct, questions.length)
    recordSkillResult('reading', correct, questions.length)
  }, [checked]) // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (questionIndex, choice) => {
    if (graded(questionIndex)) return
    setAnswers((current) => ({ ...current, [questionIndex]: choice }))
    playAnswerSound(isAcceptedAnswer(questions[questionIndex].id, questions[questionIndex].answer, choice))
  }

  const arrange = (questionIndex, text, status) => {
    if (graded(questionIndex) || !status.complete) return
    setAnswers((current) => ({ ...current, [questionIndex]: text }))
    playAnswerSound(isAcceptedAnswer(questions[questionIndex].id, questions[questionIndex].answer, text))
  }

  const retry = () => {
    recorded.current = true
    setAnswers({})
    setAttempt((value) => value + 1)
  }

  return (
    <Card
      className="p-4"
      data-reading-check-under-passage={passageId}
      data-reading-answer-count={Object.keys(answers).length}
    >
      <div className="text-center">
        <div className="text-3xl" aria-hidden="true">🧠</div>
        <h2 className="mt-1 font-display text-lg font-extrabold text-ink">読解チェック</h2>
        <p className="text-xs font-bold text-ink/50">
          本文の段（②〜⑤）に戻って確かめながら、内容・語順・文法・語法を確かめよう
        </p>
        {practiceQuestions.length > 0 && (
          <div
            className="mt-2 flex flex-wrap justify-center gap-1.5"
            data-reading-practice-type-count={practiceQuestions.length}
          >
            {Object.entries(READING_PRACTICE_TYPE_META).map(([type, meta]) => (
              <span key={type} className="rounded-full bg-violet-50 px-2 py-1 text-[10px] font-extrabold text-violet-700">
                {meta.label} {practiceQuestions.filter((question) => question.questionType === type).length}問
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 space-y-5">
        {questions.map((question, questionIndex) => {
          const practiceMeta = READING_PRACTICE_TYPE_META[question.questionType]
          const orderQuestion = question.questionType === 'word-order'
          const questionRule = question.readingRuleId
            ? READING_RULES_BY_ID[question.readingRuleId]
            : readingRuleForQuestion(question.q)
          // 教材は4択だが、出題は「3択＋わからない」にそろえる。
          // 解説も出題した選択肢だけを扱うよう、絞ったあとの設問を渡す。
          const shown = question.choices?.length
            ? {
              ...question,
              choices: limitQuizChoices(question.choices, question.answer, { seed: question.id ?? question.q, balanceLength: true }),
            }
            : question
          return (
          <fieldset key={question.id ?? question.q} data-reading-question-type={question.questionType ?? 'content'}>
            <legend className="mb-2 text-sm font-extrabold leading-relaxed text-ink">
              <span>{questionIndex + 1}. </span>
              {practiceMeta && (
                <span className="mr-1.5 inline-flex rounded-full bg-violet-100 px-2 py-0.5 text-[10px] text-violet-700">
                  {practiceMeta.label}
                </span>
              )}
              {orderQuestion ? question.questionJa : <span lang="en" className="text-english">{question.q}</span>}
            </legend>
            {/* 英文の質問には、答える前から真下に和訳を出す（2026-12-17）。練習問題の和訳は下の欄にある。 */}
            {!practiceMeta && !orderQuestion && (
              <p className="-mt-1 mb-2 text-xs font-bold leading-relaxed text-ink/60" data-reading-question-ja>
                {question.questionJa}
              </p>
            )}
            {practiceMeta && !orderQuestion && (
              <p className="mb-2 rounded-xl bg-violet-50 px-3 py-2 text-xs font-bold leading-relaxed text-violet-900">
                {question.questionJa}<br />
                <span className="text-ink/55">意味：{question.cueJa}</span>
              </p>
            )}
            {orderQuestion ? (
              <>
                <p className="mb-2 rounded-xl bg-violet-50 px-3 py-2 text-xs font-bold leading-relaxed text-violet-900">
                  意味：{question.cueJa}
                </p>
                <WordOrderExercise
                  key={`${question.id}:${attempt}`}
                  {...wordOrderExerciseProps(question.id, question.answer)}
                  seed={`${passageId}:${question.id}:${attempt}`}
                  initialText={answers[questionIndex] === UNKNOWN_CHOICE_ID
                    ? ''
                    : answers[questionIndex]}
                  checked={graded(questionIndex)}
                  onChange={(text, status) => arrange(questionIndex, text, status)}
                />
                <UnknownChoiceButton
                  selected={answers[questionIndex] === UNKNOWN_CHOICE_ID}
                  disabled={graded(questionIndex)}
                  onClick={() => choose(questionIndex, UNKNOWN_CHOICE_ID)}
                  className="mt-2 rounded-xl py-2.5"
                />
              </>
            ) : (
            <div className="space-y-2">
              {shown.choices.map((choice) => {
                const selected = answers[questionIndex] === choice
                const isCorrect = choice === question.answer
                const tone = graded(questionIndex)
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
                    key={choice}
                    type="button"
                    disabled={graded(questionIndex)}
                    onClick={() => choose(questionIndex, choice)}
                    className={cx(
                      'w-full rounded-xl border-2 px-3 py-2.5 text-left text-english font-bold transition-colors',
                      tone,
                    )}
                  >
                    {choice}
                  </button>
                )
              })}
              <UnknownChoiceButton
                selected={answers[questionIndex] === UNKNOWN_CHOICE_ID}
                disabled={graded(questionIndex)}
                onClick={() => choose(questionIndex, UNKNOWN_CHOICE_ID)}
                className="rounded-xl py-2.5"
              />
            </div>
            )}
            {graded(questionIndex) && (
              <div data-reading-question-graded={isAcceptedAnswer(question.id, question.answer, answers[questionIndex]) ? 'correct' : 'wrong'}>
                {practiceMeta ? (
                  <ReadingPracticeExplanation
                    question={shown}
                    selectedAnswer={answers[questionIndex]}
                  />
                ) : (
                  <>
                    {/* その設問の根拠の文を示す解説と、出題した選択肢1件ずつの説明（決まり文句の4段解説は置かない）。 */}
                    <div className="mt-3 rounded-xl bg-white px-3 py-2.5 ring-1 ring-sky-100" data-reading-explanation>
                      <p className="text-[10px] font-extrabold text-sky-700">解説</p>
                      <p className="mt-0.5 text-sm font-bold leading-loose text-ink/75"><MarkText>{question.explain}</MarkText></p>
                      <ExamReference name={REFERENCES.get(`${passageId}#${String(questionIndex + 1).padStart(2, '0')}`)} className="mt-1" />
                    </div>
                    <ParaphraseTrail chains={question.paraphrase} lang="en" className="mt-2" />
                    <ReadingChoiceExplanations
                      passageId={passageId}
                      questionIndex={questionIndex}
                      question={shown}
                      selectedChoice={answers[questionIndex]}
                    />
                  </>
                )}
                <div className="mt-2">
                  <p className="mb-1 text-[11px] font-extrabold text-sky-700">読解ルール</p>
                  <ReadingRuleCard rule={questionRule} compact />
                </div>
              </div>
            )}
          </fieldset>
          )
        })}
      </div>

      {checked ? (
        <div className="mt-4 space-y-2">
          <div className="rounded-2xl bg-brand-50 p-3 text-center">
            <div className="font-display text-lg font-extrabold text-brand-700">
              {correct}/{questions.length}問 正解
            </div>
            <div className="text-xs font-bold text-brand-600/70">読了として記録しました</div>
          </div>
          <ExamAfterAnswer id={passageId} />
          <Button full variant="ghost" onClick={retry}>
            <Refresh size={16} /> 回答をやり直す
          </Button>
        </div>
      ) : (
        <p className="mt-4 text-center text-xs font-bold text-ink/50" data-reading-check-progress>
          {`選ぶと、その問題をすぐ答え合わせします（${Object.keys(answers).length}/${questions.length}問）`}
        </p>
      )}
    </Card>
  )
}
