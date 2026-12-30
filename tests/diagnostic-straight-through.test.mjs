// 全部の実力診断を通しで解き、どこで中断しても途中までの弱点が分かること
// （依頼台帳 requests/2026-12-30-diagnostic-straight-through.json）。
// 単元別の診断の全7範囲（文法3・中学社会・高校地理・高校歴史・中学理科）と、学習診断の28問を、画面と同じ部品で確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { getGrammar } from '../src/data/grammar.js'
import { getSubjectQuestion } from '../src/data/subjects/index.js'
import { DIAGNOSTIC_CHECK_GAP, normalizeDiagnosticProgress } from '../src/lib/diagnosticRun.js'
import {
  GRAMMAR_DIAGNOSTIC_SCOPES,
  grammarDiagnosticRunAfter,
  grammarDiagnosticUnitKey,
  grammarDiagnosticUnits,
  nextGrammarDiagnosticRun,
  recordGrammarDiagnosticAnswer,
  startGrammarDiagnostic,
  summarizeGrammarDiagnostic,
} from '../src/lib/grammarDiagnostic.js'
import {
  SUBJECT_DIAGNOSTIC_SCOPES,
  nextSubjectDiagnosticRun,
  subjectDiagnosticRunAfter,
  subjectDiagnosticUnits,
  summarizeSubjectDiagnostic,
} from '../src/lib/subjectDiagnostic.js'
import { emptySubjectDiagnostics, recordSubjectDiagnosticAnswer, startSubjectDiagnostic } from '../src/lib/subjectDiagnosticRecord.js'
import { UNKNOWN_DIAGNOSTIC_ANSWER, scoreDiagnostic, summarizeStoppedDiagnostic } from '../src/lib/diagnostic.js'
import { buildDiagnosticQuestions, resumeDiagnostic } from '../src/lib/diagnosticQuestions.js'
import { decodeProgress, encodeProgress } from '../src/lib/progressCode.js'

const TOTALS = { high: 43, kyotsu: 95, nankan: 127, social: 58, highGeography: 49, highHistory: 90, science: 44 }

// 画面が使う関数だけを、文法と社会・理科で同じ形にそろえる。base は、確かめの前に出す問題の数。
const grammarKey = (id) => { const item = getGrammar(id); return grammarDiagnosticUnitKey(item.level, item.topic) }
const DIAGNOSTICS = [
  ...GRAMMAR_DIAGNOSTIC_SCOPES.map(({ id: scope }) => ({
    scope,
    base: 1,
    units: grammarDiagnosticUnits(scope).map((unit) => unit.key),
    start: () => startGrammarDiagnostic(null, scope, 1, 77),
    run: (record) => nextGrammarDiagnosticRun(record),
    unitOf: grammarKey,
    answer: (record, id, ok) => recordGrammarDiagnosticAnswer(record, id, ok, 1),
    after: (record, ids, id, index) => grammarDiagnosticRunAfter(record, ids, id, index),
    summary: (record) => summarizeGrammarDiagnostic(record),
    keyOf: (unit) => unit.key,
  })),
  ...Object.keys(SUBJECT_DIAGNOSTIC_SCOPES).map((scope) => ({
    scope,
    base: 2,
    units: subjectDiagnosticUnits(scope).map((unit) => unit.id),
    start: () => startSubjectDiagnostic(emptySubjectDiagnostics(), scope, 1, 77),
    run: (record) => nextSubjectDiagnosticRun(record, scope),
    unitOf: (id) => getSubjectQuestion(id).unitId,
    answer: (record, id, ok) => recordSubjectDiagnosticAnswer(record, scope, getSubjectQuestion(id).unitId, id, ok),
    after: (record, ids, id, index) => subjectDiagnosticRunAfter(record, scope, ids, getSubjectQuestion(id).unitId, index),
    summary: (record) => summarizeSubjectDiagnostic(record, scope),
    keyOf: (unit) => unit.id,
  })),
]

// 答え方：何番目の問題かで正誤を決める。
const WAYS = {
  全問正解: () => true,
  全問まちがい: () => false,
  まちがいまじり: (n) => n % 3 !== 0 && n % 7 !== 2,
}

// そこまでの答えから、決まりどおりの出来を別に計算する。
function expectedVerdict(answers, base) {
  if (!answers?.length) return 'todo'
  const wrong = answers.filter((ok) => !ok).length
  if (answers.length < base) return 'pending'
  if (answers.length === base) return wrong ? 'pending' : 'ok'
  return answers.filter(Boolean).length >= base ? 'unsure' : 'weak'
}

test('対象の範囲は、アプリにある単元別の実力診断の全7範囲', () => {
  assert.deepEqual(Object.fromEntries(DIAGNOSTICS.map((item) => [item.scope, item.units.length])), TOTALS)
})

for (const item of DIAGNOSTICS) {
  for (const [way, okOf] of Object.entries(WAYS)) {
    test(`${item.scope}・${way}：全${item.units.length}単元が1つの続きで終わり、どこで止めても弱点・あやふや・確かめ前が答えたとおりに分かれる`, () => {
      let record = item.start()
      let ids = item.run(record)
      assert.equal(ids.length, item.units.length * item.base)
      const answers = {}
      const decidedAt = {}
      const checkAt = {}
      for (let index = 0; index < ids.length; index += 1) {
        const id = ids[index]
        const unit = item.unitOf(id)
        const ok = okOf(index)
        ;(answers[unit] ??= []).push(ok)
        if (answers[unit].length === item.base && answers[unit].includes(false)) decidedAt[unit] = index
        if (answers[unit].length > item.base) checkAt[unit] = index
        record = item.answer(record, id, ok)
        ids = item.after(record, ids, id, index)

        // ここで中断したとき。
        const summary = item.summary(record)
        const listed = { weak: [], unsure: [], unchecked: [] }
        for (const key of item.units) {
          const verdict = expectedVerdict(answers[key], item.base)
          if (verdict === 'weak' || verdict === 'unsure') listed[verdict].push(key)
          if (verdict === 'pending' && answers[key].includes(false)) listed.unchecked.push(key)
        }
        for (const [name, keys] of Object.entries(listed)) assert.deepEqual(summary[name].map(item.keyOf).sort(), keys.sort(), `${index + 1}問目のあとの ${name}`)
        // 確かめ前で残るのは、多くても5問あとまでに出る単元だけ。
        const waiting = Object.keys(decidedAt).filter((key) => checkAt[key] === undefined)
        for (const key of waiting) assert.ok(index - decidedAt[key] <= DIAGNOSTIC_CHECK_GAP, `${key} の確かめが出ない`)
      }
      assert.equal(new Set(ids).size, ids.length, '同じ問題が2回出た')
      assert.deepEqual(Object.keys(answers).sort(), [...item.units].sort())
      for (const [key, at] of Object.entries(decidedAt)) {
        const gap = checkAt[key] - at - 1
        // 5問あと。残りが足りないときだけ短い。
        assert.ok(gap === DIAGNOSTIC_CHECK_GAP || (gap < DIAGNOSTIC_CHECK_GAP && at + 1 + DIAGNOSTIC_CHECK_GAP >= ids.length - Object.keys(decidedAt).length), `${key} の確かめが ${gap}問あと`)
      }
      assert.equal(item.summary(record).finished, true)
      assert.equal(item.summary(record).unchecked.length, 0)
      assert.deepEqual(item.run(record), [])
    })
  }

  test(`${item.scope}：どの位置で中断しても、続きは残りだけを出して最後まで終わる`, () => {
    const okOf = WAYS.まちがいまじり
    let record = item.start()
    let ids = item.run(record)
    for (let index = 0; index < ids.length; index += 1) {
      record = item.answer(record, ids[index], okOf(index))
      ids = item.after(record, ids, ids[index], index)
      const done = new Set(ids.slice(0, index + 1))
      const rest = item.run(record)
      assert.deepEqual(rest.filter((id) => done.has(id)), [], `${index + 1}問目のあとの続きに、解いた問題がある`)
      // 続きに出る単元は、判定がまだの単元の全部。
      const summary = item.summary(record)
      const open = summary.units.filter((unit) => ['todo', 'pending'].includes(summary.verdictOf(unit))).map(item.keyOf)
      assert.deepEqual([...new Set(rest.map(item.unitOf))].sort(), open.sort())
    }
    // 7問ごとに中断しながらでも、最後まで終わる。
    record = item.start()
    let sittings = 0
    for (let run = item.run(record); run.length; run = item.run(record)) {
      sittings += 1
      assert.ok(sittings < 100)
      for (let index = 0; index < Math.min(7, run.length); index += 1) {
        record = item.answer(record, run[index], okOf(index))
        run = item.after(record, run, run[index], index)
      }
    }
    assert.equal(item.summary(record).finished, true)
  })
}

test('文法：前へ戻って答えを選び直すと、確かめの問題も入れ直す', () => {
  let record = startGrammarDiagnostic(null, 'high', 1, 5)
  const start = nextGrammarDiagnosticRun(record)
  const answer = (id, ok, ids, last) => {
    record = recordGrammarDiagnosticAnswer(record, id, ok, 1)
    return grammarDiagnosticRunAfter(record, ids, id, last)
  }
  // まちがえる → 5問あとに確かめ。もう1問進んでから正解に直すと抜け、またまちがいに直すと入る。
  let ids = answer(start[0], false, start, 0)
  assert.equal(ids.length, 44)
  assert.equal(grammarKey(ids[6]), grammarKey(start[0]))
  ids = answer(start[1], true, ids, 1)
  ids = answer(start[0], true, ids, 1)
  assert.deepEqual(ids, start)
  ids = answer(start[0], false, ids, 1)
  assert.equal(grammarKey(ids[7]), grammarKey(start[0]))
  // 確かめがすでに待っていれば、2つは入れない。
  assert.equal(answer(start[0], false, ids, 1), ids)
  // 確かめまで解いたあとに直しても、解いた問題は抜かず、要るときは別の問題を入れる。
  for (let index = 2; index <= 7; index += 1) ids = answer(ids[index], true, ids, index)
  const solved = ids.slice(0, 8)
  ids = answer(start[0], true, ids, 7)
  assert.deepEqual(ids.slice(0, 8), solved)
  ids = answer(start[0], false, ids, 7)
  assert.equal(grammarKey(ids[13]), grammarKey(start[0]))
  assert.equal(new Set(ids).size, ids.length)
})

test('学習診断：28問のどこで中断しても、解いた分の弱点が出て、同じ問題の続きから解ける', () => {
  for (const [way, okOf] of Object.entries(WAYS)) {
    const attempt = { attemptNumber: 3, seed: 12345 }
    const questions = buildDiagnosticQuestions(attempt)
    assert.equal(questions.length, 28)
    let progress = { ...attempt, answers: {} }
    assert.equal(resumeDiagnostic(progress).index, 0)
    questions.forEach((question, index) => {
      const wrong = index % 2 ? UNKNOWN_DIAGNOSTIC_ANSWER : question.choices.find((choice) => choice !== question.answer)
      progress = { ...progress, answers: { ...progress.answers, [question.id]: okOf(index) ? question.answer : wrong } }
      // 保存して読み直しても同じ。
      const stopped = resumeDiagnostic(normalizeDiagnosticProgress(JSON.parse(JSON.stringify(progress))))
      assert.deepEqual(stopped.questions, questions)
      assert.equal(stopped.index, index + 1)
      assert.deepEqual(stopped.answers, progress.answers)
      const { solved, total, report, weak } = summarizeStoppedDiagnostic(stopped.questions, stopped.answers)
      assert.equal(total, 28)
      assert.deepEqual(solved, questions.slice(0, index + 1))
      const missed = questions.slice(0, index + 1).filter((_, n) => !okOf(n))
      assert.deepEqual(weak.map((skill) => skill.id).sort(), [...new Set(missed.map((item) => item.skill))].sort(), `${way} ${index + 1}問目`)
      assert.equal(weak.reduce((sum, skill) => sum + skill.missedLevels.length, 0), missed.length)
      assert.ok(weak.every((skill, n) => skill.screen && (n === 0 || weak[n - 1].accuracy <= skill.accuracy)))
      assert.equal(report.matrix.flatMap((row) => row.cells).filter((cell) => cell.mark !== 'empty').length, index + 1)
    })
    assert.equal(scoreDiagnostic(progress.answers, { questions }).score, questions.filter((_, n) => okOf(n)).length)
  }
})

test('学習診断：途中の答えは保存・持ち運びに入り、解き終えると消える。壊れた記録は使わない', async () => {
  const { useStore } = await import('../src/store/useStore.js')
  const store = () => useStore.getState()
  store().recordDiagnosticAnswer('x', 'y')
  assert.equal(store().diagnosticProgress, null, '始めていないときは残さない')
  const attempt = store().beginDiagnosticAttempt()
  const questions = buildDiagnosticQuestions(attempt)
  for (const question of questions.slice(0, 9)) store().recordDiagnosticAnswer(question.id, question.answer)
  assert.equal(resumeDiagnostic(store().diagnosticProgress).index, 9)
  assert.deepEqual(decodeProgress(encodeProgress(store())).diagnosticProgress, store().diagnosticProgress)
  assert.throws(() => decodeProgress(encodeProgress({ ...store(), diagnosticProgress: { answers: 1 } })), /diagnosticProgress/)
  store().recordDiagnosticResult(scoreDiagnostic(Object.fromEntries(questions.map((item) => [item.id, item.answer])), { questions }))
  assert.equal(store().diagnosticProgress, null)

  for (const value of [undefined, null, [], 'x', {}, { attemptNumber: 0, seed: 1, answers: {} }, { attemptNumber: 1, seed: -1, answers: {} }, { attemptNumber: 1, seed: 1 }]) {
    assert.equal(normalizeDiagnosticProgress(value), null)
    assert.equal(resumeDiagnostic(normalizeDiagnosticProgress(value)), null)
  }
  // 選択肢にない答えが残っていたら、その問題から解き直す。
  const answers = Object.fromEntries(questions.slice(0, 5).map((item, index) => [item.id, index === 2 ? 'もうない選択肢' : item.answer]))
  assert.equal(resumeDiagnostic({ ...attempt, answers }).index, 2)
})
