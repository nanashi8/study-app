// 一覧を確認の「再表示」（依頼台帳 requests/2026-12-17-catalog-refresh-latest.json）。
// スワイプで隠した行を戻すボタンのほかに、しぼり込み・並び・学習とテストの切替はそのままに、
// いまの記録と時刻で一覧を作り直す「再表示」を、隠した行を戻すボタンを持つ一覧の全3部品に置く。
// 中身の作り直しはソースと一覧のデータの関数で全部品を確かめ、画面は英単語の一覧を代表に開く。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { wordsByLevel } from '../src/data/vocab.js'
import {
  vocabularyCatalogActivityRows,
  vocabularyCatalogSnapshotRows,
  vocabularyCatalogStatusSnapshot,
} from '../src/lib/vocabCatalog.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

// 隠した行を戻すボタンを持つ一覧の全3部品と、それぞれの再表示の印・処理。
const CATALOGS = [
  { file: 'src/screens/VocabDecks.jsx', restore: 'data-vocab-catalog-restore', refresh: 'data-vocab-catalog-refresh', handler: 'refreshList' },
  { file: 'src/components/LearningContentCatalog.jsx', restore: 'data-learning-catalog-restore', refresh: 'data-learning-catalog-refresh', handler: 'refreshList' },
  { file: 'src/components/NormalLearningRecordList.jsx', restore: 'data-normal-learning-record-restore', refresh: 'data-normal-learning-record-refresh', handler: 'refreshRows' },
]

test('隠した行を戻すボタンを持つ一覧はすべて、いつでも押せる「再表示」を別に持つ', () => {
  const sources = new Map(CATALOGS.map((catalog) => [catalog.file, read(catalog.file)]))
  // 隠した行を戻すボタンを持つ部品が、この3つから増えていない（増えたら表に足す）。
  const withRestore = ['src/screens', 'src/components'].flatMap((dir) => readdirSync(new URL(`../${dir}`, import.meta.url))
    .filter((name) => name.endsWith('.jsx'))
    .map((name) => `${dir}/${name}`)
    .filter((path) => /スワイプで隠した.*を一覧へ戻す/.test(read(path))))
  assert.deepEqual(withRestore.sort(), CATALOGS.map((catalog) => catalog.file).sort())
  for (const catalog of CATALOGS) {
    const source = sources.get(catalog.file)
    assert.match(source, new RegExp(catalog.restore), `${catalog.file}：隠した行を戻すボタンがない`)
    assert.match(source, new RegExp(catalog.refresh), `${catalog.file}：再表示のボタンがない`)
    const button = source.slice(source.lastIndexOf('<', source.indexOf(catalog.refresh)), source.indexOf(catalog.refresh))
    assert.match(button, new RegExp(`onClick=\\{${catalog.handler}\\}`), `${catalog.file}：再表示のボタンが ${catalog.handler} を呼ばない`)
    assert.doesNotMatch(button, /disabled=/, `${catalog.file}：再表示は隠した行がなくても押せる`)
    const body = source.slice(source.indexOf(`const ${catalog.handler} = () => {`), source.indexOf('\n  }\n', source.indexOf(`const ${catalog.handler} = () => {`)))
    assert.match(body, /setNow\(Date\.now\(\)\)|setNow\(latest\)/, `${catalog.file}：再表示がいまの時刻で作り直さない`)
    assert.match(body, /memory: (new Set\(\)|NO_ROWS), test: (new Set\(\)|NO_ROWS)/, `${catalog.file}：再表示が隠した行を戻さない`)
    // しぼり込み・並び・検索・学習とテストの切替は変えない。
    assert.doesNotMatch(body, /set(StatusFilter|FieldFilter|Sort|Direction|Query|Activity|RecordActivity|ContentId|CatalogView)\(/, `${catalog.file}：再表示が条件を変えている`)
  }
  // 英単語の一覧は、学習状況でしぼった語の固定を、いまの状況で取り直す（条件は statusFilter のまま）。
  const vocab = sources.get('src/screens/VocabDecks.jsx')
  const refresh = vocab.slice(vocab.indexOf('const refreshList = () => {'), vocab.indexOf('\n  }\n', vocab.indexOf('const refreshList = () => {')))
  assert.match(refresh, /setStatusSnapshot\(\{ filter: statusFilter, ids: vocabularyCatalogStatusSnapshot\(latestRows, statusFilter\) \}\)/)
})

test('学習状況でしぼった語の固定は、取り直すと、いまの状況に合わない語が外れる（英検5級の全語）', () => {
  const words = wordsByLevel('5')
  const now = Date.now()
  const target = words[3]
  const forgot = { box: 0, due: 1, lastAt: now - 1000, memory: { passes: 1, lastJudgment: 'forgot', lastAt: now - 1000 } }
  const before = { [target.id]: forgot, [words[5].id]: forgot }
  const pinned = vocabularyCatalogStatusSnapshot(vocabularyCatalogActivityRows(words, before, { now }), 'memoryReviewing')
  assert.deepEqual([...pinned].sort(), [target.id, words[5].id].sort())
  const afterSrs = { ...before, [target.id]: { ...forgot, memory: { passes: 2, lastJudgment: 'remembered', lastAt: now } } }
  const latestRows = vocabularyCatalogActivityRows(words, afterSrs, { now })
  // 固定したままなら覚えた語も残る（絞り込んだときの母数を保つ）。取り直すと外れる。
  assert.equal(vocabularyCatalogSnapshotRows(latestRows, pinned).length, 2)
  const refreshed = vocabularyCatalogStatusSnapshot(latestRows, 'memoryReviewing')
  assert.deepEqual([...refreshed], [words[5].id])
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
    cacheDir: 'node_modules/.vite-catalog-refresh-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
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
    window.__studyTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

const rowIds = () => page.$$eval('[data-learning-record-item]', (rows) => rows.map((row) => row.getAttribute('data-learning-record-item')))

test('英単語の一覧で「まだ」にしぼり、語を覚えてから再表示を押すと、その語が外れ、しぼり込みは「まだ」のまま', async () => {
  const words = wordsByLevel('5')
  const [first, second] = [words[2].id, words[7].id]
  await page.evaluate(([a, b]) => {
    const store = window.__studyTest.store
    store.setState({ srs: {} })
    store.getState().review(a, 'forgot', 'vocab')
    store.getState().review(b, 'forgot', 'vocab')
    store.getState().navigate('portal')
  }, [first, second])
  await page.evaluate(() => window.__studyTest.store.getState().navigate('vocabDecks', { levelId: '5', view: 'list' }))
  await page.waitForSelector('[data-learning-record-item]', { timeout: 30_000 })
  // しぼり込みの欄で「まだ」を選ぶ（欄は下部の枠から開くので、値を直接入れて change を送る）。
  await page.evaluate(() => {
    const select = document.querySelector('select[data-vocab-catalog-status-filter]')
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set
    setter.call(select, 'memoryReviewing')
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await page.waitForFunction(() => document.querySelectorAll('[data-learning-record-item]').length === 2)
  assert.deepEqual((await rowIds()).sort(), [first, second].sort())

  // 一覧の外で1語を覚える。固定した母数なので、まだ一覧に残る。
  await page.evaluate((id) => window.__studyTest.store.getState().review(id, 'remembered', 'vocab'), first)
  await page.waitForTimeout(200)
  assert.ok((await rowIds()).includes(first), '再表示の前に覚えた語が一覧から消えた（絞り込んだときの母数を保つ）')

  await page.evaluate(() => document.querySelector('[data-vocab-catalog-refresh]').click())
  await page.waitForFunction((id) => !document.querySelector(`[data-learning-record-item="${CSS.escape(id)}"]`), first, { timeout: 10_000 })
  assert.deepEqual(await rowIds(), [second], '再表示のあと、いまの状況で「まだ」の語だけになっていない')
  assert.equal(await page.$eval('select[data-vocab-catalog-status-filter]', (select) => select.value), 'memoryReviewing', '再表示でしぼり込みの条件が変わった')
})
