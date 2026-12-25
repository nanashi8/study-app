// 長文の②語句の段で開いた語の下線と意味を、開いた語の組を覚えたまま表示・非表示に切り替える
// （requests/2026-12-18-reading-gloss-visibility.json）。
// 2026-12-18 利用者：②語句の下線の意味を表示しても、表示した語の状態を表示・非表示切り替えられるようにしなさい。
// 開いた語は押し直しても閉じない（requests/2026-12-16-reading-words-retap-speech.json）ので、段の欄の道具「下線と意味」で
// まとめて隠す・出す。隠しているあいだに押した語は、その語だけ出る。
// ここでは、出し入れの決まり（回の印）と、②語句の段を持つ全5画面に道具が出ることを確かめる。画面で押して隠す・戻す動きは
// tests/reading-layered-views-swipe.test.mjs が代表の4画面で確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
// ②語句の段を ReadingSteps＋LayeredReadingText で描く全画面（英語の長文・語彙強化長文・基礎長文・名作の英語・英作文の問題文）。
const WORD_STEP_SCREENS = {
  英語の長文: 'src/screens/Reader.jsx',
  語彙強化長文: 'src/components/ExtendedReader.jsx',
  基礎長文: 'src/screens/BasicReadingLesson.jsx',
  名作の英語: 'src/screens/LiteratureReader.jsx',
  英作文の問題文: 'src/screens/WritingPlay.jsx',
}

let vite
let steps

before(async () => {
  vite = await createServer({ root: ROOT, configFile: false, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true } })
  steps = await vite.ssrLoadModule('/src/components/ReadingSteps.jsx')
})

after(async () => {
  await vite?.close()
})

test('隠すと開いた語は全部隠れ、隠しているあいだに押した語だけ出る。出すと同じ組が戻り、もう一度隠すと全部隠れる', () => {
  const opened = [{ indices: [0], gloss: 'A' }, { indices: [3, 4], gloss: 'B', phrase: true }]
  const shownAt = () => steps.visibleReadingGlosses(opened, { ...readVisibility() })
  const readVisibility = () => {
    let value
    const Probe = () => { value = steps.useReadingGlossVisibility(); return null }
    renderToStaticMarkup(React.createElement(Probe))
    return value
  }
  assert.equal(readVisibility().shown, true, '始めは出す')
  assert.deepEqual(shownAt().map((entry) => entry.gloss), ['A', 'B'])
  steps.setReadingGlossesShown(false)
  const hidden = readVisibility()
  assert.equal(hidden.shown, false)
  assert.deepEqual(shownAt(), [], '隠すと開いた語は全部隠れる')
  // 隠しているあいだに押した語は、その回の印を持って出る（LayeredReadingText の tapWord が entry.round を入れる）。
  opened.push({ indices: [7], gloss: 'C', round: hidden.round })
  assert.deepEqual(shownAt().map((entry) => entry.gloss), ['C'], '隠しているあいだに押した語だけ出る')
  steps.setReadingGlossesShown(true)
  assert.deepEqual(shownAt().map((entry) => entry.gloss), ['A', 'B', 'C'], '出すと開いた組が全部戻る')
  steps.setReadingGlossesShown(false)
  assert.ok(readVisibility().round > hidden.round, 'もう一度隠すと回が進む')
  assert.deepEqual(shownAt(), [], 'もう一度隠すと、前に押した語も隠れる')
  steps.setReadingGlossesShown(true)
})

test('道具「下線と意味」は英語の②語句の段だけに出る（④の目印・現代文の本文には出さない）', () => {
  const h = React.createElement
  const render = (props) => renderToStaticMarkup(h(steps.ReadingSteps, {
    onStepChange() {}, prep: null, check: null, renderText: () => null, scrollKey: 'x', ...props,
  }))
  const words = render({ step: 'words' })
  assert.match(words, /data-reading-gloss-toggle/)
  assert.match(words, /aria-pressed="true"[^>]*data-reading-gloss-toggle[^>]*>下線と意味</)
  for (const step of ['literal', 'svoc', 'japanese']) assert.doesNotMatch(render({ step }), /data-reading-gloss-toggle/, step)
  // 現代文は②を本文に使い、英語の目印を出さない（discourseTools={false}）。
  assert.doesNotMatch(render({ step: 'words', discourseTools: false }), /data-reading-gloss-toggle/)
  assert.match(read('src/screens/GendaiLesson.jsx'), /discourseTools=\{false\}/)
})

test('②語句の段を持つ全5画面が ReadingSteps で道具を出し、本文は出し入れを通して下線と意味を描く', () => {
  for (const [name, file] of Object.entries(WORD_STEP_SCREENS)) {
    const source = read(file)
    assert.match(source, /<ReadingSteps\b/, `${name}：6段の部品を使う`)
    assert.doesNotMatch(source, /discourseTools=\{false\}/, `${name}：英語の段の道具を消さない`)
    assert.match(source, /LayeredReadingText|WritingExamLayered/, `${name}：本文の段の部品を使う`)
  }
  assert.match(read('src/components/WritingExamLayered.jsx'), /LayeredReadingText/)
  const text = read('src/components/LayeredReadingText.jsx')
  assert.match(text, /const glossFor = \(index\) => visibleReadingGlosses\(openedGlosses\[index\] \?\? \[\], glossVisibility\)/)
  assert.match(text, /const hasOpenedGloss = \(index\) => glossFor\(index\)\.length > 0/)
  assert.match(text, /if \(!glossVisibility\.shown\) entry\.round = glossVisibility\.round/)
  // 開いた語の組（OPENED_GLOSSES）を消すのは「下線を消す」だけ（隠すのは見せ方だけ。requests/2026-12-18-reading-gloss-clear.json）。
  assert.equal((text.match(/OPENED_GLOSSES\.(?:delete|clear)/g) ?? []).length, 1)
  assert.match(text, /if \(seenCleared !== glossVisibility\.cleared\) \{/)
  // 消すのは今の長文（contextId）の組だけ。
  assert.match(text, /if \(key === openedKey \|\| \(contextId && key\.startsWith\(`\$\{contextId\}#`\)\)\) OPENED_GLOSSES\.delete\(key\)/)
})

// 2026-12-18 利用者：下線はどのようにリセットすれば良い？／下線を全部消すボタンを足しなさい（requests/2026-12-18-reading-gloss-clear.json）。
test('「下線を消す」は②語句の段の「下線と意味」の隣にあり、押すと消した回数が進み、隠していても出す状態に戻る', () => {
  const h = React.createElement
  const render = (props) => renderToStaticMarkup(h(steps.ReadingSteps, {
    onStepChange() {}, prep: null, check: null, renderText: () => null, scrollKey: 'x', ...props,
  }))
  assert.match(render({ step: 'words' }), /data-reading-gloss-toggle[^>]*>下線と意味<\/button><button[^>]*data-reading-gloss-clear[^>]*>下線を消す</)
  for (const step of ['literal', 'svoc', 'japanese']) assert.doesNotMatch(render({ step }), /data-reading-gloss-clear/, step)
  assert.doesNotMatch(render({ step: 'words', discourseTools: false }), /data-reading-gloss-clear/)
  let value
  const Probe = () => { value = steps.useReadingGlossVisibility(); return null }
  renderToStaticMarkup(React.createElement(Probe))
  const before = value
  steps.setReadingGlossesShown(false)
  steps.clearReadingGlosses()
  renderToStaticMarkup(React.createElement(Probe))
  assert.equal(value.cleared, before.cleared + 1)
  assert.equal(value.shown, true)
})
