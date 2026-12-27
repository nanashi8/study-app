// 一覧を確認の見え方を、出入りしても・ページを読み直しても（アプリを閉じても）保つことの確認
// （依頼台帳 requests/2026-12-09-catalog-state-persist.json の all-list-screens-keep-state・reset-operations-give-result）。
// 一覧を確認のある全12画面を 375px の Chromium で開き、行を1つ隠して（左スワイプと同じキー操作）、一覧を動かし、
// 入口へ出て入り直したときと、ページを読み直したときに、隠した行・学習とテストの切替・中断した場所が残ることを確かめる。
// そのあと「一覧を再表示」を押すと隠した行が戻り、入り直してもその結果が保たれることを確かめる。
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
    window.__memoryTest = { store: useStore }
  })
}

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-catalog-memory-test',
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

const ROW = '[data-learning-record-item]'

// 入口を挟んで画面を新しく開く（履歴で戻るのではなく、もう一度開く）。
async function open(screen, params) {
  await page.evaluate(() => window.__memoryTest.store.getState().navigate('portal'))
  await page.waitForFunction(() => window.__memoryTest.store.getState().screen === 'portal')
  await page.evaluate(([name, screenParams]) => window.__memoryTest.store.getState().navigate(name, screenParams), [screen, params])
  await page.waitForFunction(() => {
    const main = document.querySelector('.study-app-content')
    return main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]') && document.querySelector('[data-learning-record-item]')
  }, null, { timeout: 30_000 })
}

// 一覧が動く欄。英単語と18教材の一覧は自分の欄、ほかは画面（main）が動く。
// 長文の準備は画面の中の欄（data-return-scroll）が動く。
const scrollerTop = () => page.evaluate(() => {
  const scroller = document.querySelector('[data-vocab-catalog-list], [data-learning-catalog-list]')
    ?? [...document.querySelectorAll('.study-app-content [data-return-scroll]')].find((area) => area.scrollHeight > area.clientHeight + 5)
    ?? document.querySelector('.study-app-content')
  return Math.round(scroller.scrollTop)
})

const rowIds = () => page.$$eval('[data-learning-record-item]', (rows) => rows.map((row) => row.getAttribute('data-learning-record-item')))

async function waitTop(expected, where) {
  try {
    await page.waitForFunction((top) => {
      const scroller = document.querySelector('[data-vocab-catalog-list], [data-learning-catalog-list]')
        ?? [...document.querySelectorAll('.study-app-content [data-return-scroll]')].find((area) => area.scrollHeight > area.clientHeight + 5)
        ?? document.querySelector('.study-app-content')
      return Math.abs(scroller.scrollTop - top) <= 2
    }, expected, { timeout: 4000 })
    return null
  } catch {
    return `${where}: 中断した場所が戻らない（期待 ${expected}・実際 ${await scrollerTop()}）`
  }
}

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

test('一覧を確認の全12画面で、隠した行・学習とテストの切替・中断した場所が、入り直しても読み直しても残り、「一覧を再表示」の結果も残る', async () => {
  const problems = []
  let checked = 0
  for (const [label, screen, params] of screens) {
    await open(screen, params)
    // 学習とテストの切替を「テスト」にする（ある画面だけ）。
    const testTab = await page.$('[data-vocab-catalog-activity-tab="test"], [data-learning-catalog-activity-tab="test"], [data-normal-learning-record-activity-tab="test"]')
    if (testTab) {
      await testTab.click()
      await page.waitForSelector(ROW)
    }
    // 先頭の行を隠す（左スワイプと同じ操作）。
    const [hidden] = await rowIds()
    await page.focus(`[data-learning-record-item="${hidden}"]`)
    await page.keyboard.press('ArrowLeft')
    await page.waitForFunction((id) => !document.querySelector(`[data-learning-record-item="${id}"]`), hidden)
    // 一覧を動かす（動かせる所まで）。
    await page.evaluate(() => {
      const scroller = document.querySelector('[data-vocab-catalog-list], [data-learning-catalog-list]')
        ?? [...document.querySelectorAll('.study-app-content [data-return-scroll]')].find((area) => area.scrollHeight > area.clientHeight + 5)
        ?? document.querySelector('.study-app-content')
      scroller.scrollTop = Math.min(600, scroller.scrollHeight - scroller.clientHeight)
    })
    await page.waitForTimeout(500)
    const top = await scrollerTop()
    if (top < 100) problems.push(`${label}: 一覧を動かせず中断した場所を確かめられない（${top}）`)

    const verify = async (where) => {
      const ids = await rowIds()
      if (ids.includes(hidden)) problems.push(`${label}（${where}）: 隠した行 ${hidden} が戻っている`)
      if (testTab) {
        const selected = await page.$('[aria-selected="true"][data-vocab-catalog-activity-tab="test"], [aria-selected="true"][data-learning-catalog-activity-tab="test"], [aria-selected="true"][data-normal-learning-record-activity-tab="test"]')
        if (!selected) problems.push(`${label}（${where}）: 学習とテストの切替がテストのまま残らない`)
      }
      const missed = await waitTop(top, `${label}（${where}）`)
      if (missed) problems.push(missed)
    }

    await open(screen, params)
    await verify('入り直したとき')
    await page.reload()
    await boot()
    await open(screen, params)
    await verify('読み直したとき')

    // 「一覧を再表示」を押すと隠した行が戻り、その結果が残る。
    // ボタンはしぼり込みの欄（画面下部の枠の上に開く欄）の中にあるので、要素を直接押す。
    await page.evaluate(() => document.querySelector('[aria-label="一覧を再表示"]').click())
    await page.waitForFunction((id) => document.querySelector(`[data-learning-record-item="${id}"]`), hidden, { timeout: 5000 })
      .catch(() => problems.push(`${label}: 「一覧を再表示」で隠した行が戻らない`))
    await page.waitForTimeout(400)
    await open(screen, params)
    if (!(await rowIds()).includes(hidden)) problems.push(`${label}: 「一覧を再表示」の結果が入り直したときに残らない`)
    checked += 1
  }
  assert.deepEqual(problems, [])
  assert.equal(checked, 12)
})

// 2026-12-27、機械が混んで画面の読み込みに2.5秒以上かかると、位置を戻す処理が画面の出る前にあきらめ、
// 一覧の先頭に戻っていた。画面の読み込みをわざと4秒遅らせて、それでも中断した場所へ戻ることを確かめる。
test('画面の読み込みに時間がかかっても、一覧の中断した場所へ戻る', async () => {
  const [label, screen, params] = screens.find(([, name]) => name === 'readingPrep')
  await open(screen, params)
  await page.evaluate(() => {
    const scroller = [...document.querySelectorAll('.study-app-content [data-return-scroll]')].find((area) => area.scrollHeight > area.clientHeight + 5)
      ?? document.querySelector('.study-app-content')
    scroller.scrollTop = Math.min(600, scroller.scrollHeight - scroller.clientHeight)
  })
  await page.waitForTimeout(500)
  const top = await scrollerTop()
  assert.ok(top >= 100, `一覧を動かせない（${top}）`)
  let delayed = 0
  const isScreenFile = (url) => url.pathname === '/src/screens/ReadingPrep.jsx'
  await page.route(isScreenFile, async (route) => {
    delayed += 1
    await new Promise((resolve) => setTimeout(resolve, 4000))
    await route.continue()
  })
  try {
    await page.reload()
    await boot()
    await open(screen, params)
    assert.equal(await waitTop(top, `${label}（読み込みが遅いとき）`), null)
    assert.ok(delayed > 0, '画面の読み込みを遅らせられていない')
  } finally {
    await page.unroute(isScreenFile)
  }
})
