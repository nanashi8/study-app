import { useLayoutEffect, useRef, useState } from 'react'
import { useStore, useContentSettings } from '../store/useStore.js'
import { tokenize } from '../lib/text.js'
import { playSpeechItems } from '../lib/speech-player.js'
import { wordBookRef } from '../lib/wordBooks.js'
import { READING_RULES_BY_ID } from '../data/reading-rules.js'
import { readingReferenceFor, withReference } from '../data/reading-references.js'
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
import { readingContextGloss, readingPhraseSlot } from '../data/reading-context-glosses.js'
import { readingRoleAt } from '../data/reading-role-labels.js'
import { readingTapGroup, readingGroupSpeech } from '../lib/readingTapGroup.js'
import { INFINITIVE_USAGES } from '../data/reading-infinitive-usages.js'
import { useReadingGlossVisibility, visibleReadingGlosses } from './ReadingSteps.jsx'

// 英語の長文の本文を、4つの見え方で描く（受験長文・ロングリーディング・基礎長文・名作の英語で共通）。
// 6段（ReadingSteps.jsx）の②〜⑤に当たる。
//   words     … 英文だけ。単語・熟語を押すと、その語の真下に意味が出る（もう一度押しても閉じない。5語を含む英文の単語確認と同じ形）
//   literal   … 英語の語句の真下に、その語句の直訳（語順訳）
//   svoc      … 文の入れ子（主節の要素 → その中の節・句の要素 …）を語句の下に外側から1段ずつの役割の線で示し、
//               いちばん下に語句ごとの直訳（NestedRoleSentence.jsx。2026-12-08）。難しい文は前にキーポイント
//   japanese  … 英文の下に日本語訳
// 段の切り替えと指で払う操作は ReadingSteps が持つ。
// 英文の段落は両端そろえ（text-justify。行の右端のでこぼこをなくす。語の途中では切らない。2026-12-08）。
// ②語句の段で開いた語の意味（openedGlosses。文の番号ごとの [{ indices, gloss, phrase }]）は、5語を含む英文の単語確認と同じく、
// 押すと語の真下に開き、もう一度押しても閉じず読み上げとカードを出し直し（requests/2026-12-16-reading-words-retap-speech.json）、
// いくつでも開いておける。
// 意味を開いた段落は、両端そろえをやめて左にそろえる（意味の幅で行の語どうしの間が大きく空くため）。意味のない語は「—」。
// （requests/2026-12-15-reading-words-inline-gloss.json）
// 下線の下に出す意味は、文脈で決まる意味1つ（品詞名なし）。表 src/data/reading-context-glosses.js を、画面が渡す鍵 contextId
// （長文・作品の id、英作文の問題文は writing:<課題の id>）で引く。下の意味のカードは今までどおり辞書の意味を全部出す
// （requests/2026-12-15-reading-phrase-arc-gloss.json）。
// 開いた意味は長文ごとに覚えておき（OPENED_GLOSSES）、段を払って③〜⑥へ移ってから②へ戻っても、開いた下線と意味をそのまま出す
// （requests/2026-12-15-article-not-gloss-swipe.json）。
// 単独では意味のない文法の働きをする語（完了の has・進行の are・不定詞の to・関係詞など）は、文脈の意味の代わりに働きの印を出す。
// be・have・do は本動詞まで曲線でつないで「現完 働く」のように印と本動詞の意味、ほかは印だけ（src/data/reading-role-labels.js、
// requests/2026-12-15-aux-role-labels.json）。押した語が印のまとまりに入っていれば、熟語よりも先にそのまとまりを開く。
// 不定詞の to は to から本動詞までを1つのまとまりにし、下線の下は「不副 対処するために」のように用法の印と和訳に合わせた訳、
// 下の意味のカードは用法の名前・訳し方・この文での訳（辞書の to の意味は出さない。requests/2026-12-15-infinitive-usage-gloss.json）。
const VIEW_IDS = ['words', 'literal', 'svoc', 'japanese']
const OPENED_GLOSSES = new Map()
const readView = (value) => (VIEW_IDS.includes(value) ? value : 'words')

const structureDisplayParts = (parts = []) => parts.map((part) => ({
  role: STRUCTURE_DISPLAY_ROLE[part.role] ?? part.role,
  text: part.text,
  size: part.size ?? null,
  modifierKind: part.modifierKind ?? '',
  connector: part.connector ?? '',
}))

// 熟語の語の下線を、語と語の間で下へたわむ曲線でつなぐ（requests/2026-12-15-reading-phrase-arc-gloss.json）。
// 熟語の最初の語から最後の語までを1つのまとまり（data-reading-phrase-group）にし、熟語の意味はつないだ下線の下に1つだけ出す。
// 間に熟語でない語が入る熟語（have a cold の a）も、最初から最後の語まで曲線でつなぐ。線は語の位置を測って SVG で描く。
// 語の下の下線（太さ 3）と、語と語をつなぐ曲線（太さ 2。下線より少し細く）は別の線にする（requests/2026-12-15-phrase-arc-thinner.json）。
// 間の語が多くて1行に収まらない熟語（not only … but also）は、まとまりの中で行を折り返す。折り返すところは、前の語から行の右端まで
// 曲線をのばし、次の行の左端から次の語へ曲線を続ける（画面の外へはみ出さない）。
// 下線の下の意味の位置は、1語でも熟語・働きのまとまりでも同じにする（requests/2026-12-17-reading-gloss-gap.json。
// 熟語の行だけ行の高さが広く、下に余白も取っていたため、意味が下線から 17.5px 離れていた。1語は 4.5px）。
// 熟語の語も1語と同じ枠（WORD_FACE）で、同じ太さの下線の場所を空け、線はその場所に引く。意味は最後の行の下線のすぐ下へ寄せ、
// 1語と同じ GLOSS_FACE（上の余白も同じ）で出す。曲線は意味の文字にかからない深さにする。
const WORD_FACE = 'rounded px-0.5 border-b-[3px]'
const GLOSS_FACE = 'whitespace-normal pt-1 font-sans text-xs font-extrabold text-brand-700'

function PhraseGroup({ gloss, children }) {
  const rowRef = useRef(null)
  const [path, setPath] = useState({ lines: '', arcs: '', pull: 0, shift: 0 })
  useLayoutEffect(() => {
    const row = rowRef.current
    if (!row) return undefined
    const draw = () => {
      const base = row.getBoundingClientRect()
      const boxes = [...row.querySelectorAll('[data-reading-phrase-word] [data-reading-word-underline]')].map((node) => node.getBoundingClientRect())
      if (!boxes.length) return
      // 線の中心は、語の枠の下の太さ3の場所の真ん中。
      const yOf = (box) => box.bottom - base.top - 1.5
      const rowRight = base.width
      const arc = (from, to, y) => `M${from},${y} Q${(from + to) / 2},${y + 8} ${to},${y}`
      let lines = ''
      let arcs = ''
      boxes.forEach((box, order) => {
        const left = box.left - base.left + 1.5
        const right = box.right - base.left - 1.5
        const y = yOf(box)
        if (order > 0) {
          const prev = boxes[order - 1]
          const before = prev.right - base.left - 1.5
          const yBefore = yOf(prev)
          const pieces = Math.abs(prev.top - box.top) < 4
            ? [arc(before, left, Math.max(y, yBefore))]
            : [arc(before, rowRight, yBefore), arc(0, left, y)]
          arcs += `${arcs ? ' ' : ''}${pieces.join(' ')}`
        }
        lines += `${lines ? ' ' : ''}M${left},${y} L${right},${y}`
      })
      // 意味は、いちばん下の行の下線の下端から始め（1語の意味と同じ距離）、その行の下線の真ん中に置く
      // （まとまりの幅には最後の語の後ろの読点なども入るので、まとまりの真ん中に置くとずれる）。
      const lowest = Math.max(...boxes.map((box) => box.bottom))
      const lastLine = boxes.filter((box) => Math.abs(box.bottom - lowest) < 4)
      const middle = (Math.min(...lastLine.map((box) => box.left)) + Math.max(...lastLine.map((box) => box.right))) / 2 - base.left
      const round = (value) => Math.round(value * 10) / 10
      setPath({ lines, arcs, pull: Math.min(0, round(lowest - base.top - base.height)), shift: round(middle - base.width / 2) })
    }
    draw()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(draw) : null
    observer?.observe(row)
    return () => observer?.disconnect()
  }, [children])
  return (
    <span className="inline-flex max-w-full flex-col items-center indent-0 leading-tight" data-reading-phrase-group>
      <span ref={rowRef} className="relative max-w-full whitespace-normal text-left leading-loose">
        {children}
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <path d={path.lines} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-brand-500" data-reading-phrase-underline />
          <path d={path.arcs} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-brand-500" data-reading-phrase-arc />
        </svg>
      </span>
      <span lang="ja" className={cx('max-w-[12em] text-center', GLOSS_FACE)} style={{ position: 'relative', marginTop: `${path.pull}px`, left: `${path.shift}px` }} data-reading-word-gloss data-reading-phrase-gloss>
        {gloss || '—'}
      </span>
    </span>
  )
}

// 押せる語の並び。語でない記号はそのまま出す。
// wordStart：この並びの最初の語が、文の頭から何番目の語か（熟語の表の語の番号と合わせる）。
// activeIndices：押した熟語の語の番号。熟語の語は全部に色を付ける。
// glossFor：②語句の段だけ。その文で開いた意味の並び [{ indices, gloss, phrase }]。1語は、5語を含む英文の単語確認
// （WordSentenceQuestion）と同じく語の真下に意味を出す（requests/2026-12-15-reading-words-inline-gloss.json）。
// 熟語は PhraseGroup で下線を曲線でつなぎ、意味を1つだけ出す。並びの中に最初と最後の語がそろわない熟語
// （英作文の印をまたぐもの）は、まとまりにできないので最初の語の下に熟語の意味を1つ出す。
export function TapWords({ text, onWord, activeKey, wordStart = 0, activeIndices = null, glossFor = null }) {
  const opened = glossFor ?? []
  const entryOf = (index) => opened.find((entry) => entry.indices.includes(index))
  let wordIndex = wordStart - 1
  const items = tokenize(text).map((token, tokenIndex) => {
    if (token.space) return { node: ' ' }
    if (!token.word) return { node: <span key={tokenIndex}>{token.pre}</span> }
    wordIndex += 1
    const index = wordIndex
    if (/['’]$/.test(token.pre) && /^(?:s|ll|ve|re|m|d)$/i.test(token.word)) {
      return { node: <span key={tokenIndex}>{`${token.pre}${token.word}${token.post}`}</span>, index }
    }
    const active = activeIndices ? activeIndices.includes(index) : activeKey === token.key
    const entry = entryOf(index)
    const phraseWord = Boolean(entry?.phrase)
    const single = entry && !entry.phrase
    return {
      index,
      node: (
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
            aria-expanded={glossFor ? Boolean(entry) : undefined}
            className={cx(
              'cursor-pointer rounded px-px transition-colors active:bg-brand-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400',
              entry && 'inline-flex flex-col items-center text-center indent-0 leading-tight',
              single && 'max-w-[9em]',
              active && !entry && 'bg-brand-200',
            )}
            data-reading-word={token.key}
            data-reading-phrase-word={phraseWord || undefined}
          >
            {entry ? (
              <>
                <span className={cx(WORD_FACE, single ? 'border-brand-500' : 'border-transparent', active ? 'bg-brand-200' : 'bg-brand-50')} data-reading-word-underline>{token.word}</span>
                {single && (
                  <span lang="ja" className={GLOSS_FACE} data-reading-word-gloss>
                    {entry.gloss || '—'}
                  </span>
                )}
              </>
            ) : token.word}
          </span>
          {token.post}
        </span>
      ),
    }
  })
  const out = []
  for (let at = 0; at < items.length; at += 1) {
    const entry = items[at].index === undefined ? null : entryOf(items[at].index)
    const first = entry?.phrase && Math.min(...entry.indices) === items[at].index
    const lastAt = first ? items.findIndex((item) => item.index === Math.max(...entry.indices)) : -1
    if (first && lastAt >= at) {
      out.push(<PhraseGroup key={`g${at}`} gloss={entry.gloss}>{items.slice(at, lastAt + 1).map((item) => item.node)}</PhraseGroup>)
      at = lastAt
      continue
    }
    if (first) {
      out.push(<PhraseGroup key={`g${at}`} gloss={entry.gloss}>{items[at].node}</PhraseGroup>)
      continue
    }
    out.push(items[at].node)
  }
  return out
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

// 不定詞のまとまりを押したときのカードの中身：用法の名前・訳し方・この文での訳（requests/2026-12-15-infinitive-usage-gloss.json）。
function InfinitiveUsage({ usage, sentenceJa }) {
  const info = INFINITIVE_USAGES[usage]
  if (!info) return null
  return (
    <div className="mt-0.5 space-y-0.5" data-reading-infinitive-card={usage}>
      <div className="text-sm font-extrabold text-brand-700" data-reading-infinitive-name>{info.name}</div>
      <div className="text-xs font-bold text-ink/65" data-reading-infinitive-hint>{`訳し方：${info.hint}`}</div>
      {sentenceJa && <div className="text-xs font-bold text-ink/65" data-reading-infinitive-sentence>{`この文では：${sentenceJa}`}</div>}
    </div>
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
            {word.usage ? (
              <InfinitiveUsage usage={word.usage} sentenceJa={word.usageJa} />
            ) : (
              <div className="text-sm font-bold text-ink/65" data-reading-word-meaning>
                {word.ja ? <MeaningText>{word.ja}</MeaningText> : '（発音を確認できます）'}
              </div>
            )}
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
 * svocNoteFor  … (index) => ④文型のその文の下に足すもの（文の役割・読み方の一言・言い換え）
 * svocAfterParagraph … (paragraphIndex) => ④文型の段落の下に足すもの（トピックセンテンス・要旨・流れ。
 *                requests/2026-12-18-reading-key-points-no-spoiler.json。④ではいつも出す）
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
  svocNoteFor = null,
  svocAfterParagraph = null,
  phraseAt = () => null,
  contextId = null,
  sentenceRef = null,
  className = '',
  paragraphClassName = null,
  spacing = null,
}) {
  const navigate = useStore((state) => state.navigate)
  const recordVocabHistory = useStore((state) => state.recordVocabHistory)
  const settings = useContentSettings()
  const [activeWord, setActiveWord] = useState(null)
  const openedKey = contextId ? `${contextId}#${paragraphs[0]?.[0]?.index ?? 0}` : null
  const [openedGlosses, setOpenedState] = useState(() => (openedKey && OPENED_GLOSSES.get(openedKey)) || {})
  const setOpenedGlosses = (update) => setOpenedState((before) => {
    const next = typeof update === 'function' ? update(before) : update
    if (openedKey) OPENED_GLOSSES.set(openedKey, next)
    return next
  })
  const currentView = readView(view)
  // 開いた語の下線と意味の出し入れ（段の欄の「下線と意味」。requests/2026-12-18-reading-gloss-visibility.json）。
  const glossVisibility = useReadingGlossVisibility()
  // 「下線を消す」を押したら、今の長文（contextId）で開いた語の組と下の意味のカードを全部消す。ほかの長文の組は残す
  // （requests/2026-12-18-reading-gloss-clear.json）。押した回数を覚え、変わったら描くときに消す（effect で消すと、
  // 消す前の下線が一度描かれる）。初めて描いたときは消さない。
  const [seenCleared, setSeenCleared] = useState(glossVisibility.cleared)
  if (seenCleared !== glossVisibility.cleared) {
    setSeenCleared(glossVisibility.cleared)
    for (const key of [...OPENED_GLOSSES.keys()]) {
      if (key === openedKey || (contextId && key.startsWith(`${contextId}#`))) OPENED_GLOSSES.delete(key)
    }
    setOpenedState({})
    setActiveWord(null)
  }
  // 段を変えたら、下の意味のカードだけ閉じる（開いた下線と意味は残す）。
  const [shownView, setShownView] = useState(currentView)
  if (shownView !== currentView) {
    setShownView(currentView)
    setActiveWord(null)
  }

  // 語を押したとき（tapWord）：開いた下線の語をもう一度押しても、意味は消さずに読み上げと下の意味のカードを出し直す
  // （2026-12-16 利用者：もう一度タップすると、非表示する必要はないが非表示にされ…。requests/2026-12-16-reading-words-retap-speech.json）。
  // ②では、曲線でつながるまとまり（働きの印・熟語）の語を本文の順に全部読む（src/lib/readingTapGroup.js）。
  // 文の押せる語の並び（語の番号は TapWords と同じ数え方。英作文の問題文は印の記号を外した display）。
  const sentenceWords = (index) => {
    const item = paragraphs.flat().find((entry) => entry.index === index)
    const text = (item?.sentence.display ?? item?.sentence.en ?? '').replace(DISPLAY_MARK, '$2')
    return tokenize(text).filter((token) => token.word).map((token) => token.word)
  }
  const tapWord = (token, index, wordIndex = null) => {
    const phrase = wordIndex == null ? null : phraseAt(index, wordIndex)
    const infinitive = wordIndex == null ? null : readingRoleAt(contextId, index, wordIndex)
    const group = currentView === 'words' && wordIndex != null ? readingTapGroup(contextId, index, wordIndex, phrase) : null
    const groupText = group && group.length > 1 ? readingGroupSpeech(sentenceWords(index), group) : ''
    let shown
    if (infinitive?.usage) {
      const text = readingGroupSpeech(sentenceWords(index), infinitive.indices)
      const spoken = groupText || text
      playSpeechItems([{ text: spoken, label: spoken, style: 'word' }], {
        title: '単語の読み上げ',
        rate: settings.ttsRate,
        voiceURI: settings.ttsVoiceURI,
        japaneseVoiceURI: settings.ttsJapaneseVoiceURI,
      })
      shown = { key: token.key, word: text, index, ja: null, id: null, indices: infinitive.indices, tapped: wordIndex, slot: String(wordIndex), usage: infinitive.usage, usageJa: infinitive.unitJa }
    } else if (phrase) {
      const spoken = groupText || phrase.phrase
      playSpeechItems([{ text: spoken, label: spoken, style: 'word' }], {
        title: '熟語の読み上げ',
        rate: settings.ttsRate,
        voiceURI: settings.ttsVoiceURI,
        japaneseVoiceURI: settings.ttsJapaneseVoiceURI,
      })
      shown = { key: token.key, word: phrase.phrase, index, ja: phrase.meaning, id: null, phraseId: phrase.id, indices: phrase.indices, tapped: wordIndex, slot: readingPhraseSlot(phrase), isPhrase: true }
    } else {
      const spoken = groupText || token.word
      playSpeechItems([{ text: spoken, label: spoken, style: 'word' }], {
        title: '単語の読み上げ',
        rate: settings.ttsRate,
        voiceURI: settings.ttsVoiceURI,
        japaneseVoiceURI: settings.ttsJapaneseVoiceURI,
      })
      const resolved = resolveWord(token.key, index)
      const meaning = resolved?.ja ? resolved : readingWordExtra(token.key) ?? resolved
      if (meaning?.id) recordVocabHistory(meaning.id)
      shown = { key: token.key, word: token.word, index, ja: meaning?.ja ?? null, id: meaning?.id ?? null, indices: wordIndex == null ? null : [wordIndex], tapped: wordIndex, slot: String(wordIndex) }
    }
    setActiveWord(shown)
    if (currentView === 'words' && wordIndex != null) {
      const role = infinitive
      const entry = role
        ? { indices: group, gloss: role.gloss, phrase: role.indices.length > 1 }
        : { indices: shown.indices, gloss: readingContextGloss(contextId, index, shown.slot, shown.ja ?? ''), phrase: Boolean(shown.isPhrase) }
      // 指示語・代名詞は、指す中身を「（＝中身）」で足す（requests/2026-12-16-rule-application-references.json）。
      entry.gloss = withReference(entry.gloss, readingReferenceFor(contextId, index, entry.indices))
      // 隠しているあいだに押した語は、その回の印を持ち、その語だけ出る。
      if (!glossVisibility.shown) entry.round = glossVisibility.round
      const lo = Math.min(...entry.indices)
      const hi = Math.max(...entry.indices)
      const apart = (other) => Math.max(...other.indices) < lo || Math.min(...other.indices) > hi
      setOpenedGlosses((before) => ({ ...before, [index]: [...(before[index] ?? []).filter(apart), entry] }))
    }
  }
  const glossFor = (index) => visibleReadingGlosses(openedGlosses[index] ?? [], glossVisibility)
  const hasOpenedGloss = (index) => glossFor(index).length > 0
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
          {svocNoteFor?.(item.index)}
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
              {currentView === 'svoc' && svocAfterParagraph?.(paragraphIndex)}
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
