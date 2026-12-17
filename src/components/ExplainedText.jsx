// 英単語の解説の文を出す部品（requests/2026-10-08-explanation-word-links.json）。
// 文に出てくる英単語は、辞書に見出しがあれば押すとその語の辞書ページへ移るリンクにし、意味が書いていなければ小さく添える。
// どの語をリンクにし、何を添えるかは lib/explanationWords.js が決める。リンクの見た目は WordLink 1つにそろえる。
import { createContext, useContext } from 'react'
import { useStore } from '../store/useStore.js'
import { explanationSegments } from '../lib/explanationWords.js'
import { MeaningText } from './MeaningText.jsx'

// 画面ごとに、いま見ている語（リンクにしない）と、語を開く方法（暗記・テストは続きを退避してから開く）を渡す。
// onOrigin は、語の成り立ちの本文の元の語（ラテン語 tempus など）から、同じ元の語の単語の一覧を開く方法。
const ExplanationContext = createContext({ selfId: null, onWord: null, onOrigin: null })

export function ExplanationScope({ selfId = null, onWord = null, onOrigin = null, children }) {
  return <ExplanationContext.Provider value={{ selfId, onWord, onOrigin }}>{children}</ExplanationContext.Provider>
}

/** 語の後ろに添える意味。 */
function AddedMeaning({ meaning }) {
  if (!meaning) return null
  return (
    <span className="text-[0.85em] font-bold opacity-75" data-explain-meaning>
      （<MeaningText>{meaning}</MeaningText>）
    </span>
  )
}

/** 解説の中の、見出しのある英単語へのリンク。どの解説でも同じ見た目。marks は全件を確かめる道具が読む印。 */
export function WordLink({ wordId, children, meaning = '', marks = {} }) {
  const { onWord, selfId } = useContext(ExplanationContext)
  const navigate = useStore((state) => state.navigate)
  // いま見ている語は、押しても同じページなのでリンクにしない。
  if (wordId === selfId) return <span data-explain-kind="self" {...marks}>{children}</span>
  const open = () => (onWord ? onWord(wordId) : navigate('wordDetail', { id: wordId }))
  return (
    <button
      type="button"
      onClick={open}
      className="inline rounded-sm font-display font-extrabold text-brand-700 underline decoration-brand-300 decoration-dotted underline-offset-2 active:bg-brand-50"
      data-explain-kind="link"
      data-explain-link={wordId}
      {...marks}
    >
      {children}
      <AddedMeaning meaning={meaning} />
    </button>
  )
}

/**
 * 語の成り立ちの本文の元の語（ラテン語 tempus・接頭辞 in- など）。押すと、同じ元の語から来た単語の一覧を開く
 * （requests/2026-12-17-etymology-origin-word-lists.json）。見た目は単語のリンクと同じ（リンクの見た目は1つにそろえる）。
 */
export function OriginLink({ bundleId, children, meaning = '', marks = {} }) {
  const { onOrigin } = useContext(ExplanationContext)
  const navigate = useStore((state) => state.navigate)
  const open = () => (onOrigin ? onOrigin(bundleId) : navigate('originWords', { bundleId }))
  return (
    <button
      type="button"
      onClick={open}
      className="inline rounded-sm font-display font-extrabold text-brand-700 underline decoration-brand-300 decoration-dotted underline-offset-2 active:bg-brand-50"
      data-explain-kind="origin"
      data-explain-origin={bundleId}
      {...marks}
    >
      {children}
      <AddedMeaning meaning={meaning} />
    </button>
  )
}

const marksOf = (segment) => ({ 'data-explain-key': segment.key, 'data-explain-source': segment.source })

function Segment({ segment, originLinks = null }) {
  // 語の成り立ちの本文で、束に入れた元の語は、同じ元の語の単語の一覧へのリンクにする。
  const originId = (segment.kind === 'foreign' || segment.kind === 'word') ? originLinks?.get(segment.key) : null
  if (originId) return <OriginLink bundleId={originId} meaning={segment.meaning} marks={marksOf(segment)}>{segment.text}</OriginLink>
  switch (segment.kind) {
    case undefined:
      return <MeaningText>{segment.text}</MeaningText>
    case 'link':
      return <WordLink wordId={segment.wordId} meaning={segment.meaning} marks={marksOf(segment)}>{segment.text}</WordLink>
    case 'phrase':
      // 英語の句・例。句の中の語はリンク、句の意味がなければ後ろに添える。
      return (
        <span data-explain-kind="phrase" {...marksOf(segment)}>
          {segment.parts.map((part, index) => <Segment key={`${index}:${part.text}`} segment={part} />)}
          <AddedMeaning meaning={segment.meaning} />
        </span>
      )
    case 'word':
      return (
        <span data-explain-kind="word" {...marksOf(segment)}>
          {segment.text}
          <AddedMeaning meaning={segment.meaning} />
        </span>
      )
    default:
      // self（そのページの語）・foreign（英語でない語・語の部品・型の記号）・phrase-word（句の中の働きの語）
      return <span data-explain-kind={segment.kind} {...marksOf(segment)}>{segment.text}</span>
  }
}

/**
 * 解説の文。text は台帳の鍵になるので、加工しない元の文字列を渡す。
 * originLinks（解説の鍵 → 束の id。lib/etymologyOrigins.js の originLinksOf）を渡すと、その所を元の語のリンクにする。
 */
export function ExplainedText({ children, originLinks = null }) {
  const { selfId } = useContext(ExplanationContext)
  if (children == null || children === '') return null
  if (typeof children !== 'string') return children
  return explanationSegments(children, { selfId }).map((segment, index) => (
    <Segment key={`${index}:${segment.text}`} segment={segment} originLinks={originLinks} />
  ))
}
