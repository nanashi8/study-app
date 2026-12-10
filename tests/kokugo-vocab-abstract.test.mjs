// 抽象語句（requests/2026-12-11-kokugo-vocab-quiz.json の abstract-1000）。
// 評論のカタカナ語と漢語が1,000件前後あり、全件に意味・例文・段・4択の誤り（ほかの語の意味）とその説明があり、全件を読んだ。
import test from 'node:test'
import { assertDomainDone } from './kokugo-vocab-domain.mjs'

test('抽象語句は1,000件前後を公開し、全件の欄・誤りの選択肢と説明・読んだ記録がそろう', () => {
  assertDomainDone('abstract')
})
