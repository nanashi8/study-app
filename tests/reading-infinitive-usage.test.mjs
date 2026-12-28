// 長文の②語句の段で、不定詞の to を動詞までつなぎ、用法の印と和訳に合う訳を出し、下のボックスに用法の名前と文の訳を出す
// （requests/2026-12-15-infinitive-usage-gloss.json）。
// 2026-12-15 利用者：to deal withで、toが不としか表示されないが、〜すること、で下に出るボックスには、不定詞の名詞的用法なり、
//   和訳にあった訳を表示するべきではないか？（確認への答え：to から動詞までつなぎ用法と訳／ボックスは用法の名前と文の訳）
// 働きの印の表の不定詞のまとまりの全件で、印・訳・用法の鍵・直訳の訳がそろい、「不」だけの印が残っていないことを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { READING_ROLE_LABELS, readingRoleAt } from '../src/data/reading-role-labels.js'
import { INFINITIVE_USAGES, INFINITIVE_LABELS } from '../src/data/reading-infinitive-usages.js'
import { contextGlossTexts } from '../scripts/reading-context-glosses.mjs'
import { tokenize } from '../src/lib/text.js'

const texts = Object.fromEntries(contextGlossTexts().map((text) => [text.id, text.sentences]))
const wordsOf = (id, n) => tokenize(texts[id][n - 1].text).filter((token) => token.word).map((token) => token.word.toLowerCase())
const infinitives = []
let bare = 0
for (const [id, byNumber] of Object.entries(READING_ROLE_LABELS)) {
  for (const [n, items] of Object.entries(byNumber)) {
    for (const [indices, gloss, usage, unitJa] of items) {
      if (gloss === '不') bare += 1
      if (usage) infinitives.push({ id, n: Number(n), indices: indices.split(',').map(Number), gloss, usage, unitJa })
    }
  }
}

test('不定詞の to は全件、用法の印と訳のまとまりになり、「不」だけの印は残らない', () => {
  // 2026-12-15：前の「不」は 471か所（人が読んで不と決めた6か所を足して 477）。前置詞の to 8か所（構造台帳の前置詞句）と、
  // have to・want to・ought to・going to などの to 15か所（台帳）は印を外し、454か所を用法のまとまりにした。用法は構造台帳から 443、
  // 人が読んだ台帳 scripts/data/reading-infinitive-review.tsv から 11。訳は直訳から 327、台帳に人が書いたもの 127。
  assert.equal(bare, 0)
  // 2026-12-15、名作にライクロフトの私記を足して12か所（用法はどれも構造台帳から、訳は2か所を台帳で直した。requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-26、英作文の問題文を自分の文に書き直して数が動いた（requests/2026-12-26-copyright-and-exam-credit.json）。
  // 2026-12-28、begin to・needed to・are to・enough to の to が熟語の語になった（requests/2026-12-28-phrase-second-occurrence.json）。
  assert.equal(infinitives.length, 454 + 12 - 26 + 4 - 4)
  const problems = []
  for (const item of infinitives) {
    const words = wordsOf(item.id, item.n)
    const where = `${item.id}#${item.n} ${item.indices.map((at) => words[at]).join(' ')}`
    if (!INFINITIVE_USAGES[item.usage]) problems.push(`${where}：用法の鍵 ${item.usage} がない`)
    // 否定の不定詞（not to copy）は not から下線を引く（2026-12-17、requests/2026-12-17-role-gloss-grammar.json）。
    const first = /^(?:not|never)$/i.test(words[item.indices[0]]) ? 1 : 0
    if (words[item.indices[first]] !== 'to') problems.push(`${where}：まとまりが to で始まらない`)
    const match = /^(不[名形副補])(受|進|現完)? (\S.*)$/u.exec(item.gloss)
    if (!match) {
      problems.push(`${where}：下線の下が「印 訳」の形でない（${item.gloss}）`)
      continue
    }
    const label = INFINITIVE_LABELS[item.usage]
    if (match[1] !== label) problems.push(`${where}：印 ${match[1]} が用法 ${item.usage} と合わない`)
    if (/[」』）]$|^[（「]|[、。]$/u.test(match[3]) && !/（[^）]*）/u.test(match[3])) problems.push(`${where}：訳の端に記号が残る（${match[3]}）`)
    if (match[3].length > 20) problems.push(`${where}：訳が長すぎる（${match[3]}）`)
  }
  assert.deepEqual(problems, [])
})

test('用法の名前と訳し方は全部の鍵にあり、下のボックスに出す', () => {
  for (const [key, info] of Object.entries(INFINITIVE_USAGES)) {
    assert.ok(info.name && info.hint, key)
  }
  const used = new Set(infinitives.map((item) => item.usage))
  assert.deepEqual([...used].sort(), Object.keys(INFINITIVE_USAGES).sort())
  const source = readFileSync(new URL('../src/components/LayeredReadingText.jsx', import.meta.url), 'utf8')
  assert.match(source, /data-reading-infinitive-name/)
  assert.match(source, /この文では：/)
})

test('To deal with this problem は副詞的用法（目的）で、to deal with の3語をつなぎ「不副 対応するために」', () => {
  const role = readingRoleAt('br2_renewable_energy', 2, 0)
  assert.deepEqual(role.indices, [0, 1, 2])
  assert.equal(role.gloss, '不副 対応するために')
  assert.equal(role.usage, 'purpose')
  assert.equal(INFINITIVE_USAGES[role.usage].name, '不定詞の副詞的用法（目的）')
  assert.match(role.unitJa, /対応するために/)
})
