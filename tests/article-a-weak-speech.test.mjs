import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { PHRASES } from '../src/data/phrases.js'
import { getWord } from '../src/data/vocab.js'
import { READING_PHRASE_TAPS } from '../src/data/reading-phrase-taps.js'
import { cardSpeechItems } from '../src/lib/cardSpeech.js'
import { phraseSpeechText } from '../src/lib/phrase-speech.js'
import { createNaturalSpeechPlan, weakArticleSpeechText } from '../src/lib/tts.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

// 単語として立つ a（a.m.・A-level・it's a の ' などの一部ではない）。
const ARTICLE_A = /(^|[^\p{L}\p{N}.'’-])a(?=$|[^\p{L}\p{N}.'’-])/u
const PLACEHOLDER_A = /(^|[^\p{L}\p{N}.'’-])A(?=$|[^\p{L}\p{N}.'’-])/gu
const spokenText = (text, style) => createNaturalSpeechPlan(text, { style }).map((unit) => unit.text).join(' ')
const countPlaceholders = (text) => [...text.matchAll(PLACEHOLDER_A)].length

test('長文4画面で押した語・熟語は、短い読み方（word）で読む', () => {
  const source = read('src/components/LayeredReadingText.jsx')
  // ②語句の段では曲線でつながるまとまりの語を読む（groupText。requests/2026-12-16-reading-words-retap-speech.json）。どれも word で読む。
  assert.match(source, /const spoken = groupText \|\| phrase\.phrase/)
  assert.match(source, /const spoken = groupText \|\| token\.word/)
  assert.equal((source.match(/playSpeechItems\(\[\{ text: spoken, label: spoken, style: 'word' \}\]/g) ?? []).length, 3)
  for (const path of ['src/screens/Reader.jsx', 'src/components/ExtendedReader.jsx', 'src/screens/BasicReadingLesson.jsx', 'src/screens/LiteratureReader.jsx']) {
    assert.match(read(path), /phraseAt=\{\(index, wordIndex\) => readingPhraseAt\(/, path)
  }
})

test('押した語が冠詞の a・A だけのときは、弱いア（uh）で読む', () => {
  assert.equal(spokenText('a', 'word'), 'uh')
  assert.equal(spokenText('A', 'word'), 'uh')
  assert.equal(spokenText('a', 'auto'), 'uh')
})

test('長文で押す熟語の全件で、冠詞の a を uh にし、A・B の代わりの A は残す', () => {
  const phrases = new Set()
  for (const passage of Object.values(READING_PHRASE_TAPS)) {
    for (const list of Object.values(passage)) for (const [, phrase] of list) phrases.add(phrase)
  }
  assert.ok(phrases.size >= 500, `押す熟語 ${phrases.size}件`)
  let withArticle = 0
  for (const phrase of phrases) {
    const spoken = spokenText(phrase, 'word')
    if (ARTICLE_A.test(phrase)) withArticle += 1
    assert.doesNotMatch(spoken, ARTICLE_A, `${phrase} → ${spoken}`)
    assert.equal(countPlaceholders(spoken), countPlaceholders(phrase), `${phrase} の A を変えない`)
  }
  assert.ok(withArticle >= 40, `冠詞の a を含む押す熟語 ${withArticle}件`)
})

test('熟語カードの見出しの全件で、冠詞の a を uh にし、A・B の代わりの A は残す', () => {
  const heads = PHRASES.filter((item) => item.kind !== 'syntax')
  assert.ok(heads.length >= 1900)
  let withArticle = 0
  for (const item of heads) {
    const text = phraseSpeechText(item)
    const [head] = cardSpeechItems({ id: item.id, head: text, headStyle: 'phrase', meanings: item.meanings, range: 'word', answerOpen: false })
    const segment = head.segments[0]
    const spoken = spokenText(segment.text, segment.style)
    if (ARTICLE_A.test(text)) withArticle += 1
    assert.doesNotMatch(spoken, ARTICLE_A, `${text} → ${spoken}`)
    assert.equal(countPlaceholders(spoken), countPlaceholders(text), `${text} の A を変えない`)
  }
  assert.ok(withArticle >= 150, `冠詞の a を含む見出し ${withArticle}件`)
  assert.equal(spokenText('as a result', 'phrase'), 'as uh result')
  assert.equal(spokenText('a number of', 'phrase'), 'uh number of')
  assert.equal(spokenText('A as well as B', 'phrase'), 'A as well as B')
})

test('見出し語 a のカードは、見出しを弱いアで読む', () => {
  const word = getWord('a')
  const [item] = cardSpeechItems({ id: 'a', head: word.word, meanings: word.meanings, range: 'word', answerOpen: false })
  const segment = item.segments[0]
  assert.equal(spokenText(segment.text, segment.style ?? 'word'), 'uh')
})

test('文・長文・日本語・a を含む別の語は変えない', () => {
  assert.equal(weakArticleSpeechText('There are a number of reasons.', 'sentence'), 'There are a number of reasons.')
  assert.equal(weakArticleSpeechText('a', 'word', 'ja-JP'), 'a')
  assert.equal(weakArticleSpeechText('at 9 a.m.', 'phrase'), 'at 9 a.m.')
  assert.equal(weakArticleSpeechText('vitamin A', 'phrase'), 'vitamin A')
  assert.equal(weakArticleSpeechText('an apple', 'phrase'), 'an apple')
  assert.equal(weakArticleSpeechText('area', 'word'), 'area')
})
