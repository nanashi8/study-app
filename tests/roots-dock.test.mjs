// 語源の一覧を確認と学ぶ画面のコントロールを画面下部の枠へ移したことの確かめ（依頼台帳 requests/2026-12-09-roots-dock-duplicate.json）。
// 2026-12-09、利用者「語源の一覧を確認も、コントロールを画面下部のコントロールにしなさい」「語源カードの全範囲というのが2つあるので下のを消しなさい」。
// 下の欄（しぼった範囲の語根を暗記・テスト・単語を暗記）は、回答「欄ごと画面下部へ移す」で、進み具合・系統のしぼり込みと一緒に枠へ移した。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

let vite
let browser
let page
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
    cacheDir: 'node_modules/.vite-roots-dock-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource').map((entry) => entry.name).find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    window.__rootsTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

async function open(params) {
  await page.evaluate(() => window.__rootsTest.store.getState().navigate('portal'))
  await page.evaluate((screenParams) => window.__rootsTest.store.getState().navigate('roots', screenParams), params)
  await page.waitForSelector('[data-catalog-dock]', { timeout: 30_000 })
  await page.waitForTimeout(400)
}

test('学ぶ画面：本文の「語源カードの全範囲」は上の入口の1つだけ、しぼった範囲の暗記・テストと進み具合・系統は画面下部の枠にある', async () => {
  await open({})
  const found = await page.evaluate(() => {
    const main = document.querySelector('.study-app-content')
    const dock = document.querySelector('[data-study-dock]')
    return {
      wholeRange: (main.innerText.match(/語源カードの全範囲/g) ?? []).length,
      actionsInMain: Boolean(main.querySelector('[data-etymology-actions]')),
      actionsInDock: Boolean(dock?.querySelector('[data-etymology-actions]')),
      filtersInMain: Boolean(main.querySelector('[aria-label="語源カードの進み具合で絞り込む"], [aria-label="語源カードを系統で絞り込む"]')),
      dockText: dock?.innerText ?? '',
    }
  })
  assert.equal(found.wholeRange, 1)
  assert.equal(found.actionsInMain, false)
  assert.equal(found.actionsInDock, true)
  assert.equal(found.filtersInMain, false)
  assert.doesNotMatch(found.dockText, /語源カードの全範囲/, 'しぼっていないとき枠に範囲の名前を出して2つ目にしない')
  // しぼり込みの欄で進み具合を選ぶと、枠の範囲と枚数が変わる。
  await page.click('[data-etymology-scope-toggle]')
  await page.waitForSelector('[data-catalog-sheet] [aria-label="語源カードの進み具合で絞り込む"] button')
  await page.evaluate(() => [...document.querySelectorAll('[data-catalog-sheet] [aria-label="語源カードを系統で絞り込む"] button')][2].click())
  await page.waitForTimeout(300)
  const narrowed = await page.$eval('[data-etymology-scope-summary]', (element) => element.innerText)
  assert.match(narrowed, /^ギリシャ|^ラテン|^土着/)
  await page.evaluate(() => [...document.querySelectorAll('[data-catalog-sheet] [aria-label="語源カードを系統で絞り込む"] button')][0].click())
  await page.click('[data-catalog-sheet-close]')
})

test('一覧を確認：検索はしぼり込みの欄、件数と学習とテストの切替は画面下部の「一覧」、一覧の上は学ぶ／一覧を確認の切替だけ', async () => {
  await open({ view: 'list' })
  await page.waitForSelector('[data-learning-record-item]')
  const found = await page.evaluate(() => {
    const main = document.querySelector('.study-app-content')
    const dock = document.querySelector('[data-study-dock]')
    return {
      searchInMain: Boolean(main.querySelector('input[aria-label="語源カードを検索"]')),
      searchInSheet: Boolean(document.querySelector('[data-catalog-sheet] input[aria-label="語源カードを検索"]')),
      countsInDock: Boolean(dock?.querySelector('[data-normal-learning-record-counts]')),
      tabsInDock: Boolean(dock?.querySelector('[data-normal-learning-record-activity-tab="test"]')),
      switchInDock: Boolean(dock?.querySelector('[data-catalog-study-switch="list"]')),
      stickyInMain: Boolean(main.querySelector('[data-normal-learning-record-sticky]')),
    }
  })
  assert.deepEqual(found, { searchInMain: false, searchInSheet: true, countsInDock: true, tabsInDock: true, switchInDock: true, stickyInMain: false })
})
