// 国語の縦書き（requests/2026-12-28-kokugo-vertical-app.json の text-fits・2026-12-29-kokugo-all-vertical.json の nothing-cut）：
// 国語アプリの全31画面が出す見方の全部と、全項目（語彙と国語辞書の詳しい欄は、分野と段ごとの崩れやすい代表）を
// WebKit（iPhone と同じ系統） で開き、答えられるものは答えたあとも、字が欄で切れない・ほかの字と重ならない・上部メニューが右の列に
// 収まることを確かめる。縦書きの崩れは描かないと分からず、ブラウザごとにちがう（活用表が WebKit だけ前の列に重なった）ので、全件を開く。
import test from 'node:test'
import assert from 'node:assert/strict'
import { webkit } from 'playwright'
import { sweepVerticalItems } from './kokugo-vertical-harness.mjs'
import { VERTICAL_ITEMS, VERTICAL_SCREENS, VIEW_ITEMS } from './kokugo-vertical-items.mjs'

test('縦書きの全項目で、字が切れず、重ならない（webkit）', { timeout: 900_000 }, async () => {
  assert.deepEqual([...new Set(VERTICAL_ITEMS.map((item) => item.screen))].sort(), [...VERTICAL_SCREENS].sort())
  const { states, chars, problems } = await sweepVerticalItems(webkit, VERTICAL_ITEMS)
  assert.deepEqual(problems.slice(0, 30), [], `${problems.length}件`)
  // 1項目につき、開いたときと、操作のあるものは操作のあと。
  assert.equal(states, VERTICAL_ITEMS.length + VERTICAL_ITEMS.filter((item) => item.act).length)
  assert.ok(chars > 1_000_000, `${chars}字`)
})

test('ホーム・一覧・準備の全部の見方と辞書の窓が、低い画面・細い画面・広い画面でも収まる（webkit）', { timeout: 900_000 }, async () => {
  for (const [width, height] of [[375, 600], [320, 568], [768, 1024]]) {
    const { states, problems } = await sweepVerticalItems(webkit, VIEW_ITEMS, { width, height })
    assert.deepEqual(problems.slice(0, 30), [], `${width}×${height} ${problems.length}件`)
    assert.equal(states, VIEW_ITEMS.length + VIEW_ITEMS.filter((item) => item.act).length)
  }
})
