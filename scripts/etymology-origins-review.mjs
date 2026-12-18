// 語の成り立ちの本文に出る元の語を束ねる台帳の道具（requests/2026-12-17-etymology-origin-word-lists.json）。
// 決定は scripts/data/etymology-origins.tsv に人が書く。この道具は、下書きを作る・読むシートを出す・アプリの台帳を書き出す。
//   node scripts/etymology-origins-review.mjs draft        決めていない所の下書きを足す（決めた行は変えない。下書きの行は印 ? つき）
//   node scripts/etymology-origins-review.mjs sheet [語の系統] [開始] [件数]  束ごとに、つづり・語・意味を並べて出す
//   node scripts/etymology-origins-review.mjs build        src/data/etymology-origins.js を書き出す
//   node scripts/etymology-origins-review.mjs apply <ファイル>  読んで決めたことを当てる。1行に1つ（空白区切り。# から後は注釈）:
//     merge 束 元の束…            元の束に入れた所を全部、束へまとめる（元の束は消す）
//     form 言語|つづり 決定        その言語|つづりの既定を決める（言語が空なら |つづり）
//     occ 見出し語 言語|つづり 決定  その語の本文の、その言語|つづりの所だけ決める（同じつづりの見出し語は @id。外した所は上書きしない）
//     bundle 束 言語 つづり 意味 [rootId]  束の言語・見せるつづり・意味（空は _）
//     read 束の頭…                 その頭で始まる束に入れた所と、外した所（-理由）の下書きの印を消す（読み終えた印）
//   決定は束の id か、束に入れないときの -理由（-文字 など）。空白を含む id・つづりは ~ で書く。
// tsv の行:
//   B<TAB>束の id<TAB>言語<TAB>見せるつづり<TAB>意味<TAB>語根カードの rootId（なければ空）
//   F<TAB>言語|つづり<TAB>束の id か -理由<TAB>出現の指紋<TAB>?（下書きのままの印。読んで決めたら消す）
//   O<TAB>解説の鍵<TAB>束の id か -理由<TAB>?（同じ言語・つづりで別の語の所）
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ETYMOLOGY_PACKS, WORDS_BY_ID, etymologyStoryForWord } from '../src/data/vocab.js'
import { originCandidates } from '../src/lib/etymologyOrigins.js'
import { explanationTextKey } from '../src/lib/explanationWords.js'
import { sha256Hex } from '../src/lib/hash.js'
import { stop, isStop } from './stop.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const TSV = path.join(ROOT, 'scripts/data/etymology-origins.tsv')
const OUT = path.join(ROOT, 'src/data/etymology-origins.js')

/** 言語の系統（下書きで、中世ラテン語と ラテン語 のような同じ系統の語を1つの束にまとめるため）。 */
export const familyOf = (language) => (
  /ラテン/u.test(language) ? 'la'
    : /ギリシ/u.test(language) ? 'gr'
      : /^(?:古|中)?英語$/u.test(language) ? 'en'
        : /フランス/u.test(language) ? 'fr'
          : /ノルド/u.test(language) ? 'non'
            : /オランダ/u.test(language) ? 'nl'
              : /イタリア/u.test(language) ? 'it'
                : language === '' ? 'w' : language
)
export const normalOf = (shape) => shape.normalize('NFD').replace(/[̀-ͯ]/gu, '').toLowerCase().replace(/^-|-$/gu, '')

/** 全見出し語の本文の、元の語の候補の全出現。 */
export function allOccurrences() {
  const result = []
  for (const word of Object.values(WORDS_BY_ID)) {
    const story = etymologyStoryForWord(word)
    if (!story) continue
    for (const candidate of originCandidates(story.note, { selfId: word.id })) {
      const meaning = story.note.slice(candidate.end).match(/^\s*「([^」]*)」/u)?.[1] ?? ''
      result.push({ ...candidate, segment: undefined, wordId: word.id, word: word.word, meaning, text: story.note })
    }
  }
  return result
}

export function readTsv(file = TSV) {
  const bundles = new Map()
  const forms = new Map()
  const occurrences = new Map()
  if (!fs.existsSync(file)) return { bundles, forms, occurrences }
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!line || line.startsWith('#')) continue
    const cells = line.split('\t')
    if (cells[0] === 'B') bundles.set(cells[1], { language: cells[2], form: cells[3], meaning: cells[4] ?? '', rootId: cells[5] || '' })
    else if (cells[0] === 'F') forms.set(cells[1], { decision: cells[2], fp: cells[3], draft: cells[4] === '?' })
    else if (cells[0] === 'O') occurrences.set(cells[1], { decision: cells[2], draft: cells[3] === '?' })
  }
  return { bundles, forms, occurrences }
}

export function writeTsv({ bundles, forms, occurrences }, file = TSV) {
  const lines = ['# 語の成り立ちの本文の元の語の束（scripts/etymology-origins-review.mjs）。B=束・F=言語|つづりの決定・O=出現ごとの決定。最後の ? は下書きのまま。']
  for (const [id, b] of [...bundles].sort(([a], [b]) => a.localeCompare(b))) lines.push(['B', id, b.language, b.form, b.meaning, b.rootId].join('\t').replace(/\t+$/u, ''))
  for (const [form, f] of [...forms].sort(([a], [b]) => a.localeCompare(b))) lines.push(['F', form, f.decision, f.fp, f.draft ? '?' : ''].join('\t').replace(/\t$/u, ''))
  for (const [key, o] of [...occurrences].sort(([a], [b]) => a.localeCompare(b))) lines.push(['O', key, o.decision, o.draft ? '?' : ''].join('\t').replace(/\t$/u, ''))
  fs.writeFileSync(file, `${lines.join('\n')}\n`)
}

/** 言語|つづりごとの出現の指紋（本文が変わって出現が増減したら、読み直しが要る）。 */
export function formFingerprints(occurrences) {
  const keys = new Map()
  for (const occurrence of occurrences) {
    if (!keys.has(occurrence.form)) keys.set(occurrence.form, [])
    keys.get(occurrence.form).push(occurrence.key)
  }
  return new Map([...keys].map(([form, list]) => [form, sha256Hex(list.sort().join('\n')).slice(0, 10)]))
}

/** 語根カードごとの、同じ語とみなす系統:つづり。 */
function cardKeys() {
  const byKey = new Map()
  const cards = []
  for (const card of ETYMOLOGY_PACKS) {
    if (!card.rootId) continue
    const keys = new Set()
    const origins = originCandidates(card.rootOrigin ?? '')
    const family = familyOf(origins[0]?.language ?? '')
    for (const origin of origins) keys.add(`${familyOf(origin.language)}:${normalOf(origin.shape)}`)
    for (const shape of String(card.rootForm).split(/\s*\/\s*/u)) {
      const bare = shape.replace(/（.*?）/gu, '').trim()
      if (/^[A-Za-z-]+$/u.test(bare)) keys.add(`${family}:${normalOf(bare)}`)
    }
    cards.push({ card, keys, members: new Set(card.coverageIds) })
    for (const key of keys) {
      if (!byKey.has(key)) byKey.set(key, [])
      byKey.get(key).push(card)
    }
  }
  return { byKey, cards }
}

/** 語根カードの束（id は c:rootId）。語根カードの束は、本文で押す元の語（ラテン語 tempus）を見出しにする。接辞のカード（com- / con-）はカードの形のまま。 */
function cardBundle(id) {
  const card = id.startsWith('c:') ? ETYMOLOGY_PACKS.find((c) => c.rootId === id.slice(2)) : null
  if (!card) return null
  const origin = originCandidates(card.rootOrigin)[0] ?? null
  const affix = /(?:^-|-$|-\s|\s-)/u.test(card.rootForm)
  return {
    language: origin?.language ?? '',
    form: affix || !origin ? card.rootForm : origin.shape,
    meaning: card.rootOrigin.slice(origin?.end ?? 0).match(/^\s*「([^」]*)」/u)?.[1] ?? card.rootMeaning,
    rootId: card.rootId,
  }
}

function draft() {
  const data = readTsv()
  const occurrences = allOccurrences()
  const fingerprints = formFingerprints(occurrences)
  const { cards } = cardKeys()
  const draftKey = (occurrence) => `${familyOf(occurrence.language)}:${normalOf(occurrence.shape)}`
  // 語がカードに入っていて、そのカードの形と同じつづりなら、そのカードの束。
  const cardFor = (occurrence) => {
    const key = draftKey(occurrence)
    const norm = normalOf(occurrence.shape)
    const matches = cards.filter(({ keys, members }) => members.has(occurrence.wordId)
      && (keys.has(key) || (familyOf(occurrence.language) === 'w' && [...keys].some((k) => k.endsWith(`:${norm}`)))))
    return matches.length === 1 ? matches[0].card : null
  }
  const bundleIdOfCard = (card) => `c:${card.rootId}`
  const byForm = new Map()
  for (const occurrence of occurrences) {
    if (!byForm.has(occurrence.form)) byForm.set(occurrence.form, [])
    byForm.get(occurrence.form).push(occurrence)
  }
  const meanings = new Map()
  const shapes = new Map()
  const note = (id, occurrence) => {
    if (!meanings.has(id)) meanings.set(id, new Map())
    if (occurrence.meaning) meanings.get(id).set(occurrence.meaning, (meanings.get(id).get(occurrence.meaning) ?? 0) + 1)
    if (!shapes.has(id)) shapes.set(id, new Map())
    shapes.get(id).set(occurrence.shape, (shapes.get(id).get(occurrence.shape) ?? 0) + 1)
  }
  for (const [form, list] of byForm) {
    if (data.forms.has(form) && !data.forms.get(form).draft) continue
    // 言語|つづりの既定：出現の多くがカードに当たればそのカード、当たらなければ系統:つづり。
    const votes = new Map()
    for (const occurrence of list) {
      const card = cardFor(occurrence)
      const id = card ? bundleIdOfCard(card) : draftKey(occurrence)
      votes.set(id, (votes.get(id) ?? 0) + 1)
    }
    const fallback = draftKey(list[0])
    const best = [...votes].sort((a, b) => b[1] - a[1])[0][0]
    const formDefault = best.startsWith('c:') ? best : fallback
    data.forms.set(form, { decision: formDefault, fp: fingerprints.get(form), draft: true })
    for (const occurrence of list) {
      const card = cardFor(occurrence)
      let id = card ? bundleIdOfCard(card) : formDefault
      // 「temporal と同じ語源」の temporal は、その語の元の語（本文の最初の元の語）の束に入れる。
      const sibling = /^\s*(?:（[^）]*）)?\s*(?:など)?\s*と(?:同じ語源|同語源|語源が同じ)/u.test(occurrence.text.slice(occurrence.end))
      if (sibling) {
        const first = occurrences.find((other) => other.wordId === occurrence.wordId && other.key !== occurrence.key && other.start < occurrence.start)
        if (first) id = cardFor(first) ? bundleIdOfCard(cardFor(first)) : draftKey(first)
      }
      note(id, occurrence)
      if (id !== formDefault) data.occurrences.set(occurrence.key, { decision: id, draft: true })
    }
  }
  const top = (map) => (map ? [...map].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '' : '')
  for (const id of new Set([...data.forms.values(), ...data.occurrences.values()].map((d) => d.decision))) {
    if (id.startsWith('-') || data.bundles.has(id)) continue
    data.bundles.set(id, cardBundle(id) ?? { language: '', form: top(shapes.get(id)), meaning: top(meanings.get(id)), rootId: '' })
  }
  writeTsv(data)
  console.log(`下書き：束 ${data.bundles.size}・言語|つづり ${data.forms.size}・出現ごと ${data.occurrences.size}`)
}

function sheet(family = '', from = 0, count = 300) {
  const data = readTsv()
  const occurrences = allOccurrences()
  const members = new Map()
  for (const occurrence of occurrences) {
    const decision = data.occurrences.get(occurrence.key)?.decision ?? data.forms.get(occurrence.form)?.decision ?? '??'
    if (!members.has(decision)) members.set(decision, [])
    members.get(decision).push(occurrence)
  }
  const ids = [...members.keys()].filter((id) => !family || id.startsWith(family)).sort()
  for (const id of ids.slice(Number(from), Number(from) + Number(count))) {
    const b = data.bundles.get(id)
    const list = members.get(id)
    const forms = [...new Set(list.map((o) => o.form))].join(' ')
    const many = new Set(list.map((o) => o.form)).size > 1
    const words = [...new Set(list.map((o) => `${o.word}${many ? `〈${o.language === b?.language ? '' : o.language}${o.shape}〉` : ''}${o.meaning ? `「${o.meaning}」` : ''}`))]
    const limit = Number(process.env.SHEET_WORDS ?? 14)
    console.log(`■${id}｜${b?.language ?? ''} ${b?.form ?? ''}「${b?.meaning ?? ''}」${b?.rootId ? `〔${b.rootId}〕` : ''}｜${forms}｜${new Set(list.map((o) => o.wordId)).size}語: ${words.slice(0, limit).join(' ')}${words.length > limit ? ' …' : ''}`)
  }
  console.log(`（${ids.length}束中 ${from}〜${Math.min(ids.length, Number(from) + Number(count))}）`)
}

function apply(file) {
  const data = readTsv()
  const occurrences = allOccurrences()
  // 見出し語のつづりで指す。同じつづりの別の見出し語（light と light_2）を分けるときは @id で指す。
  const wordIdsOf = (headword) => (headword.startsWith('@') ? [headword.slice(1)] : Object.values(WORDS_BY_ID).filter((w) => w.word === headword).map((w) => w.id))
  const value = (cell) => (cell === '_' ? '' : cell)
  let count = 0
  for (const raw of fs.readFileSync(file, 'utf8').split('\n')) {
    const line = raw.replace(/\s+#.*$/u, '').trim()
    if (!line || line.startsWith('#')) continue
    // 束の id やつづりに空白があるときは ~ で書く（gr:magnes~lithos）。
    const [command, ...args] = line.split(/\s+/u).map((cell) => cell.replace(/~/gu, ' '))
    count += 1
    if (command === 'merge') {
      const [target, ...sources] = args
      if (!data.bundles.has(target) && cardBundle(target)) data.bundles.set(target, cardBundle(target))
      if (!data.bundles.has(target)) throw new Error(`束がない: ${target}`)
      for (const source of sources) {
        for (const map of [data.forms, data.occurrences]) for (const entry of map.values()) if (entry.decision === source) entry.decision = target
        data.bundles.delete(source)
      }
    } else if (command === 'form') {
      const [form, decision] = args
      if (!data.bundles.has(decision) && cardBundle(decision)) data.bundles.set(decision, cardBundle(decision))
      if (!data.forms.has(form)) throw new Error(`言語|つづりがない: ${form}`)
      if (!decision.startsWith('-') && !data.bundles.has(decision)) throw new Error(`束がない: ${decision}（${line}）`)
      data.forms.get(form).decision = decision
      // 言語|つづりの既定を変えたら、それと同じになった出現ごとの決定は消す。
      for (const occurrence of occurrences) if (occurrence.form === form && data.occurrences.get(occurrence.key)?.decision === decision) data.occurrences.delete(occurrence.key)
    } else if (command === 'occ') {
      const [headword, form, decision] = args
      if (!data.bundles.has(decision) && cardBundle(decision)) data.bundles.set(decision, cardBundle(decision))
      if (!decision.startsWith('-') && !data.bundles.has(decision)) throw new Error(`束がない: ${decision}（${line}）`)
      const ids = new Set(wordIdsOf(headword))
      const hits = occurrences.filter((o) => ids.has(o.wordId) && o.form === form)
      if (!hits.length) throw new Error(`出現がない: ${line}`)
      for (const hit of hits) {
        // 「別の語の説明」などで外した所は、束を決める occ で上書きしない。
        const current = data.occurrences.get(hit.key)
        if (current && !current.draft && current.decision.startsWith('-') && !decision.startsWith('-')) continue
        if (data.forms.get(form)?.decision === decision) data.occurrences.delete(hit.key)
        else data.occurrences.set(hit.key, { decision, draft: false })
      }
    } else if (command === 'bundle') {
      const [id, language, form, meaning, rootId] = args
      data.bundles.set(id, { language: value(language), form: value(form), meaning: value(meaning ?? '_'), rootId: value(rootId ?? '_') })
    } else if (command === 'read') {
      for (const map of [data.forms, data.occurrences]) {
        for (const entry of map.values()) if (args.some((prefix) => entry.decision.startsWith(prefix))) entry.draft = false
      }
    } else throw new Error(`知らない命令: ${line}`)
  }
  // どこからも使われなくなった束は消す。
  const used = new Set([...data.forms.values(), ...data.occurrences.values()].map((d) => d.decision))
  for (const id of [...data.bundles.keys()]) if (!used.has(id)) data.bundles.delete(id)
  writeTsv(data)
  const left = [...data.forms.values(), ...data.occurrences.values()].filter((d) => d.draft).length
  console.log(`当てた：${count}行。下書きの印が残る所：${left}`)
}

/** tsv の決定から、アプリの台帳の中身を作る（check も同じものを作って書き出したものと比べる）。 */
export function buildData(data = readTsv(), occurrences = allOccurrences()) {
  // アプリの台帳は語ごとに束の id を空白で並べるので、id の空白は _ にする（ǣfre ǣlc → en:æfre_ælc）。
  const appId = (id) => id.replace(/ /gu, '_')
  const decisionOf = (occurrence) => data.occurrences.get(occurrence.key)?.decision ?? data.forms.get(occurrence.form)?.decision ?? null
  const wordOrigins = {}
  const used = new Set()
  const byWord = new Map()
  for (const occurrence of occurrences) {
    if (!byWord.has(occurrence.wordId)) byWord.set(occurrence.wordId, [])
    byWord.get(occurrence.wordId).push(occurrence)
  }
  for (const [wordId, list] of [...byWord].sort(([a], [b]) => a.localeCompare(b))) {
    const ids = list.map((occurrence) => {
      const decision = decisionOf(occurrence)
      if (!decision || decision.startsWith('-') || !data.bundles.has(decision)) return '-'
      used.add(decision)
      return appId(decision)
    })
    if (ids.every((id) => id === '-')) continue
    wordOrigins[wordId] = [explanationTextKey(list[0].text), ...ids].join(' ')
  }
  const bundles = Object.fromEntries([...data.bundles].filter(([id]) => used.has(id)).sort(([a], [b]) => a.localeCompare(b))
    .map(([id, b]) => [appId(id), [b.language, b.form, b.meaning, ...(b.rootId ? [b.rootId] : [])]]))
  return { bundles, wordOrigins }
}

export const renderData = ({ bundles, wordOrigins }) => [
  '// 英単語の「語の成り立ち」の本文に出る元の語を、同じ元の語の束へつなぐ台帳（requests/2026-12-17-etymology-origin-word-lists.json）。',
  '// 書き出し専用：決定は scripts/data/etymology-origins.tsv に人が書き、node scripts/etymology-origins-review.mjs build がこのファイルを作る（手で直さない）。',
  '// ORIGIN_BUNDLES: 束の id → [言語, 見せるつづり, 意味, 同じ語の語根カードの rootId]',
  '// WORD_ORIGINS: 見出し語の id → 「本文の指紋 束の id …」（本文の元の語の候補の順。束に入れない所は -）',
  `export const ORIGIN_BUNDLES = ${JSON.stringify(bundles)}`,
  `export const WORD_ORIGINS = ${JSON.stringify(wordOrigins)}`,
  '',
].join('\n').replace(/\],"/gu, '],\n"').replace(/","(?=[a-z0-9_]+":")/gu, '",\n"')

function build() {
  const result = buildData()
  fs.writeFileSync(OUT, renderData(result))
  console.log(`書き出し：束 ${Object.keys(result.bundles).length}・語 ${Object.keys(result.wordOrigins).length}`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const [command, ...args] = process.argv.slice(2)
    if (command === 'draft') draft()
    else if (command === 'sheet') sheet(...args)
    else if (command === 'build') build()
    else if (command === 'apply') apply(args[0])
    else {
      console.error('使い方: draft | sheet [系統] [開始] [件数] | build')
      stop(1)
    }
  } catch (error) {
    if (isStop(error)) throw error
    throw error
  }
}
