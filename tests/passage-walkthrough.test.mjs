// 英語の長文の段落ごとの通し解説（requests/2026-12-16-rule-application-references.json）。
//   ・段落解説のある英語の長文99本・775段落のすべてに、当てはめたルールと分かったことがある
//   ・トピックセンテンス（中心文）に触れるときは、中心文の台帳（docs/audits/key-sentences-ledger.json）の番号と合う
//   ・段落解説の欄（4つの画面で共通の ParagraphGuideNote）に「当てはめたルール」「分かったこと」を出す
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { READING_PARAGRAPH_GUIDES } from '../src/data/reading-paragraph-guides.js'
import { READING_PARAGRAPH_APPLICATIONS } from '../src/data/reading-paragraph-applications.js'
import { READING_RULES_BY_ID } from '../src/data/reading-rules.js'
import { englishReadingSentences } from '../scripts/lib/english-reading-sentences.mjs'

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')

test('英語の長文99本・775段落すべてに、当てはめたルールと分かったことがある', () => {
  const texts = englishReadingSentences()
  assert.deepEqual(Object.keys(READING_PARAGRAPH_GUIDES).sort(), Object.keys(texts).sort())
  assert.deepEqual(Object.keys(READING_PARAGRAPH_APPLICATIONS).sort(), Object.keys(READING_PARAGRAPH_GUIDES).sort())
  let paragraphs = 0
  const used = new Set()
  for (const [id, guides] of Object.entries(READING_PARAGRAPH_GUIDES)) {
    assert.equal(READING_PARAGRAPH_APPLICATIONS[id].length, guides.length, `${id}: 段落の数が合わない`)
    guides.forEach((guide, index) => {
      paragraphs += 1
      assert.equal(guide.applied?.length, 1, `${id} P${index + 1}: 当てはめがない`)
      const [{ rule, found }] = guide.applied
      assert.ok(READING_RULES_BY_ID[rule], `${id} P${index + 1}: ルール ${rule} がない`)
      assert.ok(found.length >= 20, `${id} P${index + 1}: 分かったことが短い`)
      used.add(rule)
    })
  }
  assert.equal(paragraphs, 775 + 21)
  // 当てはめに使ったルールは21種類（2026-12-16）。文の中の形を読むルール（主節の骨組み・名詞のかたまり・受け身など）は、
  // 段落の流れではなく一文の読み方なので、③の段のキーポイント（src/data/reading-keypoints.js）とルールのカードの「本文で使うと」が受け持つ。
  assert.ok(used.size >= 21, `使ったルールが少ない（${used.size}）`)
})

test('中心文に触れる通し解説は、中心文の台帳の番号と合う', () => {
  const ledger = JSON.parse(read('docs/audits/key-sentences-ledger.json')).english
  const wrong = []
  let checked = 0
  for (const [id, rows] of Object.entries(READING_PARAGRAPH_APPLICATIONS)) {
    const keys = Array.isArray(ledger[id]) ? ledger[id] : []
    rows.forEach(([, found], index) => {
      const at = found.match(/(?:トピックセンテンス|中心文)は第(\d+)文/)?.[1]
      if (!at) return
      checked += 1
      const key = keys.find((row) => row.startsWith(`¶${index + 1}:`))?.match(/^¶\d+:(\d+):/)?.[1]
      if (key !== at) wrong.push(`${id} P${index + 1}: 第${at}文（台帳 ${key ?? 'なし'}）`)
    })
  }
  assert.deepEqual(wrong, [])
  assert.ok(checked >= 20)
})

test('段落解説の欄に「当てはめたルール」「分かったこと」を出す', () => {
  const note = read('src/components/ParagraphGuides.jsx')
  assert.match(note, /\{'当てはめたルール：'\}\{READING_RULES_BY_ID\[item\.rule\]\?\.title \?\? ''\}/)
  assert.match(note, /\{'分かったこと：'\}\{item\.found\}/)
  assert.match(read('src/lib/reading-grammar.js'), /applied: reviewedGuides\[index\]\?\.applied \?\? \[\]/)
})
