// 文法の「なぜ」の説明を、解説・参考書・英作文・ディクテーションに結び付ける道具。
//   node scripts/grammar-whys.mjs            … 抜け・まちがい・読んだ記録との食い違いを確かめる
//   node scripts/grammar-whys.mjs --write    … 表（scripts/data/grammar-why-links.tsv）から links.js を作る
//   node scripts/grammar-whys.mjs --stamp    … 読み合わせたあとに、読んだ記録（指紋）を押し直す
//   node scripts/grammar-whys.mjs --list <単元か種類> … 解説と説明を並べて出す（読み合わせ用）
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { GRAMMAR_PRACTICE } from '../src/data/grammar.js'
import { GRAMMAR_REFERENCE_UNITS } from '../src/data/grammar-reference/index.js'
import { GRAMMAR_STRAND_REFERENCES } from '../src/data/grammar-reference/strands.js'
import { WRITING_GRAMMAR } from '../src/data/writing.js'
import { DICTATION_ITEMS } from '../src/data/dictation.js'
import { dictationExplanationFor } from '../src/data/dictation-explanations.js'
import { grammarRuleExplanationFor } from '../src/lib/grammarQuestionExplanations.js'
import { grammarWhyTextKey } from '../src/lib/grammarWhyKey.js'

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url))
const TABLE = path('./data/grammar-why-links.tsv')
const LINKS = path('../src/data/grammar-whys/links.js')
const LEDGER = path('../docs/audits/grammar-why-review.json')
const LEVEL_FILES = ['level-5', 'level-4', 'level-3', 'level-pre2', 'level-2', 'level-pre1', 'level-1', 'extra']
export const MAX_WHYS_PER_QUESTION = 3

const fingerprint = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16)
const whyText = (why) => [why.q, why.a, why.ex ?? null]
const englishWords = (text) => new Set((text.match(/[A-Za-z][A-Za-z’']*/g) ?? []).map((word) => word.toLowerCase()))

export async function loadGrammarWhys() {
  // links.js がまだなくても作れるように、index.js を通さずに説明だけを読む。
  const modules = await Promise.all(LEVEL_FILES.map((file) => import(`../src/data/grammar-whys/${file}.js`)))
  return modules.flatMap((module) => Object.values(module)[0])
}

export function readGrammarWhyTable() {
  return readFileSync(TABLE, 'utf8').split('\n').filter((line) => line && !line.startsWith('#')).map((line) => {
    const [kind, unit, id, whys] = line.split('\t')
    return { kind, unit, id, whys: (whys ?? '').split(' ').filter(Boolean) }
  })
}

// 説明に例がないとき、ページで例にする問題。説明に出てくる英語をいちばん多く含む、短い文を選ぶ。
function sampleFor(why, questions) {
  if (why.ex?.length) return null
  const asked = englishWords(why.q)
  const told = englishWords([why.a].flat().join(' '))
  const scored = questions.filter((item) => item.sentence?.en && item.sentence?.ja).map((item) => {
    const words = englishWords(item.sentence.en)
    const hit = (set) => [...set].filter((word) => words.has(word)).length
    return { id: item.id, score: hit(asked) * 3 + hit(told), length: item.sentence.en.length }
  })
  scored.sort((a, b) => b.score - a.score || a.length - b.length || (a.id < b.id ? -1 : 1))
  return scored[0]?.id ?? null
}

export async function collectGrammarWhys() {
  const errors = []
  const whys = await loadGrammarWhys()
  const byId = new Map(whys.map((why) => [why.id, why]))
  if (byId.size !== whys.length) errors.push('説明の id が重複している')
  const questions = new Map(GRAMMAR_PRACTICE.map((item) => [item.id, item]))
  const units = new Map(GRAMMAR_REFERENCE_UNITS.map((unit) => [unit.id, unit]))
  const strands = new Map(GRAMMAR_STRAND_REFERENCES.map((strand) => [strand.id, strand]))
  const writing = new Map(WRITING_GRAMMAR.map((item) => [item.id, item]))
  const dictation = new Map(DICTATION_ITEMS.map((item) => [item.id, item]))
  const links = { text: {}, item: {}, unit: {}, strand: {}, writing: {}, dictation: {} }
  const reviewed = {}
  const readable = []
  const textOfKey = new Map()
  const used = new Map()
  const itemKeys = new Set()
  const seen = { strand: new Set(), writing: new Set(), dictation: new Set() }

  for (const row of readGrammarWhyTable()) {
    const at = `${row.kind}:${row.id}`
    if (reviewed[at]) errors.push(`${at}: 2回書かれている`)
    if (!row.whys.length) errors.push(`${at}: 説明がない`)
    if (new Set(row.whys).size !== row.whys.length) errors.push(`${at}: 同じ説明が2回ある`)
    for (const id of row.whys) if (!byId.has(id)) errors.push(`${at}: 説明 ${id} がない`)
    const linked = row.whys.map((id) => byId.get(id)).filter(Boolean)
    let source = null
    if (row.kind === 'question') {
      const item = questions.get(row.id)
      if (!item) { errors.push(`${at}: 問題がない`); continue }
      const unit = units.get(row.unit)
      if (!unit || unit.level !== item.level || unit.topic !== item.topic) errors.push(`${at}: 単元 ${row.unit} が問題と合わない`)
      const text = grammarRuleExplanationFor(item)
      const key = grammarWhyTextKey(text)
      if (textOfKey.has(key)) errors.push(`${at}: 解説の文（印 ${key}）がほかの代表と重なる`)
      textOfKey.set(key, text)
      links.text[key] = row.whys.join(' ')
      source = [item.sentence?.en ?? '', text]
      if (row.whys.length > MAX_WHYS_PER_QUESTION) errors.push(`${at}: 説明が${row.whys.length}つある（上限${MAX_WHYS_PER_QUESTION}）`)
      for (const id of row.whys) {
        if (!used.has(id)) used.set(id, [])
        used.get(id).push({ unit: row.unit, item })
      }
    } else if (row.kind === 'item') {
      // 同じ解説の文でも問題ごとに聞いている語がちがう組は、1問ずつ決める。
      const item = questions.get(row.id)
      if (!item) { errors.push(`${at}: 問題がない`); continue }
      const unit = units.get(row.unit)
      if (!unit || unit.level !== item.level || unit.topic !== item.topic) errors.push(`${at}: 単元 ${row.unit} が問題と合わない`)
      links.item[row.id] = row.whys.join(' ')
      itemKeys.add(grammarWhyTextKey(grammarRuleExplanationFor(item)))
      source = [item.sentence?.en ?? '', item.answer ?? '', grammarRuleExplanationFor(item)]
      if (row.whys.length > MAX_WHYS_PER_QUESTION) errors.push(`${at}: 説明が${row.whys.length}つある（上限${MAX_WHYS_PER_QUESTION}）`)
      for (const id of row.whys) {
        if (!used.has(id)) used.set(id, [])
        used.get(id).push({ unit: row.unit, item })
      }
    } else if (row.kind === 'strand') {
      const strand = strands.get(row.id)
      if (strand) source = [strand.overview, strand.steps.map((step) => step.point), strand.links]
    } else if (row.kind === 'writing') {
      const item = writing.get(row.id)
      if (item) source = [item.pattern, item.explanation, item.example.en]
    } else if (row.kind === 'dictation') {
      const item = dictation.get(row.id)
      if (item) source = [item.text, dictationExplanationFor(item)]
    }
    if (!source) { errors.push(`${at}: 元の文がない`); continue }
    if (row.kind !== 'question' && row.kind !== 'item') {
      seen[row.kind].add(row.id)
      if (row.kind !== 'strand') links[row.kind][row.id] = row.whys.join(' ')
    }
    reviewed[at] = fingerprint([source, linked.map(whyText)])
    readable.push({ ...row, source, linked })
  }

  // 抜け：全問題の解説の文・全系統・全英作文の文法・全ディクテーション
  for (const item of GRAMMAR_PRACTICE) {
    const key = grammarWhyTextKey(grammarRuleExplanationFor(item))
    if (!textOfKey.has(key)) errors.push(`question:${item.id}: 解説の文に「なぜ」の説明が結び付いていない`)
    else if (textOfKey.get(key) !== grammarRuleExplanationFor(item)) errors.push(`question:${item.id}: 印が別の文と重なる`)
    if (itemKeys.has(key) && !links.item[item.id]) errors.push(`item:${item.id}: 同じ解説の組は1問ずつ決めているのに、この問題の行がない`)
  }
  for (const [kind, source] of [['strand', strands], ['writing', writing], ['dictation', dictation]]) {
    for (const id of source.keys()) if (!seen[kind].has(id)) errors.push(`${kind}:${id}: 結び付けがない`)
  }

  // 単元ページ：その単元で書いた説明を先に、ほかの単元から借りた説明をあとに並べる。
  const rows = readGrammarWhyTable()
  for (const unit of units.keys()) {
    const own = unit.replace(/^gref_/, '')
    const ids = [...new Set(rows.filter((row) => (row.kind === 'question' || row.kind === 'item') && row.unit === unit).flatMap((row) => row.whys))].filter((id) => byId.has(id))
    if (!ids.length) errors.push(`${unit}: 単元ページの説明がない`)
    const mine = whys.filter((why) => why.id.startsWith(`${own}.`) && ids.includes(why.id)).map((why) => why.id)
    links.unit[unit] = [...mine, ...ids.filter((id) => !mine.includes(id))].map((id) => {
      const sample = sampleFor(byId.get(id), used.get(id).filter((entry) => entry.unit === unit).map((entry) => entry.item))
      return sample ? [id, sample] : [id]
    })
  }
  for (const row of rows.filter((item) => item.kind === 'strand')) {
    links.strand[row.id] = row.whys.filter((id) => byId.has(id)).map((id) => {
      const sample = sampleFor(byId.get(id), (used.get(id) ?? []).map((entry) => entry.item))
      return sample ? [id, sample] : [id]
    })
  }
  const linkedIds = new Set(rows.flatMap((row) => row.whys))
  for (const why of whys) if (!linkedIds.has(why.id)) errors.push(`${why.id}: どこにも結び付いていない`)

  const source = [
    '// 自動で作る。手で直さない（scripts/data/grammar-why-links.tsv を直して node scripts/grammar-whys.mjs --write）。',
    'export const GRAMMAR_WHY_LINKS = {',
    ...Object.entries(links).flatMap(([name, entries]) => [
      `  ${name}: {`,
      ...Object.entries(entries).map(([key, value]) => `    ${JSON.stringify(key)}: ${JSON.stringify(value)},`),
      '  },',
    ]),
    '}',
    '',
  ].join('\n')
  return { errors, whys, links, reviewed, readable, source, texts: textOfKey.size, questions: GRAMMAR_PRACTICE.length }
}

export async function checkGrammarWhys() {
  const result = await collectGrammarWhys()
  const errors = [...result.errors]
  if (!existsSync(LINKS) || readFileSync(LINKS, 'utf8') !== result.source) errors.push('links.js が表と合わない（--write で作り直す）')
  const ledger = existsSync(LEDGER) ? JSON.parse(readFileSync(LEDGER, 'utf8')).reviewed : {}
  for (const [at, mark] of Object.entries(result.reviewed)) {
    if (ledger[at] !== mark) errors.push(`${at}: 解説か説明の文が、読んだ記録と違う（読み合わせてから --stamp）`)
  }
  for (const at of Object.keys(ledger)) if (!result.reviewed[at]) errors.push(`${at}: 記録だけが残っている（--stamp）`)
  return { ...result, errors }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  if (args.includes('--list')) {
    const target = args[args.indexOf('--list') + 1]
    const { readable } = await collectGrammarWhys()
    for (const row of readable.filter((item) => item.unit === target || item.kind === target || item.id === target)) {
      console.log(`\n${row.id} ${row.source.flat().join(' ｜ ')}`)
      for (const why of row.linked) console.log(`  [${why.id}] ${why.q} ${[why.a].flat().join(' ')}`)
    }
  } else {
    const collected = await collectGrammarWhys()
    if (args.includes('--write')) writeFileSync(LINKS, collected.source)
    if (args.includes('--stamp') && !collected.errors.length) {
      writeFileSync(LEDGER, `${JSON.stringify({
        note: '文法の解説（同じ文は1つ。まとめて説明する文の組は1問ずつ）・系統のページ・英作文の文法・ディクテーションごとに、付けた「なぜ」の説明と読み合わせた記録。文が変わると指紋が合わなくなる。',
        reviewed: collected.reviewed,
      }, null, 1)}\n`)
    }
    const { errors, whys, reviewed, texts, questions } = await checkGrammarWhys()
    errors.slice(0, 40).forEach((error) => console.error(`❌ ${error}`))
    console.log(`文法の「なぜ」：説明 ${whys.length}件、問題 ${questions}問・解説 ${texts}通り、結び付け ${Object.keys(reviewed).length}件、誤り ${errors.length}件`)
    if (errors.length) process.exitCode = 1
  }
}
