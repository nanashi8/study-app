// 中学理科の「文で書く」問題の画面（375px の Chromium）：札を並べて文にする形だけで答える
// （requests/2026-12-30-science-written-arrange-prototype.json）。中身の全件は tests/science-arrange.test.mjs。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { ALL_SUBJECT_QUESTIONS, SUBJECTS } from '../src/data/subjects/index.js'
import { startSubjectScreens } from './subject-screen-harness.mjs'

const science = ALL_SUBJECT_QUESTIONS.filter((question) => question.arrange)
const most = (measure) => [...science].sort((a, b) => measure(b) - measure(a))[0]
const longest = (texts) => Math.max(...texts.map((text) => text.length))
// 崩れやすい代表：札がいちばん多い・札がいちばん長い・使わない札の理由がいちばん長い・別の正しい順がある・図がある
const wide = [...new Set([
  most((question) => question.arrange.tiles.length),
  most((question) => longest(question.arrange.tiles)),
  most((question) => longest(question.arrange.extras.flat())),
  most((question) => question.arrange.orders.length),
  science.find((question) => question.figure),
])]
const two = science.find((question) => question.rubric.length === 2 && !wide.includes(question))
const social = ALL_SUBJECT_QUESTIONS.find((question) => question.kind === 'written' && !question.arrange)

let screens
before(async () => {
  screens = await startSubjectScreens()
})
after(async () => {
  await screens?.close()
})

const practice = async (question, ids) => {
  await screens.open('portal')
  await screens.open(SUBJECTS[question.subject].screens.practice, { ids, preserveOrder: true, title: '札を並べる演習' })
}
const at = (question) => screens.page.waitForSelector(`[data-subject-practice-question="${question.id}"]`)
const tap = (tile) => screens.page.click(`[data-subject-arrange-tile="${tile}"]`)
const check = async () => {
  await screens.page.click('[data-subject-practice-check]')
  await screens.page.waitForSelector('[data-subject-practice-review]')
}
const placed = () => screens.page.locator('[data-subject-arrange-placed]').evaluateAll((items) => items.map((item) => Number(item.dataset.subjectArrangePlaced)))
const next = async () => {
  await screens.page.getByRole('button', { name: /次の問題へ|結果を見る/ }).last().click()
  await screens.settle()
}

test('打ちこむ欄はなく、札の出し入れ・答え合わせ・記録ができる', async () => {
  const { page, overflow } = screens
  const deck = [two, wide[0], wide[1]]
  const problems = []
  await practice(two, deck.map((question) => question.id))

  // 1問目：外した所に次の札が入る。使わない札が残ったまま答え合わせ → 不正解。
  await at(two)
  assert.equal(await page.locator('[data-subject-written-board], [data-subject-written-input], [data-subject-written-check]').count(), 0)
  assert.match(await page.innerText('.study-app-content'), /札を並べて文にする/)
  const size = two.arrange.tiles.length
  assert.equal(await page.locator('[data-subject-arrange-tile]').count(), size + two.arrange.extras.length)
  assert.equal(await page.isDisabled('[data-subject-practice-check]'), true)
  await tap(0)
  assert.equal(await page.isDisabled('[data-subject-practice-check]'), true, '1枚では答え合わせができない')
  await tap(2)
  await tap(size)
  await page.click('[data-subject-arrange-placed="2"]')
  await tap(1)
  assert.deepEqual(await placed(), [0, 1, size], '外した場所に次の札が入る')
  await page.click('[data-subject-arrange-clear]')
  assert.deepEqual(await placed(), [], '全部外す')
  await tap(size)
  for (const tile of two.arrange.orders[0]) await tap(tile)
  problems.push(...await overflow('並べたところ'))
  await check()
  assert.match(await page.innerText('[data-subject-practice-result-label]'), /ここを確かめよう/)
  assert.match(await page.innerText('[data-subject-arrange-feedback]'), /使わない札が1枚入っている/)
  assert.equal(await page.locator('[data-subject-arrange-point]').count(), 2)
  assert.equal(await page.locator('[data-subject-arrange-extras] li').count(), two.arrange.extras.length)
  assert.equal(await page.locator('[data-subject-arrange-placed]').first().isDisabled(), true, '答え合わせのあとは動かせない')
  problems.push(...await overflow('不正解'))
  await next()

  // 2問目：正しい順 → 正解。
  await at(deck[1])
  for (const tile of deck[1].arrange.orders[0]) await tap(tile)
  await check()
  assert.match(await page.innerText('[data-subject-practice-result-label]'), /正解/)
  assert.equal(await page.locator('[data-subject-arrange-point="yes"]').count(), deck[1].rubric.length)
  await next()

  // 3問目：わからない → 模範解答と観点が出る。
  await at(deck[2])
  await page.click('[data-subject-practice-unknown]')
  await page.waitForSelector('[data-subject-arrange-model]')
  assert.match(await page.innerText('[data-subject-arrange-model]'), /模範解答/)
  problems.push(...await overflow('わからない'))
  await next()
  await page.waitForSelector('[data-subject-practice-result]')
  const log = await page.evaluate(([field, ids]) => {
    const entries = window.__subjectTest.store.getState()[field] ?? {}
    return ids.map((id) => entries[id]?.at(-1)?.result ?? null)
  }, [SUBJECTS.science.practiceLogField, deck.map((question) => question.id)])
  assert.deepEqual(log, ['wrong', 'correct', 'unknown'])
  assert.deepEqual(problems, [])
})

test('崩れやすい代表の問題：別の正しい順でも正解になり、375px で横にはみ出さない', async () => {
  const { page, overflow } = screens
  const problems = []
  await practice(wide[0], wide.map((question) => question.id))
  for (const question of wide) {
    await at(question)
    problems.push(...await overflow(`${question.id} 初め`))
    for (const tile of question.arrange.orders.at(-1)) await tap(tile)
    problems.push(...await overflow(`${question.id} 並べたところ`))
    await check()
    assert.match(await page.innerText('[data-subject-practice-result-label]'), /正解/, question.id)
    assert.equal((await page.innerText('[data-subject-arrange-model]')).includes('あなたの並べ方でも'), question.arrange.orders.length > 1, question.id)
    problems.push(...await overflow(`${question.id} 答え合わせ`))
    await next()
  }
  assert.deepEqual(problems, [])
})

test('社会の文で書く問題は、今までどおり打ちこんで答える', async () => {
  await practice(social, [social.id])
  await at(social)
  assert.equal(await screens.page.locator('[data-subject-written-input]').count(), 1)
  assert.equal(await screens.page.locator('[data-subject-arrange-board]').count(), 0)
})
