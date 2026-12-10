// 英作文（テーマ別・文法別）を、375px の Chromium の開発版のアプリで動かす
// （依頼台帳 requests/2026-12-10-writing-reorder-exam.json の screens-connected）。
// 入口の一覧が新しい課題を級ごとに3題ずつ並べること、テーマ別の代表（高校入試の短い課題をヒントありで、
// 大学入試のいちばん長い課題をチャレンジで）を、候補を選ぶ → 語句カードを並べる → 次の候補が変わる、を
// くり返して最後まで書き、記録が残ること、文法別のヒントありとチャレンジ（使わない語つき）を並べ終えることを確かめる。
// 全経路の文章と語数はデータのテスト（tests/writing-theme-exam.test.mjs）が全件見るので、画面は代表だけ開く。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const WIDTH = 375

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

const settle = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))

async function open(screen, params) {
  await page.evaluate(([name, values]) => window.__writingTest.store.getState().navigate(name, values), [screen, params])
  await page.waitForFunction((name) => {
    const main = document.querySelector('.study-app-content')
    return window.__writingTest.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中')
  }, screen, { timeout: 30_000 })
  await settle()
}

// 横にはみ出す要素（横に送って見る帯の中は除く）。
const overflow = () => page.evaluate((width) => {
  if (document.scrollingElement.scrollWidth > width) return `ページの幅 ${document.scrollingElement.scrollWidth}px`
  const inScroller = (element) => {
    for (let node = element.parentElement; node; node = node.parentElement) {
      if (['auto', 'scroll'].includes(getComputedStyle(node).overflowX)) return true
    }
    return false
  }
  for (const element of document.querySelectorAll('.study-app-content *')) {
    if (inScroller(element)) continue
    const rect = element.getBoundingClientRect()
    if (rect.width && rect.right > width + 0.5) return `${element.tagName.toLowerCase()} ${element.textContent.slice(0, 20)} の右端 ${Math.round(rect.right)}px`
  }
  return null
}, WIDTH)

const clickButton = async (text) => {
  await page.locator('button', { hasText: text }).first().click()
  await settle()
}

// 候補を選び、その区切りのカードを正しい順に置く。置いたカードが全部緑になることも確かめる。
async function chooseAndArrange(optionId) {
  await page.locator(`[data-writing-option="${optionId}"]`).click()
  await settle()
  const cards = await page.evaluate((id) => {
    const { exercise, branch } = window.__writingTest
    const option = Object.values(exercise().nodes).flatMap((node) => node.options).find((item) => item.id === id)
    return branch.writingSegmentCards(option.seg).map((card) => card.word)
  }, optionId)
  for (const word of cards) {
    const button = page.locator('[data-writing-bank] button').filter({ hasText: new RegExp(`^${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).first()
    await button.click({ timeout: 5_000 }).catch((error) => {
      throw new Error(`${optionId}: 「${word}」のカードを押せない（${error.message.split('\n')[0]}）`)
    })
  }
  await settle()
  const placed = await page.locator('[data-writing-placed]').getAttribute('class')
  assert.match(placed, /border-emerald-400/, `${optionId}: 並べ終えても完成にならない`)
  return cards
}

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-writing-reorder-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: WIDTH, height: 740 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === path) ?? path
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    const writing = await import(moduleUrl('/src/data/writing.js'))
    const branch = await import(moduleUrl('/src/lib/writingBranch.js'))
    window.__writingTest = {
      store: useStore,
      writing,
      branch,
      exercise: () => writing.getWritingExercise(useStore.getState().params.exerciseId),
    }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

test('英作文の入口は、テーマ別に入試のお題を級ごとに3題ずつ並べ、文法別の進め方は並べ替えだけ', async () => {
  for (const level of ['5', '3', 'pre2', '1']) {
    await open('writing', { track: 'theme', level, mode: 'guide' })
    const titles = await page.locator('h3').allTextContents()
    const expected = await page.evaluate((value) => window.__writingTest.writing.writingExercisesByLevel(value).map((item) => item.title), level)
    assert.equal(expected.length, 3, level)
    for (const title of expected) assert.ok(titles.includes(title), `${level}: ${title} が一覧にない`)
    assert.equal(await overflow(), null, level)
  }
  await open('writing', { track: 'grammar', level: '3', mode: 'free' })
  const text = await page.locator('.study-app-content').innerText()
  assert.match(text, /型を伏せ、使わない語が1つまざる/)
  assert.doesNotMatch(text, /自分の手で書く/)
})

test('高校入試の課題（ヒントあり）：選んだ語句で次の候補が変わり、最後まで並べると答案が完成して記録される', async () => {
  await open('writingPlay', { exerciseId: 'wt_3_tour_choice', mode: 'guide' })
  assert.match(await page.locator('[data-writing-question]').innerText(), /Which tour is better to join/)
  await clickButton('書き始める')
  assert.equal(await page.locator('[data-writing-options] button').count(), 2)
  await chooseAndArrange('tour.b')
  await clickButton('次の語句を選ぶ')
  // 農場ツアーを選んだので、次の候補は農場ツアーの理由だけになる。
  const optionIds = await page.locator('[data-writing-options] [data-writing-option]').evaluateAll((items) => items.map((item) => item.dataset.writingOption))
  assert.deepEqual(optionIds, ['farm1.a', 'farm1.b'])
  // 違う位置に置いたカードは赤になり、押すと戻せる。
  await page.locator('[data-writing-option="farm1.a"]').click()
  await settle()
  await page.locator('[data-writing-bank] button', { hasText: /^jam$/ }).click()
  assert.ok(await page.locator('[role="alert"]').isVisible())
  await page.locator('[data-writing-placed] button').first().click()
  await settle()
  await clickButton('選び直す')
  await chooseAndArrange('farm1.a')
  await clickButton('次の語句を選ぶ')
  await chooseAndArrange('farm2.a')
  assert.equal(await overflow(), null)
  await clickButton('答案を完成する')
  const essay = await page.locator('[data-writing-essay]').innerText()
  assert.equal(essay, 'The Farm Tour looks more exciting because the Australian students will enjoy learning how to cook jam by communicating with local farmers and us.')
  assert.equal(await page.locator('[data-writing-model]').count(), 2)
  const record = await page.evaluate(() => window.__writingTest.store.getState().writingProgress.wt_3_tour_choice)
  assert.equal(record.completed, 1)
  assert.equal(record.lastText, essay)
})

test('大学入試の長い課題（チャレンジ）：候補は英語だけで、全部の区切りを並べて120語以上の答案になる', async () => {
  await open('writingPlay', { exerciseId: 'wt_1_business_npo', mode: 'free' })
  await clickButton('書き始める')
  let steps = 0
  for (;;) {
    const first = await page.locator('[data-writing-options] [data-writing-option]').first()
    // チャレンジでは候補の日本語を出さない（ヒントを開くまで）。
    assert.equal(await page.locator('[data-writing-options] p.text-xs').count(), 0)
    const id = await first.getAttribute('data-writing-option')
    await chooseAndArrange(id)
    assert.equal(await overflow(), null, id)
    steps += 1
    const done = await page.locator('button', { hasText: '答案を完成する' }).count()
    if (done) break
    await clickButton('次の語句を選ぶ')
  }
  await clickButton('答案を完成する')
  const essay = await page.locator('[data-writing-essay]').innerText()
  const model = await page.evaluate(() => window.__writingTest.writing.getWritingExercise('wt_1_business_npo').models[0])
  assert.equal(essay, model)
  assert.ok(steps >= 7, `${steps}区切り`)
  assert.equal(await overflow(), null)
})

test('文法別：ヒントありは与えられた語句をすべて並べ、チャレンジは使わない語を1つ残して並べ終える', async () => {
  for (const mode of ['guide', 'free']) {
    await open('writing', { track: 'grammar', level: '3', mode })
    await open('writingExam', { unitId: 'wx_3_passive', mode })
    assert.equal(await page.locator('textarea').count(), 0, mode)
    const target = await page.evaluate(async () => {
      const exam = await import('/src/data/writing-exam.js')
      const order = await import('/src/data/word-order-alternatives.js')
      const question = exam.getWritingExamUnit('wx_3_passive').questions[0]
      return order.wordOrderExerciseProps(question.id, question.answer).targetText.split(' ')
    })
    const bank = await page.locator('[data-word-order-bank] button').allTextContents()
    assert.equal(bank.length, target.length + (mode === 'free' ? 1 : 0), mode)
    for (const word of target) {
      await page.locator('[data-word-order-bank] button', { hasText: new RegExp(`^${word}$`) }).first().click()
    }
    await settle()
    assert.ok(await page.locator('button', { hasText: '次の問題へ' }).isVisible(), `${mode}: 並べ終えても次へ進めない`)
    const extra = await page.locator('[data-writing-exam-extra]').count()
    assert.equal(extra, mode === 'free' ? 1 : 0, mode)
    if (mode === 'free') assert.match(await page.locator('[data-writing-exam-extra]').innerText(), /使わない語：build/)
    assert.equal(await overflow(), null, mode)
  }
})
