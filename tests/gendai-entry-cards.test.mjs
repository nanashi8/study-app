// 現代文の一覧のカードを英語の長文の一覧と同じ形に（requests/2026-12-18-gendai-reading-structure.json。確認への答え「両方作る」）。
// 題名・文章の種類・字数・［要点の確認］［本文を読む］。高校入試・大学入試の両コースの全23本。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { GENDAI_COURSES, GENDAI_KINDS, GENDAI_PASSAGES, gendaiPassagesForCourse, gendaiTotalCharCount } from '../src/data/gendai/index.js'
import { count, renderHome, startGendaiSsr, stopGendaiSsr, textOf } from './gendai-ssr.mjs'

before(startGendaiSsr)
after(stopGendaiSsr)

test('両コースの全23本のカードに、題名・文章の種類・字数と、要点の確認・本文を読むの2つのボタンがある', () => {
  let cards = 0
  for (const course of GENDAI_COURSES) {
    const html = renderHome(course.id)
    const passages = gendaiPassagesForCourse(course.id)
    assert.equal(count(html, 'data-gendai-entry-buttons'), passages.length, course.id)
    for (const passage of passages) {
      const card = html.slice(html.indexOf(`data-gendai-passage="${passage.id}"`))
      const end = card.indexOf('data-gendai-passage=', 30)
      const body = end > 0 ? card.slice(0, end) : card
      assert.ok(textOf(body).includes(passage.title), `${passage.id}: 題名`)
      assert.ok(body.includes(`data-gendai-genre="${passage.kind}"`) && textOf(body).includes(GENDAI_KINDS[passage.kind]), `${passage.id}: 文章の種類`)
      assert.ok(body.includes(`data-gendai-char-count="${gendaiTotalCharCount(passage)}"`), `${passage.id}: 字数`)
      assert.ok(body.includes(`aria-label="${passage.title}の要点を確認する"`), `${passage.id}: 要点の確認`)
      assert.ok(body.includes(`aria-label="${passage.title}の本文を読む"`), `${passage.id}: 本文を読む`)
      assert.ok(body.includes(`data-gendai-key-points-open="${passage.id}"`) && body.includes(`data-gendai-start="${passage.id}"`), passage.id)
      cards += 1
    }
  }
  assert.equal(cards, GENDAI_PASSAGES.length)
  assert.equal(cards, 23)
})
