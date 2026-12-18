// 社会・理科の図の分かりやすさ（依頼台帳 requests/2026-12-18-subject-figure-clarity.json）。
// 2026-12-18 利用者「中学高校社会理科の図の表現度が低く分かりづらいものについて改善しなさい。」
//   全部の図を描いて1枚ずつ見て、分かりにくい図（weak）を書き直した（src/data/subjects/figureClarityFixTable.js）。
//   図の中身が変わると台帳にない図として止まるので、描いて見直してから scripts/checks/subject-figure-clarity.mjs --stamp する。
import test from 'node:test'
import assert from 'node:assert/strict'
import { clarityProblems, readClarityLedger, subjectFigures } from '../scripts/checks/subject-figure-clarity.mjs'
import { clarityFixedFigure, figureClarityHash } from '../src/data/subjects/figureClarityFixes.js'
import { CLARITY_FIX_TABLE } from '../src/data/subjects/figureClarityFixTable.js'

const figures = subjectFigures()
const ledger = readClarityLedger()

test('社会・理科の全部の図が台帳にあり、分かりにくいまま残る図がない', () => {
  assert.ok(figures.length >= 5000, `図の数 ${figures.length}`)
  assert.deepEqual(clarityProblems(figures, ledger), [])
})

test('分かりにくかった図を直した記録が残り、直しの表は場所ごとに元の図の指紋を持つ', () => {
  assert.ok(ledger.improved.length >= 200, `直した記録 ${ledger.improved.length}`)
  const entries = Object.entries(CLARITY_FIX_TABLE)
  assert.ok(entries.length >= 300, `直しの表 ${entries.length}`)
  for (const [where, entry] of entries) {
    assert.match(where, /^[a-z0-9]+-\d+-[pq]\d+(\.\d+)?$/, where)
    assert.equal(typeof entry.from, 'string', `${where} の元の図の指紋`)
    assert.equal(typeof entry.fix, 'function', `${where} の直し`)
  }
})

test('元の図が変わったときは、古い直しを黙って重ねずに止める', () => {
  const [where] = Object.keys(CLARITY_FIX_TABLE)
  assert.throws(() => clarityFixedFigure(where, { type: 'table', columns: ['変わった図'], rows: [] }))
  assert.equal(typeof figureClarityHash({ type: 'table' }), 'string')
})

test('直しの表の元の図の指紋は、Node とブラウザで最後の桁がちがう座標でも同じになる（ずれるとブラウザでアプリが開かない）', () => {
  // 2026-12-18、等速円運動の図（Math.cos・Math.sin で作った円の点）の指紋がブラウザだけ合わず、アプリが開かなかった。
  const circle = Array.from({ length: 24 }, (_, index) => [2 * Math.cos((index * Math.PI) / 12), 2 * Math.sin((index * Math.PI) / 12)])
  const nudged = circle.map(([x, y]) => [x * (1 + 2e-16), y + Number.EPSILON * Math.abs(y)])
  assert.equal(figureClarityHash({ type: 'sketch', paths: [{ pts: circle }] }), figureClarityHash({ type: 'sketch', paths: [{ pts: nudged }] }))
  assert.notEqual(figureClarityHash({ type: 'sketch', paths: [{ pts: circle }] }), figureClarityHash({ type: 'sketch', paths: [{ pts: circle.slice(1) }] }))
})
