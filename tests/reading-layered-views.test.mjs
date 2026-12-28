// 英語の長文の4段の画面（requests/2026-12-07-reading-layered-views.json の four-views-all-readers・word-tap-meaning・sentence-sheet-removed）。
// 2026-12-07 利用者：初期画面は単語や熟語を押すと意味、右から左へ払うと英文の下に直訳、さらに払うと色分け下線のSVOCと直訳、
// さらに払うと英文の下に日本語訳。構文解説の窓はなくし、難しい文はSVOCの画面の文の前にキーポイントを載せる。
// 熟語の中の語を押したら熟語の意味だけを出す。
// 4つの画面（受験長文・ロングリーディング・基礎長文・名作の英語）の全98本・全2,753文を、4段すべてで描いて確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { matchOcrTextToPhrases } from '../src/lib/ocrPhrases.js'
import { PHRASES } from '../src/data/phrases.js'
import { ALL_WORDS } from '../src/data/vocab.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const count = (html, attr) => (html.match(new RegExp(`${attr}(?=[=\\s>])`, 'g')) || []).length
const SCREENS = ['src/screens/Reader.jsx', 'src/components/ExtendedReader.jsx', 'src/screens/BasicReadingLesson.jsx', 'src/screens/LiteratureReader.jsx']
const VIEWS = ['words', 'literal', 'svoc', 'japanese']
const KANA_READING = /（[ぁ-んー・]+）/gu

let vite
let m
let texts

before(async () => {
  vite = await createServer({ root: ROOT, configFile: false, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true } })
  const load = (path) => vite.ssrLoadModule(path)
  m = {
    ...(await load('/src/components/LayeredReadingText.jsx')),
    ...(await load('/src/data/passages.js')),
    ...(await load('/src/data/basic-reading/index.js')),
    ...(await load('/src/lib/reading-grammar.js')),
    ...(await load('/src/lib/basicReadingSentence.js')),
    ...(await load('/src/lib/literature-sentence-analysis.js')),
    ...(await load('/src/data/passage-gloss.js')),
    ...(await load('/src/data/literature-vocabulary.js')),
    ...(await load('/src/data/literature-structures/index.js')),
    ...(await load('/src/data/public-domain-literature.js')),
    ...(await load('/src/data/literature-sentences.js')),
    ...(await load('/src/data/reading-literal/index.js')),
    ...(await load('/src/data/reading-phrase-taps.js')),
    ...(await load('/src/data/reading-keypoints.js')),
    ...(await load('/src/data/reading-word-extra.js')),
    ...(await load('/src/lib/reading-literal.js')),
    ...(await load('/src/lib/text.js')),
  }
  // 画面と同じ渡し方（Reader・ExtendedReader・BasicReadingLesson・LiteratureReader）。
  texts = [
    ...m.ALL_PASSAGES.map((passage) => ({
      id: passage.id,
      sentences: passage.sentences,
      analysisFor: (index) => m.analyzeReadingSentence(passage.sentences[index]),
      resolveWord: (key, index) => m.resolvePassageWord(key, passage.sentences[index]?.gloss),
    })),
    ...m.BASIC_READING_PASSAGES.map((passage) => ({
      id: passage.id,
      sentences: passage.sentences,
      analysisFor: (index) => m.analyzeBasicReadingSentence(passage, index),
      resolveWord: (key) => m.basicReadingWordMeaning(passage, key),
    })),
    ...Object.keys(m.LITERATURE_SENTENCE_STRUCTURES).map((id) => {
      const work = m.getLiteratureWork(id)
      const sentences = m.literatureSentences(work)
      return {
        id,
        sentences,
        analysisFor: (index) => m.analyzeLiteratureSentence(sentences[index]),
        resolveWord: (key, index) => m.resolveLiteratureSentenceWord(work, sentences[index], key),
      }
    }),
  ]
})

after(async () => {
  await vite?.close()
})

function render(text, view) {
  return renderToStaticMarkup(React.createElement(m.LayeredReadingText, {
    view,
    onViewChange() {},
    paragraphs: [text.sentences.map((sentence, index) => ({ index, sentence }))],
    analysisFor: text.analysisFor,
    literalFor: (index) => m.readingLiteralUnits(text.id, index, text.sentences[index].en),
    phraseAt: (index, wordIndex) => m.readingPhraseAt(text.id, index, wordIndex),
    resolveWord: text.resolveWord,
    keypointFor: (index) => m.readingKeypointFor(text.sentences[index]),
  }))
}

// 2026-12-07、4段は6段（①準備 ②単語 ③直訳 ④SVOC ⑤和訳 ⑥チェック）の②〜⑤になり、段の切り替えと指で払う操作は
// ReadingSteps.jsx が持つ（requests/2026-12-07-reading-scroll-taller.json）。
test('4つの画面が同じ部品で本文を描き、段は useScreenParam で持ち、払う操作は6段の部品が持つ', async () => {
  const steps = await vite.ssrLoadModule('/src/components/ReadingSteps.jsx')
  assert.deepEqual(steps.READING_TEXT_STEPS, VIEWS)
  assert.equal(steps.nextReadingStep('words', 'next'), 'literal')
  assert.equal(steps.nextReadingStep('literal', 'previous'), 'words')
  for (const file of SCREENS) {
    const source = read(file)
    assert.match(source, /<LayeredReadingText\b/, `${file}：本文の部品`)
    assert.match(source, /readingLiteralUnits\(/, `${file}：直訳`)
    assert.match(source, /readingPhraseAt\(/, `${file}：熟語`)
    assert.match(source, /readingKeypointFor\(/, `${file}：キーポイント`)
    assert.match(source, /useScreenParam\('readingView', \(value\) => readReadingStep\(/, `${file}：段を画面の状態に持つ`)
  }
  // 払う向き：指を右から左（next）で次の段、左から右（previous）で前の段。
  const component = read('src/components/ReadingSteps.jsx')
  assert.match(component, /useHorizontalSwipe\(regionRef/)
  // 2026-12-13 から、段の一部だけを使う画面（英作文の5段）のために使う段の並びも渡す（requests/2026-12-13-writing-exam-layers.json）。
  assert.match(component, /nextReadingStep\(step, direction, stepIds\)/)
})

test('全98本・全2,753文を4段すべてで描ける（①単語 ②直訳 ③SVOC＋直訳＋キーポイント ④日本語訳）', () => {
  // 2026-12-15、名作に『ヘンリー・ライクロフトの私記』（83文）を足して 99本・2,836文（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(texts.length, 98 + 1 + 4)
  assert.equal(texts.reduce((sum, text) => sum + text.sentences.length, 0), 2753 + 83 + 109)
  const problems = []
  let keypoints = 0
  for (const text of texts) {
    const n = text.sentences.length
    const words = text.sentences.reduce((sum, sentence) => sum + m.literalWords(sentence.en).length, 0)
    const units = text.sentences.reduce((sum, sentence, index) => sum + m.readingLiteralUnits(text.id, index, sentence.en).length, 0)
    const points = text.sentences.filter((sentence) => m.readingKeypointFor(sentence)).length
    keypoints += points
    const html = Object.fromEntries(VIEWS.map((view) => [view, render(text, view)]))
    const expect = (ok, message) => { if (!ok) problems.push(`${text.id}：${message}`) }
    for (const view of VIEWS) {
      expect(count(html[view], 'data-reading-sentence') === n, `${view} の文の数`)
      expect(count(html[view], 'data-reading-word') === words, `${view} の押せる語の数`)
    }
    expect(count(html.words, 'data-reading-literal-phrase') === 0 && count(html.words, 'data-sentence-translation') === 0 && count(html.words, 'data-reading-svoc') === 0, '①に直訳・訳・下線が出る')
    expect(count(html.literal, 'data-reading-literal-phrase') === units, '②の直訳の語句の数')
    expect(count(html.literal, 'data-reading-svoc') === 0, '②に下線が出る')
    expect(count(html.svoc, 'data-reading-svoc') === n, '③の下線の文の数')
    // ④は語句ごとに1回だけ直訳を置く（2026-12-08、文の入れ子の表示。requests/2026-12-08-reading-svoc-nested.json）。
    expect(count(html.svoc, 'data-reading-literal-ja') === units, '③の直訳の語句の数')
    expect(count(html.svoc, 'data-reading-keypoint') === points, '③のキーポイントの数')
    expect(count(html.words, 'data-reading-keypoint') + count(html.literal, 'data-reading-keypoint') + count(html.japanese, 'data-reading-keypoint') === 0, 'キーポイントが③の外に出る')
    expect(count(html.japanese, 'data-sentence-translation') === n, '④の日本語訳の数')
    expect(count(html.japanese, 'data-reading-literal-phrase') === 0, '④に直訳が出る')
    // 訳は難読語に（よみ）を添えて描くので、読みを外して比べる。
    const translations = [...html.japanese.matchAll(/data-sentence-translation="?[^>]*>([\s\S]*?)<\/p>/g)]
      .map((match) => match[1].replace(/<rt>[\s\S]*?<\/rt>|<rp>[\s\S]*?<\/rp>/g, '').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&'))
    expect(translations.length === n, '④の訳の数')
    for (const [index, sentence] of text.sentences.entries()) {
      expect(sentence.ja && translations[index]?.replace(KANA_READING, '') === sentence.ja.replace(KANA_READING, ''), `④の${index + 1}文目「${translations[index]}」≠「${sentence.ja}」`)
    }
  }
  assert.deepEqual(problems, [])
  // ライクロフトの私記の14文（2026-12-15）、読解の要点のためキーポイントのなかった21本に1文ずつ（2026-12-18、requests/2026-12-18-reading-key-points.json）。
  assert.equal(keypoints, 291 + 14 + 21 + 8)
})

test('①で押した語は意味を出し、熟語の中の語は熟語の意味だけを出す（数字だけの語は発音だけ）', () => {
  const problems = []
  let words = 0
  let phraseWords = 0
  for (const text of texts) {
    for (const [index, sentence] of text.sentences.entries()) {
      // 画面（TapWords）と同じく、tokenize の語を前から数え、その key で引く。
      const tokens = m.tokenize(sentence.en).filter((token) => token.word)
      assert.equal(tokens.length, m.literalWords(sentence.en).length, `${text.id}#${index + 1}：語の数え方`)
      for (const [wordIndex, { word, key }] of tokens.entries()) {
        words += 1
        const phrase = m.readingPhraseAt(text.id, index, wordIndex)
        if (phrase) {
          phraseWords += 1
          if (!phrase.meaning || !phrase.indices.includes(wordIndex)) problems.push(`${text.id}#${index + 1} ${word}：熟語の意味`)
          continue
        }
        if (/^\d+$/.test(word)) continue
        const resolved = text.resolveWord(key, index)
        const meaning = resolved?.ja ? resolved : m.readingWordExtra(key)
        if (!meaning?.ja) problems.push(`${text.id}#${index + 1} ${word}：意味がない`)
      }
    }
  }
  assert.deepEqual(problems, [])
  assert.ok(words > 43000, `${words}語`)
  assert.ok(phraseWords > 3000, `熟語の中の語 ${phraseWords}`)
})

test('熟語は全2,753文の照合の当たりを全件、台帳で判断した', () => {
  const review = read('scripts/data/reading-phrase-tap-review.tsv').split('\n').filter((line) => line && !line.startsWith('#'))
  const decided = new Map(review.map((line) => {
    const [id, number, phraseId, observed, decision] = line.split('\t')
    return [`${id}#${number}#${phraseId}#${observed}`, decision]
  }))
  const missing = []
  let hits = 0
  for (const text of texts) {
    for (const [index, sentence] of text.sentences.entries()) {
      for (const hit of matchOcrTextToPhrases(sentence.en, PHRASES, ALL_WORDS)) {
        hits += 1
        const decision = decided.get(`${text.id}#${index + 1}#${hit.id}#${hit.observed.join('|')}`)
        if (decision !== 'keep' && decision !== 'drop') missing.push(`${text.id}#${index + 1} ${hit.phrase}`)
      }
    }
  }
  assert.deepEqual(missing, [])
  assert.equal(hits, review.length)
  const keep = review.filter((line) => line.endsWith('\tkeep')).length
  const taps = Object.values(m.READING_PHRASE_TAPS).flatMap((byNumber) => Object.values(byNumber).flat())
  // 同じ熟語が1文に2回ある所の2つ目は、別の台帳で keep にした行だけ足す（requests/2026-12-28-phrase-second-occurrence.json）。
  const repeats = read('scripts/data/reading-phrase-repeat-review.tsv').split('\n')
    .filter((line) => line && !line.startsWith('#') && /\tkeep(?::|\t|$)/.test(line)).length
  assert.equal(taps.filter(([phraseId]) => phraseId).length, keep + repeats)
  // 熟語の id のない当たりは、a.m.・p.m. の略語（READING_SPAN_EXTRA）と、2語以上で1つの名詞になる語の並びの台帳の全行
  // （英作文の問題文を含む。requests/2026-12-17-compound-noun-gloss.json）。
  const compounds = read('scripts/data/reading-compound-nouns.tsv').split('\n').filter((line) => line && !line.startsWith('#')).length
  assert.equal(taps.filter(([phraseId]) => !phraseId).length, m.READING_SPAN_EXTRA.length + compounds)
})

test('文を押して開く「一文の構文解説」の窓は4つの画面にない', () => {
  for (const file of SCREENS) {
    const source = read(file)
    assert.doesNotMatch(source, /一文の構文解説/, `${file}：構文解説の窓`)
    assert.doesNotMatch(source, /<ReadingSentenceDetail\b|<SentenceTap\b/, `${file}：構文解説の部品`)
  }
  // 名作は、英語の作品では構文解説の窓を開かず（古文・漢文だけ）、設問の根拠の文は本文のその文へ送る。
  const literature = read('src/screens/LiteratureReader.jsx')
  assert.match(literature, /englishSentenceRefs/)
  assert.match(literature, /根拠の文を押すと、本文のその文へ移ります。/)
})
