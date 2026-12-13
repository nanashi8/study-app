// 英語の長文の④文型の強調表現・筆者の主張の波線を画面で確かめる（requests/2026-12-13-english-emphasis-wavy.json）。
// どの文に引くかは tests/english-emphasis-wavy.test.mjs がデータで全件確かめる。ここは波線の文が5文ある長文1本
// 「Online Health Claims」を幅375pxで開き、
//   ・波線の文の数だけ波線が始まり、波線は語の下にあって、英文の文字・二重下線・役割の線・札に重ならない
//   ・波線の語はどれも、同じ行の1本の波線の下にある（語の間のすき間・要素の名前の幅でも切れない）
//   ・画面下部の「段」の欄の「波線」で見えなくなり、出し入れ（「全て」も）で本文の語の位置が1つも動かない
// を測る。
import test from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { discourseMarks } from '../src/lib/discourse-markers.js'
import { englishReadingTextsWithAnalyses } from '../scripts/lib/english-reading-sentences.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const PASSAGE = 'p_2_online_health_claims'

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.once('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

test('screen: ④で波線が語の下にほかの線と重ならずにつながり、「波線」の出し入れで文字が動かない', { timeout: 300_000 }, async () => {
  const text = (await englishReadingTextsWithAnalyses()).find((item) => item.id === PASSAGE)
  const wavySentences = text.sentences.filter((sentence) => discourseMarks(sentence.analysis.structure.markup).wavy).length
  // 主張の文とキーセンテンス（2026-12-13 に波線も引くことにした）を合わせて11文
  assert.equal(wavySentences, 11)

  const { chromium } = await import('playwright')
  const port = await freePort()
  const server = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-emphasis-wavy-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await server.listen()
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
    await page.evaluate(async (passageId) => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      useStore.getState().navigate('reader', { passageId, readingView: 'svoc' })
    }, PASSAGE)
    await page.waitForSelector('[data-reading-layered="svoc"] [data-dm-wavy-line]', { timeout: 30_000 })
    await page.waitForTimeout(800)

    const result = await page.evaluate(() => {
      const overlaps = []
      const uncovered = []
      const lines = [...document.querySelectorAll('[data-dm-wavy-line]')].map((node) => [node, node.getBoundingClientRect()])
      const words = [...document.querySelectorAll('[data-dm-wavy]')]
      for (const node of words) {
        // 波線の語は、どれも同じ行の1本の波線の下にある（語の文字の左から右まで。語の間で切れない）
        const rect = node.getBoundingClientRect()
        const right = rect.right - (Number.parseFloat(getComputedStyle(node).paddingRight) || 0)
        const box = node.closest('[data-nested-role-sentence]')
        const covered = lines.some(([line, a]) => box.contains(line) && a.left <= rect.left + 0.5 && a.right >= right - 0.5 &&
          a.top >= rect.bottom - 9 && a.bottom <= rect.bottom - 2)
        if (!covered) uncovered.push(node.textContent.trim())
      }
      for (const [line, a] of lines) {
        const box = line.closest('[data-nested-role-sentence]')
        const others = [
          ...[...box.querySelectorAll('[data-nested-role-label]')].map((node) => [`札 ${node.textContent}`, node.getBoundingClientRect()]),
          ...[...box.querySelectorAll('.dm-ref-line')].map((node) => ['二重下線', node.getBoundingClientRect()]),
          ...[...box.querySelectorAll('[data-nested-level]')].map((node) => {
            const rect = node.getBoundingClientRect()
            return ['役割の線', { left: rect.left, right: rect.right, top: rect.bottom - 2, bottom: rect.bottom }]
          }),
          // 英文の文字
          ...[...box.querySelectorAll('[data-reading-word]')].map((node) => [`語 ${node.textContent}`, node.getBoundingClientRect()]),
        ]
        for (const [name, b] of others) {
          if (a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5) overlaps.push(name)
        }
      }
      return {
        lines: lines.length,
        words: words.length,
        firsts: document.querySelectorAll('[data-dm-wavy="first"]').length,
        uncovered,
        overlaps,
        colors: [...new Set(lines.map(([node]) => getComputedStyle(node).backgroundImage.match(/stroke='?%23([0-9a-f]+)/i)?.[1]))],
      }
    })
    assert.equal(result.firsts, wavySentences)
    assert.ok(result.words > 40, `波線の語 ${result.words}`)
    assert.ok(result.lines >= wavySentences, `波線の行 ${result.lines}`)
    assert.deepEqual(result.uncovered, [])
    assert.deepEqual(result.overlaps, [])
    assert.deepEqual(result.colors, ['1e1b4b'])

    // 出し入れ：「波線」と「全て」で見えなくなり・戻り、語の位置が動かない
    const positions = () => page.evaluate(() => [...document.querySelectorAll('[data-nested-word]')].map((node) => {
      const rect = node.getBoundingClientRect()
      return `${Math.round(rect.left * 10)},${Math.round(rect.top * 10)}`
    }).join(' '))
    const visible = () => page.evaluate(() => getComputedStyle(document.querySelector('[data-dm-wavy-line]')).visibility === 'visible')
    const click = async (id) => {
      await page.click(`[data-discourse-mark-toggle="${id}"]`)
      await page.waitForTimeout(80)
    }
    const start = await positions()
    assert.equal(await visible(), true)
    await click('wavy')
    assert.equal(await visible(), false)
    assert.equal(await positions(), start)
    await click('wavy')
    assert.equal(await visible(), true)
    await click('all')
    assert.equal(await visible(), false)
    assert.equal(await positions(), start)
    await click('all')
    assert.equal(await visible(), true)
    assert.equal(await positions(), start)
  } finally {
    await browser.close()
    await server.close()
  }
})
