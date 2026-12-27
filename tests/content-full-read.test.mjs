// 教材を1件ずつ全文読んだ記録（依頼 requests/2026-12-27-rest-of-content-read.json）。
// 組ごとの全件が読んであり、読んだあとに中身が変わっていないことを確かめる。
// 中身を変えたら、変えた件を読み直して node scripts/checks/content-full-read.mjs --stamp-ids 組 id で押し直す。
import assert from 'node:assert/strict'
import test from 'node:test'
import { fullReadReport } from '../scripts/checks/content-full-read.mjs'

for (const row of fullReadReport()) {
  test(`${row.title}：全件を読んだ記録があり、読んだあとに変わっていない`, () => {
    assert.ok(row.total > 0)
    assert.deepEqual(row.changed, [], '読んだあとに変わった件。読み直して押し直す')
    assert.deepEqual(row.unread, [], 'まだ読んでいない件')
  })
}
