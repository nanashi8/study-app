// 選択肢の偏りが戻らないことの確認（requests/2026-12-28-subject-junior-combined.json の choice-bias）。
// 2026-12-28 利用者「また、回答の選択肢に偏りがないか確認して偏りがあれば改善しなさい、」。
// 選択肢を出す全教材を、画面に出る3択の形で測る（scripts/checks/choice-bias.mjs）。直す前は、読まずに「いちばん長いもの」を
// 選ぶと、現代文で80%、名作で81%、基礎長文で75%、数学の入試の計算で57%、社会・理科の演習で44〜54%当たっていた。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GRAMMAR_PRACTICE } from '../src/data/grammar.js'
import { choiceBiasGroups, lengthLimit, mathWidth, measureChoiceBias, mostRepeatedWrong, pickByForm, pickByLength } from '../scripts/checks/choice-bias.mjs'
import { LENGTH_MIX, choiceLength, grammarLengthBalance, limitQuizChoices } from '../src/lib/quizChoices.js'
import { ALL_SUBJECT_QUESTIONS } from '../src/data/subjects/index.js'
import { PAIR_ANSWERS, PAIR_BOTH_RIGHT, PAIR_BOTH_WRONG, PAIR_FROM_RIGHT, PAIR_SWAPPED } from '../src/data/subjects/pairAnswerFixes.js'
import { CHOICE_LENGTH_FIXES, choiceLengthPairs } from '../src/data/subjects/choiceLengthFixes.js'

const GROUPS = choiceBiasGroups()
const RESULTS = GROUPS.map(measureChoiceBias)

// 同じ日、利用者「残っている偏りも改善しなさい。」（requests/2026-12-28-choice-bias-remaining.json）で、長さの上限を40%から
// でたらめの1.08倍（3択なら36%）まで下げ、正誤の組み合わせ・数学の札の言い方・共通して入る語も例外なしで確かめる。
test('全教材で、いちばん長い・中くらい・いちばん短い選択肢を選んでも、でたらめとほとんど変わらない', () => {
  assert.equal(GROUPS.length, 55)
  assert.deepEqual(RESULTS.filter((result) => result.lost).map((result) => result.name), [])
  const failures = RESULTS.flatMap((result) => [['longest', result.chance], ['middle', result.middleChance], ['shortest', result.chance]]
    .filter(([key, chance]) => Math.ceil(result.total * (result[key] - lengthLimit(chance, result.total)) - 1e-9) > 0)
    .map(([key]) => `${result.name}: ${key} ${(100 * result[key]).toFixed(1)}%`))
  assert.deepEqual(failures, [])
  assert.equal(lengthLimit(1 / 3, 1000).toFixed(3), '0.360')
})

test('同じ誤りの選択肢が、教材の問題の1割をこえて出ない（問いごとに同じ4択を使う正誤の組み合わせは、次のテストで正解の数を見る）', () => {
  const failures = GROUPS.map((group) => [group.name, mostRepeatedWrong(group)])
    .filter(([, { choice, count, rate }]) => count >= 5 && rate > 0.1 && !/^a [正誤]/.test(choice))
    .map(([name, { choice, count }]) => `${name}: 「${choice}」が${count}問`)
  assert.deepEqual(failures, [])
})

test('英文法の「共通して入る語」11問で、誤りの語がほかの問題と重ならない', () => {
  const questions = GRAMMAR_PRACTICE.filter((item) => item.questionType === 'common-word')
  assert.equal(questions.length, 11)
  const wrong = questions.flatMap((item) => item.choices.filter((choice) => choice !== item.answer))
  assert.deepEqual(wrong.filter((choice, index) => wrong.indexOf(choice) !== index), [])
})

test('正誤の組み合わせの406問は、4つの組み合わせの正解がほぼ同じ数で、冊ごとにもかたよらない', () => {
  const questions = ALL_SUBJECT_QUESTIONS.filter(({ answer }) => /^a [正誤]/.test(answer ?? ''))
  assert.equal(questions.length, 406)
  const share = (items, from, to, name) => {
    for (const answer of Object.values(PAIR_ANSWERS)) {
      const rate = items.filter((question) => question.answer === answer).length / items.length
      assert.ok(rate >= from && rate <= to, `${name}：「${answer}」が正解 ${(100 * rate).toFixed(1)}%`)
    }
  }
  assert.equal(Object.values(PAIR_ANSWERS).length, 4)
  share(questions, 0.23, 0.27, '全体')
  for (const book of new Set(questions.map((question) => question.book))) share(questions.filter((question) => question.book === book), 0.2, 0.3, book)
})

test('正誤の組み合わせで、文や並びを直した問題は、答えと説明が合う', () => {
  const byId = new Map(ALL_SUBJECT_QUESTIONS.map((question) => [question.id, question]))
  const statement = (question, side) => question.text.match(/\na　(.*)\nb　(.*)$/s)[side === 'a' ? 1 : 2]
  assert.equal(Object.keys(PAIR_BOTH_WRONG).length, 99)
  assert.equal(PAIR_SWAPPED.size, 52)
  assert.equal(Object.keys(PAIR_BOTH_RIGHT).length, 66)
  assert.equal(Object.keys(PAIR_FROM_RIGHT).length, 10)
  for (const [id, [, wrong, truth]] of Object.entries(PAIR_BOTH_WRONG)) {
    const question = byId.get(id)
    assert.equal(question.answer, PAIR_ANSWERS.neither, id)
    assert.ok(statement(question, 'a').includes(wrong), id)
    assert.ok(question.notes[question.answer].includes(truth) && question.explanation.startsWith(truth), id)
  }
  for (const id of PAIR_SWAPPED) {
    if (PAIR_BOTH_RIGHT[id]) continue
    const question = byId.get(id)
    assert.equal(question.answer, PAIR_ANSWERS.secondOnly, id)
    assert.match(question.notes[question.answer], /b は正しい.*a は誤り/s, id)
  }
  for (const [id, [side, from, to]] of Object.entries(PAIR_BOTH_RIGHT)) {
    const question = byId.get(id)
    assert.equal(question.answer, PAIR_ANSWERS.both, id)
    assert.ok(statement(question, side).includes(to) && !statement(question, side).includes(from), id)
    assert.doesNotMatch(question.notes[question.answer], /誤り/, id)
  }
  for (const [id, rows] of Object.entries(PAIR_FROM_RIGHT)) {
    const question = byId.get(id)
    const wrong = rows.map(([side]) => side)
    assert.equal(question.answer, wrong.length === 2 ? PAIR_ANSWERS.neither : wrong[0] === 'a' ? PAIR_ANSWERS.secondOnly : PAIR_ANSWERS.firstOnly, id)
    for (const [side, , to, truth] of rows) {
      assert.ok(statement(question, side).includes(to), id)
      assert.ok(question.notes[question.answer].includes(truth), id)
    }
  }
})

test('数学の入試の計算の全1,181手で、札の言い方だけでは正解が分からない', () => {
  const { rows } = GROUPS.find((group) => group.name === '数学の入試の計算')
  assert.equal(rows.length, 1181)
  const result = (label) => /(にする|とする|と書く)$/.test(label)
  for (const [name, matches] of [
    ['結果まで書いた札', result],
    ['結果を書いていない札', (label) => !result(label)],
    ['数式のある札', (label) => label.includes('$')],
    ['数式のない札', (label) => !label.includes('$')],
  ]) {
    const rate = rows.reduce((total, item) => total + pickByForm(item, matches), 0) / rows.length
    assert.ok(rate <= 0.36, `${name}を選ぶと ${(100 * rate).toFixed(1)}% 当たる`)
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
  // 教材ごとの割合（LENGTH_MIX）は、測る道具と画面で同じものを使う。
  for (const [screen, setting] of [['KotenGrammarQuiz', 'LENGTH_MIX.kotenGrammar'], ['KanbunReadingQuiz', 'LENGTH_MIX.kanbunReading'], ['KokugoVocabQuiz', 'LENGTH_MIX[question.domain]'], ['GrammarQuiz', 'grammarLengthBalance(item.questionType)']]) {
    assert.ok(readFileSync(new URL(`../src/screens/${screen}.jsx`, import.meta.url), 'utf8').includes(`balanceLength: ${setting}`), screen)
  }
  assert.equal(grammarLengthBalance('form'), LENGTH_MIX.form)
})

test('長さをそろえた社会・理科の誤りの選択肢は、どれも今の問題に出て、正解より長いか同じくらいで、説明がある', () => {
  const byId = new Map(ALL_SUBJECT_QUESTIONS.map((question) => [question.id, question]))
  for (const [id, from, to] of Object.keys(CHOICE_LENGTH_FIXES).flatMap((key) => choiceLengthPairs(key).map((pair) => [key, ...pair]))) {
    const question = byId.get(id)
    assert.ok(question?.choices.includes(to), `${id}: 「${to}」が選択肢にない`)
    assert.ok(!question.choices.includes(from), `${id}: 元の「${from}」が残っている`)
    assert.notEqual(to, question.answer)
    assert.ok(question.notes[to]?.trim(), `${id}: 「${to}」の説明がない`)
  }
})
