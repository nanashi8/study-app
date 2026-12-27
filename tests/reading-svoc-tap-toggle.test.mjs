// 英語の長文の④文型で、語を押すと単語の意味ではなく入れ子の文型の表示を切り替える（requests/2026-12-09-svoc-tap-toggles-nesting.json）。
// 2026-12-09 利用者「文型では、タップで単語の意味ではなく、入れ子となった文型表示の切り替えをするようにしなさい。」
// all-sentences … 全98本・全2,753文の部品をサーバーで描き、押せる語は「開く」か「閉じる」だけ（意味を引く語はない）こと、
//                 はじめ押して開ける語が、▸ の付いた要素（中に節・句を持つ主節の要素）の語とちょうど同じであることを確かめる。
//                 さらに全文を、中を持つ要素を全部開いた状態（initialOpen: 'all'）で描き、どの語も一番内側の段の線1本で、
//                 開いた要素の中の押せる語はすべて「閉じる」を持ち、「開く」は残らないことを確かめる。
// screens       … 4画面（受験長文・ロングリーディング・基礎長文・名作の英語）の実ブラウザで、語を押すと開き・閉じ、
//                 意味の窓（data-reading-word-card）も読み上げも出ないことを確かめる。④以外の段（②語句）では、語を押すと今までどおり意味が出る。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
let vite
let m

before(async () => {
  vite = await createServer({ root: ROOT, configFile: false, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true } })
  const load = (path) => vite.ssrLoadModule(path)
  m = {
    ...(await load('/src/components/NestedRoleSentence.jsx')),
    ...(await load('/src/data/passages.js')),
    ...(await load('/src/data/basic-reading/index.js')),
    ...(await load('/src/data/literature-structures/index.js')),
    ...(await load('/src/data/literature-sentences.js')),
    ...(await load('/src/data/public-domain-literature.js')),
    ...(await load('/src/data/reading-literal/index.js')),
    ...(await load('/src/lib/reading-grammar.js')),
    ...(await load('/src/lib/basicReadingSentence.js')),
    ...(await load('/src/lib/literature-sentence-analysis.js')),
    ...(await load('/src/lib/nested-role-layout.js')),
  }
})

after(async () => {
  await vite?.close()
})

function sentences() {
  const all = []
  for (const passage of m.ALL_PASSAGES) {
    passage.sentences.forEach((sentence, index) => all.push({ id: passage.id, index, en: sentence.en, analysis: m.analyzeReadingSentence(sentence) }))
  }
  for (const passage of m.BASIC_READING_PASSAGES) {
    passage.sentences.forEach((sentence, index) => all.push({ id: passage.id, index, en: sentence.en, analysis: m.analyzeBasicReadingSentence(passage, index) }))
  }
  for (const id of Object.keys(m.LITERATURE_SENTENCE_STRUCTURES)) {
    m.literatureSentences(m.getLiteratureWork(id)).forEach((sentence, index) => all.push({ id, index, en: sentence.en, analysis: m.analyzeLiteratureSentence(sentence) }))
  }
  return all
}

const count = (html, pattern) => (html.match(pattern) ?? []).length

test('all-sentences: ④の部品は語を押しても意味を引かず、全2,753文で押せる語は中の文型を開くか閉じるだけ。開けるだけ開くとどの語も一番内側の段', () => {
  // ④の部品は意味を引く手段を持たない（onWord を受け取らない）。④の段は、組めない文の前の表示でも意味を出さない。
  const nestedSource = read('src/components/NestedRoleSentence.jsx')
  assert.doesNotMatch(nestedSource, /onWord|activeKey/)
  const layered = read('src/components/LayeredReadingText.jsx')
  const svocBranch = layered.slice(layered.indexOf("if (currentView === 'svoc') {"), layered.indexOf("if (currentView === 'japanese') {"))
  assert.doesNotMatch(svocBranch, /onWord=\{onWord\}|onWordClick=\{onWord\}|tapWord/)
  assert.match(svocBranch, /<NestedRoleSentence structure=\{structure\} literal=\{phrases\} sentenceEn=\{item\.sentence\.en\} \/>/)

  const all = sentences()
  // 2026-12-15、名作にライクロフトの私記（83文）を足した（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(all.length, 2753 + 83 + 109)
  const problems = []
  let openWords = 0
  let closeWords = 0
  for (const { id, index, en, analysis } of all) {
    const where = `${id}#${index + 1}`
    const literal = m.readingLiteralUnits(id, index, en)
    const layout = m.nestedRolePieces(analysis.structure, literal, en)
    if (!layout) {
      problems.push(`${where}：入れ子に組めない`)
      continue
    }
    const html = renderToStaticMarkup(React.createElement(m.NestedRoleSentence, { structure: analysis.structure, literal, sentenceEn: en }))
    // はじめ：押せる語は「開く」だけ。押せる語は、主節の要素のうち中に段を持つ要素の語（短縮形の後ろ半分は除く）。
    const taps = [...html.matchAll(/data-nested-word-tap="(\w+)"/g)].map((match) => match[1])
    if (taps.some((action) => action !== 'open')) problems.push(`${where}：はじめから「閉じる」語がある`)
    const buttons = count(html, /role="button"[^>]*data-reading-word=/g)
    if (buttons !== taps.length) problems.push(`${where}：押せる語 ${buttons} のうち切り替えの語 ${taps.length}`)
    const words = layout.pieces.filter((piece) => piece.type === 'word')
    // 開ける要素：中にさらに段を持つ要素。その要素に属する語（先行詞 The students のように中の節に入らない語も）は押すと開く。
    const expandable = new Set()
    for (const piece of words) piece.levels.slice(0, -1).forEach((level) => expandable.add(level.id))
    const expandableWords = words.filter((piece) => expandable.has(piece.levels[0]?.id))
    if (taps.length > expandableWords.length) problems.push(`${where}：開けない語が押せる（${taps.length}／${expandableWords.length}）`)
    if (expandableWords.length && !taps.length) problems.push(`${where}：開ける要素があるのに押して開ける語がない`)
    openWords += taps.length

    // 中を持つ要素を全部開いた状態で描く：どの語も一番内側の段の線1本で、開いた要素の中の押せる語はすべて「閉じる」、「開く」は残らない。
    const openedHtml = renderToStaticMarkup(React.createElement(m.NestedRoleSentence, { structure: analysis.structure, literal, sentenceEn: en, initialOpen: 'all' }))
    const columns = [...openedHtml.matchAll(/data-nested-word="\d+" data-nested-max="(\d+)"([\s\S]*?)(?=data-nested-word="\d+" data-nested-max=|$)/g)]
    const notInnermost = columns.filter((match) => [...match[2].matchAll(/data-nested-level="(\d+)"/g)].map((level) => level[1]).join() !== match[1]).length
    if (notInnermost) problems.push(`${where}：全部開いても一番内側でない語 ${notInnermost}`)
    const openedTaps = [...openedHtml.matchAll(/data-nested-word-tap="(\w+)"/g)].map((match) => match[1])
    if (openedTaps.includes('open')) problems.push(`${where}：全部開いても「開く」語が残る`)
    // 開いた要素の中の語（段が2つ以上の語のうち、短縮形の後ろ半分を除く押せる語）はすべて「閉じる」を持つ。
    const insideButtons = count(openedHtml, /role="button"[^>]*data-reading-word=/g)
    if (insideButtons !== openedTaps.length) problems.push(`${where}：全部開いた状態で押せる語 ${insideButtons} のうち切り替えの語 ${openedTaps.length}`)
    const expandableTapped = expandableWords.length && openedTaps.length === 0
    if (expandableTapped) problems.push(`${where}：開いた要素の中に「閉じる」語がない`)
    closeWords += openedTaps.length
  }
  assert.deepEqual(problems.slice(0, 30), [], `${problems.length}件`)
  console.log(`はじめに押して開ける語 ${openWords}・全部開いた状態で押して閉じられる語 ${closeWords}`)
  assert.ok(openWords > 0 && closeWords > 0)
})

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

const SCREENS = [
  { name: '受験長文', screen: 'reader', params: { passageId: 'p_3_ai_class_rules' } },
  { name: 'ロングリーディング', screen: 'reader', params: { passageId: 'p_ext_1000_civic_decisions' } },
  { name: '基礎長文', screen: 'basicReadingLesson', params: { passageId: 'br3_koalas' } },
  { name: '名作の英語', screen: 'literatureReader', params: { workId: 'lit_en_moby_dick_water_gazers' } },
]

test('screens: 4画面の④で語を押すと中の文型に切り替わり、開いた中の語を押すと外側に戻る。意味の窓も読み上げも出ない', { timeout: 300_000 }, async () => {
  const { chromium } = await import('playwright')
  const port = await freePort()
  const server = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-reading-svoc-tap-test',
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
    const navigate = (screen, params) => page.evaluate(async ([to, args]) => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      useStore.getState().navigate(to, args)
    }, [screen, params])
    const state = () => page.evaluate(() => ({
      card: document.querySelectorAll('[data-reading-word-card]').length,
      speech: document.querySelectorAll('[data-study-dock-panel="speech"]').length,
      inner: document.querySelectorAll('[data-nested-level]:not([data-nested-level="0"])').length,
      chips: document.querySelectorAll('[data-nested-close]').length,
      closeWords: document.querySelectorAll('[data-nested-word-tap="close"]').length,
    }))
    const problems = []
    let opened = 0
    let closed = 0
    for (const { name, screen, params } of SCREENS) {
      await navigate('portal', {})
      await page.waitForTimeout(300)
      await navigate(screen, { ...params, readingView: 'svoc' })
      await page.waitForSelector('[data-reading-layered="svoc"] [data-nested-role-sentence]', { timeout: 30_000 })
      await page.waitForTimeout(600)
      // 「開く」語を押せるだけ押す（押すたびに描き直されるので毎回探す）。
      for (let round = 0; round < 5000; round += 1) {
        const target = page.locator('[data-nested-word-tap="open"]').first()
        if (!(await target.count())) break
        await target.dispatchEvent('click')
        opened += 1
      }
      const all = await state()
      const notInnermost = await page.evaluate(() => [...document.querySelectorAll('[data-nested-word]')].filter((column) => {
        const lines = column.querySelectorAll('[data-nested-level]')
        return lines.length !== 1 || lines[0].dataset.nestedLevel !== column.dataset.nestedMax
      }).length)
      if (notInnermost) problems.push(`${name}：語を押して全部開いても一番内側でない語 ${notInnermost}`)
      if (!all.inner || !all.chips) problems.push(`${name}：語を押しても中の文型に切り替わらない`)
      if (all.card) problems.push(`${name}：語を押すと意味の窓が出た`)
      if (all.speech) problems.push(`${name}：語を押すと読み上げが始まった`)
      if (!all.closeWords) problems.push(`${name}：開いた要素の中に「閉じる」語がない`)
      // 「閉じる」語を押せるだけ押すと、主節の段に戻る。
      for (let round = 0; round < 5000; round += 1) {
        const target = page.locator('[data-nested-word-tap="close"]').first()
        if (!(await target.count())) break
        await target.dispatchEvent('click')
        closed += 1
      }
      const back = await state()
      if (back.inner || back.chips) problems.push(`${name}：語を押して閉じても内側の段が ${back.inner} 残る`)
      if (back.card || back.speech) problems.push(`${name}：閉じる語を押すと意味の窓か読み上げが出た`)
    }

    // 利用者の例の文：語 list を押すと that節の中の文型、helpful（that節の中の C）を押すと外側へ戻る。
    await navigate('portal', {})
    await page.waitForTimeout(300)
    await navigate('reader', { passageId: 'p_3_ai_class_rules', readingView: 'svoc' })
    await page.waitForSelector('[data-nested-role-sentence]', { timeout: 30_000 })
    await page.waitForTimeout(600)
    const sentence = page.locator('[data-reading-sentence]').filter({ has: page.locator('[data-reading-word="list"]') }).filter({ has: page.locator('[data-reading-word="helpful"]') }).first()
    const roles = () => sentence.evaluate((node) => [...node.querySelectorAll('[data-nested-role]')].map((item) => `${item.dataset.nestedLevel}:${item.textContent}`))
    assert.deepEqual(await roles(), ['0:S', '0:V', '0:O that節 ▸'])
    await sentence.locator('[data-reading-word="list"][data-nested-word-tap="open"]').click()
    assert.deepEqual(await roles(), ['0:S', '0:V', '1:接', '1:S', '1:V', '1:M', '1:C'])
    assert.equal(await sentence.locator('[data-nested-close]').textContent(), '▾ O that節')
    assert.equal(await page.locator('[data-reading-word-card]').count(), 0)
    await sentence.locator('[data-reading-word="helpful"][data-nested-word-tap="close"]').click()
    assert.deepEqual(await roles(), ['0:S', '0:V', '0:O that節 ▸'])
    assert.equal(await page.locator('[data-reading-word-card]').count(), 0)

    // ②語句では、今までどおり語を押すと意味が出る。
    await navigate('portal', {})
    await page.waitForTimeout(300)
    await navigate('reader', { passageId: 'p_3_ai_class_rules', readingView: 'words' })
    await page.waitForSelector('[data-reading-layered="words"]', { timeout: 30_000 })
    await page.waitForTimeout(600)
    await page.locator('[data-reading-layered="words"] [data-reading-word="helpful"]').first().click()
    await page.waitForSelector('[data-reading-word-card]', { timeout: 5_000 })

    assert.deepEqual(problems, [])
    assert.ok(opened > 50, `押して開いた語 ${opened}`)
    assert.ok(closed > 20, `押して閉じた語 ${closed}`)
  } finally {
    await browser.close()
    await server.close()
  }
})
