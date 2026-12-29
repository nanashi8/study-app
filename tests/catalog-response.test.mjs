// 一覧で表示の操作の反応が悪かった原因の再発を止める（依頼台帳 requests/2026-12-09-catalog-response.json）。
// 2026-12-09、記録がたまった状態（全記録が約7MB）で測ると、次の2つが反応を遅らせていた。
// (1) 保存の仕組み（zustand の persist）が、記録と関係のない状態（画面の移動・一覧のしぼり込み・学習とテストの切替など）が
//     変わるたびに全記録を文字にして書き直していた → 項目ごとに前と同じ物なら書かない
// (2) 記録したときの書き込みが、押した操作の中でそのまま走り、画面が変わるのを待たせていた → 描いた直後に回す
// （スマホ相当の速さ・React 本番用で、記録して隠す 8〜109ms → 7〜107ms のうち多くの画面で十数ms、一覧へ戻る 135〜279ms → 71〜255ms）
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { sameStoredValue } from '../src/lib/appStorage.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

test('保存する記録の項目が前と同じ物なら、同じとみなして書かない（項目が1つでも変われば書く）', () => {
  const srs = { a: 1 }
  const settings = { x: 1 }
  assert.ok(sameStoredValue({ state: { srs, settings }, version: 11 }, { state: { srs, settings }, version: 11 }))
  assert.ok(!sameStoredValue({ state: { srs, settings }, version: 11 }, { state: { srs: { a: 1 }, settings }, version: 11 }))
  assert.ok(!sameStoredValue({ state: { srs, settings }, version: 11 }, { state: { srs, settings }, version: 12 }))
  assert.ok(!sameStoredValue({ state: { srs }, version: 11 }, { state: { srs, settings }, version: 11 }))
  assert.ok(sameStoredValue('1', '1'))
  assert.ok(!sameStoredValue({ entries: {} }, { entries: {} }))
  const source = readFileSync(new URL('../src/lib/appStorage.js', import.meta.url), 'utf8')
  assert.match(source, /raf\(\(\) => later\(runFlush, 0\)\)/, '記録の書き込みは、描いた直後に回す')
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
    cacheDir: 'node_modules/.vite-catalog-response-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  // 学習の記録の保存先（IndexedDB の eigo-quest）へ書いた回数を数える。
  await context.addInitScript(() => {
    window.__puts = []
    const put = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function (value, key) {
      if (key === 'eigo-quest') window.__puts.push({ at: performance.now() })
      return put.call(this, value, key)
    }
  })
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource').map((entry) => entry.name).find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    window.__respTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

// 記録するキー。国語の一覧は縦書きなので、行を上へ払う（↑）のが「覚えた」（requests/2026-12-29-kokugo-all-vertical.json）。
const rememberKey = () => page.evaluate(() => (document.querySelector('.study-app-content [data-vertical-scroll]') ? 'ArrowUp' : 'ArrowLeft'))

test('画面の移動・一覧の切替では学習の記録を書かず、記録したときは描いたあとに1回だけ書く', async () => {
  const puts = () => page.evaluate(() => window.__puts.length)
  // 起動したあと最初に状態が変わったときに1回だけ書く（読み戻した記録と同じ物か見分けられないため、アプリを開くたびに1回）。
  // その1回を済ませてから数える。
  await page.evaluate(() => window.__respTest.store.getState().navigate('portal'))
  await page.waitForFunction(() => window.__puts.length > 0, null, { timeout: 10_000 })
  await page.waitForTimeout(500)
  // 画面の移動と、一覧の学習とテストの切替・しぼり込みの欄の開閉。
  const start = await puts()
  for (const [screen, params] of [['kotenList', { view: 'list' }], ['portal', {}], ['vocabDecks', { levelId: '5', view: 'list' }], ['portal', {}], ['kotenList', { view: 'list' }]]) {
    await page.evaluate(([name, screenParams]) => window.__respTest.store.getState().navigate(name, screenParams), [screen, params])
    await page.waitForTimeout(300)
  }
  await page.waitForSelector('[data-learning-record-item]')
  await page.click('[data-normal-learning-record-activity-tab="test"]')
  await page.click('[data-normal-learning-record-activity-tab="memory"]')
  await page.evaluate(() => [...document.querySelectorAll('[data-catalog-dock] button')].find((button) => /しぼり込み/.test(button.innerText))?.click())
  await page.waitForTimeout(300)
  await page.evaluate(() => document.querySelector('[data-catalog-sheet-close]')?.click())
  await page.waitForTimeout(500)
  assert.equal(await puts() - start, 0, '記録を変えていないのに学習の記録を書いた')

  // 1行を記録すると、1回だけ、押した操作の画面を描いたあとに書く。
  const id = await page.$eval('[data-learning-record-item]', (row) => row.getAttribute('data-learning-record-item'))
  await page.focus(`[data-learning-record-item="${id}"]`)
  const key = await rememberKey()
  const pressed = await page.evaluate(() => performance.now())
  await page.keyboard.press(key)
  await page.waitForTimeout(800)
  const written = await page.evaluate((from) => window.__puts.filter((entry) => entry.at > from), pressed)
  assert.equal(written.length, 1, `記録1回で ${written.length} 回書いた`)
})
