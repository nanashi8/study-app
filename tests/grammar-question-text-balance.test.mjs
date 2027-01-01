// 実力診断の問題の文字の釣り合い（依頼台帳 requests/2027-01-01-diagnostic-text-balance.json）。
// 2027-01-01、並び替えの指示文が24px・4行で、読むべき和文は15px、並べる単語のカードは画面の外だった。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { startSubjectScreens } from './subject-screen-harness.mjs'
import { getGrammar } from '../src/data/grammar.js'
import { GRAMMAR_DIAGNOSTIC_SCOPES, nextGrammarDiagnosticRun, startGrammarDiagnostic } from '../src/lib/grammarDiagnostic.js'

let screens

before(async () => {
  screens = await startSubjectScreens({ cacheDir: 'node_modules/.vite-question-balance-test' })
})

after(async () => {
  await screens?.close()
})

const shot = (name) => (process.env.SHOT_DIR ? screens.page.screenshot({ path: `${process.env.SHOT_DIR}/${name}.png` }) : null)
const textLength = (item) => item.q.length + (item.source?.length ?? 0) + (item.sentence?.ja.length ?? 0)

// 診断に出る問題を、種を変えて集め、形ごとにいちばん長い問題を選ぶ。
const longestByType = () => {
  const ids = new Set()
  for (const scope of GRAMMAR_DIAGNOSTIC_SCOPES) {
    for (let seed = 1; seed <= 60; seed += 1) {
      for (const id of nextGrammarDiagnosticRun(startGrammarDiagnostic(null, scope.id, 1, seed))) ids.add(id)
    }
  }
  const picked = new Map()
  for (const item of [...ids].map((id) => getGrammar(id))) {
    const key = item.extraWords ? 'word-order-extra' : item.questionType ?? 'choice'
    if (!picked.has(key) || textLength(item) > textLength(picked.get(key))) picked.set(key, item)
  }
  return picked
}

test('文法の実力診断：どの形でも、指示は問題の中身より小さく、英文は同じ大きさ・左寄せ', async () => {
  const { page } = screens
  const picked = longestByType()
  const types = [...new Set([...picked.values()].map((item) => item.questionType ?? 'choice'))].sort()
  assert.deepEqual(types, ['choice', 'common-word', 'dialogue', 'error', 'form', 'rewrite', 'same-usage', 'usage', 'word-order'])
  assert.ok(picked.has('word-order-extra'))
  const englishSizes = new Set()
  for (const [key, item] of picked) {
    await screens.open('grammar')
    await screens.open('grammarQuiz', {
      source: { type: 'grammarList', ids: [item.id], preserveOrder: true, diagnostic: true },
      size: 1,
      title: '文法の実力診断',
      levelColor: '#6366f1',
      returnTo: { screen: 'grammarDiagnostic', params: {} },
    })
    const seen = await page.evaluate(() => {
      const style = (element) => {
        const { fontSize, textAlign } = getComputedStyle(element)
        return { size: parseFloat(fontSize), align: textAlign }
      }
      const card = document.querySelector('[data-word-order-bank] button')
      const viewport = card?.closest('.overflow-y-auto').getBoundingClientRect()
      return {
        body: style(document.querySelector('[data-grammar-question-body]')),
        instruction: style(document.querySelector('[data-grammar-instruction]')),
        cardVisible: card ? card.getBoundingClientRect().top + 16 <= viewport.bottom : null,
      }
    })
    assert.ok(seen.instruction.size < seen.body.size, `${key} ${item.id}: 指示 ${seen.instruction.size}px・中身 ${seen.body.size}px`)
    assert.deepEqual([seen.body.align, seen.instruction.align], ['left', 'left'], `${key} ${item.id}: 左寄せでない`)
    if (item.questionType === 'word-order') assert.equal(seen.cardVisible, true, `${key} ${item.id}: 単語のカードが最初の画面に見えない`)
    else englishSizes.add(seen.body.size)
    assert.deepEqual(await screens.overflow(key), [])
    await shot(key)
  }
  assert.equal(englishSizes.size, 1, `英文の大きさがそろっていない: ${[...englishSizes]}`)
})

// 問題の中身の文字の大きさと、問題の欄にあるほかの文字（選択肢は除く）のいちばん大きいもの。
const compare = (bodySelector, areaSelector) => screens.page.evaluate(([body, area]) => {
  const size = (element) => parseFloat(getComputedStyle(element).fontSize)
  const target = document.querySelector(body)
  const others = [...document.querySelector(area).querySelectorAll('p, span, h1, h2, h3')]
    .filter((element) => element !== target && !target.contains(element) && !element.contains(target) && !element.closest('button') && element.textContent.trim())
  return { body: size(target), other: Math.max(0, ...others.map(size)) }
}, [bodySelector, areaSelector])

test('ほかの実力診断（社会・理科と英語の学習診断）：見出しや指示は、問題の中身より大きくない', async () => {
  const { page } = screens
  for (const app of ['social', 'science']) {
    await screens.open(`${app}Diagnostic`, {})
    await page.click('[data-subject-diagnostic-begin]')
    await page.waitForSelector('[data-subject-practice-question]')
    await screens.settle()
    const seen = await compare('[data-subject-practice-question] p[class*="text-[15px]"]', '[data-subject-practice-question]')
    assert.ok(seen.other <= seen.body, `${app}: 問題 ${seen.body}px・ほか ${seen.other}px`)
    await shot(`${app}-run`)
  }
  await screens.open('diagnostic')
  await page.locator('button', { hasText: '診断テストをはじめる' }).click()
  await page.waitForSelector('[data-diagnostic-stop]')
  for (let index = 0; index < 28; index += 1) {
    const seen = await compare('.study-app-content h1', '.study-app-content .overflow-y-auto')
    assert.ok(seen.other <= seen.body, `学習診断 ${index + 1}問目: 問題 ${seen.body}px・ほか ${seen.other}px`)
    if (index === 0) await shot('learning-run')
    await page.locator('.study-app-content button', { hasText: 'わからない' }).click()
    await page.locator('button', { hasText: /次の問題へ|診断結果を見る/ }).click()
    await screens.settle()
  }
})
