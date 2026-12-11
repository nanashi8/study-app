#!/usr/bin/env node
// 国語の語彙の高校の段を広げたときの裏づけ（requests/2026-12-11-kokugo-vocab-high-expand.json）。
// 台帳 docs/audits/kokugo-vocab-exam-basis.json の before（広げる前にあった語）に入っていない高校の語は、
// どれも added に裏づけ（exam＝集めた入試の問題文・設問に出た、standard＝入試向けの定番。standard は四字熟語・ことわざだけ）を持つ。
//
//   node scripts/checks/kokugo-vocab-exam-basis.mjs                       … 分野ごとの高校の語の数と、裏づけのない語を出す
//   node scripts/checks/kokugo-vocab-exam-basis.mjs --verify <本文.json>  … exam の語の form が、その試験の本文に本当にあるかを確かめる
//     （本文.json は手元で過去問から取り出した { 試験の id: { text } }。問題そのものは公開しないので、リポジトリには置かない）
import { readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { KOKUGO_VOCAB_ALL_DOMAINS, KOKUGO_VOCAB_DRAFT_BY_DOMAIN } from '../../src/data/kokugo-vocab/index.js'

export const KOKUGO_VOCAB_EXAM_BASIS_PATH = fileURLToPath(new URL('../../docs/audits/kokugo-vocab-exam-basis.json', import.meta.url))
export const STANDARD_ALLOWED = Object.freeze(['yoji', 'kotowaza'])

export function readKokugoVocabExamBasis() {
  return JSON.parse(readFileSync(KOKUGO_VOCAB_EXAM_BASIS_PATH, 'utf8'))
}

/** 分野ごとの高校の語の数・足した語・裏づけのない語・台帳だけにある語・形の誤り。 */
export function kokugoVocabExamBasisStatus(ledger = readKokugoVocabExamBasis()) {
  return Object.fromEntries(KOKUGO_VOCAB_ALL_DOMAINS.map(({ id }) => {
    const items = KOKUGO_VOCAB_DRAFT_BY_DOMAIN[id]
    const before = new Set(ledger.before?.[id] ?? [])
    const added = ledger.added?.[id] ?? {}
    const high = items.filter((item) => item.level === 'hs')
    const newItems = items.filter((item) => !before.has(item.id))
    const problems = []
    for (const item of newItems) {
      const entry = added[item.id]
      if (item.level !== 'hs') problems.push(`${item.id}：広げて足した語は高校の段に入れる`)
      if (!entry) { problems.push(`${item.id}：裏づけがない`); continue }
      if (entry.basis === 'exam') {
        if (!Array.isArray(entry.exams) || !entry.exams.length) problems.push(`${item.id}：試験がない`)
        for (const exam of entry.exams ?? []) if (!ledger.exams?.[exam]) problems.push(`${item.id}：試験 ${exam} が exams にない`)
        if (!entry.form) problems.push(`${item.id}：試験に出た形（form）がない`)
      } else if (entry.basis === 'standard') {
        if (!STANDARD_ALLOWED.includes(id)) problems.push(`${item.id}：定番の裏づけは四字熟語・ことわざだけ`)
      } else {
        problems.push(`${item.id}：basis が exam でも standard でもない`)
      }
    }
    const live = new Set(items.map((item) => item.id))
    const stale = Object.keys(added).filter((itemId) => !live.has(itemId) || before.has(itemId))
    const byBasis = { exam: 0, standard: 0 }
    for (const item of newItems) if (added[item.id]) byBasis[added[item.id].basis] = (byBasis[added[item.id].basis] ?? 0) + 1
    return [id, { high: high.length, added: newItems.length, byBasis, problems, stale }]
  }))
}

/** exam の語の form が、その試験の本文に本当にあるか（手元の本文で確かめる）。 */
export function verifyAgainstCorpus(corpus, ledger = readKokugoVocabExamBasis()) {
  const problems = []
  let checked = 0
  for (const [domain, entries] of Object.entries(ledger.added ?? {})) {
    for (const [itemId, entry] of Object.entries(entries)) {
      if (entry.basis !== 'exam') continue
      for (const exam of entry.exams) {
        checked += 1
        if (!corpus[exam]?.text?.includes(entry.form)) problems.push(`${domain} ${itemId}：「${entry.form}」が ${exam} にない`)
      }
    }
  }
  return { checked, problems }
}

function main() {
  const args = process.argv.slice(2)
  if (args[0] === '--verify') {
    const corpus = JSON.parse(readFileSync(args[1], 'utf8'))
    const { checked, problems } = verifyAgainstCorpus(corpus)
    for (const problem of problems) console.log(`❌ ${problem}`)
    console.log(`${checked}件の出どころを本文で確かめた（合わない ${problems.length}件）`)
    if (problems.length) process.exitCode = 1
    return
  }
  const status = kokugoVocabExamBasisStatus()
  let bad = 0
  for (const [domain, value] of Object.entries(status)) {
    console.log(`${domain}：高校 ${value.high}件・足した語 ${value.added}件（入試 ${value.byBasis.exam ?? 0}・定番 ${value.byBasis.standard ?? 0}）・問題 ${value.problems.length}・台帳だけ ${value.stale.length}`)
    for (const problem of value.problems.slice(0, 20)) console.log(`  ❌ ${problem}`)
    bad += value.problems.length + value.stale.length
  }
  if (bad) process.exitCode = 1
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main()
