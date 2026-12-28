// 「単語帳 ◯冊」の入口は、その教材の項目が入った単語帳があるときだけ出す（requests/2026-12-28-word-book-tile-when-content.json）。
// 数え方と入口の置き方はデータと構文で全画面を確かめ、画面は並びの形が違う代表だけを 375px の Chromium で開く。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { NOTEBOOK_DOMAINS, countNotebookSetsWithDomain } from '../src/lib/learningNotebook.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('冊数は、その教材の項目が入った単語帳だけを数える（全教材）', () => {
  for (const { id } of NOTEBOOK_DOMAINS) {
    const others = NOTEBOOK_DOMAINS.filter((domain) => domain.id !== id).map((domain) => `${domain.id}:x`)
    assert.equal(countNotebookSetsWithDomain([], id), 0, id)
    assert.equal(countNotebookSetsWithDomain([{ refs: [] }, { refs: others }], id), 0, id)
    assert.equal(countNotebookSetsWithDomain([{ refs: others }, { refs: [...others, `${id}:x`] }, { refs: [`${id}:y`, `${id}:z`] }], id), 2, id)
  }
})

test('「単語帳 ◯冊」の入口は、全画面で中身を見て出す', () => {
  const files = ['src/screens', 'src/components']
    .flatMap((dir) => readdirSync(new URL(`../${dir}`, import.meta.url)).filter((name) => name.endsWith('.jsx')).map((name) => `${dir}/${name}`))
  const tiles = []
  const direct = []
  for (const path of files) {
    const source = read(path)
    if (source.includes('単語帳を選んで学ぶ。')) direct.push(path)
    for (const match of source.matchAll(/<WordBookTile\b/g)) {
      tiles.push(path)
      // 0冊のときに隠すのは ChooserTiles なので、入口は必ずその直接の子に置く。
      const before = source.slice(0, match.index)
      assert.ok(before.lastIndexOf('<ChooserTiles') > before.lastIndexOf('</ChooserTiles>'), `${path}: ChooserTiles の外にある`)
    }
  }
  assert.deepEqual(direct.sort(), ['src/components/ContentTop.jsx', 'src/screens/VocabLevels.jsx'])
  assert.equal(tiles.length, 14, tiles.join('\n'))
  assert.match(read('src/screens/VocabLevels.jsx'), /\{wordBookCount > 0 && \(\s*<ChooserTile/)
})

let vite
let browser
let page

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
    cacheDir: 'node_modules/.vite-word-book-tile-content-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
  // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === path) ?? path
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    const { createStarterLearningNotebook } = await import(moduleUrl('/src/lib/learningNotebook.js'))
    window.__tileTest = { store: useStore, starter: createStarterLearningNotebook }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

// 1冊目「マイ単語」に refs を入れ、2冊目は空のまま、画面を開く。
async function open(screen, refs) {
  await page.evaluate(([name, list]) => {
    const { store, starter } = window.__tileTest
    store.getState().navigate('portal')
    store.setState({ learningNotebook: starter() })
    const mine = store.getState().learningNotebook.sets[0].id
    if (list.length) store.getState().setNotebookSetRefs(mine, list, true)
    store.getState().createNotebookSet('空の単語帳')
    store.getState().navigate(name)
  }, [screen, refs])
  await page.waitForSelector(SCREENS[screen].ready, { timeout: 60_000 })
}

// 入口の段の形が違う代表：3つ→2つ（英単語）、2つ→1つ（文法）、1つ→なし（語源）、4つ→3つ（社会）。
const SCREENS = {
  vocabLevels: { ready: '[data-vocab-today]', tile: '[data-vocab-word-books-shortcut]', row: '[data-vocab-choosers]', ref: 'vocab:book', other: 'phrases:x', without: 2 },
  grammar: { ready: '[data-grammar-today]', tile: '[data-content-word-books="grammar"]', row: '[data-grammar-choosers]', ref: 'grammar:x', other: 'vocab:book', without: 1 },
  roots: { ready: '[data-etymology-today]', tile: '[data-content-word-books="etymology"]', row: '[data-etymology-choosers]', ref: 'etymology:x', other: 'vocab:book', without: 0 },
  socialHome: { ready: '[data-subject-diagnostic-entry]', tile: '[data-content-word-books]', row: null, ref: null, other: 'vocab:book', without: 3 },
}

test('画面：中身がなければ入口を出さず、あれば中身のある冊だけを数えて出す', async () => {
  for (const [screen, { tile, row, ref, other, without }] of Object.entries(SCREENS)) {
    await open(screen, [other])
    assert.equal(await page.locator(tile).count(), 0, `${screen}: 中身がないのに入口がある`)
    const count = row
      ? await page.locator(`${row} > button`).count()
      : await page.locator('[data-subject-diagnostic-entry]').first().evaluate((node) => node.parentElement.querySelectorAll(':scope > button').length)
    assert.equal(count, without, screen)
    if (row && !without) assert.equal(await page.locator(row).count(), 0, `${screen}: 空の段が残る`)
    const refs = ref ?? `${JSON.parse(await page.evaluate(async () => JSON.stringify((await import('/src/lib/learningNotebook.js')).NOTEBOOK_DOMAINS.map((d) => d.id)))).find((id) => /^social.*term/i.test(id))}:x`
    await open(screen, [refs])
    await page.waitForSelector(tile, { timeout: 30_000 })
    assert.match(await page.locator(tile).innerText(), /単語帳\s*1冊/, screen)
    assert.match(await page.locator(tile).getAttribute('aria-label'), /1冊$/, screen)
  }
})

test('画面：窓の中で最後の項目を外しても窓は残り、閉じると入口が消える', async () => {
  await open('roots', ['etymology:x'])
  const tile = '[data-content-word-books="etymology"]'
  await page.click(tile)
  await page.waitForSelector('[data-word-book-study-sheet]')
  await page.evaluate(() => {
    const state = window.__tileTest.store.getState()
    state.setNotebookSetRefs(state.learningNotebook.sets[0].id, ['etymology:x'], false)
  })
  assert.equal(await page.locator('[data-word-book-study-sheet]').count(), 1)
  await page.keyboard.press('Escape')
  await page.waitForFunction((selector) => !document.querySelector(selector), tile, { timeout: 10_000 })
})
