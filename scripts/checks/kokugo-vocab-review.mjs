#!/usr/bin/env node
// 国語の語彙の全件を1件ずつ読んだ記録（requests/2026-12-11-kokugo-vocab-quiz.json の all-items-reviewed）。
// 読む観点：正解が1つに決まる・誤りの選択肢が本当に誤り（同じ語・同じ意味・正しい書き方や読みでない）・
// 読みと意味が正しい・例文が意味どおりに使っている・学習者が読める日本語。
//
//   node scripts/checks/kokugo-vocab-review.mjs                      … 全分野の読んだ記録が今の中身と合うかを出す
//   node scripts/checks/kokugo-vocab-review.mjs --sheet <分野> [--from N] [--to M] … 読むための一覧（番号つき）を出す
//   node scripts/checks/kokugo-vocab-review.mjs --stamp <分野>      … 読み終えた分野の今の中身の指紋を記録する（読まずに押さない）
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  KOKUGO_VOCAB_ALL_DOMAINS,
  KOKUGO_VOCAB_DRAFT_BY_DOMAIN,
  kokugoVocabQuestionOf,
  plainSentence,
} from '../../src/data/kokugo-vocab/index.js'
import { stop } from '../stop.mjs'

export const KOKUGO_VOCAB_REVIEW_PATH = fileURLToPath(new URL('../../docs/audits/kokugo-vocab-review.json', import.meta.url))

/** 1項目の指紋。画面に出る欄と、テストの選択肢・説明をすべて含む。 */
export function kokugoVocabFingerprint(item) {
  const question = kokugoVocabQuestionOf(item)
  const body = JSON.stringify({ item, choices: question.choices, notes: question.notes })
  return createHash('sha256').update(body).digest('hex').slice(0, 16)
}

export function readKokugoVocabReview() {
  try {
    return JSON.parse(readFileSync(KOKUGO_VOCAB_REVIEW_PATH, 'utf8'))
  } catch {
    return { readMe: '', domains: {} }
  }
}

/** 分野ごとの、読んでいない（記録がない・中身が変わった）項目と、もうない項目。 */
export function kokugoVocabReviewStatus(ledger = readKokugoVocabReview()) {
  return Object.fromEntries(KOKUGO_VOCAB_ALL_DOMAINS.map(({ id }) => {
    const items = KOKUGO_VOCAB_DRAFT_BY_DOMAIN[id]
    const stamped = ledger.domains?.[id]?.items ?? {}
    const unreviewed = items.filter((item) => stamped[item.id] !== kokugoVocabFingerprint(item)).map((item) => item.id)
    const live = new Set(items.map((item) => item.id))
    const stale = Object.keys(stamped).filter((itemId) => !live.has(itemId))
    return [id, { total: items.length, reviewed: items.length - unreviewed.length, unreviewed, stale }]
  }))
}

function sheet(domain, from, to) {
  const items = KOKUGO_VOCAB_DRAFT_BY_DOMAIN[domain]
  if (!items) stop(1)
  items.slice(from - 1, to).forEach((item, offset) => {
    const question = kokugoVocabQuestionOf(item)
    console.log(`#${from + offset} [${item.level}] ${item.title}（${item.yomi || '-'}）${item.kindLabel ? ` ${item.kindLabel}` : ''}`)
    console.log(`  意味: ${item.meaning}`)
    console.log(`  例文: ${plainSentence(item.sentence)}`)
    if (item.note) console.log(`  補足: ${item.note}`)
    if (item.synonyms?.length) console.log(`  似た意味: ${item.synonyms.join('、')}`)
    if (item.antonyms?.length) console.log(`  反対の意味: ${item.antonyms.join('、')}`)
    for (const choice of question.choices) {
      console.log(`  ${choice === question.answer ? '○' : '×'} ${choice} … ${question.notes[choice]}`)
    }
  })
}

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
  const args = process.argv.slice(2)
  const valueOf = (flag) => {
    const at = args.indexOf(flag)
    return at >= 0 ? args[at + 1] : null
  }
  if (args.includes('--sheet')) {
    sheet(valueOf('--sheet'), Number(valueOf('--from') ?? 1), Number(valueOf('--to') ?? 100000))
  } else if (args.includes('--stamp')) {
    const domain = valueOf('--stamp')
    const items = KOKUGO_VOCAB_DRAFT_BY_DOMAIN[domain]
    if (!items) {
      console.log(`分野「${domain}」がありません`)
      stop(1)
    }
    const ledger = readKokugoVocabReview()
    ledger.readMe = '国語の語彙の全件を1件ずつ読んだ記録。中身（見出し・読み・意味・例文・補足・選択肢と説明）を変えたら読み直して --stamp する。scripts/checks/kokugo-vocab-review.mjs'
    ledger.domains = ledger.domains ?? {}
    ledger.domains[domain] = {
      reviewedAt: new Date().toISOString().slice(0, 10),
      count: items.length,
      items: Object.fromEntries(items.map((item) => [item.id, kokugoVocabFingerprint(item)])),
    }
    writeFileSync(KOKUGO_VOCAB_REVIEW_PATH, `${JSON.stringify(ledger, null, 2)}\n`)
    console.log(`${domain}: ${items.length}件の指紋を記録した`)
  } else {
    for (const [domain, status] of Object.entries(kokugoVocabReviewStatus())) {
      console.log(`${domain}: ${status.reviewed}/${status.total} 読み済み${status.stale.length ? `・もうない記録 ${status.stale.length}件` : ''}`)
    }
  }
}
