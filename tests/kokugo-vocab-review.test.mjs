// 国語の語彙を1件ずつ読んだ記録（requests/2026-12-11-kokugo-vocab-quiz.json の all-items-reviewed）。
// 公開した分野は全件を読み、今の中身（見出し・読み・意味・例文・補足・選択肢と説明）の指紋が記録と合うこと。
// 中身を変えたら読み直して node scripts/checks/kokugo-vocab-review.mjs --stamp <分野> を押す。
import test from 'node:test'
import assert from 'node:assert/strict'
import { KOKUGO_VOCAB_READY_DOMAINS } from '../src/data/kokugo-vocab/index.js'
import { kokugoVocabReviewStatus } from '../scripts/checks/kokugo-vocab-review.mjs'

test('公開した分野は、全件を読んだ記録が今の中身と合う', () => {
  const status = kokugoVocabReviewStatus()
  for (const domain of KOKUGO_VOCAB_READY_DOMAINS) {
    const row = status[domain]
    assert.ok(row.total > 0, domain)
    assert.deepEqual(row.unreviewed.slice(0, 20), [], `${domain}: 読み直していない語（${row.unreviewed.length}件）`)
    assert.deepEqual(row.stale, [], `${domain}: もうない語の記録`)
  }
})
