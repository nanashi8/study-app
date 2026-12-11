// 四字熟語（requests/2026-12-11-kokugo-vocab-quiz.json の yoji-1000）。
// 四字熟語が1,000件前後あり、全件に読み・意味・例文・段・4択の誤り（ほかの四字熟語の意味）とその説明があり、全件を読んだ。
import test from 'node:test'
import { assertDomainDone } from './kokugo-vocab-domain.mjs'

test('四字熟語は1,000件前後を公開し、全件の欄・誤りの選択肢と説明・読んだ記録がそろう', () => {
  assertDomainDone('yoji')
})

// 高校の段に、大学入試向けの定番の四字熟語を足した（requests/2026-12-11-kokugo-vocab-high-expand.json）。
// 利用者の判断で、まれな語・語の組み合わせは入れず、1,000件に届かない分は足さない（高校は845件）。
test('四字熟語の高校の段に定番の語を足し、足した語は全件に入試か定番の裏づけがある', () => {
  assertDomainDone('yoji', { highMin: 845 })
})
