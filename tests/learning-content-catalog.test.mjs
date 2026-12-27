import test from 'node:test'
import assert from 'node:assert/strict'
import { conversationTurnsForExpression } from '../src/data/conversation/index.js'
import { readFileSync } from 'node:fs'

import { createInitialLearningState, todayIndex, useStore } from '../src/store/useStore.js'
import { LEARNING_CONTENTS } from '../src/lib/learningContentProgress.js'
import {
  LEARNING_CONTENT_CATALOG_ACTIONS,
  LEARNING_CONTENT_CATALOG_DEFAULT_DIRECTIONS,
  LEARNING_CONTENT_CATALOG_SORT_OPTIONS,
  learningContentCatalogLaunch,
  learningContentCatalogRows,
  learningContentCatalogTotal,
} from '../src/lib/learningContentCatalog.js'
import { PERSISTED_PROGRESS_FIELDS } from '../src/lib/progressCode.js'
import { recordContentQuizResult } from '../src/lib/contentProgress.js'
import { buildDeck, buildPhraseDeck } from '../src/lib/session.js'
import { buildGrammarDeck } from '../src/lib/grammarDeck.js'
import { buildListeningDeck } from '../src/data/listening.js'
import { buildDictationDeck } from '../src/data/dictation.js'
import { pickKanbunKundokuExercises } from '../src/data/kanbun-kundoku.js'
import { learningContentCatalogSwipeAction } from '../src/lib/learningContentCatalogSwipe.js'
import {
  LEARNING_CONTENT_CATALOG_REVIEWABLE_IDS,
  learningContentCatalogReviewCommand,
  learningContentCatalogSupportsReview,
} from '../src/lib/learningContentCatalogReview.js'
import { createLearningNotebook } from '../src/lib/learningNotebook.js'
import {
  learningContentPlanEntry,
  updateLearningContentPlan,
} from '../src/lib/learningContentPlan.js'
import { ADDED_HEADWORDS } from '../scripts/checks/basic-word-coverage.mjs'

const DAY_MS = 86_400_000
const EXPECTED_COUNTS = Object.freeze({
  // 2026-12-18、英和辞書の抜けを見出し語にした（ADDED_HEADWORDS 語、requests/2026-12-18-dictionary-basic-word-gaps.json）。
  vocab: 8929 + ADDED_HEADWORDS,
  usage: 2348,
  // 2026-12-26、入試をもとにした文法・語法の問題1,270問を足した（requests/2026-12-26-grammar-exam-questions.json）。
  grammar: 4487 + 1270 + 420,
  listening: 160 + 50,
  dictation: 140,
  etymology: 340,
  reading: 46,
  'basic-reading': 50,
  // 2026-12-23、会話表現を足した（requests/2026-12-23-conversation-story.json）。
  conversation: 445,
  writing: 21,
  'koten-vocab': 612,
  'koten-grammar': 130,
  'koten-culture': 56,
  'koten-reading': 96,
  'kanbun-vocab': 293,
  'kanbun-grammar': 131,
  'kanbun-culture': 95,
  'kanbun-kundoku': 60,
  'kanbun-reading': 60,
  // 2026-12-11、国語の語彙の漢字の書き（requests/2026-12-11-kokugo-vocab-quiz.json）。同じ日、高校の段を広げた（requests/2026-12-11-kokugo-vocab-high-expand.json）。
  'kokugo-kanji-write': 1352,
  'kokugo-kanji-read': 1383,
  'kokugo-yoji': 1181,
  'kokugo-kotowaza': 1343,
  'kokugo-abstract': 1341,
  gendai: 28,
  literature: 13, // 2026-12-15、ライクロフトの私記を足した（requests/2026-12-15-ryecroft-literature.json）
  math: 274,
  'math-history': 71,
  // 2026-12-26、全206の型に実際の入試をもとにした問題を1問ずつ足した（requests/2026-12-25-math-exam-expand.json）。
  'math-exam': 360 + 206,
  // 2026-12-11、数学の入試の計算（21単元×20問）を足した（requests/2026-12-11-math-calc-from-exams.json）。
  'math-calc': 420,
  // 社会は 2026-11-04 に地理総合・歴史総合を充実させ、地理探究・日本史探究を加えて、語句 1,216→2,633・演習 1,044→2,190。
  // 2026-12-04、高校の地理総合・歴史総合を共通テストの範囲を網羅するように広げ、語句240語・問題263問を足した（requests/2026-12-04-high-school-common-test-expand.json）。
  // 同じ日、地理探究・日本史探究に語句250語・問題261問を足した。
  'social-terms': 2633 + 2255 + 2 + 240 + 250 + 46 + 44,
  // 2026-11-28、中学の入試の段に実際の公立高校入試をもとにした問題（社会986・理科1012）を足した。
  // 2026-12-01、資料ごとに設問を2つ以上にするため選ぶ設問567問を足した（requests/2026-12-01-material-sets.json）。
  // 2026-12-04、高校の社会4冊に共通テストの形の資料を読む問題1,112問を足した（requests/2026-12-04-high-school-common-test-100.json）。
  'social-practice': 2190 + 986 + 580 + 986 + 580 + 567 + 1112 + 263 + 261 + 31 + 21,
  // 2026-12-03、理科に入試の形の問題409問と語句76語を足した（requests/2026-12-02-choice-match-science-100.json）。
  // 同じ日、前の評価用の入試9回の穴を埋める理科の問題39問と語句17語を足した。
  // 2026-12-04、高校の物理の冊（語句468語・問題512問）と化学の冊（語句480語・問題512問）を足した（requests/2026-12-04-high-school-common-test-100.json）。
  'science-terms': 502 + 76 + 17 + 468 + 480 + 11,
  // 同じ日、物理に正誤の組み合わせ64問・図やグラフを読む問題79問を足した（requests/2026-12-04-high-school-common-test-expand.json）。
  // 同じ日、化学に正誤の組み合わせ64問・図やグラフを読む問題83問を足した。
  'science-practice': 396 + 1012 + 409 + 39 + 512 + 512 + 143 + 147 + 4,
})

const contentById = (id) => LEARNING_CONTENTS.find((content) => content.id === id)

const EXPECTED_REVIEWABLE_CONTENT_IDS = Object.freeze([
  'vocab',
  'usage',
  'etymology',
  'koten-vocab',
  'koten-grammar',
  'koten-culture',
  'kanbun-vocab',
  'kanbun-grammar',
  'kanbun-culture',
  'social-terms',
  'science-terms',
  // 2026-12-11、国語の語彙（公開した分野）を足した（requests/2026-12-11-kokugo-vocab-quiz.json）。
  'kokugo-kanji-write',
  'kokugo-kanji-read',
  'kokugo-yoji',
  'kokugo-kotowaza',
  'kokugo-abstract',
])

function reviewEntry({ memoryAt, testAt, failed = false, day }) {
  return {
    box: failed ? 0 : 4,
    correct: failed ? 0 : 4,
    wrong: failed ? 2 : 0,
    due: failed ? day : day + 8,
    last: day - 1,
    lastAt: Math.max(memoryAt ?? 0, testAt ?? 0),
    memory: {
      passes: 2,
      remembered: failed ? 1 : 2,
      forgot: failed ? 1 : 0,
      lastAt: memoryAt,
      lastJudgment: failed ? 'forgot' : 'remembered',
      marks: failed ? [1, 0] : [1, 1],
    },
    test: {
      attempts: 2,
      correct: failed ? 1 : 2,
      wrong: failed ? 1 : 0,
      unknown: 0,
      lastAt: testAt,
      lastResult: failed ? 'wrong' : 'correct',
      marks: failed ? [1, 0] : [1, 1],
    },
  }
}

test('全34教材・46,558項目を一覧行へ重複も欠落もなく変換する', () => {
  // 2026-12-11、数学の入試の計算の教材を足して32教材（requests/2026-12-11-math-calc-from-exams.json）。
  // 2026-12-23、会話表現の教材（349表現）を足して33教材（requests/2026-12-23-conversation-story.json）。
  assert.equal(LEARNING_CONTENTS.length, 34) // 2026-12-27、漢文の読解（60問）（requests/2026-12-27-university-exam-gaps.json）
  // 2026-12-01、中学の社会に文で書く問題580問と語句2,255語を足した（requests/2026-12-01-junior-social-80.json）。
  // 2026-12-01、中学の社会の資料を読む問題986問・資料を読んで書く問題580問と語句2語を足した（requests/2026-12-01-junior-social-100.json）。
  // 2026-12-01、資料ごとに設問を2つ以上にするため、選ぶ設問567問を足した（requests/2026-12-01-material-sets.json）。
  // 2026-12-04、高校の物理の冊（語句468語・問題512問）と化学の冊（語句480語・問題512問）を足した（requests/2026-12-04-high-school-common-test-100.json）。
  // 同じ日、高校の社会4冊に共通テストの形の資料を読む問題1,112問（139単元×8問）を足した。
  // 2026-12-04、現代文の読解（本文10本）を足した（requests/2026-12-04-gendai-reading.json）。
  // 2026-12-05、現代文を高校入試・大学入試の2コースに分け、入試の型の本文13本を足した（requests/2026-12-05-gendai-exam-courses.json）。
  // 2026-12-06、大学入試の定番の英熟語89件を足した（requests/2026-12-06-phrase-exam-levels.json）。
  // 2026-12-10、英作文のテーマ別を入試の自由英作文の21題に作り直した（旧14題から +7、requests/2026-12-10-writing-reorder-exam.json）。
  // 2026-12-18、英和辞書の抜けを見出し語にした（ADDED_HEADWORDS 語、requests/2026-12-18-dictionary-basic-word-gaps.json）。
  assert.equal(learningContentCatalogTotal(LEARNING_CONTENTS), 24_249 + 1998 + 580 + 2255 + 986 + 580 + 2 + 567 + 409 + 76 + 39 + 17 + 468 + 512 + 480 + 512 + 1112 + 10 + 240 + 263 + 250 + 261 + 143 + 147 + 13 + 35 + 57 + 65 + 89 + 7 + 1006 + 997 + 962 + 985 + 987 + 346 + 386 + 219 + 358 + 354 + 420 + 4
    // 2026-12-15、名作にライクロフトの私記を足した（requests/2026-12-15-ryecroft-literature.json）。
    + 1 + ADDED_HEADWORDS + 349
    // 2026-12-24、会話表現に高校入試・大学入試に出る場面の表現を足した（高校44・大学52、requests/2026-12-24-conversation-real-turns.json）。
    + 44 + 52
    // 2026-12-25、own の問題を4級の代名詞に3問（並び替え1・語法2）足した（requests/2026-12-25-junior-word-usage-cards.json）。
    + 3
    // 2026-12-26、数学の入試演習に、実際の入試をもとにした206問を足した（requests/2026-12-25-math-exam-expand.json）。
    + 206
    // 2026-12-26、入試をもとにした文法・語法の問題1,270問を足した（requests/2026-12-26-grammar-exam-questions.json）。
    + 1270
    // 2026-12-27、大学入試の84単元に5問ずつ420問を足した（requests/2026-12-27-university-exam-expand.json）。
    + 420
    // 同じ依頼で、短文解釈60問・返り点ドリル20題を足した。
    + 80
    // 同じ依頼で、現代文の大学入試コースに本文5本（28問）を足した。
    + 5
    // 同じ依頼で、大学入試の段のリスニング50問を足した。
    + 50
    // 2026-12-27、漢文の読解60問を足した（requests/2026-12-27-university-exam-gaps.json）。
    + 60)
  // 同じ日、共通テストの評価で見つけた抜けを埋めた問題35問・語句57語を足した（requests/2026-12-04-high-school-common-test-100.json の exam-90）。
  assert.deepEqual(
    Object.fromEntries(LEARNING_CONTENTS.map((content) => [content.id, content.items.length])),
    EXPECTED_COUNTS,
  )

  const state = createInitialLearningState()
  for (const content of LEARNING_CONTENTS) {
    const rows = learningContentCatalogRows(content, state)
    const expectedIds = content.items.map((item) => item.id)
    const rowIds = rows.map((row) => row.id)
    assert.equal(rows.length, content.items.length, content.id)
    assert.equal(new Set(rowIds).size, rows.length, `${content.id}: 一覧IDの重複`)
    assert.deepEqual(new Set(rowIds), new Set(expectedIds), `${content.id}: 一覧の欠落`)
    for (const row of rows) {
      assert.ok(row.title?.trim(), `${content.id}:${row.id}: 見出し`)
      assert.ok(row.field?.trim(), `${content.id}:${row.id}: 分野`)
      assert.ok(row.searchText.includes(String(row.id).toLocaleLowerCase('ja')), `${content.id}:${row.id}: 検索`)
    }
  }
})

test('全教材で学習日・テスト日・分野・復習優先度の4種類を同じ規則で並び替える', () => {
  assert.deepEqual(
    LEARNING_CONTENT_CATALOG_SORT_OPTIONS.map((option) => option.id),
    ['weight', 'memoryAt', 'testAt', 'field'],
  )
  assert.deepEqual(LEARNING_CONTENT_CATALOG_DEFAULT_DIRECTIONS, {
    weight: 'desc',
    memoryAt: 'desc',
    testAt: 'desc',
    field: 'asc',
  })

  const now = new Date(2026, 7, 25, 12, 0, 0).getTime()
  const day = todayIndex(now)
  const source = contentById('vocab')
  const items = source.items.slice(0, 3)
  const content = { ...source, items }
  const state = {
    ...createInitialLearningState(),
    srs: {
      [items[0].id]: reviewEntry({
        memoryAt: now - 3 * DAY_MS,
        testAt: now - DAY_MS,
        failed: true,
        day,
      }),
      [items[1].id]: reviewEntry({
        memoryAt: now - DAY_MS,
        testAt: now - 3 * DAY_MS,
        day,
      }),
    },
  }
  const ids = (sort, direction) => learningContentCatalogRows(content, state, {
    sort,
    direction,
    now,
    day,
  }).map((row) => row.id)

  const statusRows = learningContentCatalogRows(content, state, { now, day })
  assert.equal(statusRows.find((row) => row.id === items[0].id).memoryStatus, 'reviewing')
  assert.equal(statusRows.find((row) => row.id === items[0].id).testStatus, 'incorrect')
  assert.equal(statusRows.find((row) => row.id === items[1].id).memoryStatus, 'learned')
  assert.equal(statusRows.find((row) => row.id === items[1].id).testStatus, 'correct')

  assert.deepEqual(ids('memoryAt', 'desc'), [items[1].id, items[0].id, items[2].id])
  assert.deepEqual(ids('memoryAt', 'asc'), [items[0].id, items[1].id, items[2].id])
  assert.deepEqual(ids('testAt', 'desc'), [items[0].id, items[1].id, items[2].id])
  assert.deepEqual(ids('testAt', 'asc'), [items[1].id, items[0].id, items[2].id])
  assert.equal(ids('weight', 'desc')[0], items[0].id)

  const fields = learningContentCatalogRows(content, state, { sort: 'field', direction: 'asc' })
    .map((row) => row.field)
  const expectedFields = [...fields].sort(new Intl.Collator('ja', { sensitivity: 'base', numeric: true }).compare)
  assert.deepEqual(fields, expectedFields)
})

test('日付を持たない読了記録と、日付を持つ作文・独立テスト記録を区別する', () => {
  const reading = contentById('reading')
  const writing = contentById('writing')
  const readingItem = reading.items[0]
  const writingItem = writing.items[0]
  const state = {
    ...createInitialLearningState(),
    readingsDone: [readingItem.id],
    writingProgress: {
      [writingItem.id]: { completed: 1, lastDay: 20_000 },
    },
    contentQuizResults: recordContentQuizResult({}, {
      domain: 'reading',
      itemId: readingItem.id,
      correct: 0,
      total: 1,
      timestamp: 123_456,
    }),
  }
  const readingRow = learningContentCatalogRows({ ...reading, items: [readingItem] }, state)[0]
  const writingRow = learningContentCatalogRows({ ...writing, items: [writingItem] }, state)[0]

  assert.equal(readingRow.learningRecorded, true)
  assert.equal(readingRow.memoryAt, null)
  assert.equal(readingRow.testAt, 123_456)
  assert.equal(readingRow.priority, 'retry')
  assert.equal(writingRow.learningRecorded, true)
  assert.equal(writingRow.memoryAt, 20_000 * DAY_MS)
})

test('34教材すべてに既存の学習画面への開始契約と一覧への帰り先がある', () => {
  const expectedScreens = {
    vocab: 'vocabStudy',
    usage: 'phraseStudy',
    grammar: 'grammarQuiz',
    listening: 'listeningQuiz',
    dictation: 'dictationPlay',
    etymology: 'etymologyStudy',
    reading: 'readingPrep',
    'basic-reading': 'basicReadingLesson',
    conversation: 'conversationPlay',
    writing: 'writingPlay',
    'koten-vocab': 'kotenStudy',
    'koten-grammar': 'kotenGrammarStudy',
    'koten-culture': 'kotenCultureStudy',
    'koten-reading': 'kotenInterpretationPrep',
    'kanbun-vocab': 'kanbunStudy',
    'kanbun-grammar': 'kanbunStudy',
    'kanbun-culture': 'kanbunStudy',
    'kanbun-kundoku': 'kanbunKundokuQuiz',
    'kanbun-reading': 'kanbunReadingQuiz',
    'kokugo-kanji-write': 'kokugoVocabStudy',
    'kokugo-kanji-read': 'kokugoVocabStudy',
    'kokugo-yoji': 'kokugoVocabStudy',
    'kokugo-kotowaza': 'kokugoVocabStudy',
    'kokugo-abstract': 'kokugoVocabStudy',
    gendai: 'gendaiLesson',
    literature: 'literatureReader',
    math: 'mathSolve',
    'math-history': 'mathStory',
    'math-exam': 'mathExamSolve',
    'math-calc': 'mathCalcSolve',
    'social-terms': 'socialStudy',
    'social-practice': 'socialPractice',
    'science-terms': 'scienceStudy',
    'science-practice': 'sciencePractice',
  }
  assert.deepEqual(Object.keys(LEARNING_CONTENT_CATALOG_ACTIONS), Object.keys(EXPECTED_COUNTS))

  for (const content of LEARNING_CONTENTS) {
    const rows = learningContentCatalogRows(content, createInitialLearningState()).slice(0, 3)
    const launch = learningContentCatalogLaunch(content, rows)
    assert.equal(launch?.screen, expectedScreens[content.id], content.id)
    assert.deepEqual(launch.params.returnTo, {
      screen: 'myLearning',
      params: { view: 'catalog', contentId: content.id, catalogView: 'all' },
    }, `${content.id}: 帰り先`)

    const action = LEARNING_CONTENT_CATALOG_ACTIONS[content.id]
    const launchedIds = launch.params.source?.ids
      ?? launch.params.packIds
      ?? launch.params.ids
      ?? launch.params.problemIds
      ?? [launch.params.passageId ?? launch.params.exerciseId ?? launch.params.workId ?? launch.params.chapterId]
    const selectedRows = rows
      .slice(0, action.selection === 'one' ? 1 : rows.length)
    // 会話表現の一覧の1行は表現で、開く会話にはその表現を選ぶ問題が並ぶ。
    const expectedIds = content.id === 'conversation'
      ? [...new Set(selectedRows.flatMap((row) => conversationTurnsForExpression(row.id).map((turn) => turn.id)))]
      : selectedRows.map((row) => row.id)
    assert.deepEqual(launchedIds, expectedIds, `${content.id}: 選択順`)
  }
})

test('並び替え後の選択順を、英語・語源・漢文の既存デッキ作成でも保つ', () => {
  const state = createInitialLearningState()
  const reversed = (contentId) => [...contentById(contentId).items.slice(0, 3)].reverse()

  const phrases = reversed('usage')
  assert.deepEqual(
    buildPhraseDeck({ type: 'phraseList', ids: phrases.map((item) => item.id), preserveOrder: true }, { size: 0 }).map((item) => item.id),
    phrases.map((item) => item.id),
  )

  const grammar = reversed('grammar')
  assert.deepEqual(
    buildGrammarDeck({ type: 'grammarList', ids: grammar.map((item) => item.id), preserveOrder: true }, { size: 0 }).map((item) => item.id),
    grammar.map((item) => item.id),
  )

  const listening = reversed('listening')
  assert.deepEqual(
    buildListeningDeck({ type: 'listeningList', ids: listening.map((item) => item.id), preserveOrder: true }, { size: 0 }).map((item) => item.id),
    listening.map((item) => item.id),
  )

  const dictation = reversed('dictation')
  assert.deepEqual(
    buildDictationDeck({ type: 'dictationList', ids: dictation.map((item) => item.id), preserveOrder: true }, { size: 0 }).map((item) => item.id),
    dictation.map((item) => item.id),
  )

  const etymology = reversed('etymology')
  const etymologyRows = etymology.map((item) => ({ id: item.id, item }))
  const etymologyLaunch = learningContentCatalogLaunch(contentById('etymology'), etymologyRows)
  assert.equal(etymologyLaunch.params.preserveOrder, true)
  assert.deepEqual(etymologyLaunch.params.ids, etymology.map((item) => item.id))
  // 語源カードから紐づく英単語のデッキも、これまでどおり並び順を保つ。
  const etymologyWordIds = [...new Set(etymology.flatMap((item) => item.studyIds))]
  assert.deepEqual(
    buildDeck({ type: 'deck', ids: etymologyWordIds, preserveOrder: true }, {
      srs: state.srs,
      size: etymologyWordIds.length,
      purpose: 'study',
    }).map((item) => item.id),
    etymologyWordIds,
  )

  const kundoku = reversed('kanbun-kundoku')
  assert.deepEqual(
    pickKanbunKundokuExercises(kundoku.map((item) => item.id), {
      preserveOrder: true,
      size: kundoku.length,
    }).map((item) => item.id),
    kundoku.map((item) => item.id),
  )
})

test('英単語と指定16カテゴリの全26,558項目を学習・テストの連続スワイプ対象にする', () => {
  assert.deepEqual(LEARNING_CONTENT_CATALOG_REVIEWABLE_IDS, EXPECTED_REVIEWABLE_CONTENT_IDS)
  const contents = EXPECTED_REVIEWABLE_CONTENT_IDS.map(contentById)
  assert.ok(contents.every(Boolean))
  // 2026-12-06、大学入試の定番の英熟語89件を足した（requests/2026-12-06-phrase-exam-levels.json）。
  // 2026-12-18、英和辞書の抜けを見出し語にした（ADDED_HEADWORDS 語、requests/2026-12-18-dictionary-basic-word-gaps.json）。
  assert.equal(contents.reduce((sum, content) => sum + content.items.length, 0), 15_980 + 2255 + 2 + 76 + 17 + 468 + 480 + 240 + 250 + 57 + 44 + 89 + 1006 + 997 + 962 + 985 + 987 + 346 + 386 + 219 + 358 + 354 + ADDED_HEADWORDS)
  assert.equal(contents.slice(1).reduce((sum, content) => sum + content.items.length, 0), 7_051 + 2255 + 2 + 76 + 17 + 468 + 480 + 240 + 250 + 57 + 44 + 89 + 1006 + 997 + 962 + 985 + 987 + 346 + 386 + 219 + 358 + 354)

  const usageKinds = Object.fromEntries(
    [...new Set(contentById('usage').items.map((item) => item.kind))]
      .map((kind) => [kind, contentById('usage').items.filter((item) => item.kind === kind).length]),
  )
  assert.deepEqual(usageKinds, { idiom: 1_998, syntax: 350 })

  const state = createInitialLearningState()
  for (const content of contents) {
    assert.equal(learningContentCatalogSupportsReview(content.id), true, content.id)
    const rows = learningContentCatalogRows(content, state)
    assert.equal(rows.length, content.items.length, content.id)
    assert.deepEqual(
      new Set(rows.map((row) => row.id)),
      new Set(content.items.map((item) => item.id)),
      `${content.id}: 一覧の欠落`,
    )
    for (const row of rows) {
      assert.ok(['unlearned', 'learned', 'reviewing'].includes(row.memoryStatus), `${content.id}:${row.id}: 学習状態`)
      assert.ok(['unanswered', 'correct', 'incorrect'].includes(row.testStatus), `${content.id}:${row.id}: テスト状態`)
      assert.ok(learningContentCatalogReviewCommand(content.id, row.id, 'remembered'), `${content.id}:${row.id}: 学習記録`)
      assert.ok(learningContentCatalogReviewCommand(content.id, row.id, 'correct'), `${content.id}:${row.id}: テスト記録`)
    }
  }
  assert.equal(learningContentCatalogSupportsReview('grammar'), false)
  assert.equal(learningContentCatalogReviewCommand('grammar', 'g1', 'correct'), null)
})

test('一覧スワイプは11教材IDごとの既存SRS書き込み口へ保存する', () => {
  const storeFields = {
    vocab: 'srs',
    usage: 'srs',
    etymology: 'etymologySrs',
    'koten-vocab': 'kotenSrs',
    'koten-grammar': 'kotenGrammarSrs',
    'koten-culture': 'kotenCultureSrs',
    'kanbun-vocab': 'kanbunVocabSrs',
    'kanbun-grammar': 'kanbunGrammarSrs',
    'kanbun-culture': 'kanbunCultureSrs',
    'social-terms': 'socialTermSrs',
    'science-terms': 'scienceTermSrs',
    'kokugo-kanji-write': 'kokugoVocabSrs',
    'kokugo-kanji-read': 'kokugoVocabSrs',
    'kokugo-yoji': 'kokugoVocabSrs',
    'kokugo-kotowaza': 'kokugoVocabSrs',
    'kokugo-abstract': 'kokugoVocabSrs',
  }
  for (const field of new Set(Object.values(storeFields))) {
    assert.ok(PERSISTED_PROGRESS_FIELDS.includes(field), `${field}: 保存・同期契約`)
  }

  for (const contentId of EXPECTED_REVIEWABLE_CONTENT_IDS) {
    useStore.setState(createInitialLearningState())
    const itemId = contentById(contentId).items[0].id
    assert.equal(useStore.getState().reviewLearningContent(contentId, itemId, 'remembered'), true)
    assert.equal(useStore.getState()[storeFields[contentId]][itemId].memory.lastJudgment, 'remembered')
    assert.equal(useStore.getState().reviewLearningContent(contentId, itemId, 'correct'), true)
    assert.equal(useStore.getState()[storeFields[contentId]][itemId].test.lastResult, 'correct')
  }
  assert.equal(useStore.getState().reviewLearningContent('grammar', 'g1', 'correct'), false)
  useStore.setState(createInitialLearningState())
})

test('マイ学習の入口を一覧確認へ統一し、英単語と指定11カテゴリを連続スワイプで記録する', () => {
  const myLearning = readFileSync(new URL('../src/screens/MyLearning.jsx', import.meta.url), 'utf8')
  const catalog = readFileSync(new URL('../src/components/LearningContentCatalog.jsx', import.meta.url), 'utf8')
  const vocabularyHistoryRow = readFileSync(new URL('../src/components/VocabularyHistoryRow.jsx', import.meta.url), 'utf8')
  const catalogReview = readFileSync(new URL('../src/lib/learningContentCatalogReview.js', import.meta.url), 'utf8')
  const appMenu = readFileSync(new URL('../src/lib/appMenu.js', import.meta.url), 'utf8')
  const catalogLib = readFileSync(new URL('../src/lib/learningContentCatalog.js', import.meta.url), 'utf8')
  const store = readFileSync(new URL('../src/store/useStore.js', import.meta.url), 'utf8')
  const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
  const catalogTools = readFileSync(new URL('../src/components/CatalogTools.jsx', import.meta.url), 'utf8')

  assert.match(myLearning, /data-learning-content-catalog-entry=\{content\.id\}/)
  assert.match(myLearning, /一覧を確認/)
  assert.doesNotMatch(myLearning, /一覧から学ぶ|一覧から確認/)
  assert.match(appMenu, /全26教材の一覧を確認し/)
  assert.doesNotMatch(appMenu, /一覧から学び|一覧から学ぶ|一覧から確認|一覧から復習/)
  assert.match(myLearning, /view: 'catalog', contentId: content\.id/)
  assert.match(catalog, /data-learning-content-catalog=\{content\.id\}/)
  assert.match(catalog, /data-learning-catalog-content-select/)
  assert.match(catalog, /data-learning-catalog-search/)
  assert.match(catalog, /data-learning-catalog-sort/)
  assert.match(catalog, /data-learning-catalog-start/)
  assert.match(catalog, /!supportsDirectReview && \(/)
  assert.match(catalog, /data-learning-catalog-swipe-guide/)
  assert.match(catalog, /data-learning-catalog-activity-tab/)
  assert.match(catalog, /data-learning-catalog-vocab-activity-tab/)
  assert.match(catalog, /data-learning-catalog-restore/)
  assert.match(catalog, /data-learning-catalog-compact-controls/)
  assert.match(catalog, /VocabularyHistoryRow/)
  assert.match(catalog, /LearningRecordRow/)
  assert.match(catalog, /reviewLearningContent\(content\.id, row\.id, result\)/)
  assert.match(catalog, /next\.add\(row\.id\)/)
  assert.match(catalog, /スワイプ後は一時的に非表示/)
  assert.match(vocabularyHistoryRow, /type="button"/)
  assert.match(vocabularyHistoryRow, /onClick=\{openDetails\}/)
  assert.match(vocabularyHistoryRow, /data-vocab-catalog-open-word/)
  // 記録の一覧の行は、単語帳に入れる項目を選んでいるあいだ（下部の「選ぶ」、2026-12-15）だけ選ぶ形になる。
  assert.doesNotMatch(vocabularyHistoryRow, /type="checkbox"/)
  assert.match(vocabularyHistoryRow, /aria-pressed=\{selecting \? selected : undefined\}/)
  assert.equal(vocabularyHistoryRow.match(/aria-pressed/g).length, 1)
  assert.match(catalog, /if \(supportsDirectReview\) return rows/)
  assert.match(catalog, /navigate\('wordDetail', \{ id: row\.id \}\)/)
  assert.match(catalog, /<CatalogRecordCounts/)
  assert.match(catalog, /data-learning-catalog-tools-toggle/)
  assert.match(catalog, /<CatalogTools/)
  assert.match(catalog, /open=\{toolsOpen\}/)
  assert.match(catalogTools, /aria-expanded=\{open\}/)
  assert.match(catalogTools, /learning-catalog-tools-collapsible/)
  assert.match(catalog, /className="sr-only" aria-live="polite" data-learning-catalog-swipe-message/)
  assert.match(catalog, /data-learning-catalog-view=\{viewId\}/)
  assert.match(catalog, /all: \{/)
  assert.match(catalog, /registered: \{/)
  assert.match(catalog, /hidden: \{/)
  assert.match(catalog, /touch-pan-y/)
  assert.match(catalog, /useHorizontalSwipe\(rowRef/)
  assert.match(catalog, /rightLabel: '学習項目に追加'/)
  assert.match(catalog, /leftLabel: '再表示しない'/)
  assert.match(catalog, /rightLabel: 'もっと先にする'/)
  assert.match(catalog, /leftLabel: '一覧から外す'/)
  assert.match(catalog, /overflow-x-hidden/)
  assert.match(catalog, /記録あり（日付なし）/)
  assert.match(catalog, /replaceParams\(\{ view: 'catalog', contentId: nextContentId, catalogView \}\)/)
  assert.match(store, /replaceParams: \(params = \{\}\) => set\(\{ params \}\)/)
  assert.match(store, /updateLearningContentPlanItem:/)
  assert.match(store, /reviewLearningContent:/)
  assert.match(store, /st\.params\?\.returnTo\?\.screen/)
  assert.match(catalogReview, /usage: Object\.freeze/)
  assert.match(catalogReview, /'koten-vocab'/)
  assert.match(catalogReview, /'koten-grammar'/)
  assert.match(catalogReview, /'koten-culture'/)
  assert.match(catalogReview, /'kanbun-vocab'/)
  assert.match(catalogReview, /'kanbun-grammar'/)
  assert.match(catalogReview, /'kanbun-culture'/)
  assert.match(catalogLib, /復習のおすすめ順/)
  assert.match(catalogLib, /最終学習日/)
  assert.match(catalogLib, /最終テスト日/)
  assert.match(css, /\.learning-catalog-tools-toggle\s*\{\s*display:\s*flex/s)
  assert.match(css, /\.learning-catalog-tools-collapsible\s*\{\s*display:\s*none/s)
  assert.equal(PERSISTED_PROGRESS_FIELDS.some((field) => /catalog|selected/i.test(field)), false)
})

test('一覧行の右・左スワイプを文脈別操作へ渡す', () => {
  assert.equal(
    learningContentCatalogSwipeAction({ x: 100, y: 100 }, { x: 170, y: 104 }),
    'right',
  )
  assert.equal(
    learningContentCatalogSwipeAction({ x: 170, y: 100 }, { x: 100, y: 104 }),
    'left',
  )
  assert.equal(
    learningContentCatalogSwipeAction({ x: 100, y: 100 }, { x: 120, y: 190 }),
    null,
  )
})

test('登録・非表示・手動優先度を全教材共通で持ち、優先項目を先に並べる', () => {
  const content = contentById('usage')
  const [first, second] = content.items.slice(0, 2)
  let plan = updateLearningContentPlan(undefined, content.id, first.id, 'register', 100)
  plan = updateLearningContentPlan(plan, content.id, first.id, 'raise-priority', 200)
  plan = updateLearningContentPlan(plan, content.id, first.id, 'raise-priority', 300)
  plan = updateLearningContentPlan(plan, content.id, second.id, 'hide', 400)
  const state = {
    ...createInitialLearningState(),
    learningNotebook: { ...createLearningNotebook(), contentPlan: plan },
  }
  const rows = learningContentCatalogRows({ ...content, items: [second, first] }, state)

  assert.equal(rows[0].id, first.id)
  assert.equal(rows[0].registered, true)
  assert.equal(rows[0].manualPriority, 2)
  assert.equal(rows[1].hidden, true)
  assert.deepEqual(learningContentPlanEntry(plan, content.id, first.id), {
    registered: true,
    hidden: false,
    priority: 2,
    registeredAt: 100,
    hiddenAt: null,
    updatedAt: 300,
  })
})

test('一覧から始めた各教材は選択順と一覧への帰り先を受け取る', () => {
  const files = [
    'VocabStudy.jsx',
    'KotenStudy.jsx',
    'KotenGrammarStudy.jsx',
    'KotenCultureStudy.jsx',
    'KotenInterpretationPrep.jsx',
    'KotenInterpretationQuiz.jsx',
    'KanbunStudy.jsx',
    'KanbunKundokuQuiz.jsx',
    'KanbunReadingQuiz.jsx',
    'ListeningQuiz.jsx',
  ]
  const sources = Object.fromEntries(files.map((file) => [
    file,
    readFileSync(new URL(`../src/screens/${file}`, import.meta.url), 'utf8'),
  ]))
  for (const file of files) {
    assert.match(sources[file], /params\.preserveOrder|params\.returnTo/, file)
  }
  for (const file of [
    'VocabStudy.jsx',
    'KotenGrammarStudy.jsx',
    'KotenCultureStudy.jsx',
    'KotenInterpretationQuiz.jsx',
    'KanbunStudy.jsx',
    'KanbunKundokuQuiz.jsx',
    'KanbunReadingQuiz.jsx',
    'ListeningQuiz.jsx',
  ]) {
    assert.match(sources[file], /params\.returnTo\?\.screen/, `${file}: 一覧への帰り先`)
  }

  const math = readFileSync(new URL('../src/screens/MathSolve.jsx', import.meta.url), 'utf8')
  const writing = readFileSync(new URL('../src/screens/WritingPlay.jsx', import.meta.url), 'utf8')
  const readingPrep = readFileSync(new URL('../src/screens/ReadingPrep.jsx', import.meta.url), 'utf8')
  const reader = readFileSync(new URL('../src/screens/Reader.jsx', import.meta.url), 'utf8')
  const summary = readFileSync(new URL('../src/screens/ReadingSummary.jsx', import.meta.url), 'utf8')
  assert.match(math, /params\.problemIds/)
  assert.match(math, /params\.returnTo\?\.screen/)
  assert.match(writing, /params\.returnTo\?\.screen/)
  // 読解の準備から始める暗記・テストは準備（読む画面の①の段）へ戻り、本文から戻る先は読む画面が持つ。
  // 場面の束が持ち越していた params.returnTo は、束をなくして（2026-12-18、requests/2026-12-18-reading-key-points.json）確かめない。
  assert.match(readingPrep, /returnTo: \{ screen: 'readingPrep', params: \{ passageId \} \}/)
  assert.match(reader, /readingSummary', \{ passageId, returnTo: params\.returnTo \}/)
  assert.match(summary, /教材一覧へ戻る/)
})

test('記録の切替と数は画面下部の枠に置き、しぼり込み・並び替え・見方は畳める', () => {
  const tools = readFileSync(new URL('../src/components/CatalogTools.jsx', import.meta.url), 'utf8')
  const catalog = readFileSync(new URL('../src/components/LearningContentCatalog.jsx', import.meta.url), 'utf8')
  const decks = readFileSync(new URL('../src/screens/VocabDecks.jsx', import.meta.url), 'utf8')
  const normalList = readFileSync(new URL('../src/components/NormalLearningRecordList.jsx', import.meta.url), 'utf8')

  // 畳む器は、いつも見えるタブ・開閉ボタン・閉じているあいだ隠れる入れ物でできている。
  assert.match(tools, /\{tabs\}/)
  assert.match(tools, /aria-expanded=\{open\}/)
  assert.match(tools, /!open && 'learning-catalog-tools-collapsible'/)

  // 24教材の一覧は、教材選び・検索・並び替え・一覧を再表示を畳む側へ入れる。
  const catalogInside = catalog.slice(catalog.indexOf('<CatalogTools'), catalog.indexOf('</CatalogTools>'))
  for (const token of [
    'data-learning-catalog-content-select',
    'data-learning-catalog-search',
    'data-learning-catalog-sort',
    'data-learning-catalog-restore',
  ]) {
    assert.ok(catalogInside.includes(token), `24教材の一覧: ${token}`)
  }

  // 英単語の一覧も同じで、10分野・学習状況・並び替え・見方の切替を畳む。
  const decksInside = decks.slice(decks.indexOf('<CatalogTools'), decks.indexOf('</CatalogTools>'))
  for (const token of [
    'data-vocab-catalog-field-filter',
    'data-vocab-catalog-status-filter',
    'data-vocab-catalog-sort',
    'data-vocab-catalog-restore',
    '<LevelViewTabs',
  ]) {
    assert.ok(decksInside.includes(token), `英単語の一覧: ${token}`)
  }

  // スワイプの案内は、上の部分の1段目（細くした学習・テストのタブの横）に置く。段は増やさない
  // （2026-11-27 に、上の部分をまとめる依頼で一覧の中から移した。requests/2026-11-27-catalog-top-compact.json）。
  const catalogTools = catalog.slice(catalog.indexOf('<CatalogTools'), catalog.indexOf('</CatalogTools>'))
  const decksTools = decks.slice(decks.indexOf('<CatalogTools'), decks.indexOf('</CatalogTools>'))
  assert.ok(catalogTools.includes('data-learning-catalog-swipe-guide'), '24教材の一覧: スワイプの案内は上の部分の1段目')
  assert.ok(decksTools.includes('data-vocab-catalog-swipe-guide'), '英単語の一覧: スワイプの案内は上の部分の1段目')
  // 2026-12-08 から、記録の切替・数・案内・しぼり込みボタンは画面下部の枠の「一覧」へ描く
  // （requests/2026-12-08-catalog-tools-dock.json）。1段目に数と案内、2段目に切替としぼり込みボタン。
  assert.match(tools, /createPortal\([^]*?data-catalog-dock[^]*?dock\.catalogSlot/, '切替・数・案内は下部の枠の「一覧」')
  assert.match(tools, /data-catalog-tools-status-row>[^]*?\{guide\}[^]*?data-catalog-tools-controls-row>[^]*?\{tabs\}[^]*?\{toggle\}/, '1段目に案内、2段目に切替とボタン')
  // 教材の通常画面は、隠した行があるときだけ一覧の下に戻す入口を出す。
  assert.match(normalList, /\{dismissedIds\.size > 0 && \(/)
  assert.ok(
    normalList.indexOf('data-normal-learning-record-rows') < normalList.indexOf('data-normal-learning-record-restore'),
    '通常一覧: 一覧を再表示は一覧の下',
  )

  // 古典・漢文・熟語の一覧も、見方の切替とボタンの1行だけを残し、学年・分野・検索を畳む。
  // 開いたかどうかは params に置き、暗記・テストから戻っても同じ見え方で始める。
  for (const [file, tokens] of [
    ['KanbunCatalog', ['学年・難しさから選ぶ', '分野から選ぶ', 'setQuery']],
    ['KotenList', ['setListCategory']],
    ['KotenGrammar', ['setQuery', 'setCategory']],
    ['KotenCulture', ['setQuery', 'setCategory']],
    ['Phrases', ['{kindTabs}', 'setQuery', 'setLevelFilter', 'setFamilyFilter']],
  ]) {
    const source = readFileSync(new URL(`../src/screens/${file}.jsx`, import.meta.url), 'utf8')
    const start = source.indexOf('<CatalogTools')
    const inside = source.slice(start, source.indexOf('</CatalogTools>'))
    assert.ok(start >= 0, `${file}: 畳む器`)
    // 学ぶ／一覧を確認の切替は画面の行き来なので、一覧の上に残す（2026-12-08）。
    assert.match(inside, /viewTabs=\{\(\s*<LearningViewTabs/, `${file}: 見方の切替は一覧の上`)
    assert.match(source, /useScreenParam\('filtersOpen', readOpen\)/, `${file}: 開閉は params`)
    for (const token of tokens) assert.ok(inside.includes(token), `${file}: ${token}`)
  }
})
