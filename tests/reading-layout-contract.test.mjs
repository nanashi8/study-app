import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')

// 2026-12-07、読解チェックは本文の下ではなく⑥の段に置き、下の固定のボタンはなくした（requests/2026-12-07-reading-scroll-taller.json）。
test('読解チェックは⑥の段にあり、答えたら単語まとめへ進め、回答下書きを保持する', () => {
  const reader = read('../src/screens/Reader.jsx')
  const readingCheck = read('../src/components/ReadingComprehensionCheck.jsx')
  const summary = read('../src/screens/ReadingSummary.jsx')

  assert.match(reader, /check=\{\(\s*<div className="space-y-4" data-reading-check-step>\s*<ReadingComprehensionCheck/)
  assert.match(reader, /readingChecked && \(\s*<Button[\s\S]{0,80}navigate\('readingSummary'/)
  assert.match(readingCheck, /sessionStorage\.setItem/)
  assert.match(readingCheck, /data-reading-check-under-passage/)
  assert.doesNotMatch(reader, /読解チェックへ|\{\/\* フッター \*\/\}/)
  assert.doesNotMatch(summary, /getReadingQuestions|読解チェック/)
})

test('長文の用語・文要素表示・シート階層を全画面で統一する', () => {
  const reader = read('../src/screens/Reader.jsx')
  const layered = read('../src/components/LayeredReadingText.jsx')
  const literature = read('../src/screens/LiteratureReader.jsx')
  const sheet = read('../src/components/Sheet.jsx')
  const combined = `${reader}\n${layered}\n${literature}`

  assert.doesNotMatch(combined, /英文・構文ラベル付き|この文で使う読解ルール/)
  // ④の段（2026-12-07）：文の要素の色分け下線。2026-12-08 から文の入れ子を外側から1段ずつの役割の線で示す。
  assert.match(layered, /文の入れ子（主節の要素 → その中の節・句の要素 …）/)
  assert.match(combined, /読解ルール/)
  assert.match(sheet, /z-\[70\]/)
  assert.match(sheet, /data-sheet-layer/)
})

// 2026-12-07、文を押して開く一文の構文解説の窓をなくし、本文を6段（①準備〜⑥読解チェック）で読むようにした
// （requests/2026-12-07-reading-layered-views.json・2026-12-07-reading-scroll-taller.json）。段の切り替えは画面下部に置く。
test('長文の本文は窓を開かず、段の切り替えを画面下部に置く。シートの前後移動はスクロール領域の外に置く', () => {
  const reader = read('../src/screens/Reader.jsx')
  const sheet = read('../src/components/Sheet.jsx')
  const steps = read('../src/components/ReadingSteps.jsx')

  assert.match(sheet, /data-sheet-scroll-area[\s\S]*\{children\}[\s\S]*data-sheet-footer/)
  assert.match(sheet, /pb-\[calc\(0\.75rem\+var\(--app-bottom-clearance\)\)\]/)
  assert.doesNotMatch(reader, /sentenceSheetScrollRef|data-reading-sentence-navigation|一文の構文解説/)
  assert.match(reader, /<ReadingSteps\b/)
  // 段の切り替えは欄の外、画面下部の枠（読み上げと同じ枠）の「段」に描く（2026-12-07、requests/2026-12-07-reading-steps-in-dock.json）。
  assert.match(steps, /data-return-scroll=\{scrollKey\}[\s\S]*<\/div>\}\s*\{dockedBar\}/)
  assert.match(steps, /createPortal\(bar, readingStepsSlot\)/)
})

// 2026-12-08、「準備して読む」「本文から読む」のボタンを廃止し、タイトルを押すと②語句の段で開く
// （requests/2026-12-08-reading-svoc-rows.json）。準備は読む画面の①の段から開ける。
test('長文一覧では、タイトルを押すと本文を②語句の段で開く', () => {
  const list = read('../src/screens/ReadingList.jsx')

  assert.match(list, /タイトルを押すと本文の語句の段から読めます/)
  assert.match(list, /data-reading-open=\{p\.id\}/)
  assert.match(list, /navigate\('reader', \{ passageId: p\.id, readingView: 'words' \}\)/)
  assert.doesNotMatch(list, /data-reading-start|準備して読む|本文から読む/)
})
