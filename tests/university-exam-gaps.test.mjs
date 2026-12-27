// 前の依頼で「やっていないこと」に挙げた分の実装（requests/2026-12-27-university-exam-gaps.json）の全件の確かめ。
//   漢文の読解12編60問・古典の本文27編の原典との照合・読み直しの記録。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { KANBUN_READING_FOCUS, KANBUN_READING_PASSAGES, KANBUN_READINGS, kanbunReadingChoiceNoteFor } from '../src/data/kanbun-readings.js'
import { KOTEN_INTERPRETATION_EXAM } from '../src/data/koten-interpretations-exam.js'
import { kanbunKakikudashiMatch, kanbunNotationIssues, kanbunPlainText } from '../src/lib/kanbun-marks.js'
import { fullReadReport } from '../scripts/checks/content-full-read.mjs'
import { PASSAGES } from '../src/data/passages.js'
import { readingGenreFor } from '../src/data/reading-genres.js'
import { getReadingQuestions } from '../src/data/reading-questions.js'
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js'
import { addedUniversityQuestions, readUniversityExamReview, universityExamFingerprints } from '../scripts/checks/university-exam-review.mjs'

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

test('〔参考：◯◯〕のない問題は、1件ずつ、開いた入試と付けない理由が台帳にある', () => {
  const { exams, decisions } = ledger('classics-exam-basis')
  const added = addedUniversityQuestions()
  const { ids: listening } = ledger('comprehension-exam-basis').notCredited
  // 前の依頼で参考のなかった117件のうち、1件（格助詞の「に」）を入試の問い方に書き直した。
  const expected = [
    ...['kotenGrammar', 'kotenCulture', 'kanbunKundoku'].flatMap((content) => Object.entries(added[content]).filter(([, item]) => !item.reference).map(([id]) => id)),
    ...listening,
    ...GENDAI_PASSAGES.filter((passage) => passage.track === 'private').map((passage) => passage.id),
  ]
  const decided = decisions.notCredited.flatMap((group) => group.ids)
  assert.equal(decided.length, 116)
  assert.deepEqual([...decided].sort(), [...expected].sort())
  for (const group of decisions.notCredited) assert.ok(group.why.length >= 25, group.what)
  for (const exam of decisions.opened) {
    assert.match(exam.url, /^https:\/\//u, exam.exam)
    assert.ok(exam.found.length >= 15, exam.exam)
  }
  const names = new Set(Object.values(exams).map((exam) => exam.name))
  assert.equal(decisions.rewritten.ids.length, 2)
  for (const id of decisions.rewritten.ids) assert.ok(names.has(added.kotenGrammar[id].reference), id)
})

// 共通テストにあって、前の準2級以上の26本になかった4つの形。1つの形に1本。
const NEW_FORMS = {
  p_pre2_green_umbrella: { form: '物語', genre: '物語文', formats: ['できごとの順', '考えの変化'] },
  p_2_river_day_messages: { form: '複数の文書', genre: '案内文', formats: ['文書を突き合わせる', '文書を突き合わせる'] },
  p_pre2plus_library_draft: { form: '下書きの直し', genre: '論説文', formats: ['下書きに文を入れる', '下書きの文を直す', '接続語を入れる', '結びを直す'] },
  p_pre2plus_homework_views: { form: '意見の読み比べ', genre: '論説文', formats: ['意見の一致点', '意見を支える人を選ぶ'] },
}

test('英語の長文：共通テストの4つの形（物語・複数の文書・下書きの直し・意見の読み比べ）が1本ずつあり、その形の問いに参考がある', () => {
  const basis = ledger('comprehension-exam-basis')
  let total = 0
  for (const [id, { form, genre, formats }] of Object.entries(NEW_FORMS)) {
    const passage = PASSAGES.find((item) => item.id === id)
    assert.ok(passage && passage.examTypes.includes('大学受験'), `${form}：${id}`)
    assert.equal(readingGenreFor(id, passage), genre, form)
    const questions = getReadingQuestions(id)
    total += questions.length
    for (const question of questions) {
      assert.equal(new Set(question.choices).size, 4, `${id}: ${question.question}`)
      assert.equal(question.choices.filter((choice) => choice === question.answer).length, 1, `${id}: ${question.question}`)
    }
    const credited = Object.entries(basis.problems).filter(([key]) => key.startsWith(`${id}#`))
    assert.deepEqual(credited.map(([, item]) => item.format), formats, form)
    for (const [key, item] of credited) {
      assert.ok(basis.exams[item.exam], key)
      assert.ok(Number(key.split('#')[1]) <= questions.length, key)
    }
  }
  assert.equal(total, 27)
})
