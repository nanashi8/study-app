// 英文の語を押すと、その語の真下に意味を出す部品。長文の②語句の段（LayeredReadingText）と、
// 暗記の「10語を含む文章」（WordSentenceQuestion）が使う。長文の教材データは読み込まない（requests/2026-12-22-passage-word-tap.json）。
import { useLayoutEffect, useRef, useState } from 'react'
import { tokenize } from '../lib/text.js'
import { cx } from './ui.jsx'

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
