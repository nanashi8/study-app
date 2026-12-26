// 国語（現代文）の①準備と読解の要点のページに出す、◇の付く問いの読み方（requests/2026-12-26-gendai-question-guide.json）。
// 全23本の2画面をサーバー描画で描き、◇の台帳の3種類の全部に、図形つきの例文・見分け方・読み方がそろうかを確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js'
import { GENDAI_QUESTION_GUIDE } from '../src/data/gendai/key-points.js'
import { GENDAI_QUESTION_USES } from '../src/data/gendai/question-marks.js'
import { count, renderKeyPoints, renderLesson, startGendaiSsr, stopGendaiSsr } from './gendai-ssr.mjs'

before(startGendaiSsr)
after(stopGendaiSsr)

const GUIDE = GENDAI_QUESTION_GUIDE

test('説明の種類は◇の台帳の3つと同じで、例文は「か」1つに◇が付く書き下ろし', () => {
  assert.deepEqual(GUIDE.kinds.map((kind) => kind.id), Object.keys(GENDAI_QUESTION_USES))
  const texts = GENDAI_PASSAGES.map((passage) => passage.sentences.map((sentence) => sentence.text).join(''))
  for (const kind of GUIDE.kinds) {
    assert.equal(kind.example.split('◇{か}').length, 2, kind.id)
    assert.ok(kind.find && kind.read, kind.id)
    const plain = kind.example.replace('◇{か}', 'か')
    assert.ok(texts.every((text) => !text.includes(plain)), `${kind.id}: 本文の文を①準備に出さない`)
  }
})

test('全23本の①準備と読解の要点に、◇の読み方が1回ずつ、3種類とも図形つきで出る', () => {
  assert.equal(GENDAI_PASSAGES.length, 23)
  for (const passage of GENDAI_PASSAGES) {
    for (const [name, html] of [['準備', renderLesson(passage.id, 'prep')], ['要点', renderKeyPoints(passage.id)]]) {
      const where = `${passage.id} ${name}`
      assert.equal(count(html, 'data-gendai-question-guide="3"'), 1, where)
      const section = html.slice(html.indexOf('data-gendai-question-guide="3"')).split('</section>')[0]
      for (const kind of GUIDE.kinds) {
        const item = section.split(`data-gendai-question-guide-kind="${kind.id}"`)[1]?.split('</li>')[0] ?? ''
        assert.ok(item.includes(GENDAI_QUESTION_USES[kind.id]), `${where} ${kind.id}: 名前`)
        assert.equal(count(item, 'data-dm-shape="question"'), 1, `${where} ${kind.id}: 例文の◇`)
        assert.ok(item.includes(kind.find) && item.includes(kind.read), `${where} ${kind.id}: 見分け方と読み方`)
      }
      assert.ok(section.includes(GUIDE.question), `${where}: 設問での使い方`)
    }
    for (const step of ['words', 'svoc', 'check']) {
      assert.equal(count(renderLesson(passage.id, step), 'data-gendai-question-guide='), 0, `${passage.id} ${step}: ①準備だけに出す`)
    }
  }
})
