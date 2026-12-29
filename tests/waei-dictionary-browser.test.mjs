// 和英辞書の依頼（requests/2026-12-25-waei-dictionary.json）の画面を、375px の Chromium で代表だけ確かめる。
// 全見出しの中身・並び・読みは tests/waei-dictionary.test.mjs がデータで全件確かめる。
// ここでは 英語のホーム・メニュー → 和英辞書、五十音で開く、漢字・かなで引く、残りの英語を開く、
// 単語のカード・熟語のカード・使い分けカードを開いて同じ見え方に戻る、を見る。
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
    return window.__dictTest?.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中')
  }, screen, { timeout: 30_000 })
  await settle()
}

async function search(text) {
  await page.locator('[data-waei-input]').fill(text)
  await settle()
}

const entryIds = () => page.locator('[data-waei-entry]').evaluateAll((rows) => rows.map((row) => row.dataset.waeiEntry))
const state = (key) => page.evaluate((name) => window.__dictTest.store.getState()[name], key)
const back = () => page.evaluate(() => window.__dictTest.store.getState().back())

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-waei-dictionary-test',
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
    window.__dictTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

test('英語のホームから和英辞書を開き、五十音の行とかなで見出しを開ける', async () => {
  await page.evaluate(() => window.__dictTest.store.getState().navigate('home'))
  await waitScreen('home')
  await page.getByText('和英辞書', { exact: true }).click()
  await waitScreen('waeiDictionary')
  assert.match(await page.locator('header h1').innerText(), /和英辞書/)

  // はじめは「あ」。行を押すとその行の最初のかな、かなを押すとそのかなの見出しに変わる。
  assert.equal(await page.locator('[data-waei-row]').count(), 10)
  assert.ok((await entryIds())[0].split('|')[1].startsWith('あ'))
  await page.locator('[data-waei-row="ま"]').click()
  await page.locator('[data-waei-kana="も"]').click()
  await settle()
  assert.ok((await entryIds()).every((id) => /[|][〜…]*も|^[〜…]*[もモ]/u.test(id)))

  // 横にはみ出さない。
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
})

test('漢字でもかなでも引け、残りの英語を開き、単語のカードから同じ見え方に戻る', async () => {
  await search('影響')
  const kanji = await entryIds()
  assert.equal(kanji[0], '影響|えいきょう')
  await search('えいきょう')
  assert.deepEqual(await entryIds(), kanji)
  assert.equal(await page.locator('[data-waei-entry]').first().locator('[data-waei-item]').first().getAttribute('data-waei-item'), 'word:influence')

  // ぴったり合う見出しは、押さなくても全部の英語と使い分けが読める（妨げるの17語）。
  await search('妨げる')
  const card = page.locator('[data-waei-entry="妨げる|さまたげる"]')
  const all = await card.locator('[data-waei-item]').count()
  assert.equal(all, 17)
  assert.equal(await card.locator('[data-waei-more]').count(), 0)
  const notes = await card.locator('[data-waei-note]').evaluateAll((rows) => rows.map((row) => ({
    text: row.innerText.trim(), cut: row.scrollWidth > row.clientWidth + 1 || row.getBoundingClientRect().height < 12,
  })))
  assert.equal(notes.length, 17)
  assert.equal(new Set(notes.map((note) => note.text)).size, 17)
  assert.deepEqual(notes.filter((note) => !note.text || note.cut), [])

  await card.locator('[data-waei-item="word:prevent"] button').last().click()
  await waitScreen('wordDetail')
  assert.equal((await state('params')).id, 'prevent')
  await back()
  await waitScreen('waeiDictionary')
  assert.equal(await page.locator('[data-waei-input]').inputValue(), '妨げる')
  assert.equal(await card.locator('[data-waei-item]').count(), all)

  // 一部だけ合う見出しは5件まで出し、「ほかN件を見る」で残りの使い分けも開く。
  await search('さまたげ')
  assert.equal(await card.locator('[data-waei-note]').count(), 5)
  await card.locator('[data-waei-more]').click()
  await settle()
  assert.equal(await card.locator('[data-waei-note]').count(), all)

  // 五十音の一覧でも、英語が2つ以上並ぶ見出しは、見えている行の全部に使い分けが出る。
  await search('')
  const missing = await page.locator('[data-waei-entry]').evaluateAll((entries) => entries.filter((entry) => {
    const items = entry.querySelectorAll('[data-waei-item]').length
    return items > 1 && entry.querySelectorAll('[data-waei-note]').length !== items
  }).map((entry) => entry.dataset.waeiEntry))
  assert.deepEqual(missing, [])

  await search('ぴゃぴゃぴゃ')
  assert.equal(await page.locator('[data-waei-empty]').count(), 1)
})

// requests/2026-12-29-waei-fukusuu-multiple.json
test('複数のは multiple と more than one が並び、more than one を押すと構文のカードが開く', async () => {
  await search('複数の')
  const card = page.locator('[data-waei-entry="複数の|ふくすうの"]')
  assert.match(await card.innerText(), /multiple/)
  assert.match(await card.innerText(), /more than one/)
  assert.doesNotMatch(await card.innerText(), /applicant/)
  if (process.env.WAEI_SHOT) await page.screenshot({ path: process.env.WAEI_SHOT })
  await card.locator('[data-waei-item="phrase:curr_syn_gr_more_1_agree_02"] button').last().click()
  await page.locator('[data-waei-study-phrase]').waitFor()
  await page.evaluate(() => window.__dictTest.store.getState().navigate('home'))
  await waitScreen('home')
  await page.evaluate(() => window.__dictTest.store.getState().navigate('waeiDictionary'))
  await waitScreen('waeiDictionary')
})

test('熟語はカードを開いて暗記へ進め、使い分けカードの語から戻るとカードが開いたまま', async () => {
  await search('みる')
  const card = page.locator('[data-waei-entry="見る|みる"]')
  await card.locator('[data-waei-item^="phrase:"] button').last().click()
  await page.locator('[data-waei-study-phrase]').click()
  await waitScreen('phraseStudy')
  await back()
  await waitScreen('waeiDictionary')
  assert.equal(await page.locator('[data-waei-input]').inputValue(), 'みる')

  await card.locator('[data-waei-guides]').click()
  const title = page.getByText('「見る」の使い分け')
  await title.waitFor()
  await page.locator('[data-usage-guide] button', { hasText: 'watch' }).first().click()
  await waitScreen('wordDetail')
  await back()
  await waitScreen('waeiDictionary')
  assert.equal(await title.count(), 1)
})

test('メニューの行から和英辞書を開ける', async () => {
  await page.evaluate(() => window.__dictTest.store.getState().navigate('home'))
  await waitScreen('home')
  await page.getByRole('button', { name: 'メニューを開く' }).click()
  await page.locator('[data-app-menu-panel] [data-menu-item]', { hasText: '和英辞書' }).click()
  await waitScreen('waeiDictionary')
})
