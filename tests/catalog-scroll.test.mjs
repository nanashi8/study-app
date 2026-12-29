// 一覧で確認のスクロールが重くカクついた原因の再発を止める（依頼台帳 requests/2026-12-09-catalog-scroll-jank.json）。
// 2026-12-09 に見つけた原因：
// (1) 動かしていない行にも transform: translate3d(0px,0,0) を付け、行ごとに描画の層を作っていた（Chromium で 32→10 枚、
//     iPhone の Safari は 3D の transform を付けた要素を必ず層にするので、表示中の80行と右下のボタンで160枚ほど）
// (2) 一覧の上に貼りつく件数の欄と画面下部の枠に背景のぼかし（backdrop-filter）を付け、スクロールのたびに下を描き直していた
// (3) 一番下で次の80行を一度に描き、スマホ相当の速さで 98〜302ms スクロールが止まっていた（20行ずつ描き足して 54〜83ms）
// (4) スクロールのたびに画面の中の欄を探して位置を読んでいた（書くときだけ読む）
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { PASSAGES } from '../src/data/passages.js'
import { BASIC_READING_PASSAGES } from '../src/data/basic-reading/index.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path) => readFileSync(new URL(path, new URL('..', import.meta.url)), 'utf8')

test('行を足すときは20行ずつ描き足し、スクロールのたびには位置を読まない', () => {
  for (const path of ['src/components/NormalLearningRecordList.jsx', 'src/screens/VocabDecks.jsx', 'src/components/LearningContentCatalog.jsx']) {
    const source = read(path)
    assert.match(source, /const drawnCount = useProgressiveCount\(visibleRows\.length\)/, path)
    assert.match(source, /\{visibleRows\.slice\(0, drawnCount\)\.map\(\(row\) =>/, path)
    assert.doesNotMatch(source, /style=\{\{ transform: `translate3d/, `${path}: 動かしていない行にも transform を付けている`)
  }
  assert.match(read('src/components/VocabularyHistoryRow.jsx'), /export const swipeStyle = \(offset, vertical = false\) => \(offset \? \{ transform:/)
  const shell = read('src/components/AppShell.jsx')
  assert.match(shell, /noteCatalogScroll\(current, params, readPlace\)/)
  assert.doesNotMatch(shell.slice(shell.indexOf('const note = () =>'), shell.indexOf('const note = () =>') + 200), /querySelectorAll/)
})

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
    cacheDir: 'node_modules/.vite-catalog-scroll-test',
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
    window.__scrollTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

const screens = [
  ['英単語・5級の一覧', 'vocabDecks', { levelId: '5', view: 'list' }],
  ['18教材の記録・英単語の一覧', 'myLearning', { view: 'catalog', contentId: 'vocab', catalogView: 'all' }],
  ['熟語と構文', 'phrases', { view: 'list' }],
  ['古典単語', 'kotenList', { view: 'list' }],
  ['古典文法', 'kotenGrammar', { view: 'list' }],
  ['古典常識', 'kotenCulture', { view: 'list' }],
  ['漢文・漢語', 'kanbunCatalog', { domain: 'vocab', view: 'list' }],
  ['社会の重要語句', 'socialHome', { view: 'list' }],
  ['理科の重要語句', 'scienceHome', { view: 'list' }],
  ['語源', 'roots', { view: 'list' }],
  ['長文の準備', 'readingPrep', { passageId: PASSAGES[0].id, view: 'list' }],
  ['基礎長文の準備', 'basicReadingPrep', { passageId: BASIC_READING_PASSAGES[0].id, view: 'list' }],
]

test('一覧を確認の全12画面で、動かしていない行に transform がなく、一覧の上と画面下部にぼかしがない', async () => {
  const problems = []
  let checked = 0
  for (const [label, screen, params] of screens) {
    await page.evaluate(() => window.__scrollTest.store.getState().navigate('portal'))
    await page.evaluate(([name, screenParams]) => window.__scrollTest.store.getState().navigate(name, screenParams), [screen, params])
    await page.waitForSelector('[data-learning-record-item]', { timeout: 30_000 })
    await page.waitForTimeout(400)
    const found = await page.evaluate(() => {
      const moved = [...document.querySelectorAll('[data-learning-record-item], [data-learning-record-actions]')]
        .filter((element) => getComputedStyle(element).transform !== 'none').length
      const blurred = [...document.querySelectorAll('[data-study-dock], [data-normal-learning-record-sticky]')]
        .filter((element) => {
          const style = getComputedStyle(element)
          return (style.backdropFilter && style.backdropFilter !== 'none') || (style.webkitBackdropFilter && style.webkitBackdropFilter !== 'none')
        }).length
      return { rows: document.querySelectorAll('[data-learning-record-item]').length, moved, blurred }
    })
    if (found.moved) problems.push(`${label}: 動かしていない ${found.moved} 行（全${found.rows}行）に transform がある`)
    if (found.blurred) problems.push(`${label}: 一覧の上か画面下部に背景のぼかしがある`)
    checked += 1
  }
  assert.deepEqual(problems, [])
  assert.equal(checked, 12)
})
