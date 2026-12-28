// 選択肢の偏りが戻らないことの確認（requests/2026-12-28-subject-junior-combined.json の choice-bias）。
// 2026-12-28 利用者「また、回答の選択肢に偏りがないか確認して偏りがあれば改善しなさい、」。
// 選択肢を出す全教材を、画面に出る3択の形で測る（scripts/checks/choice-bias.mjs）。直す前は、読まずに「いちばん長いもの」を
// 選ぶと、現代文で80%、名作で81%、基礎長文で75%、数学の入試の計算で57%、社会・理科の演習で44〜54%当たっていた。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { choiceBiasGroups, mathWidth, measureChoiceBias, mostRepeatedWrong, pickByLength } from '../scripts/checks/choice-bias.mjs'
import { choiceLength, limitQuizChoices } from '../src/lib/quizChoices.js'
import { ALL_SUBJECT_QUESTIONS } from '../src/data/subjects/index.js'
import { PAIR_ANSWERS, PAIR_BOTH_WRONG, PAIR_SWAPPED } from '../src/data/subjects/pairAnswerFixes.js'
import { CHOICE_LENGTH_FIXES } from '../src/data/subjects/choiceLengthFixes.js'

const GROUPS = choiceBiasGroups()
const RESULTS = GROUPS.map(measureChoiceBias)

test('全教材で、いちばん長い・いちばん短い選択肢を選んでも、40%をこえて当たらない', () => {
  assert.equal(GROUPS.length, 55)
  assert.deepEqual(RESULTS.filter((result) => result.lost).map((result) => result.name), [])
  const failures = RESULTS.flatMap((result) => ['longest', 'shortest']
    .filter((key) => result[key] > 0.4 + 1e-9)
    .map((key) => `${result.name}: ${key} ${(100 * result[key]).toFixed(1)}%`))
  assert.deepEqual(failures, [])
})

test('同じ誤りの選択肢が、教材の問題の1割をこえて出ない（問いごとに同じ4択を使う正誤の組み合わせは、正解のほうの偏りを見る）', () => {
  const failures = GROUPS.map((group) => [group.name, mostRepeatedWrong(group)])
    .filter(([name, { choice, count, rate }]) => count >= 5 && rate > 0.1 && !/^a [正誤]/.test(choice) && name !== '英文法 common-word')
    .map(([name, { choice, count }]) => `${name}: 「${choice}」が${count}問`)
  assert.deepEqual(failures, [])
  const counts = new Map()
  for (const { answer } of ALL_SUBJECT_QUESTIONS) if (/^a [正誤]/.test(answer ?? '')) counts.set(answer, (counts.get(answer) ?? 0) + 1)
  assert.equal(counts.size, 4)
  const total = [...counts.values()].reduce((sum, count) => sum + count, 0)
  for (const [answer, count] of counts) assert.ok(count >= total * 0.1 && count <= total * 0.4, `${answer} が正解 ${count}／${total}`)
})

test('正誤の組み合わせで、a も b も誤りにした問題と a・b を入れかえた問題は、答えと説明が合う', () => {
  const byId = new Map(ALL_SUBJECT_QUESTIONS.map((question) => [question.id, question]))
  assert.equal(Object.keys(PAIR_BOTH_WRONG).length, 71)
  assert.equal(PAIR_SWAPPED.size, 52)
  for (const [id, [, wrong, truth]] of Object.entries(PAIR_BOTH_WRONG)) {
    const question = byId.get(id)
    assert.equal(question.answer, PAIR_ANSWERS.neither, id)
    assert.ok(question.text.split('\nb　')[0].includes(wrong), id)
    assert.ok(question.notes[question.answer].includes(truth) && question.explanation.startsWith(truth), id)
  }
  for (const id of PAIR_SWAPPED) {
    const question = byId.get(id)
    assert.equal(question.answer, PAIR_ANSWERS.secondOnly, id)
    assert.match(question.notes[question.answer], /b は正しい.*a は誤り/s, id)
  }
})

test('長さをそろえる教材では、正解より長い誤りがあれば必ず見せ、同じ問題はいつも同じ3択になる', () => {
  const choices = ['正解の文です', '短い', 'これは正解より長い誤りの文', '誤り']
  for (let index = 0; index < 40; index += 1) {
    const shown = limitQuizChoices(choices, choices[0], { seed: `q${index}`, balanceLength: true })
    assert.equal(shown.length, 3)
    assert.ok(shown.includes(choices[0]) && shown.includes(choices[2]))
    assert.deepEqual(shown, limitQuizChoices(choices, choices[0], { seed: `q${index}`, balanceLength: true }))
  }
  assert.equal(choiceLength('黒潮（くろしお）'), 2)
  assert.equal(pickByLength({ shown: ['あい', 'うえ', 'お'], at: 0 }, true), 0.5)
  assert.equal(mathWidth('$\\dfrac{10}{2}$ を'), 2.6)
})

test('文の選択肢を出す画面は、長さをそろえて誤りを選ぶ', () => {
  for (const file of ['screens/SubjectPractice.jsx', 'screens/KotenCultureQuiz.jsx', 'screens/KotenGrammarQuiz.jsx', 'screens/KotenInterpretationQuiz.jsx', 'screens/BasicReadingLesson.jsx', 'screens/LiteratureReader.jsx', 'screens/GrammarQuiz.jsx', 'components/ReadingComprehensionCheck.jsx', 'data/listening.js']) {
    assert.match(readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8'), /balanceLength/, file)
  }
})

test('長さをそろえた社会・理科の誤りの選択肢は、どれも今の問題に出て、正解より長いか同じくらいで、説明がある', () => {
  const byId = new Map(ALL_SUBJECT_QUESTIONS.map((question) => [question.id, question]))
  for (const [id, [from, to]] of Object.entries(CHOICE_LENGTH_FIXES)) {
    const question = byId.get(id)
    assert.ok(question?.choices.includes(to), `${id}: 「${to}」が選択肢にない`)
    assert.ok(!question.choices.includes(from), `${id}: 元の「${from}」が残っている`)
    assert.notEqual(to, question.answer)
    assert.ok(question.notes[to]?.trim(), `${id}: 「${to}」の説明がない`)
  }
})
