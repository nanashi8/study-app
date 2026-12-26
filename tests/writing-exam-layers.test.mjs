// 英作文のテーマ別の問題文を、長文読解と同じ段（①語句 ②直訳 ③文型 ④和訳 ⑤問題）で読む（requests/2026-12-13-writing-exam-layers.json）。
// 利用者「英作文も設問の長文が長いと読解が難しいので、長文読解のようにスワイプで文型等の解説が出るようにしなさい。」
// 確認への答え：5段（①準備はなし）・全21題の英文すべて・つなぎの語の目印を付ける（段落解説・必須語彙・全文の読み上げは付けない）・
// ⑤に設問の指示と構成の選択・組み立ての途中は①〜④と設問の指示・文でない行は語句・直訳・和訳だけ。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { WRITING_EXERCISES, WRITING_THEME_EXAMS } from '../src/data/writing.js'
import { WRITING_EXAM_READING } from '../src/data/writing-exam-reading/index.js'
import { WRITING_EXAM_WORDS } from '../src/data/writing-exam-reading/words.js'
import { getWord } from '../src/data/vocab.js'
import { writingExamUnits } from '../src/lib/writingExamText.js'
import { writingExamReading, writingExamReadingProblems, writingExamWordsWithoutMeaning } from '../src/lib/writingExamLayers.js'

const ROOT = new URL('..', import.meta.url)
const read = (path) => readFileSync(new URL(path, ROOT), 'utf8')
// .jsx の部品は vite で読み込む（tests/reading-steps.test.mjs と同じ）。
let vite
let WritingExamLayered
before(async () => {
  vite = await createServer({ root: fileURLToPath(ROOT), configFile: false, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true } })
  ;({ WritingExamLayered } = await vite.ssrLoadModule('/src/components/WritingExamLayered.jsx'))
})
after(async () => { await vite?.close() })

const themes = WRITING_EXERCISES.filter((exercise) => exercise.id.startsWith('wt_'))

test('全21題の問題文の英文のまとまりすべてに、台帳の和訳・直訳・構造がそろい、③の入れ子と目印に組める', () => {
  assert.equal(themes.length, 21)
  assert.deepEqual(Object.keys(WRITING_EXAM_READING).sort(), themes.map((exercise) => exercise.id).sort())
  let units = 0
  let fragments = 0
  const problems = []
  for (const exercise of themes) {
    const list = writingExamReading(exercise.id)
    assert.equal(WRITING_EXAM_READING[exercise.id].length, writingExamUnits(WRITING_THEME_EXAMS[exercise.id]).length, `${exercise.id}: 台帳の数`)
    units += list.length
    fragments += list.filter((unit) => unit.fragment).length
    problems.push(...writingExamReadingProblems(exercise.id))
    for (const unit of list) {
      if (!unit.fragment) assert.ok(unit.structure?.markup, `${exercise.id}#${unit.index + 1}: 構造`)
      assert.ok(unit.literal.length > 0, `${exercise.id}#${unit.index + 1}: 直訳`)
      assert.match(unit.ja, /[ぁ-んァ-ン一-龥]/u, `${exercise.id}#${unit.index + 1}: 和訳`)
    }
  }
  assert.deepEqual(problems, [])
  // 2026-12-13：英文のまとまり408（文365・見出し・時刻・表の行・名前などの文でないまとまり43）。京都大学の令和7年度は問いが日本語だけで0。
  // 2026-12-26、英作文の問題文を自分の文に書き直して数が動いた（requests/2026-12-26-copyright-and-exam-credit.json）。
  assert.equal(units, 400)
  assert.equal(fragments, 40)
})

test('問題文のすべての語に、押すと意味が出る。辞書で引けない語の台帳は、使わない語を持たず、行き先の見出し語がある', () => {
  const missing = themes.flatMap((exercise) => writingExamWordsWithoutMeaning(exercise.id).map((word) => `${exercise.id}:${word}`))
  assert.deepEqual(missing, [])
  const used = new Set()
  for (const exercise of themes) {
    for (const unit of writingExamReading(exercise.id)) {
      for (const word of unit.en.toLowerCase().match(/[a-z0-9’'-]+/gu) ?? []) used.add(word.replace(/^-+|-+$/gu, ''))
    }
  }
  for (const [key, value] of Object.entries(WRITING_EXAM_WORDS)) {
    assert.ok([...used].some((word) => word === key || word.split(/[.'’]/u).includes(key)), `使わない語：${key}`)
    if (Array.isArray(value)) assert.ok(getWord(value[1]), `${key} の行き先 ${value[1]} が辞書にない`)
  }
})

test('全21題を①語句〜④和訳の4つの段で描くと、どの段でも英文のまとまりがすべて出て、日本語の指示はそのまま残る', () => {
  for (const exercise of themes) {
    const exam = WRITING_THEME_EXAMS[exercise.id]
    const count = writingExamReading(exercise.id).length
    const asks = exam.blocks.filter((block) => block.t === 'ask' && /[ぁ-ん]/u.test(block.text))
    for (const view of ['words', 'literal', 'svoc', 'japanese']) {
      const html = renderToStaticMarkup(h(WritingExamLayered, { exerciseId: exercise.id, exam, view }))
      assert.equal((html.match(/data-reading-sentence="/gu) ?? []).length, count, `${exercise.id} ${view}: まとまりの数`)
      for (const ask of asks) assert.ok(html.includes(ask.text.slice(0, 12)), `${exercise.id} ${view}: 日本語の指示が消えた`)
    }
    // ③文型は、文になっているまとまりに入れ子の線、文でないまとまりに直訳だけ。
    const svoc = renderToStaticMarkup(h(WritingExamLayered, { exerciseId: exercise.id, exam, view: 'svoc' }))
    assert.equal((svoc.match(/data-reading-svoc/gu) ?? []).length, count, `${exercise.id}: ③の数`)
    // ①④は問題冊子の下線の印（下線部③・〰〰線部）を残す。
    const marks = (exam.blocks.flatMap((block) => [block.text, ...(block.paras ?? []), ...(block.lines ?? []).map((line) => line[1])]).join(' ').match(/\[\[/gu) ?? []).length
    for (const view of ['words', 'japanese']) {
      const html = renderToStaticMarkup(h(WritingExamLayered, { exerciseId: exercise.id, exam, view }))
      assert.equal((html.match(/data-writing-exam-mark=/gu) ?? []).length, marks, `${exercise.id} ${view}: 下線の印`)
    }
  }
})

test('はじめの画面は5段（⑤に設問の指示と構成の選択）、組み立ての途中は①〜④だけを切り替える', () => {
  const play = read('src/screens/WritingPlay.jsx')
  assert.match(play, /const WRITING_EXAM_STEPS = Object\.freeze\(\['words', 'literal', 'svoc', 'japanese', 'check'\]\)/u)
  assert.match(play, /const WRITING_EXAM_TEXT_STEPS = Object\.freeze\(\['words', 'literal', 'svoc', 'japanese'\]\)/u)
  const briefing = play.slice(play.indexOf('function WritingThemeBriefing'), play.indexOf('function WritingExamMidway'))
  assert.match(briefing, /stepIds=\{WRITING_EXAM_STEPS\}/u)
  assert.match(briefing, /prep=\{null\}/u)
  assert.match(briefing, /data-writing-plans/u)
  const midway = play.slice(play.indexOf('function WritingExamMidway'), play.indexOf('// 候補に見せる書き出し'))
  assert.match(midway, /readingStepsOf\(WRITING_EXAM_TEXT_STEPS\)/u)
  assert.match(midway, /useHorizontalSwipe/u)
  assert.doesNotMatch(midway, /plans|onChoosePlan/u)
  // 段の部品は、使う段だけを渡すと①から番号を振り直す。
  const steps = read('src/components/ReadingSteps.jsx')
  assert.match(steps, /export const readingStepsOf/u)
})
