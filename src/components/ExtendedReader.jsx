import { useEffect, useMemo, useRef, useState } from 'react'
import { useScreenParam, useStore, useContentSettings } from '../store/useStore.js'
import { getLevel } from '../data/levels.js'
import { getWord } from '../data/vocab.js'
import { resolvePassageWord } from '../data/passage-gloss.js'
import { analyzeReadingSentence } from '../lib/reading-grammar.js'
import { dismissSpeechPlayer, playSpeechItems } from '../lib/speech-player.js'
import { ReadingComprehensionCheck } from './ReadingComprehensionCheck.jsx'
import { Sheet } from './Sheet.jsx'
import { SpeakButton } from './SpeakButton.jsx'
import { SpeechSettingsButton } from './SpeechSettings.jsx'
import { useWordBookSlot, wordBookSlotButtonText } from './WordBookSlot.jsx'
import { wordBookRef } from '../lib/wordBooks.js'
import { Button, Chip, IconButton } from './ui.jsx'
import { MeaningText } from './MeaningText.jsx'
import { LayeredReadingText } from './LayeredReadingText.jsx'
import { ReadingSteps, ReadingStepTool, isReadingTextStep, readReadingStep } from './ReadingSteps.jsx'
import { ReadingPrepPanel } from '../screens/ReadingPrep.jsx'
import { readingKeypointFor } from '../data/reading-keypoints.js'
import { readingLiteralUnits } from '../data/reading-literal/index.js'
import { readingPhraseAt } from '../data/reading-phrase-taps.js'
import {
  ArrowRight,
  Bookmark,
  BookmarkFilled,
  ChevronLeft,
  ChevronRight,
  Close,
  Link,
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
  const recordVocabHistory = useStore((state) => state.recordVocabHistory)
  const [sectionIndex, setSectionIndex] = useState(() => storedSectionIndex(passage))
  // 段（①準備〜⑥読解チェック）は params に置き、語の詳細などから戻ったときも同じ段・同じ位置から読み続ける。
  // 節ごとに①〜⑥を読む。節の前後は画面下部のコントロールで移る。
  const [step, setStep] = useScreenParam('readingView', (value) => readReadingStep(value, defaultStep))
  const [activeWord, setActiveWord] = useState(null)
  // 単語帳ボタンは、画面下部の「単語帳」で選んだ登録先に入れる・外す。
  const wordBook = useWordBookSlot(activeWord?.id ? [wordBookRef(activeWord.id)] : [], { label: activeWord?.surface })
  const inWordBook = wordBook.inBook
  const [readingChecked, setReadingChecked] = useState(false)
  const scrollRef = useRef(null)
  const level = getLevel(passage.level)
  const section = passage.sections[sectionIndex]
  const paragraphs = useMemo(() => paragraphGroups(section.sentences), [section])
  const sectionTargetIds = useMemo(
    () => new Set(section.targetVocabularyIds ?? []),
    [section],
  )
  const vocabularyCases = section.vocabularyCases ?? []
  // 散文へ書き直した長文は、受験長文と同じ4段の見え方（語順訳・構造台帳）で読む。
  const sentenceAnalyses = useMemo(
    () => (passage.annotated ? passage.sentences.map((item) => analyzeReadingSentence(item)) : []),
    [passage],
  )
  const layeredParagraphs = useMemo(
    () => paragraphs.map((paragraph) => paragraph.map((sentence) => ({
      index: passage.sentences.indexOf(sentence),
      sentence,
    }))),
    [paragraphs, passage],
  )
  const finalSection = sectionIndex === passage.sections.length - 1

  useEffect(() => dismissSpeechPlayer, [])

  useEffect(() => {
    saveSectionIndex(passage.id, sectionIndex)
  }, [passage.id, sectionIndex])

  const moveToSection = (nextIndex) => {
    const bounded = Math.max(0, Math.min(passage.sections.length - 1, nextIndex))
    dismissSpeechPlayer()
    setActiveWord(null)
    setSectionIndex(bounded)
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }

  const openWord = (surface, resolved) => {
    playSpeechItems([{ text: surface, label: surface, style: 'word' }], {
      title: '単語の読み上げ',
      rate: settings.ttsRate,
      voiceURI: settings.ttsVoiceURI,
      japaneseVoiceURI: settings.ttsJapaneseVoiceURI,
    })
    if (resolved?.id) recordVocabHistory(resolved.id)
    const dictionaryWord = resolved?.id ? getWord(resolved.id) : null
    setActiveWord({
      surface,
      id: resolved?.id ?? null,
      ja: dictionaryWord?.meaning ?? resolved?.ja ?? null,
      dictionaryWord,
    })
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

  // その節の重点語が出てきたところに色を付ける。
  const targetWord = (token, index) => {
    const resolved = resolvePassageWord(token.key, passage.sentences[index]?.gloss)
    return Boolean(resolved?.id && sectionTargetIds.has(resolved.id))
  }

  const sectionIntro = (
    <section className="rounded-2xl border border-brand-100 bg-brand-50/70 p-3" data-extended-reading-section={sectionIndex + 1}>
      <p className="text-[10px] font-extrabold text-brand-600">節 {sectionIndex + 1}/{passage.sections.length}</p>
      <h2 lang="en" className="mt-0.5 font-display text-xl font-extrabold text-ink">{section.title}</h2>
      <p className="mt-0.5 text-sm font-extrabold text-ink/65">{section.titleJa}</p>
      <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-bold text-ink/55">
        <span>この節 {section.wordCount}語</span>
        <span>・ 重点語 {section.targetVocabularyIds.length}語</span>
      </div>
      <p className="mt-2 text-xs font-bold leading-relaxed text-ink/55">
        {`${section.summaryJa} 黄色の語はこの節の重点語です。`}
      </p>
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
          <h1 className="truncate font-display text-base font-extrabold text-ink">{passage.title}</h1>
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
              scrollToTop={() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 }}
            />
          </div>
        )}
        renderText={(view) => (
          <>
            {sectionIntro}
            <article className="mt-3 rounded-3xl bg-white p-5 shadow-card">
              <LayeredReadingText
                view={view}
                paragraphs={layeredParagraphs}
                analysisFor={(index) => sentenceAnalyses[index]}
                literalFor={(index) => readingLiteralUnits(passage.id, index, passage.sentences[index].en)}
                phraseAt={(index, wordIndex) => readingPhraseAt(passage.id, index, wordIndex)}
                resolveWord={(key, index) => resolvePassageWord(key, passage.sentences[index]?.gloss)}
                keypointFor={(index) => readingKeypointFor(passage.sentences[index])}
                highlight={targetWord}
              />
            </article>
          </>
        )}
        check={(
          <div className="space-y-4" data-reading-check-step>
            {vocabularyCases.length > 0 && (
              <section className="rounded-3xl border border-amber-100 bg-amber-50/50 p-4" data-extended-reading-vocabulary-cases>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-amber-900">この節の重点語ケース</h3>
                  <span className="shrink-0 text-[11px] font-extrabold text-amber-700">{vocabularyCases.length}語</span>
                </div>
                <p className="mt-1 text-[11px] font-bold leading-relaxed text-ink/55">
                  本文を読み終えたら、同じ分野の語を辞書の例文で確かめます。
                </p>
                <ul className="mt-3 space-y-2">
                  {vocabularyCases.map((item) => (
                    <li key={item.id} className="rounded-2xl bg-white p-3">
                      <div className="flex items-center gap-2">
                        <SpeakButton text={item.en} size="sm" />
                        <button
                          type="button"
                          onClick={() => openWord(item.word, { id: item.id })}
                          className="min-w-0 flex-1 text-left"
                          data-extended-reading-case={item.id}
                        >
                          <span lang="en" className="font-display text-base font-extrabold text-ink">{item.word}</span>
                        </button>
                      </div>
                      <p lang="en" className="mt-1 text-sm font-bold leading-relaxed text-ink/75">{item.en}</p>
                      <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/55">{item.ja}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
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
          </>
        )}
      />

      <Sheet
        open={Boolean(activeWord)}
        onClose={() => setActiveWord(null)}
        title="単語の意味"
      >
        {activeWord && (
          <div className="space-y-4 pb-3">
            <div className="rounded-2xl bg-brand-50 p-4">
              <div className="flex items-center gap-3">
                <SpeakButton text={activeWord.surface} size="sm" />
                <div className="min-w-0 flex-1">
                  <p lang="en" className="font-display text-xl font-extrabold text-ink">
                    {activeWord.surface}
                  </p>
                  <p className="mt-1 text-sm font-bold leading-relaxed text-ink/65">
                    {activeWord.ja ? <MeaningText>{activeWord.ja}</MeaningText> : 'この語の発音を確認できます。'}
                  </p>
                </div>
              </div>
            </div>
            {activeWord.id && (
              <>
                <Button
                  full
                  variant="secondary"
                  onClick={() => navigate('wordDetail', { id: activeWord.id })}
                >
                  <Link size={17} /> 辞書で例文・語源を見る
                </Button>
                {/* 画面下部の「単語帳」で選んだ登録先に入れる（もう一度押すと外す）。 */}
                <Button
                  full
                  variant={inWordBook ? 'hint' : 'primary'}
                  onClick={wordBook.press}
                  aria-pressed={inWordBook}
                  data-extended-reading-word-book
                >
                  {inWordBook ? <BookmarkFilled size={17} /> : <Bookmark size={17} />}
                  {wordBookSlotButtonText({ bookTitle: wordBook.bookTitle, inBook: inWordBook })}
                </Button>
              </>
            )}
          </div>
        )}
      </Sheet>

    </div>
  )
}
