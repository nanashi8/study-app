import test from 'node:test'
import assert from 'node:assert/strict'

import { GENDAI_PASSAGES, GENDAI_QUESTION_IDS, GENDAI_RULES, gendaiLessonsForRule } from '../src/data/gendai/index.js'
import { contentProblems } from '../scripts/checks/gendai-reading.mjs'

// 現代文の読解問題：全ルールを本文を使った4択の問題で学ぶ（requests/2026-12-04-gendai-reading.json の every-rule-practiced）。

test('本文10本・各3問の30問で、全28ルールを1回以上学べる', () => {
  assert.equal(GENDAI_PASSAGES.length, 10)
  assert.equal(GENDAI_QUESTION_IDS.length, 30)
  assert.equal(new Set(GENDAI_QUESTION_IDS).size, 30)
  for (const rule of GENDAI_RULES) assert.ok(gendaiLessonsForRule(rule.id).length >= 1, rule.id)
})

test('評論（文化論・文明論・古典を引く文章をふくむ）・小説・随筆がそろい、どの問題も使う文・解説・4つの選択肢と説明・正解を持ち、引く言葉が本文にある', () => {
  assert.deepEqual(contentProblems(), [])
})
