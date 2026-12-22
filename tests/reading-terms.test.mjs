// 米英の読解の授業で使う用語を、中高生が読める日本語の名前と一文の説明にして、長文読解ルールに取り入れる試作
// （requests/2026-12-16-reading-terms-prototype.json）。
//   ・回答で示した15の用語が、それを使うルールに日本語の名前・英語の名前・一文の説明でそろっている
//   ・ルールのカードは、全文の形と畳んだ形の両方で「使う言葉」を出す
//   ・「段落ごとの役割」のルールは、中心文・要旨のルールになり、中心文が最初の文とは限らないと教える
//   ・中心文の赤の背景の出し入れのボタンは「中心文」（英語の長文の④と現代文）
//   ・「第1文をトピックセンテンス」のように、中心文を最初の文と決めつける文を学習者に出さない
// 2026-12-18、英米の呼び名に合わせて赤の文をトピックセンテンス（中心文）にした（requests/2026-12-18-reading-key-points-guides.json）。
//   英語の長文ではトピックセンテンス、現代文は国語の呼び名の中心文のまま。決めつける文を止めるのは続ける。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { READING_RULES, READING_RULES_BY_ID, READING_TERMS } from '../src/data/reading-rules.js'

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')

// 回答で示した用語の表の15行（日本語の名前 → 英語の名前）。signal words はアプリ全体の用語の「接続語」。
const EXPECTED = [
  ['話題', 'topic'],
  ['トピックセンテンス（中心文）', 'topic sentence'],
  ['要旨', 'main idea'],
  ['書かれていない要旨', 'implied main idea'],
  ['支える文', 'supporting details'],
  ['しめくくりの文', 'concluding sentence'],
  ['筆者の主張', 'thesis'],
  ['文章の組み立て', 'text structure'],
  ['接続語', 'signal words'],
  // 2026-12-18、逆接の説明の見直しで足した（requests/2026-12-18-reading-terms-us-uk-review.json）。
  ['譲歩', 'concession'],
  ['対比', 'contrast'],
  ['前後の手がかり', 'context clues'],
  ['書かれていないことを読み取る', 'making inferences'],
  ['短くまとめる', 'summarizing'],
  ['分かっているか確かめる', 'monitoring'],
  ['本文の根拠', 'text evidence'],
  ['先を予想する', 'predicting'],
]

test('用語の表の行（15行に、12-18 の譲歩・対比を足して17行）が、それを使うルールに名前・英語の名前・一文の説明でそろう', () => {
  assert.equal(READING_TERMS.length, EXPECTED.length)
  assert.deepEqual(
    READING_TERMS.map((term) => [term.name, term.en]).sort(),
    [...EXPECTED].sort(),
  )
  assert.equal(new Set(READING_TERMS.map((term) => term.id)).size, READING_TERMS.length)
  for (const term of READING_TERMS) {
    const rule = READING_RULES_BY_ID[term.rule]
    assert.ok(rule, `${term.id}: ルール ${term.rule} がない`)
    assert.ok(rule.terms.includes(term), `${term.id}: ルール ${term.rule} のカードに出ない`)
    assert.match(term.text, /^[^。]+。([^。]+。)?$/, `${term.id}: 説明は一、二文で終える`)
    assert.ok(term.text.length <= 45, `${term.id}: 説明が長い（${term.text.length}字）`)
    assert.match(term.en, /^[a-z ]+$/, `${term.id}: 英語の名前`)
  }
  // ルールの数は変えない
  assert.equal(READING_RULES.length, 30)
  assert.equal(READING_RULES.reduce((sum, rule) => sum + rule.terms.length, 0), READING_TERMS.length)
})

test('ルールのカードは、全文の形と畳んだ形の両方で「使う言葉」を出す', () => {
  const card = read('src/components/ReadingRuleCard.jsx')
  assert.match(card, /export function ReadingRuleTerms\(/)
  assert.match(card, /\{'使う言葉'\}/)
  assert.match(card, /<ReadingRuleTerms terms=\{rule\.terms\} compact className="mt-2" \/>/)
  assert.match(card, /<ReadingRuleTerms terms=\{rule\.terms\} className="mt-3" \/>/)
  assert.match(card, /lang="en"[^>]*>\{term\.en\}/)
})

test('段落のルールは、話題・トピックセンテンス・支える文・要旨のルールで、トピックセンテンスが最初の文とは限らないと教える', () => {
  const rule = READING_RULES_BY_ID['paragraph-map']
  assert.match(rule.title, /トピックセンテンス/)
  assert.match(rule.title, /要旨/)
  assert.match(rule.short, /支える文/)
  assert.match(rule.caution, /最初の文とは限らない/)
  assert.match(rule.caution, /書かれていない/)
  assert.ok(rule.signal.includes('however'))
  assert.deepEqual(rule.diagram.nodes.map((node) => node.split('：')[0]), ['話題', 'トピックセンテンス', '支える文'])
  assert.deepEqual(
    rule.terms.map((term) => term.name),
    ['話題', 'トピックセンテンス（中心文）', '要旨', '書かれていない要旨', '支える文', 'しめくくりの文'],
  )
})

test('赤の背景の出し入れのボタンは、英語の長文の④は「トピックセンテンス」、現代文は「中心文」', () => {
  assert.match(read('src/components/ReadingSteps.jsx'), /id: 'key', label: 'トピックセンテンス', hideClass: 'dm-hide-key'/)
  const gendai = read('src/screens/GendaiLesson.jsx')
  assert.match(gendai, /\['key', '中心文'\]/)
  // 2026-12-18、論理の印の出し入れも同じ欄に（requests/2026-12-18-gendai-reading-structure.json）。
  // 2026-12-22、記号・印の呼び名をマークにそろえた（requests/2026-12-22-gendai-rule-wording.json）。
  assert.match(gendai, /\{'本文のマーク・括弧・波線・中心文の赤・論理のマークを出し入れします。'\}/)
  assert.doesNotMatch(gendai, /波線・赤を/)
})

function* sourceFiles(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) yield* sourceFiles(path)
    else if (/\.(jsx?|mjs)$/.test(name)) yield path
  }
}

test('トピックセンテンス（中心文）を最初の文と決めつける文（第1文をトピックセンテンス など）を src に置かない', () => {
  const found = []
  for (const path of sourceFiles(new URL('../src', import.meta.url).pathname)) {
    const text = readFileSync(path, 'utf8')
    if (/第1文[をが](トピックセンテンス|中心文|要旨)|最初の文[をが](トピックセンテンス|中心文|要旨)|段落の1文目＝(トピックセンテンス|中心文)(?!」と決めつけるのは)/.test(text)) found.push(path)
  }
  assert.deepEqual(found, [])
  assert.match(read('src/lib/reading-grammar.js'), /トピックセンテンスは最初の文とは限りません。/)
})
