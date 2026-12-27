// 英語の長文の⑥問題を、選んだらすぐ答え合わせする（requests/2026-12-07-reading-instant-check.json）。
// 2026-12-07 利用者：長文の問題は選択したら答え合わせできるようにしなさい。
// 375px の Chromium で、受験長文38本・ロングリーディング4本の読解チェックの全問、基礎長文50本のルールの問題150問、
// 名作の英語6作品の読解チェックの全問を開き、1問選ぶたびにその問題だけ正誤と解説が出て選び直せないこと、
// 「答え合わせ」のボタンがないこと、全問に答えたら正解数を出して記録することを確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { ALL_PASSAGES } from '../src/data/passages.js'
import { BASIC_READING_PASSAGES } from '../src/data/basic-reading/index.js'
import { PUBLIC_DOMAIN_LITERATURE } from '../src/data/public-domain-literature.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')

let vite
let browser
let page

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

// 前の回答の下書きを消して開く。storage は開く前に置く sessionStorage（ロングリーディングの節など）。
async function open(screen, params, storage = {}) {
  await page.evaluate(async ([to, args, entries]) => {
    const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
      .find((name) => new URL(name).pathname === '/src/store/useStore.js')
    const { useStore } = await import(moduleUrl)
    sessionStorage.clear()
    for (const [key, value] of Object.entries(entries)) sessionStorage.setItem(key, value)
    useStore.getState().navigate('home')
    await new Promise((resolve) => setTimeout(resolve, 30))
    useStore.getState().navigate(to, args)
  }, [screen, params, storage])
  await page.waitForSelector('[data-reading-steps="check"]', { timeout: 30_000 })
}

before(async () => {
  const { createServer } = await import('vite')
  const { chromium } = await import('playwright')
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-reading-instant-check-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.waitForTimeout(1500)
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

test('「答え合わせ」のボタンを置かず、選んだ問題をその場で答え合わせする作り', () => {
  const check = read('src/components/ReadingComprehensionCheck.jsx')
  assert.doesNotMatch(check, /答え合わせ<\/|onClick=\{checkReading\}/)
  assert.match(check, /const graded = \(questionIndex\) =>/)
  assert.match(check, /\{graded\(questionIndex\) && \(/)
  const basic = read('src/screens/BasicReadingLesson.jsx')
  assert.doesNotMatch(basic, /data-basic-reading-check(?![-\w])/)
  assert.match(basic, /checked=\{checked \|\| answers\[lesson\.rule\] != null\}/)
})

test('受験長文38本・ロングリーディング4本の読解チェック：1問選ぶたびにその問題だけ答え合わせし、全問で記録する', { timeout: 900_000 }, async () => {
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(ALL_PASSAGES.length, 46)
  let questions = 0
  for (const passage of ALL_PASSAGES) {
    // ロングリーディングの読解チェックは最後の節の⑥。
    const storage = passage.extended
      ? { [`study-app:extended-reading-section:v1:${passage.id}`]: String(passage.sections.length - 1) }
      : {}
    await open('reader', { passageId: passage.id, readingView: 'check' }, storage)
    const card = page.locator(`[data-reading-check-under-passage="${passage.id}"]`)
    await card.waitFor({ timeout: 30_000 })
    const sets = card.locator('fieldset')
    const count = await sets.count()
    assert.ok(count > 0, `${passage.id}：問題がない`)
    for (let index = 0; index < count; index += 1) {
      const set = sets.nth(index)
      // 選ぶ前は解説が出ていない。並び替えは「わからない」で答える。
      assert.equal(await set.locator('[data-reading-question-graded]').count(), 0, `${passage.id} 問${index + 1}：選ぶ前に答えが出る`)
      const choice = set.locator('button:not([disabled])').first()
      await choice.scrollIntoViewIfNeeded()
      if ((await set.getAttribute('data-reading-question-type')) === 'word-order') {
        await set.getByRole('button', { name: /わからない/ }).click()
      } else {
        await choice.click()
      }
      await set.locator('[data-reading-question-graded]').waitFor({ timeout: 5_000 })
      // 選んだ問題は選び直せない（選択肢と「わからない」が押せない）。次の問題はまだ答えが出ていない。
      assert.equal(await set.locator('button:not([disabled])').filter({ hasText: /わからない/ }).count(), 0, `${passage.id} 問${index + 1}：選び直せる`)
      if (index + 1 < count) {
        assert.equal(await sets.nth(index + 1).locator('[data-reading-question-graded]').count(), 0, `${passage.id} 問${index + 2}：先に答えが出る`)
        assert.match(await card.innerText(), new RegExp(`（${index + 1}/${count}問）`), `${passage.id}：答えた数`)
      }
      questions += 1
    }
    assert.match(await card.innerText(), /問 正解/, `${passage.id}：全問に答えたら正解数`)
    const recorded = await page.evaluate(async (id) => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((name) => new URL(name).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      return useStore.getState().readingsDone.includes(id)
    }, passage.id)
    assert.ok(recorded, `${passage.id}：読了の記録`)
  }
  assert.ok(questions > 300, `${questions}問`)
})

test('基礎長文50本のルールの問題150問：1問選ぶたびにその問題だけ答え合わせし、3問で記録する', { timeout: 600_000 }, async () => {
  let questions = 0
  for (const passage of BASIC_READING_PASSAGES) {
    await open('basicReadingLesson', { passageId: passage.id, readingView: 'check' })
    const boxes = page.locator('[data-basic-reading-question]')
    assert.equal(await boxes.count(), 3, passage.id)
    for (let index = 0; index < 3; index += 1) {
      const box = boxes.nth(index)
      const id = await box.getAttribute('data-basic-reading-question')
      assert.equal(await page.locator(`[data-basic-reading-explanation="${id}"]`).count(), 0, `${id}：選ぶ前に答えが出る`)
      await box.locator('button[aria-pressed]').first().click()
      await page.locator(`[data-basic-reading-explanation="${id}"]`).waitFor({ timeout: 5_000 })
      assert.equal(await box.locator('button[aria-pressed]:not([disabled])').count(), 0, `${id}：選び直せる`)
      if (index < 2) assert.match(await page.locator('[data-basic-reading-check-progress]').innerText(), new RegExp(`（${index + 1}/3問）`))
      questions += 1
    }
    await page.locator('[data-basic-reading-score]').waitFor({ timeout: 5_000 })
  }
  assert.equal(questions, 150)
})

test('名作の英語6作品の読解チェック：選ぶとその問題だけすぐ答え合わせする', { timeout: 300_000 }, async () => {
  const works = PUBLIC_DOMAIN_LITERATURE.filter((work) => work.kind === 'english')
  // 2026-12-15、名作にライクロフトの私記（83文）を足した（requests/2026-12-15-ryecroft-literature.json）。
  assert.equal(works.length, 7)
  let questions = 0
  for (const work of works) {
    await open('literatureReader', { workId: work.id, readingView: 'check' })
    const sections = page.locator('[data-literature-question]')
    const count = await sections.count()
    assert.ok(count > 0, work.id)
    for (let index = 0; index < count; index += 1) {
      const section = sections.nth(index)
      await section.locator('button:not([disabled])').first().click()
      await section.locator('[aria-live="polite"]').waitFor({ timeout: 5_000 })
      assert.equal(await section.locator('button:not([disabled])').filter({ hasNotText: /根拠/ }).count(), 0, `${work.id} 問${index + 1}：選び直せる`)
      if (index + 1 < count) assert.equal(await sections.nth(index + 1).locator('[aria-live="polite"]').count(), 0)
      questions += 1
    }
  }
  assert.ok(questions >= 18, `${questions}問`)
})
