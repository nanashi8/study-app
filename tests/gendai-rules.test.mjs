import test from 'node:test'
import assert from 'node:assert/strict'

import { GENDAI_RULES, GENDAI_RULE_PHASES } from '../src/data/gendai/index.js'
import { objectiveProblems, readSheetMap, ruleProblems, sheetMapProblems } from '../scripts/checks/gendai-reading.mjs'

// 現代文の読み方：利用者の表（現代文のシート）の全34行を、整理し直したルールのどれかにまとめる
// （requests/2026-12-04-gendai-reading.json の rules-cover-sheet）。

test('表の「現代文」シートの全34行（C2〜C35）が、どれかのルールに入っていて、捨てた行がない', () => {
  const map = readSheetMap()
  assert.equal(map.rows.length, 34)
  assert.deepEqual(sheetMapProblems(), [])
})

test('ルールは28で、6つの段階に分かれ、どれも名前・要点・手順3つ・作例・注意・文章の種類を持ち、使う合図の欄や読み手の感じ方を手がかりにする言い方を持たない', () => {
  assert.equal(GENDAI_RULES.length, 28)
  assert.deepEqual(GENDAI_RULE_PHASES.map((phase) => phase.id), ['stance', 'structure', 'links', 'feelings', 'choose', 'write'])
  assert.deepEqual(ruleProblems(), [])
})

test('客観的に読む：使う合図の欄がなく、ルールの手順・作例と正解の選択肢が読み手の感じ方を手がかりにしない', () => {
  for (const rule of GENDAI_RULES) assert.equal('signal' in rule, false, rule.id)
  assert.deepEqual(objectiveProblems(), [])
})
