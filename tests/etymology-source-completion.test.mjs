import test from 'node:test'
import assert from 'node:assert/strict'
import {
  ALL_WORDS,
  ETYMOLOGY_LEGACY_PACKS as ETYMOLOGY_PACKS,
  getRoot,
  rootIdsForWord,
} from '../src/data/vocab.js'
import { ETYMOLOGY_COMPLETION_WORDS } from '../src/data/words-etymology-completion.js'
import { ADDED_HEADWORDS } from '../scripts/checks/basic-word-coverage.mjs'

const completionIds = new Set(ETYMOLOGY_COMPLETION_WORDS.map((word) => word.id))
const liveById = new Map(ALL_WORDS.map((word) => [word.id, word]))

test('語源の補完語215語を独立見出しとして収録する', () => {
  assert.equal(ETYMOLOGY_COMPLETION_WORDS.length, 215)
  assert.equal(completionIds.size, 215)
  // 2026-12-18、英和辞書で引けなかった簡単な英単語を見出し語にした（ADDED_HEADWORDS 語、requests/2026-12-18-dictionary-basic-word-gaps.json）。
  assert.equal(ALL_WORDS.length, 8929 + ADDED_HEADWORDS)

  for (const sourceWord of ETYMOLOGY_COMPLETION_WORDS) {
    const liveWord = liveById.get(sourceWord.id)
    assert.ok(liveWord, sourceWord.id)
    assert.equal(liveWord.word, sourceWord.word)
    assert.ok(liveWord.compression.packId.startsWith('completion:'), sourceWord.id)
  }
})

test('補完語は意味・例文・語源説明と発音をすべて持つ', () => {
  const notes = new Set()
  const examples = new Set()

  for (const id of completionIds) {
    const word = liveById.get(id)
    assert.ok(word.meaning.trim(), `${id}: meaning`)
    assert.ok(word.example.en.trim(), `${id}: example.en`)
    assert.ok(word.example.ja.trim(), `${id}: example.ja`)
    assert.ok(word.etymology.note.length >= 24, `${id}: etymology.note`)
    assert.ok(word.phonetic, `${id}: phonetic`)
    assert.ok(word.field, `${id}: field`)
    assert.ok(!notes.has(word.etymology.note), `${id}: 語源説明の使い回し`)
    assert.ok(!examples.has(word.example.en), `${id}: 例文の使い回し`)
    notes.add(word.etymology.note)
    examples.add(word.example.en)
  }
})

test('年と座るの代表語根を補い、確実な同根語だけを結ぶ', () => {
  assert.equal(getRoot('ann')?.meaning, '年')
  assert.equal(getRoot('sed')?.meaning, '座る')

  for (const head of ['annual', 'anniversary', 'annuity', 'biennial', 'perennial']) {
    assert.ok(rootIdsForWord(liveById.get(head.replace('-', '_'))).includes('ann'), head)
  }
  for (const head of ['preside', 'president']) {
    assert.ok(rootIdsForWord(liveById.get(head)).includes('sed'), head)
  }

  // 由来に議論がある結びつきは、綴りだけで追加しない。
  assert.ok(!rootIdsForWord(liveById.get('embarrass')).includes('bar'))

  // 綴りが似ていても別系統の語源は、学習上の同根語として混ぜない。
  const falseRootCases = [
    ['improvisation', 'prob'],
    ['improvise', 'prob'],
    ['tactics', 'tact'],
    ['capitalism', 'cept'],
    ['capitalist', 'cept'],
    ['capitalize', 'cept'],
    ['adjustable', 'jud'],
    ['preface', 'fact'],
    ['opportune', 'port'],
  ]
  for (const [wordId, rootId] of falseRootCases) {
    assert.ok(!rootIdsForWord(liveById.get(wordId)).includes(rootId), `${wordId}: ${rootId}`)
  }
})

test('既存語源パック・語源補完・補完語・同じつづりの別の語のID空間が交わらない', () => {
  const addedPrefixes = ['completion:', 'curriculum-1900:', 'homograph:']
  const legacy = ETYMOLOGY_PACKS.filter((pack) =>
    !addedPrefixes.some((prefix) => pack.id.startsWith(prefix)))
  const completion = ETYMOLOGY_PACKS.filter((pack) => pack.id.startsWith('completion:'))
  const curriculum1900 = ETYMOLOGY_PACKS.filter((pack) => pack.id.startsWith('curriculum-1900:'))
  const homograph = ETYMOLOGY_PACKS.filter((pack) => pack.id.startsWith('homograph:'))
  // 2026-12-18、英和辞書の抜けを見出し語にして、旧パックが82増えた（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-19、同じ依頼の d〜h を足して、保存互換の旧パックが61増えた（scripts/check-etymology-learning-quality.mjs の retiredLegacyPacks と同じ）。
  // 2026-12-28、同じ依頼の i〜l を足して、保存互換の旧パックが28増えた。
  // 2026-12-28、同じ依頼の m〜o で 2,871 → 2,906。
  // 2026-12-28、同じ依頼の p で 2,906 → 2,934。
  // 2026-12-28、同じ依頼の q〜r で 2,934 → 2,952。
  // 2026-12-28、同じ依頼の i〜z で 2,952 → 3,016。
  assert.equal(legacy.length, 2782 + 61 + 28 + 35 + 28 + 18 + 64)
  assert.ok(completion.length > 0)
  assert.ok(curriculum1900.length > 0)
  assert.ok(homograph.length > 0)
  assert.equal(new Set(ETYMOLOGY_PACKS.map((pack) => pack.id)).size, ETYMOLOGY_PACKS.length)
  assert.deepEqual(
    new Set(completion.flatMap((pack) => pack.coverageIds)),
    completionIds,
  )
})
