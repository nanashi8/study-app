import test from 'node:test'
import assert from 'node:assert/strict'

import { GENDAI_PASSAGES, GENDAI_RULES, GENDAI_RULE_PHASES, getGendaiPassage } from '../src/data/gendai/index.js'
import { readReview, reviewProblems } from '../scripts/checks/gendai-content-review.mjs'

// 現代文アプリの全教材を人が読んで確かめた台帳（requests/2026-12-06-gendai-content-audit.json）。
// 教材を変えたら、変えた項目を読み直して `node scripts/checks/gendai-content-review.mjs --stamp` で指紋を押し直す。

test('段階・ルール・本文・問題の全項目を読んだ記録があり、読んだときから中身が変わっていない', () => {
  const review = readReview()
  assert.equal(review.phases.length, GENDAI_RULE_PHASES.length)
  assert.equal(review.rules.length, GENDAI_RULES.length)
  assert.equal(review.passages.length, GENDAI_PASSAGES.length)
  assert.equal(review.questions.length, GENDAI_PASSAGES.reduce((sum, passage) => sum + passage.lessons.length, 0))
  assert.deepEqual([review.phases.length, review.rules.length, review.passages.length, review.questions.length], [7, 35, 23, 103])
  assert.deepEqual(reviewProblems(review), [])
})

test('2026-12-06 の監査で直した誤りが、元にもどっていない', () => {
  const text = (id) => getGendaiPassage(id).sentences.map((sentence) => sentence.text).join('')
  const notes = (id) => JSON.stringify(getGendaiPassage(id).lessons)
  // 問いをはさまずに「たしかに…。」→「しかし、…」とつながる。
  assert.match(text('gd_ib_naosu'), /どんな意味があるのだろうか。たしかに、手間をかけずに買いかえるほうが、むだのない選び方に見える。しかし、/)
  // 「かたす」は東京でも使うので、通じなかった進学先は関西。
  assert.ok(text('gd_ib_hougen').includes('関西の大学に進んで初めて'))
  assert.ok(!text('gd_ct_mitate').includes('たとえば、ある国の人々'))
  assert.ok(!text('gd_ct_tokei').includes('窓の外では'))
  // 本文の前の説明が全部の資料を挙げ、最初の文の指示語に指す内容がある。
  assert.ok(getGendaiPassage('gd_ct_toshokan').lead.includes('【表1】〜【表3】'))
  assert.ok(getGendaiPassage('gd_ct_toshokan').lead.includes('【資料】'))
  assert.ok(!text('gd_ct_toshokan').includes('私がこのことに関心'))
  // キャップとラベルは4月から変わることが「変わらないこと」の節でも分かる。
  assert.ok(text('gd_ct_gomi').includes('ただし、キャップとラベルは外して、4月からは「プラスチック資源」に出してください。'))
  assert.ok(!text('gd_ct_gomi').includes('これらは、電池を取り外してから'))
  // 本文と合わなかった選択肢の説明。
  assert.ok(!notes('gd_ib_kanna').includes('小さいころの思い出は出てきません'))
  assert.ok(!notes('gd_ct_ame').includes('祖母が亡くなったことも'))
  assert.ok(!notes('gd_pv_wakaru').includes('「この二つ」は前半'))
  assert.ok(!notes('gd_failure').includes('すぐ後の第13・14文の主張'))
})
