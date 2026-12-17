// 語の成り立ちの本文の元の語から、同じ元の語の単語の一覧へ（requests/2026-12-17-etymology-origin-word-lists.json）を実際のブラウザ（375px）で開く。
// 中身（全出現の束・全部の束の語）は tests/etymology-origin-links.test.mjs がデータで全件確かめる。ここは代表の画面だけ：
// 辞書ページ・暗記カードの裏・意味テストとスペルテストの答え合わせで元の語を押すと一覧が開き、戻ると元の画面へ戻る。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { ORIGIN_BUNDLES } from '../src/data/etymology-origins.js'
import { originWordIds } from '../src/lib/etymologyOrigins.js'
import { spellingQuizParams } from '../src/lib/spellingQuiz.js'
import { startCustomCardBrowser } from './custom-cards-browser.mjs'

let ui
before(async () => {
  ui = await startCustomCardBrowser({ cacheDir: 'node_modules/.vite-etymology-origin-links-test' })
})
after(async () => {
  await ui?.close()
})

const back = async (screen) => {
  await ui.page.getByRole('button', { name: '戻る', exact: true }).click()
  await ui.waitScreen(screen)
}

async function openOriginFrom(screen, bundleId) {
  const link = ui.page.locator(`[data-explain-origin="${bundleId}"]`).first()
  await link.scrollIntoViewIfNeeded()
  await link.click()
  await ui.waitScreen('originWords')
  assert.equal((await ui.current()).params.bundleId, bundleId, `${screen}から開いた束`)
}

test('辞書ページの語の成り立ちで tempus を押すと、tempor のカードと同じ語の一覧が開き、行から暗記・戻るで元の画面へ', async () => {
  await ui.open('wordDetail', { id: 'temporary' })
  await openOriginFrom('辞書ページ', 'c:tempor')
  const text = await ui.mainText()
  for (const word of ['tempus', 'temporary', 'contemporary', 'tempo']) assert.ok(text.includes(word), word)
  assert.ok(await ui.page.locator('[data-origin-root-card="tempor"]').count(), 'カードへの入口')
  assert.ok(await ui.page.locator('[data-origin-word-study-action]').count(), '暗記のボタン')
  await ui.checkWidth('同じ語源の単語の一覧')
  // 行を押すと、語根カードの画面と同じくその行から暗記を開き、戻ると一覧へ戻る。
  await ui.page.locator('[data-normal-learning-record-row-container] [aria-label*="から暗記する"]').first().click()
  await ui.waitScreen('vocabStudy')
  await back('originWords')
  await back('wordDetail')
  assert.equal((await ui.current()).params.id, 'temporary')
})

test('カードへの入口から語根カードの画面へ行ける', async () => {
  await ui.open('originWords', { bundleId: 'c:tempor' })
  await ui.page.locator('[data-origin-root-card="tempor"]').click()
  await ui.waitScreen('rootDetail')
})

test('暗記カードの裏の語の成り立ちから開き、戻ると暗記の続きへ', async () => {
  await ui.open('vocabStudy', { source: { type: 'deck', ids: ['temporary'], preserveOrder: true }, title: '語源', mode: 'study' })
  await ui.page.getByText('タップして意味と語源を見る').click()
  await openOriginFrom('暗記カード', 'c:tempor')
  await back('vocabStudy')
  assert.ok(await ui.page.locator('[data-word-study-card="temporary"]').count())
})

for (const [label, extra] of [['意味テスト', {}], ['スペルテスト', spellingQuizParams()]]) {
  test(`${label}の答え合わせの語の成り立ちから開き、戻ると同じ問題の答え合わせへ`, async () => {
    await ui.open('vocabQuiz', { ...extra, source: { type: 'deck', ids: ['temporary'] }, title: '語源', size: 1 })
    const screen = (await ui.current()).screen
    await ui.page.getByRole('button', { name: /わからない/u }).click()
    await openOriginFrom(label, 'c:tempor')
    await back(screen)
    assert.ok(await ui.page.locator('[data-explain-origin="c:tempor"]').count(), `${label}の答え合わせに戻る`)
  })
}

test('1語だけの束は「この語だけ」と分かるように出す', async () => {
  const only = Object.keys(ORIGIN_BUNDLES).find((id) => originWordIds(id).length === 1)
  await ui.open('originWords', { bundleId: only })
  assert.ok(await ui.page.locator('[data-origin-only-word]').count())
  await ui.checkWidth('1語だけの束')
  assert.deepEqual(ui.overflow, [])
})
