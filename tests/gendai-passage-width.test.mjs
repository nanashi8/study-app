// 現代文の本文の欄が、右側に空きを残さず画面の幅を使って並ぶこと（依頼台帳 requests/2026-12-10-gendai-passage-width.json）。
// 全28本を 375px と 448px（外枠の最大の幅）で開き、次を確かめる。
//   幅     … 本文の段落の文字の並ぶ幅が、画面（外枠）の幅の88%以上（前は 375px で 303px＝81%）。
//   右端   … 段落の最後の行を除く全行で、行の右端が段落の右端から2px以内（両端そろえ）。
//   はみ出し … 本文の欄と文の番号が、外枠の左右からはみ出さない。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const WIDTHS = [375, 448]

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
    cacheDir: 'node_modules/.vite-gendai-width-test',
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
    window.__widthTest = useStore
    // 現代文は左へ続く縦書き（requests/2026-12-28-kokugo-vertical-app.json）。測った箱を「行の向き＝左右、傍線を引く字の右＝下」に
    // 置きかえて、横書きと同じ基準で確かめる。
    window.__turn = (r) => ({ left: r.top, right: r.bottom, top: r.left, bottom: r.right, width: r.height, height: r.width })
  })
  return page
}

// 本文の欄の幅と、段落ごとの行の右端の空きを測る。
const measure = (selector) => {
  const box = document.querySelector(selector)
  const frame = __turn(document.querySelector('.study-app-content').getBoundingClientRect())
  const boxRect = __turn(box.getBoundingClientRect())
  const paragraphs = [...box.querySelectorAll('[data-reading-paragraph]')].map((paragraph) => {
    const rect = __turn(paragraph.getBoundingClientRect())
    const lineHeight = parseFloat(getComputedStyle(paragraph).lineHeight)
    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT)
    const lines = new Map()
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement.closest('[data-sentence-number]')) continue
      // 論理の印の札は語句の上に浮かせた絵で、行の字ではない（requests/2026-12-18-gendai-reading-structure.json）。
      if (node.parentElement.closest('[data-gendai-logic-badge]')) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      // つなぎの語の記号の字（requests/2026-12-11-gendai-discourse-marks.json）は、図形が覆う左右の余白までを字の場所として測る
      const marked = node.parentElement.closest('[data-dm-group]')
      for (const piece of [...(marked ?? range).getClientRects()].map(__turn)) {
        if (!piece.width) continue
        // 上付きの記号（傍線部の ア など）は行の中で上にずれるので、断片の中央が何行目の高さに入るかで行を決める。
        const key = Math.floor(((piece.top + piece.bottom) / 2 - rect.top) / lineHeight)
        lines.set(key, Math.max(lines.get(key) ?? 0, piece.right))
      }
    }
    // 例示の文の大きい括弧（字ではない絵）も行の中の場所として測る
    for (const paren of paragraph.querySelectorAll('[data-gendai-example-paren]')) {
      for (const piece of [...paren.getClientRects()].map(__turn)) {
        const key = Math.floor(((piece.top + piece.bottom) / 2 - rect.top) / lineHeight)
        lines.set(key, Math.max(lines.get(key) ?? 0, piece.right))
      }
    }
    const rights = [...lines.entries()].sort((a, b) => b[0] - a[0]).map(([, right]) => right)
    return { width: rect.width, gaps: rights.slice(0, -1).map((right) => Math.round(rect.right - right)) }
  })
  const numbers = [...box.querySelectorAll('[data-sentence-number]')].map((element) => __turn(element.getBoundingClientRect()))
  return {
    frame: { left: frame.left, right: frame.right, width: frame.width },
    box: { left: boxRect.left, right: boxRect.right },
    numbersOut: numbers.filter((rect) => rect.left < frame.left - 0.5 || rect.right > frame.right + 0.5).length,
    paragraphs,
  }
}

// ②本文（何も書きこんでいない問題文）と③構造（マークを書きこんだ本文）の両方を測る（requests/2026-12-26-gendai-plain-text-structure.json）。
const VIEWS = [['words', '[data-gendai-plain-text]'], ['svoc', '[data-gendai-passage-text]']]

for (const width of WIDTHS) {
  test(`${width}px：現代文の全${GENDAI_PASSAGES.length}本で、本文が画面の幅の88%以上に並び、行の右端がそろい、はみ出さない`, async () => {
    const page = await newPage(width)
    const problems = []
    for (const [passage, view, selector] of GENDAI_PASSAGES.flatMap((item) => VIEWS.map((entry) => [item, ...entry]))) {
      await page.evaluate(([passageId, readingView]) => window.__widthTest.getState().navigate('gendaiLesson', { passageId, readingView }), [passage.id, view])
      await page.waitForSelector(`[data-gendai-lesson="${passage.id}"] ${selector}`, { timeout: 30_000 })
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      const result = await page.evaluate(measure, selector)
      if (result.box.left < result.frame.left - 0.5 || result.box.right > result.frame.right + 0.5) problems.push(`${passage.id} ${view}: 本文の欄がはみ出す`)
      if (result.numbersOut) problems.push(`${passage.id} ${view}: 文の番号${result.numbersOut}個がはみ出す`)
      for (const [index, paragraph] of result.paragraphs.entries()) {
        const ratio = paragraph.width / result.frame.width
        if (ratio < 0.88) problems.push(`${passage.id} ${view} 段落${index + 1}: 文字の幅が画面の${Math.round(ratio * 100)}%`)
        const gap = Math.max(0, ...paragraph.gaps)
        if (gap > 2) problems.push(`${passage.id} ${view} 段落${index + 1}: 行の右端に${gap}px の空き`)
      }
    }
    await page.context().close()
    assert.deepEqual(problems, [])
  })
}
