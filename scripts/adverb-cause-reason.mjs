// 理由・原因の副詞節を1件ずつ読んだ記録（docs/audits/adverb-cause-reason.json）を作り直す・確かめる道具。
// 2026-12-10 利用者の依頼で、副詞節:理由 だった120件を読み、主節の出来事・状態・気持ちを引き起こすものを 原因、
// 人や生き物の行動・決定の理由と、書き手の判断・主張の根拠を 理由 に分けた（requests/2026-12-10-svoc-modifier-kinds.json）。
//   node scripts/adverb-cause-reason.mjs          … 台帳の今の種類と記録が合うか確かめる（合わなければ終了コード1）
//   node scripts/adverb-cause-reason.mjs --stamp  … 台帳の今の種類で記録を書き直す（読み直したあとだけ使う）
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

const DIRS = ['src/data/reading-structures', 'src/data/literature-structures', 'src/data/basic-reading/structures']
const LEDGER = 'docs/audits/adverb-cause-reason.json'
const BASIS = {
  原因: '節の内容が、主節の出来事・状態・気持ちを引き起こしている',
  理由: '節の内容が、人や生き物の行動・決定の理由、または書き手の判断・主張の根拠になっている',
}

const plain = (text) => text.replace(/\[[^\s\]]+ |\]|\{[^|]*\| ?|\}/g, '').replace(/\s*\|\s*/g, ' ').replace(/\s+/g, ' ').trim()

export function collectCauseReasonClauses() {
  const items = []
  for (const dir of DIRS) {
    for (const name of readdirSync(dir).sort()) {
      if (!name.endsWith('.js')) continue
      const lines = readFileSync(`${dir}/${name}`, 'utf8').split('\n')
      for (const line of lines) {
        const markup = line.match(/(?:st|ls|bs)\((['"])(.*?)\1[,)]/)?.[2]
        if (!markup) continue
        for (const match of markup.matchAll(/\{副詞節:(理由|原因)\|/g)) {
          let depth = 0
          let end = match.index
          for (let i = match.index; i < markup.length; i++) {
            if (markup[i] === '{') depth++
            if (markup[i] === '}' && --depth === 0) { end = i; break }
          }
          items.push({ file: `${dir}/${name}`, sentence: plain(markup), clause: plain(markup.slice(match.index, end + 1)), kind: match[1] })
        }
      }
    }
  }
  return items
}

const key = (item) => `${item.file}\t${item.sentence}\t${item.clause}`

function main() {
  const items = collectCauseReasonClauses()
  if (process.argv.includes('--stamp')) {
    writeFileSync(LEDGER, `${JSON.stringify({
      request: 'requests/2026-12-10-svoc-modifier-kinds.json',
      basis: BASIS,
      counts: { 原因: items.filter((item) => item.kind === '原因').length, 理由: items.filter((item) => item.kind === '理由').length },
      items: items.map((item) => ({ ...item, basis: BASIS[item.kind] })),
    }, null, 2)}\n`)
    console.log(`${items.length}件を記録しました`)
    return
  }
  const ledger = JSON.parse(readFileSync(LEDGER, 'utf8'))
  const recorded = new Map(ledger.items.map((item) => [key(item), item.kind]))
  const problems = []
  for (const item of items) {
    if (!recorded.has(key(item))) problems.push(`読んだ記録にない：${item.file} ${item.clause}`)
    else if (recorded.get(key(item)) !== item.kind) problems.push(`記録（${recorded.get(key(item))}）と台帳（${item.kind}）が違う：${item.clause}`)
  }
  const now = new Set(items.map(key))
  for (const item of ledger.items) if (!now.has(key(item))) problems.push(`台帳から消えた：${item.file} ${item.clause}`)
  if (problems.length) {
    console.log(problems.join('\n'))
    process.exitCode = 1
    return
  }
  console.log(`理由・原因の副詞節 ${items.length}件すべてが読んだ記録と合います`)
}

if (import.meta.url === `file://${process.argv[1]}`) main()
