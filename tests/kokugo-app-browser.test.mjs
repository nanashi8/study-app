// 現代文・古文・漢文を国語アプリにまとめた依頼（requests/2026-12-08-kokugo-app.json）の browser を確かめる。
// 375px の幅の Chromium で、ポータルの7タイルの並び、国語アプリ → 現代文・古文・漢文のホーム、
// 上部のバーで そのホーム → 国語アプリ → スタディアプリ と戻れること、古文の奥の画面から古文のホームへ戻れることを見る。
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

const settle = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))

async function waitScreen(screen) {
  await page.waitForFunction((name) => {
    const main = document.querySelector('.study-app-content')
    return window.__kokugoTest?.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]')
  }, screen, { timeout: 30_000 })
  await settle()
}

const barLabel = () => page.locator('[data-global-home-button]').innerText()

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-kokugo-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true })
  // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    window.__kokugoTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

test('ポータルは7タイルを 英語・国語・数学・理科・社会・名作・自作カード の順に並べ、国語アプリから現代文・古文・漢文を開いて上部のバーで戻れる', async () => {
  // 旧3タイルを含む保存の並びでも、新しい並びになる。
  await page.evaluate(() => {
    const state = window.__kokugoTest.store
    state.setState({ portalOrder: ['eigo-quest', 'koten-quest', 'kanbun-quest', 'gendai-quest', 'math-quest', 'social-quest', 'science-quest', 'literature-listening', 'custom-cards'] })
    state.getState().goPortal()
  })
  await waitScreen('portal')
  const titles = await page.locator('.study-app-content button .font-display').allInnerTexts()
  const ORDER = ['英語アプリ', '国語アプリ', '数学アプリ', '理科アプリ', '社会アプリ', '名作に親しむ', '自作カード']
  assert.deepEqual(titles, ORDER)
  // 前の既定の並び（英語・社会・理科・国語…）のまま保存した端末も、新しい並びになる。
  await page.evaluate(() => {
    const state = window.__kokugoTest.store
    state.setState({ portalOrder: ['eigo-quest', 'social-quest', 'science-quest', 'kokugo-quest', 'math-quest', 'literature-listening', 'custom-cards'] })
    state.getState().goHomeScreen('kokugoHome')
    state.getState().goPortal()
  })
  await waitScreen('portal')
  assert.deepEqual(await page.locator('.study-app-content button .font-display').allInnerTexts(), ORDER)

  // 2026-12-11、語彙（漢字・四字熟語・ことわざ・抽象語句）を足した（requests/2026-12-11-kokugo-vocab-quiz.json）。
  // 2026-12-12、「調べる」の節に国語辞書を足した（requests/2026-12-12-kokugo-dictionary.json）。
  const sections = [['gendai', '現代文', 'gendaiHome'], ['koten', '古文', 'kotenList'], ['kanbun', '漢文', 'kanbunHome'], ['vocab', '語彙', 'kokugoVocabHome'], ['dictionary', '国語辞書', 'kokugoDictionary']]
  for (const [id, label, screen] of sections) {
    await page.getByRole('button', { name: /国語アプリ/ }).first().click()
    await waitScreen('kokugoHome')
    assert.equal(await barLabel(), 'スタディアプリ')
    const entries = await page.locator('[data-kokugo-entry]').evaluateAll((elements) => elements.map((element) => [element.dataset.kokugoEntry, element.innerText.trim()]))
    assert.deepEqual(entries, sections.map(([entryId, entryLabel]) => [entryId, entryLabel]))
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375)

    await page.click(`[data-kokugo-entry="${id}"]`)
    await waitScreen(screen)
    // 国語の画面は縦書きで、見出しは右の列にある（requests/2026-12-29-kokugo-all-vertical.json）。
    assert.ok((await page.locator('.study-app-surface').innerText()).includes(label), label)
    // ホームでは、上部のバーは国語アプリへ。
    assert.equal(await barLabel(), '国語アプリ')
    await page.click('[data-global-home-button]')
    await waitScreen('kokugoHome')
    await page.click('[data-global-home-button]')
    await waitScreen('portal')
  }

  // 古文の奥の画面からは、上部のバーで古文のホームへ。戻るでたどっても 古文 → 国語アプリ → スタディアプリ。
  await page.evaluate(() => window.__kokugoTest.store.getState().goHomeScreen('kotenGrammar'))
  await waitScreen('kotenGrammar')
  assert.equal(await barLabel(), '古文')
  await page.click('[data-global-back-button]')
  await waitScreen('kotenList')
  await page.click('[data-global-back-button]')
  await waitScreen('kokugoHome')
  await page.click('[data-global-back-button]')
  await waitScreen('portal')
})
