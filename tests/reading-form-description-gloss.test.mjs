// 長文の②語句の段で、下線の下に「haveの三人称単数」「doの過去」のような変化形の説明を出さない
// （requests/2026-12-17-form-description-glosses.json）。
// 2026-12-17 利用者：she has english classのところは、hasの下線の説明はありますでいいんじゃないの？
// 辞書の意味が1つの語は、その意味をそのまま下線の下に出していたので、has・had・does・did・been の変化形の説明が
// 働きの印の出ない78か所に出ていた。1件ずつ⑤和訳と照らして台帳 scripts/data/reading-context-gloss-decisions.tsv で決めた。
import test from 'node:test'
import assert from 'node:assert/strict'
import { buildContextGlosses, contextGlossTargets } from '../scripts/reading-context-glosses.mjs'
import { readingContextGloss } from '../src/data/reading-context-glosses.js'
import { readingRoleAt } from '../src/data/reading-role-labels.js'

const FORM_DESCRIPTION = /(?:の|が)(?:三人称|3人称|過去|複数|比較級|最上級|現在分詞|ing形|短縮|変化|活用|否定形|原形)|過去分詞|三単現/u

test('働きの印の出ない語の下線の下に、変化形の説明が1件もない（全件）', () => {
  const targets = contextGlossTargets()
  // 2026-12-26、英作文の問題文を自分の文に書き直して数が動いた（requests/2026-12-26-copyright-and-exam-credit.json）。
  // 2026-12-28、熟語の見出しの語（be 動詞・do not など）を熟語の語に入れ、1語ずつの対象が 93件減った
  // （requests/2026-12-16-phrase-arc-be-and-gloss-translation.json）。
  // 2026-12-28、1文に2回ある熟語の2つ目22か所を熟語の当たりに足した（requests/2026-12-28-phrase-second-occurrence.json）。
  assert.equal(targets.length, 46392 + 1244 - 93 - 24)
  const bad = []
  let checked = 0
  for (const target of targets) {
    if (target.slot.startsWith('p:')) continue
    if (readingRoleAt(target.id, target.n - 1, Number(target.slot))) continue
    checked += 1
    const gloss = readingContextGloss(target.id, target.n - 1, target.slot, target.meaning ?? '')
    if (FORM_DESCRIPTION.test(gloss)) bad.push(`${target.id} ${target.n} ${target.word}：${gloss}`)
  }
  assert.ok(checked > 30000, `確かめた語 ${checked}`)
  assert.deepEqual(bad, [])
})

test('表を作る道具の上でも、決めた意味に変化形の説明がない', () => {
  const { glosses } = buildContextGlosses()
  const bad = []
  for (const [key, { gloss }] of glosses) {
    const [id, n, slot] = key.split('\t')
    if (slot.startsWith('p:') || readingRoleAt(id, Number(n) - 1, Number(slot))) continue
    if (FORM_DESCRIPTION.test(gloss)) bad.push(`${key}：${gloss}`)
  }
  assert.deepEqual(bad, [])
})

test('利用者が挙げた has は「あります」', () => {
  assert.equal(readingContextGloss('p_5_lost_notebook', 2, '3', 'haveの三人称単数'), 'あります')
  assert.equal(readingContextGloss('p_5_school_open_day', 0, '2', 'haveの三人称単数'), 'あります')
})
