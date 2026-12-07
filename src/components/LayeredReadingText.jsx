import { useRef, useState } from 'react'
import { useStore, useContentSettings } from '../store/useStore.js'
import { tokenize } from '../lib/text.js'
import { playSpeechItems } from '../lib/speech-player.js'
import { wordBookRef } from '../lib/wordBooks.js'
import { READING_RULES_BY_ID } from '../data/reading-rules.js'
import { STRUCTURE_DISPLAY_ROLE } from '../lib/reading-sentence-structure.js'
import { ReadingRoleSentence } from './ReadingRoleSentence.js'
import { SpeakButton } from './SpeakButton.jsx'
import { MeaningText } from './MeaningText.jsx'
import { useWordBookSlot, wordBookSlotButtonText } from './WordBookSlot.jsx'
import { useHorizontalSwipe } from './useHorizontalSwipe.js'
import { Bookmark, BookmarkFilled, Close, Lightbulb, Link } from './Icons.jsx'
import { cx } from './ui.jsx'
import { readingWordExtra } from '../data/reading-word-extra.js'

// 英語の長文の本文を、4段の見え方で読む（受験長文・ロングリーディング・基礎長文・名作の英語で共通）。
//   ① words     … 英文だけ。単語・熟語を押すと意味が出る
//   ② literal   … 英語の語句の真下に、その語句の直訳（語順訳）
//   ③ svoc      … 主節の要素の色分け下線（文の構造台帳）と、その下に語句ごとの直訳。難しい文は前にキーポイント
//   ④ japanese  … 英文の下に日本語訳
// 指を右から左へ払うと次の段、左から右へ払うと前の段へ移る。段の名前を押しても移れる。
export const READING_VIEWS = Object.freeze([
  Object.freeze({ id: 'words', number: '①', label: '単語', hint: '単語・熟語を押すと意味が出ます' }),
  Object.freeze({ id: 'literal', number: '②', label: '直訳', hint: '英語の語句の真下に直訳を出します' }),
  Object.freeze({ id: 'svoc', number: '③', label: 'SVOC', hint: '文の要素の色分け下線と直訳を出します' }),
  Object.freeze({ id: 'japanese', number: '④', label: '和訳', hint: '英文の下に日本語訳を出します' }),
])
const VIEW_IDS = READING_VIEWS.map((view) => view.id)

// 画面の params に置く値を、4段のどれかに読みそろえる（戻ってきたときも同じ段で読み続ける）。
export const readReadingView = (value) => (VIEW_IDS.includes(value) ? value : 'words')

export function nextReadingView(view, direction) {
  const index = VIEW_IDS.indexOf(readReadingView(view))
  const next = direction === 'next' ? index + 1 : direction === 'previous' ? index - 1 : index
  return VIEW_IDS[Math.max(0, Math.min(VIEW_IDS.length - 1, next))]
}

// 段の切り替え。押しても、本文を左右に払っても移れる。
// 本文と同じスクロールの中に置き、上に留める（包む要素を挟むと留まらない）。
export function ReadingViewTabs({ view, onChange, className = '' }) {
  const current = READING_VIEWS.find((item) => item.id === view) ?? READING_VIEWS[0]
  return (
    <div className={cx('sticky top-0 z-20 -mx-4 bg-white/90 px-4 pb-1.5 pt-1 backdrop-blur', className)} data-reading-view-tabs={view}>
      <div className="grid grid-cols-4 gap-1 rounded-2xl bg-brand-50 p-1" role="tablist" aria-label="本文の見え方">
        {READING_VIEWS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === view}
            onClick={() => onChange(item.id)}
            className={cx(
              'min-h-10 rounded-xl px-1 text-xs font-extrabold transition-colors',
              item.id === view ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-700 active:bg-brand-100',
            )}
            data-reading-view-tab={item.id}
          >
            {item.number} {item.label}
          </button>
        ))}
      </div>
      <p className="mt-1 px-1 text-[11px] font-bold text-ink/45" data-reading-view-hint>
        {`${current.hint}。左右に払うと見え方が変わります。`}
      </p>
    </div>
  )
}

const structureDisplayParts = (parts = []) => parts.map((part) => ({
  role: STRUCTURE_DISPLAY_ROLE[part.role] ?? part.role,
  text: part.text,
  size: part.size ?? null,
  connector: part.connector ?? '',
}))

// 押せる語の並び。語でない記号はそのまま出す。
// wordStart：この並びの最初の語が、文の頭から何番目の語か（熟語の表の語の番号と合わせる）。
// activeIndices：押した熟語の語の番号。熟語の語は全部に色を付ける。
function TapWords({ text, onWord, activeKey, highlight, wordStart = 0, activeIndices = null }) {
  let wordIndex = wordStart - 1
  return tokenize(text).map((token, tokenIndex) => {
    if (token.space) return ' '
    if (!token.word) return <span key={tokenIndex}>{token.pre}</span>
    wordIndex += 1
    const index = wordIndex
    // [S it][V ’s] のような短縮形の後ろ半分は、語として引かない。
    if (/['’]$/.test(token.pre) && /^(?:s|ll|ve|re|m|d)$/i.test(token.word)) {
      return <span key={tokenIndex}>{`${token.pre}${token.word}${token.post}`}</span>
    }
    const active = activeIndices ? activeIndices.includes(index) : activeKey === token.key
    return (
      <span key={tokenIndex}>
        {token.pre}
        <span
          role="button"
          tabIndex={0}
          onClick={() => onWord(token, index)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return
            event.preventDefault()
            onWord(token, index)
          }}
          className={cx(
            'cursor-pointer rounded px-px transition-colors active:bg-brand-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400',
            highlight?.(token) && 'bg-amber-100 font-extrabold text-amber-900',
            active && 'bg-brand-200',
          )}
          data-reading-word={token.key}
        >
          {token.word}
        </span>
        {token.post}
      </span>
    )
  })
}

// 語句ごとの直訳。英語の語句の真下に、その語句の訳を置く。
function LiteralPhrases({ phrases, onWord, activeKey, compact = false }) {
  return (
    <div className={cx('flex flex-wrap items-start', compact ? 'gap-x-1.5 gap-y-1.5' : 'gap-x-2 gap-y-2.5')} data-reading-literal>
      {phrases.map((phrase, phraseIndex) => (
        <span
          key={phraseIndex}
          className={cx(
            'inline-flex max-w-full flex-col border-b-2 border-brand-100 pb-0.5',
            compact ? 'px-0.5' : 'px-1',
          )}
          data-reading-literal-phrase
        >
          <span
            lang="en"
            className={cx(compact ? 'text-xs font-bold leading-snug text-ink/55' : 'text-[1.05rem] leading-snug text-ink')}
          >
            <TapWords text={phrase.en} onWord={onWord} activeKey={activeKey} />
          </span>
          <span
            lang="ja"
            className={cx('font-bold leading-snug text-brand-700', compact ? 'text-[13px]' : 'text-sm')}
            data-reading-literal-ja
          >
            {phrase.ja}
          </span>
        </span>
      ))}
    </div>
  )
}

// 難しい文の前に置く、ルールを当てはめた読み方。
function KeyPoint({ point }) {
  const rule = READING_RULES_BY_ID[point.rule]
  return (
    <aside className="mb-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2" data-reading-keypoint={point.rule}>
      <p className="flex items-center gap-1 text-[11px] font-extrabold text-amber-700">
        <Lightbulb size={13} /> キーポイント{rule ? `：${rule.title}` : ''}
      </p>
      <p className="mt-1 text-xs font-bold leading-relaxed text-ink/80"><MeaningText>{point.text}</MeaningText></p>
    </aside>
  )
}

// 押した単語の意味。本文の下に重ねて出し、×で閉じる。
function WordCard({ word, onClose, onDetail }) {
  const wordBook = useWordBookSlot(word?.id ? [wordBookRef(word.id)] : [], { label: word?.word })
  if (!word) return null
  return (
    <div className="pointer-events-none sticky bottom-3 z-10 mt-3" data-reading-word-card={word.key}>
      <div className="pointer-events-auto animate-pop-in rounded-2xl bg-white p-3 shadow-lg ring-2 ring-brand-200">
        <div className="flex items-start gap-2">
          <SpeakButton text={word.word} size="sm" />
          <div className="min-w-0 flex-1">
            <div lang="en" className="font-display text-lg font-extrabold text-ink">{word.word}</div>
            {word.phraseId && <div className="text-[10px] font-extrabold text-brand-500" data-reading-phrase-card={word.phraseId}>熟語</div>}
            <div className="text-sm font-bold text-ink/65" data-reading-word-meaning>
              {word.ja ? <MeaningText>{word.ja}</MeaningText> : '（発音を確認できます）'}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="意味を閉じる"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink/45 active:bg-ink/5"
          >
            <Close size={18} />
          </button>
        </div>
        {word.id && (
          <div className="mt-2 grid grid-cols-[auto_1fr] gap-2">
            <button
              type="button"
              onClick={() => onDetail(word.id)}
              className="flex min-h-10 items-center gap-1 whitespace-nowrap rounded-xl bg-brand-100 px-3 text-xs font-extrabold text-brand-700"
            >
              <Link size={14} /> 詳しく
            </button>
            <button
              type="button"
              onClick={wordBook.press}
              aria-pressed={wordBook.inBook}
              data-reading-word-book
              className={cx(
                'flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-extrabold transition-colors',
                wordBook.inBook ? 'bg-hint-soft text-amber-700' : 'bg-brand-500 text-white active:bg-brand-600',
              )}
            >
              {wordBook.inBook ? <BookmarkFilled size={15} /> : <Bookmark size={15} />}
              <span className="min-w-0 truncate">
                {wordBookSlotButtonText({ bookTitle: wordBook.bookTitle, inBook: wordBook.inBook })}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * paragraphs   … [[{ index, sentence: { en, ja }, number? }]]（段落ごとの文）
 * analysisFor  … (index) => { structure }（構造台帳）
 * literalFor   … (index) => [{ en, ja }]（直訳の台帳。src/data/reading-literal/）
 * resolveWord  … (key, index) => { ja, id } | null（その文の中での語の意味）
 * keypointFor  … (index) => { rule, text } | null
 * currentIndex … 読み上げ中など、色を付ける文
 * highlight    … (token, index) => boolean（重点語などに色を付ける）
 * renderNumber … (item) => 文の番号の表示
 * afterParagraph … (paragraphIndex) => 段落の下に足すもの（段落解説など）
 * phraseAt     … (index, wordIndex) => { id, phrase, meaning, indices } | null（①④で押した語を含む熟語。熟語の意味だけを出す）
 */
export function LayeredReadingText({
  view,
  onViewChange,
  paragraphs,
  analysisFor,
  literalFor,
  resolveWord,
  keypointFor = () => null,
  currentIndex = -1,
  highlight = null,
  renderNumber = null,
  afterParagraph = null,
  phraseAt = () => null,
  sentenceRef = null,
  className = '',
}) {
  const navigate = useStore((state) => state.navigate)
  const recordVocabHistory = useStore((state) => state.recordVocabHistory)
  const settings = useContentSettings()
  const [activeWord, setActiveWord] = useState(null)
  const [drag, setDrag] = useState(0)
  const regionRef = useRef(null)
  const currentView = readReadingView(view)
  // 段を変えたら、前の段で押した語の意味は閉じる。
  const [shownView, setShownView] = useState(currentView)
  if (shownView !== currentView) {
    setShownView(currentView)
    setActiveWord(null)
  }

  useHorizontalSwipe(regionRef, {
    onDrag: (offset) => setDrag(Math.max(-60, Math.min(60, offset * 0.35))),
    onEnd: (direction) => {
      setDrag(0)
      const next = nextReadingView(currentView, direction)
      if (next !== currentView) onViewChange(next)
    },
  })

  const tapWord = (token, index, wordIndex = null) => {
    const phrase = wordIndex == null ? null : phraseAt(index, wordIndex)
    if (phrase) {
      playSpeechItems([{ text: phrase.phrase, label: phrase.phrase, style: 'word' }], {
        title: '熟語の読み上げ',
        rate: settings.ttsRate,
        voiceURI: settings.ttsVoiceURI,
        japaneseVoiceURI: settings.ttsJapaneseVoiceURI,
      })
      setActiveWord({ key: token.key, word: phrase.phrase, index, ja: phrase.meaning, id: null, phraseId: phrase.id, indices: phrase.indices })
      return
    }
    playSpeechItems([{ text: token.word, label: token.word, style: 'word' }], {
      title: '単語の読み上げ',
      rate: settings.ttsRate,
      voiceURI: settings.ttsVoiceURI,
      japaneseVoiceURI: settings.ttsJapaneseVoiceURI,
    })
    const resolved = resolveWord(token.key, index)
    const meaning = resolved?.ja ? resolved : readingWordExtra(token.key) ?? resolved
    if (meaning?.id) recordVocabHistory(meaning.id)
    setActiveWord({ key: token.key, word: token.word, index, ja: meaning?.ja ?? null, id: meaning?.id ?? null, indices: wordIndex == null ? null : [wordIndex] })
  }
  const activeKeyFor = (index) => (activeWord?.index === index ? activeWord.key : null)
  const activeIndicesFor = (index) => (activeWord?.index === index ? activeWord.indices ?? [] : [])
  const tokenHighlight = (index) => (highlight ? (token) => highlight(token, index) : null)
  // ③は色分けの下線が主役なので、重要語の地の色は付けない（どの語も押せば意味が出る）。
  const noKnownWord = () => false

  const sentenceAttributes = (item) => ({
    ref: sentenceRef ? (node) => sentenceRef(item.index, node) : undefined,
    'data-reading-sentence': item.index + 1,
    'aria-current': item.index === currentIndex ? 'true' : undefined,
  })
  // 文の番号（renderNumber）は文の左上に重ねて置くので、文の箱を relative にする（番号で行頭がずれないように）。
  const activeClass = (item) => cx('relative', item.index === currentIndex && 'rounded bg-teal-50 ring-2 ring-teal-200')

  const sentenceBlock = (item, firstInParagraph) => {
    const analysis = analysisFor(item.index)
    const phrases = literalFor(item.index)
    const structure = analysis?.structure ?? null
    const onWord = (token) => tapWord(token, item.index)
    const activeKey = activeKeyFor(item.index)
    if (currentView === 'literal') {
      return (
        <div key={item.index} className={activeClass(item)} {...sentenceAttributes(item)}>
          {renderNumber?.(item)}
          <LiteralPhrases phrases={phrases} onWord={onWord} activeKey={activeKey} />
        </div>
      )
    }
    if (currentView === 'svoc') {
      const point = keypointFor(item.index)
      const fragment = Boolean(structure && !structure.patterns.length)
      return (
        <div key={item.index} className={activeClass(item)} {...sentenceAttributes(item)}>
          {point && <KeyPoint point={point} />}
          {renderNumber?.(item)}
          <div className="text-[1.05rem] leading-loose" data-reading-svoc>
            {structure ? (
              <ReadingRoleSentence
                sentence={structure.markedSentence}
                parts={structureDisplayParts(structure.displayElements)}
                parallel={structure.parallel ?? []}
                activeWord={activeWord?.index === item.index ? activeWord.word : ''}
                isKnownWord={noKnownWord}
                onWordClick={onWord}
                fragment={fragment}
              />
            ) : (
              <span lang="en"><TapWords text={item.sentence.en} onWord={onWord} activeKey={activeKey} /></span>
            )}
          </div>
          <div className="mt-2 border-l-2 border-brand-200 pl-2">
            <LiteralPhrases phrases={phrases} onWord={onWord} activeKey={activeKey} compact />
          </div>
        </div>
      )
    }
    if (currentView === 'japanese') {
      return (
        <div key={item.index} className={activeClass(item)} {...sentenceAttributes(item)} data-sentence-translation-pair>
          <p className={firstInParagraph ? 'relative indent-[1.5em]' : 'relative'} lang="en" data-reading-paragraph-first={firstInParagraph || undefined}>
            {renderNumber?.(item)}
            <TapWords
              text={item.sentence.en}
              onWord={(token, wordIndex) => tapWord(token, item.index, wordIndex)}
              activeIndices={activeIndicesFor(item.index)}
              highlight={tokenHighlight(item.index)}
            />
          </p>
          <p
            lang="ja"
            className="mt-1 border-l-2 border-amber-300 bg-amber-50/70 px-3 py-1.5 text-sm font-bold leading-relaxed text-amber-950"
            data-sentence-translation
          >
            <MeaningText>{item.sentence.ja}</MeaningText>
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className={className} data-reading-layered={currentView}>
      <div
        ref={regionRef}
        className="touch-pan-y transition-transform duration-150"
        style={drag ? { transform: `translateX(${drag}px)`, transitionDuration: '0ms' } : undefined}
        data-reading-swipe-region
      >
        <div className="space-y-8 text-lg leading-loose text-ink">
          {paragraphs.map((paragraph, paragraphIndex) => (
            <section key={paragraphIndex} data-reading-paragraph>
              {currentView === 'words' ? (
                <p className="indent-[1.5em]" lang="en" data-reading-paragraph-first>
                  {paragraph.map((item) => (
                    <span key={item.index} className={activeClass(item)} {...sentenceAttributes(item)}>
                      {renderNumber?.(item)}
                      <TapWords
                        text={item.sentence.en}
                        onWord={(token, wordIndex) => tapWord(token, item.index, wordIndex)}
                        activeIndices={activeIndicesFor(item.index)}
                        highlight={tokenHighlight(item.index)}
                      />{' '}
                    </span>
                  ))}
                </p>
              ) : (
                <div className={currentView === 'japanese' ? 'space-y-3' : 'space-y-5'}>
                  {paragraph.map((item, sentenceIndex) => sentenceBlock(item, sentenceIndex === 0))}
                </div>
              )}
              {afterParagraph?.(paragraphIndex)}
            </section>
          ))}
        </div>
      </div>
      <WordCard
        word={activeWord}
        onClose={() => setActiveWord(null)}
        onDetail={(id) => navigate('wordDetail', { id })}
      />
    </div>
  )
}
