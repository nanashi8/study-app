// スペルのテスト（つづりの並び替え）の画面の確かめ（依頼 requests/2026-12-11-vocab-test-meaning-spelling.json の spelling-screen）。
// 問題が作れること・枠とタイルの中身は tests/spelling-quiz-data.test.mjs が全件で確かめる。
// ここでは画面でしか分からないこと（375px で横にはみ出さない・押して置ける・違う文字は置けない・記録の欄・結果画面）を、
// 崩れやすい代表（いちばん長い英単語・枠のいちばん多い熟語・いちばん長い構文の例文）で開く。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { ALL_WORDS } from '../src/data/vocab.js'
import { PHRASES } from '../src/data/phrases.js'
import { spellingPuzzleForPhrase, spellingPuzzleForWord } from '../src/lib/spellingPuzzle.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const longestBy = (items, size) => items.reduce((best, item) => (size(item) > size(best) ? item : best))
const LONG_WORD = longestBy(ALL_WORDS, (word) => spellingPuzzleForWord(word).answer.length)
const LONG_IDIOM = longestBy(PHRASES.filter((phrase) => phrase.kind === 'idiom'), (phrase) => spellingPuzzleForPhrase(phrase).answer.length)
const TEMPLATE = PHRASES.find((phrase) => phrase.phrase === 'not only A but also B')
const LONG_SENTENCE = longestBy(PHRASES.filter((phrase) => phrase.category === 'grammar-example'), (phrase) => phrase.phrase.length)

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
    cacheDir: 'node_modules/.vite-spelling-quiz-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource').map((entry) => entry.name).find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    window.__spellingTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

const store = (fn, arg) => page.evaluate(fn, arg)

async function openQuiz(screen, params) {
  await store(() => window.__spellingTest.store.getState().navigate('portal'))
  await store(({ screen: target, params: screenParams }) => window.__spellingTest.store.getState().navigate(target, screenParams), { screen, params })
  await page.waitForSelector('[data-spelling-quiz]', { timeout: 30_000 })
  await page.waitForTimeout(300)
}

// 横にはみ出さない（ページも中の欄も）。
async function assertNoOverflow(label) {
  const overflow = await page.evaluate(() => {
    const root = document.querySelector('[data-spelling-quiz]')
    const width = document.documentElement.clientWidth
    return [...root.querySelectorAll('*')]
      .filter((element) => element.getBoundingClientRect().right > width + 1)
      .map((element) => element.outerHTML.slice(0, 80))
  })
  assert.deepEqual(overflow, [], `${label}：横にはみ出す`)
}

// 答えの文字を順に押す（同じ文字のタイルはどれでもよい）。
async function typeAnswer(answer) {
  for (const char of answer) {
    const tile = page.locator(`[data-spelling-tile="${char}"]:not([data-spelling-tile-used])`).first()
    await tile.click()
  }
}

test('英単語：いちばん長い語でもはみ出さず、違う文字は置けず揺れ、1回でも間違えると不正解として spellingSrs に残る', async () => {
  const answer = spellingPuzzleForWord(LONG_WORD).answer
  await store((id) => window.__spellingTest.store.setState({ spellingSrs: {}, srs: {} }), null)
  await openQuiz('vocabQuiz', {
    source: { type: 'deck', ids: [LONG_WORD.id], preserveOrder: true },
    title: '確認',
    quizType: 'spelling',
    size: 1,
  })
  assert.equal(await page.locator('[data-spelling-slot]').count(), answer.length)
  assert.equal(await page.locator('[data-spelling-tile]').count(), answer.length)
  await assertNoOverflow(LONG_WORD.word)
  // 2026-12-11 文字のボタンは前の 48×44px より大きい（利用者の依頼）。
  const tileBox = await page.locator('[data-spelling-tile]').first().boundingBox()
  assert.ok(tileBox.height >= 56 && tileBox.width >= 48, `文字のボタンが小さい: ${tileBox.width}×${tileBox.height}`)
  // 答える前は、つづり・発音を見せない。
  const before = await page.locator('[data-spelling-quiz]').innerText()
  assert.ok(!before.includes(LONG_WORD.word), '答える前につづりが見えている')
  // 違う文字を押すと揺れて置けない。揺れは0.4秒で終わり、印も消える。押したあとに印を数えると、機械が混んで
  // 確かめが遅れたときに落ちる（2026-12-25 全教材監査で 0 !== 1）ので、押す前から揺れの始まりと終わりを記録する。
  await page.evaluate(() => {
    window.__shakes = { start: [], end: [] }
    for (const kind of ['start', 'end']) {
      document.addEventListener(`animation${kind}`, (event) => {
        if (event.animationName === 'shake') window.__shakes[kind].push(event.target.dataset.spellingTile ?? null)
      }, true)
    }
  })
  const wrong = [...new Set(answer)].find((char) => char !== answer[0])
  await page.locator(`[data-spelling-tile="${wrong}"]`).first().click()
  assert.equal(await page.locator('[data-spelling-slot="filled"]').count(), 0)
  await page.waitForFunction(() => window.__shakes.end.length > 0 && !document.querySelector('.animate-shake'), null, { timeout: 30_000 })
  assert.deepEqual(await page.evaluate(() => window.__shakes), { start: [wrong], end: [wrong] }, '押した違う文字だけが1回揺れて、もとに戻る')
  // 2026-12-11 利用者の依頼で、答える途中に「不正解として記録します」の文を出さない。
  assert.equal(await page.locator('[data-spelling-mistakes]').count(), 0)
  assert.ok(!(await page.locator('[data-spelling-quiz]').innerText()).includes('不正解として記録'), '途中に記録の文が出ている')
  await typeAnswer(answer)
  await page.waitForSelector('[data-spelling-answer]')
  assert.equal(await page.locator('[data-spelling-correct]').innerText(), LONG_WORD.word)
  // 2026-12-11 利用者の依頼で、違う文字を選んだ答え合わせに「ざんねん」と選んだ回数を出さない。
  const answerText = await page.locator('[data-spelling-answer]').innerText()
  assert.ok(!answerText.includes('ざんねん') && !answerText.includes('回選びました'), `答え合わせに不要な文: ${answerText}`)
  const records = await store((id) => {
    const state = window.__spellingTest.store.getState()
    return { spelling: state.spellingSrs[id]?.test?.lastResult ?? null, meaning: state.srs[id] ?? null }
  }, LONG_WORD.id)
  assert.deepEqual(records, { spelling: 'wrong', meaning: null })
  await assertNoOverflow(`${LONG_WORD.word}の答え合わせ`)
  // 結果画面は「スペルのテスト」と出し、次の回もスペルのテストで続ける。
  await page.getByRole('button', { name: /結果を見る/ }).last().click()
  await page.waitForFunction(() => window.__spellingTest.store.getState().screen === 'sessionResult')
  await page.waitForFunction(() => document.querySelector('.study-app-content')?.innerText.includes('スペルのテスト'), null, { timeout: 30_000 })
  assert.equal(await store(() => window.__spellingTest.store.getState().params.quizType), 'spelling')
})

test('熟語：記号（A・B）は枠にせずそのまま見せ、枠のいちばん多い熟語もはみ出さない。正しく置くと正解', async () => {
  await store(() => window.__spellingTest.store.setState({ spellingSrs: {} }))
  await openQuiz('phraseQuiz', {
    source: { type: 'phraseList', ids: [TEMPLATE.id, LONG_IDIOM.id], preserveOrder: true },
    title: '確認',
    engine: 'phrase',
    quizType: 'spelling',
    size: 2,
  })
  const fixed = await page.locator('[data-spelling-fixed]').allInnerTexts()
  assert.deepEqual(fixed, ['A', 'B'])
  await assertNoOverflow(TEMPLATE.phrase)
  await typeAnswer(spellingPuzzleForPhrase(TEMPLATE).answer)
  await page.waitForSelector('[data-spelling-answer]')
  assert.equal(
    await store((id) => window.__spellingTest.store.getState().spellingSrs[id]?.test?.lastResult, TEMPLATE.id),
    'correct',
  )
  await page.getByRole('button', { name: /次の問題へ/ }).last().click()
  await page.waitForTimeout(300)
  assert.equal(await page.locator('[data-spelling-slot]').count(), spellingPuzzleForPhrase(LONG_IDIOM).answer.length)
  await assertNoOverflow(LONG_IDIOM.phrase)
})

test('構文の例文：和訳を見て、台帳の語だけを枠にし、ほかの語はそのまま見せる。「わからない」で答えを全部見せる', async () => {
  const puzzle = spellingPuzzleForPhrase(LONG_SENTENCE)
  await openQuiz('phraseQuiz', {
    source: { type: 'phraseList', ids: [LONG_SENTENCE.id], preserveOrder: true },
    title: '確認',
    engine: 'phrase',
    quizType: 'spelling',
    size: 1,
  })
  assert.equal(await page.locator('[data-spelling-prompt]').innerText(), LONG_SENTENCE.example.ja)
  assert.equal(await page.locator('[data-spelling-slot]').count(), puzzle.answer.length)
  assert.ok(await page.locator('[data-spelling-fixed]').count() > puzzle.answer.length, '例文の残りの語が見えていない')
  await assertNoOverflow(LONG_SENTENCE.phrase)
  await page.getByRole('button', { name: /わからない/ }).click()
  await page.waitForSelector('[data-spelling-answer]')
  const slots = (await page.locator('[data-spelling-slots]').innerText()).replace(/\s+/g, '')
  assert.equal(slots, LONG_SENTENCE.phrase.replace(/\s+/g, ''))
  assert.equal(
    await store((id) => window.__spellingTest.store.getState().spellingSrs[id]?.test?.lastResult, LONG_SENTENCE.id),
    'unknown',
  )
})

test('入口：英単語の級のカードは「暗記・意味・スペル」が1行ずつに収まり、スペルからスペルの画面が開く', async () => {
  await store(() => window.__spellingTest.store.getState().navigate('vocabLevels'))
  await page.waitForSelector('[data-spelling-quiz-entry]')
  const heights = await page.evaluate(() => {
    const spelling = document.querySelector('[data-spelling-quiz-entry]')
    return [...spelling.parentElement.children].map((button) => Math.round(button.getBoundingClientRect().height))
  })
  assert.equal(new Set(heights).size, 1, `ボタンの高さがそろわない（折り返し）：${heights}`)
  assert.ok(heights[0] <= 44, `ボタンが2行になっている：${heights[0]}px`)
  await page.locator('[data-spelling-quiz-entry]').first().click()
  await page.waitForSelector('[data-spelling-quiz="word"]', { timeout: 30_000 })
})

// 2026-12-11 利用者の依頼：「わからない」の隣のヒントは、押すたびに次の枠へ正しい1文字を入れる。
// 最後までヒントで埋まれば答え合わせに進み、自分でつづれていないので不正解として記録する。
test('ヒント：「わからない」の隣にあり、押すたびに次の1文字を埋め、使った問題は不正解として記録する', async () => {
  const answer = spellingPuzzleForWord(LONG_WORD).answer
  await store(() => window.__spellingTest.store.setState({ spellingSrs: {}, srs: {} }))
  await openQuiz('vocabQuiz', {
    source: { type: 'deck', ids: [LONG_WORD.id], preserveOrder: true },
    title: '確認',
    quizType: 'spelling',
    size: 1,
  })
  const hintButton = page.locator('[data-spelling-hint]')
  const unknownButton = page.getByRole('button', { name: /わからない/ })
  const [hintBox, unknownBox] = [await hintButton.boundingBox(), await unknownButton.boundingBox()]
  assert.ok(Math.abs(hintBox.y - unknownBox.y) < 2 && hintBox.x > unknownBox.x, 'ヒントが「わからない」の隣にない')
  await assertNoOverflow('ヒントのボタン')
  for (let count = 1; count <= 2; count += 1) {
    await hintButton.click()
    assert.equal(await page.locator('[data-spelling-slot="filled"]').count(), count)
    assert.equal(await page.locator('[data-spelling-tile-used]').count(), count)
    const filled = await page.locator('[data-spelling-slot="filled"]').allInnerTexts()
    assert.equal(filled.join(''), answer.slice(0, count).join(''))
  }
  for (let count = 3; count <= answer.length; count += 1) await hintButton.click()
  await page.waitForSelector('[data-spelling-answer]')
  assert.equal(await page.locator('[data-spelling-correct]').innerText(), LONG_WORD.word)
  assert.equal(
    await store((id) => window.__spellingTest.store.getState().spellingSrs[id]?.test?.lastResult, LONG_WORD.id),
    'wrong',
  )
})
