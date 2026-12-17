// マイ単語（単語帳）から項目を外す操作の確認（依頼台帳 requests/2026-12-15-word-book-remove.json）。
//   launch-selects-book：単語帳から学習・一覧を始める全ての入口で、その単語帳が登録先になり、学習中のカードの単語帳ボタンで外せる
//   settings-remove-items：単語帳の設定の歯車の欄（単語帳のシート・画面下部の単語帳の設定）に、入っている項目を1つずつ外す一覧
//   catalog-remove：一覧の「選ぶ」の下部の「外す」（まとめて外す処理の全ての場合はデータで、画面は代表の一覧で）
// 画面は 375px の Chromium。外す部品は共通なので、画面は入口ごとに1つずつ開く（スキル screen-test）。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { NOTEBOOK_DOMAINS, createStarterLearningNotebook } from '../src/lib/learningNotebook.js'
import { notebookItemsForDomain } from '../src/lib/learningNotebookCatalog.js'
import { wordBookRemoveAction, wordBookSlotNotice, wordBookSlotStatus } from '../src/lib/wordBookSlot.js'
import { wordBookItemRows } from '../src/lib/wordBookItems.js'
import { useStore } from '../src/store/useStore.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('まとめて外す：登録先に入っているものだけを外し、学習の記録とメモは残す', () => {
  const original = useStore.getState()
  try {
    useStore.setState({ learningNotebook: createStarterLearningNotebook() })
    const book = () => useStore.getState().learningNotebook.sets[0]
    const remove = (refs) => useStore.getState().removeFromWordBookSlot(refs)
    useStore.getState().setNotebookSetRefs(book().id, ['vocab:book', 'vocab:future', 'vocab:dog'], true)
    useStore.getState().updateNotebookItem('vocab', 'book', { note: 'メモ' })

    // 選んでいない。
    assert.equal(remove([]).action, 'none')
    // どれも入っていない。
    const absent = remove(['vocab:cat'])
    assert.equal(absent.action, 'absent')
    assert.equal(wordBookSlotNotice(absent, { refs: ['vocab:cat'] }), '「マイ単語」には入っていません（1語）')
    assert.equal(book().refs.length, 3)
    // 一部だけ入っている：入っている2つを外し、入っていない1つは何もしない。
    const some = remove(['vocab:book', 'vocab:dog', 'vocab:cat'])
    assert.equal(some.action, 'remove')
    assert.equal(some.removed, 2)
    assert.deepEqual(book().refs, ['vocab:future'])
    assert.equal(wordBookSlotNotice(some, { refs: ['vocab:book', 'vocab:dog', 'vocab:cat'] }), '「マイ単語」から2語外しました')
    // 1つだけ外すときは、項目の名前を出す。
    const one = remove(['vocab:future'])
    assert.equal(one.removed, 1)
    assert.equal(wordBookSlotNotice(one, { label: 'future', refs: ['vocab:future'] }), '「マイ単語」から外しました（future）')
    assert.deepEqual(book().refs, [])
    // メモ（学習の記録）は残る。
    assert.equal(useStore.getState().learningNotebook.entries['vocab:book']?.note, 'メモ')
    // 単語帳がない。
    useStore.setState({ learningNotebook: { ...useStore.getState().learningNotebook, sets: [] } })
    assert.equal(remove(['vocab:book']).action, 'noBook')
  } finally {
    useStore.setState(original, true)
  }
  // 判定だけの関数も全ての場合を返す。
  const notebook = createStarterLearningNotebook()
  assert.equal(wordBookRemoveAction(wordBookSlotStatus(notebook, [])), 'none')
  assert.equal(wordBookRemoveAction(wordBookSlotStatus(notebook, ['vocab:book'])), 'absent')
})

test('歯車の欄の項目の一覧は、単語帳に入る全種類の項目の名前を引ける', () => {
  const checked = []
  for (const domain of NOTEBOOK_DOMAINS) {
    const items = notebookItemsForDomain(domain.id)
    // 自作の項目（端末で作ったものだけ）の種類は、作っていないと空。
    if (!items.length) continue
    const first = items[0]
    const [row] = wordBookItemRows({ refs: [`${domain.id}:${first.id}`] })
    assert.equal(row.title, first.title, `${domain.id} の名前`)
    assert.equal(row.label, domain.label)
    checked.push(domain.id)
  }
  // 名前の引けない項目（消えた自作カードなど）も、ID のまま出して外せる。
  const [missing] = wordBookItemRows({ refs: ['vocab:__no_such_word__'] })
  assert.equal(missing.title, '__no_such_word__')
  assert.ok(checked.length >= NOTEBOOK_DOMAINS.length - 2, `引けた種類 ${checked.join()}`)
  // 歯車の欄は、単語帳のシートと画面下部の単語帳の設定の2か所が同じ部品を使う。
  assert.match(read('src/components/WordListSheet.jsx'), /<WordBookEditPanel/)
  assert.match(read('src/components/WordBookSlot.jsx'), /<WordBookEditPanel[\s\S]*?\/>/)
  assert.match(read('src/components/WordBookSlot.jsx'), /<WordBookItemList bookId=\{book\.id\} \/>/)
})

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
    cacheDir: 'node_modules/.vite-word-book-remove-test',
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
      .find((name) => new URL(name).pathname === path) ?? path
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    const { activeNotebookSetId, createStarterLearningNotebook } = await import(moduleUrl('/src/lib/learningNotebook.js'))
    const { openWordBookSettings } = await import(moduleUrl('/src/lib/studyDock.js'))
    window.__removeTest = { store: useStore, starter: createStarterLearningNotebook, activeId: activeNotebookSetId, openWordBookSettings }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

const WORDS = ['vocab:book', 'vocab:future', 'vocab:dog', 'vocab:apple']

// 「マイ単語」に4語、別の冊「テスト範囲」を作って登録先にする。返り値は { mine, other }。
async function prepare() {
  return page.evaluate((words) => {
    const { store, starter } = window.__removeTest
    store.setState({ learningNotebook: starter() })
    const mine = store.getState().learningNotebook.sets[0].id
    store.getState().setNotebookSetRefs(mine, words, true)
    const other = store.getState().createNotebookSet('テスト範囲')
    store.getState().selectNotebookSet(other)
    store.getState().navigate('portal')
    return { mine, other }
  }, WORDS)
}

const state = () => page.evaluate(() => {
  const { store, activeId } = window.__removeTest
  const notebook = store.getState().learningNotebook
  return {
    screen: store.getState().screen,
    active: activeId(notebook),
    sets: Object.fromEntries(notebook.sets.map((set) => [set.id, set.refs])),
  }
})

async function go(screen, params = {}) {
  await page.evaluate(([name, screenParams]) => window.__removeTest.store.getState().navigate(name, screenParams), [screen, params])
  await page.waitForFunction((name) => {
    const main = document.querySelector('.study-app-content')
    return window.__removeTest.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]')
  }, screen, { timeout: 30_000 })
}

// 単語画面の「単語帳」のシートで、マイ単語の行のボタンを押す。
async function pressInWordBookSheet(mine, selector) {
  await go('vocabLevels')
  await page.click('[data-vocab-word-books-shortcut]')
  await page.locator(`[data-word-book-id="${mine}"] ${selector}`).click()
}

test('単語帳のシートの暗記・意味・スペル・一覧で確認は、その単語帳を登録先にし、学習中のカードの単語帳ボタンで外せる', async () => {
  const problems = []
  const entries = [
    ['暗記', 'button:text-is("暗記")', 'vocabStudy'],
    ['意味', 'button:text-is("意味")', 'vocabQuiz'],
    ['スペル', '[data-spelling-quiz-entry]', 'vocabQuiz'],
    ['一覧で確認', '[data-word-book-catalog]', 'vocabDecks'],
  ]
  for (const [label, selector, screen] of entries) {
    const { mine } = await prepare()
    await pressInWordBookSheet(mine, selector)
    await page.waitForFunction((name) => window.__removeTest.store.getState().screen === name, screen, { timeout: 30_000 }).catch(() => {})
    const now = await state()
    if (now.screen !== screen) problems.push(`${label}: ${screen} でなく ${now.screen} が開いた`)
    if (now.active !== mine) problems.push(`${label}: 登録先がマイ単語にならない`)
  }
  assert.deepEqual(problems, [])

  // 暗記の途中で、カードの単語帳ボタンを押すとマイ単語から外れる。
  const { mine, other } = await prepare()
  await pressInWordBookSheet(mine, 'button:text-is("暗記")')
  // 暗記カードの右上の「単語帳」ボタン（VocabStudy.jsx の CardSaveToggle）。
  const toggle = page.locator('[data-card-save-toggle][aria-label*="単語帳"]').first()
  await toggle.waitFor({ timeout: 30_000 })
  assert.match(await toggle.getAttribute('aria-label'), /単語帳「マイ単語」から外す/)
  await toggle.click()
  const after = await state()
  assert.equal(after.sets[mine].length, WORDS.length - 1)
  assert.deepEqual(after.sets[other], [])
})

test('マイ学習ノートの単語帳の暗記・意味・スペル・一覧で確認も、その単語帳を登録先にする', async () => {
  const problems = []
  const entries = [
    ['暗記', 'button:text-is("暗記")'],
    ['意味', 'button:text-is("意味")'],
    ['スペル', '[data-spelling-quiz-entry]'],
    ['一覧で確認', '[data-notebook-set-word-list]'],
  ]
  for (const [label, selector] of entries) {
    const { mine } = await prepare()
    await go('myList', { tab: 'sets', setId: mine })
    const button = page.locator(`[data-notebook-set-id="${mine}"] ${selector}`).first()
    if (!await button.count()) {
      problems.push(`${label}: ボタンがない`)
      continue
    }
    await button.click()
    await page.waitForFunction(() => window.__removeTest.store.getState().screen !== 'myList', null, { timeout: 30_000 }).catch(() => {})
    const now = await state()
    if (now.screen === 'myList') problems.push(`${label}: 学習が始まらない`)
    if (now.active !== mine) problems.push(`${label}: 登録先がマイ単語にならない`)
  }
  assert.deepEqual(problems, [])
})

test('歯車の欄で、入っている項目を1つずつ外せる（単語帳のシートと画面下部の単語帳の設定）', async () => {
  for (const place of ['sheet', 'settings']) {
    const { mine } = await prepare()
    if (place === 'sheet') {
      await go('vocabLevels')
      await page.click('[data-vocab-word-books-shortcut]')
    } else {
      await go('vocabLevels')
      await page.evaluate(() => window.__removeTest.openWordBookSettings())
    }
    const row = page.locator(`[data-word-book-id="${mine}"], [data-word-book-slot-row="${mine}"]`).first()
    await row.locator('[data-word-book-settings-button]').click()
    const panel = page.locator('[data-word-book-items-panel]').first()
    assert.match(await panel.locator('summary').innerText(), /入っている項目を外す（4項目）/, place)
    await panel.locator('summary').click()
    const remove = page.locator(`[data-word-book-item-remove="${WORDS[1]}"]`)
    await remove.waitFor({ timeout: 30_000 })
    assert.equal(await page.locator('[data-word-book-item]').count(), WORDS.length, place)
    await remove.click()
    const now = await state()
    assert.deepEqual(now.sets[mine], WORDS.filter((word) => word !== WORDS[1]), place)
    // 外したあとも欄は開いたまま、残りの3項目を並べる。
    await page.waitForFunction(() => document.querySelectorAll('[data-word-book-item]').length === 3)
    assert.match(await panel.locator('summary').innerText(), /（3項目）/, place)
    await page.keyboard.press('Escape')
  }
})

test('一覧の「選ぶ」の「外す」は、選んだうち登録先に入っているものだけを外す', async () => {
  const { mine } = await prepare()
  await page.evaluate((id) => window.__removeTest.store.getState().selectNotebookSet(id), mine)
  await go('vocabDecks', { wordBookId: mine, view: 'list' })
  await page.waitForSelector('[data-catalog-select-start]', { timeout: 30_000 })
  await page.click('[data-catalog-select-start]')
  const remove = page.locator('[data-catalog-select-remove]')
  assert.equal(await remove.isDisabled(), true, '選んでいないと押せない')
  const rows = page.locator('[data-learning-record-item]')
  const ids = await rows.evaluateAll((elements) => elements.slice(0, 2).map((element) => element.dataset.learningRecordItem))
  await rows.nth(0).click()
  await rows.nth(1).click()
  assert.equal(await remove.innerText(), '外す 2')
  await remove.click()
  const now = await state()
  assert.deepEqual([...now.sets[mine]].sort(), WORDS.filter((word) => !ids.map((id) => `vocab:${id}`).includes(word)).sort())
  // 外したら選択モードを抜け、外した語は単語帳の一覧から消える。
  assert.equal(await page.locator('[data-catalog-select-bar]').count(), 0)
  await page.waitForFunction((count) => document.querySelectorAll('[data-learning-record-item]').length === count, WORDS.length - 2)

  // 入っていない語だけを選ぶと「外す」は押せない（級の一覧）。
  await go('vocabDecks', { levelId: '5', view: 'list' })
  await page.click('[data-catalog-select-start]')
  const first = page.locator('[data-learning-record-item]').first()
  const firstId = await first.getAttribute('data-learning-record-item')
  const inBook = (await state()).sets[mine].includes(`vocab:${firstId}`)
  await first.click()
  assert.equal(await remove.isDisabled(), !inBook)
})
