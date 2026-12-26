// 英語の長文の①準備の「④文型の記号の見方」を画面で確かめる（2026-12-17 requests/2026-12-17-prep-mark-guide.json）。
// 中身（全99本の実例・中心文）は tests/prep-mark-guide.test.mjs がデータで全件確かめる。ここは①準備を描く3つの部品の代表
// （受験長文・基礎長文・名作の英語）を幅375pxで開き、欄が出て、記号の種類の欄が開き、「④文型で記号を見る」で④へ移ることを確かめる。
// 2026-12-18 から、①準備には本文の実例とこの長文のトピックセンテンスの一覧を出さず、④文型の段落ごとの解説に出す
// （requests/2026-12-18-reading-key-points-no-spoiler.json。読む前に中身をばらさない）。
import test from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SHOT = process.env.PREP_MARK_GUIDE_SHOT ?? ''

const CASES = [
  { name: '受験長文', screen: 'reader', params: { passageId: 'p_2_quiet_technology' }, id: 'p_2_quiet_technology', paragraphs: 8 },
  { name: '基礎長文', screen: 'basicReadingLesson', params: { passageId: 'br5_penguins' }, id: 'br5_penguins', paragraphs: 3 },
  { name: '名作の英語', screen: 'literatureReader', params: { workId: 'lit_en_happy_prince_statue' }, id: 'lit_en_happy_prince_statue', whole: true },
]

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.once('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

test('screen: ①準備に記号の見方が出て、記号の欄が開き、④文型へ進める（受験長文・基礎長文・名作の英語）', { timeout: 300_000 }, async () => {
  const { chromium } = await import('playwright')
  const port = await freePort()
  const server = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-prep-mark-guide-test',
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
    await page.goto(base)
    await page.waitForSelector('.study-app-content', { timeout: 60_000 })
    await page.waitForTimeout(1500)
    for (const item of CASES) {
      await page.evaluate(async ({ screen, params }) => {
        const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
          .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
        const { useStore } = await import(moduleUrl)
        useStore.getState().navigate(screen, { ...params, readingView: 'prep' })
      }, item)
      const guide = page.locator(`[data-prep-mark-guide="${item.id}"]`)
      await guide.waitFor({ timeout: 30_000 })
      assert.equal(await guide.locator('[data-mark-guide-kind]').count(), 10, item.name)
      assert.ok(await guide.locator('[data-mark-guide-step]').count() >= 5, item.name)
      if (item.whole) {
        assert.equal(await guide.locator('[data-mark-guide-whole]').count(), 1, item.name)
      } else {
        assert.equal(await guide.locator('[data-mark-guide-svoc-topic]').count(), 1, item.name)
      }
      // 本文の文（実例・トピックセンテンスの一覧）は①準備に出さない
      assert.equal(await guide.locator('[data-mark-guide-paragraph], [data-mark-guide-example], [data-mark-guide-on]').count(), 0, `${item.name}：本文の文`)
      // この長文に出る最初の記号の欄を開くと、記号の意味と判断のしかたが見える（実例はない）
      const kind = guide.locator('[data-mark-guide-kind]:not([data-mark-guide-count="0"])').first()
      await kind.locator('summary').scrollIntoViewIfNeeded()
      await kind.locator('summary').click()
      await kind.locator('[data-instructor-note]').waitFor({ timeout: 5_000 })
      assert.equal(await kind.locator('[data-mark-guide-example]').count(), 0, `${item.name}：実例`)
      // 横にはみ出さない
      const overflow = await guide.evaluate((node) => node.scrollWidth - node.clientWidth)
      assert.ok(overflow <= 1, `${item.name} が横にはみ出す ${overflow}px`)
      if (SHOT) {
        await kind.scrollIntoViewIfNeeded()
        await page.screenshot({ path: `${SHOT}-${item.id}.png` })
      }
      // ④文型へ進む
      await guide.locator('[data-mark-guide-open-svoc]').scrollIntoViewIfNeeded()
      await guide.locator('[data-mark-guide-open-svoc]').click()
      await page.waitForSelector('[data-reading-steps="svoc"]', { timeout: 10_000 })
      // ④文型には、段落ごとの読み方（トピックセンテンス・要旨・流れ）と文ごとの講師の一言がいつも出る
      await page.locator('[data-svoc-paragraph-guide]').first().waitFor({ timeout: 10_000 })
      if (item.whole) {
        assert.ok(await page.locator('[data-svoc-paragraph-guide]').count() >= 1, item.name)
      } else {
        assert.equal(await page.locator('[data-svoc-paragraph-guide]').count(), item.paragraphs, item.name)
        assert.equal(await page.locator('[data-svoc-topic-sentence]').count(), item.paragraphs, item.name)
      }
      assert.ok(await page.locator('[data-svoc-sentence-note]').count() >= 1, `${item.name}：講師の一言`)
      if (SHOT) {
        await page.locator('[data-svoc-paragraph-guide]').first().scrollIntoViewIfNeeded()
        await page.screenshot({ path: `${SHOT}-${item.id}-svoc.png` })
      }
    }
  } finally {
    await browser.close()
    await server.close()
  }
})
