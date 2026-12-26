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

// 図形を、まとまりの語（data-dm-group）の場所に重ねて描く。行をまたぐまとまりは行ごとに描く。
export function drawDiscourseMarks(box) {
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
