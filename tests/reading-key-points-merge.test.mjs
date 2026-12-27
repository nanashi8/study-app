// 読解の要点の一覧をなくし、長文を読むの直下（各カードの［要点の確認］）にまとめる（requests/2026-12-18-reading-key-points-merge.json）。
// 2026-12-18 利用者「「長文を読む」の中の長文のリストと「読解の要点」の中のリストが重複するので、長文を読む直下にまとめなさい。」
// 同じ重なりの基礎長文・名作の一覧の入口カードもなくし、名作の英語7作品は名作の一覧のカードにボタンを置いた。
// 画面で代表を押すのは tests/reading-key-points-screen.test.mjs。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { ALL_PASSAGES } from '../src/data/passages.js'
import { BASIC_READING_PASSAGES } from '../src/data/basic-reading/index.js'
import { PUBLIC_DOMAIN_LITERATURE } from '../src/data/public-domain-literature.js'
import { READING_KEY_POINT_ITEMS } from '../src/lib/readingKeyPoints.js'

const ROOT = new URL('..', import.meta.url).pathname
const read = (path) => readFileSync(join(ROOT, path), 'utf8')
const sourceFiles = (dir) => readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
  const path = `${dir}/${entry.name}`
  if (entry.isDirectory()) return sourceFiles(path)
  return /\.(js|jsx)$/.test(entry.name) ? [path] : []
})

test('読解の要点の一覧の画面と、そこへ行く入口のカードはない（要点はいつも長文1本で開く）', () => {
  const screen = read('src/screens/ReadingKeyPoints.jsx')
  assert.doesNotMatch(screen, /ReadingKeyPointCatalog|data-reading-key-point-catalog|data-reading-key-point-group|data-reading-key-point-item|role="tablist"/)
  assert.match(screen, /<ReadingKeyPointPage id=\{params\.passageId\} \/>/)
  const calls = []
  for (const path of sourceFiles('src')) {
    const source = read(path)
    assert.doesNotMatch(source, /data-reading-key-points-entry|READING_KEY_POINT_GROUPS|readingKeyPointLevels/, path)
    for (const match of source.matchAll(/navigate\('readingKeyPoints'(.*?)\)/g)) calls.push({ path, args: match[1] })
  }
  // 行き先は必ず長文1本（passageId つき）。組（group）だけの一覧へは行かない。
  assert.ok(calls.length >= 4, `呼び出し ${calls.length}`)
  for (const call of calls) assert.match(call.args, /^, \{ passageId: [\w.]+ \}$/, `${call.path}：${call.args}`)
  assert.deepEqual([...new Set(calls.map((call) => call.path))].sort(), [
    'src/screens/BasicReading.jsx',
    'src/screens/LiteratureLibrary.jsx',
    'src/screens/ReadingList.jsx',
    'src/screens/ReadingPrep.jsx',
  ])
})

test('英語の長文99本すべての要点が、その長文が並ぶ一覧のカードの［要点の確認］から開ける', () => {
  // 長文を読む：全42本のカード（ALL_PASSAGES を全部並べる）に［要点の確認］。
  const list = read('src/screens/ReadingList.jsx')
  assert.match(list, /const sorted = \[\.\.\.ALL_PASSAGES\]/)
  assert.match(list, /\{sorted\.map\(\(p\) => \{/)
  assert.match(list, /onKeyPoints=\{\(\) => navigate\('readingKeyPoints', \{ passageId: p\.id \}\)\}/)
  // 基礎長文：級ごとの一覧の全カードに［要点の確認］（全50本を開くのは tests/reading-entry-title.test.mjs）。
  assert.match(read('src/screens/BasicReading.jsx'), /onKeyPoints=\{\(\) => navigate\('readingKeyPoints', \{ passageId: passage\.id \}\)\}/)
  // 名作：英語の作品（kind が english）のカードに［要点の確認］。英語の作品＝要点の項目の名作の英語。
  const literature = read('src/screens/LiteratureLibrary.jsx')
  assert.match(literature, /\{work\.kind === 'english' && \(\s*<ReadingEntryButtons[\s\S]*?navigate\('readingKeyPoints', \{ passageId: work\.id \}\)/)
  const englishWorks = PUBLIC_DOMAIN_LITERATURE.filter((work) => work.kind === 'english').map((work) => work.id).sort()
  const groups = Object.groupBy(READING_KEY_POINT_ITEMS, (item) => item.group)
  assert.deepEqual(groups.literature.map((item) => item.id).sort(), englishWorks)
  assert.deepEqual(groups.passage.map((item) => item.id).sort(), ALL_PASSAGES.map((passage) => passage.id).sort())
  assert.deepEqual(groups.basic.map((item) => item.id).sort(), BASIC_READING_PASSAGES.map((passage) => passage.id).sort())
  assert.equal(READING_KEY_POINT_ITEMS.length, 99 + 4)
  assert.deepEqual([groups.passage.length, groups.basic.length, groups.literature.length], [46, 50, 7])
})
