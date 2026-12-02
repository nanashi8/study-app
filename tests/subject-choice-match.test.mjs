// 社会・理科の選ぶ問題で、問いと答えの選択肢の組み合わせがそろっているか（依頼台帳 requests/2026-12-02-choice-match-science-100.json の
// choice-match-all）。
// 母集団：社会・理科の選ぶ問題すべて（中学・高校の全冊。作業時 5,463問：社会4,315問・理科1,148問）。
// 2026-12-02 に全241単元を1単元ずつ読み、問いが求めるものと種類のちがう選択肢がまじる47問を直した
// （六大陸の表のXにオセアニア州・グリーンランド、貿易の協定にEU・ASEAN、「その他」、ない語の Oターン・外助 など）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { getSubjectQuestion } from '../src/data/subjects/index.js'
import {
  choiceMatchLedgerProblems,
  choicePatternProblems,
  choiceQuestions,
  readChoiceMatchLedger,
} from '../scripts/checks/subject-choice-match.mjs'

test('社会・理科の選ぶ問題すべてに、問いと選択肢の組み合わせを読んで確かめた記録があり、今の問題と一致する', () => {
  const questions = choiceQuestions()
  assert.ok(questions.length >= 5463, `選ぶ問題 ${questions.length}問`)
  assert.deepEqual(choiceMatchLedgerProblems(), [])
})

test('読んで直した47問は、外した選択肢がなく、入れた選択肢とその説明がある', () => {
  const { fixes } = readChoiceMatchLedger()
  assert.equal(fixes.length, 47)
  const problems = []
  for (const fix of fixes) {
    const question = getSubjectQuestion(fix.id)
    if (!question) { problems.push(`${fix.id}: 問題がない`); continue }
    for (const removed of fix.removed) if (question.choices.includes(removed)) problems.push(`${fix.id}: 外したはずの「${removed}」が残る`)
    for (const added of fix.added) {
      if (!question.choices.includes(added)) problems.push(`${fix.id}: 入れたはずの「${added}」がない`)
      else if (!(question.notes[added]?.length > 0)) problems.push(`${fix.id}: 「${added}」の説明がない`)
    }
    if (!fix.problem) problems.push(`${fix.id}: どこがおかしかったかの記録がない`)
  }
  assert.deepEqual(problems, [])
})

test('くり返しやすい組み合わせの誤り（その他・問いの中の手順・人でない選択肢・年のふくみ・ない語）が、どの選ぶ問題にもない', () => {
  assert.deepEqual(choicePatternProblems(), [])
})
