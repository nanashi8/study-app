// スワイプ操作の動きが重い依頼（requests/2026-12-16-swipe-performance.json）の受け入れ条件。
// 2026-12-16 利用者: アプリのスワイプ操作の動きが重い原因を突き止めて改善しなさい。
//
// 原因：長文の段（ReadingSteps）は、指が動くたびに setDrag で本文の欄を描き直していた。本文は数千の語の部品なので、
// 指の動き1回に 32〜171ms（受験長文）・15〜57ms（ロングリーディング）かかり（実ブラウザ・CPU 4倍減速）、1フレームの
// 持ち時間 16ms を大きく越えて指に付いてこなかった。暗記カード（0.1〜0.8ms）・一覧の行（1.4ms）・テスト（0ms）は軽かった。
// 直し：本文の欄の style を直接書き換える（暗記カードの CardSwipeRegion と同じ）。直したあとは 1.3〜6ms。
//
// ここでは、指の動き（onDrag）で React の state を変えて大きな中身を描き直す書き方が戻らないことを、
// useHorizontalSwipe を使う全部の場所で確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path) => readFileSync(join(ROOT, path), 'utf8')

function sourceFiles(dir) {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`
    if (entry.isDirectory()) return sourceFiles(path)
    return /\.(js|jsx)$/.test(entry.name) ? [path] : []
  })
}

// useHorizontalSwipe を使う全部の場所（2026-12-16 に6か所）。場所を足したら、onDrag の書き方を下の表に足す。
const CALL_SITES = Object.freeze({
  // 暗記カード（全教材）：カードの並びの style を直接書く。
  'src/components/CardStudyControls.jsx': 'style',
  // 長文の段（受験長文・ロングリーディング・基礎長文・名作の英語）：本文の欄の style を直接書く。
  'src/components/ReadingSteps.jsx': 'style',
  // 一覧の行：描き直すのはその1行だけで、測って 1.4ms（CPU 4倍減速）と軽いので state のまま残す。
  'src/components/LearningContentCatalog.jsx': 'row-state',
  'src/components/VocabularyHistoryRow.jsx': 'row-state',
  // テスト（意味・熟語・スペル）：指に合わせて動かさない（onDrag なし）。
  'src/components/useQuizSwipe.js': 'none',
  // 英作文の問題文：指に合わせて動かさない（onDrag なし）。
  'src/screens/WritingPlay.jsx': 'none',
})

const onDragOf = (source) => {
  const start = source.indexOf('useHorizontalSwipe(')
  const call = source.slice(start, source.indexOf('\n  })', start))
  const at = call.indexOf('onDrag:')
  if (at < 0) return null
  const end = call.indexOf('onEnd:', at)
  return call.slice(at, end < 0 ? undefined : end)
}

test('swipe-call-sites: useHorizontalSwipe を使う全6か所を表に載せている', () => {
  const found = sourceFiles('src')
    .filter((path) => !path.endsWith('useHorizontalSwipe.js'))
    .filter((path) => /\buseHorizontalSwipe\(/.test(read(path)))
    .sort()
  assert.deepEqual(found, Object.keys(CALL_SITES).sort())
  assert.equal(found.length, 6)
})

test('swipe-drag-no-rerender: 本文やカードを包む場所は、指の動きで React の state を変えず style を直接書く', () => {
  for (const [path, kind] of Object.entries(CALL_SITES)) {
    const drag = onDragOf(read(path))
    if (kind === 'none') {
      assert.equal(drag, null, `${path}：onDrag を持たない`)
      continue
    }
    assert.ok(drag, `${path}：onDrag がない`)
    if (kind === 'style') {
      assert.doesNotMatch(drag, /\bset[A-Z]\w*\(/, `${path}：指の動きで state を変えている（描き直しで重くなる）`)
    } else {
      assert.match(drag, /\bsetSwipeOffset\(/, `${path}：1行の state の書き方が変わった。表を見直す`)
    }
  }

  const steps = read('src/components/ReadingSteps.jsx')
  assert.match(onDragOf(steps), /placeRegion\(/)
  assert.match(steps, /region\.style\.transform = offset \? `translateX\(\$\{offset\}px\)` : ''/)
  // 指の量を state にしない（前の setDrag・style={drag …} を戻さない）。
  assert.doesNotMatch(steps, /\bsetDrag\b|style=\{drag/)

  const card = read('src/components/CardStudyControls.jsx')
  assert.match(onDragOf(card), /placeTrack\(/)
  assert.match(card, /track\.style\.transform = offset \? `translate3d\(\$\{offset\}px, 0, 0\)` : ''/)
})
