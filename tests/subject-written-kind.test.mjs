// 演習の「文で書く」形（依頼台帳 requests/2026-12-01-junior-social-80.json の written-kind）。
// 書いた答えを残したまま模範解答と採点の観点を見せ、観点ごとに自分で採点し、全部を満たせば正解・一部なら不正解として
// 記録する。社会・理科共通の演習画面（SubjectPractice）を 375px の Chromium で開いて確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { ALL_SUBJECT_QUESTIONS, SUBJECTS } from '../src/data/subjects/index.js'
import { PRACTICE_KINDS } from '../src/data/subjects/meta.js'
import { checkSubjectPractice } from '../src/lib/subjectPractice.js'
import { startSubjectScreens } from './subject-screen-harness.mjs'

const written = ALL_SUBJECT_QUESTIONS.filter((question) => question.kind === 'written')
// 中学理科の文で書く問題は札を並べて答える（tests/science-arrange.test.mjs）。ここでは打ちこんで自分で採点する問題を見る。
const typed = written.filter((question) => !question.arrange)
const twoPoints = typed.filter((question) => question.rubric.length === 2)
const onePoint = typed.filter((question) => question.rubric.length === 1)

test('文で書く形：演習の形の1つで、すべての文で書く問題に模範解答と観点がある', () => {
  assert.equal(PRACTICE_KINDS.written?.label, '文で書く')
  assert.ok(written.length >= 580)
  for (const question of written) {
    assert.ok(question.model?.length >= 10, `${question.id}: 模範解答`)
    assert.ok(question.rubric.length >= 1, `${question.id}: 観点`)
  }
})

test('文で書く形の採点：観点をすべて選ぶまで答えがそろわず、全部を満たせば正解・一部なら不正解', () => {
  assert.ok(typed.length >= 580)
  for (const question of typed) {
    const size = question.rubric.length
    assert.deepEqual(checkSubjectPractice(question, { text: '答え', checks: [] }), { filled: false, correct: false }, question.id)
    assert.deepEqual(checkSubjectPractice(question, { text: '答え', checks: Array(size).fill(true) }), { filled: true, correct: true }, question.id)
    assert.deepEqual(checkSubjectPractice(question, { text: '答え', checks: Array(size).fill(false) }), { filled: true, correct: false }, question.id)
    if (size >= 2) {
      assert.deepEqual(checkSubjectPractice(question, { text: '答え', checks: [true, ...Array(size - 1).fill(false)] }), { filled: true, correct: false }, question.id)
      assert.equal(checkSubjectPractice(question, { text: '答え', checks: [true] }).filled, false, question.id)
    }
  }
})

let screens
before(async () => {
  screens = await startSubjectScreens()
})
after(async () => {
  await screens?.close()
})

test('演習の画面（375px）：書いた答えを残して模範解答と観点を出し、観点ごとの採点で正解・不正解・わからないを記録する', async () => {
  const { page, open, settle, overflow } = screens
  const meta = SUBJECTS.social
  const deck = [twoPoints[0], twoPoints[1], onePoint[0]]
  const problems = []
  await open('portal')
  await open(meta.screens.practice, { ids: deck.map((question) => question.id), preserveOrder: true, title: '文で書く演習' })

  // 1問目：書いて見比べ、観点の1つだけ書けた → 不正解。
  await page.waitForSelector(`[data-subject-practice-question="${deck[0].id}"]`)
  assert.equal(await page.isDisabled('[data-subject-written-reveal]'), true, '何も書かないうちは見比べられない')
  await page.fill('[data-subject-written-input]', '自分で書いた答え')
  await page.click('[data-subject-written-reveal]')
  await page.waitForSelector('[data-subject-written-model]')
  assert.equal(await page.inputValue('[data-subject-written-input]'), '自分で書いた答え', '書いた答えが残る')
  assert.equal(await page.getAttribute('[data-subject-written-input]', 'readonly'), '', '見比べたあとは書きかえない')
  assert.match(await page.innerText('[data-subject-written-model]'), new RegExp(deck[0].model.slice(0, 8)))
  assert.equal(await page.locator('[data-subject-written-point]').count(), 2)
  problems.push(...await overflow('模範解答と観点'))
  assert.equal(await page.isDisabled('[data-subject-practice-check]'), true, '観点を選ぶまで採点できない')
  await page.locator('[data-subject-written-check="yes"]').nth(0).click()
  assert.equal(await page.isDisabled('[data-subject-practice-check]'), true, '観点を1つ選んだだけでは採点できない')
  await page.locator('[data-subject-written-check="no"]').nth(1).click()
  await page.click('[data-subject-practice-check]')
  await page.waitForSelector('[data-subject-practice-review]')
  assert.match(await page.innerText('[data-subject-practice-result-label]'), /ここを確かめよう/)
  assert.match(await page.innerText('[data-subject-written-summary]'), /観点 2つのうち 1つを書けた/)
  problems.push(...await overflow('答え合わせ（不正解）'))
  await page.getByRole('button', { name: /次の問題へ/ }).last().click()
  await settle()

  // 2問目：観点をすべて書けた → 正解。
  await page.waitForSelector(`[data-subject-practice-question="${deck[1].id}"]`)
  await page.fill('[data-subject-written-input]', deck[1].model)
  await page.click('[data-subject-written-reveal]')
  await page.waitForSelector('[data-subject-written-model]')
  for (let point = 0; point < 2; point += 1) await page.locator('[data-subject-written-check="yes"]').nth(point).click()
  await page.click('[data-subject-practice-check]')
  await page.waitForSelector('[data-subject-practice-review]')
  assert.match(await page.innerText('[data-subject-practice-result-label]'), /正解/)
  await page.getByRole('button', { name: /次の問題へ/ }).last().click()
  await settle()

  // 3問目：わからない → 模範解答と観点を読む案内。
  await page.waitForSelector(`[data-subject-practice-question="${deck[2].id}"]`)
  await page.click('[data-subject-practice-unknown]')
  await page.waitForSelector('[data-subject-practice-review]')
  assert.match(await page.innerText('[data-subject-written-summary]'), /模範解答と採点の観点を読んで/)
  assert.ok(await page.locator('[data-subject-written-model]').count(), 'わからないでも模範解答が出る')
  problems.push(...await overflow('答え合わせ（わからない）'))
  await page.getByRole('button', { name: /結果を見る/ }).last().click()
  await page.waitForSelector('[data-subject-practice-result]')

  const log = await page.evaluate(([field, ids]) => {
    const entries = window.__subjectTest.store.getState()[field] ?? {}
    return ids.map((id) => entries[id]?.at(-1)?.result ?? null)
  }, [meta.practiceLogField, deck.map((question) => question.id)])
  assert.deepEqual(log, ['wrong', 'correct', 'unknown'])
  assert.deepEqual(problems, [])
})
