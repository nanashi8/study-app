// 高校の6冊の単元が、共通テストで出る問題の型をそろえて持つか（requests/2026-12-04-high-school-common-test-expand.json の common-test-forms）。
//   node scripts/checks/high-common-test-forms.mjs          … 足りない単元を出す
// 型の見分け方：
//   正誤の組み合わせ … 選ぶ問題で、選択肢4つがどれも「a 正　b 誤」の形（2つの文 a・b の正誤の組み合わせ）
//   4つの文から選ぶ … 選ぶ問題で、正誤の組み合わせでなく、選択肢4つがどれも12字以上の文で、問いが正しいもの・誤っているもの・適当なもの・適当でないものを聞く
//   並べる         … 並べる問題か、選択肢がどれも「→」でつないだ並び
//   資料を読む      … 資料のまとまり（set が <単元>-mNN）の問題
//   図やグラフを読む … 図のある問題
//   数を求める      … 数を入れる問題
import { pathToFileURL } from 'node:url'
import { ALL_SUBJECT_UNITS } from '../../src/data/subjects/index.js'

export const HIGH_BOOKS = Object.freeze(['geoSogo', 'hisSogo', 'geoTankyu', 'jhsTankyu', 'physics', 'chemistry'])
export const SOCIAL_BOOKS = Object.freeze(['geoSogo', 'hisSogo', 'geoTankyu', 'jhsTankyu'])
export const highUnits = () => ALL_SUBJECT_UNITS.filter((unit) => HIGH_BOOKS.includes(unit.book))
// 拡充を終えた冊（冊ごとに公開するので、終えた冊から足していく。6冊がそろえば HIGH_BOOKS と同じになる）。
export const EXPANDED_BOOKS = Object.freeze(['geoSogo', 'hisSogo', 'geoTankyu', 'jhsTankyu', 'physics', 'chemistry'])
export const expandedUnits = () => ALL_SUBJECT_UNITS.filter((unit) => EXPANDED_BOOKS.includes(unit.book))

const plain = (text) => String(text ?? '').normalize('NFKC').replace(/\s+/g, ' ').trim()
export const PAIR_CHOICES = Object.freeze(['a 正 b 正', 'a 正 b 誤', 'a 誤 b 正', 'a 誤 b 誤'])
export const isPair = (question) => question.kind === 'choice' && question.choices.length === 4
  && question.choices.every((choice) => /^a [正誤] b [正誤]$/.test(plain(choice)))
  && new Set(question.choices.map(plain)).size === 4
export const isFour = (question) => question.kind === 'choice' && !isPair(question) && question.choices.length === 4
  && question.choices.every((choice) => [...plain(choice)].length >= 12)
  && /(正しいもの|誤っているもの|適当なもの|適当でないもの)/.test(question.text)
export const isOrder = (question) => question.kind === 'order' || (question.kind === 'choice' && question.choices.every((choice) => choice.includes('→')))
export const isMaterial = (question) => /-m\d{2}$/.test(question.set ?? '')
export const isFigure = (question) => Boolean(question.figure)
export const isNumber = (question) => question.kind === 'number'

/** 冊ごとの、型ごとの最小の数。 */
export const FORM_MINIMUMS = Object.freeze({
  social: Object.freeze({ 正誤の組み合わせ: [isPair, 2], 四つの文から選ぶ: [isFour, 2], 並べる: [isOrder, 2], 資料を読む: [isMaterial, 8] }),
  science: Object.freeze({ 正誤の組み合わせ: [isPair, 2], 四つの文から選ぶ: [isFour, 2], 図やグラフを読む: [isFigure, 3], 数を求める: [isNumber, 3] }),
})

export function formCounts(unit) {
  const rules = FORM_MINIMUMS[SOCIAL_BOOKS.includes(unit.book) ? 'social' : 'science']
  return Object.fromEntries(Object.entries(rules).map(([name, [test, min]]) => [name, { count: unit.questions.filter(test).length, min }]))
}

/** 型が足りない単元と、説明のない選択肢・項目。 */
export function formProblems(units = highUnits()) {
  const problems = []
  for (const unit of units) {
    for (const [name, { count, min }] of Object.entries(formCounts(unit))) {
      if (count < min) problems.push(`${unit.id}: ${name}が${count}問（${min}問以上）`)
    }
    for (const question of unit.questions) {
      const options = question.kind === 'choice' ? question.choices : question.kind === 'order' ? question.items : []
      for (const option of options) if (!question.notes?.[option]?.trim()) problems.push(`${question.id}: 「${option}」の説明がない`)
      if (isPair(question) && !/a[\s　]/.test(question.text.normalize('NFKC')) ) problems.push(`${question.id}: 正誤の組み合わせなのに、問いに文 a・b がない`)
    }
  }
  return problems
}

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
  const problems = formProblems()
  for (const problem of problems.slice(0, 40)) console.log(`  - ${problem}`)
  console.log(problems.length ? `❌ ${problems.length}件` : `✅ 高校の6冊の全${highUnits().length}単元が、共通テストの問題の型をそろえて持つ`)
  process.exitCode = problems.length ? 1 : 0
}
