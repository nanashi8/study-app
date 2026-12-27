// 文法の「なぜ、この語順・この形？」の説明が画面に出るかを、375px の Chromium の開発版のアプリで確かめる
// （requests/2026-12-27-grammar-why-explanations.json）。全6,177問・152ページ・228件の中身は tests/grammar-whys.test.mjs が
// データで確かめる。ここでは、崩れやすい代表だけを開く。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { GRAMMAR_PRACTICE } from '../src/data/grammar.js'
import { GRAMMAR_REFERENCE_UNITS } from '../src/data/grammar-reference/index.js'
import { GRAMMAR_STRAND_REFERENCES } from '../src/data/grammar-reference/strands.js'
import { WRITING_EXERCISES, WRITING_GRAMMAR, WRITING_THEME_EXAMS } from '../src/data/writing.js'
import { DICTATION_ITEMS } from '../src/data/dictation.js'
import {
  grammarWhysForDictation, grammarWhysForQuestion, grammarWhysForStrand, grammarWhysForUnit, grammarWhysForWriting,
} from '../src/data/grammar-whys/index.js'
import { longestText, longestUnbreakable, representatives } from './representatives.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const WIDTH = 375
const SHOTS = process.env.GRAMMAR_WHY_SHOTS
const NEITHER = 'gr_nyushi_2_inversion_03'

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
const store = (run, arg) => page.evaluate(run, arg)
const open = async (screen, params = {}) => {
  await store(([name, value]) => window.__whyStore.getState().navigate(name, value), [screen, params])
  await page.waitForFunction((name) => {
    const main = document.querySelector('.study-app-content') ?? document.querySelector('main')
    return window.__whyStore.getState().screen === name && main && !main.innerText.includes('画面を読み込み中')
  }, screen, { timeout: 30_000 }).catch(async (error) => {
    const state = await store(() => [window.__whyStore?.getState().screen, document.body.innerText.slice(0, 300)])
    throw new Error(`${screen} が開かない：いまの画面 ${state.join('｜')}`, { cause: error })
  })
  await settle()
}
const shownWhys = () => page.locator('[data-grammar-why]').evaluateAll((items) => items.map((item) => item.dataset.grammarWhy))
const shot = async (name) => {
  if (!SHOTS) return
  await page.locator('[data-grammar-why]').first().scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${SHOTS}/${name}.png` })
}
const overflow = () => page.evaluate((width) => {
  const out = []
  if (document.scrollingElement.scrollWidth > width) out.push(`ページの幅 ${document.scrollingElement.scrollWidth}px`)
  for (const element of document.querySelectorAll('[data-grammar-why], [data-grammar-why] *')) {
    const rect = element.getBoundingClientRect()
    if (rect.width && rect.right > width + 0.5) out.push(`${element.textContent.slice(0, 20)} の右端 ${Math.round(rect.right)}px`)
  }
  return out.slice(0, 3)
}, WIDTH)

const whyTexts = (whys) => whys.flatMap((why) => [why.q, why.a, ...(why.ex ?? []).flatMap((example) => [example.en, example.ja])]).flat()
const measures = (whysOf) => ({
  数: (item) => whysOf(item).length,
  長さ: (item) => whyTexts(whysOf(item)).join('').length,
  文: (item) => longestText(whyTexts(whysOf(item))),
  語: (item) => longestUnbreakable(whyTexts(whysOf(item))),
})
const pageWhys = (rows) => rows.map(({ why }) => why)

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-grammar-whys-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: WIDTH, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  page.setDefaultTimeout(10_000)
  page.on('pageerror', (error) => console.log('画面のエラー', error.message))
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const url = performance.getEntriesByType('resource').map((entry) => entry.name)
      .find((name) => new URL(name).pathname === '/src/store/useStore.js')
    window.__whyStore = (await import(url)).useStore
    // 正解のあとの自動送りが、次のテストの画面を開いたあとに結果の画面へ移してしまうので切る。
    window.__whyStore.getState().setContentSetting(null, 'autoAdvanceCorrect', false)
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

test('文法の問題に答えると、解説の下に語順・形の理由が出る', async () => {
  const items = representatives(
    GRAMMAR_PRACTICE.filter((item) => item.choices?.length === 4 && !['word-order', 'inflection-table'].includes(item.questionType)),
    { group: () => '選ぶ問題', measures: measures(grammarWhysForQuestion) },
  )
  const ids = [...new Set([NEITHER, ...items.map((item) => item.id)])]
  await open('grammar')
  await open('grammarQuiz', { source: { type: 'grammarList', ids, preserveOrder: true }, title: '代表', size: 0, returnTo: { screen: 'grammar', params: {} } })
  for (const id of ids) {
    const item = GRAMMAR_PRACTICE.find((entry) => entry.id === id)
    assert.deepEqual(await shownWhys(), [], `${id}: 答える前は出さない`)
    await page.locator('button', { hasText: 'わからない' }).first().click()
    await page.waitForSelector('[data-grammar-explanation]')
    assert.deepEqual(await shownWhys(), grammarWhysForQuestion(item).map((why) => why.id), id)
    assert.deepEqual(await overflow(), [], id)
    await shot(id)
    await page.locator('button', { hasText: /^(次へ|結果を見る)/ }).last().click()
    await settle()
  }
})

test('参考書の単元と系統のページに「なぜ、そうなる？」が例文つきで出る', async () => {
  const units = representatives(GRAMMAR_REFERENCE_UNITS, { group: () => '単元', measures: measures((unit) => pageWhys(grammarWhysForUnit(unit.id))) })
  const strands = representatives(GRAMMAR_STRAND_REFERENCES, { group: () => '系統', measures: measures((strand) => pageWhys(grammarWhysForStrand(strand.id))) })
  const pages = [
    ...units.map((unit) => ['grammarReference', { unitId: unit.id }, grammarWhysForUnit(unit.id), unit.id]),
    ...strands.map((strand) => ['grammarStrandReference', { strandId: strand.id }, grammarWhysForStrand(strand.id), strand.id]),
  ]
  for (const [screen, params, rows, id] of pages) {
    await open(screen, params)
    await page.waitForSelector('[data-grammar-ref-whys]')
    assert.deepEqual(await shownWhys(), rows.map(({ why }) => why.id), id)
    assert.deepEqual(await overflow(), [], id)
    for (const count of await page.locator('[data-grammar-why]').evaluateAll((items) => items.map((item) => item.querySelectorAll('p[lang="en"]').length))) {
      assert.ok(count >= 1, `${id}: 例文がない説明がある`)
    }
    await shot(id)
  }
  // 説明の中の英単語も、本文と同じように押すと意味が出る。
  await page.locator('[data-grammar-why] [data-grammar-ref-word]').first().click()
  await page.waitForSelector('[aria-label="意味の窓を閉じる"]')
})

test('英作文の文法（一覧・復習）とディクテーションの解説にも出る', async () => {
  const grammar = representatives(WRITING_GRAMMAR, { group: () => '英作文', measures: measures((item) => grammarWhysForWriting(item.id)) })
  await store((ids) => window.__whyStore.setState({ myGrammarList: ids }), grammar.map((item) => item.id))
  await open('myGrammar')
  assert.deepEqual(await shownWhys(), grammar.flatMap((item) => grammarWhysForWriting(item.id).map((why) => why.id)))
  assert.deepEqual(await overflow(), [])
  await open('writingGrammarReview')
  assert.deepEqual(await shownWhys(), [], '開く前は出さない')
  await page.locator('button', { hasText: '解説を見る' }).click()
  await page.waitForSelector('[data-grammar-whys]')
  assert.deepEqual(await overflow(), [])
  await shot('writing-review')

  const [item] = representatives(DICTATION_ITEMS, { group: () => '文', measures: { 長さ: (entry) => whyTexts(grammarWhysForDictation(entry.id)).join('').length } }).slice(-1)
  await store(() => window.__whyStore.getState().setContentSetting(null, 'autoAdvanceCorrect', false))
  await open('dictationPlay', { source: { type: 'dictationList', ids: [item.id] }, title: '代表', returnTo: { screen: 'dictation' } })
  const bank = page.locator('button[aria-label$="を次に置く"]')
  for (const word of item.text.split(/\s+/)) {
    const labels = await bank.allInnerTexts()
    // 文頭の The と途中の the は別のカードなので、書いてあるとおりのカードを取る。
    const index = labels.findIndex((label) => label.trim() === word)
    assert.ok(index >= 0, `${item.id}: ${word} のカードがない`)
    await bank.nth(index).click()
    await settle()
  }
  assert.deepEqual(await shownWhys(), [], '答えを確定する前は出さない')
  await page.locator('button', { hasText: '確定' }).last().click()
  await page.waitForSelector('[data-dictation-explanation]')
  assert.deepEqual(await shownWhys(), grammarWhysForDictation(item.id).map((why) => why.id))
  assert.deepEqual(await overflow(), [])
  await shot('dictation')
})

test('実力診断の結果で、文法の問題の解説の下にも出る', async () => {
  await open('diagnostic')
  await page.locator('button', { hasText: /診断/ }).last().click()
  const result = page.locator('[data-diagnostic-explanation]').first()
  for (let count = 0; count < 80 && !(await page.locator('[data-diagnostic-explanation]').count()); count += 1) {
    await page.locator('button', { hasText: 'わからない' }).last().click()
    await page.locator('button', { hasText: /^(次の問題へ|診断結果を見る)/ }).last().click()
    await settle()
  }
  await result.waitFor({ state: 'attached' })
  assert.ok((await shownWhys()).length >= 1)
  assert.deepEqual(await overflow(), [])
  await shot('diagnostic')
})

test('英作文で語順を並べ終えると、使った文法の「なぜ」が出る', async () => {
  const exercise = WRITING_EXERCISES.find((item) => WRITING_THEME_EXAMS[item.id])
  await open('writingPlay', { exerciseId: exercise.id, mode: 'theme', returnTo: { screen: 'writing' } })
  if (!(await page.locator('[data-writing-plans]').count())) await page.locator('[data-reading-step-tab="check"]').first().click()
  await page.locator('[data-writing-plans] button').first().click()
  await page.locator('[data-writing-start]').first().click()
  const bank = page.locator('[data-writing-bank] button')
  const wrong = page.locator('[data-writing-placed] button[aria-label$="この位置ではありません"]')
  while (!(await page.locator('[data-writing-explanation]').count())) {
    const cards = await bank.count()
    assert.ok(cards, '並べるカードがない')
    // 違う位置なら赤くなる。戻したカードは最後に並ぶので、いつも先頭のカードを試せば一回りで正しいカードに当たる。
    let placed = false
    for (let turn = 0; turn < cards && !placed; turn += 1) {
      await bank.first().click()
      placed = !(await wrong.count())
      if (!placed) await wrong.first().click()
    }
    assert.ok(placed, '次に置けるカードがない')
  }
  assert.ok((await shownWhys()).length >= 1)
  assert.deepEqual(await overflow(), [])
  await shot('writing-play')
})
