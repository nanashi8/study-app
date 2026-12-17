// 数学の入試の計算の画面（requests/2026-12-11-math-calc-from-exams.json の calc-screen-scroll）。
// 中身は tests/math-calc-drill.test.mjs と math-calc-drill-verify.test.mjs がデータで全420問を確かめる。
// 画面は 375px の Chromium で代表だけを開く：数学マップの入口 → 単元の一覧、単元の③問題演習の入口 → 解く画面、
// 誤りの一手を選ぶと説明が出て同じ段にとどまり、正しい一手を選ぶと段が下に積み上がって見える所まで送られ、
// 最後まで解くと一手の流れと結果が出る。式のいちばん長い問題も、画面の横にはみ出さない。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { MATH_CALC_PROBLEMS, mathCalcProblem } from '../src/data/math-calc.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const WIDTH = 375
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

const settle = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))

async function waitScreen(screen) {
  await page.waitForFunction((name) => {
    const main = document.querySelector('.study-app-content')
    return window.__calcTest?.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]')
  }, screen, { timeout: 30_000 })
  await settle()
}

const go = async (screen, params = {}) => {
  // 同じ画面のまま開き直すと前の問題が残るので、いったん一覧へ出てから開く
  if (await page.evaluate((name) => window.__calcTest.store.getState().screen === name, screen)) {
    await page.evaluate(() => window.__calcTest.store.getState().navigate('mathCalc', {}))
    await waitScreen('mathCalc')
  }
  await page.evaluate(([name, args]) => window.__calcTest.store.getState().navigate(name, args), [screen, params])
  await waitScreen(screen)
}

/** いまの段で、正しい一手（ok）か、n 番めの誤りの一手を押す。 */
async function pick(choice) {
  const current = page.locator('[data-math-calc-current]')
  await current.locator(`[data-math-calc-choice="${choice}"]`).click()
  await settle()
}

const inView = (selector) => page.evaluate((sel) => {
  const element = document.querySelector(sel)
  if (!element) return false
  const box = element.getBoundingClientRect()
  return box.top < window.innerHeight && box.bottom > 0
}, selector)

const overflowX = () => page.evaluate((width) => {
  const wide = []
  for (const element of document.querySelectorAll('.study-app-content *')) {
    // SVG の中の線（KaTeX の根号など）は、外の svg の枠で切られるので svg の枠で見る
    // KaTeX の読み上げ用の MathML は見えない
    if (element.closest('.katex-mathml')) continue
    if (element instanceof SVGElement && element.tagName.toLowerCase() !== 'svg') continue
    const box = element.getBoundingClientRect()
    if (box.width === 0) continue
    // KaTeX の式は横にずらせる枠（overflow-x-auto）の中なら許す
    if (element.closest('.overflow-x-auto') && element.closest('.katex')) continue
    if (box.right > width + 1) wide.push(`${element.tagName}.${String(element.className).slice(0, 40)} ${Math.round(box.right)}`)
  }
  return wide.slice(0, 5)
}, WIDTH)

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-math-calc-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: WIDTH, height: 740 }, isMobile: true, hasTouch: true })
  // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    window.__calcTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

test('数学マップの入口から入試の計算の一覧へ行け、中学9・高校12の単元が並び、単元から解く画面を開ける', async () => {
  await go('mathMap')
  await page.locator('[data-math-calc-entry]').click()
  await waitScreen('mathCalc')
  assert.equal(await page.locator('[data-math-calc-unit]').count(), 21)
  assert.deepEqual(await overflowX(), [])
  await page.locator('[data-math-calc-start="pn"]').click()
  await waitScreen('mathCalcSolve')
  const id = await page.locator('[data-math-calc-question]').getAttribute('data-math-calc-question')
  assert.match(id, /^mc-pn-\d{2}$/)
})

test('単元の③問題演習の入口（入試の計算）から、その単元の問題を解く画面を開ける', async () => {
  await go('mathIntro', { unitId: 'diff', step: 'practice' })
  await page.locator('[data-math-unit-calc="diff"]').click()
  await waitScreen('mathCalcSolve')
  const id = await page.locator('[data-math-calc-question]').getAttribute('data-math-calc-question')
  assert.match(id, /^mc-diff-\d{2}$/)
})

test('誤りの一手は説明が出て同じ段にとどまり、正しい一手で段が下に積み上がって見える所まで送られ、最後に一手の流れと結果が出る', async () => {
  // 段の多い問題（高校）と短い問題（中学）を代表に。
  for (const problemId of ['mc-diff3-20', 'mc-pn-01']) {
    const problem = mathCalcProblem(problemId)
    await go('mathCalcSolve', { ids: [problemId], preserveOrder: true, title: '確かめ' })
    assert.equal(await page.locator('[data-math-calc-question]').getAttribute('data-math-calc-question'), problemId)
    // 1段め：誤りの一手を押す → 説明が出て、選んだ候補は押せなくなり、段は進まない
    await pick('wrong-0')
    assert.equal(await page.locator('[data-math-calc-miss-note="0-0"]').count(), 1)
    assert.equal(await page.locator('[data-math-calc-current]').getAttribute('data-math-calc-current'), '0')
    assert.ok(await page.locator('[data-math-calc-choice="wrong-0"]').isDisabled())
    for (let index = 0; index < problem.steps.length; index += 1) {
      await pick('ok')
      await page.waitForTimeout(450)
      assert.equal(await page.locator('[data-math-calc-done]').count(), index + 1, `${problemId} ${index + 1}段め`)
      // 解いた段には考え方が出る
      assert.ok((await page.locator(`[data-math-calc-why="${index}"]`).innerText()).length > 0)
      if (index < problem.steps.length - 1) assert.ok(await inView('[data-math-calc-current]'), `${problemId}: 次の段が見える所まで送られていない`)
      assert.deepEqual(await overflowX(), [], `${problemId} ${index + 1}段め`)
    }
    // 1段めで誤りを選んだので、その段の誤りの説明が解いた段にも残る
    assert.equal(await page.locator('[data-math-calc-wrong-note^="0-"]').count() >= 1, true)
    assert.equal(await page.locator('[data-math-calc-flow-step]').count(), problem.steps.length)
    assert.match(await page.locator('[data-math-calc-result-label]').innerText(), /不正解|選び直/)
  }
})

test('「わからない」で残りの段と考え方を全部開け、式のいちばん長い問題も横にはみ出さない', async () => {
  const longest = [...MATH_CALC_PROBLEMS].sort((a, b) => {
    const size = (problem) => Math.max(...[problem.q, problem.answer, ...problem.steps.map((step) => step.tex)].map((tex) => String(tex ?? '').length))
    return size(b) - size(a)
  })[0]
  await go('mathCalcSolve', { ids: [longest.id], preserveOrder: true, title: '確かめ' })
  assert.deepEqual(await overflowX(), [])
  await page.locator('[data-math-calc-unknown]').click()
  await settle()
  assert.equal(await page.locator('[data-math-calc-done]').count(), longest.steps.length)
  assert.equal(await page.locator('[data-math-calc-flow-step]').count(), longest.steps.length)
  assert.deepEqual(await overflowX(), [])
})
