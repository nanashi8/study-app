// 英語の長文の②語句の段で、下線の下に出る意味の全件を⑤和訳と照らして確かめたことの台帳と、その検査
// （requests/2026-12-17-all-gloss-translation-check.json、2026-12-17 利用者：「First, の意味も間違っている。
// 全ての下線部が和訳に照らし合わせて正しいかも確認しなさい。」）。
//
// 画面に出る下線の意味（src/data/reading-context-glosses.js が決める意味）を、次の3つに分ける。
//   - 和訳に出る：意味の言い方が⑤和訳にそのまま出る（動詞・形容詞は語幹、な形容詞は語幹まで）。機械で確かめる。
//   - 働きの印：語が文法の働きの印のまとまり（the＋名詞、受け身など）に入り、まとまりの訳が出る。
//     まとまりの訳は requests/2026-12-17-role-gloss-grammar.json で全件読んだ台帳が守る。
//   - 人が読んだ：それ以外。英文と⑤和訳を並べて1文ずつ読み、意味を直すか、そのままでよいと決めた。
//     決めたときの英文・和訳の指紋と意味を scripts/data/reading-gloss-translation-read.tsv に残す。
//     本文・和訳・意味のどれかが変わると「読み直し」として止める。
// 使い方：
//   node scripts/reading-gloss-translation-read.mjs           台帳と今の意味が合うかを確かめる（合わない行を出す）
//   node scripts/reading-gloss-translation-read.mjs --stamp   人が読み終えたあとで、今の「人が読んだ」組を台帳に書く
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { buildContextGlosses, contextGlossTargets } from './reading-context-glosses.mjs'
import { readingRoleAt } from '../src/data/reading-role-labels.js'

const root = new URL('..', import.meta.url).pathname
export const READ_PATH = `${root}scripts/data/reading-gloss-translation-read.tsv`
const HEADER = '# id\tn\tslot\tword\tgloss\tfp（英文と⑤和訳の指紋）'

const core = (gloss) => String(gloss ?? '').replace(/〜/g, '').replace(/（[^）]*）|\([^)]*\)/g, '').trim()

/** 下線の意味の言い方が⑤和訳にそのまま出るか（動詞・形容詞は語幹、な形容詞は語幹まで見る）。 */
export function glossInTranslation(gloss, ja) {
  const c = core(gloss)
  if (!c) return true
  if (ja.includes(c)) return true
  const verb = c.match(/^(.*[㐀-鿿々ァ-ヶー])([ぁ-ん]*)(る|う|く|す|つ|ぬ|む|ぶ|ぐ|い)$/u)
  if (verb && ja.includes(verb[1] + verb[2])) return true
  if (verb && verb[2] === '' && ja.includes(verb[1])) return true
  const na = c.match(/^(.*[㐀-鿿々ァ-ヶー]{2,})な$/u)
  return Boolean(na && ja.includes(na[1]))
}

export const sentenceFingerprint = (en, ja) => createHash('sha1').update(`${en}\n${ja}`).digest('hex').slice(0, 10)

const slotIndexes = (slot) => (slot.startsWith('p:') ? slot.split(':').at(-1).split(',').map(Number) : [Number(slot)])

/** 画面に出る下線の意味の全件を分ける。[{ ...target, gloss, kind: 'translation' | 'role' | 'read' }] */
export function shownGlossTargets() {
  const { glosses } = buildContextGlosses()
  const rows = []
  for (const target of contextGlossTargets()) {
    const decided = glosses.get(target.key)
    if (!decided) continue
    const gloss = decided.gloss
    const role = slotIndexes(target.slot).every((index) => readingRoleAt(target.id, target.n - 1, index))
    const kind = role ? 'role' : glossInTranslation(gloss, target.sentenceJa) ? 'translation' : 'read'
    rows.push({ ...target, gloss, kind, fp: sentenceFingerprint(target.en, target.sentenceJa) })
  }
  return rows
}

export function readLedger() {
  const rows = new Map()
  if (!existsSync(READ_PATH)) return rows
  for (const line of readFileSync(READ_PATH, 'utf8').split('\n')) {
    if (!line || line.startsWith('#')) continue
    const [id, n, slot, word, gloss, fp] = line.split('\t')
    rows.set(`${id}\t${n}\t${slot}`, { id, n: Number(n), slot, word, gloss, fp })
  }
  return rows
}

/** 「人が読んだ」組のうち、台帳と合わないもの（読んでいない・意味や本文が変わった）を返す。 */
export function unreadGlosses(rows = shownGlossTargets(), ledger = readLedger()) {
  const problems = []
  for (const row of rows) {
    if (row.kind !== 'read') continue
    const entry = ledger.get(row.key)
    if (!entry) problems.push({ ...row, reason: '和訳と照らして読んだ台帳にない' })
    else if (entry.word !== row.word || entry.gloss !== row.gloss) problems.push({ ...row, reason: `台帳の意味（${entry.word}=${entry.gloss}）と今の意味が違う` })
    else if (entry.fp !== row.fp) problems.push({ ...row, reason: '読んだあとで英文か⑤和訳が変わった' })
  }
  return problems
}

function main() {
  const rows = shownGlossTargets()
  const count = { translation: 0, role: 0, read: 0 }
  for (const row of rows) count[row.kind]++
  if (process.argv.includes('--stamp')) {
    const lines = rows.filter((row) => row.kind === 'read').map((row) => [row.id, row.n, row.slot, row.word, row.gloss, row.fp].join('\t'))
    writeFileSync(READ_PATH, `${HEADER}\n${lines.join('\n')}\n`)
    console.log(`下線 ${rows.length}（和訳に出る ${count.translation}・働きの印 ${count.role}・人が読んだ ${count.read}）を台帳に書いた`)
    return
  }
  const problems = unreadGlosses(rows)
  console.log(`下線 ${rows.length}（和訳に出る ${count.translation}・働きの印 ${count.role}・人が読んだ ${count.read}）`)
  for (const problem of problems.slice(0, 50)) console.log(`❌ ${problem.id}\t${problem.n}\t${problem.slot}\t${problem.word}=${problem.gloss}：${problem.reason}`)
  if (problems.length) {
    console.log(`和訳と照らして読んでいない下線 ${problems.length}`)
    process.exitCode = 1
  } else console.log('✅ 下線の意味は全件、⑤和訳と照らして確かめてある')
}

if (import.meta.url === `file://${process.argv[1]}`) main()
