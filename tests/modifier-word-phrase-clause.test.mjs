// ④文型の M の呼び名。
// 2026-10-29 に、1語は修飾語・2語以上は修飾句・節は修飾節と呼び分けた（requests/2026-10-29-modifier-word-phrase-clause.json）。
// 2026-12-10 に利用者の依頼で、働きの名前に変えた（requests/2026-12-10-svoc-modifier-kinds.json）：
//   「英語長文のM修飾節・M修飾句・M修飾語の表示を、M副詞節（時・場所・原因・理由・目的・結果・条件・譲歩・制限・対照・様態・比較）・
//    M形容詞節（主格・所有格・目的格）等に変更しなさい」「修飾句・修飾語はMのみ表示する」
// 基礎長文・長文・名作の英語の全文の④の段（文型）をそのまま描き（サーバーで描く）、画面のどこにも修飾語・修飾句・修飾節が出ず、
// M の札が「M」「M副詞節（種類）」「M形容詞節（格）」「M関係詞節（格）」「M ＋節・句の名前」のどれかであることを確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const h = React.createElement
const unescapeHtml = (text) => text
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&#x27;/g, "'")
  .replace(/&amp;/g, '&')

let vite
let mods

before(async () => {
  vite = await createServer({ configFile: false, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true } })
  mods = {
    layered: await vite.ssrLoadModule('/src/components/LayeredReadingText.jsx'),
    basic: await vite.ssrLoadModule('/src/data/basic-reading/index.js'),
    basicSentence: await vite.ssrLoadModule('/src/lib/basicReadingSentence.js'),
    passages: await vite.ssrLoadModule('/src/data/passages.js'),
    grammar: await vite.ssrLoadModule('/src/lib/reading-grammar.js'),
    literature: await vite.ssrLoadModule('/src/data/public-domain-literature.js'),
    literatureSentences: await vite.ssrLoadModule('/src/data/literature-sentences.js'),
    literatureAnalysis: await vite.ssrLoadModule('/src/lib/literature-sentence-analysis.js'),
    roles: await vite.ssrLoadModule('/src/lib/translation-roles.js'),
  }
})

after(async () => {
  await vite?.close()
})

const render = (sentence, analysis) => renderToStaticMarkup(h(mods.layered.LayeredReadingText, {
  view: 'svoc',
  onViewChange: () => {},
  paragraphs: [[{ index: 0, sentence }]],
  analysisFor: () => analysis,
  literalFor: () => [],
  resolveWord: () => null,
}))

// 副詞節の種類（利用者の12種類と、台帳にある比例）と関係詞節の格。
const ADVERB_KINDS = '時|場所|原因|理由|目的|結果|条件|譲歩|制限|対照|様態|比較|比例'
const RELATIVE_CASES = '主格|目的格|所有格|補語|関係副詞|前置詞＋関係代名詞'
const M_LABEL = new RegExp(`^M(?:副詞節（(?:${ADVERB_KINDS})）|(?:形容詞|関係詞)節（(?:${RELATIVE_CASES})）| [^ ]+)?(?: ▸)?$`)

// ④の段の HTML を調べ、合わない所を返す。
function inspect(html, where, counts) {
  const problems = []
  const text = unescapeHtml(html.replace(/<[^>]+>/g, ' '))
  for (const [found] of text.matchAll(/修飾[語句節]/g)) problems.push(`${where}: 画面に「${found}」が出る`)
  for (const [, label] of html.matchAll(/data-nested-role="M"[^>]*>(?:<span[^>]*data-nested-role-label[^>]*>([^<]*)<\/span>)/g)) {
    const shown = unescapeHtml(label)
    const name = shown.replace(/ ▸$/, '').replace(/^M ?/, '').replace(/（.*$/, '') || 'M'
    counts[name] = (counts[name] ?? 0) + 1
    if (!M_LABEL.test(shown)) problems.push(`${where}: M の札「${shown}」`)
  }
  // 入れ子の表示に組めない文は、前の下線の表示（ReadingRoleSentence）で出る。その札も同じ決まりで確かめる。
  for (const [, label] of html.matchAll(/data-reading-role-code="M"[^>]*>[\s\S]*?rounded-full[^>]*>([^<]*)<\/span>/g)) {
    if (!M_LABEL.test(unescapeHtml(label))) problems.push(`${where}: M の札「${label}」`)
  }
  return problems
}

test('M の札の名前を決める部品：副詞節は副詞節（種類）、関係詞節は形容詞節（格）、句と1語は名前なし（M だけ）', async () => {
  assert.equal(mods.roles.translationRoleMeta('M', '副詞節（時）').label, '副詞節（時）')
  assert.equal(mods.roles.translationRoleMeta('M', '').label, '')
  assert.equal(mods.roles.translationRoleMeta('S', '').label, '主語')
  const structure = await vite.ssrLoadModule('/src/lib/reading-sentence-structure.js')
  const kinds = (en, markup) => structure.buildSentenceStructure(en, markup).elements
    .filter((element) => element.role === 'M').map((element) => `${element.text}=${element.modifierKind || 'M'}`)
  assert.deepEqual(kinds('I stay home when it rains.', '[S I] [V stay] [M home] [M {副詞節:時| [接 when] [S it] [V rains]}].'), ['home=M', 'when it rains=副詞節（時）'])
  assert.deepEqual(kinds('Prices rose while wages fell.', '[S Prices] [V rose] [M {副詞節:対比| [接 while] [S wages] [V fell]}].'), ['while wages fell=副詞節（対照）'])
  assert.deepEqual(kinds('It is fine as far as it goes.', '[S It] [V is] [C fine] [M {副詞節:範囲| [接 as far as] [S it] [V goes]}].'), ['as far as it goes=副詞節（制限）'])
  assert.deepEqual(kinds('She lives with a friend who plays the violin.', '[S She] [V lives] [M {前| with a friend {関係>a friend| [S who] [V plays] [O the violin]}}].'), ['with a friend who plays the violin=M'])
  assert.deepEqual(kinds('He came early, which surprised us.', '[S He] [V came] [M early], [M {関係,>前の内容| [S which] [V surprised] [O us]}].'), ['early=M', 'which surprised us=関係詞節（主格）'])
})

test('M の大きさは構造台帳の形で決める：節を直接持てば修飾節、句の中の節は句のまま、2語以上は修飾句、1語は修飾語', async () => {
  const structure = await vite.ssrLoadModule('/src/lib/reading-sentence-structure.js')
  const sizes = (en, markup) => structure.buildSentenceStructure(en, markup, {}).displayElements
    .filter((element) => element.role === 'M')
    .map((element) => `${element.trimmed}=${element.size}`)
  assert.deepEqual(sizes('He teaches English at a high school.', '[S He] [V teaches] [O English] [M {前| at a high school}].'), ['at a high school=phrase'])
  assert.deepEqual(sizes('He came home early.', '[S He] [V came] [M home] [M early].'), ['home=word', 'early=word'])
  assert.deepEqual(sizes('I stay home when it rains.', '[S I] [V stay] [M home] [M {副詞節:時| [接 when] [S it] [V rains]}].'), ['home=word', 'when it rains=clause'])
  assert.deepEqual(sizes('She lives with a friend who plays the violin.', '[S She] [V lives] [M {前| with a friend {関係>a friend| [S who] [V plays] [O the violin]}}].'), ['with a friend who plays the violin=phrase'])
  assert.deepEqual(sizes('I will go as soon as I can.', '[S I] [V will go] [M as soon {副詞節:比較| [接 as] [S I] [V can]}].'), ['as soon as I can=clause'])
  assert.deepEqual(sizes('Every Sunday, we play.', '[M Every Sunday], [S we] [V play].'), ['Every Sunday=phrase'])
})

test('基礎長文の全611文の④の段で、修飾語・修飾句・修飾節を出さず、M を働きの名前で呼ぶ', () => {
  const problems = []
  const counts = {}
  let sentences = 0
  for (const passage of mods.basic.BASIC_READING_PASSAGES) {
    for (const index of passage.sentences.keys()) {
      const html = render(mods.basicSentence.basicReadingSentence(passage, index), mods.basicSentence.analyzeBasicReadingSentence(passage, index))
      problems.push(...inspect(html, `${passage.id}#${index + 1}`, counts))
      sentences += 1
    }
  }
  assert.equal(sentences, 611)
  assert.deepEqual(problems.slice(0, 20), [])
  for (const name of ['M', '副詞節']) assert.ok(counts[name] > 0, `${name}の札が1つもない`)
  console.log(`基礎長文 ${sentences}文: ${JSON.stringify(counts)}`)
})

test('長文（受験長文・ロングリーディング）の全文の④の段で、修飾語・修飾句・修飾節を出さず、M を働きの名前で呼ぶ', () => {
  const problems = []
  const counts = {}
  let sentences = 0
  for (const passage of mods.passages.ALL_PASSAGES) {
    for (const [index, sentence] of passage.sentences.entries()) {
      const html = render(sentence, mods.grammar.analyzeReadingSentence(sentence))
      problems.push(...inspect(html, `${passage.id}#${index + 1}`, counts))
      sentences += 1
    }
  }
  assert.ok(sentences > 1000, `${sentences}文`)
  assert.deepEqual(problems.slice(0, 20), [])
  for (const name of ['M', '副詞節']) assert.ok(counts[name] > 0, `${name}の札が1つもない`)
  console.log(`長文 ${sentences}文: ${JSON.stringify(counts)}`)
})

test('名作の英語の全文の④の段で、修飾語・修飾句・修飾節を出さず、M を働きの名前で呼ぶ', () => {
  const problems = []
  const counts = {}
  let sentences = 0
  for (const work of mods.literature.PUBLIC_DOMAIN_LITERATURE.filter((item) => item.kind === 'english')) {
    for (const [index, sentence] of mods.literatureSentences.literatureSentences(work).entries()) {
      const analysis = mods.literatureAnalysis.analyzeLiteratureSentence(sentence)
      if (!analysis) continue
      problems.push(...inspect(render(sentence, analysis), `${work.id}#${index + 1}`, counts))
      sentences += 1
    }
  }
  assert.ok(sentences > 100, `${sentences}文`)
  assert.deepEqual(problems.slice(0, 20), [])
  console.log(`名作 ${sentences}文: ${JSON.stringify(counts)}`)
})
