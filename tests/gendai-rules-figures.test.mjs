// 現代文の読解ルールの全35件に、図形（記号・論理の印・構造図）での使い方を置く（requests/2026-12-18-gendai-reading-structure.json）。
// 英語の長文のルールのカード（図で確認）と同じ組み立てで、どの印を使い、どう読み、どの順にたどるか。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GENDAI_PASSAGES, GENDAI_RULES } from '../src/data/gendai/index.js'
import { GENDAI_FIGURE_MARKS, GENDAI_RULE_FIGURES } from '../src/data/gendai/rule-figures.js'
import { count, renderKeyPoints, startGendaiSsr, stopGendaiSsr } from './gendai-ssr.mjs'

before(startGendaiSsr)
after(stopGendaiSsr)

test('全35ルールに、使う印・図での読み方・手順の図がある', () => {
  assert.equal(GENDAI_RULES.length, 35)
  assert.deepEqual(Object.keys(GENDAI_RULE_FIGURES).sort(), GENDAI_RULES.map((rule) => rule.id).sort())
  const used = new Set()
  for (const rule of GENDAI_RULES) {
    const figure = GENDAI_RULE_FIGURES[rule.id]
    assert.ok(figure.marks.length >= 1, rule.id)
    for (const mark of figure.marks) {
      assert.ok(GENDAI_FIGURE_MARKS[mark], `${rule.id}: 印 ${mark}`)
      used.add(mark)
    }
    assert.ok(figure.how.length >= 30, `${rule.id}: 読み方`)
    assert.ok(figure.flow.length >= 2 && figure.flow.length <= 4, `${rule.id}: 手順の図`)
    // 心情の根拠の印は、小説・随筆で使うルールだけ。
    if (figure.marks.includes('evidence')) assert.ok(rule.kinds.includes('novel') || rule.kinds.includes('essay'), `${rule.id}: 心情の根拠`)
  }
  // 13種類の印のどれも、どこかのルールで使い方を示す。
  assert.deepEqual([...used].sort(), Object.keys(GENDAI_FIGURE_MARKS).sort())
})

test('ルールのカードは、答え合わせの中の短い形でも、ルールの一覧の形でも、図を出す', () => {
  const card = readFileSync(new URL('../src/components/GendaiRuleCard.jsx', import.meta.url), 'utf8')
  assert.match(card, /<GendaiRuleFigure ruleId=\{rule\.id\} compact=\{compact\} \/>/u)
  // 要点のページ（全23本）で、使うルールの図が全部出る。
  const shown = new Set()
  for (const passage of GENDAI_PASSAGES) {
    const html = renderKeyPoints(passage.id)
    for (const match of html.matchAll(/data-gendai-rule-figure="([^"]+)"/gu)) shown.add(match[1])
    assert.ok(count(html, 'data-gendai-rule-flow') >= 1, passage.id)
  }
  const usedRules = new Set(GENDAI_PASSAGES.flatMap((passage) => passage.lessons.map((lesson) => lesson.rule)))
  assert.deepEqual([...shown].sort(), [...usedRules].sort())
})
