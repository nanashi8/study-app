// 長文の②語句の段で、単独では意味のない文法の働きをする語に、下線の下の印を付ける（requests/2026-12-15-aux-role-labels.json）。
// 2026-12-15 利用者：現在完了形を作る has は三単現の has ではなくて、現完 has にしてはどうか？文法的な役割が分かるように。
// 過完 have とか、進 are とか、仮 were とか。（確認への答え）印だけ・単独で意味のない文法的な役割を持つもの全て・
// ふつうの is は変更なし・be・have・do は本動詞まで曲線でつなぎ、印と動詞の意味を和訳に沿って出す・印は重ならなければ短縮。
// 対象は長文98本と英作文の問題文の be・have・do・to・it・there・関係詞・接続詞の全件。scripts/reading-role-labels.mjs が
// 英文の並び・文脈の意味・和訳から決め、決めにくい語と規則の直しは人が読んだ台帳 scripts/data/reading-role-label-review.tsv。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { roleLabelProblems } from '../scripts/reading-role-labels.mjs'
import { readingRoleAt } from '../src/data/reading-role-labels.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const { bySentence, problems } = roleLabelProblems()
const items = [...bySentence.values()].flat()
const LABELS = /^(?:仮)?(?:現完|過完|未完|完)?(?:進)?(?:受)?$|^(?:否|疑|強|否疑|仮|不|形主|形目|強構|非人|誘|関代|関副|接)$/u

test('全件で印が決まっていて、表と台帳が今の本文・文脈の意味と合う', () => {
  assert.deepEqual(problems, [])
  const counts = {}
  for (const item of items) counts[item.label] = (counts[item.label] ?? 0) + 1
  // 2026-12-15 の数（本文・台帳を変えたら数え直して理由を書く）。
  assert.deepEqual(counts, {
    不: 471, 受: 429, 関代: 323, 接: 275, 現完: 144, 進: 112, 否: 95, 過完: 67, 誘: 61, 形主: 40, 関副: 31, 疑: 23, 現完受: 18,
    形目: 12, 完: 11, 非人: 10, 進受: 8, 過完受: 6, 強: 4, 現完進: 4, 強構: 3, 否疑: 2, 仮: 1, 過完進: 1, 仮過完: 1,
  })
})

test('印は決めた名前だけで、be・have・do のまとまりは「印 本動詞の意味」、ほかは印だけ', () => {
  const bad = []
  for (const item of items) {
    if (!item.label || !LABELS.test(item.label)) bad.push(`名前 ${item.label}`)
    if (item.kind === 'chain' && item.main >= 0 && !new RegExp(`^${item.label} \\S`).test(item.gloss)) bad.push(`まとまり ${item.gloss}`)
    if (item.kind === 'single' && item.main < 0 && !item.meaning && item.gloss !== item.label) bad.push(`1語 ${item.gloss}`)
    if (/[／;；。]|beの過去分詞|三人称|haveの/.test(item.gloss)) bad.push(`意味 ${item.gloss}`)
  }
  assert.deepEqual(bad, [])
})

test('画面は表からまとまりを引き、押した語が印のまとまりに入っていれば熟語より先に開く', () => {
  const [[key, [first]]] = [...bySentence.entries()]
  const [id, n] = key.split('\t')
  const found = readingRoleAt(id, Number(n) - 1, first.indices[0])
  assert.deepEqual(found, { indices: first.indices, gloss: first.gloss })
  const component = read('src/components/LayeredReadingText.jsx')
  assert.match(component, /const role = readingRoleAt\(contextId, index, wordIndex\)/)
  assert.match(component, /\? \{ indices: role\.indices, gloss: role\.gloss, phrase: role\.indices\.length > 1 \}/)
})
