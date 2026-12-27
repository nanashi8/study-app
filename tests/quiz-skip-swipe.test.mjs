// 英単語・熟語のテスト（意味・スペル）のスキップと左右のスワイプ（依頼 requests/2026-12-11-quiz-skip-swipe.json）。
// 利用者の決定：飛ばした問題は記録せず輪の後ろでまた出す／左へ払うと次・右へ払うと前／
// スペルで途中まで置いた問題から離れて戻ると最初から解き直す／意味のテストにも付ける。
// 行き先の計算は全部の場合を関数で、画面は3つ（意味の英単語・意味の熟語・スペル）を同じ手順で開く。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { ALL_WORDS } from '../src/data/vocab.js'
import { PHRASES } from '../src/data/phrases.js'
import { quizForwardIndex } from '../src/lib/quizSkip.js'
import { spellingPuzzleForWord } from '../src/lib/spellingPuzzle.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

test('進む先：後ろのまだ答えていない問題、なければ先頭へ回る。今の問題のほかに無ければ null', () => {
  assert.equal(quizForwardIndex(0, 3, {}), 1)
  assert.equal(quizForwardIndex(1, 3, { 2: 'correct' }), 0)
  assert.equal(quizForwardIndex(2, 3, {}), 0)
  assert.equal(quizForwardIndex(2, 3, { 0: 'x', 1: 'x' }), null)
  assert.equal(quizForwardIndex(1, 3, { 0: 'x', 1: 'x', 2: 'x' }), null)
  assert.equal(quizForwardIndex(0, 1, {}), null)
  // 値が null の番号はまだ答えていない。
  assert.equal(quizForwardIndex(0, 3, { 1: null }), 1)
  // 答えた問題を開いているときも、まだ答えていない問題へ進む。
  assert.equal(quizForwardIndex(1, 4, { 1: 'x', 2: 'x' }), 3)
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
    cacheDir: 'node_modules/.vite-quiz-skip-swipe-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1 })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource').map((entry) => entry.name).find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    window.__skipTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

const store = (fn, arg) => page.evaluate(fn, arg)
const current = () => page.locator('[data-quiz-swipe]').getAttribute('data-quiz-item')
// 今の問題が id に変わるのを待って確かめる。機械が混んでいると切り替わりが決まった待ち時間より遅れ、前の問題を読んで落ちていた
// （2026-12-27、requests/2026-12-27-university-exam-gaps.json の公開の監査）。変わらなければ、これまでどおり落ちる。
async function assertCurrent(id) {
  await page.waitForSelector(`[data-quiz-swipe][data-quiz-item="${id}"]`, { timeout: 10_000 }).catch(() => {})
  assert.equal(await current(), id)
}

async function openQuiz(screen, params) {
  await store(() => window.__skipTest.store.setState({ srs: {}, spellingSrs: {} }))
  await store(() => window.__skipTest.store.getState().navigate('portal'))
  await store(({ screen: target, params: screenParams }) => window.__skipTest.store.getState().navigate(target, screenParams), { screen, params })
  await page.waitForSelector('[data-quiz-swipe]', { timeout: 30_000 })
  await page.waitForTimeout(300)
}

// 問題の欄を左（next）か右（previous）へ払う。マウスで押したまま横へ動かして離す。
async function swipe(direction) {
  const box = await page.locator('[data-quiz-swipe]').boundingBox()
  const y = box.y + 60
  const [from, to] = direction === 'next' ? [box.x + box.width - 30, box.x + 30] : [box.x + 30, box.x + box.width - 30]
  await page.mouse.move(from, y)
  await page.mouse.down()
  for (let step = 1; step <= 8; step += 1) await page.mouse.move(from + ((to - from) * step) / 8, y)
  await page.mouse.up()
  // 払ったあと 0.45 秒は押す操作を止める（useHorizontalSwipe）ので、それより長く待つ。
  await page.waitForTimeout(500)
}

const unknown = () => page.getByRole('button', { name: /わからない/ }).first().click()
const records = (field) => store((name) => Object.keys(window.__skipTest.store.getState()[name] ?? {}), field)

const spellable = (word) => /^[a-z]+$/.test(word.word) && word.word.length >= 4 && word.word.length <= 6
const WORDS = ALL_WORDS.filter(spellable).slice(0, 3)
const IDIOMS = PHRASES.filter((phrase) => phrase.kind === 'idiom').slice(0, 3)

const SCREENS = [
  { name: '意味の英単語', screen: 'vocabQuiz', items: WORDS, record: 'srs', params: { source: { type: 'deck', ids: WORDS.map((w) => w.id), preserveOrder: true }, size: 3, title: '確認' } },
  { name: '意味の熟語', screen: 'phraseQuiz', items: IDIOMS, record: 'srs', params: { source: { type: 'phraseList', ids: IDIOMS.map((p) => p.id), preserveOrder: true }, engine: 'phrase', size: 3, title: '確認' } },
  { name: 'スペル', screen: 'vocabQuiz', items: WORDS, record: 'spellingSrs', params: { source: { type: 'deck', ids: WORDS.map((w) => w.id), preserveOrder: true }, quizType: 'spelling', size: 3, title: '確認' } },
]

for (const { name, screen, items, record, params } of SCREENS) {
  test(`${name}：スキップ・左右のスワイプで問題を変え、飛ばした問題は記録せず後でまた出る`, async () => {
    const [a, b, c] = items.map((item) => item.id)
    await openQuiz(screen, params)
    await assertCurrent(a)
    // 答える前は下のボタンが「スキップ」。押しても記録は付かない。
    const skip = page.locator('[data-quiz-skip]')
    assert.match(await skip.innerText(), /スキップ/)
    await skip.click()
    await assertCurrent(b)
    assert.deepEqual(await records(record), [])
    // 左へ払うと次、右へ払うと前。
    await swipe('next')
    await assertCurrent(c)
    await swipe('previous')
    await assertCurrent(b)
    assert.deepEqual(await records(record), [])
    // 答えた問題は輪から抜け、次は後ろのまだ答えていない問題、末尾の次は先頭の飛ばした問題。
    await unknown()
    assert.equal(await page.locator('[data-quiz-skip]').count(), 0)
    await page.getByRole('button', { name: /次の問題へ/ }).last().click()
    await assertCurrent(c)
    await unknown()
    await swipe('next')
    await assertCurrent(a)
    await unknown()
    assert.deepEqual((await records(record)).sort(), [a, b, c].sort())
    // 全部答えたら結果へ。
    await page.getByRole('button', { name: /結果を見る/ }).last().click()
    await page.waitForFunction(() => window.__skipTest.store.getState().screen === 'sessionResult')
  })
}

test('スペル：途中まで置いた問題から離れて戻ると、枠は空・間違えた回数も消えて最初から解き直す', async () => {
  const [a] = WORDS.map((word) => word.id)
  const answer = spellingPuzzleForWord(WORDS[0]).answer
  await openQuiz('vocabQuiz', SCREENS[2].params)
  await assertCurrent(a)
  const wrong = [...new Set(answer)].find((char) => char !== answer[0])
  const tilesNow = await page.locator('[data-spelling-tile]').allInnerTexts()
  if (wrong && tilesNow.includes(wrong)) await page.locator(`[data-spelling-tile="${wrong}"]`).first().click()
  await page.locator(`[data-spelling-tile="${answer[0]}"]`).first().click()
  await page.locator('[data-spelling-hint]').click()
  assert.equal(await page.locator('[data-spelling-slot="filled"]').count(), 2)
  await swipe('next')
  assert.notEqual(await current(), a)
  await swipe('previous')
  await assertCurrent(a)
  assert.equal(await page.locator('[data-spelling-slot="filled"]').count(), 0)
  assert.equal(await page.locator('[data-spelling-tile-used]').count(), 0)
  // 間違い・ヒントは無かったことになり、正しく置けば正解として残る。
  for (const char of answer) await page.locator(`[data-spelling-tile="${char}"]:not([data-spelling-tile-used])`).first().click()
  await page.waitForSelector('[data-spelling-answer]')
  assert.equal(
    await store((id) => window.__skipTest.store.getState().spellingSrs[id]?.test?.lastResult, a),
    'correct',
  )
})
