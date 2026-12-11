import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { LEARNING_CONTENTS } from '../src/lib/learningContentProgress.js'
import {
  NORMAL_LEARNING_RECORD_ENTRIES,
  NORMAL_LEARNING_RECORD_TOTAL,
} from '../src/lib/normalLearningRecordEntries.js'
import {
  learningContentCatalogReviewCommand,
  learningContentCatalogSupportsReview,
} from '../src/lib/learningContentCatalogReview.js'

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
  // 2026-12-01 に中学の地理・歴史・公民の語句を 2,255 足して 4,888。
  // 2026-12-01 に「紫式部」「平清盛」を足して 4,890（requests/2026-12-01-junior-social-100.json）。
  // 2026-12-04、共通テストの範囲を網羅するため、地理総合・歴史総合の語句を240足した（requests/2026-12-04-high-school-common-test-expand.json）。
  // 同じ日、地理探究・日本史探究の語句を250足した。
  'social-terms': 4890 + 240 + 250 + 46 + 44,
  // 2026-12-03、理科の語句76語を足した（requests/2026-12-02-choice-match-science-100.json）。
  // 2026-12-04、高校の物理の冊（語句468語・問題512問）と化学の冊（語句480語・問題512問）を足した（requests/2026-12-04-high-school-common-test-100.json）。
  'science-terms': 502 + 76 + 17 + 468 + 480 + 11,
  // 2026-12-11、国語の語彙の漢字の書き（requests/2026-12-11-kokugo-vocab-quiz.json）。同じ日、高校の段を広げた（requests/2026-12-11-kokugo-vocab-high-expand.json）。
  'kokugo-kanji-write': 1352,
  'kokugo-kanji-read': 1383,
  'kokugo-yoji': 1181,
  'kokugo-kotowaza': 1343,
  'kokugo-abstract': 1341,
})

test('指定16カテゴリの通常入口17,629項目を欠落なくスワイプ記録へ接続する', () => {
  // 2026-12-11、国語の語彙の漢字の書き・漢字の読み・四字熟語・ことわざ・慣用句・抽象語句を足した（requests/2026-12-11-kokugo-vocab-quiz.json）。
  assert.equal(NORMAL_LEARNING_RECORD_ENTRIES.length, 16)
  // 2026-12-06、大学入試の定番の英熟語89件を足した（requests/2026-12-06-phrase-exam-levels.json）。
  assert.equal(NORMAL_LEARNING_RECORD_TOTAL, 9_308 + 76 + 17 + 468 + 480 + 240 + 250 + 57 + 44 + 89 + 1006 + 997 + 962 + 985 + 987 + 346 + 386 + 219 + 358 + 354)
  assert.deepEqual(
    Object.fromEntries(NORMAL_LEARNING_RECORD_ENTRIES.map((entry) => [entry.id, entry.items.length])),
    EXPECTED_COUNTS,
  )

  const contentById = new Map(LEARNING_CONTENTS.map((content) => [content.id, content]))
  for (const entry of NORMAL_LEARNING_RECORD_ENTRIES) {
    const content = contentById.get(entry.contentId)
    assert.ok(content, entry.id)
    assert.equal(learningContentCatalogSupportsReview(entry.contentId), true, entry.id)
    const contentIds = new Set(content.items.map((item) => item.id))
    assert.equal(new Set(entry.items.map((item) => item.id)).size, entry.items.length, `${entry.id}: 重複`)
    for (const item of entry.items) {
      assert.ok(contentIds.has(item.id), `${entry.id}:${item.id}: 母集団`)
      for (const result of ['remembered', 'forgot', 'correct', 'wrong']) {
        assert.ok(
          learningContentCatalogReviewCommand(entry.contentId, item.id, result),
          `${entry.id}:${item.id}:${result}`,
        )
      }
    }
  }
})

test('16カテゴリすべての通常画面そのものが共通スワイプ一覧を描画する', () => {
  const sourceFiles = [...new Set(NORMAL_LEARNING_RECORD_ENTRIES.map((entry) => entry.sourceFile))]
  const sourceByFile = new Map(sourceFiles.map((sourceFile) => [
    sourceFile,
    readFileSync(new URL(`../${sourceFile}`, import.meta.url), 'utf8'),
  ]))

  assert.deepEqual(sourceFiles.sort(), [
    'src/screens/KanbunCatalog.jsx',
    'src/screens/KokugoVocab.jsx',
    'src/screens/KotenCulture.jsx',
    'src/screens/KotenGrammar.jsx',
    'src/screens/KotenList.jsx',
    'src/screens/Phrases.jsx',
    'src/screens/Roots.jsx',
    'src/screens/SubjectHome.jsx',
  ])
  for (const sourceFile of sourceFiles) {
    assert.match(sourceByFile.get(sourceFile), /<NormalLearningRecordList/, sourceFile)
  }
  for (const entry of NORMAL_LEARNING_RECORD_ENTRIES) {
    const source = sourceByFile.get(entry.sourceFile)
    assert.ok(
      source.includes(`'${entry.id}'`) || source.includes(`"${entry.id}"`),
      `${entry.label}: ${entry.id}`,
    )
  }
})

test('通常一覧は学習・テストの切替、左右スワイプ、再表示、既存SRS保存を共通化する', () => {
  const component = readFileSync(new URL('../src/components/NormalLearningRecordList.jsx', import.meta.url), 'utf8')
  const row = readFileSync(new URL('../src/components/VocabularyHistoryRow.jsx', import.meta.url), 'utf8')

  for (const token of [
    'data-normal-learning-record-list',
    'data-normal-learning-record-activity-tab',
    'data-normal-learning-record-swipe-guide',
    'data-normal-learning-record-restore',
    'reviewLearningContent(contentId, row.id, result)',
    'next.add(row.id)',
    'LearningRecordRow',
  ]) {
    assert.ok(component.includes(token), token)
  }
  for (const token of [
    'useHorizontalSwipe(rowRef',
    'data-learning-record-status',
  ]) {
    assert.ok(row.includes(token), token)
  }
})
