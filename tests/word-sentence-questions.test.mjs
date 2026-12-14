// 英単語の暗記・意味・スペルに何問かに1問差し込む「5語を含む短い英文」（依頼 requests/2026-12-14-five-word-sentences.json）。
// 英文のデータ（全見出し語が5語に入る・形・級・読んだ記録）は scripts/check-word-sentences.mjs が全件で確かめる。
// ここでは、仕組み（区切り・差し込む英文の選び方）と、3つの画面で差し込まれて押して答えられ、
// 5語の結果が今の記録（暗記・意味は srs、スペルは spellingSrs）に語ごとに入ることを確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import {
  WORD_SENTENCES,
  WORD_SENTENCE_INTERVAL,
  pickWordSentence,
  sentenceDue,
  sentenceParts,
} from '../src/lib/wordSentences.js'

import { ALL_WORDS } from '../src/data/vocab.js'
import { auditWordSentences } from '../scripts/check-word-sentences.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

test('全見出し語（全級8,929語）が、同じ級の5語を含む英文のどれかに入り、全英文の形・級・長さがそろい、読んだ記録と合う', () => {
  const { sentences, population, problems, missing, unreviewed } = auditWordSentences()
  assert.equal(population.length, ALL_WORDS.length)
  assert.deepEqual(problems, [])
  assert.deepEqual(missing.map((word) => word.id), [])
  assert.deepEqual(unreviewed.map((sentence) => sentence.id), [])
  assert.equal(sentences.length, WORD_SENTENCES.length)
})

test('全英文が5語の位置で区切れ、区切りの間の文字をつなぐと元の英文に戻る', () => {
  assert.ok(WORD_SENTENCES.length > 0)
  for (const sentence of WORD_SENTENCES) {
    const parts = sentenceParts(sentence)
    assert.equal(parts.filter((part) => part.target !== undefined).length, 5, sentence.en)
    const joined = parts.map((part) => (part.target === undefined ? part.text : sentence.targets[part.target].form)).join('')
    assert.equal(joined, sentence.en)
  }
})

test('答えた数が区切り（5問）に来たときだけ差し込み、直前の語を多く含む英文を、同じ回で2度出さずに選ぶ', () => {
  assert.equal(WORD_SENTENCE_INTERVAL, 5)
  assert.deepEqual([0, 1, 4, 5, 9, 10].map(sentenceDue), [false, false, false, true, false, true])
  const sentence = WORD_SENTENCES[0]
  const ids = sentence.targets.map((target) => target.wordId)
  assert.equal(pickWordSentence([...ids].reverse()).id, sentence.id)
  const second = pickWordSentence([...ids].reverse(), new Set([sentence.id]))
  assert.notEqual(second?.id, sentence.id)
  assert.equal(pickWordSentence(['__no_such_word__']), null)
})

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

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-word-sentence-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource').map((entry) => entry.name).find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    window.__sentenceTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

const store = (fn, arg) => page.evaluate(fn, arg)

// 代表：英文に先頭の語・文中の語がそろう最初の英文。その5語＋もう1語で6問の回にする（5問答えると差し込まれる）。
const SENTENCE = WORD_SENTENCES[0]
const TARGET_IDS = SENTENCE.targets.map((target) => target.wordId)
const EXTRA_ID = WORD_SENTENCES.find((sentence) => sentence.level === SENTENCE.level && sentence.targets.every((target) => !TARGET_IDS.includes(target.wordId))).targets[0].wordId
const SOURCE = { type: 'deck', ids: [...TARGET_IDS, EXTRA_ID], preserveOrder: true }

async function open(screen, params, ready) {
  await store(() => window.__sentenceTest.store.getState().navigate('portal'))
  await store(({ screen: target, params: screenParams }) => window.__sentenceTest.store.getState().navigate(target, screenParams), { screen, params })
  await page.waitForSelector(ready, { timeout: 30_000 })
  await page.waitForTimeout(200)
}

const records = (field) => store(({ field: name, ids }) => {
  const state = window.__sentenceTest.store.getState()
  return Object.fromEntries(ids.map((id) => [id, JSON.stringify(state[name][id] ?? null)]))
}, { field, ids: TARGET_IDS })

async function assertNoOverflow(label) {
  const overflow = await page.evaluate(() => {
    const width = document.documentElement.clientWidth
    return [...document.querySelectorAll('[data-word-sentence] *')]
      .filter((element) => element.getBoundingClientRect().right > width + 1)
      .map((element) => element.outerHTML.slice(0, 80))
  })
  assert.deepEqual(overflow, [], `${label}：横にはみ出す`)
}

// 意味・スペル：答える先とタイルの正解を画面の data から読み、好きな語（最後の語）を先に押してから答える。
async function answerTiles({ firstWrong }) {
  const last = SENTENCE.targets.length - 1
  await page.locator(`[data-sentence-target="${last}"]`).click()
  assert.equal(await page.locator(`[data-sentence-target="${last}"][aria-current="true"]`).count(), 1, '押した語が答える先にならない')
  if (firstWrong) {
    await page.locator('[data-sentence-tile="0"]').click()
    assert.equal(await page.locator('.animate-shake').count(), 1, 'まちがえたタイルが揺れない')
  }
  await page.locator(`[data-sentence-tile="${last}"]`).click()
  for (let index = 0; index < last; index += 1) await page.locator(`[data-sentence-tile="${index}"]`).click()
  await page.waitForSelector('[data-sentence-result]')
}

test('暗記：5枚答えると英文の確認が出て、語を押すと文中の意味、5語に覚えた／まだを付けると暗記の記録（srs）に入り次のカードへ', async () => {
  await store(() => window.__sentenceTest.store.setState({ srs: {}, spellingSrs: {} }))
  await open('vocabStudy', { source: SOURCE, title: '確認', size: SOURCE.ids.length }, '[data-vocab-study-actions]')
  for (let count = 0; count < 5; count += 1) {
    await page.getByRole('button', { name: /覚えた👍/ }).click()
    await page.waitForTimeout(80)
  }
  await page.waitForSelector('[data-word-sentence="study"]')
  assert.equal(await page.locator('[data-word-sentence-id]').getAttribute('data-word-sentence-id'), SENTENCE.id)
  const beforeMarks = await records('srs')
  // 和訳は5語とも開くまで出ない。
  assert.equal(await page.locator('[data-word-sentence-ja]').count(), 0)
  for (let index = 0; index < 5; index += 1) await page.locator(`[data-sentence-target="${index}"]`).click()
  const text = await page.locator('[data-word-sentence-text]').innerText()
  for (const target of SENTENCE.targets) assert.ok(text.includes(target.gloss), `文中の意味が出ない：${target.gloss}`)
  assert.ok((await page.locator('[data-word-sentence-ja]').innerText()).includes(SENTENCE.ja))
  await assertNoOverflow('暗記の英文')
  // まだ付け終わらないうちは次へ進めない。
  assert.equal(await page.locator('[data-sentence-continue]').isDisabled(), true)
  for (const [index, wordId] of TARGET_IDS.entries()) {
    await page.locator(`[data-sentence-mark-row="${wordId}"] [data-sentence-mark="${index === 0 ? 'forgot' : 'remembered'}"]`).click()
  }
  await page.locator('[data-sentence-continue]').click()
  await page.waitForSelector('[data-vocab-study-actions]')
  const afterMarks = await records('srs')
  for (const id of TARGET_IDS) assert.notEqual(afterMarks[id], beforeMarks[id], `${id} の暗記の記録が変わらない`)
  assert.ok(afterMarks[TARGET_IDS[0]].includes('forgot') || afterMarks[TARGET_IDS[0]] !== afterMarks[TARGET_IDS[1]], 'まだ と 覚えた が同じ記録になった')
})

test('意味：5問答えると英文の問題が出て、語を押してから意味のタイルを入れ、まちがえた語は不正解として srs に入る', async () => {
  await store(() => window.__sentenceTest.store.setState({ srs: {}, spellingSrs: {} }))
  await open('vocabQuiz', { source: SOURCE, title: '確認', size: SOURCE.ids.length }, 'text=この単語の意味は？')
  for (let count = 0; count < 5; count += 1) {
    await page.waitForSelector('text=この単語の意味は？')
    await page.getByRole('button', { name: /わからない/ }).first().click()
    await page.locator('[data-question-next]').first().click()
    await page.waitForTimeout(120)
  }
  await page.waitForSelector('[data-word-sentence="meaning"]')
  const beforeAnswer = await records('srs')
  await answerTiles({ firstWrong: true })
  await assertNoOverflow('意味の英文')
  const result = await page.locator('[data-sentence-result]').innerText()
  assert.ok(result.includes('4 / 5 語 正解'), result)
  const afterAnswer = await records('srs')
  for (const id of TARGET_IDS) assert.notEqual(afterAnswer[id], beforeAnswer[id], `${id} の意味の記録が変わらない`)
  assert.ok(afterAnswer[TARGET_IDS.at(-1)].includes('wrong'), '揺れた語が不正解として残らない')
  await page.locator('[data-sentence-continue]').click()
  await page.waitForSelector('text=この単語の意味は？')
})

test('スペル：5問答えると空所5つの英文と和訳が出て、空所を押してから英単語のタイルを入れ、結果は spellingSrs に入る', async () => {
  await store(() => window.__sentenceTest.store.setState({ srs: {}, spellingSrs: {} }))
  await open('vocabQuiz', { source: SOURCE, title: '確認', size: SOURCE.ids.length, quizType: 'spelling' }, '[data-spelling-quiz]')
  for (let count = 0; count < 5; count += 1) {
    await page.waitForSelector('[data-spelling-tile]')
    await page.getByRole('button', { name: /わからない/ }).first().click()
    await page.locator('[data-question-next]').first().click()
    await page.waitForTimeout(120)
  }
  await page.waitForSelector('[data-word-sentence="spelling"]')
  assert.ok((await page.locator('[data-word-sentence-ja]').innerText()).includes(SENTENCE.ja))
  // 答える前は英文に5語のつづりを出さない（空所の番号だけ）。
  const blanks = await page.locator('[data-sentence-blank]').allInnerTexts()
  assert.deepEqual(blanks.map((text) => text.trim()), ['1', '2', '3', '4', '5'])
  const beforeSrs = await records('srs')
  const beforeSpelling = await records('spellingSrs')
  await answerTiles({ firstWrong: false })
  await assertNoOverflow('スペルの英文')
  assert.ok((await page.locator('[data-sentence-result]').innerText()).includes('5 / 5 語 正解'))
  const afterSpelling = await records('spellingSrs')
  for (const id of TARGET_IDS) assert.notEqual(afterSpelling[id], beforeSpelling[id], `${id} のスペルの記録が変わらない`)
  assert.deepEqual(await records('srs'), beforeSrs, 'スペルの英文が意味の記録（srs）を動かした')
  await page.locator('[data-sentence-continue]').click()
  await page.waitForSelector('[data-spelling-tile]')
})

// 2026-12-14 追加の指示「最後の語が残った場合でも分からないを押したら、その扱いで」。
// わからないは答えている語だけを unknown にして答えを開き、残りは続けて答える。最後の1語でも同じ。
test('意味・スペル：わからないは答えている語だけを「わからない」にし、残りが最後の1語でも、押せば「わからない」として記録に入る', async () => {
  for (const mode of ['meaning', 'spelling']) {
    await store(() => window.__sentenceTest.store.setState({ srs: {}, spellingSrs: {} }))
    const spelling = mode === 'spelling'
    await open('vocabQuiz', { source: SOURCE, title: '確認', size: SOURCE.ids.length, ...(spelling ? { quizType: 'spelling' } : {}) },
      spelling ? '[data-spelling-quiz]' : 'text=この単語の意味は？')
    for (let count = 0; count < 5; count += 1) {
      await page.waitForSelector(spelling ? '[data-spelling-tile]' : 'text=この単語の意味は？')
      await page.getByRole('button', { name: /わからない/ }).first().click()
      await page.locator('[data-question-next]').first().click()
      await page.waitForTimeout(120)
    }
    await page.waitForSelector(`[data-word-sentence="${mode}"]`)
    const field = spelling ? 'spellingSrs' : 'srs'
    const last = SENTENCE.targets.length - 1
    const before = await records(field)
    const unknownButton = page.locator('[data-word-sentence]').getByRole('button', { name: /わからない/ })
    // 1語目（左から最初の空き）でわからない → その語だけ開いて、2語目が答える先になる。
    await unknownButton.click()
    assert.equal(await page.locator('[data-sentence-result]').count(), 0, 'わからないで残りの語まで終わった')
    assert.equal(await page.locator('[data-sentence-target="1"][aria-current="true"]').count(), 1, '次の語が答える先にならない')
    assert.equal(await page.locator('[data-sentence-tile="0"]').isVisible(), false, 'わからないにした語のタイルが残る')
    // 2〜4語目は正しく入れ、最後の1語（タイルは1枚だけ）はタイルを入れずにわからない。
    for (let index = 1; index < last; index += 1) await page.locator(`[data-sentence-tile="${index}"]`).click()
    assert.equal(await page.locator(`[data-sentence-tile="${last}"]`).isVisible(), true)
    await unknownButton.click()
    await page.waitForSelector('[data-sentence-result]')
    assert.ok((await page.locator('[data-sentence-result]').innerText()).includes(`${last - 1} / 5 語 正解`))
    const after = await records(field)
    // 5問の段階でも同じ語をわからないで答えているので、記録が動いたこと（わからないの数が増えた）も確かめる。
    const unknownCount = (json) => JSON.parse(json)?.test?.unknown ?? 0
    for (const id of [TARGET_IDS[0], TARGET_IDS[last]]) {
      assert.equal(unknownCount(after[id]), unknownCount(before[id]) + 1, `${mode}：${id} のわからないの数が1つ増えない`)
    }
    assert.ok(after[TARGET_IDS[0]].includes('"lastResult":"unknown"'), `${mode}：1語目がわからないとして入らない`)
    assert.ok(after[TARGET_IDS[last]].includes('"lastResult":"unknown"'), `${mode}：最後の1語がわからないとして入らない`)
    for (let index = 1; index < last; index += 1) assert.ok(after[TARGET_IDS[index]].includes('"lastResult":"correct"'), `${mode}：${index + 1}語目が正解として入らない`)
    await page.locator('[data-sentence-continue]').click()
  }
})
