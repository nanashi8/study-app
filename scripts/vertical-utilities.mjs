// 縦書きの中（.vt-text）で、上下左右を決め打ちしたクラス（mt-3・pl-2・w-full など）を90度回す vite の部品。
// src/vertical.css に Tailwind が出したクラスのうち、向きのあるものだけを「.vt-text .mt-3 { margin-right: … }」の形にし、
// 残りは捨てる（もとのクラスは src/index.css が出している）。画面や部品にクラスを足しても、書き足すものはない。
import postcss from 'postcss'

const TURN = { top: 'right', right: 'bottom', bottom: 'left', left: 'top' }
const UTILITY = /^-?(?:[mp][trbl]|w|h|min-w|min-h|max-w|max-h|border-[trbl]|top|right|bottom|left)(?:-|$)/
// 半透明の字の色（text-ink/55 など）。iPhone と同じ系統のブラウザは、縦書きの半透明の字を透けない色で塗り、横に並べた数字だけが
// 薄く残る。白い紙に重ねたときと同じ、透けない色に直す（白い字は、下の色が決まらないので直さない）。
const FADED = /^(?:disabled:)?text-(?!white\/).+\/\d+$/
// 絵・打つ欄・位置を測って置く札は回さない。
const KEEP = 'svg,input,.gd-logic-badges,[data-sentence-number],[data-dm-overlay]'

export const turnProp = (prop) => {
  if (/^(?:min-|max-)?width$/.test(prop)) return prop.replace('width', 'height')
  if (/^(?:min-|max-)?height$/.test(prop)) return prop.replace('height', 'width')
  return prop.replace(/(^|-)(top|right|bottom|left)(?=-|$)/, (_, dash, side) => dash + TURN[side])
}

const resetValue = (prop) => {
  if (/^(?:min-|max-)/.test(prop)) return prop.startsWith('min-') ? '0' : 'none'
  if (/^(?:margin|padding)/.test(prop) || /^border-.*-width$/.test(prop)) return '0'
  if (/^border-/.test(prop)) return null
  return 'auto'
}

const ownRule = (selector) => /\.vt-|\.study-app-|\[data-vertical/.test(selector)
const singleClass = (selector) => (/^\.(?:\\.|[\w-])+$/.test(selector) ? selector.slice(1).replace(/\\(.)/g, '$1') : null)

export function turnUtilities(css) {
  const root = postcss.parse(css)
  const turned = []
  root.walkRules((rule) => {
    if (rule.parent.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return
    const own = rule.selectors.filter(ownRule)
    if (rule.parent.type === 'root' || rule.parent.name === 'layer') {
      for (const selector of rule.selectors) {
        const name = singleClass(selector)
        const holder = name?.startsWith('disabled:') ? rule.nodes.find((node) => node.type === 'rule' && node.selector === '&:disabled') : rule
        const faded = name && FADED.test(name) && holder?.nodes.find((node) => node.type === 'decl' && node.prop === 'color' && node.value.endsWith('transparent)'))
        if (faded) turned.push(`:where(.vt-text, .study-app-rail-slot > header) ${selector}${holder === rule ? '' : ':disabled'}{color:${faded.value.replace(/transparent\)$/, '#fff)')}}`)
        if (!name || ownRule(selector) || !UTILITY.test(name)) continue
        const turns = rule.nodes.filter((node) => node.type === 'decl' && turnProp(node.prop) !== node.prop)
        if (!turns.length) continue
        const important = (node) => (node.important ? '!important' : '')
        const after = new Set(turns.map((node) => turnProp(node.prop)))
        const resets = turns.filter((node) => !after.has(node.prop) && resetValue(node.prop) != null)
        // もとの向きの値を消す規則は弱くし、h-5 w-5 のように組で使っても、回した値を消さないようにする。
        if (resets.length) turned.push(`:where(.vt-text) ${selector}:where(:not(${KEEP})){${resets.map((node) => `${node.prop}:${resetValue(node.prop)}${important(node)}`).join(';')}}`)
        turned.push(`.vt-text ${selector}:where(:not(${KEEP})){${turns.map((node) => `${turnProp(node.prop)}:${node.value}${important(node)}`).join(';')}}`)
      }
    }
    if (own.length) rule.selectors = own
    else rule.remove()
  })
  root.walkAtRules((rule) => {
    if (rule.name === 'property' || (rule.nodes && !rule.nodes.length) || (rule.name === 'layer' && !rule.nodes)) rule.remove()
  })
  root.walkComments((comment) => comment.remove())
  return `${turned.join('\n')}\n${root.toString()}`
}

export function verticalUtilities() {
  return {
    name: 'vertical-utilities',
    // Tailwind の部品（同じく pre）のすぐ後ろで受け取る。
    enforce: 'pre',
    transform(code, id) {
      if (!/\/src\/vertical\.css(?:\?|$)/.test(id)) return null
      return { code: turnUtilities(code), map: null }
    },
  }
}
