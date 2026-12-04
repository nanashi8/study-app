// 高校の物理（共通テストの「物理」の範囲＝物理基礎＋物理）の冊が、学習指導要領の小項目をすべて扱い、
// 1単元ごとに要点・語句・問題がそろっていることの確認。
// 依頼台帳 requests/2026-12-04-high-school-common-test-100.json の physics-curriculum・physics-units。
// 2026-12-04 利用者「高校社会・理科を共通一次試験で100点を目指せるように問題や要点や黒塗りを実装しなさい。」→ 対象は「地総・歴総・地探・日探・物理・化学」。
// 母集団：学習指導要領（平成30年告示）の物理基礎・物理の内容の小項目すべて（docs/audits/high-science-curriculum.json）と、物理の冊の全単元。
// 数を入れる問題の答えを問題文の数から計算し直すのは tests/junior-social-science-answers.test.mjs（tests/high-science-recompute.mjs）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { HIGH_SCIENCE_QUESTIONS_PER_LEVEL, subjectUnits } from '../src/data/subjects/index.js'
import { HIGH_ADDED_PER_UNIT } from '../src/data/subjects/meta.js'

const CURRICULUM = JSON.parse(readFileSync(new URL('../docs/audits/high-science-curriculum.json', import.meta.url), 'utf8'))

export function bookProblems(bookId, items) {
  const units = subjectUnits('science', bookId)
  const problems = []
  const covered = new Set()
  for (const entry of items) {
    const unit = units.find((item) => item.id === entry.unit)
    if (!unit) { problems.push(`${entry.item}: 単元 ${entry.unit} がない`); continue }
    covered.add(unit.id)
    for (const point of entry.points) if (!unit.points[point - 1]) problems.push(`${entry.item}: ${unit.id} の要点${point}がない`)
  }
  for (const unit of units) {
    const where = unit.id
    if (!covered.has(unit.id)) problems.push(`${where}: どの小項目も扱っていない`)
    if (!unit.exam?.trim()) problems.push(`${where}: 共通テストでの出方（exam）がない`)
    if (unit.points.length < 6) problems.push(`${where}: 要点が${unit.points.length}つ`)
    if (unit.terms.length < 14) problems.push(`${where}: 語句が${unit.terms.length}語`)
    for (const level of Object.keys(HIGH_SCIENCE_QUESTIONS_PER_LEVEL)) {
      // 共通テストの型をそろえるために足した問題（requests/2026-12-04-high-school-common-test-expand.json）は、もとの16問とは別に数える。
      const count = unit.questions.filter((question) => question.level === level).length - (HIGH_ADDED_PER_UNIT[unit.id]?.[level] ?? 0)
      if (count !== HIGH_SCIENCE_QUESTIONS_PER_LEVEL[level]) problems.push(`${where}: ${level} が${count}問`)
    }
    const numbers = unit.questions.filter((question) => question.kind === 'number')
    if (numbers.length < 3) problems.push(`${where}: 数を入れる問題が${numbers.length}問`)
    for (const question of unit.questions) {
      if (!question.explanation?.trim()) problems.push(`${question.id}: 解説がない`)
      if (question.kind === 'choice') {
        if (question.choices.length !== 4) problems.push(`${question.id}: 選択肢が${question.choices.length}つ`)
        if (question.choices.some((choice) => !question.notes[choice]?.trim())) problems.push(`${question.id}: 説明のない選択肢がある`)
      }
      if (question.kind === 'order' && question.items.some((item) => !question.notes[item]?.trim())) problems.push(`${question.id}: 理由のない項目がある`)
      if (question.kind === 'number' && (question.steps.length < 1 || !Number.isFinite(question.answer))) problems.push(`${question.id}: 手順か答えがない`)
      if (/前の問い/.test(question.text)) problems.push(`${question.id}: ほかの問題を受けて書いている`)
    }
  }
  return problems
}

test('物理の冊が、学習指導要領の物理基礎・物理の小項目をすべて単元の要点で扱う', () => {
  assert.ok(CURRICULUM.physics.length >= 51, `小項目 ${CURRICULUM.physics.length}`)
  assert.equal(subjectUnits('science', 'physics').length, 32)
  assert.deepEqual(bookProblems('physics', CURRICULUM.physics), [])
})
