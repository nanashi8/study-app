// 大学入試の定番の英熟語が1級・準1級に置かれていた誤りの見直しと、入っていなかった定番の熟語の追加（2026-12-06）。
// requests/2026-12-06-phrase-exam-levels.json の受け入れ条件を守る。
import test from 'node:test'
import assert from 'node:assert/strict'
import { PHRASES, phrasesByLevel } from '../src/data/phrases.js'
import { PHRASE_LEVEL_OVERRIDE } from '../src/data/phrase-levels-override.js'
import { EXAM_CORE_PHRASES } from '../src/data/phrases-exam-core.js'
import { PHRASE_EXAM_LEVEL_REVIEW, LEVEL_REASONS } from '../scripts/data/phrase-exam-level-review.js'
import { EXAM_PHRASE_PROBE } from '../scripts/data/exam-phrase-probe.js'

const LEVEL_ORDER = ['5', '4', '3', 'pre2', '2', 'pre1', '1']
const byId = new Map(PHRASES.map((phrase) => [phrase.id, phrase]))
const reviewById = new Map(PHRASE_EXAM_LEVEL_REVIEW.map((row) => [row.id, row]))

test('作業前に1級・準1級だった熟語・構文435件を全件読み、決めた級がアプリの級になっている', () => {
  assert.equal(PHRASE_EXAM_LEVEL_REVIEW.length, 435)
  assert.equal(reviewById.size, 435, '同じ id が2回ある')
  const counts = {}
  for (const row of PHRASE_EXAM_LEVEL_REVIEW) {
    const key = `${row.from}:${row.kind}`
    counts[key] = (counts[key] ?? 0) + 1
  }
  assert.deepEqual(counts, { '1:idiom': 161, '1:syntax': 58, 'pre1:idiom': 158, 'pre1:syntax': 58 })
  for (const row of PHRASE_EXAM_LEVEL_REVIEW) {
    const phrase = byId.get(row.id)
    assert.ok(phrase, `${row.id} がない`)
    assert.equal(phrase.phrase, row.phrase, `${row.id} の見出し`)
    assert.equal(phrase.kind, row.kind, `${row.id} の種類`)
    assert.ok(LEVEL_REASONS[row.to], `${row.id} の級 ${row.to} に理由がない`)
    assert.equal(phrase.level, row.to, `${row.id}（${row.phrase}）の級`)
    if (row.from !== row.to) assert.equal(PHRASE_LEVEL_OVERRIDE[row.id], row.to, `${row.id} の上書き`)
  }
  // 今1級・準1級にあるものは、すべて読んだ台帳にある（読んでいないものを上の級に残さない）
  const unread = PHRASES.filter((phrase) => ['1', 'pre1'].includes(phrase.level) && !reviewById.has(phrase.id))
  assert.deepEqual(unread.map((phrase) => phrase.id), [])
})

const norm = (value) => value.toLowerCase()
  .replace(/[~〜…().,!?]/g, ' ')
  .replace(/\b(a|b|one's|oneself|doing|do|that|be)\b/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

test('大学受験の定番熟語の照合一覧の全件がアプリにあり、2級以下か、準1級以上なら級を読んだ判断がある', () => {
  assert.equal(EXAM_PHRASE_PROBE.length, 654)
  assert.equal(new Set(EXAM_PHRASE_PROBE.map((row) => row.query)).size, EXAM_PHRASE_PROBE.length)
  const byNorm = new Map()
  for (const phrase of PHRASES) {
    const key = norm(phrase.phrase)
    if (!byNorm.has(key)) byNorm.set(key, [])
    byNorm.get(key).push(phrase)
  }
  const missing = []
  const tooHigh = []
  for (const row of EXAM_PHRASE_PROBE) {
    const hits = row.phrase
      ? PHRASES.filter((phrase) => phrase.phrase === row.phrase)
      : byNorm.get(norm(row.query)) ?? []
    if (!hits.length) {
      missing.push(row.query)
      continue
    }
    const lowEnough = hits.some((phrase) => LEVEL_ORDER.indexOf(phrase.level) <= LEVEL_ORDER.indexOf('2'))
    const reasoned = hits.every((phrase) => reviewById.has(phrase.id))
    if (!lowEnough && !reasoned) tooHigh.push(`${row.query}（${hits.map((phrase) => phrase.level).join(',')}）`)
  }
  assert.deepEqual(missing, [], 'アプリにない定番の熟語')
  assert.deepEqual(tooHigh, [], '準1級以上で、級を読んだ判断がないもの')
})

test('足した熟語の全件に意味・例文・成り立ち・注意書きがあり、例文の和訳に意味が見える', () => {
  assert.equal(EXAM_CORE_PHRASES.length, 89)
  const allPhrases = new Map()
  for (const phrase of PHRASES) {
    const key = phrase.phrase.toLowerCase()
    assert.ok(!allPhrases.has(key), `見出しが重なる：${phrase.phrase}`)
    allPhrases.set(key, phrase)
  }
  for (const phrase of EXAM_CORE_PHRASES) {
    assert.match(phrase.id, /^exc_idm_[a-z0-9_]+$/)
    assert.ok(byId.has(phrase.id), `${phrase.id} が熟語の一覧にない`)
    assert.ok(LEVEL_ORDER.indexOf(phrase.level) <= LEVEL_ORDER.indexOf('2'), `${phrase.phrase} は2級以下に置く`)
    for (const field of ['meaning', 'origin', 'note']) assert.ok(phrase[field]?.trim(), `${phrase.phrase} の ${field}`)
    assert.ok(phrase.meanings.length >= 1)
    assert.ok(phrase.example.en.trim() && phrase.example.ja.trim(), `${phrase.phrase} の例文`)
    assert.ok(phrase.origin.includes('('), `${phrase.phrase} の成り立ちは部品の意味から書く`)
    // 和訳に、意味のどれかの2文字以上の部分が見える（〜・A などの記号を除く）
    const pieces = phrase.meanings
      .flatMap((meaning) => meaning.replace(/[〜（）()]/g, ' ').replace(/[A-Z]/g, ' ').split(/\s+/))
      .filter((piece) => piece.length >= 2)
    const visible = pieces.some((piece) => {
      for (let start = 0; start + 2 <= piece.length; start++) {
        if (phrase.example.ja.includes(piece.slice(start, start + 2))) return true
      }
      return false
    })
    assert.ok(visible, `${phrase.phrase} の和訳「${phrase.example.ja}」に意味「${phrase.meaning}」が見えない`)
  }
})

test('直した級と足した熟語が、熟語・構文の級ごとの一覧と辞書に同じ級で出る', async () => {
  const { DICTIONARY_ENTRIES } = await import('../src/lib/dictionary.js')
  const dictionary = new Map(DICTIONARY_ENTRIES.map((entry) => [entry.id, entry]))
  const targets = [
    ...PHRASE_EXAM_LEVEL_REVIEW.map((row) => byId.get(row.id)),
    ...EXAM_CORE_PHRASES.map((phrase) => byId.get(phrase.id)),
  ]
  for (const phrase of targets) {
    assert.ok(phrasesByLevel(phrase.kind, phrase.level).some((item) => item.id === phrase.id), `${phrase.id} が級の一覧にない`)
    assert.equal(dictionary.get(`${phrase.kind}:${phrase.id}`)?.level, phrase.level, `${phrase.id} の辞書の級`)
  }
})
