// ④文型で入れ子の表示を切り替えても、英文が上下・左右に動かない（requests/2026-12-11-svoc-toggle-no-shift.json）。
// 2026-12-11 利用者「文型画面で入れ子の表示を切り替えたときに、英文が上下に移動して見づらくならないようにしなさい。」
// 動いていた原因は2つ：開いたときだけ全部の語の上に札の段を足していた。1語の要素の名前は語の列の幅を広げるので、
// 段を切り替えると名前の幅が変わり、行の折り返しが変わっていた。
// all-sentences … 全2,753文を閉じた状態と全部開いた状態でサーバーで描き、語ごとに英文の場所を決めるもの（札の段・名前の幅の写し）が
//                 同じこと、見えている1語の名前がその写しに入っていることを確かめる。
// screens       … 4画面の実ブラウザで、押して開くたび・閉じるたびに、全部の英語の語の場所が動かないことを測る。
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

// 語の列ごとに、英文の場所を決めるもの（札の段があるか・名前の幅の写し）と、見えている1語の要素の名前を取り出す。
function columns(html) {
  const parts = html.split(/(?=<span class="[^"]*" data-nested-word="\d+")/).slice(1)
  return parts.map((part) => {
    const word = part.match(/data-nested-word="(\d+)"/)[1]
    const header = /data-nested-header=""/.test(part)
    // 写しの中の名前（col-start-1 row-start-1 の span）。
    const names = [...part.matchAll(/class="col-start-1 row-start-1[^"]*">([^<]+)</g)].map((match) => match[1])
    // 1語の要素の名前（流れの中に置く名前 mb-px block）。
    const single = part.match(/class="[^"]*mb-px block[^"]*" data-nested-role-label="">([^<]*)</)?.[1] ?? null
    return { word, header, names, single }
  })
}

test('all-sentences: 全2,753文で、閉じた状態と全部開いた状態とで札の段と名前の幅の写しが語ごとに同じ', () => {
  const all = sentences()
  // 2026-12-15、名作にライクロフトの私記（83文）を足した（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(all.length, 2753 + 83 + 109)
  const problems = []
  let words = 0
  let reserved = 0
  for (const { id, index, en, analysis } of all) {
    const where = `${id}#${index + 1}`
    const literal = m.readingLiteralUnits(id, index, en)
    const props = { structure: analysis.structure, literal, sentenceEn: en }
    const closedHtml = renderToStaticMarkup(React.createElement(m.NestedRoleSentence, props))
    if (!closedHtml) {
      problems.push(`${where}：入れ子に組めない`)
      continue
    }
    const openedHtml = renderToStaticMarkup(React.createElement(m.NestedRoleSentence, { ...props, initialOpen: 'all' }))
    const chips = /data-nested-close=/.test(openedHtml)
    const closed = columns(closedHtml)
    const opened = columns(openedHtml)
    if (closed.length !== opened.length) {
      problems.push(`${where}：語の数が違う ${closed.length}／${opened.length}`)
      continue
    }
    closed.forEach((column, position) => {
      const other = opened[position]
      words += 1
      if (column.names.length) reserved += 1
      // 札の段は、開ける要素（札が出る）がある文では閉じていても全部の語に取り、開いた状態と同じ。
      if (column.header !== other.header) problems.push(`${where} 語${column.word}：札の段が開け閉めで変わる`)
      if (chips && !column.header) problems.push(`${where} 語${column.word}：札が出る文なのに札の段がない`)
      if (column.names.join('|') !== other.names.join('|')) problems.push(`${where} 語${column.word}：名前の幅の写しが違う`)
      for (const state of [column, other]) {
        if (state.single !== null && !state.names.includes(state.single)) problems.push(`${where} 語${column.word}：1語の名前「${state.single}」が写しにない`)
      }
    })
  }
  assert.deepEqual(problems.slice(0, 30), [], `${problems.length}件`)
  console.log(`語 ${words}・名前の幅を取っておく語 ${reserved}`)
  assert.ok(words > 40000 && reserved > 1000)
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

test('screens: 4画面の④で、押して開くたび・閉じるたびに英語の語の場所が動かない', { timeout: 300_000 }, async () => {
  const { chromium } = await import('playwright')
  const port = await freePort()
  const server = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-reading-svoc-no-shift-test',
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
    // 英語の語の場所（④の段の箱の左上から測る。前の文の高さが変わって後ろの文が下がるのも動いたと数える）。
    const places = () => page.evaluate(() => {
      const root = document.querySelector('[data-reading-layered="svoc"]').getBoundingClientRect()
      return [...document.querySelectorAll('[data-reading-layered="svoc"] [data-nested-word] > [lang="en"]')]
        .map((node) => { const rect = node.getBoundingClientRect(); return `${Math.round(rect.left - root.left)},${Math.round(rect.top - root.top)}` })
    })
    const moved = (a, b) => a.length !== b.length ? Math.max(a.length, b.length) : a.filter((place, index) => place !== b[index]).length
    const problems = []
    let toggles = 0
    for (const { name, screen, params } of SCREENS) {
      await navigate('portal', {})
      await page.waitForTimeout(300)
      await navigate(screen, { ...params, readingView: 'svoc' })
      await page.waitForSelector('[data-reading-layered="svoc"] [data-nested-role-sentence]', { timeout: 30_000 })
      await page.waitForTimeout(600)
      const start = await places()
      if (!start.length) problems.push(`${name}：語がない`)
      for (const action of ['open', 'close']) {
        for (let round = 0; round < 5000; round += 1) {
          const target = page.locator(`[data-nested-word-tap="${action}"]`).first()
          if (!(await target.count())) break
          await target.dispatchEvent('click')
          toggles += 1
          const now = await places()
          const count = moved(start, now)
          if (count) {
            problems.push(`${name}：${action === 'open' ? '開く' : '閉じる'}を押すと語 ${count} が動いた`)
            break
          }
        }
      }
      // 札を押して閉じても動かない。
      await page.locator('[data-nested-word-tap="open"]').first().dispatchEvent('click')
      await page.locator('[data-nested-close]').first().dispatchEvent('click')
      toggles += 2
      if (moved(start, await places())) problems.push(`${name}：札を押して閉じると語が動いた`)
    }
    assert.deepEqual(problems, [])
    console.log(`押して切り替えた回数 ${toggles}`)
    assert.ok(toggles > 100, `押して切り替えた回数 ${toggles}`)
  } finally {
    await browser.close()
    await server.close()
  }
})
