// 国語の縦書きの画面（国語アプリの全画面）を開いて測る道具（tests/kokugo-vertical-app.test.mjs が使う）。
// 開発サーバーを空いた口で立て、外への通信（本番の Firebase・フォント）は止める。
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { AXIS_CHARACTERS } from './kokugo-vertical-axis-characters.mjs'

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

export async function startVerticalServer() {
  const port = await freePort()
  const vite = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-kokugo-vertical',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  return { base: `http://127.0.0.1:${port}/`, close: () => vite.close() }
}

// ページの中で使う道具（window.__vt）。
const pageTools = (store, axisCharacters) => {
  const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  const until = async (ready, what) => {
    const limit = performance.now() + 20_000
    while (!ready()) {
      if (performance.now() > limit) throw new Error(`待っても出ない：${what}`)
      await new Promise((done) => setTimeout(done, 8))
    }
  }
  // 窓が開いているときは、窓の中の欄を見る。
  const inFront = (selector) => document.querySelector(`[data-sheet-layer] ${selector}`) ?? document.querySelector(selector)
  const area = () => inFront('[data-vertical-scroll]')
  const open = async (screen, params = {}) => {
    // 同じ画面へ続けて移ると前のカードが残るので、いちど別の画面へ移る。
    store.getState().navigate('portal')
    await until(() => !document.querySelector('[data-vertical-scroll]'), 'portal')
    store.getState().navigate(screen, params)
    await until(() => store.getState().screen === screen && document.querySelector('[data-vertical-scroll]') && !document.querySelector('[data-screen-loading], [data-record-list-loading]') && text().innerText.trim(), screen)
    await frame()
  }
  // 字の箱（1字ずつ）を集め、欄の上下に切れた字と、ほかの字に3px以上かかった字を数える。
  const inspect = () => {
    const box = text()
    const bounds = area().getBoundingClientRect()
    const outside = []
    const overlap = []
    const rects = []
    const range = document.createRange()
    const segmenter = new Intl.Segmenter('ja', { granularity: 'grapheme' })
    const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode
      const parent = node.parentElement
      if (!node.data.trim() || !parent.getClientRects().length || parent.closest('rp,.sr-only,[data-sentence-number],[data-learning-record-swipe-row] > [aria-hidden="true"]')) continue
      const size = parseFloat(getComputedStyle(parent).fontSize)
      const parts = parent.closest('.vt-tcy') ? [node.data] : [...segmenter.segment(node.data)].map((x) => x.segment)
      let at = 0
      for (const part of parts) {
        range.setStart(node, at)
        at += part.length
        range.setEnd(node, at)
        if (!part.trim()) continue
        const r = range.getBoundingClientRect()
        if (!r.width || !r.height) continue
        // 行の高さではなく字の大きさの箱にする。
        const [cx, cy, w, h] = [(r.left + r.right) / 2, (r.top + r.bottom) / 2, Math.min(r.width, size), Math.min(r.height, size)]
        rects.push({ l: cx - w / 2, r: cx + w / 2, t: cy - h / 2, b: cy + h / 2, c: part, p: parent })
      }
    }
    const where = (r) => `${r.c}「${(r.p.closest('p,button,li,div') ?? r.p).textContent.slice(0, 24)}」`
    const grid = new Map()
    for (const r of rects) {
      if (r.t < bounds.top - 1 || r.b > bounds.bottom + 1) outside.push(where(r))
      const hit = new Set()
      for (let x = Math.floor(r.l / 24); x <= Math.floor(r.r / 24); x += 1) {
        for (let y = Math.floor(r.t / 24); y <= Math.floor(r.b / 24); y += 1) {
          const key = `${x},${y}`
          for (const o of grid.get(key) ?? []) if (Math.min(o.r, r.r) - Math.max(o.l, r.l) >= 3 && Math.min(o.b, r.b) - Math.max(o.t, r.t) >= 3) hit.add(o)
          if (!grid.has(key)) grid.set(key, [])
          grid.get(key).push(r)
        }
      }
      for (const o of hit) overlap.push(`${where(o)}×${where(r)}`)
    }
    return { chars: rects.length, outside, overlap }
  }
  // 右の列の項目が、中心・幅・間隔のそろった上下2組に並び、枠と地の色がないか。下の段が決めた高さに収まり、字が切れないか
  // （requests/2026-12-29-vertical-menu-layout.json）。
  const menuProblems = (rail, slot, dock, foot) => {
    const found = []
    const shown = (nodes) => [...nodes].filter((node) => node.getClientRects().length && !node.closest('[data-sound-panel]'))
    const top = shown(document.querySelectorAll('[data-global-menu-bar] button'))
    const low = shown(slot.querySelectorAll('nav button, header > button'))
    if (top.length !== 4) found.push(`右の列の上の組が${top.length}個`)
    for (const group of [top, low]) {
      const rects = group.map((node) => node.getBoundingClientRect()).sort((a, b) => a.top - b.top)
      const gaps = rects.slice(1).map((rect, index) => rect.top - rects[index].bottom)
      if (gaps.some((gap) => gap < 0 || Math.abs(gap - gaps[0]) > 0.5)) found.push(`右の列の間隔がそろわない（${gaps.map((gap) => gap.toFixed(1))}）`)
      for (const node of group) {
        const rect = node.getBoundingClientRect()
        const style = getComputedStyle(node)
        const name = node.getAttribute('aria-label')
        if (Math.abs((rect.left + rect.right) / 2 - (rail.left + 1 + rail.right) / 2) > 0.6 || Math.abs(rect.width - 52) > 0.5) found.push(`右の列の中心・幅がそろわない：${name}`)
        if (style.backgroundColor !== 'rgba(0, 0, 0, 0)' || style.boxShadow !== 'none' || style.borderTopWidth !== '0px') found.push(`右の列の項目に枠・地の色がある：${name}`)
        if (node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1) found.push(`右の列の項目の字がはみ出す：${name}`)
      }
      if (group === low && rects.length && Math.abs(rail.bottom - rects.at(-1).bottom) > 8) found.push('右の列の下の組が下に寄っていない')
    }
    // 一覧の枠は2段（数と内訳・記録としぼり込み）。
    if (dock && dock.height > (document.querySelector('[data-catalog-dock]') ? 100 : 50)) found.push(`下部メニューが高い（${dock.height}px）`)
    // 下の枠と、その上に開く欄の操作は、ほかのものに隠れず押せる。一覧の数と内訳は、となりの案内に重ならない。
    const front = document.querySelector('[data-sheet-layer]') ? '[data-sheet-footer]' : '[data-study-dock]'
    for (const node of shown(document.querySelectorAll(`${front} :is(button, input):not(:disabled)`))) {
      const rect = node.getBoundingClientRect()
      const [x, y] = [(rect.left + rect.right) / 2, (rect.top + rect.bottom) / 2]
      let clip = node.parentElement
      while (clip && !['auto', 'scroll'].includes(getComputedStyle(clip).overflowX)) clip = clip.parentElement
      const edge = (clip ?? document.documentElement).getBoundingClientRect()
      if (node.closest('.invisible, [inert]') || x < edge.left || x > edge.right || y < edge.top || y > edge.bottom) continue
      const hit = document.elementFromPoint(x, y)
      if (hit && !node.contains(hit) && !hit.contains(node)) found.push(`隠れて押せない：${node.getAttribute('aria-label') ?? node.textContent}`)
    }
    const counts = document.querySelector('[data-catalog-dock] [data-catalog-record-counts]')
    if (counts && counts.scrollWidth > counts.clientWidth + 1) found.push(`一覧の数と内訳が案内に重なる（${counts.scrollWidth - counts.clientWidth}px）`)
    if (foot && foot.height > 58) found.push(`ボタンの段が高い（${foot.height}px）`)
    for (const node of shown(document.querySelectorAll('.study-app-foot-slot button, [data-study-dock] button'))) {
      if (node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1) found.push(`下の段の字がはみ出す：${node.textContent}`)
    }
    return found
  }
  // 下部メニュー（前に出ていない欄も）・ボタンの段・右の列の文が、「…」や欄の端で切れていないか。横に送れる欄の中は、送れば出るので数えない
  // （requests/2026-12-29-vertical-dock-text-full.json）。
  const cutText = () => {
    const cut = new Set()
    const range = document.createRange()
    for (const root of document.querySelectorAll('[data-study-dock], .study-app-foot-slot, .study-app-rail')) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) {
        const node = walker.currentNode
        if (!node.data.trim() || !node.parentElement.getClientRects().length || node.parentElement.closest('.sr-only, [data-sound-panel]')) continue
        range.selectNodeContents(node)
        const text = range.getBoundingClientRect()
        let [x, y] = [true, true]
        for (let box = node.parentElement; box && root.contains(box); box = box.parentElement) {
          const style = getComputedStyle(box)
          if (['auto', 'scroll'].includes(style.overflowX)) x = false
          if (['auto', 'scroll'].includes(style.overflowY)) y = false
          if (style.overflowX === 'visible' && style.overflowY === 'visible') continue
          const edge = box.getBoundingClientRect()
          const ellipsis = style.textOverflow === 'ellipsis' && box.scrollWidth > box.clientWidth
          if (ellipsis || (x && (text.left < edge.left - 1 || text.right > edge.right + 1)) || (y && (text.top < edge.top - 2 || text.bottom > edge.bottom + 2))) cut.add(box.textContent)
        }
        // ボタンの段の入れ物は箱を持たないので、中の段で見る。
        const edge = (root.matches('.study-app-foot-slot') ? root.firstElementChild : root).getBoundingClientRect()
        if ((x && (text.left < edge.left - 1 || text.right > edge.right + 1)) || (y && (text.top < edge.top - 2 || text.bottom > edge.bottom + 2))) cut.add(node.data)
      }
      // 説明と操作が重ならないか。
      for (const line of root.querySelectorAll('[data-vocab-mix-summary], [data-word-book-slot-status], [data-gendai-marks-hint]')) {
        const box = line.getBoundingClientRect()
        for (const control of line.closest('section').querySelectorAll('button, input')) {
          const other = control.getBoundingClientRect()
          if (box.width && other.top < box.bottom - 0.5) cut.add(`${line.textContent}（操作に重なる）`)
        }
      }
    }
    return [...cut].map((text) => `文が切れる：${text}`)
  }
  // 枠の並び：上部メニューが右の列か上か、下部メニューとボタンの段が幅いっぱいか、列の中の操作が切れていないか。
  const layout = () => {
    const rect = (selector) => document.querySelector(selector)?.getBoundingClientRect()
    const surface = rect('.study-app-surface')
    const bar = rect('[data-global-menu-bar]')
    const dock = rect('[data-study-dock]')
    const footNode = document.querySelector('.study-app-foot-slot')?.firstElementChild
    const foot = footNode?.getBoundingClientRect()
    const rail = document.querySelector('.study-app-rail')
    const slot = document.querySelector('.study-app-rail-slot')
    const problems = []
    const vertical = document.querySelector('.study-app-surface').hasAttribute('data-vertical')
    const right = bar.left > surface.right - 60 && bar.height > bar.width
    if (vertical !== right) problems.push('縦書きの印と上部メニューの場所が合わない')
    if (!right && (Math.abs(bar.width - surface.width) > 1 || Math.abs(bar.top - surface.top) > 1)) problems.push('上部メニューが上の幅いっぱいにない')
    if (right) {
      const r = rail.getBoundingClientRect()
      for (const [name, x] of [['下部メニュー', dock], ['ボタンの段', foot]]) if (x && Math.abs(x.width - surface.width) > 1) problems.push(`${name}が幅いっぱいでない`)
      const below = foot ?? dock
      if (below && r.bottom > below.top + 1) problems.push('右の列が下の段に重なる')
      if (dock && dock.bottom > surface.bottom + 1) problems.push('下部メニューが画面の外')
      if (slot.scrollHeight > slot.clientHeight + 1) problems.push(`右の列が切れる（${slot.scrollHeight - slot.clientHeight}px）`)
      if (slot.scrollWidth > slot.clientWidth + 1) problems.push('右の列が横にはみ出す')
      problems.push(...menuProblems(r, slot, dock, foot), ...cutText())
      const flipped = (svg) => new DOMMatrix(getComputedStyle(svg).transform).a === -1
      if (!flipped(document.querySelector('[data-global-back-button] svg'))) problems.push('戻るが〉でない')
      for (const path of document.querySelectorAll('.study-app-foot-slot path, .vt-text path, [data-question-next] path, [data-question-previous] path')) {
        if (!['m13 6 6 6-6 6', 'm9 5 7 7-7 7', 'm15 5-7 7 7 7'].includes(path.getAttribute('d')) || path.closest('.rotate-90')) continue
        if (!flipped(path.closest('svg'))) problems.push(`進む矢印の向き：${path.closest('button')?.textContent}`)
      }
    }
    return { vertical: right, problems }
  }
  const text = () => inFront('.vt-text')
  // 図形と字のそろい（requests/2026-12-29-kokugo-vertical-alignment.json）。数字・絵文字・記号の組み方、絵と字の列の中心、
  // 絵と字の重なり、読みと字の間、透ける字の色、進み具合の数の付き方を全部見る。
  const EMOJI = /(?:\p{Emoji_Presentation}(?!\uFE0E)|\p{Extended_Pictographic}\uFE0F)/u
  // 漢字・かな・句読点・訓点・ふりがなの外の字は、軸を画素で測ったもの（tests/kokugo-vertical-axis-characters.mjs）だけが出る。
  const measured = new Set(axisCharacters)
  const PLAIN = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー、。「」『』〈〉［］々〆\u3099-\u309c\u3190-\u319f\s0-9A-Za-z.,\u2160-\u217f]|\p{Emoji_Presentation}|\p{Emoji_Modifier}|[\u200d\ufe0e\ufe0f]/u
  const alignment = () => {
    const found = new Set()
    const note = (what, node) => found.add(`${what}「${(node.closest('p,button,li,h1,h2,h3,div') ?? node).textContent.slice(0, 24)}」`)
    const range = document.createRange()
    const SKIP = 'svg,rp,.sr-only,[data-sentence-number],[data-gendai-logic-badge],nav,.study-app-rail button,[data-gendai-material] table,[data-learning-record-swipe-row] > [aria-hidden="true"]'
    const fades = new Map()
    const styleOf = (node) => fades.get(node) ?? fades.set(node, getComputedStyle(node)).get(node)
    const glyph = (node, at, end) => {
      range.setStart(node, at)
      range.setEnd(node, end)
      const rect = [...range.getClientRects()].filter((item) => item.width && item.height).at(-1)
      if (!rect) return null
      const size = parseFloat(styleOf(node.parentElement).fontSize)
      const middle = (rect.left + rect.right) / 2
      return { l: middle - size / 2, r: middle + size / 2, t: rect.top, b: rect.bottom, middle }
    }
    for (const root of [text(), document.querySelector('.study-app-rail-slot > header')].filter(Boolean)) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) {
        const node = walker.currentNode
        const parent = node.parentElement
        if (!node.data.trim() || !parent.getClientRects().length || parent.closest(SKIP)) continue
        const style = styleOf(parent)
        if (!style.writingMode.startsWith('vertical')) continue
        if (!parent.closest('.vt-emoji')) for (const letter of node.data) if (!PLAIN.test(letter) && !measured.has(letter)) note(`軸を測っていない字「${letter}」`, parent)
        if (/[0-9]$/.test(node.previousSibling?.textContent ?? '') && /^\.(?![0-9])/.test(node.data) && !parent.closest('.vt-comma, .vt-number')) note('番号の点が数字の下に落ちる', parent)
        if (/^"?M PLUS/.test(style.fontFamily)) note('縦組みの寸法が合わない書体', parent)
        const boxed = parent.closest('.vt-tcy, .vt-up, .vt-sign')
        if (!boxed && (/[0-9]/.test(node.data) || EMOJI.test(node.data) || /^\s*[−↑↓]\s*$/.test(node.data))) note('数字・絵文字・印が1字分の升にない', parent)
        if (/[▷◁]/.test(node.data) && !parent.closest('.vt-side')) note('記号の向きが本文の図形とちがう', parent)
        if (/[\u2160-\u217f]/.test(node.data) && !parent.closest('.vt-roman')) note('ローマ数字が縦棒に見える書体', parent)
        // 英文の書体が先だと、列の中心が和文の字からずれる。
        if (!parent.closest('[lang="en"], .vt-emoji') && !/^"?(?:M PLUS|Hiragino|Yu Mincho)/.test(style.fontFamily)) note(`書体の先頭が和文でない ${style.fontFamily.slice(0, 20)}`, parent)
        const alpha = /(?:rgba\(.*,|\/)\s*([\d.]+)\s*\)$/.exec(style.color)
        if (alpha && Number(alpha[1]) < 1 && !/^(?:rgba\(255, 255, 255|oklab\((?:1|0\.9999\d*|100%) |color\(srgb 1 1 1)/.test(style.color)) note(`透ける字の色 ${style.color}`, parent)
        // 升に入れた数字・絵文字は、すぐ前後の字と同じ列の中心にある。
        if (boxed && boxed.classList.contains('vt-tcy')) {
          const box = boxed.getBoundingClientRect()
          const middle = (box.left + box.right) / 2
          for (const [side, near] of [['前', boxed.previousSibling], ['後', boxed.nextSibling]]) {
            if (near?.nodeType !== 3 || !near.data.trim()) continue
            const other = side === '前' ? glyph(near, near.length - 1, near.length) : glyph(near, 0, 1)
            if (!other || other.b < box.top - 30 || other.t > box.bottom + 30 || (side === '前' ? other.t > box.top : other.b < box.bottom)) continue
            if (Math.abs(other.middle - middle) > 1) note(`升の中心が${side}の字と${(other.middle - middle).toFixed(1)}pxずれる`, parent)
          }
        }
      }
    }
    // 絵（アイコン・進み具合の点）と、横に並ぶ字の列。
    for (const icon of text().querySelectorAll('svg, [data-status-distribution] i')) {
      const row = icon.parentElement
      const style = styleOf(row)
      const own = icon.getBoundingClientRect()
      if (!own.width || icon.closest('[data-gendai-diagram], [data-mark-figure], .gd-big, [data-dm-overlay], table') || icon.matches('.dm-shape')) continue
      if (!style.display.includes('flex') || !style.writingMode.startsWith('vertical') || !style.flexDirection.startsWith('row') || !['center', 'flex-start'].includes(style.alignItems)) continue
      const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT)
      const lines = []
      while (walker.nextNode()) {
        const node = walker.currentNode
        if (!node.data.trim() || node.parentElement.closest('rt, .sr-only')) continue
        const at = node.data.search(/\S/)
        const first = glyph(node, at, at + 1)
        if (!first) continue
        lines.push(first.middle)
        if (Math.min(own.right, first.r) - Math.max(own.left, first.l) > 1 && Math.min(own.bottom, first.b) - Math.max(own.top, first.t) > 1.5) note('絵が字に重なる', row)
      }
      // 上ぞろえの行（選択肢など）は、列が何本あっても1列目の字と比べる。
      if (lines.length && (style.alignItems === 'flex-start' || Math.max(...lines) - Math.min(...lines) < 2)) {
        const gap = (own.left + own.right) / 2 - lines[0]
        if (Math.abs(gap) > 1.2) note(`絵の中心が字の列と${gap.toFixed(1)}pxずれる`, row)
      }
    }
    for (const rt of text().querySelectorAll('ruby > rt')) {
      const base = rt.previousSibling?.nodeType === 3 && rt.previousSibling.data ? rt.previousSibling : null
      const read = rt.firstChild?.nodeType === 3 && rt.firstChild.data ? glyph(rt.firstChild, 0, 1) : null
      const under = base && read && glyph(base, 0, 1)
      if (under && Math.abs(under.t - read.t) < 40 && read.l < under.r - 1.5 && read.l > under.l) note(`読みが字に${(under.r - read.l).toFixed(1)}pxかかる`, rt)
    }
    for (const bar of text().querySelectorAll('[data-status-distribution]')) {
      const items = [...bar.querySelectorAll('i')].map((dot) => ({ dot: dot.getBoundingClientRect(), count: dot.parentElement.querySelector('b').getBoundingClientRect(), name: dot.nextElementSibling.getBoundingClientRect() }))
      for (const { count, name } of items) if (count.top - name.bottom > 8 || count.top < name.bottom - 1) note('進み具合の数が名前から離れている', bar)
      const segments = [...bar.querySelectorAll('[data-status-segment]')]
      const [first, last] = [getComputedStyle(segments[0]), getComputedStyle(segments.at(-1))]
      if (parseFloat(first.borderTopLeftRadius) < 4 || parseFloat(first.borderTopRightRadius) < 4 || parseFloat(first.borderBottomLeftRadius) || parseFloat(last.borderBottomLeftRadius) < 4 || parseFloat(last.borderTopLeftRadius)) note('進み具合の棒の端の丸めが縦向きでない', bar)
    }
    for (const under of text().querySelectorAll('[data-learning-record-swipe-row] > [aria-hidden="true"]')) if (getComputedStyle(under).opacity !== '0') note('払っていない行の下敷きが見える', under.parentElement)
    // 窓の題は、全部見えて、途中の字で切れない。
    for (const title of document.querySelectorAll('.vt-sheet-rail h3')) if (title.scrollWidth > title.clientWidth + 1 || title.scrollHeight > title.clientHeight + 1) note('窓の題が切れる', title)
    for (const word of text().querySelectorAll('[data-kokugo-target]')) if (parseFloat(getComputedStyle(word).borderLeftWidth) || !parseFloat(getComputedStyle(word).borderRightWidth)) note('書き取りの語の線が字の右にない', word)
    for (const mark of text().querySelectorAll('.gd-first')) if (!mark.closest('.gd-passage-lines') && parseFloat(getComputedStyle(mark).paddingTop)) note('図形のない語の前後が空く', mark)
    return [...found]
  }
  // 開いたあとの操作。どれも、画面の操作で答えが出た状態（中身がいちばん多い状態）にする。
  // 一覧の行は1コマに20行ずつ描き足す（useProgressiveCount）。描き終わり（10コマ変わらない）まで待つ。
  const settled = async () => {
    for (let [still, length] = [0, -1]; still < 10; await new Promise(requestAnimationFrame)) {
      const now = text().textContent.length
      still = now === length ? still + 1 : 0
      length = now
    }
    await frame()
  }
  const acts = {
    // 一覧の続きを最後まで出す。
    rows: async () => {
      for (let button = text().querySelector('[data-load-more]'); button; button = text().querySelector('[data-load-more]')) {
        const before = text().childElementCount && text().textContent.length
        button.click()
        await until(() => text().textContent.length !== before, '一覧の続き')
      }
      await settled()
    },
    // 開け閉めする欄を全部開く（1つずつしか開かない欄は、最後のものが開く）。
    expand: async () => {
      for (const button of text().querySelectorAll('button[aria-expanded="false"]')) {
        button.click()
        await frame()
      }
    },
    entry: async (id) => {
      await until(() => text().querySelector(`[data-kokugo-dictionary-entry="${id}"], [data-load-more]`), '見出し')
      while (!text().querySelector(`[data-kokugo-dictionary-entry="${id}"]`)) await acts.rows()
      text().querySelector(`[data-kokugo-dictionary-entry="${id}"]`).click()
      await until(() => document.querySelector('[data-vertical-sheet]'), '詳しい欄')
    },
    flip: async () => {
      const before = text().textContent.length
      text().querySelector('[data-card-swipe-track] .animate-pop-in').click()
      await until(() => text().textContent.length !== before, 'めくったカード')
    },
    answer: async () => {
      text().querySelector('button.border-2:not(:disabled)').click()
      await until(() => !text().querySelector('button.border-2:not(:disabled)'), '答え合わせ')
    },
    order: async () => {
      for (;;) {
        const next = text().querySelector('.grid button.border-2')
        if (!next) break
        const left = text().querySelectorAll('.grid button.border-2').length
        next.click()
        await until(() => text().querySelectorAll('.grid button.border-2').length !== left, '押した漢字')
      }
      document.querySelector('.study-app-foot-slot button').click()
      await until(() => text().textContent.includes('書き下し文'), '答え合わせ')
    },
    all: async () => {
      for (const box of text().querySelectorAll('fieldset')) {
        const pick = box.querySelector('[data-gendai-extract-open]') ? [...box.querySelectorAll('button')].at(-1) : box.querySelector('button.border-2')
        const before = box.textContent.length
        pick.click()
        await until(() => box.textContent.length !== before, '答え合わせ')
      }
    },
  }
  // 項目を順に開き、開いたとき（と答えたあと）の並び・切れ・重なりを集める。
  const sweep = async (items) => {
    const problems = []
    let states = 0
    let chars = 0
    const check = (label) => {
      const { outside, overlap, chars: count } = inspect()
      const { vertical, problems: wrong } = layout()
      states += 1
      chars += count
      const uneven = alignment()
      if (uneven.length) wrong.push(`ずれ ${uneven.length}：${uneven.slice(0, 4).join(' ／ ')}`)
      if (!vertical) wrong.push('縦書きでない')
      if (!count) wrong.push('字がない')
      if (outside.length) wrong.push(`切れ ${outside.length}：${outside.slice(0, 2).join(' ／ ')}`)
      if (overlap.length) wrong.push(`重なり ${overlap.length}：${overlap.slice(0, 2).join(' ／ ')}`)
      if (wrong.length) problems.push(`${label}：${wrong.join('、')}`)
    }
    for (const { label, screen, params, act, entry } of items) {
      try {
        await open(screen, params)
        check(label)
        if (act) {
          await acts[act](entry)
          await frame()
          check(`${label}（答えたあと）`)
        }
      } catch (error) {
        problems.push(`${label}：${error.message}`)
      }
    }
    return { problems, states, chars }
  }
  return { settled, store, frame, until, area, text, open, inspect, alignment, layout, cutText, acts, sweep }
}

export async function openVerticalPage(browser, base, { width = 375, height = 740, touch = false, scale = 1 } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, deviceScaleFactor: scale })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(String(error)))
  await page.goto(base, { timeout: 60_000 })
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  // めくる・出てくる動きの途中を測らない。
  await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important }' })
  await page.evaluate(async ({ tools, characters }) => {
    const url = performance.getEntriesByType('resource').map((entry) => entry.name).find((name) => new URL(name).pathname === '/src/store/useStore.js')
    const { useStore } = await import(url)
    // 正解で自動で次へ進むと答え合わせの中身を読めないので、確かめる間は止める。
    useStore.getState().setContentSetting(null, 'autoAdvanceCorrect', false)
    window.__vt = (0, eval)(`(${tools})`)(useStore, characters)
  }, { tools: pageTools.toString(), characters: [...new Set(AXIS_CHARACTERS.join(''))] })
  return { page, errors, close: () => context.close() }
}

/** 縦書きの画面が出す項目を開き（答えられるものは答えたあとも）、切れ・重なり・枠の並びの違いを集める。 */
export async function sweepVerticalItems(browserType, items, { pages = 3, chunk = 15, width, height } = {}) {
  const server = await startVerticalServer()
  let browser
  try {
    browser = await browserType.launch()
    const chunks = []
    for (let at = 0; at < items.length; at += chunk) chunks.push(items.slice(at, at + chunk).map(({ label, screen, params, act, entry }) => ({ label, screen, params, act, entry })))
    const result = { states: 0, chars: 0, problems: [] }
    const work = async () => {
      const { page, errors, close } = await openVerticalPage(browser, server.base, { width, height })
      for (let next = chunks.shift(); next; next = chunks.shift()) {
        const part = await page.evaluate((list) => window.__vt.sweep(list), next)
        result.states += part.states
        result.chars += part.chars
        result.problems.push(...part.problems)
      }
      result.problems.push(...errors)
      await close()
    }
    // 1枚目が開発サーバーの読み込みを済ませてから、残りのページを足す。
    await Promise.all(Array.from({ length: pages }, async (_, index) => {
      if (index) await new Promise((done) => setTimeout(done, 1500 * index))
      await work()
    }))
    return result
  } finally {
    await browser?.close()
    await server.close()
  }
}
