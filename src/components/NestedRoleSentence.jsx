import { useLayoutEffect, useRef } from 'react'
import { tokenize } from '../lib/text.js'
import { nestedRolePieces } from '../lib/nested-role-layout.js'
import { PARALLEL_STACK_STYLE, layoutParallel } from '../lib/structure-parallel-layout.js'
import { PARALLEL_LINE_CLASS } from './StructureDiagram.js'
import { cx } from './ui.jsx'

// ④文型：文の入れ子を、英語の語句の真下に外側から1段ずつの役割の線で示し、いちばん下に直訳を置く。
// （2026-12-08 利用者の依頼「文型の入れ子構造を解説するようにしなさい」「できるだけ詰めて見やすく」）
//   The class  found      (that  a list <of ideas>  was  often  helpful).
//   S───────   V──────    O that節─────────────────────────────────────
//                         接──   S──────────────    V──  M────  C──────
//   クラスは    わかりました  アイデアの一覧は〜ということが   しばしば役に立った
// 語句の区切りは③直訳と同じ（直訳の台帳）。and・or・but の並びは前と同じく改行して縦にそろえる。
// 作りは src/lib/nested-role-layout.js。

const ROLE_STYLE = Object.freeze({
  S: ['border-emerald-500', 'text-emerald-700'],
  V: ['border-rose-500', 'text-rose-700'],
  O: ['border-sky-500', 'text-sky-700'],
  O1: ['border-sky-500', 'text-sky-700'],
  O2: ['border-cyan-500', 'text-cyan-700'],
  C: ['border-amber-500', 'text-amber-700'],
  M: ['border-violet-500', 'text-violet-700'],
  接: ['border-slate-400', 'text-slate-600'],
  独: ['border-stone-400 border-dotted', 'text-stone-600'],
  挿入文: ['border-stone-300 border-dashed', 'text-stone-500'],
  仮S: ['border-emerald-400 border-dashed', 'text-emerald-700'],
  真S: ['border-emerald-500', 'text-emerald-700'],
  仮O: ['border-sky-400 border-dashed', 'text-sky-700'],
  真O: ['border-sky-500', 'text-sky-700'],
})
const roleStyle = (role) => ROLE_STYLE[role] ?? ['border-brand-400', 'text-brand-700']

const OPENING_QUOTES = new Set(['“', '‘'])
// 語の間のすき間（語の右に空け、同じ要素の線はすき間の下もつなぐ）。
const WORD_GAP = 'pr-[4px]'
const LINE_GAP = 'mr-[4px]'

// 行の小片を、直訳の語句ごとのまとまり（語の列の並び）に分ける。開き括弧・開きの引用符は次の語に、
// 閉じ括弧・コンマ・句点は前の語に付ける。
function phraseCells(items) {
  const cells = []
  let current = null
  let pending = ''
  let previous = null
  let spaced = true
  for (const piece of items) {
    if (piece.type === 'word') {
      if (!current || current.phrase !== piece.phrase) {
        current = { phrase: piece.phrase, columns: [] }
        cells.push(current)
      }
      // I’m・let’s の m・s のように、すき間なしで前の語に続く語（短縮形の後ろ半分）。
      const attached = !spaced && current.columns.length > 0 && /['’]$/.test(current.columns.at(-1).post)
      if (attached) current.columns.at(-1).joined = true
      current.columns.push({ piece, pre: pending, post: '', attached })
      pending = ''
      spaced = false
    } else if (piece.type === 'space') {
      // 語の間のすき間は列の右の余白で取る。
      spaced = true
    } else if (
      piece.type === 'open' ||
      OPENING_QUOTES.has(piece.text) ||
      (piece.text === '"' && (!previous || previous.type === 'space' || previous.type === 'open'))
    ) {
      pending += piece.text
    } else if (current?.columns.length && !(spaced && /^['’]$/.test(piece.text))) {
      // 閉じ括弧・コンマ・句点・ダッシュは前の語に付ける。
      current.columns.at(-1).post += piece.text
    } else {
      // keep ’em の ’ のように、すき間のあとの ’ は次の語の頭に付ける。
      pending += piece.text
    }
    previous = piece
  }
  if (pending && current?.columns.length) current.columns.at(-1).post += pending
  return cells
}

// 配置に入った語の数。
function countRowWords(row) {
  let total = 0
  for (const item of row.items) {
    if (item.type === 'stack') total += item.lines.reduce((sum, line) => sum + countRowWords(line), 0)
    else if (item.type === 'box') total += countRowWords(item.row)
    else if (item.type === 'word') total += 1
  }
  return total
}

/**
 * structure … 構造台帳（reading-sentence-structure.js の buildSentenceStructure）
 * literal   … 直訳の語句 [{ en, ja }]
 * sentenceEn … 本文の英文
 * onWord(token) … 語を押したとき（意味と発音）
 * activeKey … 押している語（tokenize の key）
 * 組めない文は null を返す（呼ぶ側が前の表示で出す）。
 */
export function NestedRoleSentence({ structure, literal = [], sentenceEn = '', onWord, activeKey = null }) {
  const boxRef = useRef(null)
  // 行の終わり近くで始まる節・句の名前（M 副詞節（条件）など）は右の端を越えることがある。越える分だけ左へずらす。
  useLayoutEffect(() => {
    const box = boxRef.current
    if (!box) return undefined
    const fit = () => {
      const right = box.getBoundingClientRect().right
      for (const label of box.querySelectorAll('[data-nested-role-label]')) {
        label.style.transform = ''
        const over = label.getBoundingClientRect().right - right
        if (over > 0) label.style.transform = `translateX(-${Math.ceil(over)}px)`
      }
    }
    fit()
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  })
  const layout = nestedRolePieces(structure, literal, sentenceEn)
  if (!layout) return null
  const wordPieces = layout.pieces.filter((piece) => piece.type === 'word')
  // 直訳は、語句の最後の語があるまとまりの下に1回だけ置く（並びの改行で語句が分かれても重ねない）。
  const lastWordOfPhrase = new Map()
  for (const piece of wordPieces) lastWordOfPhrase.set(piece.phrase, piece.word)
  const sameElement = (a, b, depth) => Boolean(a && b && a.levels[depth] && a.levels[depth].id === b.levels[depth]?.id)

  const renderColumn = (column, columnIndex, cell, labeled) => {
    const { piece } = column
    const token = tokenize(piece.text).find((item) => item.word)
    const lastInCell = columnIndex === cell.columns.length - 1
    const nextInCell = lastInCell ? null : cell.columns[columnIndex + 1].piece
    const before = wordPieces[piece.word - 1]
    // 短縮形の後ろ半分（’m・’s・’ll など）は、②語句と同じく語として引かない。
    const contraction = /^['’]/.test(piece.text) ||
      ((column.attached || /['’]$/.test(column.pre)) && /^(?:s|ll|ve|re|m|d)$/i.test(piece.text))
    // 次の語がすき間なしで続くときは、語の右にすき間を空けない。
    const gap = !lastInCell && !column.joined
    return (
      <span key={piece.word} className="inline-flex flex-col" data-nested-word={piece.word}>
        <span lang="en" className={cx('whitespace-nowrap text-[15px] leading-snug text-ink', gap && WORD_GAP)}>
          {column.pre}
          {contraction || !token ? (
            <span>{piece.text}</span>
          ) : (
            <span
              role="button"
              tabIndex={0}
              onClick={() => onWord?.(token)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                onWord?.(token)
              }}
              className={cx(
                'cursor-pointer rounded px-px font-semibold transition-colors active:bg-brand-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400',
                activeKey && token.key === activeKey && 'bg-brand-200',
              )}
              data-reading-word={token.key}
            >
              {piece.text}
            </span>
          )}
          {column.post}
          {/* 語の間は余白で空けるので、読み上げ・文字のコピー用の空白は見えないように置く。 */}
          {gap && <span className="sr-only"> </span>}
        </span>
        {labeled.map((tall, level) => {
          const role = piece.levels[level]
          const height = tall ? 'h-[12px]' : 'h-[4px]'
          if (!role) return <span key={level} className={height} aria-hidden="true" />
          const [line, text] = roleStyle(role.role)
          const start = !sameElement(before, piece, level)
          // 要素の終わり（次の語が別の要素）では、語の間のすき間に線を引かない。
          const end = gap && !sameElement(piece, nextInCell, level)
          // 1語の要素（often の M 修飾語など）は、名前の幅だけ語の列を広げて、隣の要素の名前と重ねない。
          const single = start && role.words === 1
          return (
            <span
              key={level}
              className={cx('relative block', height, tall ? 'border-b-2' : 'border-b opacity-60', line, end && LINE_GAP, single && 'pr-1')}
              data-nested-role={start ? role.code : undefined}
              data-nested-level={level}
              data-nested-name={start && role.modifierName ? role.modifierName : undefined}
              data-nested-text={start ? role.text : undefined}
            >
              {start && (
                // 2語以上の要素の名前は、語の幅を押し広げないよう線の上に重ねる（同じ要素の続きの語の上にはみ出してよい）。
                <span
                  className={cx(
                    'whitespace-nowrap text-[9px] font-black leading-none',
                    single ? 'block pl-px pt-[2px]' : 'absolute bottom-[1px] left-px z-[1]',
                    text,
                  )}
                  data-nested-role-label
                >
                  {role.label}
                </span>
              )}
            </span>
          )
        })}
      </span>
    )
  }

  const renderCell = (cell, key) => {
    const depth = Math.max(0, ...cell.columns.map((column) => column.piece.levels.length))
    // この語句の中で始まる要素がある段だけ、名前を書く高さを取る。前の語句から続くだけの段は細く低い線にして詰める。
    const labeled = Array.from({ length: depth }, (_, level) => cell.columns.some(({ piece }) =>
      piece.levels[level] && !sameElement(wordPieces[piece.word - 1], piece, level)))
    const last = cell.columns.at(-1).piece
    const ja = layout.literalOk && lastWordOfPhrase.get(cell.phrase) === last.word ? literal[cell.phrase]?.ja : ''
    return (
      <span key={key} className="inline-flex max-w-full flex-col" data-nested-phrase={cell.phrase ?? ''}>
        <span className="flex flex-wrap items-start">
          {cell.columns.map((column, columnIndex) => renderColumn(column, columnIndex, cell, labeled))}
        </span>
        {ja && (
          <span lang="ja" className="mt-0.5 text-[12px] font-bold leading-snug text-brand-700" data-reading-literal-ja>
            {ja}
          </span>
        )}
        <span className="sr-only"> </span>
      </span>
    )
  }

  const renderRow = (row, path) => {
    const children = []
    let run = []
    const flush = () => {
      for (const cell of phraseCells(run)) children.push(renderCell(cell, `${path}.${children.length}`))
      run = []
    }
    for (const item of row.items) {
      if (item.type === 'box') {
        flush()
        const key = `${path}.${children.length}`
        children.push(
          <span key={key} className="flex flex-wrap items-start gap-x-2 gap-y-1.5" style={PARALLEL_STACK_STYLE} data-reading-parallel-box="">
            {renderRow(item.row, key)}
          </span>,
        )
        continue
      }
      if (item.type === 'stack') {
        flush()
        const key = `${path}.${children.length}`
        children.push(
          <span key={key} className="flex flex-col gap-y-1.5" style={PARALLEL_STACK_STYLE} data-reading-parallel={item.kind}>
            {item.lines.map((line, lineIndex) => (
              <span
                key={lineIndex}
                className={cx('flex flex-wrap items-start gap-x-2 gap-y-1.5 pl-2', PARALLEL_LINE_CLASS[line.coordinator ? 'coordinator' : 'item'])}
                data-reading-parallel-line={line.coordinator ? 'coordinator' : 'item'}
              >
                {renderRow(line, `${key}.${lineIndex}`)}
              </span>
            ))}
          </span>,
        )
        continue
      }
      if (item.type === 'break') {
        flush()
        children.push(<span key={`${path}.${children.length}`} className="basis-full" aria-hidden="true" />)
        continue
      }
      run.push(item)
    }
    flush()
    return children
  }

  const parallel = structure.parallel ?? []
  const stacked = parallel.length ? layoutParallel(layout.pieces, parallel) : null
  // 並びの間に差し込みの文があると、配置で語が欠けることがある（アリスの「（“which … said Alice,）」）。
  // 語が1つでも欠ける配置は使わず、改行せずに全部の語を並べる。
  const row = stacked && countRowWords(stacked) === wordPieces.length ? stacked : { items: layout.pieces }
  return (
    <div
      ref={boxRef}
      className="flex flex-wrap items-start gap-x-2 gap-y-1.5"
      data-nested-role-sentence
      data-nested-depth={layout.depth}
      aria-label="文の入れ子のS・V・O・C・Mと直訳"
    >
      {renderRow(row, 'n')}
    </div>
  )
}
