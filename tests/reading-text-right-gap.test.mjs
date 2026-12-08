// 英語の長文の本文の右の空きを減らす（requests/2026-12-08-reading-text-right-gap.json）。
// 2026-12-08 利用者：長文本文の表示で右の余白にまだ語が入りそうだが、空いているのを改善できないか？
// → 選んだ形：両端そろえ＋余白を詰める（行の右端をそろえ、画面の端から本文までの左右の余白を 36px から 24px に）。
// 375×812 の Chromium で4つの画面の②語句・⑤和訳の段を開き、段落の最後でない行の右の空きが句読点ぶん（16px）以下で、
// 本文が画面の左端から 24px で始まり、横にはみ出さないことを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import net from 'node:net'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SCREENS = [
  { name: '受験長文', screen: 'reader', params: { passageId: 'p_1_choice_architecture' } },
  { name: 'ロングリーディング', screen: 'reader', params: { passageId: 'p_ext_1000_civic_decisions' } },
  { name: '基礎長文', screen: 'basicReadingLesson', params: { passageId: 'br3_koalas' } },
  { name: '名作の英語', screen: 'literatureReader', params: { workId: 'lit_en_alice_rabbit_hole' } },
]

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

test('本文の英文は両端そろえで、左右の余白は 24px', () => {
  const layered = readFileSync(new URL('../src/components/LayeredReadingText.jsx', import.meta.url), 'utf8')
  assert.equal((layered.match(/className=[^>\n]*text-justify/g) ?? []).length, 2)
  assert.match(readFileSync(new URL('../src/components/ReadingSteps.jsx', import.meta.url), 'utf8'), /overflow-y-auto px-3 /)
})

test('4つの画面の②⑤で、段落の最後でない行の右の空きが句読点ぶん以下で、横にはみ出さない', { timeout: 300_000 }, async () => {
  const { createServer } = await import('vite')
  const { chromium } = await import('playwright')
  const port = await freePort()
  const vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-reading-text-gap-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const base = `http://127.0.0.1:${port}/`
  const browser = await chromium.launch()
  try {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
    await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
    const page = await context.newPage()
    await page.goto(base)
    await page.waitForSelector('.study-app-content', { timeout: 60_000 })
    await page.waitForTimeout(1500)
    const problems = []
    let measured = 0
    for (const { name, screen, params } of SCREENS) {
      for (const view of ['words', 'japanese']) {
        await page.evaluate(async ([to, args]) => {
          const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
            .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
          const { useStore } = await import(moduleUrl)
          useStore.getState().navigate(to, args)
        }, [screen, { ...params, readingView: view }])
        await page.waitForSelector(`[data-reading-layered="${view}"] [data-reading-word]`, { timeout: 30_000 })
        await page.waitForTimeout(300)
        const result = await page.evaluate(() => {
          let worst = 0
          let lines = 0
          for (const paragraph of document.querySelectorAll('[data-reading-paragraph] p[lang="en"]')) {
            const box = paragraph.getBoundingClientRect()
            const right = box.right - parseFloat(getComputedStyle(paragraph).paddingRight)
            const rows = []
            for (const word of paragraph.querySelectorAll('[data-reading-word]')) {
              const rect = word.getBoundingClientRect()
              let row = rows.find((item) => Math.abs(item.top - rect.top) < 6)
              if (!row) rows.push(row = { top: rect.top, right: 0 })
              row.right = Math.max(row.right, rect.right)
            }
            rows.sort((a, b) => a.top - b.top)
            for (const row of rows.slice(0, -1)) {
              worst = Math.max(worst, right - row.right)
              lines += 1
            }
          }
          const first = document.querySelector('[data-reading-paragraph] p[lang="en"]')
          return {
            worst: Math.round(worst),
            lines,
            left: Math.round(first.getBoundingClientRect().left + parseFloat(getComputedStyle(first).paddingLeft)),
            overflow: document.documentElement.scrollWidth - window.innerWidth,
          }
        })
        measured += result.lines
        if (result.worst > 16) problems.push(`${name}の${view}：右の空きが${result.worst}px`)
        if (result.left > 24) problems.push(`${name}の${view}：本文が左端から${result.left}px`)
        if (result.overflow > 1) problems.push(`${name}の${view}：横に${result.overflow}px はみ出す`)
      }
    }
    assert.deepEqual(problems, [])
    assert.ok(measured > 100, `${measured}行`)
  } finally {
    await browser.close()
    await vite.close()
  }
})
