import { useEffect, useMemo, useRef, useState } from 'react'
import { useContentSettings, useScreenParam, useStore } from '../store/useStore.js'
import {
  BASIC_READING_KINDS,
  BASIC_READING_QUIZ_DOMAIN,
  basicReadingPassagesForLevel,
  basicReadingQuestionId,
  basicReadingThemeLabel,
  getBasicReadingPassage,
} from '../data/basic-reading/index.js'
import { getLevel } from '../data/levels.js'
import { READING_RULES_BY_ID, getReadingRulePhase } from '../data/reading-rules.js'
import {
  basicReadingParagraphs,
  basicReadingWordCount,
} from '../lib/basicReading.js'
import { limitQuizChoices, UNKNOWN_CHOICE_ID } from '../lib/quizChoices.js'
import { dismissSpeechPlayer, playSpeechItems } from '../lib/speech-player.js'
import { analyzeBasicReadingSentence, basicReadingWordMeaning } from '../lib/basicReadingSentence.js'
import { ChoiceExplanations } from '../components/ChoiceExplanations.jsx'
import { LayeredReadingText } from '../components/LayeredReadingText.jsx'
import { ReadingSteps, ReadingStepTool, readReadingStep } from '../components/ReadingSteps.jsx'
import { BasicReadingPrepPanel } from './BasicReadingPrep.jsx'
import { ParagraphFlow, ParagraphGuideNote } from '../components/ParagraphGuides.jsx'
import { ExamAfterAnswer, GistAfterReading, SvocParagraphGuide, SvocSentenceNote } from '../components/SvocReadingGuide.jsx'
import { svocReadingGuideFor } from '../lib/svocReadingGuide.js'
import { READING_PARAGRAPH_GUIDES } from '../data/reading-paragraph-guides.js'
import { readingKeypointFor } from '../data/reading-keypoints.js'
import { readingLiteralUnits } from '../data/reading-literal/index.js'
import { readingPhraseAt } from '../data/reading-phrase-taps.js'
import { ReadingRuleCard } from '../components/ReadingRuleCard.jsx'
import { SpeechSettingsButton } from '../components/SpeechSettingsButton.jsx'
import { UnknownChoiceButton } from '../components/UnknownChoiceButton.jsx'
import { Button, Chip, IconButton, cx } from '../components/ui.jsx'
import { ArrowRight, BookOpen, Close, Refresh, SpeakerWave } from '../components/Icons.jsx'
import { playAnswerSound, playCompleteSoon } from '../lib/soundEffects.js'

const draftKey = (passageId) => `study-app:basic-reading:v1:${passageId}`

// 答えている途中で辞書や暗記へ移っても、戻ったときに同じ回答から続けられるよう、端末の一時保存に置く。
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

// 文の番号（問題の「第N文」の目印）。押せる文の中に置き、文の書き出しの左上に重ねて幅をとらない。
// 行の幅をとると、行の頭から始まる文がどれも少し右へずれ、段落の第1文の字下げと見分けにくくなる。
// 文の番号。ルールの問題が「第8文」と指すので、本文のどの段でも文の頭に小さく出す。
function SentenceNumber({ number }) {
  return (
    <span
      className="pointer-events-none absolute -left-1 -top-1 select-none indent-0 text-[10px] font-black leading-none text-ink/30"
      aria-hidden="true"
      data-sentence-number
    >
      {number}
    </span>
  )
}

function RuleQuestion({ passage, lesson, index, answer, checked, onChoose }) {
  const rule = READING_RULES_BY_ID[lesson.rule]
  const phase = getReadingRulePhase(rule.phase)
  const questionId = basicReadingQuestionId(passage, lesson)
  const correctText = lesson.choices[lesson.answer][0]
  // 教材は4択、出題は「3択＋わからない」。解説も出題した選択肢だけを並べる。
  const shown = limitQuizChoices(lesson.choices, (_, choiceIndex) => choiceIndex === lesson.answer, { seed: questionId, balanceLength: true })
  const rows = shown.map(([text, note]) => ({
    id: text,
    heading: text,
    body: note,
    correct: text === correctText,
    chosen: answer === text,
  }))
  const unknown = answer === UNKNOWN_CHOICE_ID

  return (
    <fieldset className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200" data-basic-reading-question={questionId}>
      <legend className="sr-only">{`問${index + 1}`}</legend>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-black text-ink/45">問{index + 1}</span>
        <Chip color={phase.color}>{phase.step}. {phase.label}</Chip>
      </div>
      <p className="mt-1.5 text-xs font-extrabold text-sky-700">ルール：{rule.title}</p>
      <p className="mt-1.5 text-sm font-extrabold leading-relaxed text-ink">{lesson.question}</p>
      <div className="mt-3 space-y-2">
        {shown.map(([text]) => {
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
              className={cx('w-full rounded-xl border-2 px-3 py-2.5 text-left text-sm font-bold transition-colors', tone)}
            >
              {text}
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
        <div className="mt-3 space-y-2" data-basic-reading-explanation={questionId}>
          <p className={cx('text-sm font-extrabold', answer === correctText ? 'text-emerald-600' : 'text-rose-600')}>
            {answer === correctText ? '正解' : unknown ? 'わからない（正解を確かめよう）' : '不正解'}
          </p>
          <div className="rounded-xl bg-sky-50 px-3 py-2.5">
            <p className="text-[10px] font-extrabold text-sky-700">この本文での使い方</p>
            <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink/75">{lesson.how}</p>
          </div>
          <ul className="space-y-1" aria-label="ルールを使う文">
            {lesson.sentences.map((sentenceIndex) => (
              <li key={sentenceIndex} className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold leading-relaxed text-ink/70">
                <span className="font-black text-amber-700">第{sentenceIndex + 1}文 </span>
                <span className="font-display text-english text-ink">{passage.sentences[sentenceIndex].en}</span>
                <span className="mt-0.5 block text-ink/55">{passage.sentences[sentenceIndex].ja}</span>
              </li>
            ))}
          </ul>
          <ChoiceExplanations title={`選択肢の説明（${rows.length}つすべて）`} name="basic-reading" rows={rows} />
          <ReadingRuleCard rule={rule} compact />
        </div>
      )}
    </fieldset>
  )
}

// 次の長文へ進むと同じ画面のまま params だけが変わるので、長文ごとに中身を作り直す。
export function BasicReadingLessonScreen({ defaultStep = 'words' }) {
  const passageId = useStore((state) => state.params.passageId)
  return <BasicReadingLesson key={passageId ?? ''} passageId={passageId} defaultStep={defaultStep} />
}

// 「準備して読む」（basicReadingPrep）は、同じ学習の画面を①準備の段から開く。
export function BasicReadingPrepScreen() {
  return <BasicReadingLessonScreen defaultStep="prep" />
}

function BasicReadingLesson({ passageId, defaultStep }) {
  const navigate = useStore((state) => state.navigate)
  const back = useStore((state) => state.back)
  const markReadingDone = useStore((state) => state.markReadingDone)
  const recordContentQuizResult = useStore((state) => state.recordContentQuizResult)
  const recordSkillResult = useStore((state) => state.recordSkillResult)
  const settings = useContentSettings()
  const passage = getBasicReadingPassage(passageId)
  // 段（①準備〜⑥ルールの問題）は params に置き、語の詳細などから戻ったときも同じ段で読み続ける。
  const [step, setStep] = useScreenParam('readingView', (value) => readReadingStep(value, defaultStep))
  const scrollRef = useRef(null)
  // 段落解説（②〜⑤の段で、画面下部の「段落解説」を押すと出す）。
  const [showParagraphGuide, setShowParagraphGuide] = useScreenParam('showParagraphGuide', (value) => value === true)
  const initial = useRef(readDraft(passageId)).current
  const [answers, setAnswers] = useState(initial.answers)
  const [checked, setChecked] = useState(initial.checked)

  useEffect(() => {
    if (passage) writeDraft(passage.id, { answers, checked })
  }, [answers, checked, passage])

  // 画面を離れたら読み上げを止める。
  useEffect(() => dismissSpeechPlayer, [])

  // 全問に答えたら記録する（フックは早期 return より前に置く。記録の関数は下の check）。
  const allAnswered = Boolean(passage) && passage.lessons.every((lesson) => answers[lesson.rule] != null)
  const checkRef = useRef(null)
  useEffect(() => {
    if (allAnswered && !checked) checkRef.current?.()
  }, [allAnswered]) // eslint-disable-line react-hooks/exhaustive-deps
  // ④文型に出す段落ごとの読み方と文ごとの読み方の一言（requests/2026-12-18-reading-key-points-no-spoiler.json）
  const svocGuide = useMemo(() => (passage ? svocReadingGuideFor(passage.id) : null), [passage])

  if (!passage) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
        <p className="font-bold text-ink/50">長文が見つかりませんでした。</p>
        <Button onClick={back}>戻る</Button>
      </div>
    )
  }

  const level = getLevel(passage.level)
  const paragraphs = basicReadingParagraphs(passage)
  const paragraphGuides = READING_PARAGRAPH_GUIDES[passage.id] ?? []
  const lessons = passage.lessons
  const answeredAll = lessons.every((lesson) => answers[lesson.rule] != null)
  const correctCount = lessons.filter((lesson) => answers[lesson.rule] === lesson.choices[lesson.answer][0]).length
  const levelPassages = basicReadingPassagesForLevel(passage.level)
  const nextPassage = levelPassages[levelPassages.findIndex((item) => item.id === passage.id) + 1] ?? null

  // 選んだ問題は、その場で答え合わせする（2026-12-07）。全問に答えたら記録する。
  const choose = (rule, value) => {
    if (checked || answers[rule] != null) return
    setAnswers((current) => ({ ...current, [rule]: value }))
    const lesson = lessons.find((item) => item.rule === rule)
    if (lesson) playAnswerSound(value === lesson.choices[lesson.answer][0])
  }

  const check = () => {
    if (!answeredAll) return
    setChecked(true)
    playCompleteSoon()
    markReadingDone(passage.id)
    for (const lesson of lessons) {
      const correct = answers[lesson.rule] === lesson.choices[lesson.answer][0]
      recordContentQuizResult(BASIC_READING_QUIZ_DOMAIN, basicReadingQuestionId(passage, lesson), correct ? 1 : 0, 1)
    }
    recordSkillResult('reading', correctCount, lessons.length)
  }

  checkRef.current = check

  const retry = () => {
    setAnswers({})
    setChecked(false)
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }

  const readAloud = () => playSpeechItems(
    passage.sentences.map((sentence) => ({ label: sentence.en, text: sentence.en, style: 'passage' })),
    {
      title: '基礎長文・全文',
      rate: settings.ttsRate,
      voiceURI: settings.ttsVoiceURI,
      japaneseVoiceURI: settings.ttsJapaneseVoiceURI,
      autoAdvance: true,
      pauseBetweenItemsMs: 250,
    },
  )

  return (
    <div className="flex h-full flex-col" data-basic-reading-lesson={passage.id}>
      <header
        className="flex items-center gap-1 px-2 py-2.5"
        style={{ background: `linear-gradient(to bottom, ${level.color}22, transparent)` }}
      >
        <IconButton onClick={back} aria-label="閉じる">
          <Close size={22} />
        </IconButton>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-english font-extrabold text-ink">{passage.title}</h1>
          <p className="truncate text-xs font-bold text-ink/50">{passage.titleJa}</p>
        </div>
        <SpeechSettingsButton compact />
        <Chip color={level.color}>英検{level.label}</Chip>
      </header>

      <ReadingSteps
        step={step}
        onStepChange={setStep}
        scrollKey="basicReadingLesson"
        scrollRef={scrollRef}
        prep={(
          <BasicReadingPrepPanel
            onRead={() => setStep('words')}
            onOpenSvoc={() => setStep('svoc')}
            scrollToTop={() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 }}
          />
        )}
        tools={(
          <>
            <ReadingStepTool onClick={readAloud}>
              <SpeakerWave size={13} /> 全文を読み上げ
            </ReadingStepTool>
            <ReadingStepTool pressed={showParagraphGuide} onClick={() => setShowParagraphGuide((value) => !value)}>
              <BookOpen size={13} /> 段落解説 {showParagraphGuide ? 'ON' : 'OFF'}
            </ReadingStepTool>
          </>
        )}
        renderText={(view) => (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-extrabold text-brand-700">{basicReadingThemeLabel(passage)}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-extrabold text-ink/60">{BASIC_READING_KINDS[passage.kind]}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-extrabold text-ink/60">本文 {basicReadingWordCount(passage)}語</span>
            </div>
            {showParagraphGuide && <ParagraphFlow guides={paragraphGuides} />}
            <div className="rounded-3xl bg-white px-3 py-5 shadow-card" data-basic-reading-passage-text>
              <LayeredReadingText
                view={view}
                paragraphs={paragraphs.map((paragraph) => paragraph.map(({ item, index }) => ({ index, sentence: item })))}
                analysisFor={(index) => analyzeBasicReadingSentence(passage, index)}
                literalFor={(index) => readingLiteralUnits(passage.id, index, passage.sentences[index].en)}
                phraseAt={(index, wordIndex) => readingPhraseAt(passage.id, index, wordIndex)}
                contextId={passage.id}
                resolveWord={(key) => basicReadingWordMeaning(passage, key)}
                keypointFor={(index) => readingKeypointFor(passage.sentences[index])}
                renderNumber={(item) => <SentenceNumber number={item.index + 1} />}
                afterParagraph={(paragraphIndex) => view !== 'svoc' && showParagraphGuide && (
                  <ParagraphGuideNote guide={paragraphGuides[paragraphIndex]} number={paragraphIndex + 1} />
                )}
                svocNoteFor={(index) => <SvocSentenceNote note={svocGuide?.sentenceNotes[index]} />}
                svocAfterParagraph={(paragraphIndex) => <SvocParagraphGuide paragraph={svocGuide?.paragraphs[paragraphIndex]} />}
              />
            </div>
            {view === 'japanese' && <GistAfterReading id={passage.id} />}
          </div>
        )}
        check={(
          <section className="relative space-y-3" data-basic-reading-questions>
            <h2 className="px-1 font-display text-base font-extrabold text-ink">ルールを使って解く</h2>
            <div className="space-y-3">
              {lessons.map((lesson, index) => (
                <RuleQuestion
                  key={lesson.rule}
                  passage={passage}
                  lesson={lesson}
                  index={index}
                  answer={answers[lesson.rule]}
                  checked={checked || answers[lesson.rule] != null}
                  onChoose={(value) => choose(lesson.rule, value)}
                />
              ))}
            </div>
            {answeredAll && <ExamAfterAnswer id={passage.id} />}
            {checked ? (
              <>
                <div className="rounded-2xl bg-brand-50 p-3 text-center" data-basic-reading-score={`${correctCount}/${lessons.length}`}>
                  <p className="font-display text-lg font-extrabold text-brand-700">{correctCount}/{lessons.length}問 正解</p>
                  <p className="text-xs font-bold text-brand-600/70">読んだ長文として記録しました</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="secondary" className="min-h-12" onClick={retry}>
                    <Refresh size={16} /> 解き直す
                  </Button>
                  <Button
                    className="min-h-12"
                    onClick={() => (nextPassage
                      ? navigate('basicReadingLesson', { passageId: nextPassage.id })
                      : navigate('basicReading', { level: passage.level }))}
                  >
                    {nextPassage ? '次の長文へ' : '級の一覧へ'} <ArrowRight size={18} />
                  </Button>
                </div>
              </>
            ) : (
              <p className="text-center text-xs font-bold text-ink/50" data-basic-reading-check-progress>
                {`選ぶと、その問題をすぐ答え合わせします（${Object.keys(answers).length}/${lessons.length}問）`}
              </p>
            )}
          </section>
        )}
      />
    </div>
  )
}
