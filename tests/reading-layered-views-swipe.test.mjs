// 英語の長文の4段を、実際のブラウザで指で払って行き来する（requests/2026-12-07-reading-layered-views.json の swipe-real-browser）。
// 2026-12-07 利用者：右にスワイプすると画面がかわり…（指を右から左へ払うと次の段、左から右で前の段）。
// 4つの画面（受験長文・ロングリーディング・基礎長文・名作の英語）を開発版で開き、本文を指でなでて①→④→①と移ることと、
// ②で語を押すとその語の真下に意味が出ること、熟語の中の語を押すと熟語の意味だけが出ることを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SCREENS = [
  { name: '受験長文', screen: 'reader', params: { passageId: 'p_1_choice_architecture' } },
  { name: 'ロングリーディング', screen: 'reader', params: { passageId: 'p_ext_1000_civic_decisions' } },
  { name: '基礎長文', screen: 'basicReadingLesson', params: { passageId: 'br2_food_waste' } },
  { name: '名作の英語', screen: 'literatureReader', params: { workId: 'lit_en_alice_rabbit_hole' } },
]
const ORDER = ['words', 'literal', 'svoc', 'japanese']

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

async function openDevBrowser() {
  const { createServer } = await import('vite')
  const { chromium } = await import('playwright')
  const port = await freePort()
  const vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-reading-layered-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const browser = await chromium.launch()
  return { vite, browser, base: `http://127.0.0.1:${port}/` }
}

// 本文の上を指で横へなでる。dx が負なら右から左（次の段）。
async function swipe(page, cdp, dx) {
  const region = page.locator('[data-reading-swipe-region]').first()
  let box = await region.boundingBox()
  // 本文の頭が画面の下の方にあるときは、本文が見えるところまで送る（上に留まる段の切り替えに指を置かない）。
  if (box.y > 400) {
    await page.mouse.move(187, 300)
    await page.mouse.wheel(0, box.y - 250)
    await page.waitForTimeout(200)
    box = await region.boundingBox()
  }
  const y = Math.round(Math.max(Math.min(box.y + 120, 600), 260))
  const x0 = Math.round(box.x + box.width / 2 - dx / 2)
  const point = (x) => [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }]
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(x0) })
  for (let step = 1; step <= 8; step += 1) {
    await page.waitForTimeout(16)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(x0 + Math.round((dx * step) / 8)) })
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForTimeout(150)
}

const currentView = (page) => page.locator('[data-reading-steps]').first().getAttribute('data-reading-steps')

test('4つの画面で、本文を指で払うと②→③→④→⑤→⑥と移り、逆へ払うと②へ戻る', { timeout: 240_000 }, async () => {
  const { vite, browser, base } = await openDevBrowser()
  try {
    const context = await browser.newContext({ viewport: { width: 375, height: 760 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
    await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
    const page = await context.newPage()
    const cdp = await context.newCDPSession(page)
    await page.goto(base)
    await page.waitForSelector('.study-app-content', { timeout: 60_000 })
    await page.waitForTimeout(1500)

    for (const { name, screen, params } of SCREENS) {
      await page.evaluate(async ([to, args]) => {
        const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
          .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
        const { useStore } = await import(moduleUrl)
        useStore.getState().navigate(to, args)
      }, [screen, { ...params, readingView: 'words' }])
      await page.waitForSelector('[data-reading-swipe-region]', { timeout: 30_000 })
      await page.locator('[data-reading-swipe-region]').first().evaluate((element) => element.scrollIntoView({ block: 'start' }))
      await page.waitForTimeout(200)
      assert.equal(await currentView(page), 'words', `${name}：②語句から始める`)

      // ②：語を押すと、その語の真下に意味が出る（5語を含む英文の単語確認と同じ形。requests/2026-12-15-reading-words-inline-gloss.json）。
      // ほかの語を押しても前の語の意味は残り、もう一度押すと閉じる。下の意味のカード（詳しく・単語帳）も最後に押した語のぶん出る。
      const words = page.locator('[data-reading-sentence="1"] [data-reading-word]')
      const first = words.nth(0)
      const second = words.nth(2)
      await first.click()
      await page.waitForSelector('[data-reading-word-gloss]', { timeout: 5_000 })
      assert.equal(await first.getAttribute('aria-expanded'), 'true', `${name}：押した語が開く`)
      assert.ok((await first.locator('[data-reading-word-gloss]').textContent()).trim(), `${name}：語の下の意味`)
      const box = await first.evaluate((node) => {
        const [word, gloss] = node.children
        const a = word.getBoundingClientRect()
        const b = gloss.getBoundingClientRect()
        return { below: b.top >= a.bottom - 1, overlap: b.left < a.right && b.right > a.left }
      })
      assert.ok(box.below && box.overlap, `${name}：意味が語の真下にある ${JSON.stringify(box)}`)
      await page.waitForSelector('[data-reading-word-card]', { timeout: 5_000 })
      assert.ok((await page.locator('[data-reading-word-meaning]').first().textContent()).trim(), `${name}：カードの意味`)
      await second.click()
      assert.equal(await page.locator('[data-reading-word-gloss]').count(), 2, `${name}：前に開いた語の意味が残る`)
      await second.click()
      await first.click()
      assert.equal(await page.locator('[data-reading-word-gloss]').count(), 0, `${name}：もう一度押すと閉じる`)
      assert.equal(await page.locator('[data-reading-word-card]').count(), 0, `${name}：閉じた語のカードも閉じる`)
      await first.click()
      await page.getByRole('button', { name: '意味を閉じる' }).click()
      assert.equal(await page.locator('[data-reading-word-card]').count(), 0)
      // 段を移ると開いた意味は閉じる（下の払う確かめで③へ移る）。

      const seen = []
      for (let i = 0; i < 4; i += 1) {
        await swipe(page, cdp, -180)
        seen.push(await currentView(page))
      }
      // 2026-12-07 から段は6つ（①準備〜⑥問題）。②から右から左へ4回払うと⑥で止まる。
      assert.deepEqual(seen, ['literal', 'svoc', 'japanese', 'check'], `${name}：右から左へ払う`)
      // 段ごとの中身：⑤は日本語訳、③④は直訳、④は下線。
      await page.click('[data-reading-step-tab="japanese"]')
      assert.ok(await page.locator('[data-sentence-translation]').count() > 0, `${name}：⑤の訳`)
      await page.click('[data-reading-step-tab="check"]')
      const back = []
      for (let i = 0; i < 4; i += 1) {
        await swipe(page, cdp, 180)
        back.push(await currentView(page))
        if (back.at(-1) === 'literal') assert.ok(await page.locator('[data-reading-literal-phrase]').count() > 0, `${name}：③の直訳`)
        if (back.at(-1) === 'svoc') assert.ok(await page.locator('[data-reading-svoc]').count() > 0, `${name}：④の下線`)
      }
      assert.deepEqual(back, ['japanese', 'svoc', 'literal', 'words'], `${name}：左から右へ払う`)
      assert.equal(await page.locator('[data-reading-step-tab][aria-selected="true"]').first().getAttribute('data-reading-step-tab'), 'words')
    }

    // 熟語の中の語を押すと、熟語の意味だけを出す（受験長文の carry out）。
    await page.evaluate(async () => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      useStore.getState().navigate('reader', { passageId: 'p_1_choice_architecture', readingView: 'words' })
    })
    await page.waitForSelector('[data-reading-swipe-region]', { timeout: 30_000 })
    const out = page.locator('[data-reading-sentence] [data-reading-word]', { hasText: /^out$/ }).first()
    await out.scrollIntoViewIfNeeded()
    await out.click()
    await page.waitForSelector('[data-reading-phrase-card]', { timeout: 5_000 })
    assert.match(await page.locator('[data-reading-word-card]').first().textContent(), /carry out/)
    // 押した out の真下には、熟語 carry out の意味が出る。
    const phraseMeaning = (await page.locator('[data-reading-phrase-card]').locator('xpath=..').locator('[data-reading-word-meaning]').textContent()).trim()
    // 開くと語の文字に意味が足されて hasText で選び直せないので、開いた語（aria-expanded）から読む。
    const opened = page.locator('[data-reading-word][aria-expanded="true"]')
    assert.equal(await opened.count(), 1)
    assert.match(await opened.locator(':scope > span').first().textContent(), /^out$/)
    assert.equal((await opened.locator('[data-reading-word-gloss]').textContent()).trim(), phraseMeaning)
  } finally {
    await browser.close()
    await vite.close()
  }
})
