// 国語辞書の依頼（requests/2026-12-12-kokugo-dictionary.json）の画面を、375px の Chromium で代表だけ確かめる。
// 全見出しの中身・行き先は tests/kokugo-dictionary.test.mjs がデータで全件確かめる。
// ここでは 国語アプリのホーム → 国語辞書、かな・カタカナで引く、教材の絞り込み、詳しい欄、暗記へ進んで戻る、
// 現代文の項目はルールの一覧へ進む、を見る。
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
    return window.__dictTest?.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]')
  }, screen, { timeout: 30_000 })
  await settle()
}

async function search(text) {
  await page.locator('[data-kokugo-dictionary-input]').fill(text)
  await settle()
}

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-kokugo-dictionary-test',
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

test('国語アプリのホームから国語辞書を開き、かな・カタカナで引いて絞り込み、詳しい欄から暗記へ進んで戻れる', async () => {
  await page.evaluate(() => window.__dictTest.store.getState().navigate('kokugoHome'))
  await waitScreen('kokugoHome')
  await page.locator('[data-kokugo-entry="dictionary"]').click()
  await waitScreen('kokugoDictionary')
  assert.match(await page.locator('header h1').innerText(), /国語辞書/)

  // カタカナの語はひらがなでも引ける。
  await search('ぱらだいむ')
  const first = page.locator('[data-kokugo-dictionary-entry]').first()
  assert.equal(await first.getAttribute('data-kokugo-dictionary-entry'), 'abstract:ab-パラダイム')

  // 読みで引くと、漢字の書き・抽象語句などの「謙虚」が並び、古文の絞り込みでは消える。
  await search('けんきょ')
  const ids = await page.locator('[data-kokugo-dictionary-entry]').evaluateAll((rows) => rows.map((row) => row.dataset.kokugoDictionaryEntry))
  assert.ok(ids.includes('kanjiWrite:kw-謙虚'), ids.join(' '))
  await page.locator('[data-kokugo-dictionary-tab="koten"]').click()
  await settle()
  assert.equal(await page.locator('[data-kokugo-dictionary-entry^="kanjiWrite:"]').count(), 0)
  await page.locator('[data-kokugo-dictionary-tab="all"]').click()

  // 古文単語を開くと、意味・例文の欄と暗記・テスト・単語帳のボタンがある。
  await search('あはれなり')
  await page.locator('[data-kokugo-dictionary-entry="kotenWord:k001"]').click()
  const detail = page.locator('[data-kokugo-dictionary-detail="kotenWord:k001"]')
  await detail.waitFor()
  assert.match(await detail.innerText(), /しみじみと心打たれる/)
  assert.equal(await page.locator('[data-kokugo-dictionary-go="quiz"]').count(), 1)
  assert.equal(await page.locator('[data-word-book-button="kotenVocab"]').count(), 1)
  await page.locator('[data-kokugo-dictionary-go="study"]').click()
  await waitScreen('kotenStudy')
  assert.deepEqual(await page.evaluate(() => window.__dictTest.store.getState().params.ids), ['k001'])

  // 戻ると、引いていた語のまま辞書に戻る。
  await page.evaluate(() => window.__dictTest.store.getState().back())
  await waitScreen('kokugoDictionary')
  assert.equal(await page.locator('[data-kokugo-dictionary-input]').inputValue(), 'あはれなり')
})

test('現代文の読み方のルールは、詳しい欄からルールの一覧へ進む', async () => {
  await page.evaluate(() => window.__dictTest.store.getState().navigate('kokugoDictionary'))
  await waitScreen('kokugoDictionary')
  await search('答えの根拠は')
  await page.locator('[data-kokugo-dictionary-entry="gendaiRule:basis-in-text"]').click()
  await page.locator('[data-kokugo-dictionary-detail="gendaiRule:basis-in-text"]').waitFor()
  assert.equal(await page.locator('[data-kokugo-dictionary-go="study"]').count(), 0)
  await page.locator('[data-kokugo-dictionary-go="open"]').click()
  await waitScreen('gendaiRules')
})

// 2026-12-12 の依頼（requests/2026-12-12-kokugo-dictionary-reading-reference.json）：読解の資料。
test('読解の資料：テーマ別に抽象語句を一覧し、テーマの資料と本文での使われ方を見て、用例から本文へ進む', async () => {
  await page.evaluate(() => window.__dictTest.store.getState().navigate('kokugoHome'))
  await waitScreen('kokugoHome')
  await page.evaluate(() => window.__dictTest.store.getState().navigate('kokugoDictionary'))
  await waitScreen('kokugoDictionary')
  assert.equal(await page.locator('[data-kokugo-dictionary-theme-entry]').count(), 12)

  // 「近代・歴史・時間」のテーマを開くと、テーマの資料と、そのテーマの抽象語句だけが並ぶ。
  await page.locator('[data-kokugo-dictionary-theme-entry="modern"]').click()
  await settle()
  assert.equal(await page.locator('[data-kokugo-dictionary-theme-filter="modern"]').count(), 1)
  assert.match(await page.locator('[data-kokugo-dictionary-theme="modern"]').innerText(), /対立の軸[\s\S]*近代 ⇔ 前近代[\s\S]*読むときの着眼点/)
  const rows = await page.locator('[data-kokugo-dictionary-entry]').evaluateAll((items) => items.map((item) => item.dataset.kokugoDictionaryEntry))
  assert.ok(rows.includes('abstract:ab-近代'), rows.join(' '))
  assert.ok(rows.every((id) => id.startsWith('abstract:')))

  // 抽象語句「記憶」：テーマの資料と、現代文の本文での使われ方。用例を押すとその本文を開く。
  await page.locator('[data-kokugo-dictionary-theme-filter] button').click()
  await search('記憶')
  await page.locator('[data-kokugo-dictionary-entry="abstract:ab-記憶"]').click()
  await page.locator('[data-kokugo-dictionary-detail="abstract:ab-記憶"]').waitFor()
  assert.equal(await page.locator('[data-kokugo-dictionary-theme="self"]').count(), 1)
  const usage = page.locator('[data-kokugo-dictionary-usage]').first()
  assert.match(await usage.innerText(), /記録と記憶/)
  await usage.click()
  await waitScreen('gendaiLesson')
  assert.equal(await page.evaluate(() => window.__dictTest.store.getState().params.passageId), 'gd_kiroku')
  await page.evaluate(() => window.__dictTest.store.getState().back())
  await waitScreen('kokugoDictionary')
  assert.equal(await page.locator('[data-kokugo-dictionary-input]').inputValue(), '記憶')

  // 古文単語「かばかり」の用例は『徒然草』の文で、押すとその文の位置で名作を開く。
  await search('かばかり')
  await page.locator('[data-kokugo-dictionary-entry="kotenWord:k414"]').click()
  const kotenUsage = page.locator('[data-kokugo-dictionary-usage]').first()
  await kotenUsage.waitFor()
  assert.match(await kotenUsage.innerText(), /徒然草/)
  await kotenUsage.click()
  await waitScreen('literatureReader')
  assert.deepEqual(
    await page.evaluate(() => { const { workId, sentence } = window.__dictTest.store.getState().params; return { workId, sentence } }),
    { workId: 'lit_ja_tsurezure_ishimizu', sentence: 1 },
  )
  await page.evaluate(() => window.__dictTest.store.getState().back())
  await waitScreen('kokugoDictionary')

  // 現代文の本文の項目には、要旨・対比の軸・本文に出てくる語があり、語を押すとその項目へ移る。
  await search('雨の名前')
  await page.locator('[data-kokugo-dictionary-entry="gendaiPassage:gd_ct_ame"]').click()
  const detail = page.locator('[data-kokugo-dictionary-detail="gendaiPassage:gd_ct_ame"]')
  await detail.waitFor()
  assert.match(await detail.innerText(), /要旨[\s\S]*対比の軸[\s\S]*本文に出てくる語/)
  await page.locator('[data-kokugo-dictionary-keyword="kotowaza:kt-狐の嫁入り"]').click()
  await page.locator('[data-kokugo-dictionary-detail="kotowaza:kt-狐の嫁入り"]').waitFor()
})
