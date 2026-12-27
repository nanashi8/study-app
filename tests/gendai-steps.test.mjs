// 現代文の本文の画面の4段（requests/2026-12-18-gendai-reading-structure.json）。
// 利用者「現代文についても、読解のルールと図形を駆使した読解方法を、英語長文のコンテンツのような構成で作りなさい」、
// 確認への答え「4段にまとめる」（①準備 ②本文（語句と記号を重ねる）③構造（図解と要旨）④問題）。
// 2026-12-26 に、②本文は何も書きこんでいない問題文、記号を書きこんだ本文は③構造に移した（requests/2026-12-26-gendai-plain-text-structure.json）。
// 全28本×4段をサーバー描画で描き、段ごとの中身がそろうかを確かめる（画面の崩れは gendai-screens・gendai-marks-dock がブラウザで見る）。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GENDAI_PASSAGES, gendaiParagraphs, gendaiQuestionId } from '../src/data/gendai/index.js'
import { gendaiLogicFor } from '../src/lib/gendaiLogic.js'
import { count, renderLesson, startGendaiSsr, stopGendaiSsr } from './gendai-ssr.mjs'

before(startGendaiSsr)
after(stopGendaiSsr)

const STEPS = [['prep', '準備'], ['words', '本文'], ['svoc', '構造'], ['check', '問題']]

test('全28本×4段：段の切り替えは ①準備 ②本文 ③構造 ④問題 の4つで、段ごとの中身だけを出す', () => {
  assert.equal(GENDAI_PASSAGES.length, 28)
  let rendered = 0
  for (const passage of GENDAI_PASSAGES) {
    for (const [step] of STEPS) {
      const html = renderLesson(passage.id, step)
      const where = `${passage.id} ${step}`
      // 段の切り替え：4つ、番号は①から、名前は現代文のもの、いまの段が選ばれている。
      assert.equal(count(html, 'data-reading-step-tab='), 4, `${where}: 段の数`)
      for (const [id, label] of STEPS) {
        assert.match(html, new RegExp(`data-reading-step-tab="${id}"[^>]*>.*?<span[^>]*>[①-④]</span><span[^>]*>${label}</span>`, 'u'), `${where}: ${label}`)
      }
      assert.match(html, new RegExp(`aria-selected="true"[^>]*data-reading-step-tab="${step}"`, 'u'), `${where}: 選ばれた段`)
      // 英語の④文型の目印の出し入れは出さない（現代文は下部の枠の「記号」の欄）。
      assert.equal(count(html, 'data-discourse-mark-toggle='), 0, `${where}: 英語の目印の切り替え`)
      const shown = {
        prep: count(html, 'data-gendai-prep-guide='),
        words: count(html, 'data-gendai-plain-text'),
        svoc: count(html, 'data-gendai-structure='),
        check: count(html, 'data-gendai-step-check'),
      }
      for (const [id] of STEPS) assert.equal(shown[id], id === step ? 1 : 0, `${where}: ${id} の中身`)
      rendered += 1
    }
  }
  assert.equal(rendered, 112)
})

test('②本文に全文・全段落、③構造に全まとまりと最後の要旨、④問題に全問を出す（全28本）', () => {
  let sentences = 0
  let questions = 0
  let blocks = 0
  for (const passage of GENDAI_PASSAGES) {
    const words = renderLesson(passage.id, 'words')
    assert.equal(count(words, 'data-gendai-sentence='), passage.sentences.length, `${passage.id}: 文の数`)
    assert.equal(count(words, 'data-reading-paragraph'), gendaiParagraphs(passage).length, `${passage.id}: 段落の数`)
    sentences += passage.sentences.length

    const structure = renderLesson(passage.id, 'svoc')
    const logic = gendaiLogicFor(passage)
    assert.equal(count(structure, 'data-gendai-structure-block='), logic.blocks.length, `${passage.id}: まとまりの数`)
    assert.equal(count(structure, 'data-gendai-gist='), 1, `${passage.id}: 要旨`)
    assert.ok(structure.lastIndexOf('data-gendai-gist=') > structure.lastIndexOf('data-gendai-structure-block='), `${passage.id}: 要旨はまとまりの後（最後）`)
    blocks += logic.blocks.length

    const check = renderLesson(passage.id, 'check')
    for (const lesson of passage.lessons) {
      assert.equal(count(check, `data-gendai-question="${gendaiQuestionId(passage, lesson)}"`), 1, `${passage.id}: ${gendaiQuestionId(passage, lesson)}`)
    }
    questions += passage.lessons.length
  }
  assert.equal(sentences, 1419)
  assert.equal(questions, 131)
  assert.ok(blocks >= 28 * 3, `まとまり ${blocks}`)
})

test('本文の画面は英語の長文と同じ段の部品で、払う操作と画面下部の枠の「段」で切り替える', () => {
  const screen = readFileSync(new URL('../src/screens/GendaiLesson.jsx', import.meta.url), 'utf8')
  assert.match(screen, /<ReadingSteps[\s\S]*stepIds=\{GENDAI_STEP_IDS\}[\s\S]*stepLabels=\{GENDAI_STEP_LABELS\}/u)
  assert.match(screen, /GENDAI_STEP_IDS = Object\.freeze\(\['prep', 'words', 'svoc', 'check'\]\)/u)
  assert.match(screen, /useScreenParam\('readingView', readGendaiStep\)/u)
})
