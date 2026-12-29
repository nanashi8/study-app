// 一覧で確認の操作が重かった不具合の再発を止める（依頼台帳 requests/2026-12-09-catalog-performance.json）。
// 2026-12-09、1回スワイプで記録するたびに、(1) 一覧の全項目の行を作り直し（英単語は8,929語）、(2) 表示中の全行（80行）を
// 描き直し、(3) 18教材の画面が裏で26教材の集計をし直し、(4) 閉じているメニューが全記録を集計し直し、
// (5) 漢文の行の下の振り仮名つきの文を全行作り直していた。結果の変わらない処理なので、行の使い回し・memo・
// 開いているときだけ作る形に直した（スマホ相当の速さで、記録して隠す操作が 108〜321ms → 31〜79ms）。
//
// データ：記録のある全教材で、記録が変わった項目の行だけを作り直し、ほかの行は同じ物を使うこと。
// 画面：代表の一覧を開いて1行を記録したとき、描き直される行が数行で済むこと（React の描画の記録から数える）。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { LEARNING_CONTENTS } from '../src/lib/learningContentProgress.js'
import { learningContentCatalogRows } from '../src/lib/learningContentCatalog.js'
import { vocabularyCatalogRows } from '../src/lib/vocabCatalog.js'
import { wordsByLevel } from '../src/data/vocab.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path) => readFileSync(new URL(path, new URL('..', import.meta.url)), 'utf8')

test('記録のある全教材で、記録が変わった項目の行だけを作り直し、ほかの行は前と同じ物を使う', () => {
  const contents = LEARNING_CONTENTS.filter((content) => content.kind === 'srs')
  assert.ok(contents.length >= 15)
  for (const content of contents) {
    const target = content.items[0].id
    const before = learningContentCatalogRows(content, { [content.store]: {} }, { now: 1 })
    const after = learningContentCatalogRows(content, { [content.store]: { [target]: { memory: { lastAt: 5, lastJudgment: 'known' } } } }, { now: 1 })
    const reused = after.filter((row) => before.includes(row)).length
    assert.equal(reused, content.items.length - 1, `${content.id}: 使い回した行 ${reused}/${content.items.length}`)
    assert.ok(!before.includes(after.find((row) => row.id === target)), `${content.id}: 記録が変わった行を作り直していない`)
    // 時刻が変われば作り直す（古い「今」で重みを決めない）。
    const later = learningContentCatalogRows(content, { [content.store]: {} }, { now: 2 })
    assert.equal(later.filter((row) => before.includes(row)).length, 0, `${content.id}: 時刻が変わっても前の行を使った`)
  }
  // 英単語の級・分野・単語帳の一覧も同じ。
  const words = wordsByLevel('5')
  const a = vocabularyCatalogRows(words, {}, { now: 1 })
  const b = vocabularyCatalogRows(words, { [words[0].id]: { memory: { lastAt: 5 } } }, { now: 1 })
  assert.equal(b.filter((row) => a.includes(row)).length, words.length - 1)
})

test('行は memo、行に渡す操作は行ごとに変わらない関数、裏の集計は使うときだけ作る', () => {
  const rows = read('src/components/VocabularyHistoryRow.jsx')
  assert.match(rows, /export const LearningRecordRow = memo\(function LearningRecordRow\(/)
  for (const path of ['src/components/NormalLearningRecordList.jsx', 'src/screens/VocabDecks.jsx', 'src/components/LearningContentCatalog.jsx']) {
    const source = read(path)
    assert.match(source, /useRowCallback\(/, path)
    assert.doesNotMatch(source, /onSwipe=\{\(/, `${path}: 行ごとに新しい関数を渡している`)
    assert.doesNotMatch(source, /onOpen=\{\(\) =>/, `${path}: 行ごとに新しい関数を渡している`)
  }
  assert.match(read('src/screens/MyLearning.jsx'), /showingCatalog \? \[\] : buildLearningContentProgress\(state\)/)
  assert.match(read('src/components/SpeechSettings.jsx'), /return open \? <SpeechSettingsSheetBody \/> : null/)
  assert.match(read('src/screens/KanbunCatalog.jsx'), /afterKey=\{/)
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
    cacheDir: 'node_modules/.vite-catalog-performance-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  // React の描画の記録を受け取る（開発者ツールの入口のふり）。1回の描画で、描き直した部品の名前を数える。
  await context.addInitScript(() => {
    const counts = new Map()
    const nameOf = (fiber) => {
      const type = fiber.type
      if (!type) return null
      if (typeof type === 'function') return type.displayName || type.name
      return type.displayName || type.type?.name || type.render?.name || null
    }
    // 開発者ツールと同じ数え方：前の描画と props が同じ物なら描き直していない（memo で飛ばした）。
    // 子が前の描画と同じ物なら、その枝はこの描画で触っていないので数えない。
    const walk = (fiber) => {
      for (let node = fiber; node; node = node.sibling) {
        const name = nameOf(node)
        if (name && !(node.alternate && node.alternate.memoizedProps === node.memoizedProps)) counts.set(name, (counts.get(name) ?? 0) + 1)
        if (node.child && !(node.alternate && node.alternate.child === node.child)) walk(node.child)
      }
    }
    window.__renders = { reset: () => counts.clear(), get: (name) => counts.get(name) ?? 0 }
    window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
      supportsFiber: true,
      renderers: new Map(),
      inject: () => 1,
      onCommitFiberRoot: (_id, root) => walk(root.current.child),
      onCommitFiberUnmount: () => {},
      onPostCommitFiberRoot: () => {},
      checkDCE: () => {},
    }
  })
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource').map((entry) => entry.name).find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    window.__perfTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

async function open(screen, params) {
  await page.evaluate(() => window.__perfTest.store.getState().navigate('portal'))
  await page.evaluate(([name, screenParams]) => window.__perfTest.store.getState().navigate(name, screenParams), [screen, params])
  await page.waitForSelector('[data-learning-record-item]', { timeout: 30_000 })
  await page.waitForTimeout(500)
}

// 記録するキー。国語の一覧は縦書きなので、行を上へ払う（↑）のが「覚えた」（requests/2026-12-29-kokugo-all-vertical.json）。
const rememberKey = () => page.evaluate(() => (document.querySelector('.study-app-content [data-vertical-scroll]') ? 'ArrowUp' : 'ArrowLeft'))

const screens = [
  ['英単語・5級の一覧', 'vocabDecks', { levelId: '5', view: 'list' }],
  ['18教材の記録・英単語の一覧', 'myLearning', { view: 'catalog', contentId: 'vocab', catalogView: 'all' }],
  ['古典単語', 'kotenList', { view: 'list' }],
  ['漢文・漢語', 'kanbunCatalog', { domain: 'vocab', view: 'list' }],
  ['社会の重要語句', 'socialHome', { view: 'list' }],
]

test('代表の一覧で1行を記録して隠しても、描き直す行は数行で、漢文の行の下の文も描き直さない', async () => {
  const problems = []
  for (const [label, screen, params] of screens) {
    await open(screen, params)
    const shown = await page.$$eval('[data-learning-record-item]', (rows) => rows.length)
    const id = await page.$eval('[data-learning-record-item]', (row) => row.getAttribute('data-learning-record-item'))
    await page.focus(`[data-learning-record-item="${id}"]`)
    const key = await rememberKey()
    await page.evaluate(() => window.__renders.reset())
    await page.keyboard.press(key)
    await page.waitForFunction((itemId) => !document.querySelector(`[data-learning-record-item="${itemId}"]`), id)
    await page.waitForTimeout(300)
    const rows = await page.evaluate(() => window.__renders.get('LearningRecordRow'))
    // 隠した行の次に詰めて出す1行と、続きの表示で足す1行くらい。直す前は表示中の全行（80行）を描き直していた。
    if (rows > 4) problems.push(`${label}: 1行の記録で ${rows} 行を描き直した（表示 ${shown} 行）`)
    const kanbun = await page.evaluate(() => window.__renders.get('KanbunText'))
    if (screen === 'kanbunCatalog' && kanbun > 8) problems.push(`${label}: 行の下の振り仮名つきの文を ${kanbun} か所描き直した`)
    if (await page.evaluate(() => window.__renders.get('SpeechSettingsSheetBody'))) problems.push(`${label}: 閉じているメニューの中身を作った`)
  }
  assert.deepEqual(problems, [])
})
