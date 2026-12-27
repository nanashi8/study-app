// 長文の一覧のカード：タイトルとともにジャンル名と語数、その下に［要点の確認］［本文を読む］（requests/2026-12-18-reading-entry-genre.json）。
// 2026-12-18 利用者「準備して読むを、「要点の確認」にしなさい。…要点の確認と本文を読むは、長文のタイトルと一緒に表示すれば良い…
//   単語を場面を選んで確認する機能は不要。長文のタイトルとともに、受験生が読むためのジャンル名と語数は表示しなさい。」
// 確認への回答：長文一覧と基礎長文の一覧も（12-08 の「本文◯語は不要・ボタン廃止」を上書き）、ジャンル名は文章の種類。
// 中身（99本のジャンル名と語数）はデータで全件、カードの作りは3つの一覧の部品を読む。開いて押すのは tests/reading-entry-title.test.mjs（92本）と
// tests/reading-key-points-screen.test.mjs（3つの一覧の代表から要点へ）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { englishReadingTextsWithAnalyses } from '../scripts/lib/english-reading-sentences.mjs'
import { PASSAGE_GENRES, READING_GENRES, readingGenreFor } from '../src/data/reading-genres.js'
import { BASIC_READING_KINDS } from '../src/data/basic-reading/index.js'
import { READING_KEY_POINT_ITEMS } from '../src/lib/readingKeyPoints.js'
import { passageWordCount } from '../src/data/reading-study.js'
import { basicReadingWordCount } from '../src/lib/basicReading.js'
import { literatureWordCount } from '../src/data/public-domain-literature.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const TEXTS = (await englishReadingTextsWithAnalyses()).filter((text) => text.kind !== 'writing')

test('英語の長文の全部（99本）に、文章の種類のジャンル名が1つある', () => {
  assert.equal(TEXTS.length, 99 + 4)
  const counts = {}
  for (const text of TEXTS) {
    const genre = readingGenreFor(text.id, text.passage)
    assert.ok(READING_GENRES.includes(genre), `${text.id}：${genre}`)
    counts[genre] = (counts[genre] ?? 0) + 1
  }
  // 長文42本と名作7作品は本文を読んで決めた表、基礎長文50本は作るときに決めた種類から。
  assert.deepEqual(Object.keys(PASSAGE_GENRES).sort(), TEXTS.filter((text) => text.kind !== 'basic').map((text) => text.id).sort())
  for (const text of TEXTS.filter((entry) => entry.kind === 'basic')) {
    assert.ok(BASIC_READING_KINDS[text.passage.kind], `${text.id}：種類 ${text.passage.kind}`)
    assert.equal(PASSAGE_GENRES[text.id], undefined, `${text.id}：表と種類の二重`)
  }
  assert.equal(Object.values(counts).reduce((sum, count) => sum + count, 0), 103)
})

test('読解の要点の項目の99本は、ジャンル名と、本文の数え方どおりの語数を持つ', () => {
  assert.equal(READING_KEY_POINT_ITEMS.length, 99 + 4)
  for (const item of READING_KEY_POINT_ITEMS) {
    const text = TEXTS.find((entry) => entry.id === item.id)
    assert.equal(item.genre, readingGenreFor(item.id, text.passage), item.id)
    const expected = { passage: passageWordCount, basic: basicReadingWordCount, literature: literatureWordCount }[item.group](text.passage)
    assert.equal(item.words, expected, `${item.id}：語数`)
    assert.ok(item.words >= 50, `${item.id}：${item.words}語`)
  }
})

test('3つの一覧（長文を読む・基礎長文・名作の英語）のカードは、タイトルとともにジャンル名と語数、その下に要点の確認と本文を読む', () => {
  const parts = read('src/components/ReadingEntryParts.jsx')
  assert.match(parts, /'要点の確認'/)
  assert.match(parts, /'本文を読む'/)
  assert.match(parts, /語`/)
  const lists = {
    'src/screens/ReadingList.jsx': {
      genre: /<ReadingGenreWords genre=\{readingGenreFor\(p\.id\)\} words=\{passageWordCount\(p\)\} \/>/,
      keyPoints: /onKeyPoints=\{\(\) => navigate\('readingKeyPoints', \{ passageId: p\.id \}\)\}/,
      read: /onRead=\{\(\) => navigate\('reader', \{ passageId: p\.id, readingView: 'words' \}\)\}/,
    },
    'src/screens/BasicReading.jsx': {
      genre: /<ReadingGenreWords genre=\{readingGenreFor\(passage\.id, passage\)\} words=\{basicReadingWordCount\(passage\)\} \/>/,
      keyPoints: /onKeyPoints=\{\(\) => navigate\('readingKeyPoints', \{ passageId: passage\.id \}\)\}/,
      read: /onRead=\{\(\) => navigate\('basicReadingLesson', \{ passageId: passage\.id, readingView: 'words' \}\)\}/,
    },
    // 読解の要点の一覧は 12-18 に「長文を読む」と重なるのでなくし、名作の英語は名作の一覧のカードに置いた（requests/2026-12-18-reading-key-points-merge.json）。
    'src/screens/LiteratureLibrary.jsx': {
      genre: /<ReadingGenreWords genre=\{readingGenreFor\(work\.id\)\} words=\{literatureWordCount\(work\)\} \/>/,
      keyPoints: /onKeyPoints=\{\(\) => navigate\('readingKeyPoints', \{ passageId: work\.id \}\)\}/,
      read: /onRead=\{\(\) => navigate\('literatureReader', \{ workId: work\.id \}\)\}/,
    },
  }
  for (const [path, patterns] of Object.entries(lists)) {
    const source = read(path)
    for (const [name, pattern] of Object.entries(patterns)) assert.match(source, pattern, `${path}：${name}`)
    // 「準備して読む」と、場面ごとの束・場面を選んで単語を確かめる欄は出さない。
    assert.doesNotMatch(source, /準備して読む|SceneBundle|sceneBundle|data-scene-bundle/, path)
  }
})
