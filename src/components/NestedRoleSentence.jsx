import { useLayoutEffect, useRef, useState } from 'react'
import { tokenize } from '../lib/text.js'
import { nestedRolePieces, nestedWordLevels, splitVerbLinks } from '../lib/nested-role-layout.js'
import { discourseMarks, discourseMarksForWords } from '../lib/discourse-markers.js'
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
// つなぎの語の目印（2026-12-11 本採用。requests/2026-12-10-discourse-marker-prototype.json、判定は src/lib/discourse-markers.js）：
//   順接 ▷・逆接 ▷◁（主張や話の流れが変わる表現だけ）・理由 ◁・要約説明 ⬜︎・並列追加 ◯・問題提起 ◇ の図形を語の上に1色（墨色）で重ねて描く。
//   ◇は文末の「?」の1字か、筆者が問いを立てている文の問いの語（whether・who など）を囲む（12-26 requests/2026-12-26-question-diamond-mark.json）。
//   図形は横が語＋約1文字（語の左右に .3em の余白）、縦は1.5文字の高さで、隣の語や , . に重ならない。2語以上のまとまり
//   （on the other hand など）は1つの図形。指示語と並べる語（this・it・one・first・another など）は二重下線。例示の表現は図形を
//   付けず括弧だけ（such as は such as から例の終わりまで （ ）、for example・for instance・e.g. の文は文頭から文末まで大きい括弧。12-11）。出し入れは画面下部の「段」の欄（ReadingSteps の記号・二重下線・（ ）・全て）で、
//   見えなくするだけで場所は残す（文字は動かない）。
// 切り替えても英文は動かさない（2026-12-11 利用者の依頼「入れ子の表示を切り替えたときに、英文が上下に移動して見づらくならないように」。
//   requests/2026-12-11-svoc-toggle-no-shift.json）：札の段は開いていなくても全部の語に取り、1語の要素の名前（語の列の幅を広げる）は、
//   その語で出しうるどの段の名前でも入る幅を見えない写しで取っておく。開け閉めで行の高さも折り返しも変わらない。
const SVG_NS = 'http://www.w3.org/2000/svg'
const MARK_SHAPES = Object.freeze({
  forward: [['polygon', { points: '0,0 100,50 0,100' }]],
  contrast: [['polygon', { points: '0,0 50,50 0,100' }], ['polygon', { points: '100,0 50,50 100,100' }]],
  reason: [['polygon', { points: '100,0 0,50 100,100' }]],
  summary: [['rect', { x: 0, y: 0, width: 100, height: 100 }]],
  example: [['rect', { x: 0, y: 0, width: 100, height: 100 }]],
  add: [['ellipse', { cx: 50, cy: 50, rx: 50, ry: 50 }]],
  question: [['polygon', { points: '50,0 100,50 50,100 0,50' }]],
})

// 強調表現・筆者の主張の波線（requests/2026-12-13-english-emphasis-wavy.json）を、波線の語（data-dm-wavy）の行ごとに、
// 行の最初の語の左から最後の語の文字の右まで1本で引く（語の間のすき間・要素の名前の幅でも切らない）。
// 波線は箱の直下の [data-dm-wavy-overlay] に描く（「記号」の出し入れとは別に「波線」で出し入れする）。
function drawWavyLines(box) {
  const overlay = box.querySelector(':scope > [data-dm-wavy-overlay]')
  if (!overlay) return
  overlay.replaceChildren()
  const nodes = [...box.querySelectorAll('[data-dm-wavy]')]
  if (!nodes.length) return
  const origin = box.getBoundingClientRect()
  const rows = []
  for (const node of nodes) {
    const rect = node.getBoundingClientRect()
    const right = rect.right - (Number.parseFloat(getComputedStyle(node).paddingRight) || 0)
    const row = rows.find((item) => Math.abs(item.bottom - rect.bottom) < 2)
    if (row) {
      row.left = Math.min(row.left, rect.left)
      row.right = Math.max(row.right, right)
    } else {
      rows.push({ left: rect.left, right, bottom: rect.bottom })
    }
  }
  for (const row of rows) {
    const line = document.createElement('span')
    line.className = 'dm-wavy-line'
    line.setAttribute('data-dm-wavy-line', '')
    line.style.left = `${row.left - origin.left}px`
    line.style.width = `${Math.max(0, row.right - row.left)}px`
    line.style.top = `${row.bottom - origin.top - 6}px`
    overlay.append(line)
  }
}

// 飛び飛びの V（will also talk・Do you know）を、前の V の線の終わりから後ろの V の線の始まりまで、語の間で下へたわむ曲線で
// つなぐ（requests/2026-12-16-svoc-split-verb-arc.json。つなぐ組は nested-role-layout.js の splitVerbLinks）。
// 線を引いている段の V だけをつなぐ（閉じた節の中の V は線がないので描かない）。行をまたぐときは、前の V から行の右端まで、
// 次の行の左端から後ろの V まで曲線を続ける（②語句の熟語の曲線と同じ形）。
function drawVerbArcs(box, links) {
  const overlay = box.querySelector(':scope > [data-nested-verb-arc-overlay]')
  if (!overlay) return
  overlay.replaceChildren()
  if (!links.length) return
  const origin = box.getBoundingClientRect()
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('class', 'absolute inset-0 h-full w-full overflow-visible')
  const arc = (from, to, y) => `M${from},${y} Q${(from + to) / 2},${y + 6} ${to},${y}`
  for (const { from, to } of links) {
    const before = box.querySelectorAll(`[data-nested-shown-id="${from}"]`)
    const after = box.querySelectorAll(`[data-nested-shown-id="${to}"]`)
    if (!before.length || !after.length) continue
    const end = before[before.length - 1].getBoundingClientRect()
    const start = after[0].getBoundingClientRect()
    const x1 = end.right - origin.left
    const x2 = start.left - origin.left
    const y1 = end.bottom - origin.top - 1
    const y2 = start.bottom - origin.top - 1
    const d = Math.abs(end.bottom - start.bottom) < 4 && x2 > x1
      ? arc(x1, x2, Math.max(y1, y2))
      : `${arc(x1, origin.width, y1)} ${arc(0, x2, y2)}`
    const path = document.createElementNS(SVG_NS, 'path')
    path.setAttribute('d', d)
    path.setAttribute('fill', 'none')
    path.setAttribute('stroke', 'currentColor')
    path.setAttribute('stroke-width', '2')
    path.setAttribute('stroke-linecap', 'round')
    path.setAttribute('class', 'text-rose-500')
    path.setAttribute('data-nested-verb-arc', `${from}-${to}`)
    svg.append(path)
  }
  overlay.append(svg)
}

// キーセンテンスの薄い赤を、英文の字の行（.dm-text の余白を除いた中身）だけに行ごとの帯で敷く。
// 文の箱全体を塗ると、役割の線・札・直訳の段まで赤くなる（requests/2026-12-13-key-sentence-english-only.json）。
function drawKeyBands(box) {
  const overlay = box.querySelector(':scope > [data-dm-key-overlay]')
  if (!overlay) return
  overlay.replaceChildren()
  if (!box.hasAttribute('data-dm-key')) return
  const origin = box.getBoundingClientRect()
  const rows = []
  for (const node of box.querySelectorAll('.dm-text')) {
    const rect = node.getBoundingClientRect()
    const style = getComputedStyle(node)
    const top = rect.top + (Number.parseFloat(style.paddingTop) || 0)
    const bottom = rect.bottom - (Number.parseFloat(style.paddingBottom) || 0)
    const row = rows.find((item) => Math.abs(item.top - top) < 2)
    if (row) {
      row.left = Math.min(row.left, rect.left)
      row.right = Math.max(row.right, rect.right)
      row.bottom = Math.max(row.bottom, bottom)
    } else {
      rows.push({ left: rect.left, right: rect.right, top, bottom })
    }
  }
  for (const row of rows) {
    const band = document.createElement('span')
    band.className = 'dm-key-band'
    band.setAttribute('data-dm-key-band', '')
    // 行の右の端まで語があるときも、帯は文の箱から出さない。
    const left = row.left - origin.left - 3
    band.style.left = `${left}px`
    band.style.width = `${Math.max(0, Math.min(row.right - row.left + 6, origin.width - left))}px`
    band.style.top = `${row.top - origin.top - 1}px`
    band.style.height = `${Math.max(0, row.bottom - row.top + 2)}px`
    overlay.append(band)
  }
}

// 図形を、まとまりの語（data-dm-group）の場所に重ねて描く。行をまたぐまとまりは行ごとに描く。
function drawDiscourseMarks(box) {
  const overlay = box.querySelector(':scope > [data-dm-overlay]')
  if (!overlay) return
  overlay.replaceChildren()
  const origin = box.getBoundingClientRect()
  const groups = new Map()
  for (const node of box.querySelectorAll('[data-dm-group]')) {
    const key = node.getAttribute('data-dm-group')
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(node)
  }
  for (const nodes of groups.values()) {
    const kind = nodes[0].getAttribute('data-dm-kind')
    const rows = []
    for (const node of nodes) {
      const rect = node.getBoundingClientRect()
      const middle = rect.top + rect.height / 2
      const row = rows.find((item) => Math.abs(item.middle - middle) < rect.height / 2)
      if (row) {
        row.left = Math.min(row.left, rect.left)
        row.right = Math.max(row.right, rect.right)
      } else {
        rows.push({ left: rect.left, right: rect.right, middle, size: parseFloat(getComputedStyle(node).fontSize) || 15 })
      }
    }
    for (const row of rows) {
      const svg = document.createElementNS(SVG_NS, 'svg')
      svg.setAttribute('viewBox', '0 0 100 100')
      svg.setAttribute('preserveAspectRatio', 'none')
      svg.setAttribute('class', 'dm-shape')
      svg.setAttribute('data-dm-shape', kind)
      Object.assign(svg.style, {
        left: `${row.left - origin.left}px`,
        top: `${row.middle - origin.top - row.size * 0.75}px`,
        width: `${row.right - row.left}px`,
        height: `${row.size * 1.5}px`,
      })
      for (const [tag, attributes] of MARK_SHAPES[kind] ?? []) {
        const shape = document.createElementNS(SVG_NS, tag)
        for (const [name, value] of Object.entries(attributes)) shape.setAttribute(name, `${value}`)
        shape.setAttribute('vector-effect', 'non-scaling-stroke')
        svg.append(shape)
      }
      overlay.append(svg)
    }
  }
}

// such as の （ ） は、句・節の括弧の外に置く（2026-12-11「such asは例示で（）で括りなさい」）：（ は語の前の < などより前、
// ） は閉じる句・節の括弧（> ) ]）のあと、文末の , . の前。語の後ろの記号のうち、閉じる句・節の括弧だけを返す。
const closingBrackets = (post = '') => post.match(/^[>)\]]*/)[0]

// 語の後ろの記号。問題提起の文の「?」だけを、語とは別の1つの図形のまとまり（◇）として包む。
function PostText({ text, question, word }) {
  const at = question ? text.indexOf('?') : -1
  if (at < 0) return text || null
  return (
    <>
      {text.slice(0, at)}
      <span className="dm-word dm-first dm-last" data-dm-group={`q${word}`} data-dm-kind="question">{'?'}</span>
      {text.slice(at + 1)}
    </>
  )
}

// for example などの文を囲む大きい括弧（（ ）より高く、文頭と文末に描く）。
function BigParen({ side }) {
  return (
    <span className="dm-paren dm-big" aria-hidden="true" data-dm-big={side}>
      <svg viewBox="0 0 10 100" preserveAspectRatio="none">
        <path d={side === 'open' ? 'M9,1 C1,25 1,75 9,99' : 'M1,1 C9,25 9,75 1,99'} vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  )
}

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
  // 飛び飛びの V の組（段の id は nestedWordLevels が毎回同じ順で振る）。
  const verbLinks = splitVerbLinks(nestedWordLevels(structure))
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
      drawDiscourseMarks(box)
      drawVerbArcs(box, verbLinks)
      drawWavyLines(box)
      drawKeyBands(box)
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
  // つなぎの語の目印（語の番号ごと）。台帳と語がそろわない文（ない）は目印なし。
  const marks = discourseMarksForWords(structure.markup, wordPieces.map((piece) => piece.text)) ?? []
  // 評論文のキーセンテンスは、文の背景を薄い赤で塗る（requests/2026-12-13-key-sentence-red.json）。
  const keySentence = discourseMarks(structure.markup).key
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
    // この語で1語の要素になりうる段の名前（開く前・開いたあとの両方）。語の列の幅をいちばん広い名前に合わせて取っておく
    // （見えない・高さ0の写しを語の列に置く。どの段を見せても語の列の幅が変わらない）。
    const reserve = [...new Set(piece.levels.flatMap((level) => (
      level.words === 1 && startsAt(piece, level)
        ? expandable.has(level.id) ? [`${level.label} ▸`, level.code] : [level.label]
        : []
    )))]
    // 語・下線を押したとき：開ける要素なら開き、開いた要素の中ならいちばん内側の開いた要素を閉じる。どちらでもない語（主節の1語の要素など）は押せない。
    const innermost = opened.at(-1)
    const wordTap = canOpen
      ? { action: 'open', id: role.id, label: role.label }
      : innermost ? { action: 'close', id: innermost.id, label: innermost.label } : null
    const lineTap = role ? wordTap : null
    // つなぎの語の目印：図形のまとまりの語は data-dm-group で包み（図形は drawDiscourseMarks が重ねる）、指示語は二重下線。
    const mark = marks[piece.word] ?? null
    const markWord = (element) => {
      // 二重下線は文字の装飾ではなく、語のすぐ下に引く線（下の役割の線・札に重ねない。2026-12-11「二重下線が文型表示と被る」）。
      const underlined = mark?.ref
        ? <span className="dm-ref" data-dm-ref="">{element}<span className="dm-ref-line" aria-hidden="true" /></span>
        : element
      if (!mark?.kind) return underlined
      return (
        <span
          className={cx('dm-word', mark.groupFirst && 'dm-first', mark.groupLast && 'dm-last')}
          data-dm-group={mark.group}
          data-dm-kind={mark.kind}
        >
          {underlined}
        </span>
      )
    }
    return (
      <span
        key={piece.word}
        className={cx('inline-flex flex-col', tint, tint && !inOpenNext && 'rounded-r', tint && openedHere.length && 'rounded-l')}
        data-nested-word={piece.word}
        data-nested-max={piece.levels.length - 1}
      >
        {hasHeader && (
          <span className="relative block h-[10px]" data-nested-header="">
            {openedHere.length > 0 && (
              // 開いている要素の札。押すと閉じて、外側の文型に戻る。
              <span className="absolute left-0 top-0 z-[1] flex gap-0.5 whitespace-nowrap">
                {openedHere.map((level) => (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => toggle(level.id)}
                    className={cx('rounded px-0.5 text-[9px] font-black leading-[10px] active:bg-white', roleStyle(level.role)[1])}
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
        <span
          lang="en"
          className={cx('dm-text whitespace-nowrap text-english leading-tight text-ink', gap && WORD_GAP)}
          data-dm-wavy={mark?.wavy ? (mark.wavyFirst ? 'first' : mark.wavyLast ? 'last' : '') : undefined}
        >
          {mark?.sentenceOpen && <BigParen side="open" />}
          {Array.from({ length: mark?.parenOpen ?? 0 }, (_, index) => <span key={`po${index}`} className="dm-paren" aria-hidden="true" data-dm-paren="open">（</span>)}
          {column.pre}
          {markWord(contraction || !token || !wordTap ? (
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
          ))}
          {mark?.parenClose ? closingBrackets(column.post) : <PostText text={column.post} question={mark?.questionEnd} word={piece.word} />}
          {Array.from({ length: mark?.parenClose ?? 0 }, (_, index) => <span key={`pc${index}`} className="dm-paren" aria-hidden="true" data-dm-paren="close">）</span>)}
          {mark?.parenClose ? <PostText text={column.post.slice(closingBrackets(column.post).length)} question={mark.questionEnd} word={piece.word} /> : null}
          {mark?.sentenceClose && <BigParen side="close" />}
          {/* 語の間は余白で空けるので、読み上げ・文字のコピー用の空白は見えないように置く。 */}
          {gap && <span className="sr-only"> </span>}
        </span>
        {reserve.length > 0 && (
          <span className="invisible grid h-0 overflow-hidden" aria-hidden="true" data-nested-reserve="">
            {reserve.map((name) => (
              <span key={name} className="col-start-1 row-start-1 whitespace-nowrap pl-px pr-2 text-[9px] font-black leading-none">{name}</span>
            ))}
          </span>
        )}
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
            data-nested-shown-id={role.role === 'V' ? role.id : undefined}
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
    // 札の段は、開ける要素のある文では開いていなくてもすべての語句の上に取る（開け閉めで英文が上下に動かないように。2026-12-11）。
    // 開ける要素のない文は札が出ないので取らない。文の高さを抑えるため、段は札の字の高さ（10px）だけにする。
    const hasHeader = expandable.size > 0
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
      className={cx('relative flex flex-wrap items-start gap-x-2 gap-y-1.5', marks.some((mark) => mark.wavy) && 'dm-has-wavy', keySentence && 'dm-key isolate')}
      data-nested-role-sentence
      data-dm-key={keySentence ? '' : undefined}
      data-nested-depth={layout.depth}
      data-nested-open={open.size}
      aria-label="文の構造のS・V・O・C・Mと直訳。下線を押すと節・句の中の文型"
    >
      <span className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true" data-dm-key-overlay="" />
      <span className="pointer-events-none absolute inset-0" aria-hidden="true" data-dm-overlay="" />
      <span className="pointer-events-none absolute inset-0" aria-hidden="true" data-dm-wavy-overlay="" />
      <span className="pointer-events-none absolute inset-0" aria-hidden="true" data-nested-verb-arc-overlay="" />
      {renderRow(row, 'n')}
    </div>
  )
}
