// 「中学総合」（中学の3冊を混ぜて学ぶ範囲）の確認（requests/2026-12-28-subject-junior-combined.json）。
// 2026-12-28 利用者「中学1から3を混ぜた中学総合がない。」
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import {
  ALL_SUBJECT_QUESTIONS,
  ALL_SUBJECT_TERMS,
  ALL_SUBJECT_UNITS,
  JUNIOR_COMBINED_ID,
  SUBJECTS,
  SUBJECT_IDS,
  bookMeta,
  isHighSchoolBook,
  subjectQuestions,
  subjectTerms,
  subjectUnits,
} from '../src/data/subjects/index.js'
import { startSubjectScreens } from './subject-screen-harness.mjs'

const juniorBooks = (subject) => SUBJECTS[subject].books.map((book) => book.id).filter((id) => !isHighSchoolBook(id))

let app
before(async () => { app = await startSubjectScreens({ cacheDir: 'node_modules/.vite-subject-combined-test' }) })
after(async () => { await app?.close() })

test('中学総合は、中学の3冊の全単元・全語句・全問で、高校の中身は入らない', () => {
  let units = 0
  for (const subject of SUBJECT_IDS) {
    const books = juniorBooks(subject)
    assert.equal(books.length, 3, `${subject}: 中学の冊 ${books}`)
    const inBooks = (item) => item.subject === subject && books.includes(item.book)
    assert.deepEqual(subjectUnits(subject, JUNIOR_COMBINED_ID).map((unit) => unit.id), ALL_SUBJECT_UNITS.filter(inBooks).map((unit) => unit.id))
    assert.deepEqual(new Set(subjectTerms(subject, JUNIOR_COMBINED_ID).map((term) => term.id)), new Set(ALL_SUBJECT_TERMS.filter(inBooks).map((term) => term.id)))
    assert.deepEqual(new Set(subjectQuestions(subject, JUNIOR_COMBINED_ID).map((question) => question.id)), new Set(ALL_SUBJECT_QUESTIONS.filter(inBooks).map((question) => question.id)))
    assert.equal(bookMeta(subject, JUNIOR_COMBINED_ID).label, '中学総合')
    units += subjectUnits(subject, JUNIOR_COMBINED_ID).length
  }
  assert.equal(units, 102)
})

test('トップと語句の一覧で「中学総合」を選べ、4つの始め方のどれも3冊が混ざる（375px）', async () => {
  const { page, open, settle, overflow } = app
  const wide = []
  const state = () => page.evaluate(() => {
    const { screen, params } = window.__subjectTest.store.getState()
    return { screen, params: JSON.parse(JSON.stringify(params ?? {})) }
  })
  for (const subject of SUBJECT_IDS) {
    const meta = SUBJECTS[subject]
    const units = subjectUnits(subject, JUNIOR_COMBINED_ID)
    const bookOfTerm = new Map(subjectTerms(subject).map((term) => [term.id, term.book]))
    const openCombined = async () => {
      await open(meta.screens.home)
      await page.locator(`[data-subject-book-option="${JUNIOR_COMBINED_ID}"]`).click()
      await page.waitForSelector(`[data-subject-units="${JUNIOR_COMBINED_ID}"]`)
      await settle()
    }
    await openCombined()
    assert.equal(await page.locator('[data-subject-unit]').count(), units.length, `${subject}: 単元の数`)
    assert.match(await page.locator(`[data-subject-book-card="${JUNIOR_COMBINED_ID}"]`).innerText(), /中学総合の全範囲/)
    wide.push(...await overflow(`${subject} 中学総合`))
    if (process.env.COMBINED_SHOTS) await page.screenshot({ path: `${process.env.COMBINED_SHOTS}/${subject}.png` })

    // 暗記・語句テスト・総合演習・今日の演習。
    const card = page.locator(`[data-subject-book-card="${JUNIOR_COMBINED_ID}"]`)
    for (const label of ['を暗記', 'をテスト']) {
      await card.locator(`button[aria-label*="${label}"]`).first().click()
      await page.waitForFunction((home) => window.__subjectTest.store.getState().screen !== home, meta.screens.home)
      const { params } = await state()
      assert.deepEqual(new Set(params.ids.map((id) => bookOfTerm.get(id))), new Set(juniorBooks(subject)), `${subject} ${label}`)
      await openCombined()
    }
    for (const selector of [`[data-subject-book-mixed="${JUNIOR_COMBINED_ID}"]`, '[data-subject-today-practice]']) {
      await page.locator(selector).first().click()
      await page.waitForFunction((practice) => window.__subjectTest.store.getState().screen === practice, meta.screens.practice)
      const { params } = await state()
      assert.equal(params.bookId, JUNIOR_COMBINED_ID)
      assert.equal(params.mixed, true, `${subject} ${selector}: 単元を混ぜる`)
      // 戻っても中学総合のまま。
      assert.equal(params.returnTo.params.book, JUNIOR_COMBINED_ID)
      await openCombined()
    }

    // 語句の一覧でも選べる。
    await page.locator('[data-subject-catalog-entry]').click()
    await page.waitForFunction(() => document.querySelectorAll('[data-subject-book-option="all"]').length > 0 || document.querySelector('[data-catalog-tools]'))
    await settle()
    wide.push(...await overflow(`${subject} 語句の一覧`))
  }
  assert.deepEqual(wide, [])
})
