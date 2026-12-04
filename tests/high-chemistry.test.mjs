// 高校の化学（共通テストの「化学」の範囲＝化学基礎＋化学）の冊が、学習指導要領の小項目をすべて扱い、
// 1単元ごとに要点・語句・問題がそろっていることの確認。
// 依頼台帳 requests/2026-12-04-high-school-common-test-100.json の chemistry-curriculum・chemistry-units。
// 2026-12-04 利用者「高校社会・理科を共通一次試験で100点を目指せるように問題や要点や黒塗りを実装しなさい。」→ 対象は「地総・歴総・地探・日探・物理・化学」。
// 母集団：学習指導要領（平成30年告示）の化学基礎・化学の内容の小項目すべて（docs/audits/high-science-curriculum.json）と、化学の冊の全単元。
// 数を入れる問題の答えを問題文の数から計算し直すのは tests/junior-social-science-answers.test.mjs（tests/high-science-recompute.mjs）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { subjectUnits } from '../src/data/subjects/index.js'
import { bookProblems } from './high-physics.test.mjs'

const CURRICULUM = JSON.parse(readFileSync(new URL('../docs/audits/high-science-curriculum.json', import.meta.url), 'utf8'))

test('化学の冊が、学習指導要領の化学基礎（14項目）・化学（19項目）の小項目をすべて単元の要点で扱う', () => {
  const items = new Set(CURRICULUM.chemistry.map((entry) => entry.item.replace(/（.*）$/u, '')))
  assert.equal(items.size, 33)
  assert.equal([...items].filter((item) => item.startsWith('化学基礎')).length, 14)
  assert.equal(subjectUnits('science', 'chemistry').length, 32)
  assert.deepEqual(bookProblems('chemistry', CURRICULUM.chemistry), [])
})
