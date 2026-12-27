// 長文の②語句の段で下線の下に出る意味を、全件⑤和訳と照らして確かめてあること
// （requests/2026-12-17-all-gloss-translation-check.json、2026-12-17 利用者：「First, の意味も間違っている。
// 全ての下線部が和訳に照らし合わせて正しいかも確認しなさい。」）。
// 和訳に言い方がそのまま出る意味は機械で、働きの印のまとまりに入る語はまとまりの訳の台帳
// （tests/reading-role-gloss-grammar.test.mjs）で、それ以外は1文ずつ読んだ台帳
// scripts/data/reading-gloss-translation-read.tsv で確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { contextGlossTargets } from '../scripts/reading-context-glosses.mjs'
import { shownGlossTargets, unreadGlosses, readLedger } from '../scripts/reading-gloss-translation-read.mjs'

const rows = shownGlossTargets()
const glossOf = (id, n, slot) => rows.find((row) => row.id === id && row.n === n && row.slot === String(slot))?.gloss

test('下線の意味は全件、和訳に出る・働きの印・1文ずつ読んだ台帳のどれかで確かめてある', () => {
  assert.equal(rows.length, contextGlossTargets().length, '画面に出る下線の意味の数が、押せる語・熟語の数と合わない')
  const count = { translation: 0, role: 0, read: 0 }
  for (const row of rows) count[row.kind]++
  // 2026-12-17、変化形の説明（haveの三人称単数 など）を和訳の言い方（あります など）に直し、和訳に出る下線に移った34件が減った
  // （requests/2026-12-17-form-description-glosses.json）。
  // 2026-12-26、英作文の問題文を自分の文に書き直して数が動いた（requests/2026-12-26-copyright-and-exam-credit.json）。
  // 2026-12-27、語彙強化の長文の和訳に抜けていた語句を足し、和訳に出る下線・関係詞の印に移った分が減って 13,328件
  // （requests/2026-12-27-rest-of-content-read.json）。
  assert.ok(count.read >= 13328, `1文ずつ読んだ下線が ${count.read} しかない`)
  const problems = unreadGlosses(rows)
  assert.deepEqual(problems.slice(0, 20).map((row) => `${row.id}#${row.n} ${row.slot} ${row.word}=${row.gloss}：${row.reason}`), [])
  assert.equal(problems.length, 0)
})

test('台帳の行は全部、今の画面の「人が読んだ」下線に当たる（消えた語の行を残さない）', () => {
  const read = new Set(rows.filter((row) => row.kind === 'read').map((row) => row.key))
  const stale = [...readLedger().keys()].filter((key) => !read.has(key))
  assert.deepEqual(stale.slice(0, 20), [])
})

test('文頭の First, は「まず」（「最初の」にしない）', () => {
  assert.equal(glossOf('p_5_school_open_day', 3, 0), 'まず')
  const wrong = rows.filter((row) => row.word === 'First' && /^First,/.test(row.en) && row.slot === '0' && /最初の/.test(row.gloss))
  assert.deepEqual(wrong.map((row) => `${row.id}#${row.n} ${row.gloss}`), [])
})

test('助動詞の may を「5月」にしない（月の May は数字か meadow の前だけ）', () => {
  const wrong = rows.filter((row) => /^may$/i.test(row.word) && /5月/.test(row.gloss) && !/\bMay (\d|meadow)/.test(row.en) && !/\bin May\b/.test(row.en))
  assert.deepEqual(wrong.map((row) => `${row.id}#${row.n} ${row.slot} ${row.en.slice(0, 60)}`), [])
})
