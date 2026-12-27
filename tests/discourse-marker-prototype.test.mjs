// 長文の④文型のつなぎの語の目印の試作（requests/2026-12-10-discourse-marker-prototype.json）を守り続ける。
// 2026-12-10〜11 に試作を作り直し、12-11「本採用しなさい。」でアプリへ組み込んだ（アプリは tests/discourse-markers*.test.mjs）。
// 試作の道具 scripts/prototype-discourse-markers.mjs の確かめ（prototypeChecks）をそのまま流す：
//   data   … 98本・2,753文で台帳と本文がそろい、例の （ ）・大きい括弧・二重下線・図形の形・下部の枠の操作がそろう
//   layout … 試作の画面を幅375pxと448pxで開き、表示の出し入れで文字が動かず、目印は1色、図形は大きさどおりで外の文字に重ならない
import test from 'node:test'
import assert from 'node:assert/strict'
import { prototypeChecks } from '../scripts/prototype-discourse-markers.mjs'

test('prototype-data: 試作の判定が98本・2,753文でそろい、1本（Who Will Drive the Village Bus?）の画面も作れる', async () => {
  const all = await prototypeChecks()
  assert.deepEqual(all.problems, [])
  // 2026-12-15、名作にライクロフトの私記（83文）を足した（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(all.passages, 98 + 1 + 4)
  assert.equal(all.sentences, 2753 + 83 + 109)
  assert.deepEqual(
    { forward: all.counts.forward, contrast: all.counts.contrast, reason: all.counts.reason, summary: all.counts.summary, example: all.counts.example, add: all.counts.add },
    // 2026-12-11、逆接は主張や話の流れが変わる表現だけにして83か所を外した（requests/2026-12-11-example-paren-contrast-flow.json）。
    // 試作の画面（過去の記録）は例を ⬜︎ で描いたままで、アプリは例示に図形を付けない（src/lib/discourse-markers.js の discourseMarks）。
    // 2026-12-15、ライクロフトの私記で 順接 +1・逆接 +9・理由 +3・例 +1（such as）・並列追加 +37。
    // 2026-12-17、講師の目の監査で as well as she could・just as well・shrink any further の並列追加 -3（requests/2026-12-17-prep-mark-guide-instructor-audit.json）。
    { forward: 218 + 1 + 5, contrast: 279 + 9 + 8, reason: 145 + 3 + 2, summary: 2 + 1, example: 28 + 1, add: 1481 + 37 - 3 + 38 },
  )
  // 2026-12-15、ライクロフトの私記 +47、数の one などを外したほかの6本 -6。
  // 2026-12-17、at first・in the first place・for the first time の first -13（requests/2026-12-17-prep-mark-guide-instructor-audit.json。
  // 指示語の台帳で外す87語はアプリの判定 discourseMarks だけが読み、この試作の数には入らない）。
  assert.equal(all.refCount, 1853 + 47 - 6 - 13 + 29)
  assert.equal(all.sentenceExamples, 17)
  assert.equal(all.parens, 11 + 1)
  const one = await prototypeChecks({ only: 'p_pre2plus_rural_bus_future' })
  assert.deepEqual(one.problems, [])
  assert.equal(one.passages, 1)
  assert.equal(one.sentences, 25)
})

test('prototype-layout: 試作の画面で、表示の出し入れで文字が動かず、目印は1色、図形は大きさどおりで重ならない', { timeout: 600_000 }, async () => {
  const { problems } = await prototypeChecks({ only: 'p_pre2plus_rural_bus_future', layout: true })
  assert.deepEqual(problems, [])
})

test('adopt-decision: 利用者の返事「本採用しなさい。」が依頼台帳にあり、アプリへ組み込んである', async () => {
  const { readFileSync } = await import('node:fs')
  const ledger = JSON.parse(readFileSync(new URL('../requests/2026-12-10-discourse-marker-prototype.json', import.meta.url), 'utf8'))
  assert.ok(ledger.asked.includes('本採用しなさい。'))
  const nested = readFileSync(new URL('../src/components/NestedRoleSentence.jsx', import.meta.url), 'utf8')
  assert.match(nested, /discourseMarksForWords/)
})
