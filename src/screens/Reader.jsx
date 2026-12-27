import { useMemo, useEffect, useRef } from 'react'
import { useSessionState } from '../lib/useSessionResume.js'
import { useScreenParam, useStore, useContentSettings } from '../store/useStore.js'
import { getPassage } from '../data/passages.js'
import { getLevel } from '../data/levels.js'
import { resolvePassageWord } from '../data/passage-gloss.js'
import {
  analyzePassageParagraphs,
  analyzeReadingSentence,
} from '../lib/reading-grammar.js'
import {
  dismissSpeechPlayer,
  playSpeechItems,
} from '../lib/speech-player.js'
import { SpeechSettingsButton } from '../components/SpeechSettingsButton.jsx'
import { Button, Chip, IconButton } from '../components/ui.jsx'
import { Close, SpeakerWave, ArrowRight, BookOpen } from '../components/Icons.jsx'
import { ReadingComprehensionCheck } from '../components/ReadingComprehensionCheck.jsx'
import { ExtendedReader } from '../components/ExtendedReader.jsx'
import { LayeredReadingText } from '../components/LayeredReadingText.jsx'
import { ReadingSteps, ReadingStepTool, readReadingStep } from '../components/ReadingSteps.jsx'
import { ReadingPrepPanel } from './ReadingPrep.jsx'
import { ParagraphFlow, ParagraphGuideNote } from '../components/ParagraphGuides.jsx'
import { readingKeypointFor } from '../data/reading-keypoints.js'
import { ExamAfterAnswer, GistAfterReading, SvocParagraphGuide, SvocSentenceNote } from '../components/SvocReadingGuide.jsx'
import { svocReadingGuideFor } from '../lib/svocReadingGuide.js'
import { readingLiteralUnits } from '../data/reading-literal/index.js'
import { readingPhraseAt } from '../data/reading-phrase-taps.js'

// 段（①準備〜⑥読解チェック）と段落解説の表示は params に置き、語の詳細などから戻ったときも同じ段・同じ位置から読み続ける。
const readShown = (value) => value === true

// 「準備して読む」（readingPrep）は、同じ読む画面を①準備の段から開く。
export function ReadingPrepScreen() {
  return <ReaderScreen defaultStep="prep" />
}

export function ReaderScreen({ defaultStep = 'words' }) {
  const params = useStore((s) => s.params)
  const passageId = params.passageId
  const navigate = useStore((s) => s.navigate)
  const back = useStore((s) => s.back)
  const settings = useContentSettings()
  const passage = getPassage(passageId)

  const [step, setStep] = useScreenParam('readingView', (value) => readReadingStep(value, defaultStep))
  const [showParagraphGuide, setShowParagraphGuide] = useScreenParam('showParagraphGuide', readShown)
  const [readingChecked, setReadingChecked] = useSessionState('readingChecked', false)
  const scrollRef = useRef(null)

  const sentenceAnalyses = useMemo(
    () => passage && !passage.extended
      ? passage.sentences.map((item) => analyzeReadingSentence(item))
      : [],
    [passage],
  )
  const paragraphGuides = useMemo(
    () => passage && !passage.extended ? analyzePassageParagraphs(passage) : [],
    [passage],
  )
  // ④文型に出す段落ごとの読み方と文ごとの読み方の一言（requests/2026-12-18-reading-key-points-no-spoiler.json）
  const svocGuide = useMemo(() => (passage ? svocReadingGuideFor(passage.id) : null), [passage])

  const paragraphs = useMemo(() => {
    if (passage?.extended) return []
    const groups = []
    for (const [index, item] of (passage?.sentences ?? []).entries()) {
      if (!groups.length || item.paragraphStart) groups.push([])
      groups.at(-1).push({ sentence: item, index })
    }
    return groups
  }, [passage])
  // 画面を離れたら必ず止める
  useEffect(() => dismissSpeechPlayer, [])

  if (!passage) {
    return (
      <div className="relative flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
        <div className="absolute right-3 top-3">
          <SpeechSettingsButton compact />
        </div>
        <p className="font-bold text-ink/50">長文が見つかりませんでした。</p>
        <Button onClick={back}>戻る</Button>
      </div>
    )
  }

  if (passage.extended) return <ExtendedReader passage={passage} defaultStep={defaultStep} />

  const level = getLevel(passage.level)
  const readAloud = () => playSpeechItems(
    passage.sentences.map((item) => ({ label: item.en, text: item.en, style: 'passage' })),
    {
      title: '長文・全文',
      rate: settings.ttsRate,
      voiceURI: settings.ttsVoiceURI,
      japaneseVoiceURI: settings.ttsJapaneseVoiceURI,
      autoAdvance: true,
      pauseBetweenItemsMs: 250,
    },
  )

  return (
    <div className="flex h-full flex-col">
      {/* ヘッダー */}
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
        scrollKey="reader"
        scrollRef={scrollRef}
        prep={(
          <ReadingPrepPanel
            onRead={() => setStep('words')}
            onOpenSvoc={() => setStep('svoc')}
            scrollToTop={() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 }}
          />
        )}
        check={(
          <div className="space-y-4" data-reading-check-step>
            <ReadingComprehensionCheck
              passageId={passageId}
              onStatusChange={setReadingChecked}
            />
            {readingChecked && (
              <Button full size="lg" onClick={() => navigate('readingSummary', { passageId, returnTo: params.returnTo })}>
                単語まとめへ <ArrowRight size={18} />
              </Button>
            )}
          </div>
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
          <>
            {showParagraphGuide && <ParagraphFlow guides={paragraphGuides} />}
            <div className="rounded-3xl bg-white px-3 py-5 shadow-card">
              <LayeredReadingText
                view={view}
                paragraphs={paragraphs}
                analysisFor={(index) => sentenceAnalyses[index]}
                literalFor={(index) => readingLiteralUnits(passage.id, index, passage.sentences[index].en)}
                phraseAt={(index, wordIndex) => readingPhraseAt(passage.id, index, wordIndex)}
                contextId={passage.id}
                resolveWord={(key, index) => resolvePassageWord(key, passage.sentences[index]?.gloss)}
                keypointFor={(index) => readingKeypointFor(passage.sentences[index])}
                afterParagraph={(paragraphIndex) => view !== 'svoc' && showParagraphGuide && (
                  <ParagraphGuideNote guide={paragraphGuides[paragraphIndex]} number={paragraphIndex + 1} />
                )}
                svocNoteFor={(index) => <SvocSentenceNote note={svocGuide?.sentenceNotes[index]} />}
                svocAfterParagraph={(paragraphIndex) => <SvocParagraphGuide paragraph={svocGuide?.paragraphs[paragraphIndex]} />}
              />
            </div>
            {view === 'japanese' && <GistAfterReading id={passage.id} />}
          </>
        )}
      />
    </div>
  )
}
