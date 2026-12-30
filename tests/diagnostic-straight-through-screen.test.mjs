// 実力診断の中断を 375px の Chromium で動かす（依頼台帳 requests/2026-12-30-diagnostic-straight-through.json の screens）。
// ここは学習診断の中断・続き・解き終わりと、文法の診断で前へ戻って選び直したときの並び。
// 文法と社会・理科の通しと中断は tests/grammar-diagnostic-screen.test.mjs・tests/subject-diagnostic-screen.test.mjs。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { startSubjectScreens } from './subject-screen-harness.mjs'
import { buildDiagnosticQuestions } from '../src/lib/diagnosticQuestions.js'
import { getGrammar } from '../src/data/grammar.js'
import { nextGrammarDiagnosticRun, startGrammarDiagnostic } from '../src/lib/grammarDiagnostic.js'

let screens

before(async () => {
  screens = await startSubjectScreens({ cacheDir: 'node_modules/.vite-diagnostic-stop-test' })
})

after(async () => {
  await screens?.close()
})

const state = (field) => screens.page.evaluate((name) => window.__subjectTest.store.getState()[name], field)
const shot = (name) => (process.env.SHOT_DIR ? screens.page.screenshot({ path: `${process.env.SHOT_DIR}/${name}.png` }) : null)

test('学習診断：中断すると途中までの弱点と答え合わせが出て、画面を離れても続きから解き終えられる', async () => {
  const { page } = screens
  await screens.open('diagnostic')
  assert.equal(await page.locator('[data-diagnostic-stopped-entry]').count(), 0)
  await page.locator('button', { hasText: '診断テストをはじめる' }).click()
  const { attemptNumber, seed } = await state('diagnosticProgress')
  const questions = buildDiagnosticQuestions({ attemptNumber, seed })
  const solve = async (index, right) => {
    const question = questions[index]
    await page.waitForFunction((text) => document.querySelector('.study-app-content h1')?.innerText.trim() === text, question.prompt.trim())
    if (right) await page.locator('.study-app-content button.border-2').nth(question.choices.indexOf(question.answer)).click()
    else await page.locator('.study-app-content button', { hasText: 'わからない' }).click()
  }
  const next = () => page.locator('button', { hasText: /次の問題へ|診断結果を見る/ }).click()

  // 6問解き、7問目は選んだだけ（確定していない）で中断する。まちがいは2問目の文法と3問目の熟語。
  assert.deepEqual(await screens.overflow('解く画面'), [])
  for (let index = 0; index < 6; index += 1) {
    await solve(index, ![1, 2].includes(index))
    await next()
  }
  await solve(6, false)
  await page.click('[data-diagnostic-stop]')
  await page.waitForSelector('[data-diagnostic-stopped]')
  assert.match(await page.locator('[data-diagnostic-stopped] h2').first().innerText(), /ここまでの弱点は 2分野/)
  assert.deepEqual((await page.$$eval('[data-diagnostic-weak-skill]', (rows) => rows.map((row) => row.dataset.diagnosticWeakSkill))).sort(), ['grammar', 'usage'])
  assert.equal(await page.locator('[data-diagnostic-answer-review] article').count(), 6)
  assert.equal(await page.locator('[data-diagnostic-matrix-cell$=":empty"]').count(), 22)
  assert.deepEqual(await screens.overflow('中断の画面'), [])
  await shot('learning-stopped')

  // ほかの画面へ移って戻っても残り、7問目から続く。
  await screens.open('grammar')
  await screens.open('diagnostic')
  assert.match(await page.locator('[data-diagnostic-stopped-entry]').innerText(), /28問中 6問/)
  await shot('learning-intro')
  await page.locator('[data-diagnostic-stopped-entry] button').click()
  await page.click('[data-diagnostic-resume]')
  for (let index = 6; index < 28; index += 1) {
    await solve(index, true)
    await next()
  }
  await page.waitForSelector('[data-diagnostic-performance-report]')
  assert.equal(await state('diagnosticProgress'), null)
  const [latest] = await state('diagnosticHistory')
  assert.deepEqual([latest.score, latest.total], [26, 28])
})

test('文法の実力診断：まちがえると確かめの問題で1問増え、戻って正解に選び直すと元の数に戻る', async () => {
  const { page } = screens
  // 1問目が選択問題になる種。
  let seed = 1
  let record
  let item
  do {
    record = startGrammarDiagnostic(null, 'high', 1, seed += 1)
    item = getGrammar(nextGrammarDiagnosticRun(record)[0])
  } while (item.questionType === 'word-order' || !item.choices?.includes(item.answer) || seed > 500)
  await page.evaluate((value) => window.__subjectTest.store.setState({ grammarDiagnostic: value }), record)
  await screens.open('grammarDiagnostic')
  await page.click('[data-grammar-diagnostic-next]')
  const counter = (text) => page.waitForFunction((value) => document.querySelector('[data-session-counter-fixed]')?.innerText === value, text)
  await counter('1/43')
  await shot('grammar-run')
  await page.locator('.study-app-content button', { hasText: 'わからない' }).click()
  await counter('1/44')
  await page.click('[data-question-next]')
  await counter('2/44')
  await page.click('[data-question-previous]')
  await counter('1/44')
  await page.locator('.study-app-content button.border-2').filter({ has: page.getByText(item.answer, { exact: true }) }).first().click()
  await counter('1/43')
  await page.click('[data-diagnostic-stop]')
  await page.waitForSelector('[data-grammar-diagnostic-summary]')
  assert.equal((await page.$$eval('[data-grammar-diagnostic-cell][data-verdict="ok"]', (cells) => cells.length)), 1)
})
