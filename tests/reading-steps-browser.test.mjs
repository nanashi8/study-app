// 英語の長文の本文の欄を上下に広げた（requests/2026-12-07-reading-scroll-taller.json の taller-in-browser）。
// 2026-12-07 利用者：スクロール部分が狭いので工夫して上下に広げなさい。
// 375×812 の Chromium で4つの画面を開き、本文の欄の高さが前（ロングリーディング327px・受験長文411px・基礎長文493px・名作561px）より
// 広く、どの画面も560px以上あること、指で払って①〜⑥を行き来できること、どの段も横にはみ出さないことを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const STEPS = ['prep', 'words', 'literal', 'svoc', 'japanese', 'check']
const SCREENS = [
  { name: '受験長文', screen: 'reader', params: { passageId: 'p_1_choice_architecture' }, before: 411 },
  { name: 'ロングリーディング', screen: 'reader', params: { passageId: 'p_ext_1000_civic_decisions' }, before: 327 },
  { name: '基礎長文', screen: 'basicReadingLesson', params: { passageId: 'br2_food_waste' }, before: 493 },
  { name: '名作の英語', screen: 'literatureReader', params: { workId: 'lit_en_alice_rabbit_hole' }, before: 561 },
]

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

async function swipe(page, cdp, dx) {
  const box = await page.locator('[data-reading-swipe-region]').first().boundingBox()
  const scroller = await page.locator('[data-reading-steps] > [data-return-scroll]').first().boundingBox()
  const y = Math.round(scroller.y + Math.min(200, scroller.height / 2))
  const x0 = Math.round(box.x + box.width / 2 - dx / 2)
  const point = (x) => [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }]
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(x0) })
  for (let step = 1; step <= 8; step += 1) {
    await page.waitForTimeout(16)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(x0 + Math.round((dx * step) / 8)) })
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForTimeout(200)
}

const currentStep = (page) => page.locator('[data-reading-steps]').first().getAttribute('data-reading-steps')

test('4つの画面で本文の欄が広がり、読み上げ中も縮まず、指で払って①〜⑥を行き来でき、どの段も横にはみ出さない', { timeout: 300_000 }, async () => {
  const { createServer } = await import('vite')
  const { chromium } = await import('playwright')
  const port = await freePort()
  const vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-reading-steps-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const base = `http://127.0.0.1:${port}/`
  const browser = await chromium.launch()
  try {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
    await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
    const page = await context.newPage()
    const cdp = await context.newCDPSession(page)
    await page.goto(base)
    await page.waitForSelector('.study-app-content', { timeout: 60_000 })
    await page.waitForTimeout(1500)
    const problems = []

    for (const { name, screen, params, before } of SCREENS) {
      await page.evaluate(async ([to, args]) => {
        const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
          .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
        const { useStore } = await import(moduleUrl)
        useStore.getState().navigate(to, args)
      }, [screen, { ...params, readingView: 'prep' }])
      await page.waitForSelector('[data-reading-steps="prep"]', { timeout: 30_000 })
      await page.waitForTimeout(300)

      // 高さは本文を読む②の段で測る（①は準備の単語帳ボタンのため、画面下部に単語帳の枠が重なる）。
      await page.click('[data-reading-step-tab="words"]')
      await page.waitForTimeout(200)
      const height = await page.locator('[data-reading-steps] > [data-return-scroll]').first().evaluate((node) => node.getBoundingClientRect().height)
      await page.click('[data-reading-step-tab="prep"]')
      await page.waitForTimeout(200)
      if (!(height > before && height >= 560)) problems.push(`${name}：本文の欄が${Math.round(height)}px（前は${before}px）`)
      // 下部のコントロールは画面の中に収まる。
      const bar = await page.locator('[data-reading-step-bar]').first().boundingBox()
      if (bar.y + bar.height > 812 + 1) problems.push(`${name}：下部のコントロールが画面の外へ出る`)

      const seen = []
      for (let i = 0; i < 6; i += 1) {
        const step = await currentStep(page)
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        if (overflow > 1) problems.push(`${name}の${step}：横に${overflow}px はみ出す`)
        if (i < 5) await swipe(page, cdp, -180)
        seen.push(await currentStep(page))
      }
      assert.deepEqual(seen, [...STEPS.slice(1), 'check'], `${name}：右から左へ払う`)
      const back = []
      for (let i = 0; i < 6; i += 1) {
        await swipe(page, cdp, 180)
        back.push(await currentStep(page))
      }
      assert.deepEqual(back, ['japanese', 'svoc', 'literal', 'words', 'prep', 'prep'], `${name}：左から右へ払う`)
      // 下部の①〜⑥を押しても移れる。
      await page.click('[data-reading-step-tab="check"]')
      assert.equal(await currentStep(page), 'check', `${name}：⑥を押す`)
      await page.click('[data-reading-step-tab="svoc"]')
      assert.equal(await currentStep(page), 'svoc', `${name}：④を押す`)
      assert.ok(await page.locator('[data-reading-step-tools]').count() > 0, `${name}：②〜⑤で道具の段が出る`)

      // 本文の語を押すとその語を読むが、下部の枠は①〜⑥の切り替え（段）のままにする。
      await page.click('[data-reading-step-tab="words"]')
      // 払った直後（0.45秒）の押す操作は、払った指の続きとして受け付けない作りなので、少し待つ。
      await page.waitForTimeout(500)
      await page.locator('[data-reading-word]').first().click()
      await page.waitForSelector('[data-reading-word-card]')
      if (!(await page.locator('[data-study-dock] [data-reading-step-tab="words"]').isVisible())) problems.push(`${name}：語を押すと①〜⑥が隠れる`)
      await page.getByRole('button', { name: '意味を閉じる' }).click()
      await page.click('[data-reading-step-tab="svoc"]')

      // 読み上げ中も、①〜⑥の切り替えと読み上げのコントロールを上下に重ねず、下部の同じ枠で切り替える（2026-12-07）。
      const quiet = await page.locator('[data-reading-steps] > [data-return-scroll]').first().evaluate((node) => node.getBoundingClientRect().height)
      if (!(await page.locator('[data-study-dock] [data-reading-step-bar]').count())) problems.push(`${name}：切り替えが下部の枠の中にない`)
      await page.locator('[data-reading-step-tools] button:not([disabled])', { hasText: /読み上げ|聴く|交互朗読/ }).first().click()
      await page.waitForSelector('[data-study-dock-tab="speech"][aria-pressed="true"]')
      const speaking = await page.locator('[data-reading-steps] > [data-return-scroll]').first().evaluate((node) => node.getBoundingClientRect().height)
      if (Math.abs(speaking - quiet) > 2) problems.push(`${name}：読み上げ中に本文の欄が${Math.round(quiet)}pxから${Math.round(speaking)}pxに変わる`)
      await page.click('[data-study-dock-tab="steps"]')
      await page.click('[data-reading-step-tab="japanese"]')
      assert.equal(await currentStep(page), 'japanese', `${name}：読み上げ中に「段」から⑤を押す`)
      // 「段」の6つは名前が切れずに収まる（左に切り替えが並んで幅が狭いとき）。
      const cut = await page.locator('[data-study-dock] [data-reading-step-tab]').evaluateAll((tabs) => tabs
        .filter((tab) => tab.querySelector('span:last-child').scrollWidth > tab.clientWidth).map((tab) => tab.textContent))
      if (cut.length) problems.push(`${name}：段の名前が切れる ${cut.join('・')}`)
      await page.evaluate(async () => {
        // 読み込みの記録（performance の resource、既定で250件まで）から外れたときは、同じパスを直接読む（2026-12-16、
        // 混んだ全教材監査で記録に見つからず undefined を読みに行って落ちた。requests/2026-12-15-word-book-remove.json）。
        const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
          .find((entryName) => new URL(entryName).pathname === '/src/lib/speech-player.js') ?? '/src/lib/speech-player.js'
        const { dismissSpeechPlayer } = await import(moduleUrl)
        dismissSpeechPlayer()
      })
    }
    assert.deepEqual(problems, [])
  } finally {
    await browser.close()
    await vite.close()
  }
})
