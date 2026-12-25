// まちがえた語に添える基本の語の欄を、暗記カードの裏・意味のテスト・スペルのテストの3画面で開いて確かめる
// （requests/2026-12-25-base-word-for-every-word.json）。全9,501語の中身は tests/base-word-for-every-word.test.mjs が確かめる。
// ここでは画面でしか分からないこと（答えたあとに出る・375px で横にはみ出さない・基本の語自身には出ない）を、
// つながりの種類ごとの、欄の文字がいちばん長い語で開く。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { ALL_WORDS } from '../src/data/vocab.js'
import { baseWordsOf } from '../src/lib/wordFamilyFollow.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SHOTS = process.env.BASE_WORD_SHOTS // 画面の写しを置くフォルダ（確かめるときだけ渡す）
const noteLength = (word) => {
  const base = baseWordsOf(word.id)
  return base.origin.length + base.words.reduce((sum, item) => sum + item.word.length + item.meaning.length, 0)
}
const longest = (kind) => ALL_WORDS.filter((word) => baseWordsOf(word.id)?.kind === kind)
  .reduce((best, word) => (noteLength(word) > noteLength(best) ? word : best))
const CASES = [
  ['form', longest('form').id], ['origin', longest('origin').id], ['synonym', longest('synonym').id],
  ['form', 'happiness'], ['origin', 'acclaim'], ['synonym', 'obtain'], [null, 'future'],
]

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
    cacheDir: 'node_modules/.vite-base-word-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: SHOTS ? 2 : 1, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource').map((entry) => entry.name).find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    window.__baseWordTest = useStore
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

// 1語だけの回を開く。並びを選んだ回なので、すぐ前の土台の語は付かず、その語が1枚目に出る。
async function open(screen, id, params = {}) {
  // 前の語の回を閉じてから開く（同じ画面のままだと、前の回の答えが残る）。
  await page.evaluate(() => window.__baseWordTest.getState().navigate('portal'))
  await page.waitForFunction(() => !document.querySelector('[data-card-swipe-region], [data-lower-level-family]'))
  await page.waitForTimeout(300)
  await page.evaluate(({ screen: target, id: wordId, params: extra }) => {
    const store = window.__baseWordTest
    store.setState({ srs: {} })
    store.getState().review(wordId, 'forgot', null)
    store.getState().navigate(target, { source: { type: 'deck', ids: [wordId], preserveOrder: true }, title: '基本の語の確かめ', ...extra })
  }, { screen, id, params })
}

async function checkNote(kind, id, label) {
  const note = page.locator(`[data-lower-level-family="${id}"]`)
  if (!kind) {
    await page.waitForTimeout(300)
    assert.equal(await note.count(), 0, `${label} ${id}: 基本の語自身に欄が出た`)
    return
  }
  await note.waitFor({ timeout: 15_000 })
  await note.scrollIntoViewIfNeeded()
  assert.equal(await note.getAttribute('data-base-kind'), kind, `${label} ${id}`)
  const shown = await note.locator('[data-lower-level-family-word]').evaluateAll((items) => items.map((item) => item.dataset.lowerLevelFamilyWord))
  assert.deepEqual(shown, baseWordsOf(id).words.map((word) => word.id), `${label} ${id}`)
  const overflow = await note.evaluate((root) => [root, ...root.querySelectorAll('*')]
    .filter((element) => element.getBoundingClientRect().right > document.documentElement.clientWidth + 1 || element.scrollWidth > element.clientWidth + 1 && getComputedStyle(element).display !== 'inline')
    .map((element) => element.outerHTML.slice(0, 80)))
  assert.deepEqual(overflow, [], `${label} ${id}: 横にはみ出す`)
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${label}-${kind}-${id}.png` })
}

test('暗記カードの裏に、つながりの種類ごとの基本の語が出る', { timeout: 180_000 }, async () => {
  for (const [kind, id] of CASES) {
    await open('vocabStudy', id)
    await page.waitForSelector('[data-card-swipe-region]', { timeout: 30_000 })
    await page.waitForTimeout(300)
    assert.equal(await page.locator(`[data-lower-level-family="${id}"]`).count(), 0, `${id}: 開く前に出た`)
    await page.locator('[data-card-swipe-region]').click({ position: { x: 150, y: 90 } })
    await checkNote(kind, id, 'study')
  }
})

test('意味のテスト・スペルのテストで「わからない」と答えたあとに、基本の語が出る', { timeout: 240_000 }, async () => {
  for (const quizType of ['meaning', 'spelling']) {
    for (const [kind, id] of CASES) {
      await open('vocabQuiz', id, { quizType })
      const unknown = page.getByRole('button', { name: /わからない/ }).first()
      await unknown.waitFor({ timeout: 30_000 })
      assert.equal(await page.locator(`[data-lower-level-family="${id}"]`).count(), 0, `${id}: 答える前に出た`)
      await unknown.click()
      await checkNote(kind, id, quizType)
    }
  }
})
