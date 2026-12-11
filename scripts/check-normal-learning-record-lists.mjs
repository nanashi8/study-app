#!/usr/bin/env node

import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALL_PASSAGES } from '../src/data/passages.js'
import { getReadingStudy } from '../src/data/reading-study.js'
import { LEARNING_CONTENTS } from '../src/lib/learningContentProgress.js'
import {
  NORMAL_LEARNING_RECORD_ENTRIES,
  NORMAL_LEARNING_RECORD_TOTAL,
} from '../src/lib/normalLearningRecordEntries.js'
import {
  learningContentCatalogReviewCommand,
  learningContentCatalogSupportsReview,
} from '../src/lib/learningContentCatalogReview.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const EXPECTED_COUNTS = Object.freeze({
  'usage-idiom': 1_998,
  'usage-syntax': 350,
  etymology: 340,
  'koten-vocab': 612,
  'koten-grammar': 130,
  'koten-culture': 56,
  'kanbun-vocab': 293,
  'kanbun-grammar': 131,
  'kanbun-culture': 95,
  // 社会は 2026-11-04 に地理総合・歴史総合の語句を足し、地理探究・日本史探究の語句を加えて 1,216 から 2,633。
  // 2026-12-01 に中学の社会の語句を 2,255 足して 2,633 から 4,888（requests/2026-12-01-junior-social-80.json）。
  // 2026-12-01 に「紫式部」「平清盛」を足して 4,890（requests/2026-12-01-junior-social-100.json）。
  // 2026-12-04、共通テストの範囲を網羅するため、地理総合・歴史総合の語句を240、地理探究・日本史探究の語句を250足した（requests/2026-12-04-high-school-common-test-expand.json）。
  'social-terms': 4890 + 240 + 250 + 46 + 44, // 2026-12-05、共通テストの評価で見つけた抜けを埋めた語句46語（exam-90）
  // 2026-12-03 に理科の語句76語を足して 578（requests/2026-12-02-choice-match-science-100.json）。
  // 同じ日、前の評価用の入試9回の穴を埋める語句17語を足して 595。
  'science-terms': 502 + 76 + 17 + 468 + 480 + 11, // 2026-12-05、化学に語句11語（exam-90）
  // 2026-12-11、国語の語彙の漢字の書き（requests/2026-12-11-kokugo-vocab-quiz.json）。同じ日、高校の段を広げた（requests/2026-12-11-kokugo-vocab-high-expand.json）。
  'kokugo-kanji-write': 1352,
  'kokugo-kanji-read': 1383,
  'kokugo-yoji': 1181,
  'kokugo-kotowaza': 1343,
  'kokugo-abstract': 1341,
})
const EXPECTED_RESULTS = Object.freeze(['remembered', 'forgot', 'correct', 'wrong'])
const contentById = new Map(LEARNING_CONTENTS.map((content) => [content.id, content]))

assert.deepEqual(
  NORMAL_LEARNING_RECORD_ENTRIES.map((entry) => entry.id),
  Object.keys(EXPECTED_COUNTS),
  '通常入口の16一覧が監査台帳と一致しません',
)
// 2026-12-04、高校の物理の冊の語句468語と化学の冊の語句480語を足した（requests/2026-12-04-high-school-common-test-100.json）。
// 2026-12-11、国語の語彙の漢字の書き1,006語・漢字の読み997語・四字熟語962語・ことわざ・慣用句985語・抽象語句987語を足した（requests/2026-12-11-kokugo-vocab-quiz.json）。
assert.equal(NORMAL_LEARNING_RECORD_TOTAL, 9_308 + 76 + 17 + 468 + 480 + 240 + 250 + 57 + 44 + 89 + 1006 + 997 + 962 + 985 + 987 + 346 + 386 + 219 + 358 + 354, '通常入口の監査母数が変わりました')

for (const entry of NORMAL_LEARNING_RECORD_ENTRIES) {
  assert.equal(entry.items.length, EXPECTED_COUNTS[entry.id], `${entry.label}: 項目数`)
  assert.equal(new Set(entry.items.map((item) => item.id)).size, entry.items.length, `${entry.label}: ID重複`)
  const content = contentById.get(entry.contentId)
  assert.ok(content, `${entry.label}: 教材ID ${entry.contentId}`)
  assert.equal(learningContentCatalogSupportsReview(entry.contentId), true, `${entry.label}: スワイプ保存対象`)
  const contentIds = new Set(content.items.map((item) => item.id))
  for (const item of entry.items) {
    assert.ok(contentIds.has(item.id), `${entry.label}:${item.id}: 教材母集団にありません`)
    for (const result of EXPECTED_RESULTS) {
      assert.ok(
        learningContentCatalogReviewCommand(entry.contentId, item.id, result),
        `${entry.label}:${item.id}:${result}: SRS書き込み先がありません`,
      )
    }
  }
}

const phraseEntries = NORMAL_LEARNING_RECORD_ENTRIES.filter((entry) => entry.contentId === 'usage')
assert.deepEqual(
  new Set(phraseEntries.flatMap((entry) => entry.items.map((item) => item.id))),
  new Set(contentById.get('usage').items.map((item) => item.id)),
  '熟語・構文の通常一覧に欠落があります',
)

const sourceFiles = [...new Set(NORMAL_LEARNING_RECORD_ENTRIES.map((entry) => entry.sourceFile))]
const sources = new Map(await Promise.all(sourceFiles.map(async (sourceFile) => [
  sourceFile,
  await readFile(path.join(ROOT, sourceFile), 'utf8'),
])))
for (const sourceFile of sourceFiles) {
  const source = sources.get(sourceFile)
  assert.match(source, /NormalLearningRecordList/, `${sourceFile}: 通常一覧の共通スワイプ部品`)
  assert.match(source, /<NormalLearningRecordList/, `${sourceFile}: 通常画面への配置`)
}
for (const entry of NORMAL_LEARNING_RECORD_ENTRIES) {
  assert.ok(
    sources.get(entry.sourceFile).includes(`'${entry.id}'`) || sources.get(entry.sourceFile).includes(`"${entry.id}"`),
    `${entry.label}: 通常画面に一覧ID ${entry.id} がありません`,
  )
}

const component = await readFile(path.join(ROOT, 'src/components/NormalLearningRecordList.jsx'), 'utf8')
const row = await readFile(path.join(ROOT, 'src/components/VocabularyHistoryRow.jsx'), 'utf8')
for (const required of [
  'data-normal-learning-record-list',
  'data-normal-learning-record-activity-tab',
  'data-normal-learning-record-swipe-guide',
  'data-normal-learning-record-restore',
  'LearningRecordRow',
  'vocabularyCatalogResultForDirection',
  'reviewLearningContent(contentId, row.id, result)',
  'next.add(row.id)',
]) {
  assert.ok(component.includes(required), `通常一覧の共通処理に ${required} がありません`)
}
for (const required of [
  'useHorizontalSwipe(rowRef',
  'touch-pan-y',
  'data-learning-record-status',
]) {
  assert.ok(row.includes(required), `スワイプ行に ${required} がありません`)
}

const app = await readFile(path.join(ROOT, 'src/App.jsx'), 'utf8')
for (const screen of new Set(NORMAL_LEARNING_RECORD_ENTRIES.map((entry) => entry.screen))) {
  assert.match(app, new RegExp(`\\b${screen}:`), `${screen}: 公開ルートがありません`)
}

const home = await readFile(path.join(ROOT, 'src/screens/Home.jsx'), 'utf8')
const kotenHome = sources.get('src/screens/KotenList.jsx')
const kanbunHome = await readFile(path.join(ROOT, 'src/screens/KanbunHome.jsx'), 'utf8')
assert.match(home, /screen: 'phrases'/, '英語アプリから熟語・構文へ進めません')
assert.match(kotenHome, /navigate\('kotenGrammar'\)/, '古文のホームから古文文法へ進めません')
assert.match(kotenHome, /navigate\('kotenCulture'\)/, '古文のホームから古文常識へ進めません')
for (const domain of ['vocab', 'grammar', 'culture']) {
  assert.ok(
    kanbunHome.includes(`navigate('kanbunCatalog', { domain: '${domain}' })`),
    `漢文のホームから ${domain} の通常一覧へ進めません`,
  )
}

// 長文ごとの読解の準備も、通常入口と同じ暗記・テスト・一覧スワイプでそろえる。
const prep = await readFile(path.join(ROOT, 'src/screens/ReadingPrep.jsx'), 'utf8')
for (const required of [
  '<NormalLearningRecordList',
  'entryId="reading-prep-words"',
  'entryId="reading-prep-phrases"',
  'contentId="vocab"',
  'contentId="usage"',
  '<LearningEntryCard',
  '<LearningViewTabs',
]) {
  assert.ok(prep.includes(required), `読解の準備に ${required} がありません`)
}
// 重点語（重点語ケースの語）の入口と一覧は、分かりづらいので廃止した（requests/2026-12-08-reading-svoc-nested.json）。
assert.ok(!prep.includes('entryId="reading-prep-cases"') && !prep.includes('重点語'), '読解の準備に重点語の入口・一覧が残っています')
let prepWordCount = 0
let prepCaseWordCount = 0
let prepPhraseCount = 0
for (const passage of ALL_PASSAGES) {
  const study = getReadingStudy(passage)
  prepWordCount += study.words.length
  prepCaseWordCount += study.caseWords.length
  prepPhraseCount += study.phrases.length
  // 語彙強化長文の重点語ケースの語も、同じ暗記・テスト・一覧で記録する。
  assert.equal(study.caseWords.length > 0, Boolean(passage.extended), `${passage.id}: 重点語ケースの語`)
  for (const [contentId, items, required] of [['vocab', study.words, true], ['vocab', study.caseWords, false], ['usage', study.phrases, true]]) {
    if (required) assert.ok(items.length > 0, `${passage.id}: ${contentId} の準備項目がありません`)
    for (const item of items) {
      for (const result of EXPECTED_RESULTS) {
        assert.ok(
          learningContentCatalogReviewCommand(contentId, item.id, result),
          `${passage.id}:${item.id}:${result}: SRS書き込み先がありません`,
        )
      }
    }
  }
}

console.log('✅ 通常入口の学習・テスト一覧監査に合格しました')
console.log(`- 入口: ${NORMAL_LEARNING_RECORD_ENTRIES.length}/${Object.keys(EXPECTED_COUNTS).length}`)
console.log(`- 項目: ${NORMAL_LEARNING_RECORD_TOTAL.toLocaleString('ja-JP')}/5,634`)
console.log(`- 読解の準備: 長文${ALL_PASSAGES.length}本・必須語彙${prepWordCount.toLocaleString('ja-JP')}語・重点語ケース${prepCaseWordCount.toLocaleString('ja-JP')}語・熟語表現${prepPhraseCount.toLocaleString('ja-JP')}項目`)
for (const entry of NORMAL_LEARNING_RECORD_ENTRIES) {
  console.log(`- ${entry.label}: ${entry.items.length.toLocaleString('ja-JP')}項目 (${entry.screen})`)
}
