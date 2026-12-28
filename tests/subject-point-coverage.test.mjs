// 中学の社会・理科の要点で、全問題の答えと全重要語句を網羅し、黒塗りで隠せるか
// （依頼台帳 requests/2026-12-03-subject-point-blackout.json の points-cover-all-questions・points-cover-all-terms）。
// 2026-12-03 利用者「要点で全ての問題を網羅して、出題箇所や重要語句、黒塗りにして、タッチすれば見て、すぐ確認できる」。
// 母集団：中学の社会・理科の全102単元の問題（作業前 6,077問）と重要語句（作業前 3,501語）。
// 問題ごとに答えを書いた要点の文を1問ずつ読んで決め、問題と文の指紋を docs/audits/subject-point-coverage.json に残す。
import test from 'node:test'
import assert from 'node:assert/strict'
import { maskSegments } from '../src/lib/subjectPointMask.js'
import {
  juniorQuestions,
  juniorTerms,
  juniorUnits,
  pointCoverageProblems,
  shortAnswer,
} from '../scripts/checks/subject-point-coverage.mjs'

test('中学の社会・理科の全問題の答えと全重要語句が、同じ単元の要点の文に書かれ、黒塗りで隠れる', () => {
  assert.equal(juniorUnits().length, 102)
  assert.ok(juniorQuestions().length >= 6077, `問題 ${juniorQuestions().length}問`)
  assert.ok(juniorTerms().length >= 3501, `語句 ${juniorTerms().length}語`)
  assert.deepEqual(pointCoverageProblems(), [])
})

test('黒塗りは〖 〗の出題箇所と、2字以上の重要語句を長い順に重ならないように隠す', () => {
  const segments = maskSegments('〖低気圧〗の中心から、高気圧へ向かう気圧の差', { terms: ['気圧', '高気圧'] })
  assert.deepEqual(segments.map(({ text, hidden, kind }) => [text, hidden, kind ?? null]), [
    ['低気圧', true, 'mark'], ['の中心から、', false, null], ['高気圧', true, 'term'], ['へ向かう', false, null], ['気圧', true, 'term'], ['の差', false, null],
  ])
  assert.deepEqual(maskSegments('鉄は磁石につく', { terms: ['鉄'] }).filter((segment) => segment.hidden), [])
})

test('仮の国の名前の答えを見ないのは、その問題の図にその名前があるときだけで、本物の国名は必ず見る', () => {
  const figure = { type: 'ratio', rows: [{ label: 'A国' }, { label: 'B国' }] }
  assert.equal(shortAnswer({ kind: 'choice', answer: 'B国', figure }), null)
  assert.equal(shortAnswer({ kind: 'choice', answer: 'C国', figure }), 'C国')
  assert.equal(shortAnswer({ kind: 'choice', answer: 'B国' }), 'B国')
  for (const answer of ['中国', '韓国', '米国', '英国']) assert.equal(shortAnswer({ kind: 'choice', answer, figure }), answer)
})
