// 国語の語彙の分野1つが、依頼の約束（全件の欄と誤りの選択肢・全件を読んだ記録・中学と高校の段）を満たすかを確かめる部品。
// 分野ごとのテスト（tests/kokugo-vocab-<分野>.test.mjs）から使う。requests/2026-12-11-kokugo-vocab-quiz.json。
// 高校の段を広げた分野は highMin（1,000）を渡し、高校の件数と、広げて足した語の全件の裏づけ（docs/audits/kokugo-vocab-exam-basis.json）を確かめる
// （requests/2026-12-11-kokugo-vocab-high-expand.json）。
import assert from 'node:assert/strict'
import {
  KOKUGO_VOCAB_DOMAIN_BY_ID,
  KOKUGO_VOCAB_LEVELS,
  KOKUGO_VOCAB_QUESTIONS,
  KOKUGO_VOCAB_READY_DOMAINS,
  kokugoVocabItems,
} from '../src/data/kokugo-vocab/index.js'
import { kokugoVocabReviewStatus } from '../scripts/checks/kokugo-vocab-review.mjs'
import { kokugoVocabExamBasisStatus } from '../scripts/checks/kokugo-vocab-exam-basis.mjs'

export function assertDomainDone(domainId, { highMin = 0 } = {}) {
  assert.ok(KOKUGO_VOCAB_READY_DOMAINS.includes(domainId), `${domainId} はまだ公開していない`)
  const domain = KOKUGO_VOCAB_DOMAIN_BY_ID[domainId]
  const items = kokugoVocabItems(domainId)
  assert.ok(items.length >= 950, `${domain.label}: ${items.length}件（1,000件前後以上のはず）`)
  for (const level of KOKUGO_VOCAB_LEVELS) {
    assert.ok(kokugoVocabItems(domainId, level.id).length >= 300, `${domain.label}: 段「${level.label}」が少ない`)
  }
  const high = kokugoVocabItems(domainId, 'hs').length
  if (highMin) {
    assert.ok(high >= highMin, `${domain.label}: 高校 ${high}件（${highMin}件以上のはず）`)
    const basis = kokugoVocabExamBasisStatus()[domainId]
    assert.ok(basis.added > 0, `${domain.label}: 広げて足した語がない`)
    assert.deepEqual(basis.problems, [], `${domain.label}: 足した語の裏づけ`)
    assert.deepEqual(basis.stale, [], `${domain.label}: 台帳だけにある語`)
  }
  const questions = KOKUGO_VOCAB_QUESTIONS.filter((question) => question.domain === domainId)
  assert.equal(questions.length, items.length, `${domain.label}: 1語1問`)
  for (const question of questions) {
    assert.equal(question.choices.length, 4, question.id)
    for (const choice of question.choices) assert.ok(question.notes[choice], `${question.id}: 「${choice}」の説明`)
  }
  const review = kokugoVocabReviewStatus()[domainId]
  assert.equal(review.reviewed, items.length, `${domain.label}: 読んだ記録 ${review.reviewed}/${items.length}`)
  return { label: domain.label, count: items.length, high }
}
