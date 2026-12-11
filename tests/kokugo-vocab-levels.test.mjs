// 国語の語彙の段は中学・高校の2つ（requests/2026-12-11-kokugo-vocab-high-expand.json の two-levels）。
// 大学入試の段は高校へまとめた。データの段・画面の段の選択・説明の文に3つ目の段が残っていないことを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  KOKUGO_VOCAB_ALL_DOMAINS,
  KOKUGO_VOCAB_DRAFT_BY_DOMAIN,
  KOKUGO_VOCAB_LEVELS,
} from '../src/data/kokugo-vocab/index.js'

test('段は中学・高校の2つだけ', () => {
  assert.deepEqual(KOKUGO_VOCAB_LEVELS.map((level) => [level.id, level.label]), [['jh', '中学'], ['hs', '高校']])
})

test('5分野の全件が中学か高校の段に入る', () => {
  let count = 0
  for (const { id } of KOKUGO_VOCAB_ALL_DOMAINS) {
    for (const item of KOKUGO_VOCAB_DRAFT_BY_DOMAIN[id]) {
      assert.ok(item.level === 'jh' || item.level === 'hs', `${item.id}: ${item.level}`)
      count += 1
    }
  }
  assert.ok(count > 4900)
})

test('データの見出しと画面の文に大学入試の段が残っていない', () => {
  for (const name of ['kanji-write', 'kanji-read', 'yoji', 'kotowaza', 'abstract']) {
    const text = readFileSync(new URL(`../src/data/kokugo-vocab/${name}.js`, import.meta.url), 'utf8')
    assert.doesNotMatch(text, /^# 大$/mu, name)
    assert.doesNotMatch(text, /「# 大」/u, name)
  }
  for (const file of ['src/screens/KokugoVocabHome.jsx', 'src/screens/KokugoVocab.jsx', 'src/components/KokugoVocabParts.jsx']) {
    const text = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
    assert.doesNotMatch(text, /3つの段|'univ'/u, file)
  }
})
