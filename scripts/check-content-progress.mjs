import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  LEARNING_STATUS_KEYS,
  QUIZ_STATUS_KEYS,
  statusTotal,
} from '../src/lib/contentProgress.js'
import {
  LEARNING_CONTENTS,
  LEARNING_CONTENT_GROUPS,
  buildLearningContentProgress,
} from '../src/lib/learningContentProgress.js'
import { createInitialLearningState } from '../src/store/useStore.js'
import { PERSISTED_PROGRESS_FIELDS } from '../src/lib/progressCode.js'
import {
  RESET_PRESERVED_PROGRESS_FIELDS,
  RESETTABLE_PROGRESS_FIELDS,
} from '../src/lib/progressReset.js'

const expected = [
  ['vocab', 'src/screens/VocabLevels.jsx'],
  ['usage', 'src/screens/Phrases.jsx'],
  ['grammar', 'src/screens/Grammar.jsx'],
  ['listening', 'src/screens/Listening.jsx'],
  ['dictation', 'src/screens/Dictation.jsx'],
  ['etymology', 'src/screens/Roots.jsx'],
  ['reading', 'src/screens/ReadingList.jsx'],
  ['basic-reading', 'src/screens/BasicReading.jsx'],
  ['conversation', 'src/screens/Conversation.jsx'],
  ['writing', 'src/screens/Writing.jsx'],
  ['koten-vocab', 'src/screens/KotenList.jsx'],
  ['koten-grammar', 'src/screens/KotenGrammar.jsx'],
  ['koten-culture', 'src/screens/KotenCulture.jsx'],
  ['koten-reading', 'src/screens/KotenInterpretationList.jsx'],
  ['kanbun-vocab', 'src/screens/KanbunCatalog.jsx'],
  ['kanbun-grammar', 'src/screens/KanbunCatalog.jsx'],
  ['kanbun-culture', 'src/screens/KanbunCatalog.jsx'],
  ['kanbun-kundoku', 'src/screens/KanbunKundoku.jsx'],
  ['kanbun-reading', 'src/screens/KanbunReading.jsx'],
  // 国語の語彙は、公開した分野ごとの教材。分野のトップ（KokugoVocab.jsx）で進み具合を示す（2026-12-11）。
  ['kokugo-kanji-write', 'src/screens/KokugoVocab.jsx'],
  ['kokugo-kanji-read', 'src/screens/KokugoVocab.jsx'],
  ['kokugo-yoji', 'src/screens/KokugoVocab.jsx'],
  ['kokugo-kotowaza', 'src/screens/KokugoVocab.jsx'],
  ['kokugo-abstract', 'src/screens/KokugoVocab.jsx'],
  ['gendai', 'src/screens/GendaiHome.jsx'],
  ['literature', 'src/screens/LiteratureLibrary.jsx'],
  ['math', 'src/screens/MathMap.jsx'],
  ['math-history', 'src/screens/MathHistory.jsx'],
  ['math-exam', 'src/screens/MathExam.jsx'],
  ['math-calc', 'src/screens/MathCalc.jsx'],
  // 社会・理科は、重要語句と演習を教科のホーム（社会と理科で共通の部品）で示す。
  ['social-terms', 'src/screens/SubjectHome.jsx'],
  ['social-practice', 'src/screens/SubjectHome.jsx'],
  ['science-terms', 'src/screens/SubjectHome.jsx'],
  ['science-practice', 'src/screens/SubjectHome.jsx'],
]

const detailDisplays = [
  'src/components/LevelPicker.jsx',
  'src/screens/Diagnostic.jsx',
  'src/screens/EtymologyPack.jsx',
  // 漢文のホーム（国語アプリの中）は英語アプリのホームと同じくコンテンツを選ぶだけの画面。進み具合は各コンテンツのトップで示す。
  'src/screens/KotenList.jsx',
  'src/screens/ReadingPrep.jsx',
  'src/screens/RootDetail.jsx',
  'src/screens/VocabDecks.jsx',
  'src/screens/VocabGroups.jsx',
  'src/screens/WordDetail.jsx',
]

assert.deepEqual(LEARNING_CONTENTS.map((content) => content.id), expected.map(([id]) => id))
assert.deepEqual(LEARNING_CONTENT_GROUPS.map((group) => group.id), [
  'english',
  'classics',
  'kanbun',
  'gendai',
  'kokugo',
  'other',
  'social',
  'science',
])

const rows = buildLearningContentProgress(createInitialLearningState())
for (const row of rows) {
  const ids = row.items.map((item) => item?.id).filter(Boolean)
  assert.ok(ids.length > 0, `${row.id}: 教材母集団が空です`)
  assert.equal(new Set(ids).size, ids.length, `${row.id}: 教材IDが重複しています`)
  assert.equal(statusTotal(row.progress.learning, LEARNING_STATUS_KEYS), row.progress.total)
  assert.equal(row.progress.learning.unlearned, row.progress.total)
  if (!row.hasQuiz) {
    // テストのない教材：語源（英単語の記録を共有）と数学の歴史（2026-10-25 にテストを削除）。
    assert.ok(['etymology', 'math-history'].includes(row.id), `${row.id}: クイズなし教材が想定外です`)
    if (row.id === 'etymology') assert.equal(row.store, 'srs', '語源学習は英単語の記録を共有していません')
    assert.equal(row.progress.quizTotal, 0, `${row.id}: クイズ母数が残っています`)
    assert.equal(statusTotal(row.progress.quiz, QUIZ_STATUS_KEYS), 0)
  } else if (row.quizItems) {
    assert.equal(statusTotal(row.progress.quiz, QUIZ_STATUS_KEYS), row.progress.quizTotal)
    assert.equal(row.progress.quiz.unanswered, row.progress.quizTotal)
    assert.ok(row.quizUnit, `${row.id}: クイズ側の単位がありません`)
    const quizIds = row.quizItems.map((item) => item?.id).filter(Boolean)
    assert.equal(new Set(quizIds).size, quizIds.length, `${row.id}: 出題IDが重複しています`)
    assert.equal(row.progress.quizTotal, quizIds.length, `${row.id}: テスト母数が出題数と違います`)
    assert.ok(row.quizDomain, `${row.id}: 出題単位の集計に domain がありません`)
  } else {
    assert.equal(statusTotal(row.progress.quiz, QUIZ_STATUS_KEYS), row.progress.quizTotal)
    assert.equal(row.progress.quiz.unanswered, row.progress.quizTotal)
    assert.ok(row.quizUnit, `${row.id}: クイズ側の単位がありません`)
    assert.equal(row.progress.quizTotal, row.progress.total, `${row.id}: クイズ母数が教材数と違います`)
  }
}

// 出題単位で数える教材は、その画面のテスト結果保存とセットで成立する。
for (const [file, marker] of [
  ['src/screens/KotenGrammarQuiz.jsx', "recordQuizResult('koten-grammar', question.id"],
  ['src/screens/KotenCultureQuiz.jsx', "recordQuizResult('koten-culture', question.id"],
]) {
  const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
  assert.ok(source.includes(marker), `${file}: 出題単位のテスト結果保存がありません`)
}

// 共通の入口カードは中で3色バーを描くので、直接の呼び出しと同じ扱いにする。
const showsStatusBars = (source) => source.includes('LearningStatusBars')
  || source.includes('StatusDistributionBar')
  || source.includes('LearningEntryCard')

for (const [id, file] of expected) {
  const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
  assert.ok(
    showsStatusBars(source) || source.includes('statusFor='),
    `${id}: 主画面 ${file} に共通3色バーがありません`,
  )
}

for (const file of detailDisplays) {
  const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
  assert.ok(showsStatusBars(source), `${file}: 詳細表示に共通3色バーがありません`)
}

const entryCardSource = readFileSync(
  new URL('../src/components/LearningEntryCard.jsx', import.meta.url),
  'utf8',
)
assert.ok(
  /<LearningStatusBars[\s\S]*?units=\{units\}/.test(entryCardSource),
  '共通の入口カードが数え方つきの3色バーを描いていません',
)

// <LearningEntryCard ...> の属性だけを取り出す（属性値の {} 内は入れ子として飛ばす）。
function jsxCallSites(source, name) {
  const sites = []
  const open = `<${name}`
  let index = source.indexOf(open)
  while (index !== -1) {
    let cursor = index + open.length
    let depth = 0
    let quote = null
    while (cursor < source.length) {
      const character = source[cursor]
      if (quote) {
        if (character === quote) quote = null
      } else if (character === '"' || character === "'" || character === '`') {
        quote = character
      } else if (character === '{') depth += 1
      else if (character === '}') depth -= 1
      else if (depth === 0 && character === '>') break
      cursor += 1
    }
    sites.push(source.slice(index, cursor + 1))
    index = source.indexOf(open, cursor)
  }
  return sites
}

for (const [file, marker] of [
  ['src/components/ReadingComprehensionCheck.jsx', "recordContentQuizResult('reading', passageId"],
  ['src/screens/LiteratureReader.jsx', "'literature',"],
  ['src/screens/GendaiLesson.jsx', 'recordContentQuizResult(GENDAI_QUIZ_DOMAIN, gendaiQuestionId(passage, lesson)'],
  ['src/screens/MathSolve.jsx', "recordContentQuizResult('math', p.id"],
  ['src/store/useStore.js', 'domain: MATH_EXAM_QUIZ_DOMAIN, itemId: problemId'],
  // 社会・理科の語句テストは語句ごと、演習は問題ごとに、全教材共通の結果（contentQuizResults）へ残す。
  ['src/screens/SubjectQuiz.jsx', 'recordQuizResult(meta.termDomain, question.termId'],
  ['src/store/useStore.js', 'domain: meta.practiceDomain, itemId: questionId'],
]) {
  const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
  assert.ok(source.includes(marker), `${file}: 教材別テスト結果の保存がありません`)
}

for (const file of ['src/screens/MyLearning.jsx', 'src/screens/Progress.jsx']) {
  const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
  assert.ok(source.includes('buildLearningContentProgress'), `${file}: 全教材集計を使っていません`)
  assert.ok(source.includes('LearningStatusBars'), `${file}: 共通3色バーを使っていません`)
  assert.ok(source.includes('showQuiz={content.hasQuiz}'), `${file}: 語源のクイズ表示を隠せません`)
}

const myLearningSource = readFileSync(new URL('../src/screens/MyLearning.jsx', import.meta.url), 'utf8')
assert.ok(myLearningSource.includes('LearningStatusLegend'), '暗記・テストの記録に共通の見方がありません')
assert.ok(myLearningSource.includes('showLegend={false}'), '教材カードごとの重複した見方が残っています')
assert.ok(myLearningSource.includes('data-learning-record-summary'), '暗記・テストの記録に全体まとめがありません')

// どの画面でも「全300語」「全136問」のように数え方を示す。単位なしの棒は作らない。
const barCallSites = /<(LearningStatusBars|StatusDistributionBar)\b((?:[^<>]|\n)*?)\/>/g
const unitlessBars = []
for (const relative of [
  ...expected.map(([, file]) => file),
  ...detailDisplays,
  'src/screens/MyLearning.jsx',
  'src/screens/Progress.jsx',
  'src/screens/EtymologyPack.jsx',
  'src/screens/Grammar.jsx',
  'src/screens/KanbunHome.jsx',
  'src/screens/KotenGrammar.jsx',
  'src/screens/KotenCulture.jsx',
  'src/screens/KotenInterpretationList.jsx',
  'src/screens/LiteratureLibrary.jsx',
  'src/screens/MathMap.jsx',
  'src/screens/ReadingPrep.jsx',
  'src/screens/Roots.jsx',
  'src/screens/Writing.jsx',
]) {
  const source = readFileSync(new URL(`../${relative}`, import.meta.url), 'utf8')
  for (const match of source.matchAll(barCallSites)) {
    if (!/units=|unit=/.test(match[2])) unitlessBars.push(`${relative}: ${match[0].slice(0, 60)}`)
  }
  for (const site of jsxCallSites(source, 'LearningEntryCard')) {
    if (/status=/.test(site) && !/units=/.test(site)) {
      unitlessBars.push(`${relative}: ${site.slice(0, 60)}`)
    }
  }
}
assert.deepEqual(unitlessBars, [], `単位のない進捗バー: ${unitlessBars.join(' / ')}`)

const barSource = readFileSync(
  new URL('../src/components/LearningStatusBars.jsx', import.meta.url),
  'utf8',
)
for (const label of ['学習済', '復習中', '未学習', '正解', '不正解', '未回答']) {
  assert.ok(barSource.includes(`label: '${label}'`), `共通バーに「${label}」がありません`)
}

const covered = [...RESETTABLE_PROGRESS_FIELDS, ...RESET_PRESERVED_PROGRESS_FIELDS]
assert.equal(new Set(covered).size, covered.length, '保存項目のリセット分類が重複しています')
assert.deepEqual([...covered].sort(), [...PERSISTED_PROGRESS_FIELDS].sort())
assert.ok(PERSISTED_PROGRESS_FIELDS.includes('contentQuizResults'))

const total = rows.reduce((sum, row) => sum + row.progress.total, 0)
const quizTotal = rows.reduce((sum, row) => sum + row.progress.quizTotal, 0)
console.log('学習コンテンツ3区分監査: OK')
console.log(`  教材: ${rows.length}カテゴリ・${total.toLocaleString('ja-JP')}項目`)
console.log(`  主画面: ${new Set(expected.map(([, file]) => file)).size}画面 / 表示漏れ0`)
console.log(`  詳細表示: ${detailDisplays.length}画面・共通部品 / 共通3色表示あり`)
console.log('  学習: 学習済・復習中・未学習 / 各カテゴリで母数一致')
console.log('  単位: 全画面の進捗バーに数え方を表示（単位なし0件）')
console.log(`  テスト: 正解・不正解・未回答 / 出題 ${quizTotal.toLocaleString('ja-JP')}問・各カテゴリで母数一致`)
console.log(`  保存: ${PERSISTED_PROGRESS_FIELDS.length}項目 / 新規テスト結果の往復・リセット対象を確認`)
