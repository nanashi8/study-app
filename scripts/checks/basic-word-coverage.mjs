// 英和辞書で簡単な英単語が引けるか（2026-12-18、requests/2026-12-18-dictionary-basic-word-gaps.json）。
//
// 母集団：依存パッケージ wordlist-english（SCOWL）のよく使う語の第1段（english-words-10）と
// 第2段（english-words-20）の、英小文字だけの語すべて（合わせて 10,713語）。
// どの語も、次のどれかでなければならない。
//   1) 見出し語（ALL_WORDS の word）
//   2) 変化形の台帳から見出し語へ戻れる形（英和辞書の inflectionLookup）
//   3) docs/audits/basic-word-coverage.json に、見出し語にしない理由を書いた語
//      （実在しない切れ端・人名・下品な語・別の見出し語の別つづりなど）
//
//   node scripts/checks/basic-word-coverage.mjs           抜けを数え、抜けがあれば終了コード 1
//   node scripts/checks/basic-word-coverage.mjs --list    抜けの語を1行ずつ出す
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { ALL_WORDS } from '../../src/data/vocab.js'
import { inflectionLookup } from '../../src/lib/dictionary.js'

const root = fileURLToPath(new URL('../../', import.meta.url))
const require = createRequire(`${root}package.json`)

// この依頼で足した見出し語の数（words141.js 以降と、同じつづりの別の語。並びは tests/basic-word-coverage.test.mjs の ADDED_HOMOGRAPHS）。語数に比例する固定値のテストが足して使う。
// 足すたびに実数に書き直す（tests/basic-word-coverage.test.mjs が実際に足した語の数と合うかを確かめる）。
export const ADDED_HEADWORDS = 303 + 269 + 130 + 146 + 129 + 77 + 347

export const BASIC_WORD_TIERS = Object.freeze(['10', '20'])
export const LEDGER_PATH = 'docs/audits/basic-word-coverage.json'

/** 母集団：第1段・第2段の英小文字だけの語（重なりは1つ）。 */
export function basicWordPopulation() {
  const words = new Set()
  for (const tier of BASIC_WORD_TIERS) {
    for (const word of require(`wordlist-english/english-words-${tier}.json`)) {
      if (/^[a-z]+$/.test(word)) words.add(word)
    }
  }
  return [...words].sort()
}

export function readCoverageLedger() {
  return JSON.parse(readFileSync(`${root}${LEDGER_PATH}`, 'utf8'))
}

/** 語ごとの判定。headword / form / ledger / missing。 */
export function coverageOf(word, { heads, ledger }) {
  if (heads.has(word)) return { word, kind: 'headword' }
  const forms = inflectionLookup(word)
  if (forms.length) return { word, kind: 'form', of: forms.map((hit) => hit.head) }
  const entry = ledger.words?.[word]
  if (entry) return { word, kind: 'ledger', entry }
  return { word, kind: 'missing' }
}

export function auditBasicWordCoverage() {
  const ledger = readCoverageLedger()
  const heads = new Set(ALL_WORDS.map((word) => word.word.toLowerCase()))
  const population = basicWordPopulation()
  const rows = population.map((word) => coverageOf(word, { heads, ledger }))
  const problems = []
  const popSet = new Set(population)
  for (const [word, entry] of Object.entries(ledger.words ?? {})) {
    if (!popSet.has(word)) problems.push(`${word}: 母集団にない語が台帳にある`)
    if (heads.has(word)) problems.push(`${word}: 見出し語なのに台帳で外している`)
    if (!['not-a-word', 'name', 'offensive', 'variant', 'abbreviation', 'rare'].includes(entry.kind)) {
      problems.push(`${word}: kind が決まった値でない（${entry.kind}）`)
    }
    if (!String(entry.reason ?? '').trim()) problems.push(`${word}: 外す理由がない`)
    if (entry.kind === 'variant' && !heads.has(String(entry.of ?? ''))) {
      problems.push(`${word}: 別つづりの元の見出し語 ${entry.of} がない`)
    }
  }
  const counts = rows.reduce((acc, row) => ({ ...acc, [row.kind]: (acc[row.kind] ?? 0) + 1 }), {})
  return { population: population.length, rows, counts, problems }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = auditBasicWordCoverage()
  const missing = result.rows.filter((row) => row.kind === 'missing')
  if (process.argv.includes('--list')) {
    for (const row of missing) console.log(row.word)
  } else {
    console.log(
      `簡単な英単語の母集団 ${result.population}語：見出し語 ${result.counts.headword ?? 0}・変化形 ${result.counts.form ?? 0}・理由つきで外した ${result.counts.ledger ?? 0}・抜け ${missing.length}`,
    )
    for (const problem of result.problems) console.log(`❌ ${problem}`)
    if (missing.length) console.log(`❌ 英和辞書で引けない語 ${missing.length}語（--list で一覧）`)
  }
  if (missing.length || result.problems.length) process.exitCode = 1
}
