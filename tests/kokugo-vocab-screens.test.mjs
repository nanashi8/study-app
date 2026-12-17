// 国語の語彙の画面（requests/2026-12-11-kokugo-vocab-quiz.json の entry-screens）。
// 375px の幅の Chromium で、国語アプリ → 語彙 → 公開した分野のトップ（段ごとの暗記・テスト・一覧）と、
// 暗記カード・テスト・一覧を開く。中身（全項目の欄・選択肢と説明）はデータのテスト（kokugo-vocab-data）で全件を見て、
// 画面は崩れやすい代表（例文・意味・誤りの説明がいちばん長い語と最初の語）だけを開く（スキル screen-test）。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import {
  KOKUGO_VOCAB_ALL_DOMAINS,
  KOKUGO_VOCAB_DOMAINS,
  KOKUGO_VOCAB_LEVELS,
  kokugoVocabItems,
  kokugoVocabQuestionOf,
} from '../src/data/kokugo-vocab/index.js'
import { kokugoRubySegments } from '../src/data/kokugo-vocab/ruby.js'
import { longestText, representatives } from './representatives.mjs'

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

const settle = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))

async function waitScreen(screen) {
  await page.waitForFunction((name) => {
    const main = document.querySelector('.study-app-content')
    return window.__vocabTest?.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]')
  }, screen, { timeout: 30_000 })
  await settle()
}

// 同じ画面（暗記→暗記）へ一度に移ると、画面が描き直されず前の山が残る。ホームを一度描いてから移る。
const go = async (screen, params = {}) => {
  await page.evaluate(() => window.__vocabTest.store.getState().goHomeScreen('kokugoHome'))
  await waitScreen('kokugoHome')
  await page.evaluate(([name, value]) => window.__vocabTest.store.getState().navigate(name, value), [screen, params])
  await waitScreen(screen)
}

const noOverflow = async (label) => {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375, `${label}: 横にはみ出す`)
}

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-kokugo-vocab-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true })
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
    window.__vocabTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

test('配線：国語アプリのホームに語彙があり、語彙の画面4つが App とアプリの表に入る', () => {
  const home = readFileSync(new URL('../src/screens/KokugoHome.jsx', import.meta.url), 'utf8')
  assert.match(home, /id: 'vocab', label: '語彙', screen: 'kokugoVocabHome'/)
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  for (const screen of ['kokugoVocabHome', 'kokugoVocab', 'kokugoVocabStudy', 'kokugoVocabQuiz']) {
    assert.match(app, new RegExp(`^  ${screen}: \\w+Screen,$`, 'm'), screen)
  }
})

test('国語アプリ → 語彙 → 公開した分野を開くと、全範囲と段ごとの暗記・テスト・一覧の入口が並ぶ', async () => {
  await page.evaluate(() => window.__vocabTest.store.getState().goHomeScreen('kokugoHome'))
  await waitScreen('kokugoHome')
  await page.click('[data-kokugo-entry="vocab"]')
  await waitScreen('kokugoVocabHome')
  const entries = await page.locator('[data-kokugo-vocab-entry]').evaluateAll((elements) => elements.map((element) => element.dataset.kokugoVocabEntry))
  assert.deepEqual(entries, KOKUGO_VOCAB_DOMAINS.map((domain) => domain.id))
  // 依頼の5分野（漢字の書き・漢字の読み・四字熟語・ことわざ・慣用句・抽象語句）がどれも入口に並ぶ。
  assert.deepEqual(entries, KOKUGO_VOCAB_ALL_DOMAINS.map((domain) => domain.id))
  await noOverflow('語彙の入口')

  for (const domain of KOKUGO_VOCAB_DOMAINS) {
    await page.evaluate(() => window.__vocabTest.store.getState().goHomeScreen('kokugoVocabHome'))
    await waitScreen('kokugoVocabHome')
    await page.click(`[data-kokugo-vocab-entry="${domain.id}"]`)
    await waitScreen('kokugoVocab')
    const top = page.locator(`[data-kokugo-vocab-top="${domain.id}"]`)
    assert.ok(await top.isVisible(), domain.id)
    assert.equal(await page.locator('[data-kokugo-vocab-all]').count(), 1)
    const levels = await page.locator('[data-kokugo-vocab-level]').evaluateAll((elements) => elements.map((element) => element.dataset.kokugoVocabLevel))
    assert.deepEqual(levels, KOKUGO_VOCAB_LEVELS.map((level) => level.id).filter((level) => kokugoVocabItems(domain.id, level).length))
    // どの入口にも 暗記・テスト・一覧を確認 の3つのボタンがある。
    for (const selector of ['[data-kokugo-vocab-all]', ...levels.map((level) => `[data-kokugo-vocab-level="${level}"]`)]) {
      const text = await page.locator(selector).innerText()
      for (const label of ['暗記', 'テスト', '一覧を確認']) assert.ok(text.includes(label), `${domain.id} ${selector}: ${label}`)
    }
    await noOverflow(`${domain.id} のトップ`)
  }
})

for (const domain of KOKUGO_VOCAB_DOMAINS) {
  const items = kokugoVocabItems(domain.id)
  const picked = representatives(items, {
    group: (item) => item.level,
    measures: {
      例文: (item) => longestText(item.sentence),
      意味: (item) => longestText(item.meaning),
      説明: (item) => longestText(Object.values(kokugoVocabQuestionOf(item).notes)),
    },
  })

  test(`${domain.label}：代表 ${picked.length}語の暗記カードを開いて答えを見て「覚えた」で進める`, async () => {
    await go('kokugoVocabStudy', { domain: domain.id, ids: picked.map((item) => item.id), preserveOrder: true, size: picked.length })
    for (const item of picked) {
      await page.waitForSelector(`[data-kokugo-headword="${item.id}"], [data-kokugo-sentence]`)
      await noOverflow(`${item.id} の表`)
      await page.locator('.animate-pop-in').first().click()
      await page.waitForSelector(`[data-kokugo-detail="${item.id}"]`)
      const detail = await page.locator(`[data-kokugo-detail="${item.id}"]`).innerText()
      assert.ok(detail.includes(item.meaning), `${item.id}: 意味が出ない`)
      await noOverflow(`${item.id} の答え`)
      await page.getByRole('button', { name: /覚えた/ }).last().click()
      await settle()
    }
    // 終わると暗記の完了の画面になる。
    await page.waitForFunction(() => document.querySelector('.study-app-content')?.innerText.includes('戻る'))
    const srs = await page.evaluate(() => window.__vocabTest.store.getState().kokugoVocabSrs)
    for (const item of picked) assert.ok(srs[item.id], `${item.id} の記録がない`)
  })

  test(`${domain.label}：代表 ${picked.length}語のテストで「わからない」を選ぶと、正解と出した3択すべての説明が出る`, async () => {
    await go('kokugoVocabQuiz', { domain: domain.id, ids: picked.map((item) => item.id), size: picked.length })
    for (let index = 0; index < picked.length; index += 1) {
      const questionId = await page.locator('[data-kokugo-question]').getAttribute('data-kokugo-question')
      const question = kokugoVocabQuestionOf(picked.find((item) => `${item.id}-q` === questionId))
      await noOverflow(`${questionId} の問題`)
      // 正解を選ぶと「正解したら自動で次へ」で答え合わせが閉じることがあるので、わからないを選んで答え合わせを見る。
      await page.getByRole('button', { name: /^わからない/ }).click()
      await page.waitForSelector('[data-choice-explanations="kokugoVocab"]')
      const rows = await page.locator('[data-choice-explanation]').evaluateAll((elements) => elements.map((element) => element.innerText))
      assert.equal(rows.length, 3, `${questionId}: 3択の説明`)
      assert.ok(rows.some((row) => row.includes(question.answer)), `${questionId}: 正解の説明がない`)
      for (const row of rows) assert.ok(row.length > 3, `${questionId}: 説明が空`)
      await noOverflow(`${questionId} の答え合わせ`)
      await page.getByRole('button', { name: /次の問題へ|結果を見る/ }).last().click()
      await settle()
    }
    await page.waitForFunction(() => document.querySelector('.study-app-content')?.innerText.includes('正解'))
  })

  test(`${domain.label}：一覧を確認に語が並び、行を押すとその語から暗記が始まる`, async () => {
    await go('kokugoVocab', { domain: domain.id, view: 'list' })
    await page.waitForSelector(`[data-kokugo-vocab-catalog="${domain.id}"] [data-normal-learning-record-row-container]`)
    await noOverflow(`${domain.id} の一覧`)
    const row = page.locator('[data-normal-learning-record-row-container]').first()
    const itemId = await row.getAttribute('data-normal-learning-record-row-container')
    assert.ok(items.some((item) => item.id === itemId), itemId)
    // 見出しのふりがな（12-11）。読みを持つ語は、漢字のまとまりごとに読みが見出しの上に出て、行の中に収まる。
    const first = items.find((item) => item.id === itemId)
    const expected = kokugoRubySegments(first)
    const ruby = await row.locator('[data-title-ruby]').evaluateAll((elements) => elements.map((element) => {
      const rt = element.querySelector('rt')
      const rowBox = element.closest('[data-normal-learning-record-row-container]').getBoundingClientRect()
      const box = rt.getBoundingClientRect()
      return { reading: rt.textContent, visible: box.height > 0 && box.top >= rowBox.top && box.right <= rowBox.right }
    }))
    assert.deepEqual(ruby.map((segment) => segment.reading), (expected ?? []).filter((segment) => segment.reading).map((segment) => segment.reading), itemId)
    for (const segment of ruby) assert.ok(segment.visible, `${itemId}: ふりがな「${segment.reading}」が行からはみ出す`)
    await row.getByRole('button').first().click()
    await waitScreen('kokugoVocabStudy')
    const ids = await page.evaluate(() => window.__vocabTest.store.getState().params.ids)
    assert.equal(ids[0], itemId)
  })
}
