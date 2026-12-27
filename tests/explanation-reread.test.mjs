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
