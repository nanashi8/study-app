// 一覧を確認のしぼり込み・表示の操作を画面下部の枠へまとめたことの確認
// （依頼台帳 requests/2026-12-08-catalog-tools-dock.json の catalog-controls-in-dock）。
// 一覧を確認の全画面を 375px の Chromium で開き、記録の切替・件数・しぼり込みボタンが画面下部の枠の「一覧」にあって
// 一覧の上（本文）に残っていないこと、しぼり込みのボタンで枠のすぐ上に欄が開き、しぼり込み・並び替えなどがその中にあり、
// 閉じるボタンで閉じることを確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { LEARNING_CONTENTS } from '../src/lib/learningContentProgress.js'
import { VOCAB_FIELD_GROUPS } from '../src/data/vocab.js'
import { LEVELS } from '../src/data/levels.js'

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
    // 動かしている開発サーバーの依存の置き場を書き換えない。
    cacheDir: 'node_modules/.vite-catalog-tools-dock-test',
    // 画面の依存を最初に見つけておく（途中で見つけるとページを読み直し、開いた画面が入口へ戻る）。
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width: 375, height: 740 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  })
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
    window.__dockTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

// 画面を開く。同じ画面の中で教材を替えるときも作り直すよう、いったん入口を挟む。
async function open(screen, params) {
  await page.evaluate(() => window.__dockTest.store.getState().navigate('portal'))
  await page.waitForFunction(() => window.__dockTest.store.getState().screen === 'portal')
  await page.evaluate(([name, screenParams]) => window.__dockTest.store.getState().navigate(name, screenParams), [screen, params])
  await page.waitForFunction(() => {
    const main = document.querySelector('.study-app-content')
    return main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]') && document.querySelector('[data-catalog-dock]')
  }, null, { timeout: 30_000 })
}

// 本文と下部の枠を調べる。見つけた問題を文で返す。
async function inspect(where) {
  const problems = await page.evaluate((label) => {
    const out = []
    const main = document.querySelector('.study-app-content')
    const panel = document.querySelector('[data-study-dock-panel="list"]')
    if (!panel) return [`${label}: 下部の枠に「一覧」がない`]
    if (panel.getAttribute('aria-hidden') === 'true') out.push(`${label}: 「一覧」が前に出ていない`)
    const dock = panel.querySelector('[data-catalog-dock]')
    if (!dock?.querySelector('.learning-catalog-tools-toggle')) out.push(`${label}: しぼり込みボタンが下部にない`)
    const tabs = dock?.querySelector('[role="tablist"], [aria-label="表示する一覧"]')
    if (!tabs) out.push(`${label}: 記録の切替が下部にない`)
    // 本文（一覧の上）に残してはいけないもの。
    for (const [name, selector] of [
      ['しぼり込みボタン', '.learning-catalog-tools-toggle'],
      ['記録の切替', '[role="tablist"][aria-label="確認する記録"], [role="tablist"][aria-label="一覧で記録する内容"], [aria-label="表示する一覧"]'],
      ['件数と内訳', '[data-catalog-record-counts]'],
      ['貼りつけた切替と件数', '[data-normal-learning-record-sticky]'],
      ['しぼり込みの欄', '[data-catalog-sheet]'],
    ]) {
      if (main.querySelector(selector)) out.push(`${label}: ${name}が一覧の上（本文）に残っている`)
    }
    // 枠は画面の中に収まる。
    const rect = panel.closest('[data-study-dock]').getBoundingClientRect()
    if (rect.bottom > window.innerHeight + 1 || rect.height < 60) out.push(`${label}: 下部の枠が画面に収まっていない（${Math.round(rect.top)}〜${Math.round(rect.bottom)}）`)
    return out
  }, where)
  return problems
}

// しぼり込みの欄を開いて、枠のすぐ上に出て中身があること、閉じるボタンで閉じることを確かめる。
async function checkSheet(where) {
  const problems = []
  const toggle = page.locator('[data-catalog-dock] .learning-catalog-tools-toggle')
  if ((await toggle.getAttribute('aria-expanded')) === 'true') {
    await page.click('[data-catalog-sheet-close]')
  }
  await toggle.click()
  await page.waitForFunction(() => {
    const sheet = document.querySelector('[data-catalog-sheet]')
    return sheet && sheet.getBoundingClientRect().height > 0
  })
  const opened = await page.evaluate((label) => {
    const out = []
    const sheet = document.querySelector('[data-catalog-sheet]')
    const dock = document.querySelector('[data-study-dock]')
    const sheetRect = sheet.getBoundingClientRect()
    const dockRect = dock.getBoundingClientRect()
    if (Math.abs(sheetRect.bottom - dockRect.top) > 1) out.push(`${label}: しぼり込みの欄が枠のすぐ上にない（欄の下${Math.round(sheetRect.bottom)}・枠の上${Math.round(dockRect.top)}）`)
    if (sheetRect.top < 0) out.push(`${label}: しぼり込みの欄が画面の上にはみ出す`)
    if (getComputedStyle(sheet).visibility !== 'visible') out.push(`${label}: しぼり込みの欄が見えない`)
    const controls = sheet.querySelectorAll('select, input, button:not([data-catalog-sheet-close])')
    if (!controls.length) out.push(`${label}: しぼり込みの欄に操作がない`)
    // 欄の中の操作は押せる（上に何も重なっていない）。
    const first = [...controls].find((element) => element.getBoundingClientRect().height > 0)
    if (first) {
      const box = first.getBoundingClientRect()
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + Math.min(box.height / 2, 10))
      if (!first.contains(hit) && hit !== first) out.push(`${label}: しぼり込みの欄の操作の上に何かが重なる`)
    }
    return out
  }, where)
  problems.push(...opened)
  await page.click('[data-catalog-sheet-close]')
  const closed = await page.evaluate(() => document.querySelector('[data-catalog-sheet]').getBoundingClientRect().height)
  if (closed !== 0) problems.push(`${where}: 閉じるボタンで欄が閉じない`)
  return problems
}

const screens = []
for (const level of LEVELS) screens.push([`英単語・${level.label}の一覧`, 'vocabDecks', { levelId: level.id, view: 'list' }])
for (const field of VOCAB_FIELD_GROUPS) screens.push([`英単語・分野「${field.label}」の一覧`, 'vocabDecks', { field: field.id, view: 'list' }])
for (const content of LEARNING_CONTENTS) screens.push([`教材の一覧・${content.label}`, 'myLearning', { view: 'catalog', contentId: content.id }])
for (const kind of ['idiom', 'syntax']) screens.push([`熟語と構文・${kind}`, 'phrases', { view: 'list', kind }])
screens.push(['古典単語', 'kotenList', { view: 'list' }])
screens.push(['古典文法', 'kotenGrammar', { view: 'list' }])
screens.push(['古典常識', 'kotenCulture', { view: 'list' }])
for (const domain of ['vocab', 'grammar', 'culture']) screens.push([`漢文・${domain}`, 'kanbunCatalog', { domain, view: 'list' }])
screens.push(['社会の重要語句', 'socialHome', { view: 'list' }])
screens.push(['理科の重要語句', 'scienceHome', { view: 'list' }])

test('一覧を確認の全画面で、記録の切替・件数・しぼり込みボタンは画面下部の枠の「一覧」にあり、しぼり込みの欄は枠のすぐ上に開く', async () => {
  const problems = []
  let checked = 0
  for (const [label, screen, params] of screens) {
    await open(screen, params)
    problems.push(...await inspect(label))
    problems.push(...await checkSheet(label))
    checked += 1
  }
  // 単語帳の一覧（英単語の一覧と同じ部品）。マイ単語に2語入れて開き、あとで外す。
  await page.evaluate(() => window.__dockTest.store.getState().toggleWordBookSlot(['vocab:book', 'vocab:future']))
  const bookId = await page.evaluate(() => window.__dockTest.store.getState().learningNotebook.sets[0].id)
  await open('vocabDecks', { wordBookId: bookId, view: 'list' })
  problems.push(...await inspect('単語帳の一覧'))
  problems.push(...await checkSheet('単語帳の一覧'))
  checked += 1
  assert.deepEqual(problems.slice(0, 30), [])
  // 級7・分野10・教材の数・熟語と構文2・古典3・漢文3・社会と理科2・単語帳1
  assert.equal(checked, LEVELS.length + VOCAB_FIELD_GROUPS.length + LEARNING_CONTENTS.length + 2 + 3 + 3 + 2 + 1)
})

test('読み上げを始めると「音声」が前に出て、左の切り替えで「一覧」に戻せる（同じ枠を分け合う）', async () => {
  await open('vocabDecks', { levelId: '5', view: 'list' })
  await page.locator('[data-vocab-catalog-list] button[data-speech-text]').first().click()
  // 「音声」のタブは読み上げを始めた描画で出て、前に出すのはその直後なので、前に出るまで待つ。
  await page.waitForSelector('[data-study-dock-panel="speech"][aria-hidden="false"]', { timeout: 10_000 })
  const tabs = await page.evaluate(() => [...document.querySelectorAll('[data-study-dock-tab]')].map((tab) => tab.dataset.studyDockTab))
  assert.deepEqual(tabs.slice(0, 2), ['list', 'speech'])
  assert.equal(await page.getAttribute('[data-study-dock-panel="speech"]', 'aria-hidden'), 'false')
  await page.click('[data-study-dock-tab="list"]')
  await page.waitForSelector('[data-study-dock-panel="list"][aria-hidden="false"]', { timeout: 10_000 })
  assert.deepEqual(await inspect('読み上げのあと'), [])
  // 「音声」を前に出しているあいだは、しぼり込みの欄も一緒に隠れる。
  await page.click('[data-catalog-dock] .learning-catalog-tools-toggle')
  await page.click('[data-study-dock-tab="speech"]')
  await page.waitForSelector('[data-study-dock-panel="speech"][aria-hidden="false"]', { timeout: 10_000 })
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('[data-catalog-sheet]')).visibility), 'hidden')
})

// 語源の欄をカードの幅いっぱいに広くとる（requests/2026-12-08-catalog-origin-wide.json）。
// 375px の画面で、英単語・熟語・構文の一覧の見えている行の全部について、語源の欄の左右がカードの内側の左右（12px）とそろい、
// 右上の発音ボタンが見出しの文字・詳細の印と重ならないことを測る。
test('英単語・熟語・構文の一覧で、語源の欄はカードの幅いっぱいにあり、発音ボタンは見出しに重ならない', async () => {
  const targets = []
  for (const level of LEVELS) targets.push([`英単語・${level.label}`, 'vocabDecks', { levelId: level.id, view: 'list' }])
  for (const field of VOCAB_FIELD_GROUPS) targets.push([`英単語・分野「${field.label}」`, 'vocabDecks', { field: field.id, view: 'list' }])
  targets.push(['教材の一覧・英単語', 'myLearning', { view: 'catalog', contentId: 'vocab' }])
  targets.push(['教材の一覧・熟語・構文', 'myLearning', { view: 'catalog', contentId: 'usage' }])
  for (const kind of ['idiom', 'syntax']) targets.push([`熟語と構文・${kind}`, 'phrases', { view: 'list', kind }])
  const problems = []
  let rows = 0
  for (const [label, screen, params] of targets) {
    await open(screen, params)
    const found = await page.evaluate((where) => {
      const out = []
      let count = 0
      for (const card of document.querySelectorAll('[data-learning-record-item]')) {
        const origin = card.querySelector('[data-learning-record-origin]')
        const id = card.dataset.learningRecordItem
        if (!origin) { out.push(`${where}:${id}: 語源の欄がない`); continue }
        count += 1
        const box = card.getBoundingClientRect()
        const area = origin.getBoundingClientRect()
        if (Math.abs(area.left - (box.left + 12)) > 1.5 || Math.abs(area.right - (box.right - 12)) > 1.5) {
          out.push(`${where}:${id}: 語源の欄が幅いっぱいでない（欄 ${Math.round(area.left)}〜${Math.round(area.right)}・カード ${Math.round(box.left)}〜${Math.round(box.right)}）`)
        }
        if (parseFloat(getComputedStyle(origin).fontSize) < 12) out.push(`${where}:${id}: 語源の字が小さい`)
        const actions = card.parentElement.querySelector('[data-learning-record-actions]')
        if (actions) {
          const a = actions.getBoundingClientRect()
          const heading = card.querySelector('strong')
          const marks = [heading, ...card.querySelectorAll('strong ~ span')]
          for (const mark of marks) {
            const r = mark.getBoundingClientRect()
            if (r.width && r.right > a.left + 0.5 && r.left < a.right && r.bottom > a.top && r.top < a.bottom) {
              out.push(`${where}:${id}: 発音ボタンが「${mark.textContent.trim()}」に重なる`)
            }
          }
          if (a.bottom > area.top + 0.5) out.push(`${where}:${id}: 発音ボタンが語源の欄に重なる`)
        }
      }
      return { out, count }
    }, label)
    problems.push(...found.out)
    rows += found.count
  }
  assert.deepEqual(problems.slice(0, 20), [])
  assert.ok(rows >= targets.length * 20, `見た行 ${rows}`)
})
