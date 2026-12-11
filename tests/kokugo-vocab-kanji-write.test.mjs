// 漢字の書き（requests/2026-12-11-kokugo-vocab-quiz.json の kanji-write-1000）。
// 例文の中のカタカナに当たる漢字を4択で選ぶ問題が1,000件前後あり、全件に意味・段・3つの誤りの選択肢と説明があり、全件を読んだ。
import test from 'node:test'
import { assertDomainDone } from './kokugo-vocab-domain.mjs'

test('漢字の書きは1,000件前後を公開し、全件の欄・誤りの選択肢と説明・読んだ記録がそろう', () => {
  assertDomainDone('kanjiWrite')
})

// 高校の段を、実際の入試（docs/audits/kokugo-vocab-exam-basis.json）で裏づけた語で1,000件以上に広げた（requests/2026-12-11-kokugo-vocab-high-expand.json）。
test('漢字の書きの高校の段は1,000件以上あり、足した語は全件が実際の入試の本文・設問に出た語', () => {
  assertDomainDone('kanjiWrite', { highMin: 1000 })
})
