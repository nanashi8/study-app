// 社会・理科の演習の全問を、画面を使わずにデータで確かめる（2026-12-09、requests/2026-12-09-test-method-skills.json）。
// 前は画面テスト（junior-exam-screens・junior-social-science-screens）が全問を1問ずつ開いて答え、1本7〜11分かかっていた。
// 答え合わせの画面はデータをそのまま並べるだけなので（src/screens/SubjectPractice.jsx）、1問ごとの中身はここで全件を確かめ、
// 画面テストは崩れやすい代表だけを開く（tests/representatives.mjs）。説明・解き方・順の理由・模範解答と観点がそろうことは
// tests/junior-social-science.test.mjs が全問で確かめる。移した先の表は docs/audits/test-method-split-2026-12-09.md。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_SUBJECT_QUESTIONS } from '../src/data/subjects/index.js'
import { checkSubjectPractice } from '../src/lib/subjectPractice.js'
import { tokenizeSubjectText } from '../src/lib/subjectText.js'
import { limitQuizChoices } from '../src/lib/quizChoices.js'
import { creditDisplays } from './credit-display.mjs'
import { longestUnbreakable, questionTexts } from './representatives.mjs'

// 画面テストが押していた答え（選ぶ：正解の選択肢、数：答えの数字のキー、並べる：正しい順、書く：観点をすべて「書けた」・理科は札を正しい順）。
const correctResponse = (question) => {
  if (question.kind === 'number') return String(question.answer)
  if (question.kind === 'order') return [...question.items]
  if (question.arrange) return [...question.arrange.orders[0]]
  if (question.kind === 'written') return { text: question.model, checks: question.rubric.map(() => true) }
  return question.answer
}

test('演習の全問：画面テストが押していた正しい答えで、答え合わせが正解になる', () => {
  const failures = ALL_SUBJECT_QUESTIONS.filter((question) => !checkSubjectPractice(question, correctResponse(question)).correct)
    .map((question) => `${question.id}（${question.kind}）`)
  assert.deepEqual(failures.slice(0, 20), [])
  assert.ok(ALL_SUBJECT_QUESTIONS.length > 9000, `問題の数 ${ALL_SUBJECT_QUESTIONS.length}`)
})

test('選ぶ問題の全問：画面に出る3択に正解があり、読みがなを付けても選択肢の文字は変わらない（正解の選択肢を押せる）', () => {
  const failures = []
  for (const question of ALL_SUBJECT_QUESTIONS.filter((item) => item.kind === 'choice')) {
    const shown = limitQuizChoices(question.choices, question.answer, { seed: question.id, balanceLength: true })
    if (!shown.includes(question.answer)) failures.push(`${question.id}: 3択に正解がない`)
    for (const choice of shown) {
      const base = tokenizeSubjectText(choice).map((segment) => segment.text).join('')
      if (base !== choice) failures.push(`${question.id}: 「${choice}」が読みがなの区切りで「${base}」になる`)
    }
  }
  assert.deepEqual(failures.slice(0, 20), [])
})

test('演習の全問：画面に出る文に出典の表示がない', () => {
  const failures = ALL_SUBJECT_QUESTIONS.filter((question) => creditDisplays(questionTexts(question).flat(Infinity).join('\n')).length)
    .map((question) => question.id)
  assert.deepEqual(failures.slice(0, 20), [])
})

// 画面テストが代表だけを開くための前提：横にはみ出す原因になる、途中で折り返せない英数字の並びが短い。
// 375px の画面の本文の幅（約300px）に、いちばん大きい字（16px の英数字で約9px）で33字まで入る。2026-12-09 の最長は11字。
test('演習の全問：途中で折り返せない英数字の並びは24字以下（375px の画面で横にはみ出さない）', () => {
  const failures = ALL_SUBJECT_QUESTIONS.map((question) => [question.id, longestUnbreakable(questionTexts(question))])
    .filter(([, length]) => length > 24)
  assert.deepEqual(failures.slice(0, 20), [])
})
