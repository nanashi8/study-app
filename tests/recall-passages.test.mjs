// 暗記カード10枚のあとに、文章の前後を手がかりにして思い出す文章（依頼 requests/2026-12-22-recall-passages-all.json）。
// 文章の形・網羅は scripts/check-word-sentences.mjs が全件で確かめる。ここでは、手がかりの区切りを全文章で確かめ、
// 画面は代表の1本で、思い出す → 手がかり → 意味 → 記録（自力＝覚えた、手がかり・思い出せない＝まだ）を確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { WORD_SENTENCES, isRecallPassage, recallParts } from '../src/lib/wordSentences.js'

const RECALL = WORD_SENTENCES.filter(isRecallPassage)

test('思い出す文章は、どの語の手がかりも本文のとおりに区切れ、つなぐと元の文章に戻る', () => {
  assert.ok(RECALL.length > 0)
  for (const sentence of RECALL) {
    sentence.targets.forEach((target, index) => {
      const parts = recallParts(sentence, index)
      assert.equal(parts.map((part) => part.text).join(''), sentence.en)
      assert.equal(parts.filter((part) => part.clue).map((part) => part.text).join(''), target.clue, `${sentence.id} ${target.form}`)
    })
  }
})

let vite, browser, page
before(async () => {
  const port = await new Promise((resolve) => { const server = net.createServer().listen(0, '127.0.0.1', () => { const { port: free } = server.address(); server.close(() => resolve(free)) }) })
  vite = await createServer({ root: fileURLToPath(new URL('..', import.meta.url)), logLevel: 'silent', cacheDir: 'node_modules/.vite-recall-passage-test', optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] }, server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null } })
  await vite.listen()
  const base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const url = performance.getEntriesByType('resource').map((entry) => entry.name).find((name) => new URL(name).pathname === '/src/store/useStore.js')
    window.__store = (await import(url)).useStore
  })
})
after(async () => { await browser?.close(); await vite?.close() })

test('暗記10枚のあとに思い出す文章が出て、手がかり・意味の順に開き、自力だけが「覚えた」として記録に入る', async () => {
  const sentence = RECALL[0]
  const ids = sentence.targets.map((target) => target.wordId)
  const extra = RECALL.find((other) => other.level === sentence.level && other.targets.every((target) => !ids.includes(target.wordId))).targets[0].wordId
  await page.evaluate((source) => {
    window.__store.setState({ srs: {}, spellingSrs: {} })
    window.__store.getState().navigate('vocabStudy', { source, title: '確認', size: source.ids.length })
  }, { type: 'deck', ids: [...ids, extra], preserveOrder: true })
  await page.waitForSelector('[data-vocab-study-actions]')
  for (let count = 0; count < 10; count += 1) { await page.getByRole('button', { name: /覚えた👍/ }).click(); await page.waitForTimeout(80) }
  await page.waitForSelector(`[data-word-sentence="recall"][data-word-sentence-id="${sentence.id}"]`)
  const forgot = () => page.evaluate((list) => list.map((id) => window.__store.getState().srs[id].memory.forgot), ids)
  assert.deepEqual(await forgot(), ids.map(() => 0))
  // 好きな語から押せる。最後の語を先に答える。
  await page.locator('[data-sentence-target="9"]').click()
  const expected = ids.map((_, index) => (index % 3 === 0 ? 0 : 1)) // 0 自力・1 手がかり・2 思い出せない
  for (const index of [9, 0, 1, 2, 3, 4, 5, 6, 7, 8]) {
    const target = sentence.targets[index]
    assert.equal(await page.locator('[data-recall-current]').innerText(), target.form)
    assert.equal(await page.locator('mark').count(), 0, '初めから手がかりが出ている')
    assert.equal(await page.locator('[data-recall-gloss]').count(), 0, '初めから意味が出ている')
    if (index % 3 === 1) await page.locator('[data-recall-hint]').click()
    if (index % 3 === 1) assert.equal((await page.locator('mark').allTextContents()).join(''), target.clue)
    await page.locator('[data-recall-show]').click()
    assert.equal(await page.locator('[data-recall-gloss]').innerText(), target.gloss)
    const outside = await page.evaluate(() => {
      const frame = document.querySelector('[data-word-sentence-text]').getBoundingClientRect()
      return [...document.querySelectorAll('[data-recall-current], [data-word-sentence-text] mark')].filter((spot) => { const r = spot.getBoundingClientRect(); return r.top < frame.top - 1 || r.bottom > frame.bottom + 1 }).length
        + [...document.querySelectorAll('[data-word-sentence] *')].filter((element) => element.getBoundingClientRect().right > innerWidth + 1).length
    })
    assert.equal(outside, 0, `${target.form}：語か手がかりが枠の外、または横にはみ出す`)
    await page.locator(`[data-recall-judge="${index % 3 === 2 ? 'forgot' : 'remembered'}"]`).click()
  }
  await page.waitForSelector('[data-sentence-result]')
  assert.ok((await page.locator('[data-word-sentence-ja]').innerText()).includes(sentence.ja))
  assert.deepEqual(await forgot(), expected)
  await page.screenshot({ path: process.env.RECALL_SHOT || undefined }).catch(() => {})
  await page.locator('[data-sentence-continue]').click()
  await page.waitForSelector('[data-vocab-study-actions]')
})
