// 英語長文の④文型の M の働きの名前・関係詞節の段・下線で双方向に切り替える・1語の札の高さ
// （requests/2026-12-10-svoc-modifier-kinds.json）。
// 2026-12-10 利用者：英語長文のM修飾節・M修飾句・M修飾語の表示を、M副詞節（時・場所・原因・理由・目的・結果・条件・譲歩・制限・
//   対照・様態・比較）・M形容詞節（主格・所有格・目的格）等に変更しなさい。また、下線をタップすると、全体の文型表示と節内の文型表示を
//   双方向に切り替えられるようにしなさい。また、文型の表示がずれているところがあるので修正しなさい。
// 確認への回答：原因と理由を全部読み分ける／修飾句・修飾語はMのみ表示する／関係詞節は名詞の要素を開くと線が出る／
//   押したときはもっと内側を開く／ずれは「1語の札が下線に重なる」。
// 中身（名前・段・押したときの動き）は全2,753文をデータとサーバーで描いた HTML で確かめ、画面は代表の文だけ開く（スキル screen-test）。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { collectCauseReasonClauses } from '../scripts/adverb-cause-reason.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const ADVERB_KINDS = ['時', '場所', '原因', '理由', '目的', '結果', '条件', '譲歩', '制限', '対照', '様態', '比較', '比例']
const RELATIVE_CASES = ['主格', '目的格', '所有格', '補語', '関係副詞', '前置詞＋関係代名詞']
const RELATIVE_BASES = new Set(['関係', '関係,', '関係省略'])

let vite
let mods
let sentences

before(async () => {
  vite = await createServer({ configFile: false, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true } })
  const load = (path) => vite.ssrLoadModule(path)
  mods = {
    passages: await load('/src/data/passages.js'),
    basic: await load('/src/data/basic-reading/index.js'),
    literatureStructures: await load('/src/data/literature-structures/index.js'),
    literatureSentences: await load('/src/data/literature-sentences.js'),
    literature: await load('/src/data/public-domain-literature.js'),
    grammar: await load('/src/lib/reading-grammar.js'),
    basicSentence: await load('/src/lib/basicReadingSentence.js'),
    literatureAnalysis: await load('/src/lib/literature-sentence-analysis.js'),
    layout: await load('/src/lib/nested-role-layout.js'),
    literal: await load('/src/data/reading-literal/index.js'),
    nested: await load('/src/components/NestedRoleSentence.jsx'),
  }
  sentences = []
  for (const passage of mods.passages.ALL_PASSAGES) {
    passage.sentences.forEach((sentence, index) => sentences.push({
      id: passage.id, index, en: sentence.en, structure: mods.grammar.analyzeReadingSentence(sentence)?.structure,
    }))
  }
  for (const passage of mods.basic.BASIC_READING_PASSAGES) {
    passage.sentences.forEach((sentence, index) => sentences.push({
      id: passage.id, index, en: sentence.en, structure: mods.basicSentence.analyzeBasicReadingSentence(passage, index)?.structure,
    }))
  }
  for (const id of Object.keys(mods.literatureStructures.LITERATURE_SENTENCE_STRUCTURES)) {
    mods.literatureSentences.literatureSentences(mods.literature.getLiteratureWork(id)).forEach((sentence, index) => sentences.push({
      id, index, en: sentence.en, structure: mods.literatureAnalysis.analyzeLiteratureSentence(sentence)?.structure,
    }))
  }
})

after(async () => {
  await vite?.close()
})

// 語ごとの段から、要素（段）ごとに1つずつ取り出す。
function levelsOf(structure) {
  const seen = new Map()
  for (const word of mods.layout.nestedWordLevels(structure) ?? []) {
    for (const level of word.levels) if (!seen.has(level.id)) seen.set(level.id, level)
  }
  return [...seen.values()]
}

// 構造台帳の木を歩き、要素と関係詞節を本文の順に返す。
function walk(nodes, visit, parent = null) {
  for (const node of nodes ?? []) {
    if (node.kind === 'text') continue
    visit(node, parent)
    walk(node.children, visit, node.kind === 'element' ? node : parent)
  }
}

test('modifier-kind-names: 全2,753文の M の段は「M」か働きの名前で、副詞節の M はすべて M副詞節（利用者の種類）', () => {
  // 2026-12-15、名作に『ヘンリー・ライクロフトの私記』（83文）を足して 99本・2,836文（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(sentences.length, 2753 + 83 + 109)
  const problems = []
  const counts = {}
  let adverbElements = 0
  for (const { id, index, structure } of sentences) {
    const where = `${id}#${index + 1}`
    const levels = levelsOf(structure)
    for (const level of levels.filter((item) => item.role === 'M')) {
      counts[level.label] = (counts[level.label] ?? 0) + 1
      if (/修飾[語句節]/.test(level.label)) problems.push(`${where}：「${level.label}」`)
      if (level.modifierName && level.label !== `M${level.modifierName}`) problems.push(`${where}：名前「${level.label}」`)
    }
    // 中身が副詞節の M（並列の中を含む）は、すべて M副詞節（種類）。
    const elementLevels = levels.filter((level) => !level.relative && level.role !== '挿入文')
    let cursor = 0
    walk(structure.root, (node) => {
      if (node.kind !== 'element') return
      const level = elementLevels[cursor++]
      if (!level || level.role !== node.role) {
        problems.push(`${where}：段と要素の並びが合わない`)
        return
      }
      const directs = (node.children ?? []).flatMap((child) => (child.kind === 'unit' && child.base === '並列' ? child.children : [child]))
      const adverb = directs.find((child) => child.kind === 'unit' && child.base === '副詞節')
      if (node.role !== 'M' || !adverb) return
      adverbElements += 1
      const match = level.label.match(/^M副詞節（(.+)）$/)
      if (!match || !ADVERB_KINDS.includes(match[1])) problems.push(`${where}：副詞節の M「${level.text}」が「${level.label}」`)
    })
  }
  assert.deepEqual(problems.slice(0, 30), [], `${problems.length}件`)
  console.log(`副詞節の M ${adverbElements}・M の名前 ${JSON.stringify(counts)}`)
  assert.ok(adverbElements > 500, `副詞節の M ${adverbElements}`)
  assert.ok(counts.M > 4000)
})

test('relative-clause-line: 全2,753文のすべての関係詞節に M形容詞節（格）の線（M の中身がその節だけなら M の線）がある', () => {
  const problems = []
  let clauses = 0
  const cases = {}
  for (const { id, index, structure } of sentences) {
    const where = `${id}#${index + 1}`
    const levels = levelsOf(structure)
    const relativeLevels = levels.filter((level) => level.relative)
    const selfLevels = levels.filter((level) => !level.relative && /^M(?:形容詞|関係詞)節（/.test(level.label))
    let found = 0
    walk(structure.root, (node) => {
      if (node.kind === 'unit' && RELATIVE_BASES.has(node.base)) found += 1
    })
    clauses += found
    if (relativeLevels.length + selfLevels.length !== found) {
      problems.push(`${where}：関係詞節 ${found} に線 ${relativeLevels.length + selfLevels.length}`)
    }
    for (const level of [...relativeLevels, ...selfLevels]) {
      const match = level.label.match(/^M(形容詞|関係詞)節（(.+)）$/)
      if (!match || !RELATIVE_CASES.includes(match[2])) problems.push(`${where}：関係詞節「${level.text}」が「${level.label}」`)
      else cases[match[2]] = (cases[match[2]] ?? 0) + 1
    }
  }
  assert.deepEqual(problems.slice(0, 30), [], `${problems.length}件`)
  console.log(`関係詞節 ${clauses}: ${JSON.stringify(cases)}`)
  assert.equal(Object.values(cases).reduce((sum, count) => sum + count, 0), clauses)
  for (const name of ['主格', '目的格', '所有格', '関係副詞', '前置詞＋関係代名詞']) assert.ok(cases[name] > 0, `${name}が1つもない`)
})

test('cause-reason-split: 理由・原因の副詞節122件すべてが、1件ずつ読んだ記録（docs/audits/adverb-cause-reason.json）と同じ種類', () => {
  const ledger = JSON.parse(readFileSync(new URL('../docs/audits/adverb-cause-reason.json', import.meta.url), 'utf8'))
  const key = (item) => `${item.file}\t${item.sentence}\t${item.clause}`
  const recorded = new Map(ledger.items.map((item) => [key(item), item.kind]))
  const items = collectCauseReasonClauses()
  // 2026-12-15、ライクロフトの私記の3件（理由2・原因1）を読んで足した（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(items.length, 122 + 3 + 2)
  const problems = items.filter((item) => recorded.get(key(item)) !== item.kind).map((item) => `${item.file}：${item.clause}（記録 ${recorded.get(key(item))}・台帳 ${item.kind}）`)
  assert.deepEqual(problems, [])
  assert.equal(ledger.items.length, items.length)
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.deepEqual(ledger.counts, { 原因: 40 + 1 + 1, 理由: 82 + 2 + 1 })
  // 原因の例（気持ちの原因・出来事の原因）と、理由の例（行動の理由・判断の根拠）。
  const kindOf = (clause) => items.find((item) => item.clause === clause)?.kind
  assert.equal(kindOf('because she can use the story in English class'), '原因')
  assert.equal(kindOf('that he did not stop his lessons'), '原因')
  assert.equal(kindOf('Because the vehicle is smaller'), '原因')
  assert.equal(kindOf('because the room is not very large'), '理由')
  assert.equal(kindOf('because every user has a responsibility as well'), '理由')
})

test('underline-toggle-both-ways: 全2,753文で、閉じた中を持つ下線は「開く」、開いた要素の中の下線はすべて「外側へ戻る」', () => {
  const render = (sentence, initialOpen) => renderToStaticMarkup(React.createElement(mods.nested.NestedRoleSentence, {
    structure: sentence.structure,
    literal: mods.literal.readingLiteralUnits(sentence.id, sentence.index, sentence.en),
    sentenceEn: sentence.en,
    initialOpen,
  }))
  const problems = []
  let opens = 0
  let closes = 0
  for (const sentence of sentences) {
    const where = `${sentence.id}#${sentence.index + 1}`
    const closed = render(sentence, null)
    for (const [line] of closed.matchAll(/<span[^>]*data-nested-level="\d+"[^>]*>/g)) {
      const toggle = /data-nested-toggle=/.test(line)
      const tap = line.match(/data-nested-line-tap="(\w+)"/)?.[1]
      if (toggle !== (tap === 'open')) problems.push(`${where}：閉じた状態の下線 ${line.slice(0, 80)}`)
      if (tap === 'open') opens += 1
    }
    const opened = render(sentence, 'all')
    for (const [line, level] of opened.matchAll(/<span[^>]*data-nested-level="(\d+)"[^>]*>/g)) {
      const tap = line.match(/data-nested-line-tap="(\w+)"/)?.[1]
      // 全部開くと、どの語も一番内側の段の線で、開いた要素の中の線（段1以上）はすべて押すと外側へ戻る。
      // 段0の線は、開いた要素の名詞の側に残る線（about the old station など）なら戻り、主節の要素の線なら何もしない。開く線は残らない。
      if (Number(level) > 0 && tap !== 'close') problems.push(`${where}：開いた要素の中の下線が戻れない`)
      if (tap === 'open') problems.push(`${where}：全部開いても開く下線が残る`)
      if (tap === 'close') closes += 1
    }
  }
  assert.deepEqual(problems.slice(0, 30), [], `${problems.length}件`)
  console.log(`開く下線 ${opens}・戻る下線 ${closes}`)
  assert.ok(opens > 1000 && closes > 10000)
})

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

// 4画面の代表（1語の要素と2語以上の要素が並ぶ文・関係詞節の文）。
const SCREENS = [
  { name: '受験長文', screen: 'reader', params: { passageId: 'p_4_library_event' } },
  { name: 'ロングリーディング', screen: 'reader', params: { passageId: 'p_ext_1000_civic_decisions' } },
  { name: '基礎長文', screen: 'basicReadingLesson', params: { passageId: 'br3_koalas' } },
  { name: '名作の英語', screen: 'literatureReader', params: { workId: 'lit_en_moby_dick_water_gazers' } },
]

test('screens: 4画面で札がどれも線の1px上にそろい、関係詞節の文は下線で 全体→M→M形容詞節→節の中→1つずつ外側 と切り替わる', { timeout: 300_000 }, async () => {
  const { chromium } = await import('playwright')
  const port = await freePort()
  const server = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-svoc-modifier-kinds-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await server.listen()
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
    // 札の下端と線の上端の差（線の太さ2px を除いた所から 1px 上）。はじめの表示と、全部開いた表示で測る。
    const gaps = () => page.evaluate(() => {
      const out = { single: new Set(), multi: new Set(), count: 0 }
      for (const line of document.querySelectorAll('[data-nested-role]')) {
        const label = line.querySelector('[data-nested-role-label]')
        if (!label) continue
        const gap = Math.round((line.getBoundingClientRect().bottom - 2 - label.getBoundingClientRect().bottom) * 10) / 10
        const single = (line.dataset.nestedText ?? '').split(' ').length === 1
        out[single ? 'single' : 'multi'].add(gap)
        out.count += 1
      }
      return { single: [...out.single], multi: [...out.multi], count: out.count }
    })
    for (const { name, screen, params } of SCREENS) {
      await navigate('portal', {})
      await page.waitForTimeout(300)
      await navigate(screen, { ...params, readingView: 'svoc' })
      await page.waitForSelector('[data-reading-layered="svoc"] [data-nested-role-sentence]', { timeout: 30_000 })
      await page.waitForTimeout(600)
      for (let round = 0; round < 3; round += 1) {
        const measured = await gaps()
        const all = [...new Set([...measured.single, ...measured.multi])]
        if (!measured.single.length || !measured.multi.length) problems.push(`${name}：1語と2語以上の札の両方がない`)
        if (all.length !== 1 || all[0] !== 1) problems.push(`${name}（${round}回目）：札と線の間 1語 ${measured.single.join(',')}・2語以上 ${measured.multi.join(',')}`)
        // 下線を押して1段ずつ開く。
        for (let step = 0; step < 2000; step += 1) {
          const target = page.locator('[data-nested-line-tap="open"][data-nested-role]').first()
          if (!(await target.count())) break
          await target.dispatchEvent('click')
        }
      }
      // 開いた要素の中の下線を押して、1つずつ外側へ戻り、全体の文型に戻る。
      for (let step = 0; step < 5000; step += 1) {
        const target = page.locator('[data-nested-line-tap="close"][data-nested-role]').first()
        if (!(await target.count())) break
        await target.dispatchEvent('click')
      }
      const back = await page.evaluate(() => document.querySelectorAll('[data-nested-level]:not([data-nested-level="0"])').length)
      if (back) problems.push(`${name}：下線で戻っても内側の段が ${back} 残る`)
    }

    // 関係詞節の文：She will also talk about the old station that stood near the river fifty years ago.
    await navigate('portal', {})
    await page.waitForTimeout(300)
    await navigate('reader', { passageId: 'p_4_library_event', readingView: 'svoc' })
    await page.waitForSelector('[data-nested-role-sentence]', { timeout: 30_000 })
    await page.waitForTimeout(600)
    const sentence = page.locator('[data-nested-role-sentence]').filter({ has: page.locator('[data-reading-word="station"]') }).filter({ has: page.locator('[data-reading-word="stood"]') }).first()
    const roles = () => sentence.evaluate((node) => [...node.querySelectorAll('[data-nested-role]')].map((item) => `${item.dataset.nestedLevel}:${item.textContent}`))
    assert.deepEqual(await roles(), ['0:S', '0:V', '0:M', '0:V', '0:M ▸'])
    await sentence.locator('[data-nested-role="M"][data-nested-line-tap="open"]').click()
    assert.deepEqual(await roles(), ['0:S', '0:V', '0:M', '0:V', '0:M', '1:M形容詞節（主格） ▸'])
    await sentence.locator('[data-nested-name="形容詞節（主格）"]').click()
    assert.deepEqual(await roles(), ['0:S', '0:V', '0:M', '0:V', '0:M', '2:S', '2:V', '2:M', '2:M'])
    // 節の中の V の下線を押すと、1つ外側（M形容詞節の線）へ戻る。
    await sentence.locator('[data-nested-level="2"][data-nested-role="V"]').click()
    assert.deepEqual(await roles(), ['0:S', '0:V', '0:M', '0:V', '0:M', '1:M形容詞節（主格） ▸'])
    // 名詞の側に残る M の線を押すと、全体の文型へ戻る。
    await sentence.locator('[data-nested-level="0"][data-nested-role="M"][data-nested-line-tap="close"]').click()
    assert.deepEqual(await roles(), ['0:S', '0:V', '0:M', '0:V', '0:M ▸'])
    assert.equal(await page.locator('[data-reading-word-card]').count(), 0)
    assert.deepEqual(problems, [])
  } finally {
    await browser.close()
    await server.close()
  }
})
