// 一覧を確認の全画面で、画面下部の「一覧」から項目を選び、登録先の単語帳へまとめて入れられることの確認
// （依頼台帳 requests/2026-12-15-catalog-select-word-book.json の all-catalog-screens・existing-selection-12・room-notice・no-domain-contents）。
// 375px の Chromium で、単語帳に入る教材の一覧を全部開き、
//   ・「選ぶ」で選択モードに入り、行を押すと選ぶ（暗記は開かない）・左右の操作で記録しない
//   ・全選択で一覧に出る全部（隠した行を除く）を選び、全解除で外す
//   ・2つ選んで入れると登録先に入り、選択モードを抜ける
// もとから押すと選ぶ7教材（英文法・リスニング・ディクテーション・短文解釈・返り点・社会と理科の演習）は、行を押して選ぶと下部に同じ操作が出て、「選んだn問を〜」も残ること、
// 単語帳に入らない10教材の一覧には操作が出ないこと、空きを超えるときは入れずに知らせることを確かめる。
// 選択の部品は共通（CatalogWordBookSelect.jsx）なので、画面は一覧の画面の全部を開き、行は先頭の2行で確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { LEARNING_CONTENTS } from '../src/lib/learningContentProgress.js'
import { learningContentCatalogSupportsReview } from '../src/lib/learningContentCatalogReview.js'
import { catalogNotebookDomain } from '../src/lib/catalogWordBook.js'
import { VOCAB_FIELD_GROUPS } from '../src/data/vocab.js'
import { LEVELS } from '../src/data/levels.js'
import { KOKUGO_VOCAB_DOMAINS } from '../src/data/kokugo-vocab/index.js'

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
    cacheDir: 'node_modules/.vite-catalog-select-word-book-test',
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
    const { activeNotebookSetId, createStarterLearningNotebook } = await import(moduleUrl('/src/lib/learningNotebook.js'))
    window.__selectTest = { store: useStore, starter: createStarterLearningNotebook, activeId: activeNotebookSetId }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

// 画面を開く。単語帳は空の「マイ単語」1冊から始める。
async function open(screen, params) {
  await page.evaluate(() => {
    const { store, starter } = window.__selectTest
    store.setState({ learningNotebook: starter() })
    store.getState().navigate('portal')
  })
  await page.waitForFunction(() => window.__selectTest.store.getState().screen === 'portal')
  await page.evaluate(([name, screenParams]) => window.__selectTest.store.getState().navigate(name, screenParams), [screen, params])
  await page.waitForFunction(() => {
    const main = document.querySelector('.study-app-content')
    return main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]') && document.querySelector('[data-catalog-dock]')
  }, null, { timeout: 30_000 })
  await page.waitForTimeout(100)
}

const number = (text) => Number(String(text).replace(/,/g, ''))
const selectedCount = async () => number((await page.locator('[data-catalog-select-count]').innerText()).match(/選択中 ([\d,]+)/)[1])
// 登録先の冊（はじめは「マイ単語」）に入っている項目。
const bookRefs = () => page.evaluate(() => {
  const { store, activeId } = window.__selectTest
  const notebook = store.getState().learningNotebook
  return notebook.sets.find((set) => set.id === activeId(notebook)).refs
})

// 「選ぶ」で選択モードに入る一覧（記録できる一覧）。
async function checkModeList(label, domain) {
  const problems = []
  const start = page.locator('[data-catalog-select-start]')
  if (await start.count() !== 1 || (await start.innerText()).trim() !== '選ぶ') return [`${label}: 下部の「一覧」に「選ぶ」がない`]
  // 一覧に出ている行の数（隠した行を除く）。件数の欄の「残りn」。
  const remaining = number((await page.locator('[data-catalog-dock]').innerText()).match(/残り([\d,]+)/)?.[1] ?? NaN)
  const screen = await page.evaluate(() => window.__selectTest.store.getState().screen)
  await start.click()
  if (!await page.locator('[data-catalog-select-bar]').isVisible()) return [`${label}: 「選ぶ」で選択の操作が出ない`]
  const rows = page.locator('[data-learning-record-item]')
  const ids = await rows.evaluateAll((elements) => elements.slice(0, 2).map((element) => element.dataset.learningRecordItem))
  const statuses = await rows.evaluateAll((elements) => elements.slice(0, 2).map((element) => element.dataset.learningRecordStatus))
  await rows.nth(0).click()
  await rows.nth(1).click()
  // 左右の操作（キーボードの矢印）でも記録しない。
  await rows.nth(0).press('ArrowLeft')
  const after = await page.evaluate(([first, second]) => ({
    screen: window.__selectTest.store.getState().screen,
    catalogStudy: Boolean(window.__selectTest.store.getState().params?.catalogStudy),
    selected: [first, second].map((id) => document.querySelector(`[data-learning-record-item="${CSS.escape(id)}"]`)?.dataset.learningRecordSelected),
    statuses: [first, second].map((id) => document.querySelector(`[data-learning-record-item="${CSS.escape(id)}"]`)?.dataset.learningRecordStatus),
  }), ids)
  if (after.screen !== screen || after.catalogStudy) problems.push(`${label}: 選んでいるのに行を押すと別の画面が開いた`)
  if (after.selected.join() !== 'true,true') problems.push(`${label}: 押した行が選ばれていない（${after.selected.join()}）`)
  if (after.statuses.join() !== statuses.join()) problems.push(`${label}: 選んでいるのに記録が変わった`)
  if (await selectedCount() !== 2) problems.push(`${label}: 選択中が2でない`)
  await page.click('[data-catalog-select-all]')
  const all = await selectedCount()
  if (all !== remaining) problems.push(`${label}: 全選択が一覧の${remaining}でなく${all}`)
  await page.click('[data-catalog-select-clear]')
  if (await selectedCount() !== 0) problems.push(`${label}: 全解除で外れない`)
  await rows.nth(0).click()
  await rows.nth(1).click()
  await page.click('[data-catalog-select-add]')
  const refs = await bookRefs()
  const expected = ids.map((id) => `${domain}:${id}`)
  if (refs.join() !== expected.join()) problems.push(`${label}: 単語帳に ${expected.join()} でなく ${refs.join()}`)
  if (await page.locator('[data-catalog-select-bar]').count()) problems.push(`${label}: 入れたあとも選択の操作が残る`)
  if (await page.locator('[data-learning-record-selected]').count()) problems.push(`${label}: 入れたあとも行が選ぶ形のまま`)
  return problems
}

// もとから押すと選ぶ一覧（英文法など）。
async function checkAlwaysList(label, domain) {
  const problems = []
  const start = page.locator('[data-catalog-select-start]')
  if (await start.count() !== 1 || (await start.innerText()).trim() !== '全選択') problems.push(`${label}: 下部の「一覧」に「全選択」がない`)
  const rows = page.locator('[data-learning-catalog-swipe-row] > button[aria-pressed]')
  const ids = await page.locator('[data-learning-catalog-swipe-row]').evaluateAll((elements) => elements.slice(0, 2).map((element) => element.dataset.learningCatalogSwipeRow))
  await rows.nth(0).click()
  if (!await page.locator('[data-catalog-select-bar]').isVisible()) return [...problems, `${label}: 行を選んでも選択の操作が出ない`]
  if (!await page.locator('[data-learning-catalog-start]').isEnabled()) problems.push(`${label}: 「選んだn問を〜」が使えない`)
  await rows.nth(1).click()
  if (await selectedCount() !== 2) problems.push(`${label}: 選択中が2でない`)
  // 全選択は一覧に出る全部。
  const total = await page.evaluate(() => {
    const text = document.querySelector('[data-learning-catalog-list]').innerText
    return Number((text.match(/(?:全一覧|学習項目|非表示)([\d,]+)/)?.[1] ?? 'NaN').replace(/,/g, ''))
  })
  await page.click('[data-catalog-select-all]')
  const all = await selectedCount()
  if (all !== total) problems.push(`${label}: 全選択が一覧の${total}でなく${all}`)
  await page.click('[data-catalog-select-clear]')
  if (await page.locator('[data-catalog-select-bar]').count()) problems.push(`${label}: 全解除で選択の操作が閉じない`)
  await rows.nth(0).click()
  await rows.nth(1).click()
  await page.click('[data-catalog-select-add]')
  const refs = await bookRefs()
  const expected = ids.map((id) => `${domain}:${id}`)
  if (refs.join() !== expected.join()) problems.push(`${label}: 単語帳に ${expected.join()} でなく ${refs.join()}`)
  if (await page.locator('[data-learning-catalog-swipe-row] > button[aria-pressed="true"]').count()) problems.push(`${label}: 入れたあとも選んだまま`)
  return problems
}

const recordScreens = []
for (const level of LEVELS) recordScreens.push([`英単語・${level.label}の一覧`, 'vocabDecks', { levelId: level.id, view: 'list' }, 'vocab'])
for (const field of VOCAB_FIELD_GROUPS) recordScreens.push([`英単語・分野「${field.label}」の一覧`, 'vocabDecks', { field: field.id, view: 'list' }, 'vocab'])
for (const kind of ['idiom', 'syntax']) recordScreens.push([`熟語と構文・${kind}`, 'phrases', { view: 'list', kind }, 'phrases'])
recordScreens.push(['語源', 'roots', { view: 'list' }, 'etymology'])
recordScreens.push(['古典単語', 'kotenList', { view: 'list' }, 'kotenVocab'])
recordScreens.push(['古典文法', 'kotenGrammar', { view: 'list' }, 'kotenGrammar'])
recordScreens.push(['古典常識', 'kotenCulture', { view: 'list' }, 'kotenCulture'])
for (const [domain, notebook] of [['vocab', 'kanbunVocab'], ['grammar', 'kanbunGrammar'], ['culture', 'kanbunCulture']]) {
  recordScreens.push([`漢文・${domain}`, 'kanbunCatalog', { domain, view: 'list' }, notebook])
}
recordScreens.push(['社会の重要語句', 'socialHome', { view: 'list' }, 'socialTerms'])
recordScreens.push(['理科の重要語句', 'scienceHome', { view: 'list' }, 'scienceTerms'])
for (const domain of KOKUGO_VOCAB_DOMAINS) recordScreens.push([`国語の語彙・${domain.label}`, 'kokugoVocab', { domain: domain.id, view: 'list' }, 'kokugoVocab'])

test('一覧を確認の各教材の画面で、「選ぶ」→行を選ぶ→全選択→全解除→単語帳に入れる、が動く', async () => {
  const problems = []
  let checked = 0
  for (const [label, screen, params, domain] of recordScreens) {
    await open(screen, params)
    problems.push(...await checkModeList(label, domain))
    checked += 1
  }
  assert.deepEqual(problems.slice(0, 30), [])
  // 級7・分野10・熟語と構文2・語源1・古典3・漢文3・社会と理科2・国語の語彙5
  assert.equal(checked, LEVELS.length + VOCAB_FIELD_GROUPS.length + 2 + 1 + 3 + 3 + 2 + KOKUGO_VOCAB_DOMAINS.length)
})

test('教材の一覧（全教材）で、単語帳に入る教材は選んで入れられ、入らない10教材には操作が出ない', async () => {
  const problems = []
  const counted = { mode: 0, always: 0, none: 0 }
  for (const content of LEARNING_CONTENTS) {
    await open('myLearning', { view: 'catalog', contentId: content.id })
    const domain = catalogNotebookDomain(content.id)
    const label = `教材の一覧・${content.label}`
    if (!domain) {
      if (await page.locator('[data-catalog-select-start]').count()) problems.push(`${label}: 単語帳に入らないのに「選ぶ」が出る`)
      await page.locator('[data-learning-catalog-swipe-row] > button').first().click()
      if (await page.locator('[data-catalog-select-bar]').count()) problems.push(`${label}: 単語帳に入らないのに選択の操作が出る`)
      counted.none += 1
    } else if (learningContentCatalogSupportsReview(content.id)) {
      problems.push(...await checkModeList(label, domain))
      counted.mode += 1
    } else {
      problems.push(...await checkAlwaysList(label, domain))
      counted.always += 1
    }
  }
  assert.deepEqual(problems.slice(0, 30), [])
  // 2026-12-23、会話表現（単語帳に入らない）で none が 10（requests/2026-12-23-conversation-story.json）。
  // 2026-12-27、漢文の読解（requests/2026-12-27-university-exam-gaps.json）で always が8。
  assert.deepEqual(counted, { mode: 16, always: 8, none: 10 })
})

test('単語帳の一覧から選んでも、登録先の冊へ入る', async () => {
  // 登録先とは別の冊「テスト範囲」に3語入れて、その冊の一覧を開く。
  const bookId = await page.evaluate(() => {
    const { store, starter } = window.__selectTest
    store.setState({ learningNotebook: starter() })
    const before = new Set(store.getState().learningNotebook.sets.map((set) => set.id))
    store.getState().createNotebookSet('テスト範囲')
    const created = store.getState().learningNotebook.sets.find((set) => !before.has(set.id))
    store.getState().setNotebookSetRefs(created.id, ['vocab:book', 'vocab:future', 'vocab:dog'], true)
    return created.id
  })
  await page.evaluate((id) => window.__selectTest.store.getState().navigate('vocabDecks', { wordBookId: id, view: 'list' }), bookId)
  await page.waitForSelector('[data-catalog-select-start]', { timeout: 30_000 })
  await page.click('[data-catalog-select-start]')
  await page.click('[data-catalog-select-all]')
  assert.equal(await selectedCount(), 3)
  const active = await page.evaluate(() => window.__selectTest.activeId(window.__selectTest.store.getState().learningNotebook))
  assert.notEqual(active, bookId)
  await page.click('[data-catalog-select-add]')
  const refs = await page.evaluate((id) => window.__selectTest.store.getState().learningNotebook.sets.find((set) => set.id === id).refs, active)
  assert.deepEqual([...refs].sort(), ['vocab:book', 'vocab:dog', 'vocab:future'])
})

test('登録先の空きを出し、空きを超えて選ぶと入れずに知らせ、選んだまま残す', async () => {
  // 2級は1,000語を超える。
  await open('vocabDecks', { levelId: '2', view: 'list' })
  await page.click('[data-catalog-select-start]')
  assert.equal(await page.locator('[data-catalog-select-room]').innerText(), '空き 1,000')
  await page.click('[data-catalog-select-all]')
  const chosen = await selectedCount()
  assert.ok(chosen > 1000, `2級の語は${chosen}`)
  await page.click('[data-catalog-select-add]')
  assert.deepEqual(await bookRefs(), [])
  // 知らせは下部の「単語帳」に出る。
  await page.waitForSelector('[data-study-dock-panel="book"][aria-hidden="false"]', { timeout: 10_000 })
  const notice = await page.locator('[data-study-dock-panel="book"]').innerText()
  assert.match(notice, new RegExp(`「マイ単語」の空きは1,000項目です。選んだ${chosen.toLocaleString('ja-JP')}語は入りません`))
  // 選んだまま残る（登録先を替えて入れ直せる）。
  await page.click('[data-study-dock-tab="list"]')
  assert.equal(await selectedCount(), chosen)
})
