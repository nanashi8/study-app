// 熟語・構文の級を全件読み直した（2026-12-06、requests/2026-12-06-phrase-levels-all.json）。
// 1級・準1級だった435件は phrase-exam-level-review.js、2級以下だった1,913件は phrase-level-review-all.js。
import test from 'node:test'
import assert from 'node:assert/strict'
import { PHRASES, phrasesByLevel } from '../src/data/phrases.js'
import { PHRASE_LEVEL_OVERRIDE } from '../src/data/phrase-levels-override.js'
import { PHRASE_EXAM_LEVEL_REVIEW } from '../scripts/data/phrase-exam-level-review.js'
import { PHRASE_LEVEL_REVIEW_ALL } from '../scripts/data/phrase-level-review-all.js'

const LEVELS = new Set(['5', '4', '3', 'pre2', '2', 'pre1', '1'])
const byId = new Map(PHRASES.map((phrase) => [phrase.id, phrase]))

test('熟語・構文の全2,348件を、どちらかの台帳で1件ずつ読んだ級に置いている', () => {
  assert.equal(PHRASE_LEVEL_REVIEW_ALL.length, 1913)
  const rows = [...PHRASE_EXAM_LEVEL_REVIEW, ...PHRASE_LEVEL_REVIEW_ALL]
  assert.equal(new Set(rows.map((row) => row.id)).size, rows.length, '同じ id を2つの台帳で読んでいる')
  assert.equal(rows.length, PHRASES.length)
  for (const row of PHRASE_LEVEL_REVIEW_ALL) assert.ok(['5', '4', '3', 'pre2', '2'].includes(row.from), `${row.id} の作業前の級`)
  for (const row of rows) {
    const phrase = byId.get(row.id)
    assert.ok(phrase, `${row.id} がない`)
    assert.equal(phrase.phrase, row.phrase, `${row.id} の見出し`)
    assert.ok(LEVELS.has(row.to), `${row.id} の級`)
    assert.equal(phrase.level, row.to, `${row.id}（${row.phrase}）の級`)
    if (row.from !== row.to) assert.equal(PHRASE_LEVEL_OVERRIDE[row.id], row.to, `${row.id} の上書き`)
  }
  // 利用者が指摘した誤り
  assert.equal(PHRASES.find((phrase) => phrase.phrase === 'be busy with').level, '4')
})

test('直した級が、熟語・構文の級ごとの一覧と辞書に同じ級で出る', async () => {
  const { DICTIONARY_ENTRIES } = await import('../src/lib/dictionary.js')
  const dictionary = new Map(DICTIONARY_ENTRIES.map((entry) => [entry.id, entry]))
  for (const row of PHRASE_LEVEL_REVIEW_ALL.filter((item) => item.from !== item.to)) {
    const phrase = byId.get(row.id)
    assert.ok(phrasesByLevel(phrase.kind, phrase.level).some((item) => item.id === phrase.id), `${phrase.id} が級の一覧にない`)
    assert.equal(dictionary.get(`${phrase.kind}:${phrase.id}`)?.level, phrase.level, `${phrase.id} の辞書の級`)
  }
})
