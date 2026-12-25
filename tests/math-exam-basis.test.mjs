// 数学の入試演習を、実際の入試をもとに全部の出題の型で増やす依頼（requests/2026-12-25-math-exam-expand.json）。
//   every-pattern-from-exam … 全45単元・206の型のそれぞれに、もとにした入試（試験の名前・小問・公開のURL）が台帳にある問題が1問以上ある
// 正解の検算は tests/math-exam-answers.test.mjs、計算の経過は tests/math-work.test.mjs。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MATH_UNITS } from '../src/data/math.js'
import { MATH_EXAM_PATTERNS, MATH_EXAM_PROBLEMS } from '../src/data/math-exam.js'

const read = (relative) => readFileSync(new URL(`../${relative}`, import.meta.url), 'utf8')
const basis = JSON.parse(read('docs/audits/math-exam-basis.json'))
const byId = new Map(MATH_EXAM_PROBLEMS.map((problem) => [problem.id, problem]))
const JUNIOR = new Set(MATH_UNITS.filter((unit) => /^中/.test(unit.grade ?? '')).map((unit) => unit.id))

test('全45単元・206の型のすべてに、実際の入試をもとにした問題が1問以上ある', () => {
  const covered = new Set(Object.keys(basis.problems).map((id) => `${byId.get(id)?.unit}/${byId.get(id)?.pattern}`))
  const patterns = MATH_UNITS.flatMap((unit) => (MATH_EXAM_PATTERNS[unit.id] ?? []).map((pattern) => `${unit.id}/${pattern.id}`))
  assert.equal(MATH_UNITS.length, 45)
  assert.equal(patterns.length, 206)
  assert.deepEqual(patterns.filter((key) => !covered.has(key)), [])
  // 型が1問だけの単元が残っていない。
  const counts = new Map()
  for (const problem of MATH_EXAM_PROBLEMS) counts.set(`${problem.unit}/${problem.pattern}`, (counts.get(`${problem.unit}/${problem.pattern}`) ?? 0) + 1)
  assert.deepEqual(patterns.filter((key) => counts.get(key) < 2), [])
})

test('台帳のどの問題も実在し、試験の名前・公開のURL・小問がそろう', () => {
  const failures = []
  const used = new Set()
  for (const [id, entry] of Object.entries(basis.problems)) {
    if (!byId.has(id)) failures.push(`${id}: 台帳にあるが問題がない`)
    for (const source of [entry, ...(entry.also ?? [])]) {
      used.add(source.exam)
      if (!basis.exams[source.exam]) failures.push(`${id}: 試験 ${source.exam} が exams にない`)
      if (!source.part?.trim()) failures.push(`${id}: 小問がない`)
    }
  }
  for (const [key, exam] of Object.entries(basis.exams)) {
    if (!exam.name?.trim() || !/^https:\/\//.test(exam.url ?? '')) failures.push(`${key}: 名前か URL がない`)
    if (!used.has(key)) failures.push(`${key}: どの問題も使っていない試験`)
  }
  assert.deepEqual(failures, [])
})

test('中学の単元は公立高校入試、高校の単元は大学の入試か共通テスト・センター試験をもとにする', () => {
  const failures = []
  assert.ok(JUNIOR.size > 0)
  for (const [id, entry] of Object.entries(basis.problems)) {
    const name = basis.exams[entry.exam].name
    const expected = JUNIOR.has(byId.get(id).unit) ? /高等学校|高校/ : /共通テスト|センター試験|大学/
    if (!expected.test(name)) failures.push(`${id}: ${name}`)
  }
  assert.deepEqual(failures, [])
})

test('ぴったりの小問がなく近い題材から作った型は、そう書いてある（4つの型）', () => {
  const near = Object.entries(basis.problems).filter(([, entry]) => entry.near)
  assert.deepEqual(near.map(([id]) => `${byId.get(id).unit}/${byId.get(id).pattern}`).sort(), ['count/perm', 'factor/twostep', 'limit/continuity', 'seq/group'])
})

test('出どころは学習者の画面とデータに出さない', () => {
  const files = ['src/data/math-exam.js', 'src/lib/mathExam.js', ...['junior1', 'junior2', 'junior3', 'math1', 'mathA', 'math2', 'mathB', 'mathC', 'math3'].flatMap((book) => [`src/data/math-exam/${book}.js`, `src/data/math-exam-work/${book}.js`])]
  // 行のコメント（台帳の場所の書き置き）は画面に出ないので除く。
  for (const file of files) assert.doesNotMatch(read(file).replace(/^\s*\/\/.*$/gm, ''), /math-exam-basis|https:\/\/|出典/, file)
})
