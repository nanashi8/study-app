// 長文の④文型のつなぎの語の目印を画面で確かめる（requests/2026-12-10-discourse-marker-prototype.json。12-11 本採用）。
// 中身（98本・2,753文の目印）は tests/discourse-markers.test.mjs がデータで全件確かめる。ここは試作に使った長文1本
// 「Who Will Drive the Village Bus?」（for example の文・and の並び・逆接・指示語を含む）を幅375pxで開き、
//   ・図形が目印のまとまりの数だけ描かれ、横は語より0.5〜0.75文字、縦は1.5文字の高さ
//   ・図形が、そのまとまりの外の英文の文字（隣の語・, . ・括弧）に重ならない（1px以上あける）
//   ・画面下部の「段」の欄の 記号・二重下線・（ ） の全8通りと「全て」の切り替えで、本文の語の位置が1つも動かない
// を測る。
import test from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const PASSAGE = 'p_pre2plus_rural_bus_future'

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.once('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

// 画面の中で測る：図形ごとの大きさと、まとまりの外の文字との重なり。
function measure() {
  const results = []
  for (const box of document.querySelectorAll('[data-nested-role-sentence]')) {
    const groupNodes = new Map()
    for (const node of box.querySelectorAll('[data-dm-group]')) {
      const key = node.getAttribute('data-dm-group')
      if (!groupNodes.has(key)) groupNodes.set(key, [])
      groupNodes.get(key).push(node)
    }
    const shapes = [...box.querySelectorAll('[data-dm-shape]')]
    // 英文の文字（語・句読点・（ ））の1字ずつの四角
    const chars = []
    const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement
      if (!parent.closest('[lang="en"]') || parent.closest('.sr-only')) continue
      const group = parent.closest('[data-dm-group]')?.getAttribute('data-dm-group') ?? null
      for (let i = 0; i < node.data.length; i++) {
        if (!node.data[i].trim()) continue
        const range = document.createRange()
        range.setStart(node, i)
        range.setEnd(node, i + 1)
        const rect = range.getBoundingClientRect()
        if (rect.width) chars.push({ group, text: node.data[i], rect })
      }
    }
    for (const shape of shapes) {
      const rect = shape.getBoundingClientRect()
      const middle = rect.top + rect.height / 2
      const size = parseFloat(getComputedStyle(box.querySelector('[data-dm-group]')).fontSize)
      // 同じ行の、このまとまりの文字
      const own = chars.filter((item) => item.rect.right > rect.left && item.rect.left < rect.right &&
        Math.abs(item.rect.top + item.rect.height / 2 - middle) < rect.height / 2)
      const groupKey = own.find((item) => item.group != null)?.group ?? null
      const inside = own.filter((item) => item.group === groupKey)
      const textLeft = Math.min(...inside.map((item) => item.rect.left))
      const textRight = Math.max(...inside.map((item) => item.rect.right))
      const others = chars.filter((item) => item.group !== groupKey)
      const hits = others.filter((item) => item.rect.left < rect.right + 1 && item.rect.right > rect.left - 1 &&
        item.rect.top < rect.bottom - 1 && item.rect.bottom > rect.top + 1)
      results.push({
        kind: shape.getAttribute('data-dm-shape'),
        sentence: box.closest('[data-reading-sentence]')?.getAttribute('data-reading-sentence'),
        word: inside.map((item) => item.text).join(''),
        extraEm: (rect.width - (textRight - textLeft)) / size,
        heightEm: rect.height / size,
        hits: hits.map((item) => item.text).join(''),
      })
    }
  }
  return results
}

test('screen: ④で図形が語＋約1文字×1.5文字の大きさで重ならず、記号・二重下線・（ ）の出し入れで文字が動かない', { timeout: 300_000 }, async () => {
  const { chromium } = await import('playwright')
  const port = await freePort()
  const server = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-discourse-markers-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await server.listen()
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
    await page.evaluate(async (passageId) => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      useStore.getState().navigate('reader', { passageId, readingView: 'svoc' })
    }, PASSAGE)
    await page.waitForSelector('[data-reading-layered="svoc"] [data-dm-shape]', { timeout: 30_000 })
    await page.waitForTimeout(800)

    const counts = await page.evaluate(() => ({
      groups: new Set([...document.querySelectorAll('[data-nested-role-sentence]')].flatMap((box) =>
        [...box.querySelectorAll('[data-dm-group]')].map((node) => `${box.closest('[data-reading-sentence]').getAttribute('data-reading-sentence')}:${node.getAttribute('data-dm-group')}`))).size,
      shapes: document.querySelectorAll('[data-dm-shape]').length,
      refs: document.querySelectorAll('[data-dm-ref]').length,
      big: [...document.querySelectorAll('[data-dm-big]')].map((node) => node.getAttribute('data-dm-big')),
      sentences: document.querySelectorAll('[data-reading-sentence]').length,
    }))
    assert.equal(counts.sentences, 25)
    assert.ok(counts.groups >= 15, `目印のまとまり ${counts.groups}`)
    assert.ok(counts.shapes >= counts.groups, `図形 ${counts.shapes}・まとまり ${counts.groups}`)
    assert.ok(counts.refs >= 5, `二重下線 ${counts.refs}`)
    assert.deepEqual(counts.big, ['open', 'close'])

    const shapes = await page.evaluate(measure)
    const bad = shapes.filter((item) => item.extraEm < 0.5 || item.extraEm > 0.75 || Math.abs(item.heightEm - 1.5) > 0.02 || item.hits)
    assert.deepEqual(bad, [], JSON.stringify(bad, null, 1))
    // この長文にある種類（順接・逆接・理由・並列追加）
    // 2026-12-11、例示（for example など）には図形を描かない。この長文の for example の文は大きい括弧だけ
    //（requests/2026-12-11-example-paren-contrast-flow.json）。
    assert.deepEqual([...new Set(shapes.map((item) => item.kind))].sort(), ['add', 'contrast', 'forward', 'reason'])
    // 二重下線は、④の役割の線と札（S・V・O・C・M など）に重ならない
    // （2026-12-11「二重下線が文型表示と被るので修正しなさい」。requests/2026-12-11-discourse-marker-such-as-underline.json）
    const underlineHits = await page.evaluate(() => {
      const hits = []
      let lines = 0
      for (const line of document.querySelectorAll('.dm-ref-line')) {
        lines += 1
        const a = line.getBoundingClientRect()
        const box = line.closest('[data-nested-role-sentence]')
        const others = [
          ...[...box.querySelectorAll('[data-nested-role-label]')].map((node) => [node.textContent, node.getBoundingClientRect()]),
          // 役割の線（下の枠線の2px）
          ...[...box.querySelectorAll('[data-nested-level]')].map((node) => {
            const rect = node.getBoundingClientRect()
            return ['線', { left: rect.left, right: rect.right, top: rect.bottom - 2, bottom: rect.bottom }]
          }),
        ]
        for (const [name, b] of others) {
          if (a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5) {
            hits.push(`${line.parentElement.textContent}：${name}`)
          }
        }
      }
      return { lines, hits }
    })
    assert.ok(underlineHits.lines >= 5, `二重下線 ${underlineHits.lines}`)
    assert.deepEqual(underlineHits.hits, [])
    // 目印は1色
    const colors = await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-dm-shape] *, [data-dm-big] path')]
      .map((node) => getComputedStyle(node).stroke))])
    assert.equal(colors.length, 1, colors.join(' '))

    // 出し入れ：記号・二重下線・（ ） の全8通り（「全て」でまとめて切る・入れるのも）で、語の位置が動かない
    const positions = () => page.evaluate(() => [...document.querySelectorAll('[data-nested-word]')].map((node) => {
      const rect = node.getBoundingClientRect()
      return `${Math.round(rect.left * 10)},${Math.round(rect.top * 10)}`
    }).join(' '))
    const pressed = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-discourse-mark-toggle]')]
      .map((node) => [node.getAttribute('data-discourse-mark-toggle'), node.getAttribute('aria-pressed') === 'true'])))
    const shown = () => page.evaluate(() => ({
      mark: getComputedStyle(document.querySelector('[data-dm-overlay]')).visibility === 'visible',
      ref: getComputedStyle(document.querySelector('.dm-ref-line')).visibility === 'visible',
      paren: getComputedStyle(document.querySelector('[data-dm-big]')).visibility === 'visible',
    }))
    const click = async (id) => {
      await page.click(`[data-discourse-mark-toggle="${id}"]`)
      await page.waitForTimeout(80)
    }
    const start = await positions()
    // 2026-12-13 に 波線 を足した（requests/2026-12-13-english-emphasis-wavy.json。この長文に波線の文はない。確かめは english-emphasis-wavy-screen）
    assert.deepEqual(await pressed(), { mark: true, ref: true, paren: true, wavy: true, key: true, all: true })
    const ids = ['mark', 'ref', 'paren']
    const moved = []
    let combos = 0
    for (let bits = 0; bits < 8; bits++) {
      const want = Object.fromEntries(ids.map((id, index) => [id, Boolean(bits & (1 << index))]))
      const now = await pressed()
      for (const id of ids) if (now[id] !== want[id]) await click(id)
      const state = await pressed()
      assert.deepEqual({ mark: state.mark, ref: state.ref, paren: state.paren }, want)
      assert.equal(state.all, ids.every((id) => want[id]))
      assert.deepEqual(await shown(), want)
      if (await positions() !== start) moved.push(JSON.stringify(want))
      combos += 1
    }
    for (const expected of [false, true]) {
      if ((await pressed()).all === expected) await click('all')
      await click('all')
      assert.deepEqual(await shown(), { mark: expected, ref: expected, paren: expected })
      if (await positions() !== start) moved.push(`全て ${expected}`)
      combos += 1
    }
    assert.equal(combos, 10)
    assert.deepEqual(moved, [])

    // ④でない段では出さない
    await page.click('[data-reading-step-tab="literal"]')
    await page.waitForTimeout(300)
    assert.equal(await page.locator('[data-discourse-mark-toggle]').count(), 0)

    // 問題提起・問いかけの◇（requests/2026-12-26-question-diamond-mark.json）：文末の「?」の1字と、文の中の問いの語を囲み、
    // ほかの図形と同じ大きさで、隣の字に重ならない。
    for (const [screen, params, expected] of [
      ['basicReadingLesson', { passageId: 'br3_smartphones' }, ['?']],
      ['reader', { passageId: 'p_pre1_dark_sky_policy' }, ['whether', 'where', 'how', 'what', 'when']],
    ]) {
      await page.evaluate(async ([target, options]) => {
        const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
          .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
        const { useStore } = await import(moduleUrl)
        useStore.getState().navigate(target, { ...options, readingView: 'svoc' })
      }, [screen, params])
      await page.waitForSelector('[data-nested-role-sentence] [data-dm-shape="question"]', { timeout: 30_000 })
      await page.waitForTimeout(500)
      const diamonds = (await page.evaluate(measure)).filter((item) => item.kind === 'question')
      assert.deepEqual(diamonds.map((item) => item.word), expected)
      const wrong = diamonds.filter((item) => item.extraEm < 0.5 || item.extraEm > 0.75 || Math.abs(item.heightEm - 1.5) > 0.02 || item.hits)
      assert.deepEqual(wrong, [], JSON.stringify(wrong, null, 1))
    }
  } finally {
    await browser.close()
    await server.close()
  }
})
