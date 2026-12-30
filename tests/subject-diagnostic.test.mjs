// 社会・理科の実力診断（依頼台帳 requests/2026-12-27-junior-subject-diagnostic.json の
// deck-covers-every-unit・result-finds-weak-units・connected-and-saved）。中学の全102単元と、高校の社会の全139単元
// （requests/2026-12-30-high-school-social-diagnostic.json）で確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { getSubjectQuestion, isHighSchoolBook, subjectUnits } from '../src/data/subjects/index.js'
import { EXAM_FREQUENCY } from '../src/data/subjects/examFrequency.js'
import {
  SUBJECT_DIAGNOSTIC_ROUND,
  SUBJECT_DIAGNOSTIC_SCOPES,
  examFrequencyOf,
  nextSubjectDiagnosticRound,
  pickSubjectDiagnosticQuestion,
  readSubjectDiagnosticScope,
  subjectDiagnosticHistory,
  subjectDiagnosticOrder,
  subjectDiagnosticPool,
  subjectDiagnosticPracticeIds,
  subjectDiagnosticScopeOfBook,
  subjectDiagnosticUnits,
  summarizeSubjectDiagnostic,
  summarizeSubjectDiagnosticRound,
} from '../src/lib/subjectDiagnostic.js'
import {
  emptySubjectDiagnostics,
  normalizeSubjectDiagnostics,
  recordSubjectDiagnosticAnswer,
  startSubjectDiagnostic,
  subjectDiagnosticVerdict,
} from '../src/lib/subjectDiagnosticRecord.js'

// 範囲ごとの単元の数。社会は3つの範囲で、社会アプリの全単元を1回ずつふくむ。
const SUBJECTS = { social: 58, science: 44, highGeography: 49, highHistory: 90 }
const HIGH_BOOKS = { highGeography: ['geoSogo', 'geoTankyu'], highHistory: ['hisSogo', 'jhsTankyu'] }
const answer = (record, subject, id, ok) => recordSubjectDiagnosticAnswer(record, subject, getSubjectQuestion(id).unitId, id, ok)

// 1回を最後まで解く。okOf(単元 id, その単元の何問目か) で正誤を決める。
function runAttempt(record, subject, okOf) {
  let next = record
  const asked = {}
  const rounds = []
  for (let guard = 0; guard < 100; guard += 1) {
    const ids = nextSubjectDiagnosticRound(next, subject)
    if (!ids.length) return { record: next, asked, rounds }
    rounds.push(ids)
    for (const id of ids) {
      const { unitId } = getSubjectQuestion(id)
      const slot = (asked[unitId] ??= []).push(id) - 1
      next = answer(next, subject, id, okOf(unitId, slot))
    }
  }
  throw new Error('診断が終わらない')
}

// 出来の全部の型：2問とも正解・1問目か2問目だけまちがえて確かめが正解／まちがい・2問ともまちがい。
const PATTERNS = [
  { answers: [true, true], verdict: 'ok' },
  { answers: [false, true, true], verdict: 'unsure' },
  { answers: [true, false, true], verdict: 'unsure' },
  { answers: [false, true, false], verdict: 'weak' },
  { answers: [true, false, false], verdict: 'weak' },
  { answers: [false, false, true], verdict: 'weak' },
  { answers: [false, false, false], verdict: 'weak' },
]

for (const [subject, total] of Object.entries(SUBJECTS)) {
  const units = subjectDiagnosticUnits(subject)

  test(`${subject}：範囲の冊の全${total}単元だけを1回ずつ出す`, () => {
    assert.equal(units.length, total)
    if (HIGH_BOOKS[subject]) assert.deepEqual([...new Set(units.map((unit) => unit.book))], HIGH_BOOKS[subject])
    else assert.ok(units.every((unit) => !isHighSchoolBook(unit.book)))
    const order = subjectDiagnosticOrder(subject)
    assert.deepEqual(order.map((unit) => unit.id).sort(), units.map((unit) => unit.id).sort())
    // どの区切りで止めても、冊の進み方の差が1割を超えない。
    const books = [...new Set(units.map((unit) => unit.book))]
    for (let end = SUBJECT_DIAGNOSTIC_ROUND * 2; end < total; end += SUBJECT_DIAGNOSTIC_ROUND) {
      const shares = books.map((book) => order.slice(0, end).filter((unit) => unit.book === book).length / units.filter((unit) => unit.book === book).length)
      assert.ok(Math.max(...shares) - Math.min(...shares) <= 0.1, `${end}単元で ${shares}`)
    }
  })

  test(`${subject}：全${total}単元の対象の問題は、入試の段の自動で採点できる形だけで、5回受けても足りる`, () => {
    for (const unit of units) {
      const pool = subjectDiagnosticPool(unit)
      assert.ok(pool.length >= 15, `${unit.id} ${pool.length}問`)
      assert.ok(pool.every((question) => question.level === 'exam' && ['choice', 'number', 'order'].includes(question.kind)), unit.id)
    }
  })

  test(`${subject}：全単元で2問、まちがえた単元だけ3問を出し、答えたとおりの出来になる`, () => {
    // 型を1つずつずらし、どの単元でも全部の型を試す。
    for (let shift = 0; shift < PATTERNS.length; shift += 1) {
      const patternOf = new Map(units.map((unit, index) => [unit.id, PATTERNS[(index + shift) % PATTERNS.length]]))
      const started = startSubjectDiagnostic(emptySubjectDiagnostics(), subject, 100, 1000 + shift)
      const { record, asked, rounds } = runAttempt(started, subject, (id, slot) => patternOf.get(id).answers[slot])
      const summary = summarizeSubjectDiagnostic(record, subject)
      assert.equal(summary.finished, true)
      assert.equal(Object.keys(asked).length, total)
      for (const unit of units) {
        const { answers, verdict } = patternOf.get(unit.id)
        const ids = asked[unit.id]
        assert.equal(ids.length, answers.length, `${unit.id} の出題数`)
        assert.equal(new Set(ids).size, ids.length, `${unit.id} に同じ問題`)
        const questions = ids.map(getSubjectQuestion)
        assert.ok(questions.every((question) => question.level === 'exam' && question.kind !== 'written'))
        const sets = questions.map((question) => question.set).filter(Boolean)
        assert.equal(new Set(sets).size, sets.length, `${unit.id} に同じ資料の問題`)
        const keys = questions.map((question) => (question.kind === 'order' ? question.items.join() : String(question.answer)))
        assert.equal(new Set(keys).size, keys.length, `${unit.id} に同じ答えの問題 ${keys}`)
        assert.equal(summary.verdictOf(unit), verdict, unit.id)
      }
      // 弱点・あやふやは入試の出題が多い順で、もれも余りもない。
      for (const verdict of ['weak', 'unsure']) {
        const listed = summary[verdict]
        assert.deepEqual(listed.map((unit) => unit.id).sort(), units.filter((unit) => patternOf.get(unit.id).verdict === verdict).map((unit) => unit.id).sort())
        const counts = listed.map(examFrequencyOf)
        assert.deepEqual(counts, [...counts].sort((a, b) => b - a))
        for (const unit of listed) assert.equal(examFrequencyOf(unit), EXAM_FREQUENCY[subject][unit.id])
      }
      // マップの四角は全単元に1つずつ。
      assert.deepEqual(summary.books.flatMap((row) => row.parts.flatMap((part) => part.units.map((unit) => unit.id))), units.map((unit) => unit.id))
      // 1区切り目は10問で、同じ単元の2問は続かない。
      assert.equal(rounds[0].length, SUBJECT_DIAGNOSTIC_ROUND * 2)
      for (const ids of rounds) {
        const seen = ids.map((id) => getSubjectQuestion(id).unitId)
        if (new Set(seen).size > 1) assert.ok(seen.every((id, index) => index === 0 || id !== seen[index - 1]), seen.join())
      }
    }
  })

  // 2026-12-27：区切りの終わりが「まちがえた単元」をすすめ、弱点・あやふやと食い違っていた。
  test(`${subject}：どの区切りの終わりも、全${total}単元ですすめる単元が判定の弱点・あやふやと同じ`, () => {
    for (let shift = 0; shift < PATTERNS.length; shift += 1) {
      const patternOf = new Map(units.map((unit, index) => [unit.id, PATTERNS[(index + shift) % PATTERNS.length]]))
      let record = startSubjectDiagnostic(emptySubjectDiagnostics(), subject, 100, 2000 + shift)
      const slots = {}
      const told = { weak: [], unsure: [] }
      let waiting = []
      for (let ids = nextSubjectDiagnosticRound(record, subject); ids.length; ids = nextSubjectDiagnosticRound(record, subject)) {
        // 前の区切りで「次に確かめる」とした単元が、同じ順でこの区切りの初めに出る。
        assert.deepEqual(ids.slice(0, waiting.length).map((id) => getSubjectQuestion(id).unitId), waiting)
        for (const id of ids) {
          const { unitId } = getSubjectQuestion(id)
          const slot = slots[unitId] ?? 0
          slots[unitId] = slot + 1
          record = answer(record, subject, id, patternOf.get(unitId).answers[slot])
        }
        const round = summarizeSubjectDiagnosticRound(record, subject, ids)
        const summary = summarizeSubjectDiagnostic(record, subject)
        const asked = new Set(ids.map((id) => getSubjectQuestion(id).unitId))
        for (const verdict of ['weak', 'unsure']) {
          assert.deepEqual(round[verdict].map((unit) => unit.id), summary[verdict].filter((unit) => asked.has(unit.id)).map((unit) => unit.id))
          told[verdict].push(...round[verdict].map((unit) => unit.id))
        }
        waiting = round.pending.map((unit) => unit.id)
        assert.deepEqual([...waiting].sort(), units.filter((unit) => summary.verdictOf(unit) === 'pending').map((unit) => unit.id).sort())
      }
      assert.deepEqual(waiting, [])
      // 1回を通すと、弱点・あやふやの全単元を1度ずつすすめる。
      for (const verdict of ['weak', 'unsure']) {
        assert.deepEqual(told[verdict].sort(), units.filter((unit) => patternOf.get(unit.id).verdict === verdict).map((unit) => unit.id).sort())
      }
    }
  })

  // 高校の単元は対象の問題が15問の所があり、同じ資料・同じ答えを避けると5回目に前の問題が戻る。
  const freshAttempts = HIGH_BOOKS[subject] ? 4 : 5
  test(`${subject}：続けて${freshAttempts}回受けても、全単元で前の回までと同じ問題が出ない`, () => {
    let record = emptySubjectDiagnostics()
    const seen = new Set()
    for (let attempt = 0; attempt < freshAttempts; attempt += 1) {
      const result = runAttempt(startSubjectDiagnostic(record, subject, 100 + attempt, attempt * 77 + 5), subject, () => false)
      for (const id of Object.values(result.asked).flat()) {
        assert.ok(!seen.has(id), `第${attempt + 1}回に ${id} がまた出た`)
        seen.add(id)
      }
      record = result.record
    }
    assert.equal(seen.size, total * 3 * freshAttempts)
    const history = subjectDiagnosticHistory(record, subject)
    assert.deepEqual(history.map((row) => row.attempt), Array.from({ length: freshAttempts }, (_, index) => freshAttempts - 1 - index))
    assert.deepEqual(history[0].change, { attempt: freshAttempts - 2, weak: 0 })
  })

  test(`${subject}：弱点の単元の要点と演習に、全${total}単元で中身がある`, () => {
    for (const unit of units) {
      assert.ok(unit.points.length > 0, unit.id)
      const ids = subjectDiagnosticPracticeIds([unit])
      assert.ok(ids.length >= 15 && ids.every((id) => getSubjectQuestion(id)?.unitId === unit.id), unit.id)
    }
  })
}

test('範囲は社会アプリの全単元を1回ずつふくみ、冊から範囲が決まり、記録・出題数の表と同じ ID を使う', () => {
  assert.deepEqual(Object.keys(SUBJECT_DIAGNOSTIC_SCOPES).sort(), Object.keys(SUBJECTS).sort())
  assert.deepEqual(Object.keys(emptySubjectDiagnostics()).sort(), Object.keys(SUBJECTS).sort())
  assert.deepEqual(Object.keys(EXAM_FREQUENCY).sort(), Object.keys(SUBJECTS).sort())
  const social = ['social', 'highGeography', 'highHistory'].flatMap(subjectDiagnosticUnits).map((unit) => unit.id)
  assert.deepEqual(social.sort(), subjectUnits('social').map((unit) => unit.id).sort())
  for (const scopeId of Object.keys(SUBJECTS)) {
    for (const unit of subjectDiagnosticUnits(scopeId)) assert.equal(subjectDiagnosticScopeOfBook(unit.subject, unit.book).id, scopeId, unit.id)
  }
  assert.equal(subjectDiagnosticScopeOfBook('social', 'junior').id, 'social')
  assert.equal(subjectDiagnosticScopeOfBook('science', 'physics').id, 'science')
  // 前の版の開き方（true）は中学の範囲。ほかの教科の範囲・知らない値は受け付けない。
  assert.equal(readSubjectDiagnosticScope('social', true), 'social')
  assert.equal(readSubjectDiagnosticScope('social', 'highHistory'), 'highHistory')
  for (const value of [undefined, null, false, 'science', 'x', 'toString']) assert.equal(readSubjectDiagnosticScope('social', value), null)
})

test('範囲ごとに記録が分かれ、中学だけの前の版の記録に高校の記録を足しても中学の記録は変わらない', () => {
  const { record } = runAttempt(startSubjectDiagnostic(emptySubjectDiagnostics(), 'social', 3, 9), 'social', () => true)
  const old = { social: record.social, science: record.science }
  const { record: next } = runAttempt(startSubjectDiagnostic(old, 'highGeography', 4, 1), 'highGeography', () => false)
  assert.deepEqual(next.social, record.social)
  assert.deepEqual(next.highHistory, { current: null, history: [] })
  assert.equal(summarizeSubjectDiagnostic(next, 'highGeography').counts.weak, 49)
  assert.deepEqual(recordSubjectDiagnosticAnswer(next, 'highGeography', 'hso-01', 'hso-01-q09', true), next)
})

test('単元の1問目だけ解いてやめても、同じ問題の続きから解ける', () => {
  const started = startSubjectDiagnostic(emptySubjectDiagnostics(), 'social', 1, 42)
  const first = nextSubjectDiagnosticRound(started, 'social')
  assert.deepEqual(nextSubjectDiagnosticRound(started, 'social'), first)
  const partial = answer(answer(started, 'social', first[0], true), 'social', first[1], false)
  const next = nextSubjectDiagnosticRound(partial, 'social')
  assert.deepEqual([...next].sort(), first.slice(2).sort())
})

test('確かめの問題は、次の区切りの初めに出る', () => {
  let record = startSubjectDiagnostic(emptySubjectDiagnostics(), 'science', 1, 42)
  const first = nextSubjectDiagnosticRound(record, 'science')
  first.forEach((id, index) => { record = answer(record, 'science', id, index !== 2) })
  const missed = getSubjectQuestion(first[2]).unitId
  const next = nextSubjectDiagnosticRound(record, 'science')
  assert.equal(next.length, 11)
  assert.equal(getSubjectQuestion(next[0]).unitId, missed)
})

test('解き直しは診断の記録を変えず、ほかの教科・ない単元の答えは受け付けない', () => {
  const started = startSubjectDiagnostic(emptySubjectDiagnostics(), 'social', 1, 7)
  const [id] = nextSubjectDiagnosticRound(started, 'social')
  const missed = answer(started, 'social', id, false)
  assert.deepEqual(answer(missed, 'social', id, true), missed)
  assert.deepEqual(recordSubjectDiagnosticAnswer(missed, 'social', 'gso-01', 'gso-01-q01', true), missed)
  assert.deepEqual(recordSubjectDiagnosticAnswer(missed, 'science', 'sc1-01', 'sc1-01-q01', true), missed)
  assert.deepEqual(missed.science, { current: null, history: [] })
})

test('途中で受け直しても前の回は履歴に残り、回の番号が重ならない', () => {
  let record = startSubjectDiagnostic(emptySubjectDiagnostics(), 'science', 1, 7)
  record = answer(record, 'science', nextSubjectDiagnosticRound(record, 'science')[0], true)
  record = startSubjectDiagnostic(record, 'science', 2, 8)
  assert.equal(record.science.current.attempt, 1)
  assert.deepEqual(record.science.history.map((entry) => entry.attempt), [0])
  assert.equal(summarizeSubjectDiagnostic(record, 'science', 0).counts.pending, 1)
})

test('壊れた記録・前の版の記録を読んでも落ちず、正しい記録は変わらない', () => {
  for (const value of [undefined, null, [], 'x', { social: 1 }, { social: { current: { attempt: 'a' }, history: [null, { attempt: 0, units: { 'geo-01': 'x', no: [] } }] } }]) {
    const record = normalizeSubjectDiagnostics(value)
    assert.deepEqual(Object.keys(record).sort(), Object.keys(SUBJECTS).sort())
    assert.equal(summarizeSubjectDiagnostic(record, 'social'), null)
  }
  const { record } = runAttempt(startSubjectDiagnostic(emptySubjectDiagnostics(), 'social', 3, 9), 'social', (id, slot) => slot > 0)
  assert.deepEqual(normalizeSubjectDiagnostics(JSON.parse(JSON.stringify(record))), record)
})

test('20回分の全単元の記録が、中学の社会と理科で300KB、4つの範囲を合わせて700KBに収まる', () => {
  let record = emptySubjectDiagnostics()
  for (const subject of Object.keys(SUBJECTS)) {
    for (let attempt = 0; attempt < 22; attempt += 1) {
      record = startSubjectDiagnostic(record, subject, attempt, attempt)
      for (const unit of subjectDiagnosticUnits(subject)) {
        for (const question of subjectDiagnosticPool(unit).slice(0, 3)) record = answer(record, subject, question.id, false)
      }
    }
    assert.equal(record[subject].history.length, 20)
  }
  const size = (ids) => JSON.stringify(ids.map((id) => record[id])).length
  assert.ok(size(['social', 'science']) < 300_000, String(size(['social', 'science'])))
  assert.ok(size(Object.keys(SUBJECTS)) < 700_000, String(size(Object.keys(SUBJECTS))))
})

test('出来の決め方', () => {
  assert.equal(subjectDiagnosticVerdict([]), 'todo')
  assert.equal(subjectDiagnosticVerdict([{ id: 'a', ok: true }]), 'pending')
  assert.equal(subjectDiagnosticVerdict([{ id: 'a', ok: true }, { id: 'b', ok: false }]), 'pending')
  for (const { answers, verdict } of PATTERNS) assert.equal(subjectDiagnosticVerdict(answers.map((ok, index) => ({ id: String(index), ok }))), verdict)
  assert.equal(pickSubjectDiagnosticQuestion(subjectDiagnosticUnits('social')[0], { exclude: subjectDiagnosticUnits('social')[0].questions.map((question) => question.id) }), null)
})

test('保存・クラウド同期・持ち運び・記録を消す画面・入口・演習の画面につながっている', () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
  for (const path of ['src/lib/cloudSync.js', 'src/lib/progressCode.js', 'src/lib/progressReset.js', 'src/store/useStore.js']) assert.match(read(path), /subjectDiagnostics/u, path)
  const app = read('src/App.jsx')
  assert.match(app, /socialDiagnostic: SocialDiagnosticScreen/u)
  assert.match(app, /scienceDiagnostic: ScienceDiagnosticScreen/u)
  assert.match(read('src/screens/SubjectHome.jsx'), /navigate\(meta\.screens\.diagnostic, \{ scope: diagnosticScope\.id \}\)/u)
  assert.match(read('src/screens/SubjectPractice.jsx'), /if \(diagnostic\) recordDiagnosticAnswer\(diagnostic, question\.unitId, question\.id, result === 'correct'\)/u)
})
