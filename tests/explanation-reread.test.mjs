// 解説と説明の読み直しの道具（requests/2026-12-27-explanation-reread.json）。
// 全件を読み終えたかは node scripts/checks/explanation-reread.mjs の終了コードで見る（読み終えるまで 1）。
// ここでは、記録が道具の組と件に結びついていて、読んだ数を正しく数えることだけを確かめる。
import assert from 'node:assert/strict'
import test from 'node:test'
import { REREAD_GROUPS, readRereadLedger, rereadReport } from '../scripts/checks/explanation-reread.mjs'

test('読み直しの母集団に全教材の組が入り、どの組も空でない', () => {
  const rows = rereadReport({ groups: {} })
  assert.deepEqual(rows.filter((row) => !row.total).map((row) => row.name), [])
  assert.ok(rows.reduce((sum, row) => sum + row.total, 0) >= 109689)
  assert.ok(rows.every((row) => row.unread.length === row.total), '記録が空なら、全件をまだと数える')
})

test('読んだ記録は、今ある組と、ひとつずつの指紋だけを持つ', () => {
  for (const [name, read] of Object.entries(readRereadLedger().groups)) {
    assert.ok(REREAD_GROUPS[name], `組がない: ${name}`)
    for (const [id, mark] of Object.entries(read)) assert.match(mark, /^[0-9a-f]{12}$/, `${name} ${id}`)
  }
})

// requests/2026-12-28-reread-leftovers.json：下線の意味・国語の説明の型は、変えたら読み直すまで通さない。
test('長文の下線の意味と、国語の語彙の説明の型は、全件読んである', () => {
  const rows = rereadReport().filter((row) => ['reading-glosses', 'kokugo-note-templates'].includes(row.name))
  assert.deepEqual(rows.map((row) => [row.name, row.unread, row.changed]), [['reading-glosses', [], []], ['kokugo-note-templates', [], []]])
  const glosses = REREAD_GROUPS['reading-glosses'].items()
  // 2026-12-28、熟語の見出しの語（be 動詞・do not など）を熟語の語に入れ、1語ずつの意味が熟語の意味に畳まれて 47,636 → 47,543
  // （変わった94文を読み直して押した。requests/2026-12-16-phrase-arc-be-and-gloss-translation.json）。
  // 2026-12-28、1文に2回ある熟語の2つ目22か所を熟語の当たりに足した。1語ずつの意味が畳まれて −24（requests/2026-12-28-phrase-second-occurrence.json）。
  assert.ok(glosses.reduce((sum, [, value]) => sum + value.split('\n ').length - 2, 0) >= 47519, '下線の意味の数')
})
