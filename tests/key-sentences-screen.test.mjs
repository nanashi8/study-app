// 評論文のキーセンテンスの赤の背景を画面で確かめる（requests/2026-12-13-key-sentence-red.json）。
// どの文をキーセンテンスにするかは tests/key-sentences.test.mjs がデータで全件確かめる。ここは代表として
// 英語の長文「Online Health Claims」の④（キーセンテンス6文）と、現代文の評論「待つ時間のゆくえ」（4文）を幅375pxで開き、
//   ・キーセンテンスの数だけ、文の背景が薄い赤（#fee2e2）になり、波線も引かれている
//   ・「赤」の出し入れで色だけが消え・戻り、本文の語・文の位置が動かない（現代文は色を消しても波線は残る）
// を測る。
import test from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { discourseMarks } from '../src/lib/discourse-markers.js'
import { GENDAI_KEY_SENTENCES } from '../src/data/key-sentences.js'
import { englishReadingTextsWithAnalyses } from '../scripts/lib/english-reading-sentences.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const PASSAGE = 'p_2_online_health_claims'
const GENDAI = 'gd_waiting'

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.once('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

test('screen: ④と現代文の本文で、キーセンテンスの背景が薄い赤になり、「赤」の出し入れで字が動かない', { timeout: 300_000 }, async () => {
  const text = (await englishReadingTextsWithAnalyses()).find((item) => item.id === PASSAGE)
  const keys = text.sentences.filter((sentence) => discourseMarks(sentence.analysis.structure.markup).key).length
  assert.equal(keys, 6)

  const { chromium } = await import('playwright')
  const port = await freePort()
  const server = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-key-sentences-test',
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
    const go = (screen, passageId) => page.evaluate(async ([name, id]) => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      useStore.getState().navigate(name, name === 'reader' ? { passageId: id, readingView: 'svoc' } : { passageId: id })
    }, [screen, passageId])
    const positions = (selector) => page.evaluate((sel) => [...document.querySelectorAll(sel)].map((node) => {
      const rect = node.getBoundingClientRect()
      return `${Math.round(rect.left * 10)},${Math.round(rect.top * 10)}`
    }).join(' '), selector)
    const RED = 'rgb(254, 226, 226)'

    // 英語の長文の④：キーセンテンスの箱の数・赤・波線、「赤」の出し入れ
    await go('reader', PASSAGE)
    await page.waitForSelector('[data-reading-layered="svoc"] [data-dm-key]', { timeout: 30_000 })
    await page.waitForTimeout(800)
    const english = await page.evaluate(() => [...document.querySelectorAll('[data-dm-key]')].map((box) => ({
      color: getComputedStyle(box).backgroundColor,
      wavy: box.querySelectorAll('[data-dm-wavy-line]').length,
    })))
    assert.equal(english.length, keys)
    assert.ok(english.every((item) => item.color === RED), JSON.stringify(english))
    assert.ok(english.every((item) => item.wavy > 0), JSON.stringify(english))
    const start = await positions('[data-nested-word]')
    await page.click('[data-discourse-mark-toggle="key"]')
    await page.waitForTimeout(80)
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('[data-dm-key]')).backgroundColor), 'rgba(0, 0, 0, 0)')
    assert.equal(await positions('[data-nested-word]'), start)
    await page.click('[data-discourse-mark-toggle="key"]')
    await page.waitForTimeout(80)
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('[data-dm-key]')).backgroundColor), RED)
    assert.equal(await positions('[data-nested-word]'), start)

    // 現代文の評論：キーセンテンスの文の数・赤・波線、下部の枠の「赤」の出し入れ
    await go('gendaiLesson', GENDAI)
    await page.waitForSelector('[data-gendai-key]', { timeout: 30_000 })
    await page.waitForTimeout(800)
    const gendai = await page.evaluate(() => [...document.querySelectorAll('[data-gendai-key]')].map((node) => ({
      color: getComputedStyle(node).backgroundColor,
      wavy: node.querySelectorAll('.gd-wavy').length,
    })))
    assert.equal(gendai.length, GENDAI_KEY_SENTENCES[GENDAI].length)
    assert.ok(gendai.every((item) => item.color === RED && item.wavy > 0), JSON.stringify(gendai))
    const gendaiStart = await positions('[data-gendai-sentence]')
    await page.click('[data-gendai-dm-toggle="key"]')
    await page.waitForTimeout(80)
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('[data-gendai-key]')).backgroundColor), 'rgba(0, 0, 0, 0)')
    // 赤を消しても波線は残る
    assert.notEqual(await page.evaluate(() => getComputedStyle(document.querySelector('[data-gendai-key] .gd-wavy')).backgroundImage), 'none')
    assert.equal(await positions('[data-gendai-sentence]'), gendaiStart)
    await page.click('[data-gendai-dm-toggle="key"]')
  } finally {
    await browser.close()
    await server.close()
  }
})
