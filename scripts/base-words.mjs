#!/usr/bin/env node
// 英単語の全見出し語が、おぼえにくいときに戻る基本の語を持つようにする台帳の道具（requests/2026-12-25-base-word-for-every-word.json）。
// 同じまとまり（word-forms.js）に下の級の語がある語は、その語へ戻る。ない語は1語ずつ人が決め、scripts/data/base-words.tsv に書く。
//   node scripts/base-words.mjs             台帳を確かめる（決めていない語・いらない行・級の逆転・語源の束の食い違い・輪）
//   node scripts/base-words.mjs build       確かめてから src/data/base-words.js を書き出す
//   node scripts/base-words.mjs sheet       決めていない語と、戻り先の候補を並べる（語を足したときに読んで決める）
// tsv の1行：語の id ／ 種類 ／ 戻り先の id（空白区切り）
//   self     その語自身が基本（future・sand）。画面には何も足さない
//   form     形・部品でつながる語（happiness→happy、someone→some one）。同じ級か下の級。まちがえた語のすぐ前にも出す
//   origin   同じ元の語から来た、下の級のやさしい語（acclaim→claim）。両方の成り立ちが同じ束に入ること
//   synonym  意味の近い、下の級のやさしい語（obtain→get）
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { WORDS_BY_ID } from '../src/data/vocab.js'
import { LEVELS } from '../src/data/levels.js'
import { WORD_FORM_GROUPS } from '../src/data/word-forms.js'
import { ORIGIN_BUNDLES, WORD_ORIGINS } from '../src/data/etymology-origins.js'

const TSV = new URL('./data/base-words.tsv', import.meta.url)
const OUT = new URL('../src/data/base-words.js', import.meta.url)
export const BASE_WORD_KINDS = ['self', 'form', 'origin', 'synonym']
const RANK = new Map(LEVELS.map((level, index) => [level.id, index]))
const rank = (id) => RANK.get(WORDS_BY_ID[id]?.level)

export function readBaseWords(text = readFileSync(TSV, 'utf8')) {
  return text.split('\n').filter((line) => line && !line.startsWith('#')).map((line) => {
    const [id, kind, bases = ''] = line.split('\t')
    return { id, kind, bases: bases.split(' ').filter(Boolean) }
  })
}

/** 同じまとまりの下の級の語（形のまとまりだけで戻れる語）。 */
export function lowerFormIds(id) {
  const lower = new Set()
  for (const group of WORD_FORM_GROUPS) {
    if (group.includes(id)) for (const other of group) if (rank(other) < rank(id)) lower.add(other)
  }
  return [...lower]
}

/** まとまりだけでは戻れない語（台帳で決める語）の id。 */
export function wordsNeedingBase() {
  const covered = new Set()
  for (const group of WORD_FORM_GROUPS) {
    const min = Math.min(...group.map(rank))
    for (const id of group) if (rank(id) > min) covered.add(id)
  }
  return Object.keys(WORDS_BY_ID).filter((id) => rank(id) !== undefined && !covered.has(id))
}

const bundleIds = (id) => (WORD_ORIGINS[id] ?? '').split(' ').slice(1).filter((x) => x !== '-')
const isAffix = ([, shape]) => /^-|-$|- \//u.test(shape)

/** 2つの語に共通の元の語（接頭辞・接尾辞より語の本体、意味のあるものを先に）。なければ null。 */
export function sharedOrigin(id, baseId) {
  const base = new Set(bundleIds(baseId))
  const rows = bundleIds(id).filter((x) => base.has(x)).map((x) => ORIGIN_BUNDLES[x]).filter((row) => row[0])
  const score = (row) => (isAffix(row) ? 0 : 2) + (row[2] ? 1 : 0)
  return rows.sort((a, b) => score(b) - score(a))[0] ?? null
}

/** 画面に添える元の語（「ラテン語 clāmāre「叫ぶ」」）。 */
export function originText(id, baseId) {
  const [language, shape, meaning] = sharedOrigin(id, baseId)
  return `${language} ${shape.split(' / ')[0]}${meaning ? `「${meaning}」` : ''}`
}

/** 台帳の誤り（なければ空の配列）。 */
export function baseWordErrors(rows = readBaseWords()) {
  const errors = []
  const byId = new Map()
  for (const row of rows) {
    if (byId.has(row.id)) errors.push(`${row.id}: 2行ある`)
    byId.set(row.id, row)
  }
  const needed = new Set(wordsNeedingBase())
  for (const id of needed) if (!byId.has(id)) errors.push(`${id}: 戻る基本の語を決めていない`)
  for (const { id, kind, bases } of rows) {
    if (!needed.has(id)) errors.push(`${id}: 台帳にいらない（見出し語でないか、同じまとまりに下の級の語がある）`)
    if (!BASE_WORD_KINDS.includes(kind)) errors.push(`${id}: 種類 ${kind}`)
    if ((kind === 'self') !== (bases.length === 0)) errors.push(`${id}: 戻り先の数`)
    if (new Set(bases).size !== bases.length) errors.push(`${id}: 戻り先が重なる`)
    for (const base of bases) {
      if (!WORDS_BY_ID[base] || base === id) errors.push(`${id}→${base}: 戻り先がない`)
      else if (kind === 'form' ? rank(base) > rank(id) : rank(base) >= rank(id)) errors.push(`${id}→${base}: 級が下でない`)
      else if (kind === 'origin' && !sharedOrigin(id, base)) errors.push(`${id}→${base}: 同じ元の語の束がない`)
    }
  }
  // どの語からたどっても、基本の語に行き着く（輪にならない）。
  const state = new Map()
  const visit = (id, trail) => {
    if (state.get(id) === 'done') return
    if (state.get(id) === 'open') {
      errors.push(`輪になる: ${[...trail, id].join('→')}`)
      return
    }
    state.set(id, 'open')
    for (const base of byId.get(id)?.bases ?? lowerFormIds(id)) visit(base, [...trail, id])
    state.set(id, 'done')
  }
  for (const { id } of rows) visit(id, [])
  return errors
}

/** src/data/base-words.js の中身。自身が基本の語は、画面で使わないので入れない。 */
export function buildBaseWords(rows = readBaseWords()) {
  const block = (name, kind, value) => {
    const lines = rows.filter((row) => row.kind === kind).map((row) => `${JSON.stringify(row.id)}:${JSON.stringify(value(row))}`)
    return `export const ${name} = {${lines.join(',\n')}}\n`
  }
  return [
    '// 英単語をおぼえにくいときに戻る基本の語（requests/2026-12-25-base-word-for-every-word.json）。\n',
    '// 書き出し専用：scripts/data/base-words.tsv に人が書き、node scripts/base-words.mjs build が作る（手で直さない）。\n',
    '// 同じまとまり（word-forms.js）に下の級の語がある語と、その語自身が基本の語は、ここにない。\n',
    '// BASE_FORMS: 形・部品でつながる語 ／ BASE_ORIGINS: 同じ語源の語と、共通の元の語 ／ BASE_SYNONYMS: 意味の近い語\n',
    block('BASE_FORMS', 'form', (row) => row.bases.join(' ')),
    block('BASE_ORIGINS', 'origin', (row) => [row.bases.join(' '), originText(row.id, row.bases[0])]),
    block('BASE_SYNONYMS', 'synonym', (row) => row.bases.join(' ')),
  ].join('')
}

function sheet() {
  const decided = new Set(readBaseWords().map((row) => row.id))
  for (const id of wordsNeedingBase().filter((x) => !decided.has(x))) {
    const own = new Set(bundleIds(id))
    const lower = Object.keys(WORDS_BY_ID).filter((x) => rank(x) < rank(id))
    const origins = lower.filter((x) => bundleIds(x).some((b) => own.has(b) && !isAffix(ORIGIN_BUNDLES[b])))
    const parts = lower.filter((x) => x.length > 2 && id.includes(x))
    const same = WORD_FORM_GROUPS.filter((group) => group.includes(id)).flat().filter((x) => x !== id)
    const synonyms = (WORDS_BY_ID[id].synonyms ?? []).filter((x) => rank(x) < rank(id))
    console.log(`${id}（${WORDS_BY_ID[id].level}）${WORDS_BY_ID[id].meaning}\n  まとまり: ${same.join(' ')}\n  部品: ${parts.join(' ')}\n  語源: ${origins.slice(0, 12).join(' ')}\n  類義: ${synonyms.join(' ')}`)
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const command = process.argv[2]
  if (command === 'sheet') {
    sheet()
  } else {
    const rows = readBaseWords()
    const errors = baseWordErrors(rows)
    if (!errors.length && command === 'build') writeFileSync(OUT, buildBaseWords(rows))
    if (!errors.length && command !== 'build' && readFileSync(OUT, 'utf8') !== buildBaseWords(rows)) errors.push('src/data/base-words.js が台帳と合わない（build を流す）')
    if (errors.length) {
      console.error(`❌ ${errors.length}件\n${errors.slice(0, 50).join('\n')}`)
      process.exitCode = 1
    } else {
      const count = (kind) => rows.filter((row) => row.kind === kind).length
      console.log(`✅ ${rows.length}語（${BASE_WORD_KINDS.map((kind) => `${kind} ${count(kind)}`).join('・')}）`)
    }
  }
}
