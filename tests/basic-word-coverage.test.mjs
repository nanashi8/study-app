// 英和辞書で簡単な英単語が引けるか（requests/2026-12-18-dictionary-basic-word-gaps.json）。
// 母集団は wordlist-english の第1段・第2段（scripts/checks/basic-word-coverage.mjs）。
// 依頼を閉じるまでは、外した語の台帳の誤りと、足した見出し語の数（ADDED_HEADWORDS）が実際と合うかを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_WORDS } from '../src/data/vocab.js'
import { inflectionLookup, searchDictionary } from '../src/lib/dictionary.js'
import { ADDED_HEADWORDS, auditBasicWordCoverage, basicWordPopulation } from '../scripts/checks/basic-word-coverage.mjs'
import { readdirSync } from 'node:fs'

test('母集団は第1段・第2段の英小文字だけの語 10,713語で、外した語の台帳に誤りがない', () => {
  assert.equal(basicWordPopulation().length, 10713)
  const result = auditBasicWordCoverage()
  assert.deepEqual(result.problems, [])
})

// この依頼で足した単語ファイル（words141.js 以降）と、同じつづりの別の語。
const ADDED_FILES = readdirSync(new URL('../src/data/', import.meta.url)).filter((name) => /^words(\d+)\.js$/.test(name) && Number(name.match(/\d+/)[0]) >= 141)
const ADDED_HOMOGRAPHS = ['bat_2', 'cricket_2', 'mine_2', 'pop_2', 'tire_2', 'yard_2']

test('ADDED_HEADWORDS は、この依頼で足した見出し語（words141.js 以降と同じつづりの別の語）の数', async () => {
  const added = []
  for (const name of ADDED_FILES) for (const word of Object.values(await import(`../src/data/${name}`))[0]) added.push(word.id)
  const homographs = ADDED_HOMOGRAPHS
  for (const id of homographs) assert.ok(ALL_WORDS.some((word) => word.id === id), id)
  assert.equal(new Set(added).size, added.length)
  assert.equal(added.length + homographs.length, ADDED_HEADWORDS)
})

test('band を英和辞書で引くと band がいちばん上に出て、booked は book の過去形として引ける', () => {
  assert.equal(searchDictionary('band')[0]?.id, 'word:band')
  assert.ok(inflectionLookup('booked').some((hit) => hit.wordId === 'book'))
  assert.ok(inflectionLookup('bands').some((hit) => hit.wordId === 'band'))
  assert.ok(inflectionLookup('badly').length === 0 && searchDictionary('badly')[0]?.id === 'word:badly')
})
