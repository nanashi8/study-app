// 英和辞書で簡単な英単語が引けるかを、画面で代表だけ確かめる（requests/2026-12-18-dictionary-basic-word-gaps.json）。
// 全件は tests/basic-word-coverage.test.mjs と scripts/checks/basic-word-coverage.mjs がデータで確かめる。
// 375px の Chromium で、検索に band と入れると band の行がいちばん上に出て意味が見え、
// booked と入れると book の行に「過去形」と出ることを見る。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { startCustomCardBrowser } from './custom-cards-browser.mjs'

let ui

before(async () => {
  ui = await startCustomCardBrowser({ cacheDir: 'node_modules/.vite-basic-word-coverage-test' })
})

after(async () => {
  await ui?.close()
})

async function search(query, rowSelector) {
  await ui.open('vocabSearch', {})
  await ui.page.locator('input[placeholder^="単語・熟語・構文・意味で検索"]').fill(query)
  await ui.page.waitForSelector(rowSelector, { timeout: 15_000 })
  await ui.settle()
}

test('band と入れると band の行がいちばん上に出て、意味が見える', async () => {
  await search('band', '[data-dictionary-word="band"]')
  const first = await ui.page.evaluate(() => {
    const row = document.querySelector('[data-dictionary-word]')
    return { id: row?.getAttribute('data-dictionary-word'), text: row?.innerText.replace(/\s+/gu, ' ') }
  })
  assert.equal(first.id, 'band')
  assert.match(first.text, /バンド/u)
  await ui.checkWidth('検索「band」')
})

test('booked と入れると book の行に過去形と出る', async () => {
  await search('booked', '[data-dictionary-word="book"]')
  const text = await ui.page.evaluate(() => document.querySelector('[data-dictionary-word="book"]')?.innerText.replace(/\s+/gu, ' '))
  assert.match(text, /過去形/u)
})

test('検索結果は 375px の幅で横にはみ出さない', () => {
  assert.deepEqual(ui.overflow, [])
})
