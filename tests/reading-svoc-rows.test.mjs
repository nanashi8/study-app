// ④文型を、まず文全体の構造だけにし、下線を押すと節・句の中の文型に切り替える（requests/2026-12-08-reading-svoc-rows.json）。
// 2026-12-08 利用者：線は重複させずに、入れ子の解説で分解しなさい。入れ子構造の文は、例えばthat節内で、また文型の表示を分けるようにしたか？
//   （行を分ける範囲を聞いた答え）下線をタップすると入れ子の文型に切り替わるようにできるか？
//   （文の途中の節の見せ方を聞いた答え）タップで生徒が理解しやすいように、まず全体の構造を表示し、節の中はタップで切り替えて詳細を表示する。
// overview-first … 全98本・全2,753文を描き（サーバーで描く）、どの語にも役割の線が1本だけで、はじめは主節の段（data-nested-level="0"）だけ。
// tap-drilldown  … 4画面の長文を開き、全文の ▸ の下線を押せるだけ押すと、どの語も一番内側の要素の線1本になり、
//                  開いた要素の札（▾）を押すと元の主節の段に戻る。利用者の例の文で中身を確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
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

test('overview-first: 全2,753文を、はじめは主節の段だけ・どの語にも線1本で描き、中に節・句を持つ要素は押せる', () => {
  const all = sentences()
  // 2026-12-15、名作にライクロフトの私記（83文）を足した（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(all.length, 2753 + 83 + 109)
  const problems = []
  let toggles = 0
  let expandableSentences = 0
  for (const { id, index, en, analysis } of all) {
    const where = `${id}#${index + 1}`
    const literal = m.readingLiteralUnits(id, index, en)
    const html = renderToStaticMarkup(React.createElement(m.NestedRoleSentence, { structure: analysis.structure, literal, sentenceEn: en }))
    const words = count(html, /data-nested-word="/g)
    const lines = count(html, /data-nested-level="/g)
    if (!words) problems.push(`${where}：描けない`)
    if (lines !== words) problems.push(`${where}：語 ${words} に線 ${lines}`)
    if (count(html, /data-nested-level="(?!0")/g)) problems.push(`${where}：はじめから内側の段が出ている`)
    if (count(html, /data-nested-close=/g)) problems.push(`${where}：はじめから開いている`)
    // 中に要素を持つ主節の要素は、名前に ▸ を付けて押せる（その要素の語の線すべてが押せる）。
    const layout = m.nestedRolePieces(analysis.structure, literal, en)
    const openable = new Set(layout.pieces.filter((piece) => piece.type === 'word' && piece.levels.length > 1).map((piece) => piece.levels[0].id))
    const shown = new Set([...html.matchAll(/data-nested-toggle="(\d+)"/g)].map((match) => Number(match[1])))
    if ([...openable].some((item) => !shown.has(item)) || shown.size !== openable.size) problems.push(`${where}：押せる要素 ${shown.size}（台帳 ${openable.size}）`)
    if (count(html, /data-nested-role-label[^>]*>[^<]*▸/g) < openable.size) problems.push(`${where}：▸ の名前が足りない`)
    toggles += openable.size
    if (openable.size) expandableSentences += 1
  }
  assert.deepEqual(problems.slice(0, 30), [], `${problems.length}件`)
  // 節・句の入れ子を持つ文（2段以上）は 1,773文。
  // 2026-12-15、ライクロフトの私記の83文のうち46文（requests/2026-12-15-ryecroft-literature.json）。
  assert.equal(expandableSentences, 1773 + 46 + 58)
  console.log(`押して中を開ける要素 ${toggles}・文 ${expandableSentences}`)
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

test('tap-drilldown: 4画面で下線を押すと中の文型に切り替わり、全部開くとどの語も一番内側の線1本、札で戻る', { timeout: 300_000 }, async () => {
  const { chromium } = await import('playwright')
  const port = await freePort()
  const server = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-reading-svoc-rows-test',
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
    const problems = []
    let opened = 0
    for (const { name, screen, params } of SCREENS) {
      await navigate('portal', {})
      await page.waitForTimeout(300)
      await navigate(screen, { ...params, readingView: 'svoc' })
      await page.waitForSelector('[data-reading-layered="svoc"] [data-nested-role-sentence]', { timeout: 30_000 })
      await page.waitForTimeout(500)
      // 押せる下線がなくなるまで、各文の ▸ の要素の先頭の線を押していく（押すたびに描き直されるので毎回探す）。
      for (let round = 0; round < 5000; round += 1) {
        const target = page.locator('[data-nested-role-sentence] [data-nested-toggle][data-nested-role]').first()
        if (!(await target.count())) break
        await target.dispatchEvent('click')
        opened += 1
      }
      const result = await page.evaluate(() => {
        const columns = [...document.querySelectorAll('[data-nested-word]')]
        return {
          columns: columns.length,
          notInnermost: columns.filter((column) => {
            const lines = column.querySelectorAll('[data-nested-level]')
            return lines.length !== 1 || lines[0].dataset.nestedLevel !== column.dataset.nestedMax
          }).length,
          chips: document.querySelectorAll('[data-nested-close]').length,
          overflow: document.documentElement.scrollWidth - window.innerWidth,
        }
      })
      if (!result.columns) problems.push(`${name}：語がない`)
      if (result.notInnermost) problems.push(`${name}：全部開いても一番内側の線1本でない語 ${result.notInnermost}`)
      if (!result.chips) problems.push(`${name}：開いた要素の札がない`)
      if (result.overflow > 1) problems.push(`${name}：横に ${result.overflow}px はみ出す`)
      // 札を押して閉じると、主節の段だけに戻る。
      for (let round = 0; round < 5000; round += 1) {
        const chip = page.locator('[data-nested-close]').first()
        if (!(await chip.count())) break
        await chip.dispatchEvent('click')
      }
      const back = await page.evaluate(() => document.querySelectorAll('[data-nested-level]:not([data-nested-level="0"])').length)
      if (back) problems.push(`${name}：札で閉じても内側の段が ${back} 残る`)
    }
    // 利用者の例の文：はじめは S・V・O that節 ▸、O を押すと that節の中の 接・S・V・M・C、札で戻る。
    await navigate('portal', {})
    await page.waitForTimeout(300)
    await navigate('reader', { passageId: 'p_3_ai_class_rules', readingView: 'svoc' })
    await page.waitForSelector('[data-nested-role-sentence]', { timeout: 30_000 })
    const sentence = page.locator('[data-reading-sentence]').filter({ has: page.locator('[data-reading-word="list"]') }).filter({ has: page.locator('[data-reading-word="helpful"]') }).first()
    const roles = () => sentence.evaluate((node) => [...node.querySelectorAll('[data-nested-role]')].map((item) => `${item.dataset.nestedLevel}:${item.textContent}`))
    assert.deepEqual(await roles(), ['0:S', '0:V', '0:O that節 ▸'])
    await sentence.locator('[data-nested-role="O"][data-nested-toggle]').click()
    assert.deepEqual(await roles(), ['0:S', '0:V', '1:接', '1:S', '1:V', '1:M', '1:C'])
    assert.equal(await sentence.locator('[data-nested-close]').textContent(), '▾ O that節')
    assert.deepEqual(await sentence.locator('[data-reading-literal-ja]').allTextContents(), ['クラスは', 'わかりました', 'アイデアの一覧は〜ということが', 'しばしば役に立った'])
    await sentence.locator('[data-nested-close]').click()
    assert.deepEqual(await roles(), ['0:S', '0:V', '0:O that節 ▸'])
    assert.deepEqual(problems, [])
    assert.ok(opened > 50, `押した下線 ${opened}`)
  } finally {
    await browser.close()
    await server.close()
  }
})
