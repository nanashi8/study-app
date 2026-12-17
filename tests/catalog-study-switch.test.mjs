// 一覧を確認で行を押すと暗記を開き、画面下部の「一覧｜暗記」で双方向に切り替えられることの確認
// （依頼台帳 requests/2026-12-09-catalog-detail-to-study.json）。
// 一覧を確認のある全12画面を 375px の Chromium で開き、2行目を押すとその行から暗記が始まること、暗記の画面の下部に
// 切替があること、「覚えた」で答えて「一覧」に戻ると答えた行が学習の一覧から隠れ、見ていたカードの行が画面に出ること、
// 一覧で「暗記」に切り替えると画面に見えている先頭の行から暗記が始まることを確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { PASSAGES } from '../src/data/passages.js'
import { BASIC_READING_PASSAGES } from '../src/data/basic-reading/index.js'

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

// ページを開き（読み直し）、ストアを使えるようにする。
async function boot() {
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    window.__studyTest = { store: useStore }
  })
}

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-catalog-study-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width: 375, height: 740 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  })
  // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await boot()
})

after(async () => {
  await browser?.close()
  await vite?.close()
})


// 入口を挟んで画面を新しく開く。
async function open(screen, params) {
  await page.evaluate(() => window.__studyTest.store.getState().navigate('portal'))
  await page.waitForFunction(() => window.__studyTest.store.getState().screen === 'portal')
  await page.evaluate(([name, screenParams]) => window.__studyTest.store.getState().navigate(name, screenParams), [screen, params])
  await waitRows()
}

const waitRows = () => page.waitForFunction(() => {
  const main = document.querySelector('.study-app-content')
  return main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]') && document.querySelector('[data-learning-record-item]')
}, null, { timeout: 30_000 })

const rowIds = () => page.$$eval('[data-learning-record-item]', (rows) => rows.map((row) => row.getAttribute('data-learning-record-item')))
const screenName = () => page.evaluate(() => window.__studyTest.store.getState().screen)
const cardId = async () => {
  await page.waitForSelector('[data-card-swipe-item]', { timeout: 30_000 })
  return page.$eval('[data-card-swipe-item]', (card) => card.getAttribute('data-card-swipe-item'))
}
// 下部の「一覧｜暗記」を押す。読み上げで「音声」が前に出ているときは、左の縦の切替で「一覧」を出してから押す。
async function pressSwitch(option) {
  const selector = `[data-catalog-study-switch-option="${option}"]`
  await page.waitForSelector(selector, { state: 'attached', timeout: 30_000 })
  if (!(await page.isVisible(selector))) await page.click('[data-study-dock-tab="list"]')
  await page.click(selector)
}
const inView = (id) => page.evaluate((itemId) => {
  const row = document.querySelector(`[data-learning-record-item="${CSS.escape(itemId)}"]`)
  if (!row) return false
  const rect = row.getBoundingClientRect()
  const dock = document.querySelector('[data-study-dock]')?.getBoundingClientRect().top ?? window.innerHeight
  return rect.top >= 0 && rect.bottom <= dock
}, id)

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

test('一覧を確認の全12画面で、行を押すとその行から暗記が始まり、下部の「一覧｜暗記」で双方向に切り替えられ、答えた行は一覧から隠れる', async () => {
  const problems = []
  let checked = 0
  for (const [label, screen, params] of screens) {
    await open(screen, params)
    if (!(await page.$('[data-catalog-study-switch="list"]'))) problems.push(`${label}: 一覧に「一覧｜暗記」の切替がない`)
    const [first, second, third] = await rowIds()
    // 2行目を押すと、その行から暗記が始まる。
    await page.click(`[data-learning-record-item="${second}"]`)
    const started = await cardId()
    if (started !== second) problems.push(`${label}: 押した行 ${second} ではなく ${started} から始まった`)
    if (!(await page.$('[data-catalog-study-switch="study"]'))) problems.push(`${label}: 暗記の画面の下部に切替がない（${await screenName()}）`)
    // 「覚えた」で答えると、次のカード（一覧の3行目）へ進む。
    await page.locator('button', { hasText: /^覚えた/ }).first().click()
    await page.waitForFunction((id) => document.querySelector('[data-card-swipe-item]')?.getAttribute('data-card-swipe-item') !== id, second)
    const looking = await cardId()
    if (looking !== third) problems.push(`${label}: 答えたあとのカードが一覧の次の行 ${third} ではなく ${looking}`)
    // 「一覧」へ戻ると、答えた行が隠れ、見ていたカードの行が画面に出る。
    await pressSwitch('list')
    await page.waitForFunction((name) => window.__studyTest.store.getState().screen === name, screen, { timeout: 30_000 })
    await waitRows()
    await page.waitForTimeout(400)
    const back = await rowIds()
    if (back.includes(second)) problems.push(`${label}: 暗記で答えた行 ${second} が一覧に残っている`)
    if (!back.includes(first)) problems.push(`${label}: 答えていない行 ${first} が消えた`)
    if (!(await inView(looking))) problems.push(`${label}: 見ていたカードの行 ${looking} が画面に出ていない`)
    // 一覧で「暗記」に切り替えると、画面に見えている先頭の行から始まる。
    const top = await page.evaluate(() => {
      const dock = document.querySelector('[data-study-dock]')?.getBoundingClientRect().top ?? window.innerHeight
      const row = [...document.querySelectorAll('[data-learning-record-item]')].find((item) => {
        const rect = item.getBoundingClientRect()
        return rect.bottom > 60 && rect.top < dock
      })
      return row?.getAttribute('data-learning-record-item')
    })
    await pressSwitch('study')
    const fromTop = await cardId()
    if (fromTop !== top) problems.push(`${label}: 「暗記」に切り替えたら見えている先頭の行 ${top} ではなく ${fromTop} から始まった`)
    await pressSwitch('list')
    await page.waitForFunction((name) => window.__studyTest.store.getState().screen === name, screen, { timeout: 30_000 })
    checked += 1
  }
  assert.deepEqual(problems, [])
  assert.equal(checked, 12)
})

test('切替でなく上部の「戻る」で一覧へ戻っても、暗記で答えた行は学習の一覧から隠れ、「一覧を再表示」で戻せる', async () => {
  await open('kotenGrammar', { view: 'list' })
  const [, second] = await rowIds()
  await page.click(`[data-learning-record-item="${second}"]`)
  assert.equal(await cardId(), second)
  await page.locator('button', { hasText: /^まだ/ }).first().click()
  await page.waitForFunction((id) => document.querySelector('[data-card-swipe-item]')?.getAttribute('data-card-swipe-item') !== id, second)
  await page.evaluate(() => window.__studyTest.store.getState().globalBack())
  await page.waitForFunction(() => window.__studyTest.store.getState().screen === 'kotenGrammar')
  await waitRows()
  assert.ok(!(await rowIds()).includes(second))
  await page.evaluate(() => document.querySelector('[aria-label="一覧を再表示"]').click())
  await page.waitForFunction((id) => document.querySelector(`[data-learning-record-item="${id}"]`), second)
})
