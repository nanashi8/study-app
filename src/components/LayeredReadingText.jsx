import { useState } from 'react'
import { useStore, useContentSettings } from '../store/useStore.js'
import { tokenize } from '../lib/text.js'
import { playSpeechItems } from '../lib/speech-player.js'
import { wordBookRef } from '../lib/wordBooks.js'
import { READING_RULES_BY_ID } from '../data/reading-rules.js'
import { STRUCTURE_DISPLAY_ROLE } from '../lib/reading-sentence-structure.js'
import { ReadingRoleSentence } from './ReadingRoleSentence.js'
import { NestedRoleSentence } from './NestedRoleSentence.jsx'
import { nestedRolePieces } from '../lib/nested-role-layout.js'
import { SpeakButton } from './SpeakButton.jsx'
import { MeaningText } from './MeaningText.jsx'
import { useWordBookSlot, wordBookSlotButtonText } from './WordBookSlot.jsx'
import { Bookmark, BookmarkFilled, Close, Lightbulb, Link } from './Icons.jsx'
import { cx } from './ui.jsx'
import { readingWordExtra } from '../data/reading-word-extra.js'

// 英語の長文の本文を、4つの見え方で描く（受験長文・ロングリーディング・基礎長文・名作の英語で共通）。
// 6段（ReadingSteps.jsx）の②〜⑤に当たる。
//   words     … 英文だけ。単語・熟語を押すと、その語の真下に意味が出る（もう一度押すと閉じる。5語を含む英文の単語確認と同じ形）
//   literal   … 英語の語句の真下に、その語句の直訳（語順訳）
//   svoc      … 文の入れ子（主節の要素 → その中の節・句の要素 …）を語句の下に外側から1段ずつの役割の線で示し、
//               いちばん下に語句ごとの直訳（NestedRoleSentence.jsx。2026-12-08）。難しい文は前にキーポイント
//   japanese  … 英文の下に日本語訳
// 段の切り替えと指で払う操作は ReadingSteps が持つ。
// 英文の段落は両端そろえ（text-justify。行の右端のでこぼこをなくす。語の途中では切らない。2026-12-08）。
// ②語句の段で開いた語の意味（openedGlosses。鍵は「文の番号:文の中の語の番号」）は、5語を含む英文の単語確認と同じく、
// 押すと語の真下に開き、もう一度押すと閉じ（下のカードもその語なら閉じる）、いくつでも開いておける。段を移ると全部閉じる。
// 意味を開いた段落は、両端そろえをやめて左にそろえる（意味の幅で行の語どうしの間が大きく空くため）。意味のない語は「—」。
// （requests/2026-12-15-reading-words-inline-gloss.json）
const VIEW_IDS = ['words', 'literal', 'svoc', 'japanese']
const readView = (value) => (VIEW_IDS.includes(value) ? value : 'words')

const structureDisplayParts = (parts = []) => parts.map((part) => ({
  role: STRUCTURE_DISPLAY_ROLE[part.role] ?? part.role,
  text: part.text,
  size: part.size ?? null,
  modifierKind: part.modifierKind ?? '',
  connector: part.connector ?? '',
}))

// 押せる語の並び。語でない記号はそのまま出す。
// wordStart：この並びの最初の語が、文の頭から何番目の語か（熟語の表の語の番号と合わせる）。
// activeIndices：押した熟語の語の番号。熟語の語は全部に色を付ける。
// glossFor：②語句の段だけ。(index) => 開いた語の意味（開いていなければ undefined）。開いた語は、5語を含む英文の
// 単語確認（WordSentenceQuestion）と同じく、語の真下に意味を出す（requests/2026-12-15-reading-words-inline-gloss.json）。
function TapWords({ text, onWord, activeKey, wordStart = 0, activeIndices = null, glossFor = null }) {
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
    const gloss = glossFor ? glossFor(index) : undefined
    const opened = gloss !== undefined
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
          aria-expanded={glossFor ? opened : undefined}
          className={cx(
            'cursor-pointer rounded px-px transition-colors active:bg-brand-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400',
            opened && 'inline-flex max-w-[9em] flex-col items-center text-center indent-0 leading-tight',
            active && !opened && 'bg-brand-200',
          )}
          data-reading-word={token.key}
        >
          {opened ? (
            <>
              <span className={cx('rounded px-0.5 border-b-[3px] border-brand-500', active ? 'bg-brand-200' : 'bg-brand-50')}>{token.word}</span>
              <span lang="ja" className="whitespace-normal pt-0.5 font-sans text-xs font-extrabold text-brand-700" data-reading-word-gloss>
                {gloss || '—'}
              </span>
            </>
          ) : token.word}
        </span>
        {token.post}
      </span>
    )
  })
}

// 英作文の問題文（requests/2026-12-13-writing-exam-layers.json）は、①語句④和訳で問題冊子の下線の印 [[③|…]] と注の * を
// そのまま見せる（sentence.display）。印の中と外を分けて押せる語を並べ、語の番号は文の頭から数え続ける。
const DISPLAY_MARK = /\[\[([^|\]]*)\|([^\]]+)\]\]/gu
const wordCount = (text) => tokenize(text).filter((token) => token.word).length
function DisplayTapWords({ text, onWord, activeIndices, glossFor = null }) {
  const parts = []
  let last = 0
  let words = 0
  const plainPart = (body, key) => {
    const start = words
    words += wordCount(body)
    return <TapWords key={key} text={body} onWord={onWord} activeIndices={activeIndices} wordStart={start} glossFor={glossFor} />
  }
  for (const match of text.matchAll(DISPLAY_MARK)) {
    if (match.index > last) parts.push(plainPart(text.slice(last, match.index), `t${last}`))
    const [, label, body] = match
    const wavy = label === '~'
    parts.push(
      <span key={`m${match.index}`} data-writing-exam-mark={label || 'line'}>
        {label && !wavy && <span className="mr-0.5 font-sans text-[11px] font-bold text-ink/60">{label}</span>}
        <span className={wavy ? 'underline decoration-wavy decoration-ink/70 underline-offset-4' : 'underline decoration-ink/70 decoration-2 underline-offset-4'}>
          {plainPart(body, `b${match.index}`)}
        </span>
      </span>,
    )
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push(plainPart(text.slice(last), `t${last}`))
  return parts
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
 * renderNumber … (item) => 文の番号の表示
 * afterParagraph … (paragraphIndex) => 段落の下に足すもの（段落解説など）
 * phraseAt     … (index, wordIndex) => { id, phrase, meaning, indices } | null（①④で押した語を含む熟語。熟語の意味だけを出す）
 * paragraphClassName … ①の段落の形（既定は字下げと両端そろえ。会話・広告の行は字下げしない）
 * spacing      … 段落どうしの間（既定 space-y-8）
 */
export function LayeredReadingText({
  view,
  paragraphs,
  analysisFor,
  literalFor,
  resolveWord,
  keypointFor = () => null,
  currentIndex = -1,
  renderNumber = null,
  afterParagraph = null,
  phraseAt = () => null,
  sentenceRef = null,
  className = '',
  paragraphClassName = null,
  spacing = null,
}) {
  const navigate = useStore((state) => state.navigate)
  const recordVocabHistory = useStore((state) => state.recordVocabHistory)
  const settings = useContentSettings()
  const [activeWord, setActiveWord] = useState(null)
  const [openedGlosses, setOpenedGlosses] = useState({})
  const currentView = readView(view)
  // 段を変えたら、前の段で押した語の意味は閉じる。
  const [shownView, setShownView] = useState(currentView)
  if (shownView !== currentView) {
    setShownView(currentView)
    setActiveWord(null)
    setOpenedGlosses({})
  }

  const tapWord = (token, index, wordIndex = null) => {
    const glossKey = wordIndex == null ? null : `${index}:${wordIndex}`
    const closing = currentView === 'words' && glossKey !== null && openedGlosses[glossKey] !== undefined
    if (closing) {
      setOpenedGlosses((before) => {
        const rest = { ...before }
        delete rest[glossKey]
        return rest
      })
      if (activeWord?.index === index && activeWord?.tapped === wordIndex) setActiveWord(null)
      return
    }
    const phrase = wordIndex == null ? null : phraseAt(index, wordIndex)
    let shown
    if (phrase) {
      playSpeechItems([{ text: phrase.phrase, label: phrase.phrase, style: 'word' }], {
        title: '熟語の読み上げ',
        rate: settings.ttsRate,
        voiceURI: settings.ttsVoiceURI,
        japaneseVoiceURI: settings.ttsJapaneseVoiceURI,
      })
      shown = { key: token.key, word: phrase.phrase, index, ja: phrase.meaning, id: null, phraseId: phrase.id, indices: phrase.indices, tapped: wordIndex }
    } else {
      playSpeechItems([{ text: token.word, label: token.word, style: 'word' }], {
        title: '単語の読み上げ',
        rate: settings.ttsRate,
        voiceURI: settings.ttsVoiceURI,
        japaneseVoiceURI: settings.ttsJapaneseVoiceURI,
      })
      const resolved = resolveWord(token.key, index)
      const meaning = resolved?.ja ? resolved : readingWordExtra(token.key) ?? resolved
      if (meaning?.id) recordVocabHistory(meaning.id)
      shown = { key: token.key, word: token.word, index, ja: meaning?.ja ?? null, id: meaning?.id ?? null, indices: wordIndex == null ? null : [wordIndex], tapped: wordIndex }
    }
    setActiveWord(shown)
    if (currentView === 'words' && glossKey !== null) {
      setOpenedGlosses((before) => ({ ...before, [glossKey]: shown.ja ?? '' }))
    }
  }
  const glossFor = (index) => (wordIndex) => openedGlosses[`${index}:${wordIndex}`]
  const hasOpenedGloss = (index) => Object.keys(openedGlosses).some((key) => key.startsWith(`${index}:`))
  const activeKeyFor = (index) => (activeWord?.index === index ? activeWord.key : null)
  const activeIndicesFor = (index) => (activeWord?.index === index ? activeWord.indices ?? [] : [])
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
      // ④では語を押しても単語の意味を出さない。押すと入れ子の文型の表示を切り替える（NestedRoleSentence。2026-12-09、
      // requests/2026-12-09-svoc-tap-toggles-nesting.json）。
      // 入れ子に組めない文（台帳の語と本文の語が合わない）は、前の下線の表示と直訳で出す。切り替える入れ子がないので、押しても何もしない。
      const noMeaning = () => {}
      const nested = structure && nestedRolePieces(structure, phrases, item.sentence.en)
        ? <NestedRoleSentence structure={structure} literal={phrases} sentenceEn={item.sentence.en} />
        : null
      return (
        <div key={item.index} className={activeClass(item)} {...sentenceAttributes(item)}>
          {point && <KeyPoint point={point} />}
          {renderNumber?.(item)}
          {nested ? (
            <div data-reading-svoc>{nested}</div>
          ) : (
            <>
              <div className="text-[1.05rem] leading-loose" data-reading-svoc>
                {structure ? (
                  <ReadingRoleSentence
                    sentence={structure.markedSentence}
                    parts={structureDisplayParts(structure.displayElements)}
                    parallel={structure.parallel ?? []}
                    activeWord=""
                    isKnownWord={noKnownWord}
                    onWordClick={noMeaning}
                    fragment={fragment}
                  />
                ) : (
                  <span lang="en"><TapWords text={item.sentence.en} onWord={noMeaning} activeKey={null} /></span>
                )}
              </div>
              <div className="mt-2 border-l-2 border-brand-200 pl-2">
                <LiteralPhrases phrases={phrases} onWord={noMeaning} activeKey={null} compact />
              </div>
            </>
          )}
        </div>
      )
    }
    if (currentView === 'japanese') {
      return (
        <div key={item.index} className={activeClass(item)} {...sentenceAttributes(item)} data-sentence-translation-pair>
          <p className={firstInParagraph ? 'relative indent-[1.5em] text-justify' : 'relative text-justify'} lang="en" data-reading-paragraph-first={firstInParagraph || undefined}>
            {renderNumber?.(item)}
            {item.sentence.display ? (
              <DisplayTapWords
                text={item.sentence.display}
                onWord={(token, wordIndex) => tapWord(token, item.index, wordIndex)}
                activeIndices={activeIndicesFor(item.index)}
              />
            ) : (
              <TapWords
                text={item.sentence.en}
                onWord={(token, wordIndex) => tapWord(token, item.index, wordIndex)}
                activeIndices={activeIndicesFor(item.index)}
              />
            )}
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
      <div>
        <div className={cx(spacing ?? 'space-y-8', 'text-lg leading-loose text-ink')}>
          {paragraphs.map((paragraph, paragraphIndex) => (
            <section key={paragraphIndex} data-reading-paragraph>
              {currentView === 'words' ? (
                <p className={cx(paragraphClassName ?? 'indent-[1.5em] text-justify', paragraph.some((item) => hasOpenedGloss(item.index)) && '!text-left')} lang="en" data-reading-paragraph-first>
                  {paragraph.map((item) => (
                    <span key={item.index} className={activeClass(item)} {...sentenceAttributes(item)}>
                      {renderNumber?.(item)}
                      {item.sentence.display ? (
                        <DisplayTapWords
                          text={item.sentence.display}
                          onWord={(token, wordIndex) => tapWord(token, item.index, wordIndex)}
                          activeIndices={activeIndicesFor(item.index)}
                          glossFor={glossFor(item.index)}
                        />
                      ) : (
                        <TapWords
                          text={item.sentence.en}
                          onWord={(token, wordIndex) => tapWord(token, item.index, wordIndex)}
                          activeIndices={activeIndicesFor(item.index)}
                          glossFor={glossFor(item.index)}
                        />
                      )}{' '}
                    </span>
                  ))}
                </p>
              ) : (
                <div className={currentView === 'japanese' ? 'space-y-3' : currentView === 'svoc' ? 'space-y-4' : 'space-y-5'}>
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
