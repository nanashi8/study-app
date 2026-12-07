import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('読解チェックは長文本体の直下・固定フッターの前にあり、回答下書きを保持する', () => {
  const reader = read('../src/screens/Reader.jsx')
  const readingCheck = read('../src/components/ReadingComprehensionCheck.jsx')
  const summary = read('../src/screens/ReadingSummary.jsx')

  const bodyIndex = reader.indexOf('{/* 本文 */}')
  const checkIndex = reader.indexOf('<ReadingComprehensionCheck')
  const footerIndex = reader.indexOf('{/* フッター */}')
  assert.ok(bodyIndex >= 0 && bodyIndex < checkIndex && checkIndex < footerIndex)
  assert.match(readingCheck, /sessionStorage\.setItem/)
  assert.match(readingCheck, /data-reading-check-under-passage/)
  assert.match(reader, /readingCheckRef\.current\?\.scrollIntoView/)
  assert.match(reader, /readingChecked \? '単語まとめへ' : '読解チェックへ'/)
  assert.doesNotMatch(summary, /getReadingQuestions|読解チェック/)
})

test('長文の用語・文要素表示・シート階層を全画面で統一する', () => {
  const reader = read('../src/screens/Reader.jsx')
  const layered = read('../src/components/LayeredReadingText.jsx')
  const literature = read('../src/screens/LiteratureReader.jsx')
  const sheet = read('../src/components/Sheet.jsx')
  const combined = `${reader}\n${layered}\n${literature}`

  assert.doesNotMatch(combined, /英文・構文ラベル付き|この文で使う読解ルール/)
  // ③の段（2026-12-07）：文の要素の色分け下線。
  assert.match(layered, /文の要素の色分け下線/)
  assert.match(combined, /読解ルール/)
  assert.match(sheet, /z-\[70\]/)
  assert.match(sheet, /data-sheet-layer/)
})

// 2026-12-07、文を押して開く一文の構文解説の窓をなくし、本文を4段（①単語 ②直訳 ③SVOC ④和訳）で読むようにした
// （requests/2026-12-07-reading-layered-views.json）。窓の前後移動の決まりは、シートの部品の側だけ残る。
test('長文の本文は窓を開かず、段の切り替えを本文の上に留める。シートの前後移動はスクロール領域の外に置く', () => {
  const reader = read('../src/screens/Reader.jsx')
  const sheet = read('../src/components/Sheet.jsx')
  const layered = read('../src/components/LayeredReadingText.jsx')

  assert.match(sheet, /data-sheet-scroll-area[\s\S]*\{children\}[\s\S]*data-sheet-footer/)
  assert.match(sheet, /pb-\[calc\(0\.75rem\+var\(--app-bottom-clearance\)\)\]/)
  assert.doesNotMatch(reader, /sentenceSheetScrollRef|data-reading-sentence-navigation|一文の構文解説/)
  assert.match(reader, /<ReadingViewTabs\b/)
  assert.match(layered, /sticky top-0/)
})

test('長文一覧では準備を任意にし、各本文へ直接進める', () => {
  const list = read('../src/screens/ReadingList.jsx')

  assert.match(list, /準備を飛ばして本文からも始められます/)
  assert.match(list, /data-reading-start="prep"/)
  assert.match(list, /準備して読む/)
  assert.match(list, /navigate\('readingPrep', \{ passageId: p\.id \}\)/)
  assert.match(list, /data-reading-start="direct"/)
  assert.match(list, /本文から読む/)
  assert.match(list, /navigate\('reader', \{ passageId: p\.id \}\)/)
})
