// 全教材の選ぶ問題で、選択肢の説明が短すぎて理由の分からないものを出さない（requests/2026-12-27-all-content-truth-and-explanations.json）。
// 2026-12-27 利用者「すべてのコンテンツに誤りがないか。解説が丁寧か確認改定しなさい。」
// 「南極。」「それは分子結晶。」のような10字未満の説明が、社会・理科の選ぶ問題に3,317件、語句テストに262件、古典に49件、国語の語彙に3,990件あった。
// 続けて「短めの説明は、解説の目的を果たしているか手動で確認しなさい。」の指示で、10〜14字の説明11,418件を全部読み、
// 打ち消すだけ（「理由として当てはまらない。」）と、問いをくり返すだけ（「税率が下げられた理由。」）の説明を書き直した。
import assert from 'node:assert/strict'
import test from 'node:test'

import { moreQuestionRecords, questionRecords } from './question-records.mjs'
import { PAIR_BOTH_RIGHT, PAIR_BOTH_WRONG, PAIR_FROM_RIGHT, PAIR_SWAPPED } from '../src/data/subjects/pairAnswerFixes.js'
import { lengthFixedChoice } from '../src/data/subjects/choiceLengthFixes.js'
import { NOTE_EXPANSIONS } from '../src/data/subjects/noteExpansions.js'
import { ALL_SUBJECT_QUESTIONS, ALL_SUBJECT_TERMS, getSubjectQuestion } from '../src/data/subjects/index.js'

const MIN = 10
const records = [...questionRecords(), ...moreQuestionRecords()]

test('全教材の選ぶ問題で、選択肢の説明が10字以上ある', () => {
  assert.ok(records.length >= 30169, `問題が ${records.length}問しか集まっていない`)
  const thin = records.flatMap(({ bank, id, choices, notes }) => notes
    .map((note, index) => ({ bank, id, choice: choices[index], note: note ?? '' }))
    .filter(({ note }) => [...note].length < MIN)
    .map(({ bank: from, id: at, choice, note }) => `${from} ${at}「${choice}」＝${note}`))
  assert.deepEqual(thin, [])
})

test('社会・理科の語句の意味が10字以上ある', () => {
  assert.deepEqual(ALL_SUBJECT_TERMS.filter(({ meaning }) => [...meaning].length < MIN).map(({ id }) => id), [])
})

test('書き直した説明4,178件は、今の問題にそのまま出て、元の説明より長い', () => {
  assert.equal(Object.values(NOTE_EXPANSIONS).flat().length, 4178)
  for (const [id, rows] of Object.entries(NOTE_EXPANSIONS)) {
    const question = getSubjectQuestion(id)
    // 2026-12-28、正解の偏りを直すために a・b の文を直した問題は、説明も pairAnswerFixes.js で書き直した。
    if (/^a [正誤]/.test(question.answer) && (PAIR_BOTH_WRONG[id] || PAIR_BOTH_RIGHT[id] || PAIR_FROM_RIGHT[id] || PAIR_SWAPPED.has(id))) continue
    for (const [choice, from, to] of rows) {
      // 同じ日に長さをそろえて言い直した選択肢（choiceLengthFixes.js）は、説明はそのまま。
      const shown = lengthFixedChoice(id, choice)
      assert.equal(question.notes[shown], to, `${id}: ${shown}`)
      assert.ok(to.length > from.length, `${id}: ${choice}`)
    }
  }
})

// 打ち消すだけで、その選択肢が何か・なぜちがうかを言わない決まり文句
const EMPTY_DENIAL = /^(理由として当てはまらない|(そのような|このような)(事実|法律|政策|決まり|変化|義務|関係|内容|よび名|理由)(は|では)ない|[^、]{0,14}とは関係(が|は|し)?(ない|ありません)|(開かれた|つくった|主要な|定められた|会議の|抗議の).{0,6}ではない)。$/
const bigrams = (text) => {
  const letters = [...text.replace(/[。、\s「」]/g, '')]
  return letters.slice(1).map((letter, index) => letters[index] + letter)
}

test('社会・理科の短い説明が、打ち消すだけ・問いをくり返すだけになっていない', () => {
  const choices = ALL_SUBJECT_QUESTIONS.filter(({ kind }) => kind === 'choice')
  assert.ok(choices.length >= 7000, `選ぶ問題が ${choices.length}問しか集まっていない`)
  const denials = choices.flatMap(({ id, notes, choices: items }) => items
    .filter((choice) => EMPTY_DENIAL.test(notes[choice]))
    .map((choice) => `${id}「${choice}」＝${notes[choice]}`))
  assert.deepEqual(denials, [])
  // 正解の説明が15字未満で、言葉の6割以上が問いと選択肢にもう出ているもの（a・b の正誤は、同じ画面の解説とほかの選択肢の説明が理由を書いている）
  const echoes = choices.filter(({ text, answer, notes }) => {
    if (/^a (正|誤)/.test(answer) || [...notes[answer]].length >= 15) return false
    const pairs = bigrams(notes[answer])
    return pairs.filter((pair) => `${text}${answer}`.includes(pair)).length / pairs.length >= 0.6
  }).map(({ id, answer, notes }) => `${id}「${answer}」＝${notes[answer]}`)
  assert.deepEqual(echoes, [])
})
