// 実力診断で弱点の単元を「入試によく出る順」に並べるための、入試の出題数（依頼台帳
// requests/2026-12-27-junior-subject-diagnostic.json の exam-frequency-all-items）。
// 記録してある公立高校入試・共通テストの全小問に単元が書いてあり、数えた数がアプリの表と一致することを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { EXAM_FREQUENCY } from '../src/data/subjects/examFrequency.js'
import { subjectDiagnosticUnits } from '../src/lib/subjectDiagnostic.js'
import {
  countExamFrequency,
  examFrequencySource,
  examUnitProblems,
  readExamUnits,
} from '../scripts/checks/junior-exam-frequency.mjs'

const EXPECTED = { social: { exams: 28, items: 856, units: 58 }, science: { exams: 35, items: 1019, units: 44 },
  // 共通テスト（令和7・8年度の本試験と追試験）。requests/2026-12-30-high-school-social-diagnostic.json
  highGeography: { exams: 4, items: 120, units: 49 }, highHistory: { exams: 4, items: 132, units: 90 } }

for (const [subject, expected] of Object.entries(EXPECTED)) {
  test(`${subject}：入試${expected.exams}回の全${expected.items}小問に単元が書いてあり、${expected.units}単元の出題数がアプリの表と一致する`, () => {
    const exams = readExamUnits(subject)
    assert.equal(exams.size, expected.exams)
    assert.equal([...exams.values()].reduce((sum, exam) => sum + exam.items.length, 0), expected.items)
    assert.deepEqual(examUnitProblems(subject), [])
    assert.deepEqual(Object.keys(EXAM_FREQUENCY[subject]), subjectDiagnosticUnits(subject).map((unit) => unit.id))
    assert.equal(Object.keys(EXAM_FREQUENCY[subject]).length, expected.units)
    assert.deepEqual(EXAM_FREQUENCY[subject], countExamFrequency(subject))
  })
}

test('評価用の5回は、前からある台帳の小問と番号が全部一致する', () => {
  const read = (name) => JSON.parse(readFileSync(new URL(`../docs/audits/${name}.json`, import.meta.url), 'utf8')).exams
  const units = read('junior-social-exam-units')
  for (const [id, exam] of Object.entries(read('junior-social-heldout-score'))) {
    assert.deepEqual(units[id].items.map((item) => item.no), exam.items.map((item) => item.no), id)
  }
})

test('表のファイルは、道具が書き出したまま', () => {
  assert.equal(readFileSync(new URL('../src/data/subjects/examFrequency.js', import.meta.url), 'utf8'), examFrequencySource())
})
