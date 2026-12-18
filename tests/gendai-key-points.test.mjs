// 現代文の読解の要点のページ（requests/2026-12-18-gendai-reading-structure.json。確認への答え「両方作る」）。
// 英語の長文の読解の要点と同じく、これから読む人のための道具だけを置き、本文の中身（本文の文・要旨・答え）は出さない。全23本。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js'
import { GENDAI_BEFORE_READING } from '../src/data/gendai/key-points.js'
import { GENDAI_FIGURE_MARKS } from '../src/data/gendai/rule-figures.js'
import { gendaiGistOf } from '../src/lib/gendaiLogic.js'
import { count, renderKeyPoints, renderLesson, startGendaiSsr, stopGendaiSsr, textOf } from './gendai-ssr.mjs'

before(startGendaiSsr)
after(stopGendaiSsr)

test('全23本：読む前に決めること・読み方の型・まとまりの分け方・この本文の読解ルール（図つき）・記号と印の見方・本文を読む', () => {
  assert.deepEqual(Object.keys(GENDAI_BEFORE_READING).sort(), GENDAI_PASSAGES.map((passage) => passage.id).sort())
  for (const passage of GENDAI_PASSAGES) {
    const html = renderKeyPoints(passage.id)
    const rules = [...new Set(passage.lessons.map((lesson) => lesson.rule))]
    assert.equal(count(html, `data-gendai-key-points="${passage.id}"`), 1)
    assert.equal(count(html, 'data-gendai-before-reading'), 1, passage.id)
    assert.equal(count(html, `data-gendai-type-guide="${passage.kind}"`), 1, passage.id)
    assert.equal(count(html, 'data-gendai-block-guide'), 1, passage.id)
    assert.equal(count(html, `data-gendai-prep-rules="${rules.length}"`), 1, passage.id)
    for (const rule of rules) {
      assert.equal(count(html, `data-gendai-rule="${rule}"`), 1, `${passage.id}: ${rule}`)
      assert.equal(count(html, `data-gendai-rule-figure="${rule}"`), 1, `${passage.id}: ${rule} の図`)
    }
    assert.equal(count(html, 'data-gendai-mark-guide-item='), Object.keys(GENDAI_FIGURE_MARKS).length, passage.id)
    assert.equal(count(html, 'data-gendai-key-points-read'), 1, passage.id)
    // ①準備も同じ中身。
    const prep = renderLesson(passage.id, 'prep')
    assert.equal(count(prep, `data-gendai-prep-guide="${passage.id}"`), 1)
    assert.equal(count(prep, 'data-gendai-before-reading'), 1)
  }
})

test('中身をばらさない：本文の文（10字以上の切れはし）・要旨・空欄と抜き出しの答え・正解の選択肢を、要点にも①準備にも出さない', () => {
  for (const passage of GENDAI_PASSAGES) {
    for (const html of [renderKeyPoints(passage.id), renderLesson(passage.id, 'prep')]) {
      // 題名（画面の見出し）は除いて照らす（お知らせの本文は第1文が題名と同じ）。
      const page = textOf(html).replace(/\s/gu, '').replaceAll(passage.title.replace(/\s/gu, ''), '')
      const leaks = []
      for (const sentence of passage.sentences) {
        const text = sentence.text.replace(/\s/gu, '')
        for (let at = 0; at + 10 <= text.length; at += 1) {
          if (page.includes(text.slice(at, at + 10))) {
            leaks.push(text.slice(at, at + 10))
            break
          }
        }
      }
      const gist = gendaiGistOf(passage).text
      if (page.includes(gist.slice(0, 20))) leaks.push('要旨')
      // 答えが「しかし」のような接続語1つのときは、どの本文にも共通の読み方の説明に出るので数えない（4字以上で照らす）。
      for (const blank of passage.blanks ?? []) if (blank.text.length >= 4 && page.includes(blank.text)) leaks.push(`空欄 ${blank.text}`)
      for (const lesson of passage.lessons) {
        const answer = (lesson.type === 'extract' ? lesson.answerText : lesson.choices[lesson.answer][0]).replace(/\s/gu, '')
        if (answer.length >= 4 && page.includes(answer)) leaks.push(`答え ${answer}`)
      }
      assert.deepEqual(leaks, [], passage.id)
    }
  }
})

test('要点の画面は登録され、一覧のカードの［要点の確認］から本文ごとに開く', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  assert.match(app, /gendaiKeyPoints: GendaiKeyPointsScreen/u)
  const home = readFileSync(new URL('../src/screens/GendaiHome.jsx', import.meta.url), 'utf8')
  assert.match(home, /navigate\('gendaiKeyPoints', \{ passageId: passage\.id \}\)/u)
})
