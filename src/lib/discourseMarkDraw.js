// 現代文の本文のつなぎの語の図形を描く（src/screens/GendaiLesson.jsx。requests/2026-12-11-gendai-discourse-marks.json）。
// 形・大きさ・描き方は英語の長文の④文型（src/components/NestedRoleSentence.jsx の drawDiscourseMarks）と同じにする
// （tests/gendai-discourse-marks.test.mjs が形をくらべる）。英語の部品は別のセッションが直している最中だったので、ここに分けて置いた。
// 箱（position: relative）の中の [data-dm-group] の語の場所に、箱の直下の [data-dm-overlay] へ svg を重ねる。
const SVG_NS = 'http://www.w3.org/2000/svg'
export const MARK_SHAPES = Object.freeze({
  forward: [['polygon', { points: '0,0 100,50 0,100' }]],
  contrast: [['polygon', { points: '0,0 50,50 0,100' }], ['polygon', { points: '100,0 50,50 100,100' }]],
  reason: [['polygon', { points: '100,0 0,50 100,100' }]],
  summary: [['rect', { x: 0, y: 0, width: 100, height: 100 }]],
  add: [['ellipse', { cx: 50, cy: 50, rx: 50, ry: 50 }]],
  question: [['polygon', { points: '50,0 100,50 50,100 0,50' }]],
})

// 横書きの図形（右へ読む）を、縦書き（下へ読む）の向きに変える：横と縦を入れかえる。
export const TURN_SHAPE = 'matrix(0 1 1 0 0 0)'

// 図形を、まとまりの語（data-dm-group）の場所に重ねて描く。行をまたぐまとまりは行ごとに描く。
export function drawDiscourseMarks(box) {
  const overlay = box.querySelector(':scope > [data-dm-overlay]')
  if (!overlay) return
  overlay.replaceChildren()
  // 縦書き（現代文）では列ごとにまとめ、図形を読む向き（下）へ90度回す。
  const vertical = getComputedStyle(box).writingMode.startsWith('vertical')
  const origin = box.getBoundingClientRect()
  const start = vertical ? origin.top : origin.left
  const side = vertical ? origin.left : origin.top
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
      const [left, right, middle, thick] = vertical
        ? [rect.top, rect.bottom, rect.left + rect.width / 2, rect.width]
        : [rect.left, rect.right, rect.top + rect.height / 2, rect.height]
      const row = rows.find((item) => Math.abs(item.middle - middle) < thick / 2)
      if (row) {
        row.left = Math.min(row.left, left)
        row.right = Math.max(row.right, right)
      } else {
        rows.push({ left, right, middle, size: parseFloat(getComputedStyle(node).fontSize) || 15 })
      }
    }
    for (const row of rows) {
      const svg = document.createElementNS(SVG_NS, 'svg')
      svg.setAttribute('viewBox', '0 0 100 100')
      svg.setAttribute('preserveAspectRatio', 'none')
      svg.setAttribute('class', 'dm-shape')
      svg.setAttribute('data-dm-shape', kind)
      const along = [`${row.left - start}px`, `${row.right - row.left}px`]
      const across = [`${row.middle - side - row.size * 0.75}px`, `${row.size * 1.5}px`]
      const [[left, width], [top, height]] = vertical ? [across, along] : [along, across]
      Object.assign(svg.style, { left, top, width, height })
      const shapes = vertical ? svg.appendChild(document.createElementNS(SVG_NS, 'g')) : svg
      if (vertical) shapes.setAttribute('transform', TURN_SHAPE)
      for (const [tag, attributes] of MARK_SHAPES[kind] ?? []) {
        const shape = document.createElementNS(SVG_NS, tag)
        for (const [name, value] of Object.entries(attributes)) shape.setAttribute(name, `${value}`)
        shape.setAttribute('vector-effect', 'non-scaling-stroke')
        shapes.append(shape)
      }
      overlay.append(svg)
    }
  }
}

// 縦書きの本文の札の場所。論理のマークの札は語句の頭の字の右（線の外）、文の番号は書き出しの字の左上に置く。
// 幅のない目印を基準にした CSS の位置は、縦書きではブラウザごとにずれるので、頭の字の場所を測って動かす。
const NOT_TEXT = '[data-gendai-logic-badge],[data-sentence-number],.gd-big'
function firstCharacter(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, (node) => (
    node.parentElement.closest(NOT_TEXT) || !node.data.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  ))
  const node = walker.nextNode()
  if (!node) return null
  // 縦中横（20 など）は、1字ずつではなく升の全体で見る（ブラウザが返す1字の場所は、升の左半分になる）。
  const pair = node.parentElement.closest('.vt-tcy')
  if (pair) return { rect: pair.getBoundingClientRect(), node: pair }
  const range = document.createRange()
  range.setStart(node, 0)
  range.setEnd(node, 1)
  // 列の頭の字は、前の列の終わりの空の箱も返ることがある（WebKit）。字のある最後の箱を使う。
  const rect = [...range.getClientRects()].filter((item) => item.width && item.height).at(-1)
  return rect ? { rect, node: node.parentElement } : null
}

export function placeVerticalLabels(box) {
  if (!getComputedStyle(box).writingMode.startsWith('vertical')) return
  const bottom = box.getBoundingClientRect().bottom
  const move = (node, root, target) => {
    node.style.transform = ''
    const head = firstCharacter(root)
    if (!head) return
    const now = node.getBoundingClientRect()
    const [x, y] = target((head.rect.left + head.rect.right) / 2, parseFloat(getComputedStyle(root).fontSize), head.rect, now, head.node)
    node.style.transform = `translate(${x - now.left}px, ${y - now.top}px)`
  }
  for (const node of box.querySelectorAll('.gd-logic-badges')) {
    const phrase = node.closest('.gd-logic')
    // 札は、語句の線（字のふちから --gd-at の場所の2pxの線）のすぐ外。
    const line = (parseFloat(getComputedStyle(phrase).getPropertyValue('--gd-at')) || 1) + 2
    move(node, phrase, (middle, size, head, now) => [middle + size / 2 + line + 2, Math.min(head.top, bottom - now.height - 2)])
  }
  const badges = [...box.querySelectorAll('.gd-logic-badges')].map((node) => node.getBoundingClientRect())
  for (const node of box.querySelectorAll('[data-sentence-number]')) {
    move(node, node.parentElement, (middle, size, head, now, first) => {
      // 線と札は字の右に並ぶので、番号は左に置く。図形のふちがあるときは、その外。
      const x = middle - size / 2 - now.width - (first.closest('[data-dm-group]') ? size * 0.25 + 3 : 3)
      const hits = (y) => badges.find((badge) => badge.left < x + now.width && x < badge.right && badge.top < y + now.height + 2 && y < badge.bottom + 2)
      // 左どなりの列の札と同じ高さになる番号は、札のすぐ下へ逃がす。
      let y = head.top - 5
      for (let badge = hits(y); badge; badge = hits(y)) y = badge.bottom + 3
      return [x, y]
    })
  }
}
