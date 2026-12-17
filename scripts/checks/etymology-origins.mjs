// 語の成り立ちの本文の元の語の束の台帳を、全件確かめる（requests/2026-12-17-etymology-origin-word-lists.json）。
//   1. 全見出し語の本文の、元の語の候補（英語でない語・語の部品・見出しのない語）の全出現に、束か外す理由が決まっている
//   2. 決めた言語|つづりは、今の本文の出現と同じ（本文が変わって出現が増減したら、指紋がずれて止まる＝読み直す）
//   3. 下書きのままの所がない（全部人が読んだ）
//   4. 束に入れた所は、ある束を指す。語根カードの束は、そのカードがある
//   5. アプリの台帳 src/data/etymology-origins.js が、tsv から作ったものと同じ（build のし忘れを止める）
// 使い方: node scripts/checks/etymology-origins.mjs（通れば終了コード 0）
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ETYMOLOGY_PACKS } from '../../src/data/vocab.js'
import { TSV, allOccurrences, buildData, formFingerprints, readTsv, renderData } from '../etymology-origins-review.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

export function checkEtymologyOrigins() {
  const problems = []
  const data = readTsv(TSV)
  const occurrences = allOccurrences()
  const fingerprints = formFingerprints(occurrences)
  const rootIds = new Set(ETYMOLOGY_PACKS.map((card) => card.rootId).filter(Boolean))
  const counts = { occurrences: occurrences.length, linked: 0, excluded: 0, reasons: {} }

  for (const occurrence of occurrences) {
    const decision = data.occurrences.get(occurrence.key)?.decision ?? data.forms.get(occurrence.form)?.decision
    if (!decision) {
      problems.push(`決まっていない所: ${occurrence.word} の「${occurrence.shape}」（${occurrence.form}）`)
      continue
    }
    if (decision.startsWith('-')) {
      counts.excluded += 1
      counts.reasons[decision] = (counts.reasons[decision] ?? 0) + 1
    } else if (!data.bundles.has(decision)) {
      problems.push(`ない束を指す: ${occurrence.word} の「${occurrence.shape}」→ ${decision}`)
    } else counts.linked += 1
  }
  for (const [form, fingerprint] of fingerprints) {
    const row = data.forms.get(form)
    if (!row) problems.push(`tsv にない言語|つづり（本文に新しく出た）: ${form}`)
    else if (row.fp !== fingerprint) problems.push(`出現が変わった言語|つづり（読み直す）: ${form}`)
  }
  for (const form of data.forms.keys()) if (!fingerprints.has(form)) problems.push(`本文に出なくなった言語|つづり: ${form}`)
  const keys = new Set(occurrences.map((occurrence) => occurrence.key))
  for (const key of data.occurrences.keys()) if (!keys.has(key)) problems.push(`本文にない出現ごとの決定: ${key}`)
  for (const map of [data.forms, data.occurrences]) {
    for (const [key, entry] of map) if (entry.draft) problems.push(`下書きのまま: ${key}`)
  }
  for (const [id, bundle] of data.bundles) {
    if (!bundle.form) problems.push(`見せるつづりがない束: ${id}`)
    if (bundle.rootId && !rootIds.has(bundle.rootId)) problems.push(`ない語根カードを指す束: ${id} → ${bundle.rootId}`)
    if (id.startsWith('c:') && bundle.rootId !== id.slice(2)) problems.push(`語根カードの束の rootId がずれている: ${id}`)
  }
  const expected = renderData(buildData(data, occurrences))
  const actual = fs.readFileSync(path.join(ROOT, 'src/data/etymology-origins.js'), 'utf8')
  if (expected !== actual) problems.push('src/data/etymology-origins.js が tsv と合わない（node scripts/etymology-origins-review.mjs build）')
  return { problems, counts, bundles: data.bundles.size }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { problems, counts, bundles } = checkEtymologyOrigins()
  for (const problem of problems.slice(0, 40)) console.error(`✗ ${problem}`)
  if (problems.length > 40) console.error(`…ほか ${problems.length - 40} 件`)
  console.log(`元の語の候補 ${counts.occurrences}か所：束に入れた ${counts.linked}・外した ${counts.excluded}（${Object.entries(counts.reasons).map(([reason, count]) => `${reason.slice(1)} ${count}`).join('・')}）。束 ${bundles}`)
  if (problems.length) {
    console.error(`❌ ${problems.length} 件`)
    process.exitCode = 1
  } else console.log('✅ 全部の出現が決まっていて、アプリの台帳とそろっている')
}
