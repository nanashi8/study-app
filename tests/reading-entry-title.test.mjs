// 長文の入口のカード（requests/2026-12-08-reading-svoc-rows.json）。
// 2026-12-08 利用者：長文の入口の準備して読む、本文から読むのボタンを廃止して、タイトルをタップしたら語句に移動するようにしなさい。
//   本文◯語、必須語彙◯語、場面の束◯の表示は不要。（①準備・基礎長文の本文の上の数も消すかを聞いた答え）入口だけ消す
// entry-title-tap … 受験長文・ロングリーディングの一覧の全42本と、基礎長文の一覧の全50本で、カードの上を押すと②語句の段で開く。
// entry-no-counts … 2つの一覧のカードに「必須語彙等◯項目」「単語・熟語◯項目」「場面の束◯」が出ない。
// 2026-12-18 利用者「長文のタイトルとともに、受験生が読むためのジャンル名と語数は表示しなさい」「要点の確認と本文を読むは、
//   長文のタイトルと一緒に表示すれば良い」で、カードに語数とジャンル名、［要点の確認］［本文を読む］の2つのボタンを出す
//   （requests/2026-12-18-reading-entry-genre.json。12-08 の「本文◯語は不要・ボタン廃止」を上書きした。タイトルを押すと本文、は残す）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import net from 'node:net'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('entry-title-tap・entry-no-counts: 2つの一覧の作り（ボタンと数をなくし、カードの上で②語句を開く）', () => {
  const list = read('src/screens/ReadingList.jsx')
  const basic = read('src/screens/BasicReading.jsx')
  for (const [name, source] of [['ReadingList', list], ['BasicReading', basic]]) {
    assert.doesNotMatch(source, /準備して読む|本文から読む|data-reading-start|data-basic-reading-start/, `${name}：ボタン`)
    assert.doesNotMatch(source, /必須語彙等|単語・熟語 \{|場面の束 \{/, `${name}：数の表示`)
    assert.match(source, /<ReadingEntryButtons/, `${name}：要点の確認と本文を読む`)
  }
  assert.match(list, /navigate\('reader', \{ passageId: p\.id, readingView: 'words' \}\)/)
  assert.match(basic, /navigate\('basicReadingLesson', \{ passageId: passage\.id, readingView: 'words' \}\)/)
  // ①準備と基礎長文の本文の上の数は、利用者の答え（入口だけ消す）どおり残す。
  assert.match(read('src/screens/ReadingPrep.jsx'), /本文 \{passageWordCount\(passage\)\}語/)
  assert.match(read('src/screens/BasicReadingLesson.jsx'), /本文 \{basicReadingWordCount\(passage\)\}語/)
})

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

test('entry-title-tap: 全96本のカードの上を押すと、その長文が②語句の段で開く。カードにジャンル名・語数と2つのボタンがある', { timeout: 300_000 }, async () => {
  const { createServer } = await import('vite')
  const { chromium } = await import('playwright')
  const { ALL_PASSAGES } = await import('../src/data/passages.js')
  const { BASIC_READING_LEVEL_IDS, basicReadingPassagesForLevel } = await import('../src/data/basic-reading/index.js')
  const port = await freePort()
  const vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-reading-entry-title-test',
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
    await page.goto(base)
    await page.waitForSelector('.study-app-content', { timeout: 60_000 })
    await page.waitForTimeout(1500)
    const store = (fn, args) => page.evaluate(async ([body, value]) => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      // eslint-disable-next-line no-new-func
      return new Function('state', 'value', body)(useStore.getState(), value)
    }, [fn, args])
    const open = (screen, params) => store('state.navigate(value[0], value[1])', [screen, params])
    const current = () => store('return { screen: state.screen, params: state.params }')
    const problems = []
    let opened = 0
    const checkCard = async (card, name) => {
      const text = await card.textContent()
      if (/必須語彙|単語・熟語 ?\d|場面の束 ?\d/.test(text)) problems.push(`${name}：数の表示「${text.slice(0, 60)}」`)
      if (await card.locator('[data-reading-genre]').count() !== 1) problems.push(`${name}：ジャンル名`)
      if (!/\d語/.test(await card.locator('[data-reading-word-count]').textContent())) problems.push(`${name}：語数`)
      const buttons = await card.locator('button').allTextContents()
      if (buttons.length !== 2 || !buttons[0].includes('要点の確認') || !buttons[1].includes('本文を読む')) problems.push(`${name}：ボタン ${buttons.join('／')}`)
    }
    for (const passage of ALL_PASSAGES) {
      await open('readingList', {})
      const card = page.locator(`[data-return-row="${passage.id}"]`)
      await card.waitFor({ timeout: 30_000 })
      await checkCard(card, passage.id)
      await card.locator(`[data-reading-open="${passage.id}"]`).click()
      await page.waitForSelector('[data-reading-layered="words"]', { timeout: 30_000 })
      const state = await current()
      if (state.screen !== 'reader' || state.params.passageId !== passage.id) problems.push(`${passage.id}：${state.screen} ${state.params.passageId}`)
      opened += 1
    }
    for (const level of BASIC_READING_LEVEL_IDS) {
      for (const passage of basicReadingPassagesForLevel(level)) {
        await open('basicReading', { level })
        const card = page.locator(`[data-basic-reading-passage="${passage.id}"]`)
        await card.waitFor({ timeout: 30_000 })
        await checkCard(card, passage.id)
        await card.locator(`[data-basic-reading-open="${passage.id}"]`).click()
        await page.waitForSelector('[data-reading-layered="words"]', { timeout: 30_000 })
        const state = await current()
        if (state.screen !== 'basicReadingLesson' || state.params.passageId !== passage.id) problems.push(`${passage.id}：${state.screen} ${state.params.passageId}`)
        opened += 1
      }
    }
    assert.deepEqual(problems, [])
    assert.equal(opened, 92 + 4)
  } finally {
    await browser.close()
    await vite.close()
  }
})
