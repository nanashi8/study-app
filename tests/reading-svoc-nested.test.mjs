// 重点語の廃止と、長文の④文型の入れ子の解説（requests/2026-12-08-reading-svoc-nested.json）。
// 2026-12-08 利用者：重点語は分かりづらいので廃止する。文型の入れ子構造を解説するようにしなさい。
//   The class found                  that
//   s----------- v------                  o----
//      クラスは 分かりました ということが
// 文型の表示をできるだけ詰めて見やすくなるように改善しなさい。
// → ④文型は、③直訳の語句の真下に外側から1段ずつ役割の線（S・V・O・C・M と節・句の名前）を引き、いちばん下に直訳を置く
//   （src/components/NestedRoleSentence.jsx・src/lib/nested-role-layout.js）。前の表示（主節の要素ごとの大きな下線と札、
//   その下に別の直訳の箱）より、1文あたりの高さを4画面とも約4割減らした。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { ALL_PASSAGES } from '../src/data/passages.js'
import { BASIC_READING_PASSAGES } from '../src/data/basic-reading/index.js'
import { LITERATURE_SENTENCE_STRUCTURES } from '../src/data/literature-structures/index.js'
import { literatureSentences } from '../src/data/literature-sentences.js'
import { getLiteratureWork } from '../src/data/public-domain-literature.js'
import { readingLiteralUnits } from '../src/data/reading-literal/index.js'
import { analyzeReadingSentence } from '../src/lib/reading-grammar.js'
import { analyzeBasicReadingSentence } from '../src/lib/basicReadingSentence.js'
import { analyzeLiteratureSentence } from '../src/lib/literature-sentence-analysis.js'
import { buildSentenceStructure } from '../src/lib/reading-sentence-structure.js'
import { nestedRolePieces } from '../src/lib/nested-role-layout.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('no-focus-words: 画面と部品に重点語（入口・一覧のタブ・黄色の色付け・節の数と説明）を出さない', () => {
  const files = []
  for (const dir of ['src/screens', 'src/components']) {
    for (const name of readdirSync(new URL(`../${dir}`, import.meta.url))) {
      if (/\.(?:jsx?|mjs)$/.test(name)) files.push(`${dir}/${name}`)
    }
  }
  assert.ok(files.length > 200, `${files.length}ファイル`)
  const found = files.filter((path) => /重点語|targetVocabularyIds|caseWords|reading-prep-cases|prep-entry="cases"/.test(read(path)))
  assert.deepEqual(found, [])
  const layered = read('src/components/LayeredReadingText.jsx')
  assert.doesNotMatch(layered, /highlight|bg-amber-100 font-extrabold/)
  assert.doesNotMatch(read('src/components/ExtendedReader.jsx'), /highlight=|黄色の語/)
})

function englishSentences() {
  const all = []
  for (const passage of ALL_PASSAGES) {
    passage.sentences.forEach((sentence, index) => all.push({
      id: passage.id, index, en: sentence.en, analysis: analyzeReadingSentence(sentence),
    }))
  }
  for (const passage of BASIC_READING_PASSAGES) {
    passage.sentences.forEach((sentence, index) => all.push({
      id: passage.id, index, en: sentence.en, analysis: analyzeBasicReadingSentence(passage, index),
    }))
  }
  for (const id of Object.keys(LITERATURE_SENTENCE_STRUCTURES)) {
    literatureSentences(getLiteratureWork(id)).forEach((sentence, index) => all.push({
      id, index, en: sentence.en, analysis: analyzeLiteratureSentence(sentence),
    }))
  }
  return all
}

test('svoc-nested: 全98本・全2,753文を、語ごとの入れ子の段（構造台帳の要素の並び）と直訳の語句で組める', () => {
  const sentences = englishSentences()
  // 2026-12-15、名作にライクロフトの私記（83文）を足した（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(sentences.length, 2753 + 83 + 109)
  const problems = []
  const depths = {}
  for (const { id, index, en, analysis } of sentences) {
    const where = `${id}#${index + 1}`
    const structure = analysis?.structure
    if (!structure) {
      problems.push(`${where}：構造台帳がない`)
      continue
    }
    const layout = nestedRolePieces(structure, readingLiteralUnits(id, index, en), en)
    if (!layout) {
      problems.push(`${where}：台帳の語と本文の語が合わない`)
      continue
    }
    if (!layout.literalOk) problems.push(`${where}：直訳の語句が本文の語に合わない`)
    // 語ごとの段は、構造台帳の語の要素（外側から内側）と同じ役割の並び（挿入文の段と、名詞の後ろの関係詞節に足した
    // M形容詞節の段を除く。関係詞節の段は tests/svoc-modifier-kinds.test.mjs が確かめる）。
    const words = layout.pieces.filter((piece) => piece.type === 'word')
    words.forEach((piece, wordIndex) => {
      const expected = structure.words[wordIndex].elements.map((element) => element.role).join('>')
      const actual = piece.levels.filter((level) => level.role !== '挿入文' && !level.relative).map((level) => level.role).join('>')
      if (expected !== actual) problems.push(`${where}：${piece.text} の段 ${actual}（台帳 ${expected}）`)
    })
    depths[layout.depth] = (depths[layout.depth] ?? 0) + 1
  }
  assert.deepEqual(problems.slice(0, 30), [], `${problems.length}件`)
  // 主節だけの文より、節・句の入れ子を持つ文が多い（2段以上 1,773文）。
  assert.ok(Object.entries(depths).filter(([depth]) => Number(depth) >= 2).reduce((sum, [, count]) => sum + count, 0) > 1700)
})

test('svoc-nested: 利用者の例の文は、外側が S・V・O（that節）、that節の中が 接・S・V・M・C で、語句の下に直訳', () => {
  const structure = buildSentenceStructure(
    'The class found that a list of ideas was often helpful.',
    '[S The class] [V found] [O {that節| [接 that] [S a list {前| of ideas}] [V was] [M often] [C helpful]}].',
  )
  const layout = nestedRolePieces(structure, [
    { en: 'The class', ja: 'クラスは' },
    { en: 'found', ja: 'わかりました' },
    { en: 'that a list of ideas', ja: 'アイデアの一覧は〜ということが' },
    { en: 'was often helpful', ja: 'しばしば役に立った' },
  ])
  const levels = layout.pieces.filter((piece) => piece.type === 'word')
    .map((piece) => `${piece.text}:${piece.levels.map((level) => level.label).join('>')}@${piece.phrase}`)
  assert.deepEqual(levels, [
    'The:S@0', 'class:S@0', 'found:V@1',
    'that:O that節>接@2', 'a:O that節>S@2', 'list:O that節>S@2', 'of:O that節>S@2', 'ideas:O that節>S@2',
    'was:O that節>V@3', 'often:O that節>M@3', 'helpful:O that節>C@3',
  ])
  const layered = read('src/components/LayeredReadingText.jsx')
  assert.match(layered, /<NestedRoleSentence structure=\{structure\} literal=\{phrases\}/)
})

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

// 前の表示（2026-12-08 に 375×812 で測った、④文型の1文あたりの平均の高さ px）。
const SCREENS = [
  { name: '受験長文', screen: 'reader', params: { passageId: 'p_1_choice_architecture' }, before: 510 },
  { name: 'ロングリーディング', screen: 'reader', params: { passageId: 'p_ext_1000_civic_decisions' }, before: 431 },
  { name: '基礎長文', screen: 'basicReadingLesson', params: { passageId: 'br3_koalas' }, before: 292 },
  { name: '名作の英語', screen: 'literatureReader', params: { workId: 'lit_en_alice_rabbit_hole' }, before: 658 },
]

test('svoc-compact: 4画面の④文型が入れ子の表示で、1文の高さが前の表示の9割以下、枠からはみ出さない', { timeout: 300_000 }, async () => {
  const { createServer } = await import('vite')
  const { chromium } = await import('playwright')
  const port = await freePort()
  const vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-reading-svoc-nested-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const base = `http://127.0.0.1:${port}/`
  const browser = await chromium.launch()
  try {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
    await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
    const page = await context.newPage()
    await page.goto(base)
    await page.waitForSelector('.study-app-content', { timeout: 60_000 })
    await page.waitForTimeout(1500)
    const navigate = (screen, params) => page.evaluate(async ([to, args]) => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      useStore.getState().navigate(to, args)
    }, [screen, params])
    const problems = []
    let sentences = 0
    for (const { name, screen, params, before } of SCREENS) {
      await navigate('portal', {})
      await page.waitForTimeout(300)
      await navigate(screen, { ...params, readingView: 'svoc' })
      await page.waitForSelector('[data-reading-layered="svoc"] [data-nested-role-sentence]', { timeout: 30_000 })
      await page.waitForTimeout(500)
      const result = await page.evaluate(() => {
        const list = [...document.querySelectorAll('[data-reading-layered="svoc"] [data-reading-sentence]')]
        // 文の下の講師の一言（2026-12-18 requests/2026-12-18-reading-key-points-no-spoiler.json）は文型の表示ではないので、高さから除く。
        const noteHeight = (item) => [...item.querySelectorAll('[data-svoc-sentence-note]')]
          .reduce((sum, note) => sum + note.getBoundingClientRect().height + parseFloat(getComputedStyle(note).marginTop || '0'), 0)
        const heights = list.map((item) => item.getBoundingClientRect().height - noteHeight(item))
        let outside = 0
        for (const box of document.querySelectorAll('[data-nested-role-sentence]')) {
          const right = box.getBoundingClientRect().right
          for (const child of box.querySelectorAll('*')) if (child.getBoundingClientRect().right > right + 1) outside += 1
        }
        return {
          count: list.length,
          nested: list.filter((item) => item.querySelector('[data-nested-role-sentence]')).length,
          labels: document.querySelectorAll('[data-nested-role]').length,
          literal: document.querySelectorAll('[data-nested-role-sentence] [data-reading-literal-ja]').length,
          average: heights.reduce((sum, height) => sum + height, 0) / list.length,
          outside,
          overflow: document.documentElement.scrollWidth - window.innerWidth,
        }
      })
      sentences += result.count
      if (result.nested !== result.count) problems.push(`${name}：入れ子の表示 ${result.nested}/${result.count}文`)
      if (result.labels < result.count * 2) problems.push(`${name}：役割の名前が ${result.labels}`)
      if (result.literal < result.count * 2) problems.push(`${name}：語句の直訳が ${result.literal}`)
      // 2026-12-24、英文を15pxから長文の本文と同じ19pxにした（requests/2026-12-24-english-text-size.json）。1行に入る語が減って
      // 折り返しが増えるので、3/4 以下から 9割以下にした（実測：87%・88%・69%・87%。前の表示は15pxのときの高さ）。
      if (result.average > before * 0.9) problems.push(`${name}：1文の高さ ${Math.round(result.average)}px（前 ${before}px）`)
      if (result.outside) problems.push(`${name}：枠を越えるもの ${result.outside}`)
      if (result.overflow > 1) problems.push(`${name}：横に ${result.overflow}px はみ出す`)
    }
    // 利用者の例の文：外側の S・V・O（that節）と、語句の下の直訳。
    await navigate('portal', {})
    await page.waitForTimeout(300)
    await navigate('reader', { passageId: 'p_3_ai_class_rules', readingView: 'svoc' })
    await page.waitForSelector('[data-nested-role-sentence]', { timeout: 30_000 })
    const example = await page.evaluate(() => {
      const sentence = [...document.querySelectorAll('[data-reading-sentence]')]
        .find((item) => item.querySelector('[data-reading-word="list"]') && item.querySelector('[data-reading-word="helpful"]'))
      return {
        roles: [...sentence.querySelectorAll('[data-nested-role]')]
          .map((item) => `${item.dataset.nestedLevel}:${item.textContent}`),
        literal: [...sentence.querySelectorAll('[data-reading-literal-ja]')].map((item) => item.textContent),
      }
    })
    // 2026-12-08 から、はじめは文全体の構造（主節の要素）だけを出し、O を押すと that節の中の文型になる
    // （requests/2026-12-08-reading-svoc-rows.json。押したあとは tests/reading-svoc-rows.test.mjs で確かめる）。
    assert.deepEqual(example.roles, ['0:S', '0:V', '0:O that節 ▸'])
    assert.deepEqual(example.literal, ['クラスは', 'わかりました', 'アイデアの一覧は〜ということが', 'しばしば役に立った'])
    assert.deepEqual(problems, [])
    assert.ok(sentences > 100, `${sentences}文`)
  } finally {
    await browser.close()
    await vite.close()
  }
})
