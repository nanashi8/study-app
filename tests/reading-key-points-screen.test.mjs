// 読解の要点を画面で確かめる（requests/2026-12-18-reading-key-points.json）。
// 中身（全99本の主張・結末・段落の流れ・キーポイント）は tests/reading-key-points.test.mjs がデータで全件確かめる。
// ここは幅375pxで、長文一覧の入口 → 一覧（3つの組）→ 代表3本（長文・基礎長文・名作の英語）の要点のページ → 本文へ、
// 読解の準備の欄から要点へ、記録に残った古い画面名（sceneBundles）でもホームが開くことを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { readingKeyPointsFor } from '../src/lib/readingKeyPoints.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SHOT = process.env.READING_KEY_POINTS_SHOT ?? ''

const PAGES = [
  { group: 'passage', id: 'p_2_quiet_technology', readScreen: 'reader' },
  { group: 'basic', id: 'br5_penguins', readScreen: 'basicReadingLesson' },
  { group: 'literature', id: 'lit_en_gift_of_magi_opening', readScreen: 'literatureReader' },
]

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.once('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

test('screen: 入口から読解の要点の一覧と代表3本のページを開き、上に主張・流れ、下にキーポイント、本文へ進める', { timeout: 300_000 }, async () => {
  const { chromium } = await import('playwright')
  const port = await freePort()
  const server = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-reading-key-points-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await server.listen()
  const base = `http://127.0.0.1:${port}/`
  const browser = await chromium.launch()
  try {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: SHOT ? 2 : 1, isMobile: true, hasTouch: true })
    // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
    await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(String(error)))
    await page.goto(base)
    await page.waitForSelector('.study-app-content', { timeout: 60_000 })
    await page.waitForTimeout(1500)
    const go = (screen, params = {}) => page.evaluate(async ({ screen, params }) => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      useStore.getState().navigate(screen, params)
    }, { screen, params })
    const current = () => page.evaluate(async () => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      return useStore.getState().screen
    })

    // 長文一覧の入口（元の「場面の束から読む」の場所）。
    await go('readingList')
    await page.locator('[data-reading-key-points-entry] button').click()
    await page.locator('[data-reading-key-point-catalog]').waitFor({ timeout: 30_000 })
    assert.equal(await page.locator('[data-reading-key-point-group]').count(), 3)
    assert.ok(await page.locator('[data-reading-key-point-item]').count() >= 4)
    if (SHOT) await page.screenshot({ path: `${SHOT}-catalog.png` })

    for (const item of PAGES) {
      await go('readingKeyPoints', { group: item.group })
      await page.locator('[data-reading-key-point-catalog]').waitFor({ timeout: 30_000 })
      const row = page.locator(`[data-reading-key-point-item="${item.id}"]`)
      if (await row.count() === 0) {
        // 級のタブで分かれている組は、その本の級を選ぶ。
        const data = readingKeyPointsFor(item.id)
        await page.locator(`[data-reading-key-point-level="${data.item.level}"]`).click()
      }
      assert.equal(await row.locator('[data-reading-genre]').count(), 1, item.id)
      await row.locator('[data-reading-entry-key-points]').click()
      const view = page.locator(`[data-reading-key-point-page="${item.id}"]`)
      await view.waitFor({ timeout: 30_000 })
      const data = readingKeyPointsFor(item.id)
      assert.equal(await view.locator('[data-reading-gist]').innerText().then((text) => text.includes(data.gist.text)), true, item.id)
      assert.equal(await view.locator('[data-reading-key-point-paragraph]').count(), data.flow.length, item.id)
      assert.equal(await view.locator('[data-reading-key-point]').count(), data.keypoints.length, item.id)
      // 上から：主張・結末 → 文章の流れ → キーポイント → 本文を読む。
      const tops = await Promise.all(['[data-reading-gist]', '[data-reading-key-point-flow]', '[data-reading-key-point-list]', '[data-reading-key-point-read]']
        .map((selector) => view.locator(selector).boundingBox().then((box) => box.y)))
      assert.deepEqual([...tops].sort((a, b) => a - b), tops, `${item.id}：並び`)
      // 横にはみ出さない。
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${item.id}：横のはみ出し`)
      if (SHOT) await page.screenshot({ path: `${SHOT}-${item.group}.png`, fullPage: true })
      await view.locator('[data-reading-key-point-read]').click()
      await page.waitForFunction(async (screen) => {
        const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
          .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
        const { useStore } = await import(moduleUrl)
        return useStore.getState().screen === screen
      }, item.readScreen, { timeout: 30_000 })
    }

    // 読解の準備の欄から、その長文の要点へ。
    await go('reader', { passageId: 'p_2_quiet_technology', readingView: 'prep' })
    await page.locator('[data-reading-prep-key-points] button').click()
    await page.locator('[data-reading-key-point-page="p_2_quiet_technology"]').waitFor({ timeout: 30_000 })

    // 記録に残った古い画面名（場面の束）は、知らない画面としてホームを開く。
    await go('sceneBundles', { levelId: '2' })
    await page.waitForTimeout(500)
    assert.equal(await current(), 'sceneBundles')
    assert.equal(await page.locator('.study-app-content').count(), 1)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
    await server.close()
  }
})
