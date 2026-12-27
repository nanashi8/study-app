// ④文型の直訳の指示語・代名詞の訳と、役割と訳の助詞の食いちがいを全件拾い、どれも直したか読んで正しいと決めたものだけであること
// （requests/2026-12-11-svoc-pronoun-literal-audit.json）。2026-12-11 利用者「文型の指示語でthemの役がそれらをになっていない。
// そのほか文型の表示に誤りがないか確認しなさい。」拾い方と記録は scripts/svoc-literal-audit.mjs・docs/audits/svoc-literal-review.json。
// 直訳を変えて落ちたら、拾われた語句を読み、誤りは直訳の台帳を直し、正しいものだけ --stamp で押す。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readLedger, svocLiteralFindings } from '../scripts/svoc-literal-audit.mjs'
import { readingLiteralUnits } from '../src/data/reading-literal/index.js'
import { ALL_PASSAGES } from '../src/data/passages.js'

const result = await svocLiteralFindings()
const ledger = readLedger()
const unread = (kinds) => result.findings.filter((finding) => kinds.includes(finding.kind) && !(finding.key in ledger.reviewed))
  .map((finding) => `${finding.where} ${finding.note}：${finding.en} = ${finding.ja}`)

test('pronoun: 全2,753文の直訳で、指示語・代名詞の数・人と物・訳し落としの疑いは、全部読んで正しいと決めたものだけ', () => {
  // 2026-12-13 から、英作文の問題文の408まとまりも同じ物差しで拾う（requests/2026-12-13-writing-exam-layers.json）。2,753＋408。
  // 2026-12-15、名作に『ヘンリー・ライクロフトの私記』（83文）を足して 99本・2,836文（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-26、英作文の問題文を自分の文に書き直して数が動いた（requests/2026-12-26-copyright-and-exam-credit.json）。
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(result.sentences, 2753 + 400 + 83 + 109)
  assert.deepEqual(unread(['pronoun-number', 'pronoun-person', 'pronoun-drop']), [])
  // 利用者の例：AI の授業のきまりの them は「それらを」。
  const passage = ALL_PASSAGES.find((item) => item.id === 'p_3_ai_class_rules')
  const them = [1, 2].map((index) => readingLiteralUnits(passage.id, index, passage.sentences[index].en).find((unit) => unit.en === 'them')?.ja)
  assert.deepEqual(them, ['それらを', 'それらを'])
  const again = readingLiteralUnits(passage.id, 20, passage.sentences[20].en).find((unit) => unit.en.startsWith('will read them'))
  assert.equal(again.ja, 'もう一度それらを読みます')
})

test('role: 全2,753文の④の要素で、役割と直訳の助詞が食いちがう疑いは、全部読んで正しいと決めたものだけ', () => {
  assert.ok(result.units > 16000)
  assert.deepEqual(unread(['role-case']), [])
  // 記録に、今は拾われない古い語句（直したあとの残り）を置かない。
  const keys = new Set(result.findings.map((finding) => finding.key))
  assert.deepEqual(Object.keys(ledger.reviewed).filter((key) => !keys.has(key)), [])
})
