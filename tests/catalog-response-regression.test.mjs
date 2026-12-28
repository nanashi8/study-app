// 一覧を確認の反応が悪くなった原因の再発を止める（依頼台帳 requests/2026-12-22-catalog-response-regression.json）。
// 2026-12-22 に、12-09 に速さを直した版と比べて見つけた原因：
// (1) 起動を軽くするために教材のデータを入口から外した（12-17）あと、最初に一覧を開いたとき、押してから全教材のデータ
//     （社会・理科だけで圧縮後 3.6MB）を読んでいた → 社会・理科は社会・理科の一覧だけが読む。残りも裏で先に読む
// (2) 1件記録するたびに、全教材の全記録を文字にし直していた → 変わっていない項目の文字を使い回す
// (3) 最初の1件を払ったとき、その操作の中で音の部品を作っていた → 一覧を出したあとの手のあいたときに作る
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { stringifyStored } from '../src/lib/appStorage.js'
import { warmCatalog } from '../src/lib/catalogWarmup.js'
import { LEARNING_CONTENTS } from '../src/lib/learningContentProgress.js'
import { CORE_LEARNING_CONTENTS, findLearningContent } from '../src/lib/learningContentCore.js'
import { learningContentCatalogSupportsReview } from '../src/lib/learningContentCatalogReview.js'
import { selectProgressState } from '../src/lib/progressCode.js'
import { loadDeferredData } from '../src/lib/deferredData.js'
import { useStore } from '../src/store/useStore.js'
import { PASSAGES } from '../src/data/passages.js'
import { BASIC_READING_PASSAGES } from '../src/data/basic-reading/index.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const at = (relative) => path.resolve(ROOT, relative)

// 静的な import だけをたどる。
function reach(start) {
  const seen = new Set([start])
  for (const file of seen) {
    for (const [, a, b] of fs.readFileSync(file, 'utf8').matchAll(/^\s*(?:import|export)\s[^'"]*?from\s*['"](\.[^'"]+)['"]|^\s*import\s*['"](\.[^'"]+)['"]/gm)) {
      const found = ['', '.js', '.jsx', '/index.js'].map((ext) => path.resolve(path.dirname(file), (a || b) + ext))
        .find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile())
      if (found) seen.add(found)
    }
  }
  return seen
}

test('英単語の一覧と、ほかの教材の一覧の部品は、社会・理科の本体のデータを読まない', () => {
  for (const file of ['src/screens/VocabDecks.jsx', 'src/components/NormalLearningRecordList.jsx', 'src/components/NormalLearningRecordListLoader.jsx']) {
    const files = reach(at(file))
    assert.ok(!files.has(at('src/data/subjects/index.js')), `${file} が社会・理科のデータを読む`)
  }
})

test('全教材を id で引ける。社会・理科のほかは、社会・理科を読まなくても引ける', () => {
  const subjects = LEARNING_CONTENTS.filter((content) => ['social', 'science'].includes(content.group))
  assert.equal(subjects.length, 4)
  assert.equal(CORE_LEARNING_CONTENTS.length + subjects.length, LEARNING_CONTENTS.length)
  for (const content of LEARNING_CONTENTS) assert.equal(findLearningContent(content.id), content, content.id)
  const loader = fs.readFileSync(at('src/components/NormalLearningRecordListLoader.jsx'), 'utf8')
  const pattern = new RegExp(loader.match(/= \/(.+?)\/\.test\(props\.contentId\)/)[1])
  for (const content of LEARNING_CONTENTS) assert.equal(pattern.test(content.id), subjects.includes(content), `${content.id}: 読み分けが違う`)
})

const freeze = (value) => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value)
    Object.values(value).forEach(freeze)
  }
  return value
}

test('保存する文字は JSON.stringify と1字も違わず、記録を1件変えても、変わった項目だけを文字にし直す', async () => {
  const odd = { state: { a: { x: undefined, y: null, 2: 'に', 1: [undefined, NaN], 'q"': () => 1 }, b: undefined, c: [], d: 0, e: new Date(0), f: {} }, version: 11, z: undefined }
  assert.equal(stringifyStored(odd), JSON.stringify(odd))
  for (const value of [null, 1, 'a', {}, { state: null }, { entries: {} }]) assert.equal(stringifyStored(value), JSON.stringify(value))

  await loadDeferredData()
  const contents = LEARNING_CONTENTS.filter((content) => learningContentCatalogSupportsReview(content.id))
  assert.ok(contents.length >= 15)
  const stored = () => ({ state: selectProgressState(useStore.getState()), version: 11 })
  // 記録のある全教材の全項目に記録を入れる。
  const seeded = {}
  for (const content of contents) {
    seeded[content.store] ??= {}
    for (const item of content.items) seeded[content.store][item.id] = { box: 2, memory: { lastAt: 1, lastJudgment: 'forgot' }, test: { lastAt: 1 } }
  }
  useStore.setState(seeded)
  const total = Object.values(seeded).reduce((sum, records) => sum + Object.keys(records).length, 0)
  stringifyStored(stored())
  for (const content of contents) {
    // 記録をその場で書き換える処理があれば、凍らせた記録で例外になる（使い回した文字が古くなるのを防ぐ）。
    const id = content.items[0].id
    freeze(useStore.getState()[content.store])
    for (const result of ['remembered', 'wrong']) assert.ok(useStore.getState().reviewLearningContent(content.id, id, result), content.id)
    const value = stored()
    const original = JSON.stringify
    let objects = 0
    JSON.stringify = (part, ...rest) => {
      if (part && typeof part === 'object') objects += 1
      return original(part, ...rest)
    }
    let text
    try {
      text = stringifyStored(value)
    } finally {
      JSON.stringify = original
    }
    assert.ok(text === original(value), `${content.id}: 保存する文字が違う`)
    assert.ok(objects < 60, `${content.id}: 1件の記録で ${objects} 個を文字にし直した（全 ${total} 件）`)
  }
})

test('裏の先読みは順に1つずつ進み、通信量を抑える設定では読まず、失敗しても外へ出さない', async () => {
  assert.equal(await warmCatalog({ navigator: { connection: { saveData: true } } }, [() => assert.fail('読んだ')]), false)
  const log = []
  const env = { setTimeout: (run) => { log.push('間'); setTimeout(run, 0) } }
  assert.equal(await warmCatalog(env, [async () => log.push('1'), async () => { throw new Error('通信の失敗') }, async () => log.push('3')]), false)
  assert.deepEqual(log, ['間', '1', '間'])
})

let vite
let browser
let page

before(async () => {
  // このテストは起動後の先読みそのものを確かめる。テストの道具が画面テストに渡す「先読みしない」の印（scripts/run-tests.mjs の
  // SKIP_WARMUP_ENV）を、開発サーバーを起こす前に外す。
  delete process.env.VITE_SKIP_CATALOG_WARMUP
  const port = await new Promise((resolve, reject) => {
    const server = net.createServer()
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const { port: free } = server.address()
      server.close(() => resolve(free))
    })
  })
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-catalog-response-regression-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  await context.addInitScript(() => {
    performance.setResourceTimingBufferSize(20_000)
    const Original = window.AudioContext
    window.__contexts = 0
    window.AudioContext = class extends Original {
      constructor(...args) {
        super(...args)
        window.__contexts += 1
      }
    }
  })
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

const screens = [
  ['vocabDecks', { levelId: '5', view: 'list' }],
  ['myLearning', { view: 'catalog', contentId: 'vocab', catalogView: 'all' }],
  ['phrases', { view: 'list' }],
  ['kotenList', { view: 'list' }],
  ['kotenGrammar', { view: 'list' }],
  ['kotenCulture', { view: 'list' }],
  ['kanbunCatalog', { domain: 'vocab', view: 'list' }],
  ['socialHome', { view: 'list' }],
  ['scienceHome', { view: 'list' }],
  ['roots', { view: 'list' }],
  ['readingPrep', { passageId: PASSAGES[0].id, view: 'list' }],
  ['basicReadingPrep', { passageId: BASIC_READING_PASSAGES[0].id, view: 'list' }],
]

test('トップを開いただけで一覧の部品と教材の登録表が裏で読み終わり、全12画面の一覧は開いてから教材の登録表を読まない', async () => {
  const wanted = [...new Set(['src/components/NormalLearningRecordList.jsx', 'src/lib/learningContentSubjects.js', 'src/screens/VocabDecks.jsx']
    .flatMap((file) => [...reach(at(file))]))]
    .map((file) => `/${path.relative(ROOT, file)}`).filter((file) => /\.jsx?$/.test(file))
  // 何も押さずに、一覧の部品と全教材のデータが読み終わる。
  const missing = (files) => {
    const seen = new Set(performance.getEntriesByType('resource').map((entry) => new URL(entry.name).pathname))
    return files.filter((file) => !seen.has(file))
  }
  await page.waitForFunction(`(${missing})(${JSON.stringify(wanted)}).length === 0`, null, { timeout: 60_000 }).catch(() => {})
  assert.deepEqual(await page.evaluate(missing, wanted), [], '裏で読み終えていない')

  let opened = 0
  for (const [screen, params] of screens) {
    await page.evaluate(async ([name, screenParams]) => {
      const url = performance.getEntriesByType('resource').map((entry) => entry.name).find((name_) => new URL(name_).pathname === '/src/store/useStore.js')
      const { useStore: store } = await import(url)
      store.getState().navigate('portal')
      store.getState().navigate(name, screenParams)
    }, [screen, params])
    await page.waitForSelector('[data-learning-record-item]', { timeout: 30_000 })
    opened += 1
  }
  assert.equal(opened, 12)
  // 音の部品は、払う前にできている。
  await page.waitForFunction(() => window.__contexts === 1, null, { timeout: 5000 })
})
