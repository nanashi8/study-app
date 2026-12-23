// 英単語の暗記・意味・スペルに10問ごとに差し込む「10語を含む文章」（依頼 requests/2026-12-14-five-word-sentences.json を
// requests/2026-12-15-ten-word-passages.json で10語・入試の題材の文章に、2026-12-22 の依頼で全級を前後から意味を推測できる文章に置き換えた
// （準2級〜1級は requests/2026-12-22-recall-passages-all.json、5〜3級は requests/2026-12-22-passage-word-tap.json）。
// 文章のデータ（全見出し語が10語に入る・形・級・題材・長さ・読んだ記録）は scripts/check-word-sentences.mjs が全件で確かめる。
// ここでは、仕組み（区切り・差し込む文章の選び方・オン・オフ）と、3つの画面で差し込まれて押して答えられ、
// 10語の結果が今の記録（暗記・意味は srs、スペルは spellingSrs）に語ごとに入ること、画面下部の枠の切り替えで差し込まないことを確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import {
  WORD_SENTENCES,
  WORD_SENTENCE_INTERVAL,
  WORD_SENTENCE_WORDS,
  recentForSentence,
  wordSentenceInsertOn,
  pickWordSentence,
  sentenceDue,
  sentenceParts,
} from '../src/lib/wordSentences.js'

import { ALL_WORDS } from '../src/data/vocab.js'
import { auditGuessable, auditWordSentences } from '../scripts/check-word-sentences.mjs'
import { auditWordSentenceGlosses } from '../scripts/word-sentence-glosses.mjs'
import { isNumberWord, plainWords, wordSentenceGlossTable } from '../src/lib/wordSentenceGlosses.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

test('全見出し語（全級）が、同じ級の10語を含む文章のどれかに入り、全文章の形・級・題材・長さがそろい、読んだ記録と合う', () => {
  const { sentences, population, problems, missing, unreviewed } = auditWordSentences()
  assert.equal(population.length, ALL_WORDS.length)
  assert.deepEqual(problems, [])
  assert.deepEqual(missing.map((word) => word.id), [])
  assert.deepEqual(unreviewed.map((sentence) => sentence.id), [])
  assert.equal(sentences.length, WORD_SENTENCES.length)
})

test('全文章が10語の位置で区切れ、区切りの間の文字をつなぐと元の文章に戻る', () => {
  assert.ok(WORD_SENTENCES.length > 0)
  for (const sentence of WORD_SENTENCES) {
    const parts = sentenceParts(sentence)
    assert.equal(parts.filter((part) => part.target !== undefined).length, WORD_SENTENCE_WORDS, sentence.en)
    const joined = parts.map((part) => (part.target === undefined ? part.text : sentence.targets[part.target].form)).join('')
    assert.equal(joined, sentence.en)
  }
})

// 2026-12-22 依頼「下線以外の単語の意味も長文のように表示さられるようにしなさい」、
// 2026-12-23 依頼「10語文を全て監査してみなさい。」（英文・和訳・10語の意味も入れた、通しで読んだ記録だけを認める）。
test('全文章の下線のない語が、どれも文の中での意味を1つ持ち、全文章が通しで読んだ記録と合う', () => {
  const { sentences, words, glossed, read, problems, unreviewed } = auditWordSentenceGlosses()
  assert.equal(sentences, WORD_SENTENCES.length)
  assert.deepEqual(problems, [])
  assert.equal(glossed, words)
  assert.deepEqual(unreviewed, [])
  assert.equal(read, sentences)
})

// 2026-12-23 依頼「10語文は下線部の単語をできる限り推測できる文章にしなさい。」
test('全文章の下線の10語を伏せて読み、前後だけで意味が決まると判定した記録が今の文章と合い、推測しきれない語には理由がある', () => {
  const { targets, problems } = auditGuessable()
  assert.equal(targets, WORD_SENTENCES.length * WORD_SENTENCE_WORDS)
  assert.deepEqual(problems, [])
})

test('答えた数が区切り（10問）に来たときだけ差し込み（切り替えがオフなら差し込まない）、直前の10語を多く含む文章を、同じ回で2度出さずに選ぶ', () => {
  assert.equal(WORD_SENTENCE_INTERVAL, 10)
  assert.equal(WORD_SENTENCE_WORDS, 10)
  assert.deepEqual([0, 1, 9, 10, 19, 20].map((count) => sentenceDue(count)), [false, false, false, true, false, true])
  assert.deepEqual([10, 20].map((count) => sentenceDue(count, false)), [false, false])
  assert.equal(wordSentenceInsertOn({}), true)
  assert.equal(wordSentenceInsertOn({ wordSentenceInsert: false }), false)
  assert.deepEqual(recentForSentence(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k']), ['k', 'j', 'i', 'h', 'g', 'f', 'e', 'd', 'c', 'b'])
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

// 代表：文章に先頭の語・文中の語がそろう最初の文章。その10語＋もう1語で11問の回にする（10問答えると差し込まれる）。
// ここは5級の文章で確かめ、いちばん長い文章はテストの最後で開く。
const SENTENCE = WORD_SENTENCES.find((sentence) => sentence.level === '5')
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

test('暗記：10枚答えると文章の確認が出て、語を押すと文中の意味、10語に覚えた／まだを付けると暗記の記録（srs）に入り次のカードへ', async () => {
  await store(() => window.__sentenceTest.store.setState({ srs: {}, spellingSrs: {} }))
  await open('vocabStudy', { source: SOURCE, title: '確認', size: SOURCE.ids.length }, '[data-vocab-study-actions]')
  for (let count = 0; count < WORD_SENTENCE_INTERVAL; count += 1) {
    await page.getByRole('button', { name: /覚えた👍/ }).click()
    await page.waitForTimeout(80)
  }
  await page.waitForSelector('[data-word-sentence="study"]')
  assert.equal(await page.locator('[data-word-sentence-id]').getAttribute('data-word-sentence-id'), SENTENCE.id)
  const beforeMarks = await records('srs')
  // 和訳は10語とも開くまで出ない。
  assert.equal(await page.locator('[data-word-sentence-ja]').count(), 0)
  // 下の一覧の語を押しても、文章の語の下と一覧の行の両方に意味が出て、もう一度押すと両方閉じる
  // （2026-12-20 の依頼 requests/2026-12-20-word-sentence-list-tap-gloss.json）。
  const glossShown = async (index) => {
    const gloss = SENTENCE.targets[index].gloss
    const inText = (await page.locator(`[data-sentence-target="${index}"]`).innerText()).includes(gloss)
    const inList = (await page.locator(`[data-sentence-list-target="${index}"]`).innerText()).includes(gloss)
    return { inText, inList }
  }
  await page.locator('[data-sentence-list-target="0"]').click()
  assert.deepEqual(await glossShown(0), { inText: true, inList: true }, '一覧の語を押しても文章と一覧の両方に意味が出ない')
  assert.equal(await page.locator('[data-sentence-target="0"]').getAttribute('aria-expanded'), 'true')
  await page.locator('[data-sentence-list-target="0"]').click()
  assert.deepEqual(await glossShown(0), { inText: false, inList: false }, '一覧の語をもう一度押しても意味が閉じない')
  // 文章の語を押しても、一覧の行にも出る。
  await page.locator('[data-sentence-target="1"]').click()
  assert.deepEqual(await glossShown(1), { inText: true, inList: true }, '文章の語を押しても一覧に意味が出ない')
  await page.locator('[data-sentence-target="1"]').click()
  // 半分は一覧から、半分は文章から開いて、10語とも開くと和訳が出る。
  for (let index = 0; index < SENTENCE.targets.length; index += 1) {
    await page.locator(index % 2 === 0 ? `[data-sentence-list-target="${index}"]` : `[data-sentence-target="${index}"]`).click()
    assert.deepEqual(await glossShown(index), { inText: true, inList: true }, `${index}番目の語の意味が両方に出ない`)
  }
  const text = await page.locator('[data-word-sentence-text]').innerText()
  for (const target of SENTENCE.targets) assert.ok(text.includes(target.gloss), `文中の意味が出ない：${target.gloss}`)
  assert.ok((await page.locator('[data-word-sentence-ja]').innerText()).includes(SENTENCE.ja))
  await assertNoOverflow('暗記の文章')
  // まだ付け終わらないうちは次へのボタンを出さず、残りの語数を文で出す（2026-12-19、押せないボタンに
  // 「10語すべてに覚えた／まだを付けます」と書いて、押せるボタンに見えていた。requests/2026-12-19-sentence-mark-all.json）。
  assert.equal(await page.locator('[data-sentence-continue]').count(), 0, '付け終わる前に次へのボタンが出ている')
  assert.equal(await page.locator('[data-word-sentence] button:disabled').count(), 0, '押せないボタンが残っている')
  assert.ok((await page.locator('[data-sentence-continue-note]').innerText()).includes(`あと${TARGET_IDS.length}語`))
  // 1語だけ1つずつ「まだ」を付け、残りは「全部覚えた」でまとめて付ける。先に付けた印は変わらない。
  await page.locator(`[data-sentence-mark-row="${TARGET_IDS[0]}"] [data-sentence-mark="forgot"]`).click()
  assert.ok((await page.locator('[data-sentence-mark-rest-row]').innerText()).includes(`残りの${TARGET_IDS.length - 1}語`))
  await page.locator('[data-sentence-mark-rest="remembered"]').click()
  for (const [index, wordId] of TARGET_IDS.entries()) {
    const expected = index === 0 ? 'forgot' : 'remembered'
    assert.equal(await page.locator(`[data-sentence-mark-row="${wordId}"] [data-sentence-mark="${expected}"]`).getAttribute('aria-pressed'), 'true', `${wordId} に ${expected} が付かない`)
  }
  assert.equal(await page.locator('[data-sentence-mark-rest-row]').count(), 0, '付け終わってもまとめて付けるボタンが残る')
  await page.locator('[data-sentence-continue]').click()
  await page.waitForSelector('[data-vocab-study-actions]')
  const afterMarks = await records('srs')
  for (const id of TARGET_IDS) assert.notEqual(afterMarks[id], beforeMarks[id], `${id} の暗記の記録が変わらない`)
  assert.ok(afterMarks[TARGET_IDS[0]].includes('forgot') || afterMarks[TARGET_IDS[0]] !== afterMarks[TARGET_IDS[1]], 'まだ と 覚えた が同じ記録になった')
})

test('意味：10問答えると文章の問題が出て、語を押してから意味のタイルを入れ、まちがえた語は不正解として srs に入る', async () => {
  await store(() => window.__sentenceTest.store.setState({ srs: {}, spellingSrs: {} }))
  await open('vocabQuiz', { source: SOURCE, title: '確認', size: SOURCE.ids.length }, 'text=この単語の意味は？')
  for (let count = 0; count < WORD_SENTENCE_INTERVAL; count += 1) {
    await page.waitForSelector('text=この単語の意味は？')
    await page.getByRole('button', { name: /わからない/ }).first().click()
    await page.locator('[data-question-next]').first().click()
    await page.waitForTimeout(120)
  }
  await page.waitForSelector('[data-word-sentence="meaning"]')
  const beforeAnswer = await records('srs')
  await answerTiles({ firstWrong: true })
  await assertNoOverflow('意味の文章')
  const result = await page.locator('[data-sentence-result]').innerText()
  assert.ok(result.includes(`${WORD_SENTENCE_WORDS - 1} / ${WORD_SENTENCE_WORDS} 語 正解`), result)
  const afterAnswer = await records('srs')
  for (const id of TARGET_IDS) assert.notEqual(afterAnswer[id], beforeAnswer[id], `${id} の意味の記録が変わらない`)
  assert.ok(afterAnswer[TARGET_IDS.at(-1)].includes('wrong'), '揺れた語が不正解として残らない')
  await page.locator('[data-sentence-continue]').click()
  await page.waitForSelector('text=この単語の意味は？')
})

test('スペル：10問答えると空所10の文章と和訳が出て、空所を押してから英単語のタイルを入れ、結果は spellingSrs に入る', async () => {
  await store(() => window.__sentenceTest.store.setState({ srs: {}, spellingSrs: {} }))
  await open('vocabQuiz', { source: SOURCE, title: '確認', size: SOURCE.ids.length, quizType: 'spelling' }, '[data-spelling-quiz]')
  for (let count = 0; count < WORD_SENTENCE_INTERVAL; count += 1) {
    await page.waitForSelector('[data-spelling-tile]')
    await page.getByRole('button', { name: /わからない/ }).first().click()
    await page.locator('[data-question-next]').first().click()
    await page.waitForTimeout(120)
  }
  await page.waitForSelector('[data-word-sentence="spelling"]')
  assert.ok((await page.locator('[data-word-sentence-ja]').innerText()).includes(SENTENCE.ja))
  // 答える前は文章に10語のつづりを出さない（空所の番号だけ）。
  const blanks = await page.locator('[data-sentence-blank]').allInnerTexts()
  assert.deepEqual(blanks.map((text) => text.trim()), SENTENCE.targets.map((_, index) => String(index + 1)))
  const beforeSrs = await records('srs')
  const beforeSpelling = await records('spellingSrs')
  await answerTiles({ firstWrong: false })
  await assertNoOverflow('スペルの文章')
  assert.ok((await page.locator('[data-sentence-result]').innerText()).includes(`${WORD_SENTENCE_WORDS} / ${WORD_SENTENCE_WORDS} 語 正解`))
  const afterSpelling = await records('spellingSrs')
  for (const id of TARGET_IDS) assert.notEqual(afterSpelling[id], beforeSpelling[id], `${id} のスペルの記録が変わらない`)
  assert.deepEqual(await records('srs'), beforeSrs, 'スペルの文章が意味の記録（srs）を動かした')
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
    for (let count = 0; count < WORD_SENTENCE_INTERVAL; count += 1) {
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
    // 2〜9語目は正しく入れ、最後の1語（タイルは1枚だけ）はタイルを入れずにわからない。
    for (let index = 1; index < last; index += 1) await page.locator(`[data-sentence-tile="${index}"]`).click()
    assert.equal(await page.locator(`[data-sentence-tile="${last}"]`).isVisible(), true)
    await unknownButton.click()
    await page.waitForSelector('[data-sentence-result]')
    assert.ok((await page.locator('[data-sentence-result]').innerText()).includes(`${last - 1} / ${WORD_SENTENCE_WORDS} 語 正解`))
    const after = await records(field)
    // 10問の段階でも同じ語をわからないで答えているので、記録が動いたこと（わからないの数が増えた）も確かめる。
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

// 2026-12-15 依頼「下部コントローラーで、その出題を挿入するかしないかオンオフできるように」。
// 画面下部の枠の「出題」の切り替えは英単語の暗記・意味・スペルに共通の1つ（出題バランスと同じく開いた教材の値。
// メニューの設定にも同じ切り替えがある）。オフにすると10問答えても差し込まない。
// 保存された切り替えの値（教材ごとの値があればそれ、なければ全体の値）。
const savedInsertValue = () => {
  const { byContent = {}, wordSentenceInsert } = window.__sentenceTest.store.getState().settings
  const scoped = Object.values(byContent).map((values) => values?.wordSentenceInsert).filter((value) => value !== undefined)
  return scoped.length ? scoped.every((value) => value !== false) : wordSentenceInsert !== false
}

test('画面下部の枠の「出題」の切り替えで文章の問題の差し込みをオフにすると、暗記・意味・スペルとも10問答えても差し込まない', async () => {
  await store(() => window.__sentenceTest.store.setState({ srs: {}, spellingSrs: {} }))
  await open('vocabStudy', { source: SOURCE, title: '確認', size: SOURCE.ids.length }, '[data-vocab-study-actions]')
  // 出題の欄に切り替えがあり、既定はオン。押すとオフになり、設定に保存される。
  const toggle = page.locator('[data-word-sentence-toggle]').first()
  assert.equal(await toggle.getAttribute('data-word-sentence-toggle'), 'on')
  await toggle.evaluate((element) => element.click())
  await page.waitForSelector('[data-word-sentence-toggle="off"]', { state: 'attached' })
  assert.equal(await store(savedInsertValue), false)
  for (let count = 0; count < WORD_SENTENCE_INTERVAL; count += 1) {
    await page.getByRole('button', { name: /覚えた👍/ }).click()
    await page.waitForTimeout(80)
  }
  await page.waitForSelector('[data-vocab-study-actions]')
  assert.equal(await page.locator('[data-word-sentence]').count(), 0, '暗記：オフなのに文章の問題が出た')
  for (const spelling of [false, true]) {
    await open('vocabQuiz', { source: SOURCE, title: '確認', size: SOURCE.ids.length, ...(spelling ? { quizType: 'spelling' } : {}) },
      spelling ? '[data-spelling-quiz]' : 'text=この単語の意味は？')
    for (let count = 0; count < WORD_SENTENCE_INTERVAL; count += 1) {
      await page.waitForSelector(spelling ? '[data-spelling-tile]' : 'text=この単語の意味は？')
      await page.getByRole('button', { name: /わからない/ }).first().click()
      await page.locator('[data-question-next]').first().click()
      await page.waitForTimeout(120)
    }
    await page.waitForSelector(spelling ? '[data-spelling-tile]' : 'text=この単語の意味は？')
    assert.equal(await page.locator('[data-word-sentence]').count(), 0, `${spelling ? 'スペル' : '意味'}：オフなのに文章の問題が出た`)
  }
  // オンに戻すと、出題の欄も設定もオンになる。
  await page.locator('[data-word-sentence-toggle]').first().evaluate((element) => element.click())
  await page.waitForSelector('[data-word-sentence-toggle="on"]', { state: 'attached' })
  assert.equal(await store(savedInsertValue), true)
})

// 見た目で区別できないタイル（同じ意味・同じつづり）が1本の文章に2枚あると、どちらを入れるか選べない。
// 2026-12-22 に全級を書き直して1本もなくなったので、全文章で、なくなったままであることを守る。
test('全文章で、10語の文中の意味もつづりも、同じものが2つない', () => {
  for (const sentence of WORD_SENTENCES) {
    for (const face of [(target) => target.gloss, (target) => target.form.toLowerCase()]) {
      assert.equal(new Set(sentence.targets.map(face)).size, sentence.targets.length, sentence.id)
    }
  }
})

// 文章は50〜140語ある。意味・スペルのテストでは、答えている間だけ
// 文章を高さを決めた枠に入れる。代表（英文がいちばん長い1本）で、答える先の語がいつも枠の中に見え、タイルが画面に入り、最後まで答えられること。
test('意味・スペル：長い文章でも、答える先の語が枠の中に見え、横にはみ出さず、最後まで答えられる', async () => {
  const long = WORD_SENTENCES.reduce((a, b) => (b.en.length > a.en.length ? b : a))
  const ids = long.targets.map((target) => target.wordId)
  const extra = WORD_SENTENCES.find((sentence) => sentence.level === long.level && sentence.targets.every((target) => !ids.includes(target.wordId))).targets[0].wordId
  const source = { type: 'deck', ids: [...ids, extra], preserveOrder: true }
  for (const mode of ['meaning', 'spelling']) {
    const spelling = mode === 'spelling'
    const ready = spelling ? '[data-spelling-tile]' : 'text=この単語の意味は？'
    await store(() => window.__sentenceTest.store.setState({ srs: {}, spellingSrs: {} }))
    await open('vocabQuiz', { source, title: '確認', size: source.ids.length, ...(spelling ? { quizType: 'spelling' } : {}) }, ready)
    for (let count = 0; count < WORD_SENTENCE_INTERVAL; count += 1) {
      await page.waitForSelector(ready)
      await page.getByRole('button', { name: /わからない/ }).first().click()
      await page.locator('[data-question-next]').first().click()
      await page.waitForTimeout(120)
    }
    await page.waitForSelector(`[data-word-sentence="${mode}"][data-word-sentence-id="${long.id}"]`)
    for (let index = 0; index < ids.length; index += 1) {
      const seen = await page.evaluate(() => {
        const frame = document.querySelector('[data-word-sentence-text]')
        const box = frame.getBoundingClientRect()
        const spot = frame.querySelector('[aria-current="true"]').getBoundingClientRect()
        return { index: frame.querySelector('[aria-current="true"]').dataset.sentenceTarget, inside: spot.top >= box.top - 1 && spot.bottom <= box.bottom + 1, share: box.height / window.innerHeight }
      })
      assert.equal(seen.index, String(index), `${mode}：${index + 1}語目が答える先にならない`)
      assert.ok(seen.inside, `${mode}：答える先の${index + 1}語目が枠の外にある`)
      assert.ok(seen.share <= 0.32, `${mode}：文章の枠が高すぎる（画面の${Math.round(seen.share * 100)}%）`)
      if (index === 0) await assertNoOverflow(`${mode}の長い文章`)
      await page.locator(`[data-sentence-tile="${index}"]`).click()
    }
    await page.waitForSelector('[data-sentence-result]')
    assert.ok((await page.locator('[data-sentence-result]').innerText()).includes(`${WORD_SENTENCE_WORDS} / ${WORD_SENTENCE_WORDS} 語 正解`))
    await page.locator('[data-sentence-continue]').click()
  }
})

// 暗記はいちばん長い文章でも同じ画面（語を押すと意味、語ごとに「まだ」「覚えた」。requests/2026-12-22-recall-buttons.json）。
test('暗記：いちばん長い文章も同じ画面で出て、押すと意味、付けた「まだ」「覚えた」がそのまま記録に入る', async () => {
  const long = WORD_SENTENCES.reduce((a, b) => (b.en.length > a.en.length ? b : a))
  const ids = long.targets.map((target) => target.wordId)
  const extra = WORD_SENTENCES.find((sentence) => sentence.level === long.level && sentence.targets.every((target) => !ids.includes(target.wordId))).targets[0].wordId
  const source = { type: 'deck', ids: [...ids, extra], preserveOrder: true }
  await store(() => window.__sentenceTest.store.setState({ srs: {}, spellingSrs: {} }))
  await open('vocabStudy', { source, title: '確認', size: source.ids.length }, '[data-vocab-study-actions]')
  for (let count = 0; count < WORD_SENTENCE_INTERVAL; count += 1) {
    await page.getByRole('button', { name: /覚えた👍/ }).click()
    await page.waitForTimeout(80)
  }
  await page.waitForSelector(`[data-word-sentence="study"][data-word-sentence-id="${long.id}"]`)
  const forgot = () => store((list) => list.map((id) => window.__sentenceTest.store.getState().srs[id].memory.forgot), ids)
  assert.deepEqual(await forgot(), ids.map(() => 0))
  for (let index = 0; index < ids.length; index += 1) {
    await page.locator(`[data-sentence-target="${index}"]`).click()
    assert.ok((await page.locator(`[data-sentence-target="${index}"]`).innerText()).includes(long.targets[index].gloss))
  }
  assert.ok((await page.locator('[data-word-sentence-ja]').innerText()).includes(long.ja))
  await assertNoOverflow('暗記の長い文章')
  if (process.env.SENTENCE_SHOT) await page.screenshot({ path: process.env.SENTENCE_SHOT })
  for (const [index, id] of ids.entries()) await page.locator(`[data-sentence-mark-row="${id}"] [data-sentence-mark="${index % 3 === 2 ? 'forgot' : 'remembered'}"]`).click()
  await page.locator('[data-sentence-continue]').click()
  await page.waitForSelector('[data-vocab-study-actions]')
  assert.deepEqual(await forgot(), ids.map((_, index) => (index % 3 === 2 ? 1 : 0)))
})

// 下線のない語も、長文の②語句の段と同じ部品で、押すと語の真下に文の中での意味が出る（もう一度押すと閉じる）。
// 一覧と記録は下線の10語だけ。代表は、画面の横幅の中で熟語・1語の両方を持つ、下線のない語がいちばん多い文章。全部の語を押す。
test('暗記：下線のない語を全部押すと語の下に意味が出て、もう一度押すと閉じ、一覧と記録には入らない', async () => {
  const sentence = WORD_SENTENCES
    .filter((item) => wordSentenceGlossTable(item).some((entry) => entry.phrase))
    .reduce((a, b) => (plainWords(b).length > plainWords(a).length ? b : a))
  const table = wordSentenceGlossTable(sentence)
  const plain = plainWords(sentence)
  const ids = sentence.targets.map((target) => target.wordId)
  const extra = WORD_SENTENCES.find((item) => item.level === sentence.level && item.targets.every((target) => !ids.includes(target.wordId))).targets[0].wordId
  await store(() => window.__sentenceTest.store.setState({ srs: {}, spellingSrs: {} }))
  await open('vocabStudy', { source: { type: 'deck', ids: [...ids, extra], preserveOrder: true }, title: '確認', size: 11 }, '[data-vocab-study-actions]')
  for (let count = 0; count < WORD_SENTENCE_INTERVAL; count += 1) {
    await page.getByRole('button', { name: /覚えた👍/ }).click()
    await page.waitForTimeout(80)
  }
  await page.waitForSelector(`[data-word-sentence="study"][data-word-sentence-id="${sentence.id}"]`)
  const srsBefore = await store(() => JSON.stringify(window.__sentenceTest.store.getState().srs))
  const words = page.locator('[data-word-sentence-text] [data-reading-word]')
  // 's などの語の一部は押す所を持たないので、押せる語の数は表の語数以下。どの語も表の語と順番どおり。
  assert.equal(await words.count(), plain.length)
  const groups = [...new Set(table)]
  for (const entry of groups) await words.nth(entry.indices[0]).click()
  await page.waitForSelector('[data-word-sentence-text] [data-reading-word-gloss]')
  // 熟語の語が下線の10語をはさんで分かれると、意味は語のある部分ごとに出ることがあるので、出ている意味の種類で比べる。
  const shown = await page.locator('[data-word-sentence-text] [data-reading-word-gloss]').allInnerTexts()
  assert.deepEqual([...new Set(shown.map((text) => text.trim()))].sort(), [...new Set(groups.map((entry) => entry.gloss))].sort())
  assert.equal(shown.length, groups.length)
  assert.ok(groups.some((entry) => entry.phrase) && plain.every((word, index) => isNumberWord(word) || table[index].gloss))
  await assertNoOverflow('下線のない語の意味を全部開いた文章')
  // 下線の10語と、ほかの語の文字の高さがそろう（同じ行の隣の語と、語の枠の下端の差が2px以内）。
  const uneven = await page.evaluate(() => {
    const boxes = [...document.querySelectorAll('[data-word-sentence-text] [data-reading-word-underline]')].map((node) => node.getBoundingClientRect())
    return [...document.querySelectorAll('[data-word-sentence-text] [data-sentence-target] > span:first-child')].filter((node) => {
      const box = node.getBoundingClientRect()
      const near = boxes.filter((other) => Math.abs(other.bottom - box.bottom) < 20)
      return near.length > 0 && !near.some((other) => Math.abs(other.bottom - box.bottom) <= 2)
    }).map((node) => node.textContent)
  })
  assert.deepEqual(uneven, [], '下線の10語の高さがほかの語とずれている')
  if (process.env.SENTENCE_SHOT) await page.screenshot({ path: process.env.SENTENCE_SHOT.replace('.png', '-words.png') })
  // 一覧は10語だけ、記録は変わらず、和訳も10語を開くまで出ない。
  assert.equal(await page.locator('[data-sentence-mark-row]').count(), WORD_SENTENCE_WORDS)
  assert.equal(await store(() => JSON.stringify(window.__sentenceTest.store.getState().srs)), srsBefore)
  assert.equal(await page.locator('[data-word-sentence-ja]').count(), 0)
  // もう一度押すと閉じる。熟語は、押したのとちがう語（最後の語）を押しても閉じる。
  for (const entry of groups) await words.nth(entry.indices.at(-1)).click()
  assert.equal(await page.locator('[data-word-sentence-text] [data-reading-word-gloss]').count(), 0)
})
