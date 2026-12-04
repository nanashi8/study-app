// 社会の読みにくい語句に、画面でふりがなが出ることの確認（requests/2026-12-05-social-term-furigana.json の screen）。
// 2026-12-05 利用者「社会の問題となる用語や地名や自然等には、ふりがなを表示してください。有珠山とか読めない生徒もいるはずです。」
// 社会の全197単元のページで、その単元の読みにくい語句が本文に出ていれば読みがなが付き、375pxで横にはみ出さない。
// 有珠山の暗記カード・演習・語句テストの画面でも読みがなが出る。読みの全件の確かめは tests/social-term-furigana.test.mjs。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { startSubjectScreens } from './subject-screen-harness.mjs'
import { ALL_SUBJECT_UNITS, ALL_SUBJECT_QUESTIONS } from '../src/data/subjects/index.js'
import { tokenizeSubjectText } from '../src/lib/subjectText.js'
import { isHardTerm } from '../scripts/checks/social-term-furigana.mjs'

let screens

before(async () => {
  screens = await startSubjectScreens({ cacheDir: 'node_modules/.vite-social-furigana-test' })
})

after(async () => {
  await screens?.close()
})

// 画面の読みがな（ruby の aria-label「語（よみ）」）と、読みがなを除いた本文。
const pageRubies = () => screens.page.evaluate(() => {
  const main = document.querySelector('.study-app-content')
  const labels = [...main.querySelectorAll('ruby.subject-ruby')].map((ruby) => ruby.getAttribute('aria-label'))
  const clone = main.cloneNode(true)
  clone.querySelectorAll('rt, rp').forEach((node) => node.remove())
  return { labels, text: clone.textContent }
})

const labelsOf = (name) => tokenizeSubjectText(name).filter((segment) => segment.reading).map((segment) => `${segment.text}（${segment.reading}）`)

test('社会の全197単元のページで、本文に出る読みにくい語句に読みがなが付き、横にはみ出さない', { timeout: 30 * 60_000 }, async () => {
  const units = ALL_SUBJECT_UNITS.filter((unit) => unit.subject === 'social')
  assert.equal(units.length, 197)
  const problems = []
  let checked = 0
  for (const unit of units) {
    await screens.open('socialUnit', { unitId: unit.id })
    const { labels, text } = await pageRubies()
    const shown = new Set(labels)
    for (const name of new Set(unit.terms.map((term) => term.term).filter(isHardTerm))) {
      if (!text.includes(name)) continue
      checked++
      const missing = labelsOf(name).filter((label) => !shown.has(label))
      if (missing.length) problems.push(`${unit.id} ${name}: 読みがながない ${missing.join('、')}`)
    }
    problems.push(...await screens.overflow(unit.id))
  }
  assert.ok(checked >= 1000, `本文に出た読みにくい語句 ${checked}`)
  assert.deepEqual(problems, [])
})

test('有珠山は単元のページ・暗記カード・語句テストで「うすざん」、演習では北海道が「ほっかいどう」の読みがなで出る', async () => {
  const label = '有珠山（うすざん）'
  await screens.open('socialUnit', { unitId: 'geo-18' })
  assert.ok((await pageRubies()).labels.includes(label), '単元のページ')

  await screens.open('socialStudy', { ids: ['geo-18-t37'], title: '有珠山', preserveOrder: true })
  assert.ok((await pageRubies()).labels.includes(label), '暗記カード')
  assert.deepEqual(await screens.overflow('暗記カード'), [])

  await screens.open('socialQuiz', { ids: ['geo-18-t37'], title: '有珠山の語句テスト' })
  assert.ok((await pageRubies()).labels.includes(label), '語句テスト')
  assert.deepEqual(await screens.overflow('語句テスト'), [])

  // 演習（問題文・選択肢）：有珠山は問題文に出ないので、同じ単元の「北海道」が出る問題で確かめる。
  const question = ALL_SUBJECT_QUESTIONS.find((item) => item.unitId === 'geo-18' && JSON.stringify(item).includes('北海道'))
  assert.ok(question, '北海道が出る演習')
  await screens.open('socialPractice', { ids: [question.id], preserveOrder: true, title: '北海道の演習' })
  assert.ok((await pageRubies()).labels.includes('北海道（ほっかいどう）'), '演習')
  assert.deepEqual(await screens.overflow('演習'), [])
})
