// 英単語・熟語の暗記の「確認」（書き取りの練習）を画面で押して確かめる（依頼 requests/2026-12-19-card-confirm-drill.json の drill-flow-screen）。
// 問題を全件で作れること・ボタンの置き場所・回数の決まりは tests/card-confirm-drill.test.mjs が確かめる。
// ここでは画面でしか分からないこと（決めた回数だけ並べる・1回目だけ見本・違う文字は置けない・黒塗りを押すまで確認できない・
// 「まだ」と記録して輪から抜ける・選び直しにも確認がある・下部の枠で回数を変える・375px で横にはみ出さない）を、
// 崩れやすい代表（いちばん長い英単語・当てはめの記号つきの熟語）で開く。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { ALL_WORDS } from '../src/data/vocab.js'
import { PHRASES } from '../src/data/phrases.js'
import { spellingPuzzleForPhrase, spellingPuzzleForWord } from '../src/lib/spellingPuzzle.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const longestBy = (items, size) => items.reduce((best, item) => (size(item) > size(best) ? item : best))
const LONG_WORD = longestBy(ALL_WORDS, (word) => spellingPuzzleForWord(word).answer.length)
const SHORT_WORD = ALL_WORDS.find((word) => word.word === 'apple')
const TEMPLATE = PHRASES.find((phrase) => phrase.phrase === 'not only A but also B')
const OTHER_PHRASE = PHRASES.find((phrase) => phrase.kind === 'idiom' && phrase.id !== TEMPLATE.id)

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
    cacheDir: 'node_modules/.vite-card-confirm-drill-test',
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
    window.__confirmTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

const store = (fn, arg) => page.evaluate(fn, arg)

async function openStudy(screen, params) {
  await store(() => window.__confirmTest.store.getState().navigate('portal'))
  await store(({ screen: target, params: screenParams }) => window.__confirmTest.store.getState().navigate(target, screenParams), { screen, params })
  await page.waitForSelector('[data-card-swipe-region]', { timeout: 30_000 })
  await page.waitForTimeout(300)
}

async function assertNoOverflow(selector, label) {
  const overflow = await page.evaluate((target) => {
    const root = document.querySelector(target)
    const width = document.documentElement.clientWidth
    return [...root.querySelectorAll('*')]
      .filter((element) => element.getBoundingClientRect().right > width + 1)
      .map((element) => element.outerHTML.slice(0, 80))
  }, selector)
  assert.deepEqual(overflow, [], `${label}：横にはみ出す`)
}

// 下部の枠の「確認」で回数を選ぶ。
async function chooseRounds(rounds) {
  await page.locator('[data-study-dock-tab="confirm"]').click()
  await page.locator(`[data-confirm-rounds="${rounds}"]`).click()
  assert.equal(await page.locator(`[data-confirm-rounds="${rounds}"]`).getAttribute('aria-pressed'), 'true')
}

// 1回分を並べる。最初の1文字は違う文字を押して、置けないことを確かめる。
async function spellRound(answer, round, rounds, { model }) {
  await page.waitForSelector(`[data-card-confirm-round="${round}"]`)
  assert.match(await page.locator('[data-card-confirm-round]').innerText(), new RegExp(`${round}回目／${rounds}回`))
  assert.equal(await page.locator('[data-card-confirm-model]').count(), model ? 1 : 0, `${round}回目の見本`)
  const wrong = await page.locator('[data-confirm-tile]').evaluateAll((tiles, first) => tiles.findIndex((tile) => tile.dataset.confirmTile !== first), answer[0])
  if (wrong >= 0) {
    await page.locator('[data-confirm-tile]').nth(wrong).click()
    assert.equal(await page.locator('[data-confirm-slot="filled"]').count(), 0, '違う文字が置けた')
  }
  for (const char of answer) {
    await page.locator(`[data-confirm-tile="${char}"]:not([data-confirm-tile-used]):not([disabled])`).first().click()
  }
  assert.equal(await page.locator('[data-confirm-slot="filled"]').count(), answer.length)
}

async function runDrill(answer, rounds, label) {
  await page.locator('[data-card-confirm-open]').click()
  await page.waitForSelector('[data-card-confirm-drill]')
  await assertNoOverflow('[data-card-confirm-drill]', `${label}の書き取り`)
  for (let round = 1; round <= rounds; round += 1) {
    await spellRound(answer, round, rounds, { model: round === 1 })
  }
  await page.waitForSelector('[data-card-confirm-step="meaning"]')
  assert.equal(await page.locator('[data-card-confirm-meaning]').getAttribute('data-card-confirm-meaning'), 'hidden')
  assert.equal(await page.locator('[data-card-confirm-done]').isDisabled(), true, '黒塗りを押す前に確認できる')
  await page.locator('[data-card-confirm-meaning]').click()
  assert.equal(await page.locator('[data-card-confirm-meaning]').getAttribute('data-card-confirm-meaning'), 'shown')
  await page.locator('[data-card-confirm-done]').click()
  await page.waitForSelector('[data-card-swipe-region]')
}

test('英単語の暗記：下部で選んだ回数だけ並べ、黒塗りの意味を見て確認すると「まだ」と記録してカードが抜ける', async () => {
  await openStudy('vocabStudy', { source: { type: 'deck', ids: [LONG_WORD.id, SHORT_WORD.id], preserveOrder: true }, title: '確認の代表' })
  assert.equal(await page.locator('[data-card-swipe-region]').getAttribute('data-card-swipe-item'), LONG_WORD.id)
  // 答える前のボタンは まだ・確認・覚えた の3つ。
  assert.deepEqual(await page.locator('[data-vocab-study-actions] button').allInnerTexts(), ['まだ🤔', '確認✍️', '覚えた👍'])
  await assertNoOverflow('[data-vocab-study-actions]', '英単語の暗記の下のボタン')
  await chooseRounds(2)
  // やめるとカードへ戻り、記録しない。
  await page.locator('[data-card-confirm-open]').click()
  await page.locator('[data-card-confirm-cancel]').click()
  await page.waitForSelector('[data-card-swipe-region]')
  assert.equal(await store((id) => Boolean(window.__confirmTest.store.getState().srs[id]), LONG_WORD.id), false)

  await runDrill(spellingPuzzleForWord(LONG_WORD).answer, 2, LONG_WORD.word)
  // 「まだ」と記録し、次のカードへ進んで、残りは1枚。
  assert.equal(await page.locator('[data-card-swipe-region]').getAttribute('data-card-swipe-item'), SHORT_WORD.id)
  assert.equal(await page.locator('[data-card-swipe-region]').getAttribute('data-card-swipe-remaining'), '1')
  const entry = await store((id) => window.__confirmTest.store.getState().srs[id], LONG_WORD.id)
  assert.ok(entry, '記録がない')
  assert.equal(entry.memory?.lastJudgment, 'forgot', '「まだ」と同じ記録になっていない')
  assert.equal(entry.memory?.forgot, 1)
  // 選び直し：直前の1枚へ戻ると、まだ・確認・覚えた が並ぶ。
  await page.locator('[data-last-answered-return]').click()
  await page.waitForSelector('[data-card-answer-reselect]')
  assert.deepEqual(await page.locator('[data-card-answer-reselect] button').allInnerTexts(), ['まだ🤔', '確認✍️', '覚えた👍'])
})

test('熟語の暗記：記号は枠にせず見せ、既定の3回で並べて「まだ」と記録する。回数は教材の設定に残る', async () => {
  await openStudy('phraseStudy', { source: { type: 'phraseList', ids: [TEMPLATE.id, OTHER_PHRASE.id], preserveOrder: true }, title: '確認の代表' })
  assert.equal(await page.locator('[data-card-swipe-region]').getAttribute('data-card-swipe-item'), TEMPLATE.id)
  await page.locator('[data-study-dock-tab="confirm"]').click()
  // 熟語の教材ではまだ回数を変えていないので既定の3回。
  assert.equal(await page.locator('[data-confirm-rounds="3"]').getAttribute('aria-pressed'), 'true')
  await page.locator('[data-card-confirm-open]').click()
  await page.waitForSelector('[data-card-confirm-drill]')
  // 当てはめの記号 A・B は枠にせず、その位置に見せる。
  const shown = await page.locator('[data-confirm-slots]').innerText()
  assert.match(shown, /A/)
  assert.match(shown, /B/)
  await page.locator('[data-card-confirm-cancel]').click()
  await page.waitForSelector('[data-card-swipe-region]')
  await runDrill(spellingPuzzleForPhrase(TEMPLATE).answer, 3, TEMPLATE.phrase)
  assert.equal(await page.locator('[data-card-swipe-region]').getAttribute('data-card-swipe-item'), OTHER_PHRASE.id)
  const entry = await store((id) => window.__confirmTest.store.getState().srs[id], TEMPLATE.id)
  assert.equal(entry?.memory?.lastJudgment, 'forgot', '「まだ」と同じ記録になっていない')
  // 英単語の教材で選んだ2回は、英単語の教材の設定に残る。
  const saved = await store(() => window.__confirmTest.store.getState().settings.byContent?.vocabLevels?.confirmRounds)
  assert.equal(saved, 2)
  // 確認は暗記の画面にだけ出し、テストの画面には出さない。
  await store(() => window.__confirmTest.store.getState().navigate('vocabQuiz', { source: { type: 'deck', ids: ['apple'] } }))
  await page.waitForTimeout(500)
  assert.equal(await page.locator('[data-study-dock-tab="confirm"]').count(), 0)
})
