// 英語の長文の③（SVOC＋直訳）の段のキーポイント（requests/2026-12-07-reading-layered-views.json の keypoints-all-sentences）。
// 全98本・全2,753文の判断の台帳があり、1本につき特に読み違えやすい数文に、ルールとその文での当てはめ方を載せていることを確かめる。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { READING_KEYPOINTS, readingKeypointFor } from '../src/data/reading-keypoints.js'
import { READING_RULES } from '../src/data/reading-rules.js'
import { englishReadingSentences } from '../scripts/lib/english-reading-sentences.mjs'

const REVIEW = new URL('../scripts/data/reading-keypoint-review.tsv', import.meta.url)
const DECISIONS = new Set(['載せる', 'その本のより読み違えやすい文を選んだ', '読み違えやすい形なし'])
// 5級・4級の受験長文と基礎長文は 0〜1文（読解の要点のため、2026-12-18 から全本に1文以上ある。全本1文以上は tests/reading-key-points.test.mjs）。
const EASY = /^(?:p_[54]_|br[54]_)/

function reviewRows() {
  const [header, ...lines] = fs.readFileSync(REVIEW, 'utf8').trimEnd().split('\n')
  assert.equal(header, '本\t文\t読み違えやすい形\t判断')
  return lines.map((line) => {
    const [id, number, cue, decision] = line.split('\t')
    return { id, number: Number(number), cue, decision }
  })
}

test('全98本・全2,753文に、キーポイントを載せるかの判断がある', () => {
  const all = englishReadingSentences()
  const rows = reviewRows()
  // 2026-12-15、名作に『ヘンリー・ライクロフトの私記』（83文）を足して 99本・2,836文（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(Object.keys(all).length, 98 + 1 + 4)
  assert.equal(rows.length, 2753 + 83 + 109)
  const expected = Object.entries(all).flatMap(([id, list]) => list.map((_, index) => `${id}#${index + 1}`))
  assert.deepEqual(rows.map((row) => `${row.id}#${row.number}`), expected)
  for (const row of rows) {
    const where = `${row.id}#${row.number}`
    assert.ok(DECISIONS.has(row.decision), `${where}：判断 ${row.decision}`)
    const en = all[row.id][row.number - 1]
    assert.equal(Boolean(READING_KEYPOINTS[en]), row.decision === '載せる', `${where}：台帳とキーポイントが合わない`)
    if (row.decision === 'その本のより読み違えやすい文を選んだ') assert.ok(row.cue, `${where}：外した候補に形がない`)
  }
})

test('キーポイントは本文の文に付き、ルールと当てはめ方を持つ', () => {
  const all = englishReadingSentences()
  const where = new Map()
  for (const [id, list] of Object.entries(all)) for (const en of list) where.set(en, id)
  const ruleIds = new Set(READING_RULES.map((rule) => rule.id))
  for (const [en, point] of Object.entries(READING_KEYPOINTS)) {
    assert.ok(where.has(en), `本文にない文：${en}`)
    assert.ok(ruleIds.has(point.rule), `ないルール ${point.rule}：${en}`)
    assert.ok(point.text.length >= 30, `当てはめ方が短い：${en}`)
    assert.doesNotMatch(point.text, /[A-Za-z]{2,}\s*$/u, `当てはめ方が英語で終わる：${en}`)
    assert.equal(readingKeypointFor({ en })?.rule, point.rule)
  }
  assert.equal(readingKeypointFor({ en: 'This sentence is not in any passage.' }), null)
})

test('1本につき特に読み違えやすい数文（10文に1〜2文、5級・4級は0〜1文）', () => {
  const all = englishReadingSentences()
  const problems = []
  for (const [id, list] of Object.entries(all)) {
    const count = list.filter((en) => READING_KEYPOINTS[en]).length
    const max = EASY.test(id) ? 1 : Math.max(1, Math.ceil(list.length / 5))
    const min = EASY.test(id) ? 0 : 1
    if (count < min || count > max) problems.push(`${id}：${list.length}文に${count}文（${min}〜${max}）`)
  }
  assert.deepEqual(problems, [])
  // 2026-12-15、ライクロフトの私記の83文のうち読み違えやすい14文に載せた（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-18、読解の要点のため、キーポイントが1つもなかった5級・4級の21本に1文ずつ足した（requests/2026-12-18-reading-key-points.json）。
  assert.equal(Object.keys(READING_KEYPOINTS).length, 291 + 14 + 21 + 8)
})
