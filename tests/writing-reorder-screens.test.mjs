// 英作文（テーマ別・文法別）を、375px の Chromium の開発版のアプリで動かす
// （依頼台帳 requests/2026-12-10-writing-reorder-exam.json の screens-connected、
// 2026-12-12 に構成・書き出し・内容を選ぶ形へ作り直した requests/2026-12-12-writing-compose-choices.json）。
// 入口の一覧が級ごとに3題ずつ並べること、テーマ別の代表（高校入試の短い課題をヒントありで、大学入試の長い課題を
// チャレンジで）を、構成を選ぶ → 区切りごとに書き出し・表現 → 内容 → 先頭のカードのあとを並べる、をくり返して
// 最後まで書き、記録が残ること、文法別のヒントありとチャレンジ（使わない語つき）を並べ終えることを確かめる。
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
    return window.__writingTest.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]')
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

// 書き出し・表現と内容を選び、先頭のカード（選んだ書き出し）のあとを正しい順に置く。
// 先頭のカードは置いた状態で始まり、置いたカードが全部緑になることも確かめる。index は構成の中の何番目の区切りか。
async function chooseAndArrange(planId, index, exprKey, optionId) {
  // 書き出しの語と内容は1回で選ぶ（2026-12-12、requests/2026-12-12-writing-start-word-choice.json）。
  await page.locator(`[data-writing-start="${exprKey}:${optionId}"]`).click()
  await settle()
  const cards = await page.evaluate(([plan, at, key, id]) => {
    const { exercise, branch } = window.__writingTest
    const ex = exercise()
    const node = ex.nodes[id.split('.')[0]]
    const expr = node.exprs.find((item) => item.key === key)
    const option = node.options.find((item) => item.id === id)
    return branch.writingSegmentCards(branch.writingStepSegInPlan(ex, branch.writingPlan(ex, plan), at, expr, option)).map((card) => card.word)
  }, [planId, index, exprKey, optionId])
  const locked = page.locator('[data-writing-placed] [data-writing-locked]')
  assert.equal(await locked.count(), 1, `${optionId}: 先頭のカードが置かれていない`)
  assert.equal((await locked.innerText()).trim(), cards[0], `${optionId}: 先頭のカードが選んだ書き出しでない`)
  for (const word of cards.slice(1)) {
    const button = page.locator('[data-writing-bank] button').filter({ hasText: new RegExp(`^${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).first()
    await button.click({ timeout: 5_000 }).catch((error) => {
      throw new Error(`${optionId}: 「${word}」のカードを押せない（${error.message.split('\n')[0]}）`)
    })
  }
  await settle()
  const placed = await page.locator('[data-writing-placed]').getAttribute('class')
  assert.match(placed, /border-emerald-400/, `${optionId}: 並べ終えても完成にならない`)
  assert.ok(await page.locator('[data-writing-explanation]').isVisible(), `${optionId}: 語順の理由が出ない`)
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

test('高校入試の課題（ヒントあり）：構成を選び、書き出しの語と内容を1回で選んで並べるをくり返すと答案が完成し、先頭のカードの頭文字は出さない', async () => {
  await open('writingPlay', { exerciseId: 'wt_3_tour_choice', mode: 'guide' })
  // はじめの画面の問題文は、参考にした入試と同じ並び（チャット・広告・記事・設問の指示）で、問いには波線を引く
  // （requests/2026-12-12-writing-real-exam.json）。
  const sheet = page.locator('[data-writing-exam]')
  assert.match(await sheet.locator('[data-writing-exam-mark="~"]').innerText(), /Which one should we choose/)
  assert.equal(await sheet.locator('[data-writing-exam-ads]').count(), 1)
  assert.match(await sheet.locator('[data-writing-exam-ask]').innerText(), /〰〰線部の質問に答えなさい/)
  // 問題文は長文と同じ段で読む（requests/2026-12-13-writing-exam-layers.json）。下部の枠の段は①語句〜⑤問題の5つで、
  // ③文型では英文ごとに入れ子の文型の線、⑤問題に設問の指示と構成の選択がある。
  assert.deepEqual(await page.locator('[data-reading-step-tab]').evaluateAll((tabs) => tabs.map((tab) => tab.dataset.readingStepTab)), ['words', 'literal', 'svoc', 'japanese', 'check'])
  await page.locator('[data-reading-step-tab="svoc"]').click()
  await settle()
  assert.ok(await page.locator('[data-writing-exam-layered="svoc"] [data-reading-svoc]').count() >= 30)
  await page.locator('[data-reading-step-tab="check"]').click()
  await settle()
  assert.match(await page.locator('[data-writing-exam-check] [data-writing-exam-ask]').innerText(), /〰〰線部の質問に答えなさい/)
  assert.equal(await page.locator('[data-writing-plans] [data-writing-plan]').count(), 2)
  await page.locator('[data-writing-plan="p1"]').click()
  await settle()
  // 組み立ての途中でも、問題文を開いて読み返せる。
  // 組み立ての途中の問題文は①〜④だけを切り替える（構成の選択は出さない）。
  assert.equal(await page.locator('[data-writing-exam-toggle] [data-writing-exam]').count(), 1)
  assert.deepEqual(await page.locator('[data-writing-exam-midway-tab]').evaluateAll((tabs) => tabs.map((tab) => tab.dataset.writingExamMidwayTab)), ['words', 'literal', 'svoc', 'japanese'])
  assert.equal(await page.locator('[data-writing-exam-toggle] [data-writing-plans]').count(), 0)
  // 候補は構成の模範解答の書き出し（3本の模範解答の最初の一文）で、どれにも和訳がつく
  // （requests/2026-12-12-writing-model-tree.json）。
  assert.deepEqual(await page.locator('[data-writing-start]').evaluateAll((items) => items.map((item) => item.dataset.writingStart)), ['the:tour.a', 'think:tour.a', 'the:tour.b'])
  assert.equal(await page.locator('[data-writing-translation]').count(), 3)
  await chooseAndArrange('p1', 0, 'the', 'tour.b')
  assert.match(await page.locator('[data-writing-arrange-translation]').innerText(), /農場ツアーのほうが楽しそう/)
  const text = await page.locator('.study-app-content').innerText()
  assert.doesNotMatch(text, /先頭のカード/)
  await clickButton('次の区切りへ')
  // 農場ツアーを選んだので、次の内容の候補は農場ツアーの理由だけになる。
  // 農場ツアーを選んだので、次の候補は農場ツアーの模範解答の理由だけになる。
  const starts = await page.locator('[data-writing-start]').evaluateAll((items) => items.map((item) => item.dataset.writingStart))
  assert.deepEqual(starts, ['because:farm1.a'])
  // 違う位置に置いたカードは赤になり、押すと戻せる。先頭のカードは戻せない。
  await page.locator('[data-writing-start="because:farm1.a"]').click()
  await settle()
  await page.locator('[data-writing-bank] button', { hasText: /^jam$/ }).click()
  assert.ok(await page.locator('[role="alert"]').isVisible())
  await page.locator('[data-writing-placed] button').nth(1).click()
  await settle()
  assert.equal(await page.locator('[data-writing-placed] [data-writing-locked]').count(), 1)
  // ひとつ戻ると、書き出しの語と内容を選び直せる。
  await page.locator('button[aria-label="ひとつ戻る"]').click()
  await settle()
  await page.locator('[data-writing-start="because:farm1.a"]').waitFor()
  await chooseAndArrange('p1', 1, 'because', 'farm1.a')
  await clickButton('次の区切りへ')
  await chooseAndArrange('p1', 2, 'by', 'farmHow.a')
  assert.equal(await overflow(), null)
  await clickButton('答案を完成する')
  const essay = await page.locator('[data-writing-essay]').innerText()
  assert.equal(essay, 'The Farm Tour sounds like more fun because the students can learn to make jam from local fruit by asking the farmers questions in easy Japanese.')
  // 結果には、選んだ構成の模範解答3本を出す。
  assert.equal(await page.locator('[data-writing-model]').count(), 3)
  const record = await page.evaluate(() => window.__writingTest.store.getState().writingProgress.wt_3_tour_choice)
  assert.equal(record.completed, 1)
  assert.equal(record.lastText, essay)
})

test('大学入試の長い課題（チャレンジ）：内容の候補は英語だけで、構成の区切りを全部並べて条件の語数の答案になる', async () => {
  await open('writingPlay', { exerciseId: 'wt_1_business_npo', mode: 'free', writingExamView: 'check' })
  await page.locator('[data-writing-plan="p2"]').click()
  await settle()
  const slots = await page.evaluate(() => window.__writingTest.exercise().plans.find((plan) => plan.id === 'p2').slots.length)
  for (let index = 0; index < slots; index += 1) {
    // 候補は模範解答の文だけ（1〜3つ）で、どれにも和訳がつく。
    const count = await page.locator('[data-writing-start]').count()
    assert.ok(count >= 1 && count <= 3, `${index}: 候補${count}つ`)
    assert.equal(await page.locator('[data-writing-translation]').count(), count)
    const first = page.locator('[data-writing-start]').first()
    const [exprKey, optionId] = (await first.getAttribute('data-writing-start')).split(':')
    await chooseAndArrange('p2', index, exprKey, optionId)
    assert.equal(await overflow(), null, optionId)
    await clickButton(index + 1 === slots ? '答案を完成する' : '次の区切りへ')
  }
  const essay = await page.locator('[data-writing-essay]').innerText()
  const [min, max] = await page.evaluate(() => window.__writingTest.exercise().wordRange)
  const words = essay.match(/[A-Za-z0-9]+(?:[’'][A-Za-z]+)*(?:-[A-Za-z0-9]+)*/g).length
  assert.ok(words >= min && words <= max, `${words}語`)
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
