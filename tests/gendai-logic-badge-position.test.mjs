// 現代文の②本文の論理の印の札を、英語の④文型の記号のように語句の頭の字の下（下線のさらに下）に置き、本文の字と重ねない
// （requests/2026-12-18-gendai-logic-badge-below.json。利用者「英語の文型記号のような位置に本文と被らないように表示できないか。」）。
// 全28本の全部の札を、375px と 448px の幅で測る：札は語句の頭の字の真下から始まり、どの字（文の番号もふくむ）・ほかの札とも重ならない。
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
    cacheDir: 'node_modules/.vite-gendai-badge-test',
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
    window.__badgeTest = useStore
    // 現代文は左へ続く縦書き（requests/2026-12-28-kokugo-vertical-app.json）。測った箱を「行の向き＝左右、傍線を引く字の右＝下」に
    // 置きかえて、横書きと同じ基準で確かめる。
    window.__turn = (r) => ({ left: r.top, right: r.bottom, top: r.left, bottom: r.right, width: r.height, height: r.width })
  })
  return page
}


// 札と字の場所を測る。札が重なっていたら、どこかを返す。
const measure = () => {
  const box = document.querySelector('[data-gendai-passage-text]')
  const overlap = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5
  // 字の箱には行の余白が入る。字の形の大きさ（字の大きさの正方形）で重なりを見る。
  const glyph = (node, rect) => {
    const middle = (rect.top + rect.bottom) / 2
    const half = Math.min(rect.height, parseFloat(getComputedStyle(node.parentElement).fontSize)) / 2
    return { ...rect, top: middle - half, bottom: middle + half }
  }
  const chars = []
  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    // React の字を1字ずつ分けた部品（data-vertical-piece）は中の字をそのまま測る。
    if (node.parentElement.closest('[data-gendai-logic-badge]')) continue
    for (let at = 0; at < node.length; at += 1) {
      if (!node.data[at].trim()) continue
      const range = document.createRange()
      range.setStart(node, at)
      range.setEnd(node, at + 1)
      for (const rect of [...range.getClientRects()].map(__turn)) if (rect.width) chars.push({ rect: glyph(node, rect), char: node.data[at] })
    }
  }
  const badges = [...box.querySelectorAll('.gd-logic-badges')].map((group) => {
    const phrase = group.closest('.gd-logic')
    // 語句の頭の字（札を除いた最初の字）。
    const first = (() => {
      const w = document.createTreeWalker(phrase, NodeFilter.SHOW_TEXT)
      for (let node = w.nextNode(); node; node = w.nextNode()) {
        if (node.parentElement.closest('[data-gendai-logic-badge]') || !node.data.trim()) continue
        const range = document.createRange()
        const at = node.data.search(/\S/u)
        range.setStart(node, at)
        range.setEnd(node, at + 1)
        return glyph(node, __turn([...range.getClientRects()].filter((rect) => rect.width && rect.height).at(-1)))
      }
      return null
    })()
    return { rect: __turn(group.getBoundingClientRect()), first, label: group.textContent }
  })
  const problems = []
  for (const [index, badge] of badges.entries()) {
    const where = `札${index + 1}「${badge.label}」`
    if (!badge.first) problems.push(`${where}: 語句の字がない`)
    else {
      if (badge.rect.top < badge.first.bottom || badge.rect.top - badge.first.bottom > 16) problems.push(`${where}: 語句の字のすぐ右にない（${Math.round(badge.rect.top - badge.first.bottom)}px）`)
      if (Math.abs(badge.rect.left - badge.first.left) > 3) problems.push(`${where}: 語句の頭から ${Math.round(badge.rect.left - badge.first.left)}px ずれる`)
    }
    const hit = chars.find(({ rect }) => overlap(rect, badge.rect))
    if (hit) problems.push(`${where}: 本文の字「${hit.char}」と重なる（札 ${Math.round(badge.rect.top)}〜${Math.round(badge.rect.bottom)}・字 ${Math.round(hit.rect.top)}〜${Math.round(hit.rect.bottom)}・語句の字 ${Math.round(badge.first.top)}〜${Math.round(badge.first.bottom)}）`)
    for (const other of badges.slice(index + 1)) if (overlap(other.rect, badge.rect)) problems.push(`${where}: 札「${other.label}」と重なる`)
  }
  return { count: badges.length, problems }
}

for (const width of WIDTHS) {
  test(`${width}px：全28本の札は、語句の頭の字の右（線の外）にあり、本文の字・ほかの札と重ならない`, { timeout: 600_000 }, async () => {
    const page = await newPage(width)
    const problems = []
    let count = 0
    for (const passage of GENDAI_PASSAGES) {
      await page.evaluate((passageId) => window.__badgeTest.getState().navigate('gendaiLesson', { passageId, readingView: 'svoc' }), passage.id)
      await page.waitForSelector(`[data-gendai-lesson="${passage.id}"] [data-gendai-passage-text]`, { timeout: 30_000 })
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      const result = await page.evaluate(measure)
      count += result.count
      for (const problem of result.problems) problems.push(`${passage.id} ${problem}`)
    }
    await page.context().close()
    assert.deepEqual(problems, [])
    // 札は印の語句の数だけ（tests/gendai-logic-figures.test.mjs の 774 か所）。
    assert.ok(count >= 770, `札 ${count}`)
  })
}
