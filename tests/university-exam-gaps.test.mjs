// 前の依頼で「やっていないこと」に挙げた分の実装（requests/2026-12-27-university-exam-gaps.json）の全件の確かめ。
//   漢文の読解12編60問・古典の本文27編の原典との照合・読み直しの記録。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { KANBUN_READING_FOCUS, KANBUN_READING_PASSAGES, KANBUN_READINGS, kanbunReadingChoiceNoteFor } from '../src/data/kanbun-readings.js'
import { KOTEN_INTERPRETATION_EXAM } from '../src/data/koten-interpretations-exam.js'
import { kanbunKakikudashiMatch, kanbunNotationIssues, kanbunPlainText } from '../src/lib/kanbun-marks.js'
import { fullReadReport } from '../scripts/checks/content-full-read.mjs'
import { readUniversityExamReview, universityExamFingerprints } from '../scripts/checks/university-exam-review.mjs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const ledger = (name) => JSON.parse(read(`docs/audits/${name}.json`))
const kanji = (text) => [...text].filter((character) => /\p{Script=Han}/u.test(character)).join('')

test('漢文の読解：本文12編に、語の意味・訓読・解釈・理由・内容の5問ずつ、合わせて60問', () => {
  assert.equal(KANBUN_READING_PASSAGES.length, 12)
  assert.equal(KANBUN_READINGS.length, 60)
  for (const passage of KANBUN_READING_PASSAGES) {
    const questions = KANBUN_READINGS.filter((item) => item.passageId === passage.id)
    assert.deepEqual(questions.map((item) => item.focus), Object.keys(KANBUN_READING_FOCUS), passage.id)
    for (const item of questions) {
      assert.equal(new Set(item.choices).size, 4, item.id)
      assert.equal(item.choices.filter((choice) => choice === item.answer).length, 1, item.id)
      for (const choice of item.choices) assert.ok(kanbunReadingChoiceNoteFor(item, choice).length >= 12, `${item.id}: ${choice}`)
    }
  }
  // 参考に挙げる入試は、開いて確かめて台帳に載せたものだけ。
  const names = new Set(Object.values(ledger('classics-exam-basis').exams).map((exam) => exam.name))
  for (const item of KANBUN_READINGS) assert.ok(names.has(item.reference), `${item.id}: ${item.reference}`)
})

test('漢文の読解：全部の文で、訓点どおりに読むと書き下し文に一字残らず一致する', () => {
  for (const passage of KANBUN_READING_PASSAGES) {
    for (const line of passage.lines) {
      if (line.omitted) continue
      assert.equal(kanbunKakikudashiMatch(line.marked, line.kakikudashi).ok, true, `${passage.id}: ${line.marked}`)
      assert.deepEqual(kanbunNotationIssues(line.marked), [], `${passage.id}: ${line.marked}`)
      assert.ok(line.translation, passage.id)
    }
  }
})

test('漢文の読解：12編の白文は、字体をそろえると原典と一字残らず一致する', () => {
  const { kanbun, variants } = ledger('classics-text-collation')
  assert.deepEqual(Object.keys(kanbun).sort(), KANBUN_READING_PASSAGES.map((passage) => passage.id).sort())
  for (const passage of KANBUN_READING_PASSAGES) {
    const parts = passage.lines.map((line) => (line.omitted ? '…' : kanji(kanbunPlainText(line.marked)))).join('').split('…')
    const original = kanbun[passage.id].excerpt.map((text) => [...text].map((character) => variants[character] ?? character).join(''))
    assert.deepEqual(parts, original, passage.id)
    assert.match(kanbun[passage.id].url, /^https:\/\/zh\.wikisource\.org\/wiki\//u)
  }
})

test('古文の読解に足した15編の本文は、原典と並べて違いを1つずつ判断したときの本文のまま', () => {
  const { koten } = ledger('classics-text-collation')
  const texts = [...new Set(KOTEN_INTERPRETATION_EXAM.map((item) => item.text))]
  assert.equal(texts.length, 15)
  assert.deepEqual(Object.values(koten).map((entry) => entry.text).sort(), [...texts].sort())
  for (const [id, entry] of Object.entries(koten)) {
    assert.equal(KOTEN_INTERPRETATION_EXAM.find((item) => item.id === id).text, entry.text, id)
    assert.ok(entry.difference.length >= 10 && entry.excerpt.length >= 60, id)
    assert.match(entry.url, /^https:\/\/ja\.wikisource\.org\/wiki\//u)
  }
})

test('足した分は、全部読み直した中身のまま', () => {
  assert.deepEqual(readUniversityExamReview().reviewed, universityExamFingerprints(), '読み直してから node scripts/checks/university-exam-review.mjs --stamp')
  for (const name of ['kanbun-readings', 'koten-interpretations']) {
    const group = fullReadReport().find((entry) => entry.name === name)
    assert.deepEqual([group.read, group.changed, group.unread], [group.total, [], []], name)
  }
})
