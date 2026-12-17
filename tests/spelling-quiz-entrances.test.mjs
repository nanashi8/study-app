// 英単語・熟語のテストの入口が、すべて「意味」と「スペル」の2つになっていることを確かめる。
// 依頼 requests/2026-12-11-vocab-test-meaning-spelling.json の entrances-two。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { SCENE_BUNDLES, sceneBundleLaunch } from '../src/lib/sceneBundles.js'
import { wordBookLaunchTarget } from '../src/lib/wordBookLaunch.js'

const ROOT = new URL('..', import.meta.url).pathname
const files = []
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path)
    else if (/\.(js|jsx)$/.test(name)) files.push(path)
  }
}
walk(join(ROOT, 'src'))

// テストの画面を名前で持つだけで、入口ではないファイル（画面の登録・行き先の決まり・出題バランスの枠など）。
const NOT_ENTRANCES = new Set([
  'src/App.jsx',
  'src/lib/navigationPolicy.js',
  'src/lib/learnerVisibility.js',
  'src/lib/contentSettings.js',
  'src/lib/appHome.js',
  'src/components/VocabMixConsole.jsx',
  'src/lib/vocabSessionProgress.js',
  'src/screens/VocabQuiz.jsx',
  'src/screens/PhraseQuiz.jsx',
  'src/screens/SpellingQuiz.jsx',
])

// 意味のテストのままにする入口（理由つき）。台帳の decisions と同じ。
const MEANING_ONLY = new Map([
  ['src/screens/EnglishMap.jsx', '学習マップの適応バトル（龍脈）。テストの入口ではなく戦いの仕組み'],
  ['src/lib/learningAnalyticsReport.js', '学習分析のおすすめ。意味の記録から弱い語を出す'],
])

const QUIZ_SCREEN = /['"](vocabQuiz|phraseQuiz)['"]/

test('vocabQuiz・phraseQuiz へ入るファイルは、すべてスペルのテストの入口も持つ', () => {
  const entrances = []
  for (const path of files) {
    const rel = relative(ROOT, path)
    const source = readFileSync(path, 'utf8')
    if (!QUIZ_SCREEN.test(source) || NOT_ENTRANCES.has(rel)) continue
    entrances.push(rel)
    if (MEANING_ONLY.has(rel)) continue
    assert.match(
      source,
      /spellingQuizParams|quizType|'spelling'|onSpellingQuiz/,
      `${rel} は意味のテストへ入るのに、スペルのテストの入口がない`,
    )
  }
  // 入口の数が減ったり増えたりしたら、ここで気づく（2026-12-11 に数えた）。
  assert.deepEqual(entrances.sort(), [
    'src/components/IdiomFormGuide.jsx',
    'src/lib/learningAnalyticsReport.js',
    'src/lib/sceneBundles.js',
    'src/lib/wordBookLaunch.js',
    'src/screens/BasicReadingPrep.jsx',
    'src/screens/CustomWords.jsx',
    'src/screens/EnglishMap.jsx',
    'src/screens/EtymologyPack.jsx',
    // 2026-12-17、語の成り立ちの元の語から開く同じ語源の単語の一覧（意味・スペルの2つのボタン。requests/2026-12-17-etymology-origin-word-lists.json）。
    'src/screens/OriginWords.jsx',
    'src/screens/Phrases.jsx',
    'src/screens/ReadingPrep.jsx',
    'src/screens/ReadingSummary.jsx',
    'src/screens/RootDetail.jsx',
    'src/screens/SessionResult.jsx',
    'src/screens/VocabDecks.jsx',
    'src/screens/VocabGroups.jsx',
    'src/screens/VocabLevels.jsx',
  ])
})

test('英単語・熟語の入口カードは、意味のテストの数だけスペルのテストを持つ', () => {
  const cardFiles = [
    'src/screens/VocabLevels.jsx',
    'src/screens/VocabGroups.jsx',
    'src/screens/VocabDecks.jsx',
    'src/screens/Phrases.jsx',
    'src/screens/ReadingPrep.jsx',
    'src/screens/BasicReadingPrep.jsx',
    'src/screens/SceneBundles.jsx',
  ]
  for (const rel of cardFiles) {
    const source = readFileSync(join(ROOT, rel), 'utf8')
    const quiz = source.match(/\bonQuiz=/g)?.length ?? 0
    const spelling = source.match(/\bonSpellingQuiz=/g)?.length ?? 0
    assert.ok(quiz > 0, `${rel} に入口カードがない`)
    assert.equal(spelling, quiz, `${rel}：意味のテスト ${quiz}か所・スペルのテスト ${spelling}か所`)
  }
  // 入口カード以外のボタンの並び（意味・スペルの2つ。2026-12-11 に利用者の指示で「意味テスト」「スペルテスト」から短くした）。
  for (const rel of [
    'src/components/IdiomFormGuide.jsx',
    'src/screens/ReadingSummary.jsx',
    'src/components/SceneBundles.jsx',
    'src/components/WordListSheet.jsx',
    'src/screens/MyList.jsx',
    'src/components/CustomCardItems.jsx',
    'src/screens/Phrases.jsx',
  ]) {
    const source = readFileSync(join(ROOT, rel), 'utf8')
    assert.match(source, /[>'"]意味['"<]|>\s*意味\s*</, `${rel} に「意味」のボタンがない`)
    assert.match(source, /[>'"]スペル['"<]|>\s*スペル\s*</, `${rel} に「スペル」のボタンがない`)
  }
  for (const rel of ['src/screens/RootDetail.jsx', 'src/screens/EtymologyPack.jsx']) {
    const source = readFileSync(join(ROOT, rel), 'utf8')
    assert.match(source, /data-etymology-word-spelling-action/, `${rel} にスペルのテストのボタンがない`)
  }
  assert.match(readFileSync(join(ROOT, 'src/screens/OriginWords.jsx'), 'utf8'), /data-origin-word-spelling-action/, 'OriginWords.jsx にスペルのテストのボタンがない')
})

test('単語帳・場面の束の行き先は、スペルを選ぶとスペルのテストになる', () => {
  for (const domain of ['vocab', 'phrases']) {
    const meaning = wordBookLaunchTarget(domain, 'quiz', ['x'], { title: 't' })
    const spelling = wordBookLaunchTarget(domain, 'spelling', ['x'], { title: 't' })
    assert.equal(meaning.params.quizType, undefined)
    assert.equal(spelling.params.quizType, 'spelling')
    assert.equal(spelling.screen, meaning.screen)
  }
  // 英単語・熟語のほかの教材は、スペルを渡しても今までのテストのまま。
  assert.equal(wordBookLaunchTarget('grammar', 'spelling', ['x'], {}).params.quizType, undefined)
  const bundle = SCENE_BUNDLES[0]
  assert.equal(sceneBundleLaunch(bundle, 'quiz').params.quizType, undefined)
  const spelling = sceneBundleLaunch(bundle, 'spelling')
  assert.equal(spelling.screen, 'vocabQuiz')
  assert.equal(spelling.params.quizType, 'spelling')
})

test('利用者に確かめた形（入口・1文字ずつ・記号・構文・1文字ごとの正誤・記録）が依頼台帳に残っている', () => {
  const ledger = JSON.parse(readFileSync(join(ROOT, 'requests/2026-12-11-vocab-test-meaning-spelling.json'), 'utf8'))
  const answers = ledger.asked.join('\n')
  for (const word of ['入口を2つに', '1文字ずつ', '意味と別に持つ', '文字数を枠で指定', '決まり切った表現部分', '1文字ごと']) {
    assert.ok(answers.includes(word), `確認への回答「${word}」が台帳にない`)
  }
  assert.ok(ledger.decisions.length >= 5)
})

test('入口と進み具合の名前は「意味」「スペル」で、「意味テスト」「スペルテスト」は画面に出さない', () => {
  const found = files
    .map((path) => relative(ROOT, path))
    .filter((rel) => /意味テスト|スペルテスト/.test(readFileSync(join(ROOT, rel), 'utf8')))
  assert.deepEqual(found, [], '「意味テスト」「スペルテスト」が残っている')
  const card = readFileSync(join(ROOT, 'src/components/LearningEntryCard.jsx'), 'utf8')
  assert.match(card, /spellingQuizLabel = 'スペル'/)
  assert.match(card, /'意味' : quizLabel/)
})
