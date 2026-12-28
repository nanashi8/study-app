// 国語の縦書き（requests/2026-12-28-kokugo-vertical-app.json の text-fits）：現代文・古文・漢文の読む画面11種類が出す全項目を
// WebKit（iPhone と同じ系統） で開き、答えられるものは答えたあとも、字が欄で切れない・ほかの字と重ならない・上部メニューが右の列に
// 収まることを確かめる。縦書きの崩れは描かないと分からず、ブラウザごとにちがう（活用表が WebKit だけ前の列に重なった）ので、全件を開く。
import test from 'node:test'
import assert from 'node:assert/strict'
import { webkit } from 'playwright'
import { sweepVerticalItems } from './kokugo-vertical-harness.mjs'
import { VERTICAL_ITEMS, VERTICAL_SCREENS } from './kokugo-vertical-items.mjs'

test('縦書きの全項目で、字が切れず、重ならない（webkit）', { timeout: 900_000 }, async () => {
  assert.deepEqual([...new Set(VERTICAL_ITEMS.map((item) => item.screen))].sort(), [...VERTICAL_SCREENS].sort())
  const { states, chars, problems } = await sweepVerticalItems(webkit, VERTICAL_ITEMS)
  assert.deepEqual(problems.slice(0, 30), [], `${problems.length}件`)
  // 1項目につき、開いたときと、操作のあるものは操作のあと。
  assert.equal(states, VERTICAL_ITEMS.length + VERTICAL_ITEMS.filter((item) => item.act).length)
  assert.ok(chars > 1_000_000, `${chars}字`)
})
