// 英語の長文の指示語・代名詞が指す中身（requests/2026-12-16-rule-application-references.json）。
//   ・英語の長文99本の指示語・代名詞（it・they・this・that・one・he・she など、短縮形も）すべてに、人が決めた中身か外す理由がある
//   ・台帳と表 src/data/reading-references.js が今の本文と合う（英文が変わったら読み直しで止める）
//   ・②語句の段で押した語の真下の意味に「（＝中身）」を足す
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { referenceProblems } from '../scripts/reading-references.mjs'
import { readingReferenceFor, withReference } from '../src/data/reading-references.js'

test('英語の長文99本の指示語・代名詞すべてに、指す中身か外す理由が決まっている', () => {
  const { problems, targets, decisions, table } = referenceProblems()
  assert.deepEqual(problems, [])
  // 2026-12-16 に数えた候補。本文を足す・変えると動く（scripts/reading-references.mjs --left で読む語を書き出す）。
  assert.equal(targets.length, 3151 + 144)
  assert.equal(new Set(targets.map((target) => target.id)).size, 96 + 4, '候補のある長文（99本のうち3本は候補なし）')
  let referred = 0
  let excluded = 0
  for (const { decision } of decisions.values()) {
    if (decision.startsWith('外:')) {
      excluded += 1
      assert.match(decision, /^外:.{6,}/u, `外す理由が短い：${decision}`)
    } else {
      referred += 1
      assert.ok(decision.length <= 60, `中身が長すぎる：${decision}`)
    }
  }
  assert.equal(referred + excluded, 3151 + 144)
  assert.equal(Object.values(table).reduce((sum, rows) => sum + Object.values(rows).reduce((n, row) => n + Object.keys(row).length, 0), 0), referred)
})

test('押した語の真下の意味に「（＝中身）」を足す', () => {
  // 準2級「学校の『スマホなしの1時間』」第11文の This と、第22文の It
  assert.equal(readingReferenceFor('p_pre2_phone_free_focus', 10, [0]), '比べる組を4週間の試しが終わるまで明かさなかったこと')
  assert.equal(readingReferenceFor('p_pre2_phone_free_focus', 21, [0]), 'その学校')
  assert.equal(readingReferenceFor('p_pre2_phone_free_focus', 0, [0]), '')
  assert.equal(withReference('それは', 'その学校'), 'それは（＝その学校）')
  assert.equal(withReference('それは', ''), 'それは')
  const layered = readFileSync(new URL('../src/components/LayeredReadingText.jsx', import.meta.url), 'utf8')
  assert.match(layered, /entry\.gloss = withReference\(entry\.gloss, readingReferenceFor\(contextId, index, entry\.indices\)\)/)
})
