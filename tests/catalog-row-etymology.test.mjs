// 英単語・熟語の一覧の行に、分野・学習日・テスト日の代わりに語源を出したことの確認
// （依頼台帳 requests/2026-12-08-catalog-tools-dock.json の word-rows-show-etymology・phrase-rows-show-etymology）。
// 一覧の行の部品（LearningRecordRow・VocabularyHistoryRow）で、英単語の全8,929語・熟語と構文の全2,348件の行を描き、
// 暗記カードと同じ語源の本文（英単語は語の成り立ち、熟語は成り立ち、構文はこの文のポイント）が出て、
// 分野・学習日・テスト日の行が出ないことを確かめる。ほかの教材の行は今までどおり分野・学習日・テスト日を出す。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { ADDED_HEADWORDS } from '../scripts/checks/basic-word-coverage.mjs'

let vite
let row
let catalog
let contents
let vocab
let origin

before(async () => {
  vite = await createServer({
    configFile: false,
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true },
  })
  row = await vite.ssrLoadModule('/src/components/VocabularyHistoryRow.jsx')
  catalog = await vite.ssrLoadModule('/src/lib/learningContentCatalog.js')
  contents = await vite.ssrLoadModule('/src/lib/learningContentProgress.js')
  vocab = await vite.ssrLoadModule('/src/data/vocab.js')
  origin = await vite.ssrLoadModule('/src/lib/catalogRowOrigin.js')
})

after(async () => {
  await vite?.close()
})

const escape = (text) => text
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#x27;')

const rowsOf = (id) => {
  const content = contents.LEARNING_CONTENTS.find((candidate) => candidate.id === id)
  return catalog.learningContentCatalogRows(content, {}, { now: Date.UTC(2026, 11, 8) })
}

// 語源の欄はカードの幅いっぱい（記録の印の右の列の外）に置き、右の余白（pr-16）を取らない
// （requests/2026-12-08-catalog-origin-wide.json）。描いた行の中で、欄が列を閉じたあとにあり、字が補足より大きいことを見る。
const originIsWide = (html) => {
  const at = html.indexOf('data-learning-record-origin')
  if (at < 0) return false
  const start = html.lastIndexOf('<span', at)
  const tag = html.slice(start, html.indexOf('>', at))
  return html.slice(0, start).endsWith('</span></span>') && !/pr-16/.test(tag) && /text-xs/.test(tag) && /\bblock\b/.test(tag)
}

const draw = (Component, props) => renderToStaticMarkup(React.createElement(Component, { activity: 'memory', onSwipe() {}, onOpen() {}, ...props }))

test('英単語の全8,929語：行に語の成り立ちを出し、分野・学習日・テスト日を出さない', () => {
  const rows = rowsOf('vocab')
  // 2026-12-18、英和辞書で引けなかった簡単な英単語を見出し語にした（ADDED_HEADWORDS 語、requests/2026-12-18-dictionary-basic-word-gaps.json）。
  assert.equal(rows.length, 8929 + ADDED_HEADWORDS)
  assert.equal(vocab.ALL_WORDS.length, 8929 + ADDED_HEADWORDS)
  const problems = []
  for (const entry of rows) {
    const note = vocab.etymologyStoryForWord(entry.item)?.note ?? ''
    if (!note) problems.push(`${entry.id}: 語の成り立ちがない`)
    // 教材の一覧の行（item）と、英単語の一覧の行（word）の両方で描く。
    for (const html of [
      draw(row.VocabularyHistoryRow, { row: entry }),
      draw(row.VocabularyHistoryRow, { row: { ...entry, word: entry.item } }),
      draw(row.LearningRecordRow, { row: entry, textSource: 'vocab', titleLanguage: 'en' }),
    ]) {
      if (!html.includes('data-learning-record-origin="語源"')) problems.push(`${entry.id}: 語源の行がない`)
      if (!html.includes(escape(note))) problems.push(`${entry.id}: 語源の本文がカードと違う`)
      if (!originIsWide(html)) problems.push(`${entry.id}: 語源の欄がカードの幅いっぱいでない`)
      if (html.includes('data-learning-record-dates') || html.includes('>分野 ') || html.includes('>学習 ')) problems.push(`${entry.id}: 分野・学習日が残っている`)
    }
  }
  assert.deepEqual(problems.slice(0, 20), [])
})

test('熟語・構文の全2,348件：熟語は成り立ち（語源）、構文はこの文のポイントを出し、分野・学習日・テスト日を出さない', () => {
  const rows = rowsOf('usage')
  assert.equal(rows.length, 2348)
  const counts = { idiom: 0, syntax: 0 }
  const problems = []
  for (const entry of rows) {
    const { kind, origin: text } = entry.item
    const label = kind === 'syntax' ? 'ポイント' : '語源'
    counts[kind] += 1
    if (!text) problems.push(`${entry.id}: 成り立ちがない`)
    const html = draw(row.LearningRecordRow, { row: entry, textSource: 'usage', titleLanguage: 'en' })
    if (!html.includes(`data-learning-record-origin="${label}"`)) problems.push(`${entry.id}: ${label}の行がない`)
    if (!html.includes(escape(text))) problems.push(`${entry.id}: 本文がカードと違う`)
    if (!originIsWide(html)) problems.push(`${entry.id}: ${label}の欄がカードの幅いっぱいでない`)
    if (html.includes('data-learning-record-dates') || html.includes('>分野 ')) problems.push(`${entry.id}: 分野・学習日が残っている`)
  }
  assert.deepEqual(counts, { idiom: 1998, syntax: 350 })
  assert.deepEqual(problems.slice(0, 20), [])
})

test('ほかの教材の行は今までどおり分野・学習日・テスト日を出し、語源の行を出さない', () => {
  const problems = []
  let checked = 0
  for (const content of contents.LEARNING_CONTENTS) {
    if (content.id === 'vocab' || content.id === 'usage') continue
    for (const entry of rowsOf(content.id)) {
      if (origin.catalogRowOrigin(entry.item)) problems.push(`${content.id}:${entry.id}: 英単語・熟語と取り違えた`)
      checked += 1
    }
    // 描いて確かめるのは各教材の先頭の行（全件は上の判定で見る）。
    const html = draw(row.LearningRecordRow, { row: rowsOf(content.id)[0], textSource: content.id })
    if (!html.includes('data-learning-record-dates')) problems.push(`${content.id}: 分野・学習日の行がない`)
    if (html.includes('data-learning-record-origin')) problems.push(`${content.id}: 語源の行が出た`)
  }
  assert.ok(checked > 20000)
  assert.deepEqual(problems.slice(0, 20), [])
})

test('語源と同じ補足（語根・語源カードの一覧）は重ねて出さない', () => {
  const entry = rowsOf('vocab').find((candidate) => candidate.id === 'animal')
  const note = vocab.etymologyStoryForWord(entry.item).note
  const html = draw(row.LearningRecordRow, { row: entry, note, textSource: 'vocab', titleLanguage: 'en' })
  assert.ok(!html.includes('data-learning-record-note'))
  // 画面の文字（読み上げの名前を除く）に1回だけ。
  const shown = html.replace(/aria-label="[^"]*"/g, '')
  assert.equal(shown.split(escape(note)).length - 1, 1)
})
