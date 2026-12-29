// 現代文の本文の傍線部の下線が、切れず・ずれずに1本の線で引かれること（依頼台帳 requests/2026-12-11-gendai-underline-broken.json）。
// 前は text-decoration の下線で、つなぎの語の記号の語（1字ずつの部品・左右の余白）や波線の部品のところで線が切れ、高さもずれた。
// いまは傍線部の箱（.gd-sideline）の背景に1本の線を引く。全28本の全傍線部（36か所）を 375px と 448px で開き、次を確かめる。
//   線の作り … 傍線部とその中の部品に text-decoration の下線がなく、傍線部の箱に背景の線があり、行ごとに切った箱（clone）で引く。
//   切れない … 行ごとの傍線部の箱が、その行の傍線部の字（記号の語の字・波線の部品の字を含む）を左右とも覆う。1行の箱は1つ。
//   高さ    … 同じ傍線部の行ごとの線は、字の箱の下から同じ距離。中の波線は線より下に引き、線と重ならない。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { GENDAI_PASSAGES, gendaiSentenceParts } from '../src/data/gendai/index.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const WIDTHS = [375, 448]
const SIDELINE_COUNT = 36

let vite
let browser
let base

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-gendai-underline-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

async function newPage(width) {
  const context = await browser.newContext({ viewport: { width, height: 740 }, deviceScaleFactor: 1 })
  // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  const page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === '/src/store/useStore.js')
    const { useStore } = await import(moduleUrl)
    window.__ulTest = useStore
    // 現代文は左へ続く縦書き（requests/2026-12-28-kokugo-vertical-app.json）。測った箱を「行の向き＝左右、傍線を引く字の右＝下」に
    // 置きかえて、横書きと同じ基準で確かめる。
    window.__turn = (r) => ({ left: r.top, right: r.bottom, top: r.left, bottom: r.right, width: r.height, height: r.width })
  })
  return page
}

// 傍線部ごとに、線の作り・行ごとの箱・中の字と波線の位置を測る。
const measure = () => [...document.querySelectorAll('[data-gendai-mark]')].map((mark) => {
  // 線は字の部品（.gd-sideline）に引く。終わりの記号（A など）には引かない。
  const line = mark.querySelector('.gd-sideline') ?? mark
  const style = getComputedStyle(line)
  const underlined = [mark, ...mark.querySelectorAll('*')]
    .filter((element) => getComputedStyle(element).textDecorationLine.includes('underline')).length
  const fragments = [...line.getClientRects()].map(__turn).map((r) => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom }))
  // 傍線部の字（上付きの記号の文字を除く）を1字ずつ測る。
  const chars = []
  const walker = document.createTreeWalker(mark, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement.closest('sup')) continue
    // 論理の印の札（語句の上に浮かせた絵。requests/2026-12-18-gendai-reading-structure.json）は傍線を引く字ではない。
    if (node.parentElement.closest('[data-gendai-logic-badge]')) continue
    for (let i = 0; i < node.length; i += 1) {
      const range = document.createRange()
      range.setStart(node, i)
      range.setEnd(node, i + 1)
      const r = __turn(range.getBoundingClientRect())
      // 字の箱には行の余白が入る。字の形の大きさ（字の大きさの正方形）で見る。
      const middle = (r.top + r.bottom) / 2
      const half = Math.min(r.height, parseFloat(getComputedStyle(node.parentElement).fontSize)) / 2
      if (r.width > 0) chars.push({ char: node.data[i], left: r.left, right: r.right, top: middle - half, bottom: middle + half })
    }
  }
  // 線は箱の中心から測った場所（calc(50% + Npx)）に引く。箱の右のふちからの距離に直す。
  const fromEdge = (element) => {
    const css = getComputedStyle(element)
    const width = parseFloat(css.backgroundSize)
    const at = Number(css.backgroundPositionX.match(/50%\s*\+\s*([\d.]+)px/u)?.[1])
    return { offset: element.getClientRects()[0].width / 2 - at - width / 2, width }
  }
  // 波線は、絵そのものの場所。
  const wavy = [...mark.querySelectorAll('.gd-wavy')].flatMap((element) => {
    const { offset, width } = fromEdge(element)
    return [...element.getClientRects()].map(__turn).map((r) => ({ top: r.bottom - offset - width, bottom: r.bottom - offset }))
  })
  const lineOffset = fromEdge(line).offset
  return {
    mark: mark.dataset.gendaiMark,
    text: mark.textContent,
    className: line.className,
    underlined,
    backgroundImage: style.backgroundImage,
    backgroundSize: style.backgroundSize,
    boxDecorationBreak: style.boxDecorationBreak || style.webkitBoxDecorationBreak,
    lineOffset,
    fragments,
    chars,
    wavy,
  }
})

// ②本文（何も書きこんでいない問題文）と③構造（マークを書きこんだ本文）の両方を測る（requests/2026-12-26-gendai-plain-text-structure.json）。
const VIEWS = [['words', '[data-gendai-plain-text]'], ['svoc', '[data-gendai-passage-text]']]

for (const width of WIDTHS) {
  test(`現代文の全傍線部の下線が切れず同じ高さで引かれる（${width}px）`, { timeout: 600_000 }, async () => {
    const page = await newPage(width)
    const problems = []
    let seen = 0
    for (const [passage, view, selector] of GENDAI_PASSAGES.flatMap((item) => VIEWS.map((entry) => [item, ...entry]))) {
      const expected = passage.sentences.reduce((sum, _sentence, index) => sum + gendaiSentenceParts(passage, index).filter((part) => part.mark).length, 0)
      await page.evaluate(([id, readingView]) => window.__ulTest.getState().navigate('gendaiLesson', { passageId: id, readingView }), [passage.id, view])
      await page.waitForSelector(`[data-gendai-lesson="${passage.id}"] ${selector}`, { timeout: 30_000 })
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      const marks = await page.evaluate(measure)
      if (marks.length !== expected) problems.push(`${passage.id}: 傍線部が ${marks.length} か所（データは ${expected}）`)
      seen += marks.length
      for (const mark of marks) {
        const where = `${passage.id} ${view} ${mark.mark}「${mark.text}」`
        if (mark.underlined) problems.push(`${where}: text-decoration の下線が ${mark.underlined} か所に残る`)
        if (!mark.className.split(' ').includes('gd-sideline') || !mark.backgroundImage.includes('linear-gradient')) problems.push(`${where}: 背景の線がない（${mark.backgroundImage}）`)
        if (mark.boxDecorationBreak !== 'clone') problems.push(`${where}: 行ごとに切った箱で線を引いていない（${mark.boxDecorationBreak}）`)
        if (!mark.chars.length) problems.push(`${where}: 字がない`)
        for (const char of mark.chars) {
          const center = (char.top + char.bottom) / 2
          const holders = mark.fragments.filter((fragment) => center >= fragment.top && center <= fragment.bottom)
          if (holders.length !== 1) {
            problems.push(`${where}: 「${char.char}」の行の傍線部の箱が ${holders.length} 個（線が切れる）`)
            continue
          }
          const [fragment] = holders
          if (char.left < fragment.left - 0.5 || char.right > fragment.right + 0.5) {
            problems.push(`${where}: 「${char.char}」が傍線の外（字 ${char.left.toFixed(1)}〜${char.right.toFixed(1)}・線 ${fragment.left.toFixed(1)}〜${fragment.right.toFixed(1)}）`)
          }
          // 線の位置（箱の下から lineOffset）が、字の箱の下より上に来ない（字に重ならない）。
          const lineTop = fragment.bottom - mark.lineOffset - parseFloat(mark.backgroundSize.split(' ')[0])
          if (!(lineTop >= char.bottom)) problems.push(`${where}: 「${char.char}」に線が重なる`)
        }
        // 同じ傍線部の行ごとの箱は同じ高さ（線は字の箱の下から同じ距離に引かれる）。
        const heights = new Set(mark.fragments.map((fragment) => Math.round(fragment.bottom - fragment.top)))
        if (heights.size > 1) problems.push(`${where}: 行ごとの箱の高さがそろわない（${[...heights].join('・')}）`)
        // 中の波線は、傍線の線より下に引く。
        for (const wave of mark.wavy) {
          const holder = mark.fragments.find((fragment) => wave.top >= fragment.top - 1 && wave.top <= fragment.bottom)
          if (!holder) continue
          const lineBottom = holder.bottom - mark.lineOffset
          if (!(wave.top >= lineBottom - 0.01)) problems.push(`${where}: 波線が傍線に重なる（波線の上 ${wave.top.toFixed(1)}・線の下 ${lineBottom.toFixed(1)}）`)
        }
      }
    }
    await page.context().close()
    assert.deepEqual(problems, [])
    assert.equal(seen, SIDELINE_COUNT * VIEWS.length, `全28本の傍線部は ②本文と③構造に ${SIDELINE_COUNT} か所ずつ`)
  })
}
