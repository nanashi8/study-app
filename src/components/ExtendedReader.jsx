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
import { Button, Chip, IconButton, cx } from './ui.jsx'
import { MeaningText } from './MeaningText.jsx'
import { LayeredReadingText, ReadingViewTabs, readReadingView } from './LayeredReadingText.jsx'
import { readingKeypointFor } from '../data/reading-keypoints.js'
import { readingLiteralUnits } from '../data/reading-literal/index.js'
import { readingPhraseAt } from '../data/reading-phrase-taps.js'
import {
  ArrowRight,
  Bookmark,
  BookmarkFilled,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Close,
  Lightbulb,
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

export function ExtendedReader({ passage }) {
  const navigate = useStore((state) => state.navigate)
  const back = useStore((state) => state.back)
  const settings = useContentSettings()
  const recordVocabHistory = useStore((state) => state.recordVocabHistory)
  const [sectionIndex, setSectionIndex] = useState(() => storedSectionIndex(passage))
  // 本文の見え方（4段）は params に置き、語の詳細などから戻ったときも同じ段・同じ位置から読み続ける。
  const [view, setView] = useScreenParam('readingView', readReadingView)
  const [activeWord, setActiveWord] = useState(null)
  // 単語帳ボタンは、画面下部の「単語帳」で選んだ登録先に入れる・外す。
  const wordBook = useWordBookSlot(activeWord?.id ? [wordBookRef(activeWord.id)] : [], { label: activeWord?.surface })
  const inWordBook = wordBook.inBook
  const [readingChecked, setReadingChecked] = useState(false)
  const scrollRef = useRef(null)
  const readingCheckRef = useRef(null)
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
  const progress = (sectionIndex + 1) / passage.sections.length

  useEffect(() => dismissSpeechPlayer, [])

  useEffect(() => {
    saveSectionIndex(passage.id, sectionIndex)
  }, [passage.id, sectionIndex])

  const moveToSection = (nextIndex) => {
    const bounded = Math.max(0, Math.min(passage.sections.length - 1, nextIndex))
    dismissSpeechPlayer()
    setActiveWord(null)
    setSectionIndex(bounded)
    scrollRef.current?.scrollTo({ top: 0, behavior: 'auto' })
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

      <div className="px-4 pb-2">
        <div className="h-2 overflow-hidden rounded-full bg-brand-100" aria-hidden="true">
          <div
            className="h-full rounded-full bg-brand-500 transition-[width]"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <div className="mt-1 flex items-center justify-between text-[10px] font-extrabold text-ink/45">
          <span>節 {sectionIndex + 1}/{passage.sections.length}</span>
          <span>本文 {passage.actualWords.toLocaleString()}語・重点語 {passage.vocab.length.toLocaleString()}語</span>
        </div>
      </div>

      <nav
        className="flex shrink-0 gap-2 overflow-x-auto px-4 pb-2"
        aria-label="節を選ぶ"
        data-extended-reading-section-tabs
      >
        {passage.sections.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => moveToSection(index)}
            aria-current={index === sectionIndex ? 'step' : undefined}
            className={cx(
              'min-h-11 shrink-0 rounded-full px-3 py-2 text-xs font-extrabold',
              index === sectionIndex ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-700',
            )}
          >
            {index + 1}. {item.titleJa}
          </button>
        ))}
      </nav>

      <div className="flex flex-wrap items-center gap-2 px-4 pb-2">
        <button
          type="button"
          onClick={() => navigate('readingPrep', { passageId: passage.id })}
          className="flex min-h-10 items-center gap-1 rounded-full bg-brand-100 px-3 py-1.5 text-xs font-extrabold text-brand-700"
        >
          <BookOpen size={14} /> 重要語・表現
        </button>
        <button
          type="button"
          onClick={() => navigate('readingRules')}
          className="flex min-h-10 items-center gap-1 rounded-full bg-sky-50 px-3 py-1.5 text-xs font-extrabold text-sky-700"
        >
          <Lightbulb size={14} /> 読解ルール
        </button>
        <button
          type="button"
          onClick={speakSection}
          className="flex min-h-10 items-center gap-1 rounded-full bg-brand-100 px-3 py-1.5 text-xs font-extrabold text-brand-700"
        >
          <SpeakerWave size={14} /> この節を聴く
        </button>
      </div>

      <main ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 pb-4" data-return-scroll="extended-reader">
        <section className="rounded-2xl border border-brand-100 bg-brand-50/70 p-3">
          <p className="text-[10px] font-extrabold text-brand-600">語彙強化ロングリーディング</p>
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

        <ReadingViewTabs view={view} onChange={setView} className="mt-3" />
        <article className="mt-2 rounded-3xl bg-white p-5 shadow-card">
          <LayeredReadingText
            view={view}
            onViewChange={setView}
            paragraphs={layeredParagraphs}
            analysisFor={(index) => sentenceAnalyses[index]}
            literalFor={(index) => readingLiteralUnits(passage.id, index, passage.sentences[index].en)}
            phraseAt={(index, wordIndex) => readingPhraseAt(passage.id, index, wordIndex)}
            resolveWord={(key, index) => resolvePassageWord(key, passage.sentences[index]?.gloss)}
            keypointFor={(index) => readingKeypointFor(passage.sentences[index])}
            highlight={targetWord}
          />
        </article>

        {vocabularyCases.length > 0 && (
          <section className="mt-3 rounded-3xl border border-amber-100 bg-amber-50/50 p-4" data-extended-reading-vocabulary-cases>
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

        {finalSection && (
          <div ref={readingCheckRef} className="mt-4 scroll-mt-3">
            <ReadingComprehensionCheck
              passageId={passage.id}
              onStatusChange={setReadingChecked}
            />
          </div>
        )}
      </main>

      <footer
        className="shrink-0 border-t border-brand-100 bg-white/95 px-4 py-3 backdrop-blur"
        data-reading-section-navigation
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="min-h-12"
            disabled={sectionIndex === 0}
            onClick={() => moveToSection(sectionIndex - 1)}
          >
            <ChevronLeft size={18} /> 前の節
          </Button>
          <span className="whitespace-nowrap text-xs font-extrabold text-ink/45" aria-live="polite">
            {sectionIndex + 1}/{passage.sections.length}
          </span>
          {finalSection ? (
            <Button
              size="sm"
              className="min-h-12"
              onClick={() => {
                if (readingChecked) {
                  navigate('readingSummary', { passageId: passage.id })
                  return
                }
                readingCheckRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              {readingChecked ? '単語まとめ' : '読解チェック'} <ArrowRight size={17} />
            </Button>
          ) : (
            <Button
              size="sm"
              className="min-h-12"
              onClick={() => moveToSection(sectionIndex + 1)}
            >
              次の節 <ChevronRight size={18} />
            </Button>
          )}
        </div>
      </footer>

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
