// 英語の長文の6段と画面下部のコントロール（requests/2026-12-07-reading-scroll-taller.json の six-steps・bottom-control）。
// 2026-12-07 利用者：スクロール部分が狭いので工夫して上下に広げなさい。→ ①〜④を②から⑤にずらし、読解チェックを⑥、準備を①に。
// 切り替えと、全文を読み上げ・段落解説・節の前後などは画面下部の細い2段のコントロールにまとめ、今の下の大きなボタンはなくす。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { ALL_PASSAGES } from '../src/data/passages.js'
import { BASIC_READING_PASSAGES } from '../src/data/basic-reading/index.js'
import { getReadingQuestions } from '../src/data/reading-questions.js'
import { PUBLIC_DOMAIN_LITERATURE } from '../src/data/public-domain-literature.js'
import { getLiteratureReadingQuestions } from '../src/data/literature-reading.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const SCREENS = {
  reader: 'src/screens/Reader.jsx',
  extended: 'src/components/ExtendedReader.jsx',
  basic: 'src/screens/BasicReadingLesson.jsx',
  literature: 'src/screens/LiteratureReader.jsx',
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

// 2026-12-07 利用者：単語は語句、svocは文型、チェックは問題に変更しなさい（requests/2026-12-07-reading-step-labels.json）。
test('段は①準備 ②語句 ③直訳 ④文型 ⑤和訳 ⑥問題の6つで、払う向きで前後へ移る', () => {
  assert.deepEqual(steps.READING_STEPS.map((item) => `${item.number}${item.label}`), ['①準備', '②語句', '③直訳', '④文型', '⑤和訳', '⑥問題'])
  assert.deepEqual(steps.READING_TEXT_STEPS, ['words', 'literal', 'svoc', 'japanese'])
  assert.equal(steps.nextReadingStep('prep', 'next'), 'words')
  assert.equal(steps.nextReadingStep('japanese', 'next'), 'check')
  assert.equal(steps.nextReadingStep('check', 'next'), 'check')
  assert.equal(steps.nextReadingStep('prep', 'previous'), 'prep')
  assert.equal(steps.nextReadingStep('check', 'previous'), 'japanese')
  assert.equal(steps.readReadingStep('unknown'), 'words')
  assert.equal(steps.readReadingStep(undefined, 'prep'), 'prep')
  assert.equal(steps.readReadingStep('check', 'prep'), 'check')
})

test('画面下部のコントロールは2段：下に①〜⑥、上にその段の道具（ないときは出さない）', () => {
  const h = React.createElement
  const withTools = renderToStaticMarkup(h(steps.ReadingStepBar, { step: 'svoc', onChange() {}, tools: h('span', null, '道具') }))
  assert.equal((withTools.match(/data-reading-step-tab=/g) ?? []).length, 6)
  assert.match(withTools, /data-reading-step-tools/)
  assert.match(withTools, /data-reading-step-tab="svoc"[^>]*class="[^"]*bg-brand-500|aria-selected="true"[^>]*data-reading-step-tab="svoc"/)
  const withoutTools = renderToStaticMarkup(h(steps.ReadingStepBar, { step: 'prep', onChange() {}, tools: null }))
  assert.doesNotMatch(withoutTools, /data-reading-step-tools/)
  // ReadingSteps は②〜⑤だけで道具を出す（toolsFor を渡した画面は段ごとに決める）。
  const page = (step) => renderToStaticMarkup(h(steps.ReadingSteps, {
    step,
    onStepChange() {},
    prep: h('p', null, '準備'),
    check: h('p', null, 'チェック'),
    renderText: (view) => h('p', null, `本文${view}`),
    tools: h('span', null, '道具'),
    scrollKey: 'test',
  }))
  assert.match(page('prep'), />準備</)
  assert.doesNotMatch(page('prep'), /data-reading-step-tools/)
  assert.match(page('literal'), />本文literal</)
  assert.match(page('literal'), /data-reading-step-tools/)
  assert.match(page('check'), />チェック</)
  assert.match(page('check'), /data-reading-swipe-region/)
})

test('4つの画面が6段の部品で読み、本文の上に固定で残すのは題名の帯だけ。下の大きなボタンはない', () => {
  for (const [name, file] of Object.entries(SCREENS)) {
    const source = read(file)
    assert.match(source, /<ReadingSteps\b/, `${name}：6段の部品`)
    assert.match(source, /useScreenParam\('readingView', \(value\) => readReadingStep\(value, /, `${name}：段を params に置く`)
    assert.match(source, /prep=\{\(/, `${name}：①準備`)
    assert.match(source, /check=\{\(/, `${name}：⑥問題`)
    assert.doesNotMatch(source, /ReadingViewTabs|data-reading-view-tab/, `${name}：上の段の切り替え`)
  }
  const reader = read(SCREENS.reader)
  assert.match(reader, /<ReadingPrepPanel\b/)
  assert.match(reader, /<ReadingComprehensionCheck\b/)
  assert.match(reader, /全文を読み上げ/)
  assert.match(reader, /段落解説/)
  assert.doesNotMatch(reader, /読解チェックへ|\{\/\* フッター \*\/\}|\{\/\* 操作バー \*\/\}/)
  const extended = read(SCREENS.extended)
  assert.match(extended, /<ReadingPrepPanel\b/)
  assert.match(extended, /data-reading-section-navigation/)
  // 「この節の重点語ケース」はなくした（requests/2026-12-07-reading-cases-and-guides.json）。
  assert.doesNotMatch(extended, /data-extended-reading-vocabulary-cases/)
  assert.doesNotMatch(extended, /data-extended-reading-section-tabs|<footer/)
  const basic = read(SCREENS.basic)
  assert.match(basic, /<BasicReadingPrepPanel\b/)
  assert.match(basic, /<RuleQuestion\b/)
  assert.doesNotMatch(basic, /ルールの問題へ/)
  const literature = read(SCREENS.literature)
  assert.match(literature, /if \(isEnglish\) return englishReader/)
  assert.match(literature, /check=\{\(\s*<div[^>]*>\s*\{readingCheckCard\}\s*\{completeButton\}/)
  assert.match(literature, /交互朗読（最初から）/)
  // 「準備して読む」の入口は、同じ読む画面を①から開く。
  const app = read('src/App.jsx')
  assert.match(app, /ReadingPrepScreen = lazyScreen\(\(\) => import\('\.\/screens\/Reader\.jsx'\), 'ReadingPrepScreen'\)/)
  assert.match(app, /BasicReadingPrepScreen = lazyScreen\(\(\) => import\('\.\/screens\/BasicReadingLesson\.jsx'\), 'BasicReadingPrepScreen'\)/)
  assert.match(reader, /export function ReadingPrepScreen\(\) \{\s*return <ReaderScreen defaultStep="prep" \/>/)
  assert.match(basic, /export function BasicReadingPrepScreen\(\) \{\s*return <BasicReadingLessonScreen defaultStep="prep" \/>/)
})

// 2026-12-07 利用者：画面下部の発音コントロールがあるところにまとめられないか？／発音コントロールと画面切り替えコントロールで
// 切り替えるように一緒にできるのではないか？（requests/2026-12-07-reading-steps-in-dock.json）
test('①〜⑥の切り替えは画面下部の枠の「段」に描き、読み上げ中は左の縦の切り替えで「段」と「音声」を選ぶ', () => {
  const steps = read('src/components/ReadingSteps.jsx')
  const dock = read('src/components/SpeechConsole.jsx')
  const dockState = read('src/lib/studyDock.js')
  assert.match(steps, /useEffect\(\(\) => registerReadingSteps\(\), \[\]\)/)
  assert.match(steps, /createPortal\(bar, readingStepsSlot\)/)
  assert.match(dock, /if \(id === 'steps'\) return <div ref=\{setReadingStepsSlot\} data-reading-steps-slot \/>/)
  assert.match(dock, /readingSteps: dock\.readingSteps/)
  // 長文の段が先頭（一覧は 2026-12-08 に2番目へ、黒塗りは 2026-12-09 に3番目へ、現代文の記号は 2026-12-11 に4番目へ、自作カードの編集は 2026-12-17 に5番目へ足した）。
  // 2026-12-19 に英単語・熟語の暗記の「確認」（confirm）を出題と単語帳の間に足した（requests/2026-12-19-card-confirm-drill.json）。
  assert.match(dockState, /STUDY_DOCK_PANELS = Object\.freeze\(\['steps', 'list', 'mask', 'marks', 'custom', 'talk', 'speech', 'mix', 'confirm', 'book'\]\)/)
  // 2つを上下に重ねない：枠の外に切り替えを描くのは、枠のないサーバー描画のときだけ。
  assert.match(steps, /: \(typeof window === 'undefined' \? <div className="shrink-0 border-t border-brand-100">\{bar\}<\/div> : null\)/)
})

test('全98本に⑥の中身がある（受験長文＝読解チェック、ロングリーディング＝最後の節の読解チェック（ほかの節は次の節へ）、基礎長文＝ルールの問題、名作＝読解チェック）', () => {
  let passages = 0
  for (const passage of ALL_PASSAGES) {
    passages += 1
    // ロングリーディングの最後でない節の⑥は「次の節へ」だけ（重点語ケースは 2026-12-07 になくした）。
    if (passage.extended) assert.ok(passage.sections.length > 1, passage.id)
    assert.ok(getReadingQuestions(passage.id).length > 0, `${passage.id}：読解チェック`)
  }
  for (const passage of BASIC_READING_PASSAGES) {
    passages += 1
    assert.equal(passage.lessons.length, 3, `${passage.id}：ルールの問題`)
  }
  for (const work of PUBLIC_DOMAIN_LITERATURE.filter((item) => item.kind === 'english')) {
    passages += 1
    assert.ok(getLiteratureReadingQuestions(work.id).length > 0, `${work.id}：読解チェック`)
  }
  // 2026-12-15、名作にライクロフトの私記（83文）を足した（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(passages, 98 + 1 + 4)
})
