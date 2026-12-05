import test from 'node:test'
import assert from 'node:assert/strict'

import { GENDAI_PASSAGES, GENDAI_QUESTION_IDS, GENDAI_RULES, gendaiLessonsForRule } from '../src/data/gendai/index.js'
import { contentProblems } from '../scripts/checks/gendai-reading.mjs'

// 現代文の読解問題：全ルールを本文を使った問題で学ぶ（requests/2026-12-04-gendai-reading.json の every-rule-practiced）。
// 2026-12-05、高校入試・大学入試の2コースに分け、入試の型の本文13本・73問を足した（requests/2026-12-05-gendai-exam-courses.json）。

test('本文23本・103問で、全35ルールを1回以上学べる', () => {
  assert.equal(GENDAI_PASSAGES.length, 23)
  assert.equal(GENDAI_QUESTION_IDS.length, 103)
  assert.equal(new Set(GENDAI_QUESTION_IDS).size, 103)
  for (const rule of GENDAI_RULES) assert.ok(gendaiLessonsForRule(rule.id).length >= 1, rule.id)
})

test('評論（文化論・文明論・古典を引く文章をふくむ）・小説・随筆・実用的な文章がそろい、どの問題も使う文・解説・コースの数の選択肢と説明（抜き出しは本文にある答え）・正解を持ち、引く言葉が本文・資料にある', () => {
  assert.deepEqual(contentProblems(), [])
})
