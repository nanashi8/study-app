// ④文型の飛び飛びの V の台帳（requests/2026-12-16-svoc-split-verb-arc.json）。
// 利用者「文型画面で飛び飛びのVを曲線で繋げないか？」
// 構造台帳を持つ全文（長文・基礎長文・名作の英語・英作文の問題文）の、同じ節で続く V の組を全件書き出し、
// つなぐ（曲線を描く）・つながない（別の動詞・別の節）とその理由を docs/audits/svoc-split-verb-arcs.json に残す。
// 決め方は src/lib/nested-role-layout.js の verbPairDecisions。構造台帳や決め方が変わると、台帳と食い違って
// tests/svoc-split-verb-arc.test.mjs が止める。変わった組を読んで決め方が正しいと確かめてから、この道具で書き直す。
//   node scripts/svoc-split-verb-arcs.mjs          台帳を書き直す
//   node scripts/svoc-split-verb-arcs.mjs --check  台帳が今の構造台帳と合うか確かめる（合わなければ終了コード1）
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseSentenceStructure } from '../src/lib/reading-sentence-structure.js'
import { nestedWordLevels, verbPairDecisions } from '../src/lib/nested-role-layout.js'
import { READING_SENTENCE_STRUCTURES } from '../src/data/reading-structures/index.js'
import { LITERATURE_SENTENCE_STRUCTURES } from '../src/data/literature-structures/index.js'
import { BASIC_READING_STRUCTURES } from '../src/data/basic-reading/structures/index.js'
import { WRITING_EXAM_READING } from '../src/data/writing-exam-reading/index.js'

export const LEDGER_PATH = fileURLToPath(new URL('../docs/audits/svoc-split-verb-arcs.json', import.meta.url))

export const REASON_TEXT = Object.freeze({
  split: 'つなぐ：前の V が助動詞・be・have・do・not だけで、間は同じ節の M・主語・挿入文だけ',
  'split-reviewed': 'つなぐ：決め方では外れるが、読んで1つの動詞と決めた組',
  between: 'つながない：間に 接・O・C など M・主語でない要素がある（別の動詞、または意味の終わった V）',
  'main-verb': 'つながない：前の V に本動詞がある、または to で始まる（別の動詞）',
  outside: 'つながない：間の語が同じ節の要素に入らない（別の節）',
  'two-subjects': 'つながない：主語が2つある（別の節）',
})

// 構造台帳の全文の記法 [文の鍵, 記法]。文の鍵は 長文・作品の id と文の番号（1から）。
export function structureMarkups() {
  const out = []
  const add = (id, list) => list.forEach((entry, index) => {
    const markup = typeof entry === 'string' ? entry : entry?.markup ?? entry?.st ?? null
    if (typeof markup === 'string' && markup) out.push([`${id}#${index + 1}`, markup])
  })
  for (const source of [READING_SENTENCE_STRUCTURES, LITERATURE_SENTENCE_STRUCTURES, BASIC_READING_STRUCTURES, WRITING_EXAM_READING]) {
    for (const [id, list] of Object.entries(source)) add(id, list)
  }
  return out
}

// 全組の判定 [{ sentence, from, between, to, reason, link }]。
export function splitVerbSurvey() {
  const pairs = []
  let sentences = 0
  for (const [sentence, markup] of structureMarkups()) {
    const { root, error } = parseSentenceStructure(markup)
    if (error) continue
    sentences += 1
    for (const pair of verbPairDecisions(nestedWordLevels({ root }))) {
      pairs.push({ sentence, from: pair.fromText, between: pair.betweenText, to: pair.toText, reason: pair.reason, link: pair.link })
    }
  }
  return { sentences, pairs }
}

export function ledgerFromSurvey({ sentences, pairs }) {
  const counts = {}
  for (const pair of pairs) counts[pair.reason] = (counts[pair.reason] ?? 0) + 1
  return {
    request: 'requests/2026-12-16-svoc-split-verb-arc.json',
    note: '④文型で同じ節に続く V の組の全件。link が true の組は、前の V の線から後ろの V の線へ曲線を描く。決め方は src/lib/nested-role-layout.js の verbPairDecisions、書き直しは node scripts/svoc-split-verb-arcs.mjs。',
    reasons: REASON_TEXT,
    sentences,
    total: pairs.length,
    linked: pairs.filter((pair) => pair.link).length,
    counts,
    pairs,
  }
}

const main = () => {
  const ledger = ledgerFromSurvey(splitVerbSurvey())
  const text = `${JSON.stringify(ledger, null, 2)}\n`
  if (process.argv.includes('--check')) {
    let current = ''
    try {
      current = readFileSync(LEDGER_PATH, 'utf8')
    } catch {
      current = ''
    }
    if (current !== text) {
      console.error('❌ 飛び飛びの V の台帳が構造台帳と合いません。変わった組を読んで node scripts/svoc-split-verb-arcs.mjs で書き直してください')
      process.exitCode = 1
      return
    }
    console.log(`✅ 飛び飛びの V の台帳：${ledger.sentences}文・${ledger.total}組（つなぐ ${ledger.linked}組）`)
    return
  }
  writeFileSync(LEDGER_PATH, text)
  console.log(`飛び飛びの V の台帳を書きました：${ledger.sentences}文・${ledger.total}組（つなぐ ${ledger.linked}組）`, ledger.counts)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
