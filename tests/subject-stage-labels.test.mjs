// 社会・理科の冊の名前だけで、中学か高校か分かること（requests/2026-12-27-subject-school-stage-labels.json）。
// 2026-12-27 利用者「1年2年3年は中1中2等、高校物理、高校化学等、中学か高校か分かるようにしなさい。社会も同様に。」
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { ALL_SUBJECT_UNITS, SUBJECTS, isHighSchoolBook } from '../src/data/subjects/index.js'
import { startSubjectScreens } from './subject-screen-harness.mjs'

let screens
before(async () => { screens = await startSubjectScreens({ cacheDir: 'node_modules/.vite-subject-stage-test' }) })
after(async () => { await screens?.close() })

test('全12冊の名前が、中学は「中学◯◯」「中N」、高校は「高校◯◯」になっている', () => {
  assert.deepEqual(SUBJECTS.social.books.map((book) => book.label), ['中学地理', '中学歴史', '中学公民', '高校地理総合', '高校歴史総合', '高校地理探究', '高校日本史探究'])
  assert.deepEqual(SUBJECTS.science.books.map((book) => book.label), ['中1', '中2', '中3', '高校物理', '高校化学'])
  for (const { books } of Object.values(SUBJECTS)) {
    for (const book of books) assert.equal(book.label.startsWith('高校'), isHighSchoolBook(book.id), book.id)
  }
})

test('全単元の本文・語句・問題で、ほかの冊を指す学年は「中2の「◯◯」」と書く', () => {
  const found = []
  const walk = (value, unit) => {
    if (typeof value === 'string') { if (/(?<![0-9０-９中])[1-3]年(の「|で学|で習|生)/u.test(value)) found.push(`${unit} ${value}`) }
    else if (value && typeof value === 'object') for (const item of Object.values(value)) walk(item, unit)
  }
  for (const unit of ALL_SUBJECT_UNITS) walk(unit, unit.id)
  assert.deepEqual(found, [])
})

test('冊の切り替え・トップ・一覧・単元・診断に新しい名前が出て、375pxで切り替えの名前が1行に収まる', async () => {
  const { page } = screens
  for (const [subject, meta] of Object.entries(SUBJECTS)) {
    const checkSwitch = async (where) => {
      const rows = await page.$$eval('[data-subject-book-option]', (buttons) => buttons.map((button) => {
        const range = document.createRange()
        range.selectNodeContents(button)
        return { text: button.textContent, id: button.dataset.subjectBookOption, lines: new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size, fits: button.scrollWidth <= button.clientWidth }
      }))
      for (const book of meta.books) {
        const row = rows.find((item) => item.id === book.id)
        assert.ok(row?.text.endsWith(book.label), `${where} ${book.label}`)
        assert.ok(row.lines === 1 && row.fits, `${where} ${book.label} が1行に収まらない`)
      }
      assert.deepEqual(await screens.overflow(where), [])
    }
    await screens.open(`${subject}Home`)
    await checkSwitch(`${meta.label}のトップ`)
    for (const book of meta.books) {
      await page.click(`[data-subject-book-option="${book.id}"]`)
      await screens.settle()
      assert.match(await page.locator('.study-app-content').innerText(), new RegExp(`${book.label}の全範囲`))
      assert.deepEqual(await screens.overflow(`${book.label}のトップ`), [])
    }
    await page.locator('button', { hasText: '語句の一覧' }).first().click()
    // 一覧の冊の切り替えは、画面下部の「しぼり込み」を押して開く欄の中にある。
    await page.locator('[data-catalog-dock] .learning-catalog-tools-toggle').click()
    await page.locator('[data-subject-book-option="all"]').waitFor()
    await screens.settle()
    await checkSwitch(`${meta.label}の語句の一覧`)
    if (process.env.SHOT_DIR) await page.screenshot({ path: `${process.env.SHOT_DIR}/${subject}-catalog.png` })
    for (const book of meta.books) {
      await screens.open(`${subject}Unit`, { unitId: ALL_SUBJECT_UNITS.find((unit) => unit.book === book.id).id })
      assert.ok((await page.locator('.study-app-content').innerText()).includes(book.label), `${book.label}の単元`)
      assert.deepEqual(await screens.overflow(`${book.label}の単元`), [])
    }
    await screens.open(`${subject}Diagnostic`)
    assert.ok((await page.locator('.study-app-content').innerText()).includes(`${meta.books[0].label}の単元`))
    assert.deepEqual(await screens.overflow(`${meta.label}の診断`), [])
    if (process.env.SHOT_DIR) await page.screenshot({ path: `${process.env.SHOT_DIR}/${subject}-diag.png` })
    await screens.open(`${subject}Home`)
    if (process.env.SHOT_DIR) await page.screenshot({ path: `${process.env.SHOT_DIR}/${subject}-home.png` })
  }
})
