// 英語の長文の指示語・代名詞が指す中身（requests/2026-12-16-rule-application-references.json）。
// ②語句の段で、指示語・代名詞を押すと、真下の文脈の意味に「（＝中身）」を足す。
//
// 対象：英語の長文99本（受験長文・ロングリーディング・基礎長文・名作の英語）の全文の、次の語すべて。
//   it its itself they them their theirs themselves this these those that such one ones
//   he him his himself she her hers herself（it’s・they’ll・one’s のような短縮形も入れる）
// 人が1語ずつ前後を読んで決めた台帳 scripts/data/reading-reference-decisions.tsv：
//   id ⇥ 文の番号 ⇥ 語の番号 ⇥ 語 ⇥ 決めたこと ⇥ 英文
//   決めたことは、指す中身（日本語）か「外:理由」（形式主語の it・接続詞や関係詞の that・総称の one など、何かを指さない語）。
//   英文が変わると「読み直し」として止める。
// 使い方：
//   node scripts/reading-references.mjs            表 src/data/reading-references.js を書き直す
//   node scripts/reading-references.mjs --check    台帳と表が今の本文と合うか、決まっていない語がないかを確かめる
//   node scripts/reading-references.mjs --left <ファイル> [--context N]   まだ決まっていない語を、前の N 文（既定 2）と和訳つきで書き出す（読む用）
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { contextGlossTexts } from './reading-context-glosses.mjs'
import { tokenize } from '../src/lib/text.js'

const root = new URL('..', import.meta.url).pathname
export const DECISIONS_PATH = `${root}scripts/data/reading-reference-decisions.tsv`
const OUT_PATH = `${root}src/data/reading-references.js`
const MARK = '// ↓ ここから下は scripts/reading-references.mjs が書く'

export const REFERENCE_WORDS = new Set([
  'it', 'its', 'itself', 'they', 'them', 'their', 'theirs', 'themselves',
  'this', 'these', 'those', 'that', 'such', 'one', 'ones',
  'he', 'him', 'his', 'himself', 'she', 'her', 'hers', 'herself',
])

/** 英語の長文99本の、指示語・代名詞の候補すべて。{ key, id, n, slot, word, en, ja, before } */
export function referenceTargets() {
  const targets = []
  for (const text of contextGlossTexts()) {
    if (text.id.startsWith('writing:')) continue
    text.sentences.forEach((sentence, index) => {
      const words = tokenize(sentence.text).filter((token) => token.word)
      words.forEach((token, slot) => {
        // it’s・they’ll・one’s のような短縮形も、’ の前が指示語・代名詞なら数える。
        if (!REFERENCE_WORDS.has(token.word.split(/['’]/)[0].toLowerCase())) return
        targets.push({
          key: `${text.id}\t${index + 1}\t${slot}`,
          id: text.id,
          n: index + 1,
          slot,
          word: token.word,
          en: sentence.en,
          ja: sentence.ja,
          sentences: text.sentences,
        })
      })
    })
  }
  return targets
}

export function readDecisions() {
  const decisions = new Map()
  if (!existsSync(DECISIONS_PATH)) return decisions
  for (const line of readFileSync(DECISIONS_PATH, 'utf8').split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue
    const [id, n, slot, word, decision, en] = line.split('\t')
    decisions.set(`${id}\t${n}\t${slot}`, { word, decision, en })
  }
  return decisions
}

export function buildReferences() {
  const targets = referenceTargets()
  const decisions = readDecisions()
  const table = {}
  // 何も指さないと決めた語（④文型の二重下線から外す。2026-12-17 requests/2026-12-17-prep-mark-guide-instructor-audit.json）
  const skips = {}
  const left = []
  const stale = []
  const used = new Set()
  for (const target of targets) {
    const decided = decisions.get(target.key)
    if (!decided) {
      left.push(target)
      continue
    }
    used.add(target.key)
    if (decided.en !== target.en || decided.word !== target.word) {
      stale.push(`${target.key.replaceAll('\t', ' ')}：英文が変わった（読み直す）`)
      continue
    }
    if (!decided.decision) {
      stale.push(`${target.key.replaceAll('\t', ' ')}：決めたことが空`)
      continue
    }
    if (decided.decision.startsWith('外:')) {
      if (decided.decision.length < 4) stale.push(`${target.key.replaceAll('\t', ' ')}：外す理由がない`)
      const key = `${target.en}`.toLowerCase().replace(/[^a-z0-9]/g, '')
      skips[key] ??= []
      skips[key].push([Number(target.slot), `${target.word}`.toLowerCase().replace(/[^a-z]/g, '')])
      continue
    }
    table[target.id] ??= {}
    table[target.id][target.n] ??= {}
    table[target.id][target.n][target.slot] = decided.decision
  }
  const unused = [...decisions.keys()].filter((key) => !used.has(key))
  return { targets, table, skips, left, stale, unused, decisions }
}

function render(table, skips = {}) {
  const head = existsSync(OUT_PATH) ? readFileSync(OUT_PATH, 'utf8').split(MARK)[0] : ''
  const lines = Object.entries(table).map(([id, byNumber]) => `  ${JSON.stringify(id)}: ${JSON.stringify(byNumber)},`)
  const skipLines = Object.entries(skips).sort(([a], [b]) => a.localeCompare(b)).map(([key, list]) => `  ${JSON.stringify(key)}: ${JSON.stringify(list)},`)
  return `${head}${MARK}\nexport const READING_REFERENCES = Object.freeze({\n${lines.join('\n')}\n})\n`
    + `// 何も指さないと決めた語（文の英字と数字だけを小文字で並べた鍵 → [空白で区切った語の番号, 語]）。④文型の二重下線から外す\n`
    + `export const READING_REFERENCE_SKIPS = Object.freeze({\n${skipLines.join('\n')}\n})\n`
}

/** 台帳と表の問題の一覧（なければ空）。tests/reference-contents.test.mjs と --check が使う。 */
export function referenceProblems() {
  const built = buildReferences()
  const problems = [...built.stale, ...built.unused.map((key) => `${key.replaceAll('\t', ' ')}：台帳の行が今の本文にない`)]
  if (built.left.length) problems.push(`まだ決まっていない語が ${built.left.length} 件ある`)
  if (!existsSync(OUT_PATH) || readFileSync(OUT_PATH, 'utf8') !== render(built.table, built.skips)) {
    problems.push('src/data/reading-references.js が台帳と合わない（node scripts/reading-references.mjs で書き直す）')
  }
  return { ...built, problems }
}

function main() {
  const args = process.argv.slice(2)
  if (args.includes('--check')) {
    const { problems, targets } = referenceProblems()
    console.log(`候補 ${targets.length} 語`)
    for (const problem of problems.slice(0, 40)) console.log(`✖ ${problem}`)
    process.exitCode = problems.length ? 1 : 0
    return
  }
  const leftAt = args.indexOf('--left')
  if (leftAt >= 0) {
    const out = args[leftAt + 1]
    const contextAt = args.indexOf('--context')
    const context = contextAt >= 0 ? Number(args[contextAt + 1]) : 2
    const { left } = buildReferences()
    const lines = []
    let last = ''
    for (const target of left) {
      const head = `${target.id}\t${target.n}`
      if (head !== last) {
        last = head
        lines.push('')
        for (let k = Math.max(0, target.n - 1 - context); k < target.n - 1; k += 1) lines.push(`#   ${k + 1}. ${target.sentences[k].en}`)
        lines.push(`# ▶ ${target.n}. ${target.en}`)
        lines.push(`#   ${target.ja}`)
      }
      lines.push([target.id, target.n, target.slot, target.word, '', target.en].join('\t'))
    }
    writeFileSync(out, lines.join('\n') + '\n')
    console.log(`まだ決まっていない語 ${left.length} 件を ${out} に書いた`)
    return
  }
  const { table, skips, left, stale } = buildReferences()
  writeFileSync(OUT_PATH, render(table, skips))
  console.log(`表を書いた（決まっていない ${left.length}・読み直し ${stale.length}）`)
}

if (import.meta.url === `file://${process.argv[1]}`) main()
