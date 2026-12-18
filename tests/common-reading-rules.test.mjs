import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { READING_RULES } from '../src/data/reading-rules.js'
import { GENDAI_RULES } from '../src/data/gendai/rules.js'
import { fingerprintsOf } from '../scripts/checks/gendai-reading.mjs'
import { DOC_PATH, renderDoc } from '../scripts/common-reading-rules-doc.mjs'

// 英語の長文と現代文の共通の読解ルールの体系（requests/2026-12-19-common-reading-rules.json）。
const system = JSON.parse(readFileSync(new URL('../docs/audits/common-reading-rules.json', import.meta.url), 'utf8'))
const check = JSON.parse(readFileSync(new URL('../docs/audits/common-reading-rules-source-check.json', import.meta.url), 'utf8'))
const englishSheet = JSON.parse(readFileSync(new URL('../docs/audits/common-reading-rules-english-sheet-fingerprints.json', import.meta.url), 'utf8'))
const gendaiSheet = JSON.parse(readFileSync(new URL('../docs/audits/gendai-sheet-map.json', import.meta.url), 'utf8'))
const marksPage = readFileSync(new URL('../docs/reading-marks-proposal.html', import.meta.url), 'utf8')

const appIds = [...READING_RULES.map((rule) => `en:${rule.id}`), ...GENDAI_RULES.map((rule) => `ja:${rule.id}`)]
const sourceIds = new Set(system.sources.map((source) => source.id))
const strings = (value, out = []) => {
  if (typeof value === 'string') out.push(value)
  else if (value && typeof value === 'object') for (const item of Object.values(value)) strings(item, out)
  return out
}

test('今のアプリの65ルールが、どれか1つの共通ルールにちょうど1回入る', () => {
  assert.equal(appIds.length, 65)
  const placed = system.rules.flatMap((rule) => [...rule.en.map((id) => `en:${id}`), ...rule.ja.map((id) => `ja:${id}`)])
  assert.deepEqual([...placed].sort(), [...appIds].sort())
})

test('共通ルールは全欄を持ち、出どころ・段階・目印が実在する', () => {
  const phases = new Set(system.phases.map((phase) => phase.id))
  const marks = new Set(system.marks.kinds.map((kind) => kind.id))
  assert.equal(system.rules.length, 23)
  for (const rule of system.rules) {
    assert.ok(phases.has(rule.phase), rule.id)
    for (const key of ['title', 'short', 'difference', 'caution']) assert.ok(rule[key]?.length > 5, `${rule.id} ${key}`)
    assert.equal(rule.steps.length, 3, rule.id)
    assert.ok(rule.exampleEn.en && rule.exampleEn.ja && rule.exampleJa.text && rule.exampleJa.reading, rule.id)
    for (const id of rule.sources) assert.ok(sourceIds.has(id), `${rule.id} ${id}`)
    for (const id of rule.marks) assert.ok(marks.has(id), `${rule.id} ${id}`)
  }
})

test('片方の言語にしかなかった13件は、もう片方の言語での出どころを持つ', () => {
  const oneSided = system.rules.filter((rule) => !rule.en.length || !rule.ja.length).map((rule) => rule.id)
  assert.equal(oneSided.length, 13)
  assert.deepEqual(system.oneSidedSearch.items.map((item) => item.rule).sort(), [...oneSided].sort())
  for (const item of system.oneSidedSearch.items) {
    const rule = system.rules.find((entry) => entry.id === item.rule)
    assert.equal(rule[item.missingIn].length, 0, item.rule)
    assert.equal(item.found, true, item.rule)
    assert.ok(item.sources.length && item.sources.every((id) => sourceIds.has(id)), item.rule)
  }
})

test('誤りの選択肢の型は、型ごとに出どころを持つ', () => {
  assert.equal(system.distractorTypes.types.length, 11)
  for (const type of system.distractorTypes.types) {
    assert.ok(type.sources.length >= 1 && type.sources.every((id) => sourceIds.has(id)), type.id)
    assert.ok(type.enExample && type.jaExample, type.id)
  }
})

test('もとの表の全132行と、アプリの全65ルールを照らした', () => {
  assert.deepEqual(check.englishSheet.map((row) => row.row), Array.from({ length: 98 }, (_, index) => `B${index + 1}`))
  assert.deepEqual(check.gendaiSheet.map((row) => row.row), Array.from({ length: 34 }, (_, index) => `C${index + 2}`))
  for (const row of [...check.englishSheet, ...check.gendaiSheet]) {
    assert.ok(['reflected', 'partial', 'not-in-app'].includes(row.status), row.row)
    assert.ok(row.summary.length > 4, row.row)
    if (row.status !== 'not-in-app') assert.ok(row.rules.length, row.row)
  }
  assert.deepEqual(check.appRules.map((rule) => `${rule.lang}:${rule.id}`).sort(), [...appIds].sort())
  const verdicts = new Set(['from-sheet', 'from-sheet-widened', 'from-sheet-narrowed', 'partly-from-sheet', 'not-in-sheet-labeled-sheet', 'not-in-sheet-labeled-added', 'from-sheet-labeled-added'])
  for (const rule of check.appRules) assert.ok(verdicts.has(rule.verdict), rule.id)
  // 一人歩きと決めた3件（表にないのに「表から」の印）
  assert.deepEqual(check.appRules.filter((rule) => rule.verdict === 'not-in-sheet-labeled-sheet').map((rule) => rule.id).sort(), ['cause-result', 'contrast-concession', 'logic-connectors'])
})

test('新しく書いた文は、今のルールの文とも表の文とも10文字の並びが重ならない', () => {
  const oldPieces = new Set()
  for (const rule of [...READING_RULES, ...GENDAI_RULES]) {
    for (const text of strings({ t: rule.title, s: rule.short, g: rule.signal, st: rule.steps, ex: rule.example, c: rule.caution })) {
      for (const { piece } of fingerprintsOf(text, 10)) oldPieces.add(piece)
    }
  }
  // 英語の合図の語そのもの（語の名前）は表現ではないので外す
  const signalWord = (piece) => /^[a-z]+$/i.test(piece) && ['forexample', 'forinstance', 'suchas'].some((word) => word.includes(piece.toLowerCase()))
  const sheet = new Set([...englishSheet.fingerprints, ...gendaiSheet.fingerprints])
  const mine = [
    system.principle.text,
    ...system.rules.flatMap((rule) => strings({ t: rule.title, s: rule.short, st: rule.steps, a: rule.exampleEn, b: rule.exampleJa, d: rule.difference, c: rule.caution })),
    ...system.distractorTypes.types.flatMap((type) => strings(type)),
    ...check.englishSheet.map((row) => row.summary),
  ]
  assert.ok(mine.length > 200)
  const hits = []
  for (const text of mine) {
    for (const { piece, hash } of fingerprintsOf(text, 10)) {
      if (oldPieces.has(piece) && !signalWord(piece)) hits.push(`今のルール：${piece}`)
      if (sheet.has(hash)) hits.push(`表：${piece}`)
    }
  }
  assert.deepEqual(hits, [])
})

test('目印の案は18種類すべてに案A・案Bの図形がある', () => {
  assert.equal(system.marks.kinds.length, 18)
  for (const kind of system.marks.kinds) {
    assert.ok(marksPage.includes(`'${kind.id}', '`), `${kind.id} の例がない`)
    assert.ok(marksPage.includes(`  ${kind.id}A: (`) && marksPage.includes(`  ${kind.id}B: (`), `${kind.id} の図形がない`)
    assert.ok(kind.a && kind.b, kind.id)
  }
})

test('文書 docs/common-reading-rules.md は JSON から書き出したものと同じ', () => {
  assert.equal(readFileSync(DOC_PATH, 'utf8'), renderDoc())
})
