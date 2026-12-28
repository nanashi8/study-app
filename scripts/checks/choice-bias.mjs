// 選択肢の偏りを、画面に出る3択の形で全教材について測る（requests/2026-12-28-subject-junior-combined.json）。
// 2026-12-28 利用者「回答の選択肢に偏りがないか確認して偏りがあれば改善しなさい」。
//   位置 … 正解が1・2・3番目に出る数。教材ごと、社会・理科は単元のまとまり（冊）ごとにも見る
//   長さ … 中身を読まずに「いちばん長い」「いちばん短い」ものを選んだときに当たる割合（同じ長さが並べばその中から1つ選ぶ）
//   くり返し … 同じ誤りの選択肢が、同じ教材のいくつの問題に出るか
//   node scripts/checks/choice-bias.mjs
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { LENGTH_MIX, choiceLength, grammarLengthBalance, limitQuizChoices } from '../../src/lib/quizChoices.js'
import { ALL_SUBJECT_QUESTIONS, ALL_SUBJECT_TERMS, SUBJECTS, termQuestion } from '../../src/data/subjects/index.js'
import { KOKUGO_VOCAB_QUESTIONS } from '../../src/data/kokugo-vocab/index.js'
import { KOTEN_CULTURE_QUESTIONS } from '../../src/data/koten-culture.js'
import { KOTEN_GRAMMAR_QUESTIONS } from '../../src/data/koten-grammar-questions.js'
import { KOTEN_INTERPRETATIONS } from '../../src/data/koten-interpretations.js'
import { KOTEN_WORDS, pickKotenDistractors } from '../../src/data/koten.js'
import { KANBUN_READINGS } from '../../src/data/kanbun-readings.js'
import { KANBUN_COLLECTIONS, pickKanbunQuestions } from '../../src/data/kanbun-content.js'
import { ALL_PASSAGES } from '../../src/data/passages.js'
import { getReadingQuestions } from '../../src/data/reading-questions.js'
import { getReadingPracticeQuestions } from '../../src/data/reading-current-affairs-practice-questions.js'
import { BASIC_READING_PASSAGES, basicReadingQuestionId } from '../../src/data/basic-reading/index.js'
import { PUBLIC_DOMAIN_LITERATURE } from '../../src/data/public-domain-literature.js'
import { getLiteratureReadingQuestions } from '../../src/data/literature-reading.js'
import { GENDAI_PASSAGES, gendaiChoiceOrder } from '../../src/data/gendai/index.js'
import { GRAMMAR_PRACTICE } from '../../src/data/grammar.js'
import { LISTENING_ITEMS, shuffledListeningChoices } from '../../src/data/listening.js'
import { ALL_WORDS, ETYMOLOGY_PACKS, pickDistractors } from '../../src/data/vocab.js'
import { PHRASES } from '../../src/data/phrases.js'
import { pickPhraseDistractors } from '../../src/lib/session.js'
import { buildEtymologyQuizQuestion } from '../../src/lib/etymologyQuiz.js'
import { quizMeaning } from '../../src/data/compact.js'
import { MATH_CALC_PROBLEMS } from '../../src/data/math-calc.js'
import { moveOrder } from '../../src/lib/mathCalc.js'

// 誤りをその場で選ぶ教材（英単語・熟語など）を、いつ測っても同じ結果にするための乱数。
function seeded(seed) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = Math.imul(state ^ (state >>> 15), state | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

// 数式の入る選択肢（数学）の見た目の幅。TeX の命令の字数では画面の長さが分からないので、全角1・半角0.5、分数は上下の広いほうで数える
// （2026-12-28、TeX の字数では「短い」側に寄って見えたが、画面では正解の一手がいちばん長い段が57%だった）。
function texGroup(source, start) {
  if (source[start] === '\\') {
    const [command] = source.slice(start).match(/^\\([a-zA-Z]+|.)/)
    return [command, start + command.length]
  }
  if (source[start] !== '{') return [source[start] ?? '', start + 1]
  let depth = 0
  let end = start
  for (; end < source.length; end += 1) {
    if (source[end] === '{') depth += 1
    if (source[end] === '}') depth -= 1
    if (depth === 0) break
  }
  return [source.slice(start + 1, end), end + 1]
}
function texWidth(source) {
  let width = 0
  let at = 0
  while (at < source.length) {
    if (source[at] === '\\') {
      const [command] = source.slice(at).match(/^\\([a-zA-Z]+|.)/)
      at += command.length
      if (/frac$/.test(command)) {
        while (source[at] === ' ') at += 1
        const [top, afterTop] = texGroup(source, at)
        at = afterTop
        while (source[at] === ' ') at += 1
        const [bottom, afterBottom] = texGroup(source, at)
        at = afterBottom
        width += Math.max(texWidth(top), texWidth(bottom)) + 0.1
      } else if (/^\\(sin|cos|tan|log|lim)$/.test(command)) width += 1.5
      else if (!/^\\(left|right|displaystyle|text|mathrm|,|;|!| )$/.test(command)) width += 0.7
    } else if (source[at] === '^' || source[at] === '_') {
      const [script, next] = texGroup(source, at + 1)
      width += texWidth(script) * 0.7
      at = next
    } else {
      if (!/[{}\s]/.test(source[at])) width += /[+\-=<>]/.test(source[at]) ? 0.9 : /[ -~]/.test(source[at]) ? 0.5 : 1
      at += 1
    }
  }
  return width
}
/** $…$ の数式をふくむ文の見た目の幅（全角の字数）。0.1 の位まで。 */
export const mathWidth = (text) => Math.round(10 * String(text).split('$').reduce((sum, part, index) => (
  sum + (index % 2 ? texWidth(part) : [...part].reduce((total, char) => total + (/[ -~]/.test(char) ? 0.5 : 1), 0))
), 0)) / 10

const row = (id, shown, at) => ({ id, shown: shown.map((choice) => String(Array.isArray(choice) ? choice[0] : choice)), at })
const fixed = (questions, balanceLength = false) => questions.filter((question) => question.choices?.length > 1).map((question) => {
  const shown = limitQuizChoices(question.choices, question.answer, { seed: question.id ?? question.q, balanceLength })
  return row(question.id ?? question.q, shown, shown.indexOf(question.answer))
})
const byIndex = (id, choices, answer) => {
  const shown = limitQuizChoices(choices.map((choice, index) => ({ choice, index })), (entry) => entry.index === answer, { seed: id, balanceLength: true })
  return row(id, shown.map((entry) => entry.choice), shown.findIndex((entry) => entry.index === answer))
}
// 画面で毎回混ぜる教材。位置は毎回変わるので、正解を先頭に置いて長さだけを測る（position: false）。
const drawn = (items, distractors, text) => items.map((item) => row(item.id, [item, ...distractors(item)].map(text), 0))

export function choiceBiasGroups() {
  const rng = seeded(20261228)
  const passages = ALL_PASSAGES.flatMap((passage) => [...(getReadingQuestions(passage.id) ?? []), ...(getReadingPracticeQuestions(passage.id) ?? [])])
  const groups = []
  const add = (name, rows, position = true, size = choiceLength) => groups.push({ name, rows, position, size })
  for (const [subject, meta] of Object.entries(SUBJECTS)) {
    for (const book of meta.books) {
      add(`${meta.label} 演習 ${book.label}`, fixed(ALL_SUBJECT_QUESTIONS.filter((question) => question.subject === subject && question.book === book.id && question.kind === 'choice'), true))
      add(`${meta.label} 語句 ${book.label}`, fixed(ALL_SUBJECT_TERMS.filter((term) => term.subject === subject && term.book === book.id).map(termQuestion)))
    }
  }
  for (const domain of new Set(KOKUGO_VOCAB_QUESTIONS.map((question) => question.domain))) add(`国語の語彙 ${domain}`, fixed(KOKUGO_VOCAB_QUESTIONS.filter((question) => question.domain === domain), LENGTH_MIX[domain]))
  add('古典常識', fixed(KOTEN_CULTURE_QUESTIONS, true))
  add('古典文法', fixed(KOTEN_GRAMMAR_QUESTIONS, LENGTH_MIX.kotenGrammar))
  add('古文の解釈', fixed(KOTEN_INTERPRETATIONS, true), false)
  add('漢文の読解', fixed(KANBUN_READINGS, LENGTH_MIX.kanbunReading), false)
  for (const domain of Object.keys(KANBUN_COLLECTIONS)) {
    add(`漢文 ${domain}`, pickKanbunQuestions(domain, null, { size: 9999, rng }).map((question) => {
      const label = (choice) => choice?.label ?? choice?.text ?? choice
      const at = question.choices.findIndex((choice) => (choice?.id ?? choice) === (question.answerId ?? question.answer) || label(choice) === question.answer)
      return row(question.id, question.choices.map(label), at)
    }), false)
  }
  add('古文単語', drawn(KOTEN_WORDS, (word) => pickKotenDistractors(word, 2, rng), (word) => word.meaning), false)
  add('英語の長文 設問', fixed(passages, true))
  add('英語の基礎長文', BASIC_READING_PASSAGES.flatMap((passage) => passage.lessons.map((lesson) => byIndex(basicReadingQuestionId(passage, lesson), lesson.choices, lesson.answer))))
  add('名作', PUBLIC_DOMAIN_LITERATURE.flatMap((work) => (getLiteratureReadingQuestions(work.id, work) ?? []).map((question) => byIndex(question.id, question.choices, question.answer))))
  add('現代文', GENDAI_PASSAGES.flatMap((passage) => passage.lessons.filter((lesson) => lesson.type !== 'extract' && !lesson.keepChoiceOrder).map((lesson) => {
    const order = gendaiChoiceOrder(passage, lesson)
    return row(`${passage.id}-${lesson.id}`, order.map((index) => lesson.choices[index]?.text ?? lesson.choices[index]), order.indexOf(lesson.answer))
  })))
  for (const type of new Set(GRAMMAR_PRACTICE.filter((item) => item.choices?.length).map((item) => item.questionType))) add(`英文法 ${type ?? '空所'}`, fixed(GRAMMAR_PRACTICE.filter((item) => item.questionType === type && item.choices?.length), grammarLengthBalance(type)), false)
  add('リスニング', LISTENING_ITEMS.map((item) => {
    const shown = shuffledListeningChoices(item, rng)
    return row(item.id, shown.map((choice) => choice?.text ?? choice), shown.findIndex((choice) => choice.id === item.answer))
  }), false)
  add('英単語の意味', drawn(ALL_WORDS, (word) => pickDistractors(word, 2, rng), quizMeaning), false)
  add('熟語の意味', drawn(PHRASES, (phrase) => pickPhraseDistractors(phrase, 2, rng), quizMeaning), false)
  add('語源', ETYMOLOGY_PACKS.map((card) => {
    const question = buildEtymologyQuizQuestion(card, ETYMOLOGY_PACKS)
    return question && row(card.id, question.options.map((option) => option.label), question.options.findIndex((option) => option.id === card.id))
  }).filter(Boolean), false)
  add('数学の入試の計算', MATH_CALC_PROBLEMS.flatMap((problem) => problem.steps.map((step, index) => {
    const order = moveOrder(problem.id, index, step.wrong.length)
    return row(`${problem.id}#${index}`, order.map((key) => (key === 'ok' ? (step.pick ?? step.move) : step.wrong[key].label)), order.indexOf('ok'))
  })), true, mathWidth)
  return groups
}

/** 同じ誤りの選択肢がいくつの問題に出るか、いちばん多いもの。 */
export function mostRepeatedWrong({ rows }) {
  const counts = new Map()
  for (const { shown, at } of rows) for (const [index, choice] of shown.entries()) if (index !== at) counts.set(choice, (counts.get(choice) ?? 0) + 1)
  const [choice, count] = [...counts].sort((a, b) => b[1] - a[1])[0] ?? ['', 0]
  return { choice, count, rate: count / rows.length }
}

/** いちばん長い（短い）ものを選んだときに当たる見込み。同じ長さが2つなら0.5。 */
export function pickByLength({ shown, at }, longest, size = choiceLength) {
  const sizes = shown.map(size)
  const target = longest ? Math.max(...sizes) : Math.min(...sizes)
  return sizes[at] === target ? 1 / sizes.filter((size) => size === target).length : 0
}

const sum = (values) => values.reduce((total, value) => total + value, 0)

/** 長さで選んだときに当たってよい割合の上限：でたらめの1.08倍（3択なら36%）。問題が少ない区分は、でたらめに選んでもゆれる幅（標準誤差1つぶん）まで。 */
export const lengthLimit = (chance, total) => Math.max(chance * 1.08, chance + Math.sqrt((chance * (1 - chance)) / total))

/** ある形の選択肢（計算の結果まで書いた札など）を選んだときに当たる見込み。その形がない問題は全部から選ぶ。 */
export function pickByForm({ shown, at }, matches) {
  const picked = shown.map((_, index) => index).filter((index) => matches(shown[index]))
  const pool = picked.length ? picked : shown.map((_, index) => index)
  return pool.includes(at) ? 1 / pool.length : 0
}

export function measureChoiceBias(group) {
  const { rows } = group
  return {
    name: group.name,
    total: rows.length,
    lost: rows.filter((item) => item.at < 0).length,
    chance: sum(rows.map((item) => 1 / item.shown.length)) / rows.length,
    middleChance: sum(rows.map((item) => (item.shown.length - 2) / item.shown.length)) / rows.length,
    places: group.position ? [0, 1, 2, 3].map((place) => rows.filter((item) => item.at === place).length) : null,
    longest: sum(rows.map((item) => pickByLength(item, true, group.size))) / rows.length,
    middle: sum(rows.map((item) => 1 - pickByLength(item, true, group.size) - pickByLength(item, false, group.size))) / rows.length,
    shortest: sum(rows.map((item) => pickByLength(item, false, group.size))) / rows.length,
  }
}

function main() {
  const percent = (value) => `${(value * 100).toFixed(1)}%`
  for (const group of choiceBiasGroups()) {
    const result = measureChoiceBias(group)
    console.log([result.name, `${result.total}問`, `でたらめ ${percent(result.chance)}`, `長い ${percent(result.longest)}`, `中くらい ${percent(result.middle)}`, `短い ${percent(result.shortest)}`, result.places ? `位置 ${result.places.join('・')}` : '位置は毎回混ぜる', `同じ誤り 最多${mostRepeatedWrong(group).count}問「${mostRepeatedWrong(group).choice.slice(0, 20)}」`, result.lost ? `❌正解なし ${result.lost}` : ''].join('\t'))
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
