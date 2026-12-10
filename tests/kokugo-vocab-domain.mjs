// 国語の語彙の分野1つが、依頼の約束（1,000件前後・3つの段・全件の欄と誤りの選択肢・全件を読んだ記録）を満たすかを確かめる部品。
// 分野ごとのテスト（tests/kokugo-vocab-<分野>.test.mjs）から使う。requests/2026-12-11-kokugo-vocab-quiz.json。
import assert from 'node:assert/strict'
import {
  KOKUGO_VOCAB_DOMAIN_BY_ID,
  KOKUGO_VOCAB_LEVELS,
  KOKUGO_VOCAB_QUESTIONS,
  KOKUGO_VOCAB_READY_DOMAINS,
  kokugoVocabItems,
} from '../src/data/kokugo-vocab/index.js'
import { kokugoVocabReviewStatus } from '../scripts/checks/kokugo-vocab-review.mjs'

export function assertDomainDone(domainId) {
  assert.ok(KOKUGO_VOCAB_READY_DOMAINS.includes(domainId), `${domainId} はまだ公開していない`)
  const domain = KOKUGO_VOCAB_DOMAIN_BY_ID[domainId]
  const items = kokugoVocabItems(domainId)
  assert.ok(items.length >= 950 && items.length <= 1100, `${domain.label}: ${items.length}件（1,000件前後のはず）`)
  for (const level of KOKUGO_VOCAB_LEVELS) {
    assert.ok(kokugoVocabItems(domainId, level.id).length >= 150, `${domain.label}: 段「${level.label}」が少ない`)
  }
  const questions = KOKUGO_VOCAB_QUESTIONS.filter((question) => question.domain === domainId)
  assert.equal(questions.length, items.length, `${domain.label}: 1語1問`)
  for (const question of questions) {
    assert.equal(question.choices.length, 4, question.id)
    for (const choice of question.choices) assert.ok(question.notes[choice], `${question.id}: 「${choice}」の説明`)
  }
  const review = kokugoVocabReviewStatus()[domainId]
  assert.equal(review.reviewed, items.length, `${domain.label}: 読んだ記録 ${review.reviewed}/${items.length}`)
  return { label: domain.label, count: items.length }
}
