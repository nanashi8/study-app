// 現代文の本文の記号・括弧・波線の出し入れを、画面下部の枠の「記号」の欄から押す（依頼台帳 requests/2026-12-11-gendai-marks-dock.json）。
// 記号を付けた国語の本文は現代文の全28本（古文・漢文には付けていない）。全28本を 375px で開き、次を確かめる。
//   置き場所 … 出し入れの 記号・括弧・波線・全て は下部の枠の「記号」の欄にあり、本文の画面の中には置かない。凡例は本文の前（縦書きなので右）に残す。
//   出し入れ … 1つずつ押すと、その印だけが見えなくなり（記号の図形・例示の括弧・波線の絵）、もう一度押すと戻る。「全て」でまとめて切り替わる。
//   動かない … どの切り替えでも本文の字の位置は動かない。
//   出る間   … 本文の画面を離れると「記号」の欄は消える。見え方はアプリを開いている間、ほかの本文を開いても同じ。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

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
    cacheDir: 'node_modules/.vite-gendai-marks-dock-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1 })
  // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === '/src/store/useStore.js')
    const { useStore } = await import(moduleUrl)
    window.__marksDockTest = useStore
    // 現代文は左へ続く縦書き（requests/2026-12-28-kokugo-vertical-app.json）。測った箱を「行の向き＝左右、傍線を引く字の右＝下」に
    // 置きかえて、横書きと同じ基準で確かめる。
    window.__turn = (r) => ({ left: r.top, right: r.bottom, top: r.left, bottom: r.right, width: r.height, height: r.width })
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

const settle = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))

async function openPassage(passageId) {
  await page.evaluate((id) => window.__marksDockTest.getState().navigate('gendaiLesson', { passageId: id, readingView: 'svoc' }), passageId)
  await page.waitForSelector(`[data-gendai-lesson="${passageId}"] [data-gendai-passage-text]`, { timeout: 30_000 })
  // 2026-12-18 から本文の画面は ①準備 ②本文 ③構造 ④問題 の4段で、下部の枠は「段」が前に出る。左の切り替えで「記号」を選ぶ
  // （requests/2026-12-18-gendai-reading-structure.json）。
  await page.click('[data-study-dock-tab="marks"]')
  await page.waitForSelector('[data-gendai-marks-slot] [data-gendai-marks-dock]', { state: 'visible', timeout: 10_000 })
  await settle()
}

// 本文の字の位置・印の見え方・ボタンの置き場所を測る。
const measure = () => {
  const box = document.querySelector('[data-gendai-passage-text]')
  const origin = __turn(box.getBoundingClientRect())
  const positions = []
  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    // 縦書きの数字の部品（data-vertical-piece）に字を移した、空の文字は測らない。
    if (!node.data || node.parentElement.closest('[data-dm-overlay], [data-sentence-number]')) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    const r = __turn(range.getBoundingClientRect())
    positions.push(`${Math.round(r.left - origin.left)},${Math.round(r.top - origin.top)}`)
  }
  const visibleShapes = [...box.querySelectorAll('[data-dm-overlay] svg')].filter((svg) => getComputedStyle(svg).visibility !== 'hidden').length
  const visibleParens = [...box.querySelectorAll('[data-gendai-example-paren]')].filter((paren) => getComputedStyle(paren).visibility !== 'hidden').length
  const visibleWaves = [...box.querySelectorAll('.gd-wavy')].filter((wave) => getComputedStyle(wave).backgroundImage !== 'none').length
  // 評論文のキーセンテンスの赤の背景（2026-12-13 requests/2026-12-13-key-sentence-red.json）
  const visibleKeys = [...box.querySelectorAll('[data-gendai-key]')].filter((node) => getComputedStyle(node).backgroundColor !== 'rgba(0, 0, 0, 0)').length
  // 論理の印の下線と札（2026-12-18 requests/2026-12-18-gendai-reading-structure.json）
  const visibleLogic = [...box.querySelectorAll('.gd-logic')].filter((node) => getComputedStyle(node).borderLeftColor !== 'rgba(0, 0, 0, 0)').length
    + [...box.querySelectorAll('[data-gendai-marked-text] [data-gendai-logic-badge]')].filter((node) => getComputedStyle(node).visibility !== 'hidden').length
  const dock = document.querySelector('[data-gendai-marks-slot] [data-gendai-marks-dock]')
  const toggles = Object.fromEntries([...(dock?.querySelectorAll('[data-gendai-dm-toggle]') ?? [])]
    .map((button) => [button.dataset.gendaiDmToggle, button.getAttribute('aria-pressed')]))
  const contentToggles = [...document.querySelectorAll('[data-gendai-dm-toggle]')].filter((button) => !button.closest('[data-gendai-marks-slot]')).length
  const legendAbovePassage = (() => {
    const legend = document.querySelector('[data-gendai-dm-legend]')
    return Boolean(legend) && legend.getBoundingClientRect().left >= box.getBoundingClientRect().right - 1
  })()
  return { positions, visibleShapes, visibleParens, visibleWaves, visibleKeys, visibleLogic, toggles, contentToggles, legendAbovePassage, all: { shapes: box.querySelectorAll('[data-dm-overlay] svg').length, parens: box.querySelectorAll('[data-gendai-example-paren]').length, waves: box.querySelectorAll('.gd-wavy').length, keys: box.querySelectorAll('[data-gendai-key]').length, logic: box.querySelectorAll('.gd-logic').length + box.querySelectorAll('[data-gendai-marked-text] [data-gendai-logic-badge]').length } }
}

const click = async (key) => {
  await page.click(`[data-gendai-marks-slot] [data-gendai-dm-toggle="${key}"]`)
  await settle()
}

test('現代文の全28本で、記号・括弧・波線・赤を画面下部の枠の「記号」から出し入れでき、本文の字は動かない', { timeout: 600_000 }, async () => {
  assert.equal(GENDAI_PASSAGES.length, 28)
  const problems = []
  const totals = { shapes: 0, parens: 0, waves: 0, keys: 0 }
  for (const passage of GENDAI_PASSAGES) {
    await openPassage(passage.id)
    const start = await page.evaluate(measure)
    const where = passage.id
    for (const key of Object.keys(totals)) totals[key] += start.all[key]
    if (start.contentToggles) problems.push(`${where}: 本文の画面の中に出し入れのボタンが ${start.contentToggles} 個ある`)
    if (!start.legendAbovePassage) problems.push(`${where}: 凡例が本文の上にない`)
    if (JSON.stringify(start.toggles) !== JSON.stringify({ mark: 'true', paren: 'true', wavy: 'true', key: 'true', logic: 'true', all: 'true' })) problems.push(`${where}: 下部の枠のボタンが全部出ている状態でない（${JSON.stringify(start.toggles)}）`)
    if (start.visibleShapes !== start.all.shapes || start.visibleParens !== start.all.parens || start.visibleWaves !== start.all.waves || start.visibleKeys !== start.all.keys) problems.push(`${where}: 開いたときに隠れている印がある`)
    const expectHidden = (state, label, { shapes = false, parens = false, waves = false, keys = false, logic = false }) => {
      if (state.positions.join(' ') !== start.positions.join(' ')) problems.push(`${where} ${label}: 本文の字が動いた`)
      if ((state.visibleShapes === 0) !== (shapes || start.all.shapes === 0) || (!shapes && state.visibleShapes !== start.all.shapes)) problems.push(`${where} ${label}: 記号の図形 ${state.visibleShapes}/${start.all.shapes}`)
      if ((state.visibleParens === 0) !== (parens || start.all.parens === 0) || (!parens && state.visibleParens !== start.all.parens)) problems.push(`${where} ${label}: 括弧 ${state.visibleParens}/${start.all.parens}`)
      if ((state.visibleWaves === 0) !== (waves || start.all.waves === 0) || (!waves && state.visibleWaves !== start.all.waves)) problems.push(`${where} ${label}: 波線 ${state.visibleWaves}/${start.all.waves}`)
      if ((state.visibleKeys === 0) !== (keys || start.all.keys === 0) || (!keys && state.visibleKeys !== start.all.keys)) problems.push(`${where} ${label}: 赤 ${state.visibleKeys}/${start.all.keys}`)
      if ((state.visibleLogic === 0) !== (logic || start.all.logic === 0) || (!logic && state.visibleLogic !== start.all.logic)) problems.push(`${where} ${label}: 論理の印 ${state.visibleLogic}/${start.all.logic}`)
    }
    for (const [key, hidden] of [['mark', { shapes: true }], ['paren', { parens: true }], ['wavy', { waves: true }], ['key', { keys: true }], ['logic', { logic: true }]]) {
      await click(key)
      const off = await page.evaluate(measure)
      expectHidden(off, `${key} を消す`, hidden)
      if (off.toggles[key] !== 'false' || off.toggles.all !== 'false') problems.push(`${where}: ${key} を押してもボタンの状態が変わらない`)
      await click(key)
      expectHidden(await page.evaluate(measure), `${key} を戻す`, {})
    }
    await click('all')
    expectHidden(await page.evaluate(measure), '全てを消す', { shapes: true, parens: true, waves: true, keys: true, logic: true })
    await click('all')
    expectHidden(await page.evaluate(measure), '全てを戻す', {})
  }
  assert.deepEqual(problems, [])
  // 28本の印の合計（tests/gendai-discourse-marks.test.mjs の台帳の数と同じ本文。図形は行をまたぐと行ごとに描く）。
  assert.ok(totals.shapes >= 153, `記号の図形 ${totals.shapes}`)
  assert.equal(totals.parens, 26, '例示の13文の文頭と文末の括弧')
  assert.ok(totals.waves > 0)
  // 評論18本のキーセンテンス135文（tests/key-sentences.test.mjs）
  assert.equal(totals.keys, 135)
})

test('見え方はほかの本文を開いても同じで、本文の画面を離れると「記号」の欄は消える', { timeout: 120_000 }, async () => {
  const [first, second] = GENDAI_PASSAGES
  await openPassage(first.id)
  await click('wavy')
  await openPassage(second.id)
  const state = await page.evaluate(measure)
  assert.equal(state.toggles.wavy, 'false')
  assert.equal(state.visibleWaves, 0)
  await click('wavy')
  await page.evaluate(() => window.__marksDockTest.getState().navigate('gendaiHome', {}))
  await page.waitForFunction(() => !document.querySelector('[data-gendai-passage-text]'), null, { timeout: 10_000 })
  await settle()
  assert.equal(await page.locator('[data-gendai-marks-slot]').count(), 0)
})
