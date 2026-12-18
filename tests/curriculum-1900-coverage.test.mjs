import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { readFileSync } from 'node:fs'

import { ALL_WORDS } from '../src/data/vocab.js'
import { PHRASES } from '../src/data/phrases.js'
import { CURRICULUM_1900_WORDS } from '../src/data/words-curriculum-1900.js'
import { CURRICULUM_1900_IDIOMS } from '../src/data/phrases-curriculum-1900.js'
import {
  CURRICULUM_1900_PHRASE_RESOLUTIONS,
  CURRICULUM_1900_WORD_RESOLUTIONS,
  curriculum1900CanonicalPhrase,
  curriculum1900CanonicalWord,
} from '../src/data/curriculum-1900-resolutions.js'
import {
  CURRICULUM_1900_AUDIT_META,
  CURRICULUM_1900_PHRASE_HASHES,
  CURRICULUM_1900_WORD_HASHES,
} from '../scripts/data/curriculum-1900-audit-hashes.js'
import {
  IDIOM_FORM_FAMILIES,
  idiomFormFamilyFor,
  relatedIdiomForms,
} from '../src/data/idiom-form-families.js'
import { buildPhraseDeck, pickPhraseDistractors } from '../src/lib/session.js'
import { phraseMatchRank } from '../src/lib/vocabSearch.js'
import { ADDED_HEADWORDS } from '../scripts/checks/basic-word-coverage.mjs'

const key = (value) => String(value ?? '')
  .normalize('NFKC')
  .replace(/[‘’]/g, "'")
  .replace(/[“”]/g, '"')
  .replace(/\s+/g, ' ')
  .trim()
  .toLowerCase()
const hash = (value) => crypto.createHash('sha256').update(key(value)).digest('hex').slice(0, 16)
const alphaKey = (value) => key(value).replace(/^[^a-z]+/, '')
const sorted = (values) => [...values].sort((a, b) =>
  alphaKey(a).localeCompare(alphaKey(b), 'en', { sensitivity: 'base' }))

test('照合用ハッシュの見出し語をすべて収録する', () => {
  assert.deepEqual(CURRICULUM_1900_AUDIT_META.headwords, { words: 3283, phrases: 1138, total: 4421 })

  const wordHashes = new Set(ALL_WORDS.map((item) => hash(item.word)))
  const phraseHashes = new Set(PHRASES.map((item) => hash(item.phrase)))
  assert.equal(CURRICULUM_1900_WORD_HASHES.length, 3283)
  assert.equal(CURRICULUM_1900_PHRASE_HASHES.length, 1138)
  assert.deepEqual(CURRICULUM_1900_WORD_HASHES.filter((item) => !wordHashes.has(item)), [])
  assert.deepEqual(CURRICULUM_1900_PHRASE_HASHES.filter((item) => !phraseHashes.has(item)), [])
})

test('補完した単語420件・熟語604件は級、用例、語源・成り立ちを持つ', () => {
  // 2026-12-18、英和辞書で引けなかった簡単な英単語を見出し語にした（ADDED_HEADWORDS 語、requests/2026-12-18-dictionary-basic-word-gaps.json）。
  assert.equal(ALL_WORDS.length, 8929 + ADDED_HEADWORDS)
  assert.equal(PHRASES.length, 2348)
  assert.equal(CURRICULUM_1900_WORDS.length, 420)
  assert.equal(CURRICULUM_1900_IDIOMS.length, 604)
  assert.equal(new Set(CURRICULUM_1900_WORDS.map((item) => item.id)).size, 420)
  assert.equal(new Set(CURRICULUM_1900_IDIOMS.map((item) => item.id)).size, 604)

  const liveWords = new Map(ALL_WORDS.map((item) => [item.id, item]))
  const wordExamples = new Set()
  for (const source of CURRICULUM_1900_WORDS) {
    const item = liveWords.get(source.id)
    assert.ok(item, source.id)
    assert.ok(item.meanings.length && item.level && item.pos && item.field, source.id)
    assert.ok(item.example.en && item.example.ja && item.phonetic, source.id)
    assert.ok(item.etymology?.note?.length >= 10, source.id)
    assert.ok(!wordExamples.has(item.example.en), `${source.id}: 用例重複`)
    wordExamples.add(item.example.en)
  }

  const phraseExamples = new Set()
  for (const item of CURRICULUM_1900_IDIOMS) {
    assert.ok(item.meanings.length && item.level && item.category, item.id)
    assert.ok(item.example.en && item.example.ja && item.origin && item.note, item.id)
    assert.ok(!phraseExamples.has(item.example.en), `${item.id}: 用例重複`)
    phraseExamples.add(item.example.en)
  }
})

test('補完データは正規形の英字順に並べる', () => {
  assert.deepEqual(CURRICULUM_1900_WORDS.map((item) => item.word), sorted(CURRICULUM_1900_WORDS.map((item) => item.word)))
  assert.deepEqual(CURRICULUM_1900_IDIOMS.map((item) => item.phrase), sorted(CURRICULUM_1900_IDIOMS.map((item) => item.phrase)))
})

test('誤記・省略・表記揺れは正規形へ解決し、元表記でも辞書検索できる', () => {
  const wordHeads = new Set(ALL_WORDS.map((item) => key(item.word)))
  const phraseByHead = new Map(PHRASES.map((item) => [key(item.phrase), item]))
  for (const [source, target] of Object.entries(CURRICULUM_1900_WORD_RESOLUTIONS)) {
    assert.equal(curriculum1900CanonicalWord(source), target)
    assert.ok(wordHeads.has(key(target)), `${source} -> ${target}`)
  }
  for (const [source, target] of Object.entries(CURRICULUM_1900_PHRASE_RESOLUTIONS)) {
    assert.equal(curriculum1900CanonicalPhrase(source), target)
    assert.ok(phraseByHead.has(key(target)), `${source} -> ${target}`)
  }

  for (const [query, canonical] of [
    ['on charge of', 'on a charge of'],
    ['roundup', 'round up'],
    ["lose one's face", 'lose face'],
    ['What ~ like?', 'What is ... like?'],
  ]) {
    assert.equal(phraseMatchRank(phraseByHead.get(key(canonical)), query), 0, query)
  }
})

test('全熟語を同形ファミリーへ結び、同じ形だけの暗記・テストを組める', () => {
  const idioms = PHRASES.filter((item) => item.kind === 'idiom')
  assert.equal(idioms.length, 1998)
  assert.ok(IDIOM_FORM_FAMILIES.length >= 60)
  assert.ok(idioms.every((item) => idiomFormFamilyFor(item)), '未分類の熟語がある')
  assert.ok(idioms.every((item) => relatedIdiomForms(item).length > 0), '比較相手のない熟語がある')

  const item = idioms.find((candidate) => candidate.phrase === 'be curious about')
  const family = idiomFormFamilyFor(item)
  assert.equal(family.id, 'be-prep-about')
  assert.ok(relatedIdiomForms(item).some((candidate) => candidate.phrase === 'be anxious about'))
  assert.deepEqual(
    new Set(buildPhraseDeck({ type: 'phraseList', ids: family.memberIds }, { size: 0 }).map((candidate) => candidate.id)),
    new Set(family.memberIds),
  )
  const distractors = pickPhraseDistractors(item, 2, () => 0.5)
  assert.ok(distractors.every((candidate) => family.memberIds.includes(candidate.id)))
})

test('一覧・暗記・テストの実画面に同形比較と専用開始ボタンを接続する', () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
  const list = read('../src/screens/Phrases.jsx')
  const study = read('../src/screens/PhraseStudy.jsx')
  const quiz = read('../src/screens/PhraseQuiz.jsx')
  const guide = read('../src/components/IdiomFormGuide.jsx')

  assert.match(list, /data-idiom-form-filter/)
  // 一覧の詳細は単語の熟語・構文カードと共有のシート（PhraseDetailSheet）で出す。
  assert.match(list, /<PhraseDetailSheet\s+phrase=\{detail\}/)
  // 一覧の詳細（PhraseDetailSheet）と暗記（PhraseStudy）は、同じ熟語・構文のカード（PhraseStudyCard）で同形比較を出す。
  assert.match(read('../src/components/PhraseDetailSheet.jsx'), /<PhraseStudyCard\b/)
  assert.match(study, /<PhraseStudyCard\b/)
  assert.match(read('../src/components/PhraseStudyCard.jsx'), /<IdiomFormGuide item=\{item\}/)
  assert.match(quiz, /<IdiomFormGuide item=\{item\}/)
  assert.match(guide, /同じ形で比べる/)
  assert.match(guide, /この形を暗記/)
  // 2026-12-11、テストを意味とスペルの2つにした（requests/2026-12-11-vocab-test-meaning-spelling.json）。
  assert.match(guide, /この形の意味をテスト/)
  assert.match(guide, /この形のスペルをテスト/)
  assert.match(guide, /type: 'phraseList'/)
})
