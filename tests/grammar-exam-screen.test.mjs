// 入試をもとにした文法の問題を、375px の Chromium の開発版のアプリで解く（requests/2026-12-26-grammar-exam-questions.json）。
// 中身は tests/grammar-exam-questions.test.mjs が全1,270問をデータで確かめる。ここでは入口の「入試」の区分から
// テストに入って戻れることと、形式ごとに崩れやすい代表を開いて、はみ出さずに解けることを確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { GRAMMAR_EXAM } from '../src/data/grammar-exam/index.js'
import { GRAMMAR_EXAM_REFERENCES } from '../src/data/exam-references/english.js'
import { wordOrderFrame } from '../src/data/word-order-alternatives.js'
import { longestText, longestUnbreakable, representatives } from './representatives.mjs'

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

async function waitScreen(screen) {
  await page.waitForFunction((name) => {
    const main = document.querySelector('.study-app-content')
    return window.__grammarExamTest?.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]')
  }, screen, { timeout: 30_000 })
  await settle()
}

const overflow = () => page.evaluate((width) => {
  const out = []
  if (document.scrollingElement.scrollWidth > width) out.push(`ページの幅 ${document.scrollingElement.scrollWidth}px`)
  for (const element of document.querySelectorAll('.study-app-content *')) {
    const rect = element.getBoundingClientRect()
    if (rect.width && rect.right > width + 0.5) {
      out.push(`${element.tagName.toLowerCase()} ${element.textContent.slice(0, 20)} の右端 ${Math.round(rect.right)}px`)
      break
    }
  }
  return out
}, WIDTH)

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-grammar-exam-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: WIDTH, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    // 文法のデータは、まだ読み込まれていない（画面を開くときに読む）ので、同じ道で読む。
    const grammar = await import(moduleUrl('/src/data/grammar.js') ?? '/src/data/grammar.js')
    // 正解で自動で次へ進む設定のままだと、機械が混んだときに解説を見る前に次の問題へ移って落ちる（2026-12-27）。
    useStore.getState().setContentSetting(null, 'autoAdvanceCorrect', false)
    window.__grammarExamTest = { store: useStore, grammar }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})


const store = (run, arg) => page.evaluate(run, arg)
const next = () => page.locator('.study-app-content ~ * button, .study-app-content button').filter({ hasText: /^(次へ|結果を見る)/ }).last().click()

test('文法の入口の「入試」から高校入試・大学入試を選び、単元のテストに入って同じ所へ戻れる', async () => {
  await store(() => window.__grammarExamTest.store.getState().navigate('grammar'))
  await waitScreen('grammar')
  await page.click('[data-grammar-division="exam"]')
  await settle()
  for (const [track, units] of [['high', 43], ['university', 84]]) {
    await page.click(`[data-grammar-tab="${track}"]`)
    await settle()
    assert.equal(await page.locator('[data-grammar-contents] > li').count(), units, track)
    assert.deepEqual(await overflow(), [], track)
  }
  assert.equal(await page.locator('[data-grammar-question-type]').count(), 10)
  await page.click('[data-grammar-question-type="error"]')
  await page.locator('[data-grammar-exam-track="university"] button', { hasText: 'テスト' }).click()
  await waitScreen('grammarQuiz')
  assert.equal(await page.locator('[data-grammar-exam-question="error"]').count(), 1)
  await store(() => window.__grammarExamTest.store.getState().back())
  await waitScreen('grammar')
  assert.equal(await page.locator('[data-grammar-exam-track="university"]').count(), 1, '入試の区分・大学入試のまま戻る')
})

test('形式ごとの代表の問題が、はみ出さずに出て、解けて、参考にした入試と解説が出る', async () => {
  const items = representatives(GRAMMAR_EXAM, {
    group: (item) => `${item.questionType}${item.sameSentence ? '-同じ文' : ''}${item.extraWords ? '-使わない語' : ''}`,
    measures: {
      問題文: (item) => longestText(item.source ?? '', item.q, item.answer),
      選択肢: (item) => longestText(item.choices),
      語の長さ: (item) => longestUnbreakable(item.answer, item.choices),
      解説: (item) => longestText(item.explain, Object.values(item.choiceNotes ?? {})),
    },
  })
  assert.ok(items.length >= 11)
  await store(() => window.__grammarExamTest.store.getState().navigate('grammar'))
  await waitScreen('grammar')
  await store((ids) => window.__grammarExamTest.store.getState().navigate('grammarQuiz', {
    source: { type: 'grammarList', ids, preserveOrder: true }, title: '代表', size: 0, returnTo: { screen: 'grammar', params: {} },
  }), items.map((item) => item.id))
  await waitScreen('grammarQuiz')
  for (const item of items) {
    assert.ok((await page.locator('.study-app-content').innerText()).includes(`〔参考：${GRAMMAR_EXAM_REFERENCES[item.examRef]}〕`), item.id)
    assert.deepEqual(await overflow(), [], `${item.id} 問題`)
    assert.equal(await page.locator('.study-app-content').evaluate((area) => area.scrollTop), 0, `${item.id} は問題文の頭から見せる`)
    if (process.env.GRAMMAR_EXAM_SHOTS) await page.screenshot({ path: `${process.env.GRAMMAR_EXAM_SHOTS}/${item.id}-q.png` })
    if (item.questionType === 'error') assert.equal(await page.locator('[data-grammar-underline]').count(), 4, item.id)
    if (item.questionType === 'word-order') {
      const words = wordOrderFrame(item.id, item.answer).target.split(' ')
      const bank = page.locator('[data-word-order-bank] button')
      assert.equal(await bank.count(), words.length + (item.extraWords?.length ?? 0), item.id)
      for (const word of words) {
        const labels = await bank.evaluateAll((buttons) => buttons.map((button) => [button.innerText.trim(), button.disabled]))
        await bank.nth(labels.findIndex(([text, disabled]) => text === word && !disabled)).click()
      }
      await page.locator('button', { hasText: /^答え合わせ/ }).click()
    } else {
      const choices = await page.locator('.study-app-content button.border-2').evaluateAll((buttons) => buttons.map((button) => button.querySelector('.flex-1')?.textContent.trim() ?? ''))
      // 選ぶ問題は「わからない」のほかに3つ、誤りの指摘は4つの下線部を文の順に全部出す。
      const shown = choices.filter((choice) => item.choices.includes(choice))
      assert.equal(shown.length, item.questionType === 'error' ? 4 : 3, item.id)
      if (item.questionType === 'error') assert.deepEqual(shown, [...item.choices], item.id)
      assert.ok(shown.includes(item.answer), item.id)
      await page.locator('.study-app-content button.border-2').nth(choices.indexOf(item.answer)).click()
    }
    await page.waitForSelector('[data-grammar-explanation]')
    assert.equal(await store((id) => window.__grammarExamTest.store.getState().srs[id]?.correct ?? 0, item.id) > 0, true, `${item.id} が正解にならない`)
    if (item.questionType === 'error') assert.match(await page.locator('[data-grammar-correction]').innerText(), /→/, item.id)
    assert.deepEqual(await overflow(), [], `${item.id} 答え合わせ`)
    if (process.env.GRAMMAR_EXAM_SHOTS) await page.screenshot({ path: `${process.env.GRAMMAR_EXAM_SHOTS}/${item.id}.png` })
    await next()
    await settle()
  }
  // 全問正解の結果まで進む（紙吹雪の絵文字は画面の外へ飛ぶ飾りなので、幅は数えない）。
  await waitScreen('sessionResult')
})
