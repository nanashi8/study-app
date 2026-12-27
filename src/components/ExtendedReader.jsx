import { useEffect, useMemo, useRef, useState } from 'react'
import { useSessionState } from '../lib/useSessionResume.js'
import { useScreenParam, useStore, useContentSettings } from '../store/useStore.js'
import { getLevel } from '../data/levels.js'
import { resolvePassageWord } from '../data/passage-gloss.js'
import { analyzeReadingSentence } from '../lib/reading-grammar.js'
import { dismissSpeechPlayer, playSpeechItems } from '../lib/speech-player.js'
import { ReadingComprehensionCheck } from './ReadingComprehensionCheck.jsx'
import { SpeechSettingsButton } from './SpeechSettingsButton.jsx'
import { Button, Chip, IconButton } from './ui.jsx'
import { LayeredReadingText } from './LayeredReadingText.jsx'
import { ReadingSteps, ReadingStepTool, isReadingTextStep, readReadingStep } from './ReadingSteps.jsx'
import { ReadingPrepPanel } from '../screens/ReadingPrep.jsx'
import { ParagraphFlow, ParagraphGuideNote } from './ParagraphGuides.jsx'
import { ExamAfterAnswer, GistAfterReading, SvocParagraphGuide, SvocSentenceNote } from './SvocReadingGuide.jsx'
import { svocReadingGuideFor } from '../lib/svocReadingGuide.js'
import { READING_PARAGRAPH_GUIDES } from '../data/reading-paragraph-guides.js'
import { readingKeypointFor } from '../data/reading-keypoints.js'
import { readingLiteralUnits } from '../data/reading-literal/index.js'
import { readingPhraseAt } from '../data/reading-phrase-taps.js'
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Close,
  SpeakerWave,
} from './Icons.jsx'

const sectionStorageKey = (passageId) => `study-app:extended-reading-section:v1:${passageId}`

function storedSectionIndex(passage) {
  if (typeof sessionStorage === 'undefined') return 0
  try {
    const parsed = Number(sessionStorage.getItem(sectionStorageKey(passage.id)))
    return Number.isInteger(parsed) && parsed >= 0 && parsed < passage.sections.length ? parsed : 0
  } catch {
    return 0
  }
}

function saveSectionIndex(passageId, sectionIndex) {
  if (typeof sessionStorage === 'undefined') return
  try {
    sessionStorage.setItem(sectionStorageKey(passageId), String(sectionIndex))
  } catch {
    // 保存領域を使えない環境でも、読解自体は続ける。
  }
}

function paragraphGroups(sentences) {
  const groups = []
  for (const sentence of sentences) {
    if (!groups.length || sentence.paragraphStart) groups.push([])
    groups.at(-1).push(sentence)
  }
  return groups
}

export function ExtendedReader({ passage, defaultStep = 'words' }) {
  const navigate = useStore((state) => state.navigate)
  const back = useStore((state) => state.back)
  const settings = useContentSettings()
  const [sectionIndex, setSectionIndex] = useState(() => storedSectionIndex(passage))
  // 段（①準備〜⑥読解チェック）は params に置き、語の詳細などから戻ったときも同じ段・同じ位置から読み続ける。
  // 節ごとに①〜⑥を読む。節の前後は画面下部のコントロールで移る。
  const [step, setStep] = useScreenParam('readingView', (value) => readReadingStep(value, defaultStep))
  const [readingChecked, setReadingChecked] = useSessionState('readingChecked', false)
  const scrollRef = useRef(null)
  const level = getLevel(passage.level)
  const section = passage.sections[sectionIndex]
  const paragraphs = useMemo(() => paragraphGroups(section.sentences), [section])
  // 散文へ書き直した長文は、受験長文と同じ4段の見え方（語順訳・構造台帳）で読む。
  const sentenceAnalyses = useMemo(
    () => (passage.annotated ? passage.sentences.map((item) => analyzeReadingSentence(item)) : []),
    [passage],
  )
  // ④文型に出す段落ごとの読み方と文ごとの読み方の一言（requests/2026-12-18-reading-key-points-no-spoiler.json）
  const svocGuide = useMemo(() => svocReadingGuideFor(passage.id), [passage])
  const layeredParagraphs = useMemo(
    () => paragraphs.map((paragraph) => paragraph.map((sentence) => ({
      index: passage.sentences.indexOf(sentence),
      sentence,
    }))),
    [paragraphs, passage],
  )
  const finalSection = sectionIndex === passage.sections.length - 1
  // 段落解説は本文全体の段落の順（reading-paragraph-guides.js）。この節の段落が全体の何番目かを数えて合わせる。
  const [showParagraphGuide, setShowParagraphGuide] = useScreenParam('showParagraphGuide', (value) => value === true)
  const paragraphNumbers = useMemo(() => {
    const numbers = new Map()
    let number = 0
    passage.sentences.forEach((sentence, index) => {
      if (index === 0 || sentence.paragraphStart) number += 1
      numbers.set(index, number)
    })
    return layeredParagraphs.map((paragraph) => numbers.get(paragraph[0].index))
  }, [passage, layeredParagraphs])
  const allGuides = READING_PARAGRAPH_GUIDES[passage.id] ?? []
  const sectionGuides = paragraphNumbers.map((number) => allGuides[number - 1])

  useEffect(() => dismissSpeechPlayer, [])

  useEffect(() => {
    saveSectionIndex(passage.id, sectionIndex)
  }, [passage.id, sectionIndex])

  const moveToSection = (nextIndex) => {
    const bounded = Math.max(0, Math.min(passage.sections.length - 1, nextIndex))
    dismissSpeechPlayer()
    setSectionIndex(bounded)
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }

  const speakSection = () => {
    playSpeechItems(section.sentences.map((sentence) => ({
      label: sentence.en,
      text: sentence.en,
      style: 'passage',
    })), {
      title: `${sectionIndex + 1}. ${section.titleJa}`,
      rate: settings.ttsRate,
      voiceURI: settings.ttsVoiceURI,
      japaneseVoiceURI: settings.ttsJapaneseVoiceURI,
      autoAdvance: true,
      pauseBetweenItemsMs: 180,
    })
  }

  const sectionIntro = (
    <section className="rounded-2xl border border-brand-100 bg-brand-50/70 p-3" data-extended-reading-section={sectionIndex + 1}>
      <p className="text-[10px] font-extrabold text-brand-600">節 {sectionIndex + 1}/{passage.sections.length}</p>
      <h2 lang="en" className="mt-0.5 font-display text-xl font-extrabold text-ink">{section.title}</h2>
      <p className="mt-0.5 text-sm font-extrabold text-ink/65">{section.titleJa}</p>
      <p className="mt-2 text-[11px] font-bold text-ink/55">この節 {section.wordCount}語</p>
      <p className="mt-2 text-xs font-bold leading-relaxed text-ink/55">{section.summaryJa}</p>
    </section>
  )

  return (
    <div
      className="flex h-full flex-col"
      data-extended-reading={passage.id}
      data-extended-reading-target-words={passage.targetWords}
    >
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
        <Chip color={level.color} className="shrink-0">約{passage.targetWords.toLocaleString()}語</Chip>
      </header>

      <ReadingSteps
        step={step}
        onStepChange={setStep}
        scrollKey="extended-reader"
        scrollRef={scrollRef}
        prep={(
          <div className="space-y-4">
            {sectionIntro}
            <ReadingPrepPanel
              onRead={() => setStep('words')}
              onOpenSvoc={() => setStep('svoc')}
              scrollToTop={() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 }}
            />
          </div>
        )}
        renderText={(view) => (
          <>
            {sectionIntro}
            {showParagraphGuide && <div className="mt-3"><ParagraphFlow guides={sectionGuides} numbers={paragraphNumbers} /></div>}
            <article className="mt-3 rounded-3xl bg-white px-3 py-5 shadow-card">
              <LayeredReadingText
                view={view}
                paragraphs={layeredParagraphs}
                afterParagraph={(paragraphIndex) => view !== 'svoc' && showParagraphGuide && (
                  <ParagraphGuideNote guide={sectionGuides[paragraphIndex]} number={paragraphNumbers[paragraphIndex]} />
                )}
                svocNoteFor={(index) => <SvocSentenceNote note={svocGuide?.sentenceNotes[index]} />}
                svocAfterParagraph={(paragraphIndex) => <SvocParagraphGuide paragraph={svocGuide?.paragraphs[paragraphNumbers[paragraphIndex] - 1]} />}
                analysisFor={(index) => sentenceAnalyses[index]}
                literalFor={(index) => readingLiteralUnits(passage.id, index, passage.sentences[index].en)}
                phraseAt={(index, wordIndex) => readingPhraseAt(passage.id, index, wordIndex)}
                contextId={passage.id}
                resolveWord={(key, index) => resolvePassageWord(key, passage.sentences[index]?.gloss)}
                keypointFor={(index) => readingKeypointFor(passage.sentences[index])}
              />
            </article>
            {view === 'japanese' && finalSection && <GistAfterReading id={passage.id} />}
          </>
        )}
        check={(
          <div className="space-y-4" data-reading-check-step>
            {finalSection ? (
              <>
                <ReadingComprehensionCheck
                  passageId={passage.id}
                  onStatusChange={setReadingChecked}
                />
                {readingChecked && (
                  <Button full size="lg" onClick={() => navigate('readingSummary', { passageId: passage.id })}>
                    単語まとめへ <ArrowRight size={18} />
                  </Button>
                )}
              </>
            ) : (
              <Button
                full
                size="lg"
                onClick={() => {
                  moveToSection(sectionIndex + 1)
                  setStep('words')
                }}
                data-extended-reading-next-section
              >
                次の節へ（{sectionIndex + 2}. {passage.sections[sectionIndex + 1].titleJa}） <ChevronRight size={18} />
              </Button>
            )}
          </div>
        )}
        toolsFor={(current) => (
          <>
            <div className="flex shrink-0 items-center gap-0.5 rounded-full bg-brand-50" data-reading-section-navigation>
              <button
                type="button"
                aria-label="前の節"
                disabled={sectionIndex === 0}
                onClick={() => moveToSection(sectionIndex - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-brand-700 active:bg-brand-100 disabled:opacity-30"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="whitespace-nowrap text-[11px] font-extrabold text-brand-700" aria-live="polite">
                節 {sectionIndex + 1}/{passage.sections.length}
              </span>
              <button
                type="button"
                aria-label="次の節"
                disabled={finalSection}
                onClick={() => moveToSection(sectionIndex + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-brand-700 active:bg-brand-100 disabled:opacity-30"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            {isReadingTextStep(current) && (
              <ReadingStepTool onClick={speakSection}>
                <SpeakerWave size={13} /> この節を聴く
              </ReadingStepTool>
            )}
            {isReadingTextStep(current) && (
              <ReadingStepTool pressed={showParagraphGuide} onClick={() => setShowParagraphGuide((value) => !value)}>
                <BookOpen size={13} /> 段落解説 {showParagraphGuide ? 'ON' : 'OFF'}
              </ReadingStepTool>
            )}
          </>
        )}
      />


    </div>
  )
}
