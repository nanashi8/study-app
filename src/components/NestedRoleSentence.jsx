import { useLayoutEffect, useRef, useState } from 'react'
import { tokenize } from '../lib/text.js'
import { nestedRolePieces } from '../lib/nested-role-layout.js'
import { PARALLEL_STACK_STYLE, layoutParallel } from '../lib/structure-parallel-layout.js'
import { PARALLEL_LINE_CLASS } from './StructureDiagram.js'
import { cx } from './ui.jsx'

// ④文型：まず文全体の構造（主節の要素）だけを、1つの語に1本の役割の線で示し、語句の下に直訳を置く。
// 中に節・句を持つ要素（名前に ▸）は、下線を押すとその部分がその中の文型（接・S・V・O・C・M）に切り替わり、
// 開いた要素は薄い地と「▾ O that節」の札で示す（札を押すと閉じる）。内側の節・句も同じく押して開ける。
// 開いた要素の中で、それ以上開けない下線（S・V など）を押すと、1つ外側の文型へ戻る（2026-12-10 利用者の依頼
// 「下線をタップすると、全体の文型表示と節内の文型表示を双方向に切り替えられるようにしなさい」。
// requests/2026-12-10-svoc-modifier-kinds.json）。
// （2026-12-08 利用者の依頼「線は重複させずに、入れ子の解説で分解しなさい」「下線をタップすると入れ子の文型に
//   切り替わるようにできるか」「まず全体の構造を表示し、節の中はタップで切り替えて詳細を表示する」）
//   はじめ：  The class  found   (that a list <of ideas> was often helpful).
//             S────────  V─────  O that節 ▸─────────────────────────────────
//   O を押す：                   ▾ O that節
//             The class  found   (that  a list <of ideas>  was  often  helpful).
//             S────────  V─────  接──   S──────────────    V──  M────  C──────
//             クラスは   わかりました  アイデアの一覧は〜ということが  しばしば役に立った
// 語句の区切りは③直訳と同じ（直訳の台帳）。and・or・but の並びは前と同じく改行して縦にそろえる。
// 語ごとの入れ子の段は src/lib/nested-role-layout.js。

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
// 開いた要素の地の色（外側の役割の色を薄く）。
const ROLE_TINT = Object.freeze({
  S: 'bg-emerald-50', 真S: 'bg-emerald-50', 仮S: 'bg-emerald-50',
  V: 'bg-rose-50',
  O: 'bg-sky-50', O1: 'bg-sky-50', O2: 'bg-cyan-50', 真O: 'bg-sky-50', 仮O: 'bg-sky-50',
  C: 'bg-amber-50',
  M: 'bg-violet-50',
})
const roleTint = (role) => ROLE_TINT[role] ?? 'bg-slate-50'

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
 * 語を押すと、単語の意味ではなく入れ子の文型の表示を切り替える（2026-12-09、requests/2026-12-09-svoc-tap-toggles-nesting.json）。
 *   見えている要素が中に節・句を持てば、その中の文型に切り替える（下線を押すのと同じ）。
 *   開いた要素の中の語で、それ以上開けないときは、いちばん内側の開いた要素を閉じて外側の文型に戻す（札を押すのと同じ）。
 * initialOpen … はじめに開いておくか。'all' なら中を持つ要素を全部開いた状態から（全文を描いて確かめるテストで使う）。
 * 組めない文は null を返す（呼ぶ側が前の表示で出す）。
 */
export function NestedRoleSentence({ structure, literal = [], sentenceEn = '', initialOpen = null }) {
  const boxRef = useRef(null)
  // 開いている要素（nested-role-layout.js の段の id）。はじめは文全体の構造だけ。
  const [open, setOpen] = useState(() => {
    if (initialOpen !== 'all') return new Set()
    const layout = nestedRolePieces(structure, literal, sentenceEn)
    const ids = new Set()
    for (const piece of layout?.pieces ?? []) {
      if (piece.type === 'word') piece.levels.slice(0, -1).forEach((level) => ids.add(level.id))
    }
    return ids
  })
  const toggle = (id) => setOpen((current) => {
    const next = new Set(current)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })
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
  // その語で見せる段：外側から、開いている要素の内側へ進む。shown は線を引く要素、opened は開いている外側の要素。
  const shownPath = (piece) => {
    let depth = 0
    while (open.has(piece.levels[depth]?.id) && piece.levels[depth + 1]) depth += 1
    return { role: piece.levels[depth] ?? null, depth, opened: piece.levels.slice(0, depth) }
  }
  // 中にさらに要素を持つ要素（押すと中の文型に切り替えられる）。
  const expandable = new Set()
  for (const piece of wordPieces) {
    piece.levels.forEach((level, depth) => {
      if (piece.levels[depth + 1]) expandable.add(level.id)
    })
  }
  const sameShown = (a, b) => Boolean(a && b && shownPath(a).role && shownPath(a).role.id === shownPath(b).role?.id)
  const startsAt = (piece, level) => !wordPieces[piece.word - 1]?.levels.some((other) => other.id === level.id)
  // 見えている開いた要素があるか（閉じた外側の中で開いたままの要素は数えない）。
  const anyOpen = open.size > 0 && wordPieces.some((piece) => {
    const path = shownPath(piece)
    return path.opened.length > 0 || Boolean(path.role && open.has(path.role.id))
  })

  const renderColumn = (column, columnIndex, cell, hasHeader) => {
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
    const { role, opened: outer } = shownPath(piece)
    // 開いている要素の線が残る語（The students など）も、その要素の中にいる。
    const opened = role && open.has(role.id) ? [...outer, role] : outer
    // この語から始まる、開いている要素（札を語の上に置く）。
    const openedHere = opened.filter((level) => startsAt(piece, level))
    const tint = opened.length ? roleTint(opened.at(-1).role) : ''
    const openedOf = (other) => {
      const path = shownPath(other)
      return path.role && open.has(path.role.id) ? [...path.opened, path.role] : path.opened
    }
    const inOpenNext = Boolean(nextInCell && opened.length && opened.at(-1).id === openedOf(nextInCell).at(-1)?.id)
    const [line, text] = role ? roleStyle(role.role) : ['', '']
    const start = Boolean(role) && !sameShown(before, piece)
    // 要素の終わり（次の語が別の要素）では、語の間のすき間に線を引かない。
    const end = gap && !sameShown(piece, nextInCell)
    // 1語の要素（often の M など）は、名前の幅だけ語の列を広げて、隣の要素の名前と重ねない。
    const single = start && role.words === 1
    // 開いている要素の線が残る語（関係詞節が付く名詞 The students など、内側の節・句に入らない語）は、押しても開かない。
    const canOpen = Boolean(role) && expandable.has(role.id) && !open.has(role.id)
    // 開いている要素の線が残る語（先行詞 a fact など）は、札に節の名前があるので、線には役割の記号だけを書く。
    const label = !role ? '' : open.has(role.id) ? role.code : `${role.label}${canOpen ? ' ▸' : ''}`
    // 語・下線を押したとき：開ける要素なら開き、開いた要素の中ならいちばん内側の開いた要素を閉じる。どちらでもない語（主節の1語の要素など）は押せない。
    const innermost = opened.at(-1)
    const wordTap = canOpen
      ? { action: 'open', id: role.id, label: role.label }
      : innermost ? { action: 'close', id: innermost.id, label: innermost.label } : null
    const lineTap = role ? wordTap : null
    return (
      <span
        key={piece.word}
        className={cx('inline-flex flex-col', tint, tint && !inOpenNext && 'rounded-r', tint && openedHere.length && 'rounded-l')}
        data-nested-word={piece.word}
        data-nested-max={piece.levels.length - 1}
      >
        {hasHeader && (
          <span className="relative block h-[14px]">
            {openedHere.length > 0 && (
              // 開いている要素の札。押すと閉じて、外側の文型に戻る。
              <span className="absolute left-0 top-0 z-[1] flex gap-0.5 whitespace-nowrap">
                {openedHere.map((level) => (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => toggle(level.id)}
                    className={cx('rounded px-0.5 text-[9px] font-black leading-[13px] active:bg-white', roleStyle(level.role)[1])}
                    aria-label={`${level.label}を閉じて外側の文型に戻す`}
                    data-nested-close={level.code}
                  >
                    ▾ {level.label}
                  </button>
                ))}
              </span>
            )}
          </span>
        )}
        <span lang="en" className={cx('whitespace-nowrap text-[15px] leading-snug text-ink', gap && WORD_GAP)}>
          {column.pre}
          {contraction || !token || !wordTap ? (
            <span data-reading-word={token && !contraction ? token.key : undefined}>{piece.text}</span>
          ) : (
            <span
              role="button"
              tabIndex={0}
              onClick={() => toggle(wordTap.id)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                toggle(wordTap.id)
              }}
              aria-label={wordTap.action === 'open'
                ? `${piece.text}：${wordTap.label}の中の文型を見る`
                : `${piece.text}：${wordTap.label}を閉じて外側の文型に戻す`}
              className="cursor-pointer rounded px-px font-semibold transition-colors active:bg-brand-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400"
              data-reading-word={token.key}
              data-nested-word-tap={wordTap.action}
            >
              {piece.text}
            </span>
          )}
          {column.post}
          {/* 語の間は余白で空けるので、読み上げ・文字のコピー用の空白は見えないように置く。 */}
          {gap && <span className="sr-only"> </span>}
        </span>
        {role ? (
          <span
            role={lineTap ? 'button' : undefined}
            tabIndex={lineTap && start ? 0 : undefined}
            onClick={lineTap ? () => toggle(lineTap.id) : undefined}
            onKeyDown={lineTap ? (event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return
              event.preventDefault()
              toggle(lineTap.id)
            } : undefined}
            aria-label={lineTap && start
              ? lineTap.action === 'open' ? `${role.label}の中の文型を見る` : `${lineTap.label}を閉じて外側の文型に戻す`
              : undefined}
            className={cx(
              'relative h-[12px] border-b-2',
              single ? 'flex items-end' : 'block',
              line,
              end && LINE_GAP,
              single && 'pr-1',
              lineTap && 'cursor-pointer active:opacity-60',
              canOpen && 'border-dashed',
            )}
            data-nested-role={start ? role.code : undefined}
            data-nested-level={shownPath(piece).depth}
            data-nested-name={start && role.modifierName ? role.modifierName : undefined}
            data-nested-text={start ? role.text : undefined}
            data-nested-toggle={canOpen ? role.id : undefined}
            data-nested-line-tap={lineTap?.action}
          >
            {start && (
              // 要素の名前は線の1px上に置き、どの要素も同じ高さにそろえる。2語以上の要素は語の幅を押し広げないよう線の上に重ねる
              // （同じ要素の続きの語の上にはみ出してよい）。1語の要素は、名前の幅だけ語の列を広げるため流れの中に置き、箱を下そろえにする
              // （2026-12-10、1語の札だけ上の余白で2px下がり、線に重なっていた）。
              <span
                className={cx(
                  'whitespace-nowrap text-[9px] font-black leading-none',
                  single ? 'mb-px block pl-px' : 'absolute bottom-[1px] left-px z-[1]',
                  text,
                )}
                data-nested-role-label
              >
                {label}
              </span>
            )}
          </span>
        ) : (
          <span className="block h-[12px]" aria-hidden="true" />
        )}
      </span>
    )
  }

  const renderCell = (cell, key) => {
    // 文のどこかが開いていれば、すべての語句の上に札の段を取る（同じ行の英語の高さをそろえる）。
    const hasHeader = anyOpen
    const last = cell.columns.at(-1).piece
    const ja = layout.literalOk && lastWordOfPhrase.get(cell.phrase) === last.word ? literal[cell.phrase]?.ja : ''
    return (
      <span key={key} className="inline-flex max-w-full flex-col" data-nested-phrase={cell.phrase ?? ''}>
        <span className="flex flex-wrap items-start">
          {cell.columns.map((column, columnIndex) => renderColumn(column, columnIndex, cell, hasHeader))}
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
      data-nested-open={open.size}
      aria-label="文の構造のS・V・O・C・Mと直訳。下線を押すと節・句の中の文型"
    >
      {renderRow(row, 'n')}
    </div>
  )
}
