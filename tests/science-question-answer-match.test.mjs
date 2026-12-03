// 理科の問題と語句で、問いと答え（図・図の読み方・選択肢・説明・解説・模範解答・語句の意味）の組み合わせが食いちがわないか
// （依頼台帳 requests/2026-12-03-science-question-answer-match.json）。
// 母集団：理科の問題すべて（作業時 1,856問：選ぶ1,266・数231・並べる63・書く296）と語句すべて（595語）。
// 2026-12-03 に全44単元を全欄読み、21件を直した（向きが逆の屈折の説明、図と合わない地点・等圧線、関係のない図、
// 答えが1つに決まらない語句の意味、人数の数え方のずれ など）。
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  readScienceMatchLedger,
  scienceFixProblems,
  scienceMatchLedgerProblems,
  scienceQuestions,
  scienceTerms,
} from '../scripts/checks/science-question-answer-match.mjs'

test('理科の問題・語句すべてに、問いと答えの組み合わせを読んで確かめた記録があり、今の中身と一致する', () => {
  assert.ok(scienceQuestions().length >= 1856, `理科の問題 ${scienceQuestions().length}問`)
  assert.ok(scienceTerms().length >= 595, `理科の語句 ${scienceTerms().length}語`)
  assert.deepEqual(scienceMatchLedgerProblems(), [])
})

test('読んで直した21件は、直したままになっている', () => {
  assert.equal(readScienceMatchLedger().fixes.length, 21)
  assert.deepEqual(scienceFixProblems(), [])
})
