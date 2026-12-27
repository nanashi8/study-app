// 国語辞書の依頼（requests/2026-12-12-kokugo-dictionary.json）のデータを全件で確かめる。
// ・抽象語句に「パラダイム」がある（依頼の問い）。
// ・国語アプリの全教材の全項目が辞書の見出しになり、見出し・読みで引くと最上位、意味でも当たる。
// ・全見出しに意味を含む詳しい欄と、その項目を学ぶ行き先がある。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { KOKUGO_VOCAB } from '../src/data/kokugo-vocab/index.js'
import { KOTEN_WORDS } from '../src/data/koten.js'
import { KOTEN_GRAMMAR } from '../src/data/koten-grammar.js'
import { KOTEN_CULTURE } from '../src/data/koten-culture.js'
import { KOTEN_INTERPRETATIONS } from '../src/data/koten-interpretations.js'
import { KANBUN_VOCAB } from '../src/data/kanbun-vocab.js'
import { KANBUN_GRAMMAR } from '../src/data/kanbun-grammar.js'
import { KANBUN_CULTURE } from '../src/data/kanbun-culture.js'
import { KANBUN_KUNDOKU_EXERCISES } from '../src/data/kanbun-kundoku.js'
import { KANBUN_READINGS } from '../src/data/kanbun-readings.js'
import { GENDAI_PASSAGES, GENDAI_RULES } from '../src/data/gendai/index.js'
import { NOTEBOOK_DOMAIN_BY_ID } from '../src/lib/learningNotebook.js'
import { wordBookCanStudy } from '../src/lib/wordBookLaunch.js'
import {
  KOKUGO_DICTIONARY_BY_ID,
  KOKUGO_DICTIONARY_COUNTS,
  KOKUGO_DICTIONARY_ENTRIES,
  kokugoEntryTarget,
  kokugoMatchRank,
  normalizeKokugoQuery,
  searchKokugoDictionary,
} from '../src/lib/kokugoDictionary.js'

// 母集団：国語アプリの教材ごとの全項目。
const SOURCES = [
  ...KOKUGO_VOCAB.map((item) => `${item.domain}:${item.id}`),
  ...KOTEN_WORDS.map((item) => `kotenWord:${item.id}`),
  ...KOTEN_GRAMMAR.map((item) => `kotenGrammar:${item.id}`),
  ...KOTEN_CULTURE.map((item) => `kotenCulture:${item.id}`),
  ...KOTEN_INTERPRETATIONS.map((item) => `kotenInterpretation:${item.id}`),
  ...KANBUN_VOCAB.map((item) => `kanbunVocab:${item.id}`),
  ...KANBUN_GRAMMAR.map((item) => `kanbunGrammar:${item.id}`),
  ...KANBUN_CULTURE.map((item) => `kanbunCulture:${item.id}`),
  ...KANBUN_KUNDOKU_EXERCISES.map((item) => `kanbunKundoku:${item.id}`),
  ...KANBUN_READINGS.map((item) => `kanbunReading:${item.id}`),
  ...GENDAI_RULES.map((item) => `gendaiRule:${item.id}`),
  ...GENDAI_PASSAGES.map((item) => `gendaiPassage:${item.id}`),
]

test('抽象語句に「パラダイム」があり、国語辞書で引ける', () => {
  const paradigm = KOKUGO_VOCAB.find((item) => item.domain === 'abstract' && item.title === 'パラダイム')
  assert.ok(paradigm, '抽象語句にパラダイムがない')
  assert.match(paradigm.meaning, /枠組み/)
  const hits = searchKokugoDictionary('ぱらだいむ')
  assert.equal(hits[0]?.id, `abstract:${paradigm.id}`)
})

test('国語アプリの12教材の全項目が、1件ずつ辞書の見出しになる', () => {
  assert.equal(new Set(SOURCES).size, SOURCES.length)
  assert.equal(KOKUGO_DICTIONARY_ENTRIES.length, SOURCES.length)
  const missing = SOURCES.filter((id) => !KOKUGO_DICTIONARY_BY_ID[id])
  assert.deepEqual(missing, [])
  assert.equal(KOKUGO_DICTIONARY_COUNTS.all, SOURCES.length)
  assert.equal(
    KOKUGO_DICTIONARY_COUNTS.vocab + KOKUGO_DICTIONARY_COUNTS.koten + KOKUGO_DICTIONARY_COUNTS.kanbun + KOKUGO_DICTIONARY_COUNTS.gendai,
    SOURCES.length,
  )
})

test('全見出しが、見出し・読みで引くと最上位（完全一致）に当たり、意味の言葉でも当たる', () => {
  const failures = []
  for (const entry of KOKUGO_DICTIONARY_ENTRIES) {
    if (kokugoMatchRank(entry, normalizeKokugoQuery(entry.head)) !== 0) failures.push(`${entry.id} 見出し`)
    if (entry.reading && kokugoMatchRank(entry, normalizeKokugoQuery(entry.reading)) !== 0) failures.push(`${entry.id} 読み`)
    const rank = kokugoMatchRank(entry, normalizeKokugoQuery(entry.meaning))
    if (rank < 0 || rank > 3) failures.push(`${entry.id} 意味`)
  }
  assert.deepEqual(failures.slice(0, 20), [], `${failures.length}件`)
})

test('引いた結果は一致の強い順で、見出しと同じものが先頭にまとまる', () => {
  for (const word of ['謙虚', 'けんきょ', 'あはれなり', '子', 'かんなくず']) {
    const query = normalizeKokugoQuery(word)
    const ranks = searchKokugoDictionary(word).map((entry) => kokugoMatchRank(entry, query))
    assert.ok(ranks.length > 0, word)
    assert.equal(ranks[0], 0, word)
    assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b), word)
  }
  assert.deepEqual(searchKokugoDictionary(''), [])
})

test('全見出しに、意味を含む詳しい欄と、その項目を学ぶ行き先がある', () => {
  const routes = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  const failures = []
  for (const entry of KOKUGO_DICTIONARY_ENTRIES) {
    if (!entry.head || !entry.meaning) failures.push(`${entry.id} 見出しか意味が空`)
    if (!entry.fields.length || entry.fields.some((item) => !item.label || !item.text)) failures.push(`${entry.id} 欄が空`)
    const text = entry.fields.map((item) => item.text).join('\n')
    // 意味（答え）は欄のどこかに出る（現代文の本文は種類とあらすじを並べる）。
    const meaningParts = entry.type === 'gendaiPassage' ? [entry.meaning.split('。')[0]] : [entry.meaning.split('・')[0]]
    if (!meaningParts.every((part) => text.includes(part))) failures.push(`${entry.id} 欄に意味がない`)
    for (const mode of ['study', 'quiz']) {
      const target = kokugoEntryTarget(entry, mode, { screen: 'kokugoDictionary', params: {} })
      if (!target?.screen || !routes.includes(`  ${target.screen}: `)) failures.push(`${entry.id} ${mode} の行き先がない`)
    }
    if (entry.notebook) {
      if (!NOTEBOOK_DOMAIN_BY_ID[entry.notebook]) failures.push(`${entry.id} 単語帳の教材がない`)
      const study = kokugoEntryTarget(entry, 'study', null)
      if (wordBookCanStudy(entry.notebook) && !/Study$/.test(study.screen)) failures.push(`${entry.id} 暗記の画面でない`)
      if (!study.params.ids?.includes(entry.itemId)) failures.push(`${entry.id} 行き先にこの項目がない`)
    } else if (!['gendaiRule', 'gendaiPassage'].includes(entry.type) || !entry.targetLabel) {
      failures.push(`${entry.id} 単語帳にも現代文の行き先にもならない`)
    }
  }
  assert.deepEqual(failures.slice(0, 20), [], `${failures.length}件`)
})

test('国語アプリのホームとメニューから国語辞書を開ける', () => {
  const home = readFileSync(new URL('../src/screens/KokugoHome.jsx', import.meta.url), 'utf8')
  assert.match(home, /navigate\('kokugoDictionary'\)/)
  const menu = readFileSync(new URL('../src/lib/appMenu.js', import.meta.url), 'utf8')
  assert.match(menu, /screenItem\('kokugoDictionary', '国語辞書'/)
})
