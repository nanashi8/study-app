// 英文の文字の大きさの依頼（requests/2026-12-24-english-text-size.json）の受け入れ条件（画面）。
// 2026-12-24 利用者: 英文の長文のフォントサイズ以上のフォントサイズを英文で使うようにしなさい。
//
// 幅375pxで App.jsx の全画面を開き（開いたとき・カードを開いた後・「わからない」で答えた後）、長文は6段を全部開いて、
// 画面に出た英文（日本語を含まない3語以上で . ? ! で終わる文）と lang="en" の英文の字が、長文の本文の実寸以上かを測る。
// 横にはみ出さないことも見る。ソースの全部の場所は tests/english-text-size.test.mjs が確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { startSubjectScreens } from './subject-screen-harness.mjs'

const SCREENS = (() => {
  const source = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  const start = source.indexOf('const SCREENS = {')
  return [...source.slice(start, source.indexOf('}', start)).matchAll(/^\s+(\w+):/gm)].map((match) => match[1])
})()

let app
let params
let bodySize
let measured = 0

before(async () => {
  app = await startSubjectScreens({ cacheDir: 'node_modules/.vite-english-size-test' })
  params = await app.page.evaluate(async () => {
    const load = (path) => import(path)
    const [vocab, passages, literature, reference, strands, writing, writingExam] = await Promise.all([
      load('/src/data/vocab.js'), load('/src/data/passages.js'), load('/src/data/public-domain-literature.js'),
      load('/src/data/grammar-reference/index.js'), load('/src/data/grammar-strands.js'), load('/src/data/writing.js'),
      load('/src/data/writing-exam.js'),
    ])
    const passageId = passages.ALL_PASSAGES.at(-1).id
    const packs = vocab.ETYMOLOGY_PACKS
    const state = window.__subjectTest.store.getState()
    state.addManyToMyGrammar(writing.WRITING_GRAMMAR.slice(0, 5).map((item) => item.id))
    return {
      vocabStudy: { source: { type: 'all' }, title: '単語' },
      vocabQuiz: { source: { type: 'all' }, title: '単語' },
      wordDetail: { id: vocab.ALL_WORDS.find((word) => word.word === 'take').id },
      rootDetail: { rootId: String(packs.find((pack) => String(pack.id).startsWith('root:')).id).slice(5) },
      originWords: { bundleId: 'c:tempor' },
      etymologyPack: { packId: packs[0].id },
      etymologyStudy: { ids: packs.slice(0, 5).map((pack) => pack.id), title: '語源' },
      etymologyQuiz: { ids: packs.slice(0, 5).map((pack) => pack.id) },
      readingPrep: { passageId }, reader: { passageId }, readingSummary: { passageId }, readingKeyPoints: { passageId },
      basicReading: { level: '2' }, basicReadingPrep: { passageId: 'br2_food_waste' }, basicReadingLesson: { passageId: 'br2_food_waste' },
      literatureReader: { workId: literature.PUBLIC_DOMAIN_LITERATURE.find((work) => work.kind === 'english').id },
      vocabSearch: { q: 'take' },
      conversationPlay: { ids: ['s3-01'] },
      grammarReference: { unitId: reference.GRAMMAR_REFERENCE_UNITS[0].id },
      grammarStrandReference: { strandId: strands.GRAMMAR_STRANDS[0].id },
      writingPlay: { exerciseId: writing.WRITING_EXERCISES[0].id, mode: 'free' },
      writingExam: { unitId: writingExam.WRITING_EXAM_UNITS[0].id, mode: 'free' },
    }
  })
})
after(() => app?.close())

// 画面に出ている英文のうち、limit より小さい字のもの。数えた英文の数も返す。
const scan = (limit) => app.page.evaluate((min) => {
  const JA = /[぀-ヿ㐀-鿿]/
  const groups = new Map()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    const parent = node.parentElement
    if (!node.data.trim() || !parent || /^(SCRIPT|STYLE|OPTION)$/.test(parent.tagName) || parent.closest('svg, .sr-only') || !parent.getClientRects().length) continue
    let box = parent
    while (box !== document.body && /^(inline|contents)/.test(getComputedStyle(box).display)) box = box.parentElement
    if (!groups.has(box)) groups.set(box, [])
    groups.get(box).push(node)
  }
  let count = 0
  const small = []
  for (const nodes of groups.values()) {
    const text = nodes.map((node) => node.data).join('').replace(/\s+/g, ' ').trim()
    if (JA.test(text) || (text.match(/[A-Za-z][A-Za-z'’-]*/g) ?? []).length < 3 || !/[.?!]["”’')]*$/.test(text)) continue
    // 熟語・構文の型の見出し（No sooner had S done than ... など、S・V の記号を含むもの）は文ではない。
    if (/\b[SVOC]\b/.test(text)) continue
    count += 1
    const letters = nodes.filter((node) => /[A-Za-z]{2}/.test(node.data))
    const size = Math.min(...letters.map((node) => parseFloat(getComputedStyle(node.parentElement).fontSize)))
    if (size < min) small.push(`${size}px「${text.slice(0, 60)}」`)
  }
  return { count, small }
}, limit)

const check = async (where, problems) => {
  const { count, small } = await scan(bodySize)
  measured += count
  problems.push(...small.map((item) => `${where}: ${item}`), ...(await app.overflow(where)))
}

const reveal = () => app.page.evaluate(() => {
  const card = document.querySelector('.study-app-content [data-card-swipe-track] > *')
  const target = card ?? [...document.querySelectorAll('.study-app-content button')].find((button) => button.textContent.includes('わからない') && !button.disabled)
  target?.click()
  return Boolean(target)
})

test('長文の本文の実寸は19pxで、③直訳・④文型の英文も同じ大きさ', async () => {
  await app.open('reader', { ...params.reader, readingView: 'words' })
  await app.page.waitForSelector('[data-reading-layered="words"] [data-reading-sentence]')
  bodySize = await app.page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('[data-reading-layered="words"] p[lang="en"]')).fontSize))
  assert.equal(bodySize, 19)
  const problems = []
  for (const [screen, name] of [['reader', '長文'], ['basicReadingLesson', '基礎長文'], ['literatureReader', '名作']]) {
    await app.open(screen, params[screen])
    for (const [label, view] of [['②', 'words'], ['③', 'literal'], ['④', 'svoc'], ['⑤', 'japanese']]) {
      await app.page.evaluate((text) => [...document.querySelectorAll('button')].find((button) => button.textContent.includes(text))?.click(), label)
      await app.page.waitForSelector(`[data-reading-layered="${view}"]`)
      await app.settle()
      const sizes = await app.page.evaluate(() => [...new Set([...document.querySelectorAll('[data-reading-layered] [lang="en"]')].map((node) => parseFloat(getComputedStyle(node).fontSize)))])
      assert.ok(sizes.length, `${name}${label}: 英文がない`)
      for (const size of sizes) if (size < bodySize) problems.push(`${name}${label}: ${size}px`)
      problems.push(...(await app.overflow(`${name}${label}`)))
    }
    // ⑥問題：設問と選択肢。1問ずつ「わからない」で答えて、解説も測る。
    await app.page.evaluate(() => [...document.querySelectorAll('button')].find((button) => button.textContent.includes('⑥'))?.click())
    await app.page.waitForTimeout(300)
    await check(`${name}⑥`, problems)
    for (let index = 0; index < 12 && await reveal(); index += 1) await app.settle()
    await check(`${name}⑥答えた後`, problems)
  }
  assert.deepEqual(problems, [])
})

test('全画面の英文が長文の本文以上の大きさで、横にはみ出さない', async () => {
  const problems = []
  for (const screen of SCREENS) {
    await app.open(screen, params[screen] ?? {}).catch(() => {}) // 引数がないと別の画面へ移る画面は、移った先を測る
    await app.page.waitForTimeout(150)
    await check(screen, problems)
    if (await reveal()) {
      await app.page.waitForTimeout(250)
      await check(`${screen}（開いた後・答えた後）`, problems)
    }
  }
  assert.deepEqual(problems, [])
  assert.ok(SCREENS.length >= 100, `${SCREENS.length}画面`)
  assert.ok(measured >= 120, `測った英文が${measured}件しかない`)
  console.log(`${SCREENS.length}画面・英文${measured}件を測った`)
})
