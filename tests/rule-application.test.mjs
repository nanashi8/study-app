// 長文読解ルールを本文に当てはめるとどう読み解けるか（requests/2026-12-16-rule-application-references.json）。
//   ・30ルールすべてのカードに「本文で使うと」：実際の長文の英文そのまま・手順1〜3を当てはめた結果・読み取れたこと
//   段落ごとの通し解説は tests/passage-walkthrough.test.mjs。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { READING_RULES } from '../src/data/reading-rules.js'
import { READING_RULE_APPLICATIONS } from '../src/data/reading-rule-applications.js'
import { getPassage } from '../src/data/passages.js'

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')

test('30ルールすべてに、実際の長文で手順を当てはめた「本文で使うと」がある', () => {
  assert.equal(READING_RULES.length, 30)
  assert.deepEqual(Object.keys(READING_RULE_APPLICATIONS).sort(), READING_RULES.map((rule) => rule.id).sort())
  for (const rule of READING_RULES) {
    const use = READING_RULE_APPLICATIONS[rule.id]
    const passage = getPassage(use.passage)
    assert.ok(passage, `${rule.id}: 長文 ${use.passage} がない`)
    assert.equal(use.title, passage.titleJa, `${rule.id}: 題がちがう`)
    assert.ok(passage.sentences.some((sentence) => sentence.en === use.en), `${rule.id}: 英文が本文にない`)
    assert.equal(use.steps.length, rule.steps.length, `${rule.id}: 手順の数と当てはめの数がちがう`)
    assert.ok(use.steps.every((step) => step.length >= 12), `${rule.id}: 当てはめが短すぎる`)
    assert.ok(use.found.length >= 20, `${rule.id}: 読み取れたことが短すぎる`)
    assert.ok(use.at, `${rule.id}: 何文目かがない`)
  }
})

test('ルールのカードは、全文の形と畳んだ形の両方で「本文で使うと」を出す', () => {
  const card = read('src/components/ReadingRuleCard.jsx')
  assert.match(card, /export function ReadingRuleApplication\(/)
  assert.match(card, /\{'本文で使うと'\}/)
  assert.match(card, /<ReadingRuleApplication ruleId=\{rule\.id\} compact className="mt-2" \/>/)
  assert.match(card, /<ReadingRuleApplication ruleId=\{rule\.id\} className="mt-3" \/>/)
})
