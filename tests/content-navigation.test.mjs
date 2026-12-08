import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

import { CONTENTS, DEFAULT_CONTENT_ORDER } from '../src/data/contents.js'

test('主要コンテンツは指定順を保ち、英語アプリから英和辞書と語源へ直接進める', async () => {
  assert.deepEqual(DEFAULT_CONTENT_ORDER, [
    // 2026-12-08 に古典・漢文・現代文を国語アプリにまとめ、同じ日に英語・国語・数学・理科・社会・名作・自作カードの順にした。
    'eigo-quest',
    'kokugo-quest',
    'math-quest',
    'science-quest',
    'social-quest',
    'literature-listening',
    'custom-cards',
  ])
  assert.deepEqual(CONTENTS.map((item) => item.title), [
    '英語アプリ',
    '国語アプリ',
    '数学アプリ',
    '理科アプリ',
    '社会アプリ',
    '名作に親しむ',
    '自作カード',
  ])
  // 自作カードは、どの教科のカードも並べる入口（教科・カテゴリーの一覧）を開く。
  assert.equal(CONTENTS.find((item) => item.id === 'custom-cards').screen, 'customWords')
  assert.equal(CONTENTS.some((item) => item.id === 'eigo-dict'), false)

  const homeSource = await readFile(new URL('../src/screens/Home.jsx', import.meta.url), 'utf8')
  const vocabLevelsSource = await readFile(new URL('../src/screens/VocabLevels.jsx', import.meta.url), 'utf8')
  assert.match(homeSource, /id: 'dictionary', label: '英和辞書'/)
  assert.match(homeSource, /screen: 'vocabSearch'/)
  assert.doesNotMatch(homeSource, /data-home-etymology-check/)
  assert.match(homeSource, /id: 'etymology', label: '語源'/)
  assert.match(homeSource, /screen: 'roots'/)
  assert.match(vocabLevelsSource, /data-vocab-etymology-entry/)
  assert.ok(vocabLevelsSource.includes("navigate('roots')"))
})

test('英語名作画面は準備・構文・読解ルール・根拠付き設問・完了ゲートを備える', async () => {
  const read = (path) => readFile(new URL(path, import.meta.url), 'utf8')
  const reader = await read('../src/screens/LiteratureReader.jsx')
  const fullText = await read('../src/components/LiteratureFullText.jsx')
  const layered = await read('../src/components/LayeredReadingText.jsx')
  // 英語の作品は、本文を4段（①単語 ②直訳 ③SVOC＋直訳＋キーポイント ④日本語訳）で読む（2026-12-07、文を押して開く構文解説の窓はなくした）。
  // 古文・漢文は全文表示から文を押して一文の解説を開く。
  for (const [source, contract] of [
    [reader, 'data-literature-reading-preparation'],
    [reader, '<LiteratureFullText'],
    [reader, '<LiteratureSentenceSheet'],
    [reader, '<LayeredReadingText'],
    [reader, 'readingKeypointFor('],
    [fullText, 'data-literature-syntax-trigger'],
    [layered, 'data-reading-svoc'],
    [layered, 'data-reading-keypoint'],
    [reader, 'data-literature-reading-check'],
    [reader, 'item.evidenceSentence'],
    [reader, 'disabled={isEnglish && !completed && !allQuestionsAnswered}'],
  ]) {
    assert.ok(source.includes(contract), `英語名作の構成要件が不足: ${contract}`)
  }
})
