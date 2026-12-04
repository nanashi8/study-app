// 高校の6冊の全単元が、共通テストで出る問題の型をそろえて持つ（requests/2026-12-04-high-school-common-test-expand.json の common-test-forms）。
// 2026-12-04 利用者「高校社会・理科が、中学の社会・理科よりコンテンツが少ないということはないと思うが、合わせてコンテンツを共通一次で
// 100点を目指せるように拡充できているか？」に、拡充の基準として「共通テストの範囲の網羅」と答えた。
// 型の見分け方と最小の数は scripts/checks/high-common-test-forms.mjs。冊ごとに拡充して公開するので、終えた冊（EXPANDED_BOOKS）を確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { EXPANDED_BOOKS, HIGH_BOOKS, expandedUnits, formCounts, formProblems, isPair } from '../scripts/checks/high-common-test-forms.mjs'

test('拡充を終えた冊の全単元が、共通テストの型（正誤の組み合わせ・4つの文から選ぶ・並べる・資料を読む）をそろえて持ち、選択肢すべてに説明がある', () => {
  assert.ok(EXPANDED_BOOKS.every((book) => HIGH_BOOKS.includes(book)))
  assert.deepEqual(EXPANDED_BOOKS.slice(0, 2), ['geoSogo', 'hisSogo'])
  const units = expandedUnits()
  assert.equal(units.length, 20 + 38 + 29 + 52 + 32 + 32)
  assert.deepEqual(formProblems(units), [])
})

test('正誤の組み合わせは、問いに文a・bがあり、選択肢が「a 正　b 正」から「a 誤　b 誤」の4つ', () => {
  const pairs = expandedUnits().flatMap((unit) => unit.questions.filter(isPair))
  assert.ok(pairs.length >= 2 * expandedUnits().length)
  for (const question of pairs) {
    assert.match(question.text, /\na[\s　].+\nb[\s　].+$/, question.id)
    assert.ok(question.notes[question.answer], question.id)
  }
  // 型の数え方そのもの：地理総合の最初の単元の型の数。
  assert.deepEqual(Object.fromEntries(Object.entries(formCounts(expandedUnits()[0])).map(([name, { count }]) => [name, count >= 2])),
    { 正誤の組み合わせ: true, 四つの文から選ぶ: true, 並べる: true, 資料を読む: true })
})
