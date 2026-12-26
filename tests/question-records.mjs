// 全教材の選択問題を同じ形で集める（tests/content-truth-inspection-2026-10-13.test.mjs と tests/thin-choice-notes.test.mjs が使う）。

import { ALL_SUBJECT_QUESTIONS, ALL_SUBJECT_TERMS, termQuestion } from '../src/data/subjects/index.js'
import { GRAMMAR, GRAMMAR_PRACTICE } from '../src/data/grammar.js'
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js'
import { BASIC_READING_PASSAGES } from '../src/data/basic-reading/index.js'
import { KOKUGO_VOCAB_QUESTIONS } from '../src/data/kokugo-vocab/index.js'
import { LISTENING_ITEMS } from '../src/data/listening.js'
import { PASSAGES } from '../src/data/passages.js'
import { EXTENDED_PASSAGES } from '../src/data/reading-extended-passages.js'
import { getReadingQuestions } from '../src/data/reading-questions.js'
import { DIAGNOSTIC_QUESTIONS } from '../src/data/diagnostic.js'
import { diagnosticChoiceNoteFor } from '../src/lib/diagnosticQuestions.js'
import { kotenCultureChoiceNoteFor } from '../src/lib/kotenCultureChoiceNotes.js'
import { kotenGrammarChoiceNoteFor } from '../src/lib/kotenGrammarChoiceNotes.js'
import { kotenInterpretationChoiceNoteFor } from '../src/data/koten-interpretation-choice-notes.js'
import { literatureReadingChoiceNoteFor } from '../src/data/literature-reading-choice-notes.js'
import { listeningChoiceNoteFor } from '../src/data/listening-choice-notes.js'
import { MATH_GUIDED_WORK_ROWS } from '../src/data/math-guided-work.js'
import { MATH_EXAM_WORK_ROWS } from '../src/data/math-exam-work.js'
import { normalizeWork } from '../src/lib/mathWork.js'
import { KOTEN_GRAMMAR_QUESTIONS } from '../src/data/koten-grammar-questions.js'
import { KOTEN_CULTURE_QUESTIONS } from '../src/data/koten-culture.js'
import { KOTEN_INTERPRETATIONS } from '../src/data/koten-interpretations.js'
import { PUBLIC_DOMAIN_LITERATURE } from '../src/data/public-domain-literature.js'
import { getLiteratureReadingQuestions } from '../src/data/literature-reading.js'
import { grammarChoiceNoteFor } from '../src/lib/grammarChoiceNotes.js'
import { readingChoiceNoteFor } from '../src/lib/readingChoiceNotes.js'

// 選択問題を「正解の語・全選択肢・選択肢ごとの説明」の形にそろえる。
export function questionRecords() {
  const records = []
  const add = (bank, id, choices, answer, notes, stem = '') => records.push({ bank, id, choices, answer, notes, stem })
  for (const g of GRAMMAR) add('grammar', g.id, g.choices, g.answer, g.choices.map((c) => grammarChoiceNoteFor(g, c)), g.q)
  for (const p of [...PASSAGES, ...EXTENDED_PASSAGES]) {
    getReadingQuestions(p.id).forEach((q, i) => add('reading', `${p.id}#${i + 1}`, q.choices, q.answer, q.choices.map((c) => readingChoiceNoteFor(p.id, i, c))))
  }
  for (const q of LISTENING_ITEMS) {
    add('listening', q.id, q.choices.map((c) => c.text), q.choices.find((c) => c.id === q.answer)?.text, q.choices.map((c) => listeningChoiceNoteFor(q, c.id)))
  }
  for (const q of KOTEN_GRAMMAR_QUESTIONS) add('koten-grammar', q.id, q.choices, q.answer, q.choices.map((c) => kotenGrammarChoiceNoteFor(q, c)))
  for (const q of KOTEN_CULTURE_QUESTIONS) add('koten-culture', q.id, q.choices, q.answer, q.choices.map((c) => kotenCultureChoiceNoteFor(q, c)))
  for (const q of KOTEN_INTERPRETATIONS) add('koten-reading', q.id, q.choices, q.answer, q.choices.map((c) => kotenInterpretationChoiceNoteFor(q, c)))
  for (const w of PUBLIC_DOMAIN_LITERATURE) {
    for (const q of getLiteratureReadingQuestions(w.id)) {
      add('literature', `${w.id}:${q.id}`, q.choices, q.choices[q.answer], q.choices.map((_, i) => literatureReadingChoiceNoteFor(q, i)))
    }
  }
  for (const q of ALL_SUBJECT_QUESTIONS.filter((x) => x.kind === 'choice')) add('subject-choice', q.id, q.choices, q.answer, q.choices.map((c) => q.notes?.[c]))
  for (const t of ALL_SUBJECT_TERMS) {
    const q = termQuestion(t)
    add('subject-terms', q.id, q.choices, q.answer, q.choices.map((c) => q.notes?.[c]))
  }
  // 数学は手計算のいらない計算の経過の穴埋め（誘導問題と入試演習）。空所ごとに、その行のタイル（同じ値は1枚）から選ぶ問題とみる。
  for (const [bank, rowsById] of [['math-guided', MATH_GUIDED_WORK_ROWS], ['math-exam', MATH_EXAM_WORK_ROWS]]) {
    for (const [problemId, rows] of Object.entries(rowsById)) {
      normalizeWork(rows).forEach((line, i) => {
        const tiles = line.tiles.filter((tile, index) => line.tiles.findIndex((other) => other.label === tile.label) === index)
        line.blanks.forEach((blank, slot) => add(bank, `${problemId}:${i}:${slot}`, tiles.map((tile) => tile.label), blank, tiles.map((tile) => tile.note)))
      })
    }
  }
  for (const q of DIAGNOSTIC_QUESTIONS) add('diagnostic', q.id, q.choices, q.answer, q.choices.map((c) => diagnosticChoiceNoteFor(q, c)))
  return records
}

// 上の並びに入れていない教材（入試・形式別・単元別の文法、現代文、基礎長文、国語の語彙）の選ぶ問題。
export function moreQuestionRecords() {
  const records = []
  const add = (bank, id, choices, answer, notes) => records.push({ bank, id, choices, answer, notes })
  for (const q of GRAMMAR_PRACTICE.slice(GRAMMAR.length)) {
    if (q.choices?.length) add(q.examTrack ? 'grammar-exam' : 'grammar-formats', q.id, q.choices, q.answer, q.choices.map((c) => grammarChoiceNoteFor(q, c)))
  }
  for (const [bank, passages] of [['gendai', GENDAI_PASSAGES], ['basic-reading', BASIC_READING_PASSAGES]]) {
    for (const passage of passages) {
      for (const lesson of passage.lessons) {
        if (lesson.choices?.length) add(bank, `${passage.id}#${lesson.id ?? lesson.rule}`, lesson.choices.map(([text]) => text), lesson.choices[lesson.answer]?.[0], lesson.choices.map(([, note]) => note))
      }
    }
  }
  for (const q of KOKUGO_VOCAB_QUESTIONS) add('kokugo-vocab', q.id, q.choices, q.answer, q.choices.map((c) => q.notes[c]))
  return records
}
