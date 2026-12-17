// 読解の要点（requests/2026-12-18-reading-key-points.json）。
// 2026-12-18 利用者「削除を中止して、場面の束から読むを、読解の要点に変更しなさい。また、読解の要点のない長文に追加作成しなさい。」
// 確認への回答：中身は両方（上に文章の流れと主張、下にキーポイントの一覧）、対象は英語の長文の全部。
// 中身はデータで全件（99本）を確かめ、画面は部品の配線と並びを読む。
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { englishReadingSentences, englishReadingTextsWithAnalyses } from '../scripts/lib/english-reading-sentences.mjs'
import { READING_KEYPOINTS } from '../src/data/reading-keypoints.js'
import { READING_PARAGRAPH_GUIDES } from '../src/data/reading-paragraph-guides.js'
import { GIST_LABELS, READING_GISTS } from '../src/data/reading-gists.js'
import {
  READING_KEY_POINT_GROUPS,
  READING_KEY_POINT_ITEMS,
  readingKeyPointLevels,
  readingKeyPointsFor,
} from '../src/lib/readingKeyPoints.js'

const ROOT = new URL('..', import.meta.url).pathname
const read = (path) => readFileSync(join(ROOT, path), 'utf8')
const TEXTS = (await englishReadingTextsWithAnalyses()).filter((text) => text.kind !== 'writing')
const SENTENCES = englishReadingSentences()

test('英語の長文の全部（99本）が読解の要点の一覧に入り、種類ごとの数が合う', () => {
  assert.equal(TEXTS.length, 99)
  const byKind = Object.groupBy(TEXTS, (text) => text.kind)
  assert.deepEqual(Object.fromEntries(Object.entries(byKind).map(([kind, list]) => [kind, list.length])), { passage: 42, basic: 50, literature: 7 })
  assert.deepEqual(READING_KEY_POINT_ITEMS.map((item) => item.id).sort(), TEXTS.map((text) => text.id).sort())
  for (const text of TEXTS) {
    const item = READING_KEY_POINT_ITEMS.find((entry) => entry.id === text.id)
    assert.equal(item.group, text.kind, `${text.id}：組`)
    assert.ok(item.title && item.emoji, `${text.id}：見出し`)
  }
  assert.deepEqual(READING_KEY_POINT_GROUPS.map((group) => group.id), ['passage', 'basic', 'literature'])
  // 級で分ける組は、どの級を選んでも1本以上ある。
  for (const group of ['passage', 'basic']) {
    for (const level of readingKeyPointLevels(group)) {
      assert.ok(READING_KEY_POINT_ITEMS.some((item) => item.group === group && item.level === level.id), `${group} ${level.id}`)
    }
  }
})

test('英語の長文の全部に、本文を読んで書いた主張・結末がある（英作文の問題文には置かない）', () => {
  assert.deepEqual(Object.keys(READING_GISTS).sort(), TEXTS.map((text) => text.id).sort())
  for (const [id, gist] of Object.entries(READING_GISTS)) {
    assert.ok(GIST_LABELS.includes(gist.label), `${id}：見出し ${gist.label}`)
    assert.ok(gist.text.length >= 40 && gist.text.length <= 200, `${id}：${gist.text.length}字（40〜200字）`)
    assert.match(gist.text, /。$/, `${id}：文で終える`)
    // 英字は略語（AI など大文字だけの語）に限る。英文の引用をしない。
    assert.doesNotMatch(gist.text, /[a-z]/, `${id}：日本語で書く`)
  }
  // 種類に合った見出し：名作は場面の要点か話の結末、案内・手紙は用件、物語は結末。
  for (const text of TEXTS.filter((entry) => entry.kind === 'literature')) {
    assert.ok(['場面の要点', '話の結末'].includes(READING_GISTS[text.id].label), text.id)
  }
})

test('英語の長文の全部に、キーポイントが1つ以上ある（なかった21本に書き足した）', () => {
  const empty = TEXTS.filter((text) => !SENTENCES[text.id].some((en) => READING_KEYPOINTS[en])).map((text) => text.id)
  assert.deepEqual(empty, [])
  // 書き足した21本は5級・4級の短い長文で、1本につき1文（tests/reading-keypoints.test.mjs の上限も1文）。
  const added = [
    'p_5_lost_notebook', 'p_5_school_open_day', 'p_4_bicycle_safety', 'p_5_weather_field_trip', 'p_5_hot_summer_school',
    'br5_family', 'br5_big_game', 'br5_mr_sato', 'br5_curry', 'br5_picnic_day', 'br5_penguins', 'br5_winter', 'br5_card_for_lisa',
    'br4_autumn_event', 'br4_new_captain', 'br4_himeji_trip', 'br4_email_emma', 'br4_birthday_cake', 'br4_reading_club', 'br4_piano', 'br4_elephants',
  ]
  assert.equal(added.length, 21)
  for (const id of added) assert.equal(SENTENCES[id].filter((en) => READING_KEYPOINTS[en]).length, 1, id)
})

test('読解の要点のページの中身：全99本で、段落ごとの流れ・主張・結末・キーポイントの文と解説がそろう', () => {
  for (const text of TEXTS) {
    const page = readingKeyPointsFor(text.id)
    assert.ok(page, text.id)
    assert.equal(page.flow.length, READING_PARAGRAPH_GUIDES[text.id].length, `${text.id}：段落の数`)
    assert.ok(page.flow.length >= 2, `${text.id}：段落の流れ`)
    for (const paragraph of page.flow) assert.ok(paragraph.role && paragraph.summary, `${text.id}：段落の役割と要旨`)
    assert.equal(page.gist, READING_GISTS[text.id])
    const expected = SENTENCES[text.id].flatMap((en, index) => (READING_KEYPOINTS[en] ? [index + 1] : []))
    assert.deepEqual(page.keypoints.map((point) => point.number), expected, `${text.id}：キーポイントの文と順`)
    for (const point of page.keypoints) {
      assert.equal(point.en, SENTENCES[text.id][point.number - 1])
      assert.ok(point.text && point.rule, `${text.id}#${point.number}`)
    }
  }
  assert.equal(readingKeyPointsFor('no_such_passage'), null)
})

test('本文を読む行き先は、その種類の読む画面', () => {
  const app = read('src/App.jsx')
  for (const item of READING_KEY_POINT_ITEMS) {
    const expected = { passage: 'reader', basic: 'basicReadingLesson', literature: 'literatureReader' }[item.group]
    assert.equal(item.open.screen, expected, item.id)
    assert.match(app, new RegExp(`\\b${expected}: `), expected)
    const key = item.group === 'literature' ? 'workId' : 'passageId'
    assert.equal(item.open.params[key], item.id)
  }
})

test('「場面の束から読む」を読解の要点に置きかえ、場面の束の画面・部品・台帳・照合・検査をなくした', () => {
  for (const path of ['src/screens/SceneBundles.jsx', 'src/components/SceneBundles.jsx', 'src/data/scene-bundles.js', 'src/lib/sceneBundles.js', 'tests/scene-bundles.test.mjs']) {
    assert.ok(!existsSync(join(ROOT, path)), `${path} が残っている`)
  }
  for (const path of ['src/App.jsx', 'src/screens/ReadingList.jsx', 'src/screens/ReadingPrep.jsx', 'src/lib/appHome.js', 'src/lib/contentSettings.js', 'scripts/check-data.mjs', 'scripts/checks/reading-prep-alignment.mjs']) {
    assert.doesNotMatch(read(path), /sceneBundle|SCENE_BUNDLE|scene-bundles|SceneBundle/, `${path} に場面の束が残っている`)
  }
  const app = read('src/App.jsx')
  assert.match(app, /readingKeyPoints: ReadingKeyPointsScreen,/)
  // 記録に残った古い画面名（sceneBundles）は、知らない画面としてホームを開く（壊れない）。
  assert.match(app, /const Screen = SCREENS\[destination\.screen\] \?\? HomeScreen/)
  assert.match(read('src/lib/appHome.js'), /'readingPrep', 'readingKeyPoints', 'reader'/)
  assert.match(read('src/lib/contentSettings.js'), /'readingPrep', 'readingKeyPoints', 'reader'/)
  // 入口：長文一覧の上のカード（元の場面の束のカードの場所）、読解の準備の欄（元の場面の束の欄）、基礎長文・名作のホーム。
  assert.match(read('src/screens/ReadingList.jsx'), /navigate\('readingKeyPoints', \{ group: 'passage' \}\)/)
  assert.match(read('src/screens/BasicReading.jsx'), /navigate\('readingKeyPoints', \{ group: 'basic' \}\)/)
  assert.match(read('src/screens/LiteratureLibrary.jsx'), /navigate\('readingKeyPoints', \{ group: 'literature' \}\)/)
  const prep = read('src/screens/ReadingPrep.jsx')
  assert.match(prep, /data-reading-prep-key-points/)
  assert.match(prep, /navigate\('readingKeyPoints', \{ passageId: passage\.id \}\)/)
  // 本文の語の照合は、束とは別の道具に残る（準備の検査と必須語彙の検査が使う）。
  assert.match(read('scripts/checks/reading-prep-alignment.mjs'), /passageWordForms/)
  assert.match(read('tests/reading-regressions.test.mjs'), /findWordInPassage/)
})

test('読解の要点の画面は、上に主張・結末と文章の流れ、下にキーポイントの一覧、最後に本文を読むボタンを出す', () => {
  const screen = read('src/screens/ReadingKeyPoints.jsx')
  const at = (marker) => {
    const index = screen.indexOf(marker)
    assert.ok(index > 0, marker)
    return index
  }
  const gist = at('data-reading-gist=')
  const flow = at('data-reading-key-point-flow=')
  const list = at('data-reading-key-point-list=')
  const readButton = at('data-reading-key-point-read')
  assert.ok(gist < flow && flow < list && list < readButton, '並び：主張・結末 → 文章の流れ → キーポイント → 本文を読む')
})
