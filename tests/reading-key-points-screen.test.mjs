// 読解の要点を画面で確かめる（requests/2026-12-18-reading-key-points.json）。
// 中身（全99本の主張・結末・段落の流れ・キーポイント）は tests/reading-key-points.test.mjs がデータで全件確かめる。
// ここは幅375pxで、長文が並ぶ3つの一覧（長文を読む・基礎長文・名作に親しむ）の代表のカードの［要点の確認］→ 要点のページ → 本文へ、
// 一覧の上に「読解の要点」の入口のカード（一覧の画面）が出ないこと（requests/2026-12-18-reading-key-points-merge.json）、
// 読解の準備の欄から要点へ、記録に残った古い画面名（sceneBundles）でもホームが開くことを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { readingKeyPointsFor } from '../src/lib/readingKeyPoints.js'
import { readingKeyPointGuidesFor } from '../src/lib/readingKeyPointGuides.js'
import { READING_INSTRUCTOR_NOTES } from '../src/data/reading-instructor-notes.js'
import { PARAGRAPH_READING_GENRES } from '../src/data/reading-instructor-guide.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SHOT = process.env.READING_KEY_POINTS_SHOT ?? ''

const PAGES = [
  { group: 'passage', id: 'p_2_quiet_technology', list: ['readingList', {}], readScreen: 'reader' },
  { group: 'basic', id: 'br5_penguins', list: ['basicReading', { level: '5' }], readScreen: 'basicReadingLesson' },
  { group: 'literature', id: 'lit_en_gift_of_magi_opening', list: ['literatureLibrary', { kind: 'english' }], readScreen: 'literatureReader' },
]

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.once('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

test('screen: 3つの一覧の代表のカードから要点のページを開き、上に主張・流れ、下にキーポイント、本文へ進める', { timeout: 300_000 }, async () => {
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

    for (const item of PAGES) {
      await go(...item.list)
      const row = page.locator(`[data-return-row="${item.id}"]`)
      await row.waitFor({ timeout: 30_000 })
      // 一覧の上に「読解の要点」の一覧へ行く入口は出さない（長文のリストが重なるため）。
      assert.equal(await page.locator('[data-reading-key-points-entry], [data-reading-key-point-catalog]').count(), 0, `${item.list[0]}：入口のカード`)
      await row.scrollIntoViewIfNeeded()
      assert.equal(await row.locator('[data-reading-genre]').count(), 1, item.id)
      if (SHOT) await page.screenshot({ path: `${SHOT}-list-${item.group}.png` })
      await row.locator('[data-reading-entry-key-points]').click()
      const view = page.locator(`[data-reading-key-point-page="${item.id}"]`)
      await view.waitFor({ timeout: 30_000 })
      const data = readingKeyPointsFor(item.id)
      assert.equal(await view.locator('[data-reading-gist]').innerText().then((text) => text.includes(data.gist.text)), true, item.id)
      assert.equal(await view.locator('[data-reading-key-point-paragraph]').count(), data.flow.length, item.id)
      assert.equal(await view.locator('[data-reading-key-point]').count(), data.keypoints.length, item.id)
      // 読み方の中身（requests/2026-12-18-reading-key-points-guides.json）：テーマの読み方・この本文で使う読解ルール・記号（図形）の見方。
      const guides = readingKeyPointGuidesFor(item.id)
      assert.equal(await view.locator('[data-reading-key-point-approach]').count(), guides.approach ? 1 : 0, `${item.id}：テーマの読み方`)
      assert.equal(await view.locator('[data-reading-key-point-rule]').count(), guides.ruleCount, `${item.id}：読解ルール`)
      assert.equal(await view.locator('[data-prep-mark-guide] [data-mark-guide-kind]').count(), guides.markGuide.kinds.length, `${item.id}：記号の見方`)
      // 講師の解説・文の役割・パラグラフリーディング（requests/2026-12-18-reading-key-points-guides.json）。
      const note = READING_INSTRUCTOR_NOTES[item.id]
      assert.equal(await view.locator('[data-reading-instructor-point]').count(), note.points.length, `${item.id}：講師の解説`)
      assert.equal(await view.locator('[data-reading-sentence-role]').count(), note.roles.length, `${item.id}：文の役割`)
      const essay = PARAGRAPH_READING_GENRES.includes(readingKeyPointsFor(item.id).item.genre)
      assert.equal(await view.locator('[data-reading-paragraph-reading]').count(), essay ? 1 : 0, `${item.id}：パラグラフリーディング`)
      assert.ok(await view.locator('[data-instructor-note]').count() >= 1, `${item.id}：講師のひとこと`)
      // 上から：主張・結末 → 文章の流れ → キーポイント → 講師の解説 → 文の役割 → （テーマの読み方）→ 読解ルール → 記号の見方 → 本文を読む。
      const order = ['[data-reading-gist]', '[data-reading-key-point-flow]', '[data-reading-key-point-list]',
        '[data-reading-instructor-commentary]', '[data-reading-sentence-roles]',
        ...(guides.approach ? ['[data-reading-key-point-approach]'] : []), '[data-reading-key-point-rules]', '[data-prep-mark-guide]', '[data-reading-key-point-read]']
      const tops = await Promise.all(order
        .map((selector) => view.locator(selector).boundingBox().then((box) => box.y)))
      assert.deepEqual([...tops].sort((a, b) => a - b), tops, `${item.id}：並び`)
      // 横にはみ出さない。
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${item.id}：横のはみ出し`)
      if (SHOT) await page.screenshot({ path: `${SHOT}-${item.group}.png`, fullPage: true })
      if (SHOT) {
        for (const [name, selector] of [['instructor', '[data-reading-instructor-commentary]'], ['roles', '[data-reading-sentence-roles]'], ['paragraph', '[data-reading-paragraph-reading]'], ['rules', '[data-reading-key-point-rules]'], ['marks', '[data-prep-mark-guide]']]) {
          if (await view.locator(selector).count() === 0) continue
          await view.locator(selector).evaluate((element) => element.scrollIntoView({ block: 'start' }))
          await page.screenshot({ path: `${SHOT}-${item.group}-${name}.png` })
        }
      }
      // 記号の見方から、その長文の④文型の段を開ける。
      await view.locator('[data-mark-guide-open-svoc]').click()
      await page.waitForFunction(async ({ screen }) => {
        const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
          .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
        const { useStore } = await import(moduleUrl)
        const state = useStore.getState()
        return state.screen === screen && state.params.readingView === 'svoc'
      }, { screen: item.readScreen }, { timeout: 30_000 })
      await page.evaluate(async () => {
        const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
          .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
        const { useStore } = await import(moduleUrl)
        useStore.getState().back()
      })
      await view.waitFor({ timeout: 30_000 })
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
