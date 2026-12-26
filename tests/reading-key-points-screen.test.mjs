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
import { readingKeyPointSentences, readingKeyPointsFor } from '../src/lib/readingKeyPoints.js'
import { svocReadingGuideFor } from '../src/lib/svocReadingGuide.js'
import { readingKeyPointGuidesFor } from '../src/lib/readingKeyPointGuides.js'
import { READING_INSTRUCTOR_NOTES } from '../src/data/reading-instructor-notes.js'
import { PARAGRAPH_READING_GENRES } from '../src/data/reading-instructor-guide.js'
import { readingStrategyToolsFor } from '../src/data/reading-strategy-tools.js'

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

test('screen: 3つの一覧の代表のカードから要点のページを開き、読む前の道具だけが出て、④文型に段落ごとの読み方と講師の一言が出る', { timeout: 300_000 }, async () => {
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
      // 読む前の道具だけを出し、話の中身（主張・結末・段落の要旨・本文の文）は出さない（requests/2026-12-18-reading-key-points-no-spoiler.json）。
      const data = readingKeyPointsFor(item.id)
      const guides = readingKeyPointGuidesFor(item.id)
      const note = READING_INSTRUCTOR_NOTES[item.id]
      const text = await view.innerText()
      assert.ok(!text.includes(data.gist.text.slice(0, 16)), `${item.id}：主張・結末`)
      for (const paragraph of data.flow) assert.ok(!text.includes(paragraph.summary.slice(0, 16)), `${item.id}：段落の要旨`)
      for (const sentence of readingKeyPointSentences(item.id)) {
        const head = sentence.en.split(/\s+/).slice(0, 5).join(' ')
        if (head.split(' ').length === 5) assert.ok(!text.includes(head), `${item.id}：本文の文「${head}」`)
      }
      assert.equal(await view.locator('[data-reading-gist], [data-reading-key-point-flow], [data-reading-key-point-list], [data-reading-instructor-point], [data-reading-sentence-role], [data-reading-key-point-approach], [data-mark-guide-example]').count(), 0, `${item.id}：中身の欄`)
      // 道具：読む前に決めること・読み方の型・（論説・説明文は）パラグラフリーディング・読解ルール・記号の見方・講師のひとこと。
      assert.ok(text.includes(note.lead.slice(0, 20)), `${item.id}：読む前に決めること`)
      assert.equal(await view.locator('[data-reading-type-guide]').count(), 1, `${item.id}：読み方の型`)
      // 英米の学校で教える読み方の道具（requests/2026-12-18-reading-terms-us-uk-review.json）。
      assert.equal(await view.locator('[data-reading-strategy-tools]').count(), 1, `${item.id}：英米の読み方`)
      assert.equal(await view.locator('[data-reading-strategy-tool]').count(), readingStrategyToolsFor(data.item.genre).length, `${item.id}：道具の数`)
      const essay = PARAGRAPH_READING_GENRES.includes(data.item.genre)
      assert.equal(await view.locator('[data-reading-paragraph-reading]').count(), essay ? 1 : 0, `${item.id}：パラグラフリーディング`)
      assert.equal(await view.locator('[data-reading-key-point-rule]').count(), guides.ruleCount, `${item.id}：読解ルール`)
      assert.equal(await view.locator('[data-prep-mark-guide] [data-mark-guide-kind]').count(), guides.markGuide.kinds.length, `${item.id}：記号の見方`)
      assert.ok(await view.locator('[data-instructor-note]').count() >= 1, `${item.id}：講師のひとこと`)
      // 記号は文字ではなく、④文型と同じ図形で描く（requests/2026-12-18-key-points-mark-figures.json）。
      assert.equal(text.match(/[▷◁⬜◯]/u), null, `${item.id}：記号の文字`)
      assert.equal(await view.locator('[data-mark-guide-symbol] [data-mark-figure]').count(), 10, `${item.id}：記号の札の図形`)
      assert.ok(await view.locator('[data-mark-figure] svg[data-dm-shape]').count() >= 5, `${item.id}：図形の線`)
      // 上から：読む前に決めること → 読み方の型 → （パラグラフリーディング）→ 読解ルール → 記号の見方 → 本文を読む。
      const order = ['[data-reading-before-lead]', '[data-reading-type-guide]', ...(essay ? ['[data-reading-paragraph-reading]'] : []),
        '[data-reading-key-point-rules]', '[data-prep-mark-guide]', '[data-reading-key-point-read]']
      const tops = await Promise.all(order
        .map((selector) => view.locator(selector).boundingBox().then((box) => box.y)))
      assert.deepEqual([...tops].sort((a, b) => a - b), tops, `${item.id}：並び`)
      // 横にはみ出さない。
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${item.id}：横のはみ出し`)
      if (SHOT) await page.screenshot({ path: `${SHOT}-${item.group}.png`, fullPage: true })
      if (SHOT) {
        for (const [name, selector] of [['lead', '[data-reading-before-lead]'], ['type', '[data-reading-type-guide]'], ['paragraph', '[data-reading-paragraph-reading]'], ['marks', '[data-prep-mark-guide]'], ['kinds', '[data-mark-guide-kinds]'], ['tools', '[data-reading-strategy-tools]']]) {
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
      // ④文型には、段落ごとの読み方（トピックセンテンス・要旨・流れ）と、止まる文の講師の一言がいつも出る。
      const svoc = svocReadingGuideFor(item.id)
      await page.locator('[data-svoc-paragraph-guide]').first().waitFor({ timeout: 30_000 })
      assert.equal(await page.locator('[data-svoc-sentence-point]').count(), note.points.length, `${item.id}：④の講師の一言`)
      assert.equal(await page.locator('[data-svoc-restates]').count(), (note.restates ?? []).length, `${item.id}：④の言い換え`)
      if (item.group !== 'passage' || !data.item.extended) {
        assert.equal(await page.locator('[data-svoc-paragraph-guide]').count(), svoc.paragraphs.length, `${item.id}：④の段落の解説`)
      }
      if (SHOT) {
        await page.locator('[data-svoc-sentence-note]').first().evaluate((element) => element.scrollIntoView({ block: 'center' }))
        await page.screenshot({ path: `${SHOT}-${item.group}-svoc.png` })
        await page.locator('[data-svoc-paragraph-guide]').first().evaluate((element) => element.scrollIntoView({ block: 'center' }))
        await page.screenshot({ path: `${SHOT}-${item.group}-svoc-paragraph.png` })
      }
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
