// 一覧の行の発音ボタンの押せる範囲を広げたことの確認
// （依頼台帳 requests/2026-12-12-catalog-speak-hit-area.json の row-action-hit-area）。
// 発音ボタンの丸（32px）を少し外して押すと下の行に当たり、詳細・暗記へ進んでいた。
// 375px の Chromium で、英単語の「一覧で確認」と長文の単語まとめを開き、各行の発音ボタンの丸の外 6〜14px（左・下・左下、
// カードの中に入る向き）を押すと、その語が読み上げられ、画面は一覧のまま（詳細・暗記へ進まない）ことを確かめる。
// 押せる範囲は「暗記 ›」などの見出しの行の印と重ならないことも確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { ALL_PASSAGES } from '../src/data/passages.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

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
    // 動かしている開発サーバーの依存の置き場を書き換えない。
    cacheDir: 'node_modules/.vite-catalog-row-speak-hit-area-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width: 375, height: 740 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  })
  // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  // 読み上げは端末の声を使わず、読んだ文を記録する。
  await context.addInitScript(() => {
    window.__spoken = []
    const synth = {
      getVoices: () => [],
      cancel: () => {},
      pause: () => {},
      resume: () => {},
      speaking: false,
      pending: false,
      paused: false,
      addEventListener: () => {},
      removeEventListener: () => {},
      speak: (utterance) => {
        window.__spoken.push(utterance.text)
        setTimeout(() => utterance.onend?.({}), 0)
      },
    }
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
  })
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === '/src/store/useStore.js')
    const { useStore } = await import(moduleUrl)
    window.__hitTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

async function open(screen, params, listSelector) {
  await page.evaluate(() => window.__hitTest.store.getState().navigate('portal'))
  await page.waitForFunction(() => window.__hitTest.store.getState().screen === 'portal')
  await page.evaluate(([name, screenParams]) => window.__hitTest.store.getState().navigate(name, screenParams), [screen, params])
  await page.waitForSelector(`${listSelector} [data-learning-record-actions] button[data-speech-text]`, { timeout: 30_000 })
}

// 見えている行の発音ボタンを、丸の外の各点で押して確かめる。見つけた問題を文で返す。
async function checkRows(where, screen, params, listSelector, rowLimit = 6) {
  await open(screen, params, listSelector)
  const problems = []
  const ids = await page.$$eval(
    `${listSelector} [data-learning-record-actions]`,
    (nodes, limit) => nodes
      .filter((node) => node.querySelector('button[data-speech-text]'))
      .slice(0, limit)
      .map((node) => node.getAttribute('data-learning-record-actions')),
    rowLimit,
  )
  if (!ids.length) return [`${where}: 発音ボタンのある行がない`]
  for (const id of ids) {
    const actions = `${listSelector} [data-learning-record-actions="${id}"]`
    await page.locator(actions).scrollIntoViewIfNeeded()
    const info = await page.evaluate((selector) => {
      const container = document.querySelector(selector)
      const button = container.querySelector('button[data-speech-text]')
      const card = container.closest('[data-learning-record-swipe-row]')
      const b = button.getBoundingClientRect()
      const c = card.getBoundingClientRect()
      const hit = container.getBoundingClientRect()
      // 見出しの行の印（「暗記 ›」・品詞・記録の印）が押せる範囲に重ならない。
      const overlaps = [...card.querySelectorAll('[data-learning-record-item] strong, [data-learning-record-item] strong ~ span')]
        .filter((mark) => {
          const r = mark.getBoundingClientRect()
          return r.width && r.right > hit.left + 0.5 && r.left < hit.right - 0.5 && r.bottom > hit.top + 0.5 && r.top < hit.bottom - 0.5
        })
        .map((mark) => mark.textContent.trim())
      return {
        text: button.dataset.speechText,
        button: { left: b.left, right: b.right, top: b.top, bottom: b.bottom },
        card: { left: c.left, right: c.right, top: c.top, bottom: c.bottom },
        overlaps,
      }
    }, actions)
    for (const mark of info.overlaps) problems.push(`${where}:${id}: 押せる範囲が「${mark}」に重なる`)
    const cx = (info.button.left + info.button.right) / 2
    const cy = (info.button.top + info.button.bottom) / 2
    const points = [
      ['左 6px', info.button.left - 6, cy],
      ['左 14px', info.button.left - 14, cy],
      ['下 6px', cx, info.button.bottom + 6],
      ['下 14px', cx, info.button.bottom + 14],
      ['左下 10px', info.button.left - 10, info.button.bottom + 10],
    ].filter(([, x, y]) => x > info.card.left && x < info.card.right && y > info.card.top && y < info.card.bottom)
    if (!points.length) problems.push(`${where}:${id}: カードの中に丸の外の点がない`)
    for (const [side, x, y] of points) {
      await page.evaluate(() => { window.__spoken.length = 0 })
      const before = await page.evaluate(() => window.__hitTest.store.getState().screen)
      await page.mouse.click(x, y)
      await page.waitForTimeout(120)
      const after = await page.evaluate(() => ({
        screen: window.__hitTest.store.getState().screen,
        spoken: [...window.__spoken],
      }))
      if (after.screen !== before) {
        problems.push(`${where}:${id}: 丸の${side}を押すと画面が「${after.screen}」へ進んだ`)
        await open(screen, params, listSelector)
        continue
      }
      if (!after.spoken.some((spoken) => spoken.includes(info.text))) {
        problems.push(`${where}:${id}: 丸の${side}を押しても「${info.text}」が読み上げられない（${JSON.stringify(after.spoken)}）`)
      }
    }
  }
  return problems
}

test('英単語の「一覧で確認」：発音ボタンの丸の外を押しても読み上げ、詳細・暗記へ進まない', async () => {
  const problems = [
    ...await checkRows('英単語・5級の一覧', 'vocabDecks', { levelId: '5', view: 'list' }, '[data-vocab-catalog-list]'),
  ]
  assert.deepEqual(problems, [])
})

test('長文の単語まとめ：発音ボタンの丸の外を押しても読み上げ、詳細へ進まない', async () => {
  const passage = ALL_PASSAGES[0]
  const problems = await checkRows(
    `単語まとめ・${passage.id}`,
    'readingSummary',
    { passageId: passage.id },
    `[data-normal-learning-record-list="reading-summary:${passage.id}"]`,
  )
  assert.deepEqual(problems, [])
})
