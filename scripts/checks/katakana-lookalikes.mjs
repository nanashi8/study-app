#!/usr/bin/env node
// これまでの2つの洗い出しから漏れた、似て見える語の組（requests/2026-12-15-katakana-lookalike-gaps.json）。
// deliberately と delivery（デリバリー）が、どちらの洗い出しにも入っていなかった。
//  - 形の似た語（scripts/checks/lookalike-forms.mjs）は、頭の同じ部分から de- などの接頭辞の形を除くと4文字未満になる組を拾わない（deli）。
//  - つづり注意（scripts/checks/confusables-survey.mjs）は1字・2字違いと同じ発音だけで、日本人がカタカナで同じに読む
//    b と v、l と r の違いを見ない（deliber と deliver）。
// 母集団: 全見出し語（自作の単語を除く）の組のうち、つづりを小文字にして v→b・l→r・重ね字を1字にした形で、
// 頭が5文字以上同じで、短い方の語のほぼ全部（残り1文字以内）が頭に入る組。同じつづりの見出し語どうし、
// 同じ語の形のまとまり（word-forms.js）、つづり注意の洗い出しの母集団、形の似た語の母集団の組は除く。
// 決め方: 取り違えやすい組は src/data/spelling-confusables.js の SPELLING_CONFUSABLE_PAIRS に載せて
// 語源のつながりを src/data/lookalike-confusables.js に書き、載せない組は docs/audits/katakana-lookalike-survey.json の
// reviewed に理由の略号（つづり注意の洗い出しと同じ CONFUSABLE_SKIP_REASONS）を書く。
import { readFileSync } from 'node:fs'
import { ALL_WORDS } from '../../src/data/vocab.js'
import { WORD_FORM_GROUPS } from '../../src/data/word-forms.js'
import { SPELLING_CONFUSABLE_PAIRS } from '../../src/data/spelling-confusables.js'
import { CONFUSABLE_SKIP_REASONS, confusableSurveyPairs } from './confusables-survey.mjs'
import { lookalikeFormPairs } from './lookalike-forms.mjs'

export const KATAKANA_LOOKALIKE_SURVEY_PATH = new URL('../../docs/audits/katakana-lookalike-survey.json', import.meta.url)

const pairKey = (a, b) => [String(a), String(b)].sort().join('|')

/** カタカナで読むときの形: v→b・l→r・重ね字を1字に。 */
export const katakanaShape = (spelling) => String(spelling).toLowerCase().replace(/[^a-z]/g, '')
  .replace(/v/g, 'b').replace(/l/g, 'r').replace(/(.)\1/g, '$1')

const commonHead = (a, b) => {
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1
  return i
}

/** 母集団の組（"idA|idB" の Set）。 */
export function katakanaLookalikePairs(words = ALL_WORDS) {
  const pool = words.filter((word) => word?.id && !word.custom)
  const spellingOf = new Map(pool.map((word) => [word.id, String(word.word).toLowerCase()]))
  const groups = new Map()
  for (const group of WORD_FORM_GROUPS) for (const id of group) {
    if (!groups.has(id)) groups.set(id, [])
    groups.get(id).push(group)
  }
  const sameGroup = (a, b) => (groups.get(a) ?? []).some((group) => group.includes(b))
  const formPairs = lookalikeFormPairs(words)
  const surveyed = confusableSurveyPairs()
  const shaped = pool.map((word) => [word.id, katakanaShape(spellingOf.get(word.id))]).sort((x, y) => (x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0))
  const pairs = new Set()
  for (let i = 0; i < shaped.length; i += 1) {
    for (let j = i + 1; j < shaped.length; j += 1) {
      const [a, x] = shaped[i]
      const [b, y] = shaped[j]
      const head = commonHead(x, y)
      if (head < 5) break
      if (head < Math.min(x.length, y.length) - 1) continue
      const [p, q] = [spellingOf.get(a), spellingOf.get(b)]
      if (p === q || sameGroup(a, b) || formPairs.has(pairKey(a, b)) || surveyed.has(pairKey(p, q))) continue
      pairs.add(pairKey(a, b))
    }
  }
  return pairs
}

export function readKatakanaLookalikeSurvey() {
  try {
    return JSON.parse(readFileSync(KATAKANA_LOOKALIKE_SURVEY_PATH, 'utf8'))
  } catch {
    return { reviewed: {} }
  }
}

/** 決めていない組・古い理由・略号ちがい。 */
export function katakanaLookalikeGaps({ pairs = katakanaLookalikePairs(), survey = readKatakanaLookalikeSurvey() } = {}) {
  const reviewed = survey.reviewed ?? {}
  const listed = new Set(SPELLING_CONFUSABLE_PAIRS.map(([a, b]) => pairKey(a, b)))
  return {
    pairs: pairs.size,
    listed: [...pairs].filter((key) => listed.has(key)).length,
    skipped: [...pairs].filter((key) => !listed.has(key) && reviewed[key]).length,
    undecided: [...pairs].filter((key) => !listed.has(key) && !reviewed[key]),
    stale: Object.keys(reviewed).filter((key) => !pairs.has(key) || listed.has(key)),
    badCodes: Object.entries(reviewed).filter(([, code]) => !CONFUSABLE_SKIP_REASONS[code]).map(([key]) => key),
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv.includes('--list')) {
    for (const key of katakanaLookalikePairs()) console.log(key)
  } else {
    const gaps = katakanaLookalikeGaps()
    console.log(`カタカナで似て見える組: ${gaps.pairs}組（載せた ${gaps.listed}・載せない ${gaps.skipped}・未決 ${gaps.undecided.length}）`)
    for (const key of gaps.undecided.slice(0, 20)) console.log(`  未決 ${key}`)
    for (const key of gaps.stale) console.log(`  古い理由 ${key}`)
    for (const key of gaps.badCodes) console.log(`  略号ちがい ${key}`)
    if (gaps.undecided.length || gaps.stale.length || gaps.badCodes.length) process.exitCode = 1
  }
}
