// 中学理科の「文で書く」問題を、札を並べて文にする形だけにした（requests/2026-12-30-science-written-arrange-prototype.json）。
// 全問の札・使わない札・正しい順・観点・混ぜ方・採点を、画面を使わずに確かめる。画面は tests/science-arrange-screen.test.mjs。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_SUBJECT_QUESTIONS } from '../src/data/subjects/index.js'
import { SCIENCE1_ARRANGE } from '../src/data/subjects/science1Arrange.js'
import { SCIENCE2_ARRANGE } from '../src/data/subjects/science2Arrange.js'
import { SCIENCE3_ARRANGE } from '../src/data/subjects/science3Arrange.js'
import { practiceKindLabel } from '../src/data/subjects/meta.js'
import { arrangeTileOrder, arrangeTileTexts, checkSubjectPractice, gradeArrange } from '../src/lib/subjectPractice.js'

const written = ALL_SUBJECT_QUESTIONS.filter((question) => question.kind === 'written')
const science = written.filter((question) => /^sc[123]-/.test(question.id))
const plain = (text) => text.replace(/\s/gu, '')

test('中学理科の文で書く問題は、全問が札を並べる形で、社会は今までどおり打ちこむ形', () => {
  assert.equal(science.length, 296)
  assert.deepEqual(science.filter((question) => !question.arrange).map((question) => question.id), [])
  assert.deepEqual(written.filter((question) => question.arrange && !science.includes(question)).map((question) => question.id), [])
  const ids = new Set(science.map((question) => question.id))
  const keys = [SCIENCE1_ARRANGE, SCIENCE2_ARRANGE, SCIENCE3_ARRANGE].flatMap(Object.keys)
  assert.deepEqual(keys.filter((id) => !ids.has(id)), [], '使われていない札のデータ')
  assert.equal(new Set(keys).size, keys.length)
  for (const question of science) assert.equal(practiceKindLabel(question), '札を並べて文にする')
  for (const question of written.filter((item) => !item.arrange)) assert.equal(practiceKindLabel(question), '文で書く')
})

test('全問：札をつなぐと模範解答と一字も違わず、使わない札と理由・順の考え方がある', () => {
  const problems = []
  for (const question of science) {
    const { tiles, extras, hint, points, orders } = question.arrange
    const texts = arrangeTileTexts(question)
    if (plain(tiles.join('')) !== plain(question.model)) problems.push(`${question.id}: 模範解答とちがう`)
    if (tiles.length < 3 || tiles.length > 9) problems.push(`${question.id}: 札が${tiles.length}枚`)
    if (extras.length < 1 || extras.length > 3) problems.push(`${question.id}: 使わない札が${extras.length}枚`)
    if (new Set(texts).size !== texts.length) problems.push(`${question.id}: 同じ文の札がある`)
    for (const [text, reason] of extras) if (!text || !(reason?.length >= 5)) problems.push(`${question.id}: 「${text}」の理由がない`)
    if (!(hint?.length >= 10)) problems.push(`${question.id}: 順の考え方がない`)
    if (points.length !== question.rubric.length) problems.push(`${question.id}: 観点が${points.length}/${question.rubric.length}`)
    if (points.flat().sort((a, b) => a - b).join() !== tiles.map((_, tile) => tile).join()) problems.push(`${question.id}: 観点に入らない札がある`)
    if (orders[0].join() !== tiles.map((_, tile) => tile).join()) problems.push(`${question.id}: 1つ目の順が模範解答でない`)
    if (new Set(orders.map(String)).size !== orders.length) problems.push(`${question.id}: 同じ順が2つある`)
    for (const order of orders) if ([...order].sort((a, b) => a - b).join() !== orders[0].join()) problems.push(`${question.id}: 順 ${order} の札が足りない`)
  }
  assert.deepEqual(problems, [])
})

test('全問：初めの札の並びは毎回同じで、答えの順にはなっていない', () => {
  for (const question of science) {
    const order = arrangeTileOrder(question)
    assert.deepEqual(order, arrangeTileOrder(question), question.id)
    assert.equal(new Set(order).size, arrangeTileTexts(question).length, question.id)
    assert.ok(order.filter((tile, index) => order[index + 1] === tile + 1).length < 2, `${question.id}: ${order}`)
  }
})

test('全問の採点：正しい順はどれも正解、使わない札・足りない札・ちがう順は不正解', () => {
  for (const question of science) {
    const { tiles, extras, orders } = question.arrange
    for (const order of orders) {
      assert.deepEqual(checkSubjectPractice(question, order), { filled: true, correct: true }, `${question.id}: ${order}`)
      assert.deepEqual(gradeArrange(question, order), { correct: true, points: question.rubric.map(() => true), extraCount: 0, missing: [] }, `${question.id}: ${order}`)
    }
    extras.forEach((_, index) => {
      const added = [orders[0][0], tiles.length + index, ...orders[0].slice(1)]
      const grade = gradeArrange(question, added)
      assert.equal(grade.correct, false, question.id)
      assert.equal(grade.extraCount, 1, question.id)
    })
    const short = gradeArrange(question, orders[0].slice(0, -1))
    assert.equal(short.correct, false, question.id)
    assert.deepEqual(short.missing, [tiles[orders[0].at(-1)]], question.id)
    assert.ok(short.points.includes(false), question.id)
    const reversed = [...orders[0]].reverse()
    // 条件を並べるだけの問題（音を高くする3つの条件）は、どの順でも正しい。
    if (question.id !== 'sc1-09-q35') assert.equal(checkSubjectPractice(question, reversed).correct, false, `${question.id}: 逆の順`)
    for (const empty of [[], [0], null, '', { text: '前の形', checks: [true] }]) {
      assert.deepEqual(checkSubjectPractice(question, empty), { filled: false, correct: false }, question.id)
    }
  }
})
