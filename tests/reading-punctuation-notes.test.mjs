// 依頼 2026-09-29-literature-full-text-tap の条件 punctuation-explained。
// 英語長文の — ： ；（ダッシュ・コロン・セミコロン）のすべてに、その文でその記号が何を表すか
// （挿入・言い換え・具体例・理由・並べる区切り・話の転換など）の解説を書く（一文の構文解説の窓は 2026-12-07 になくした）。
// 対象は長文読解42本の全文と、名作英語6作品の全文。
import test from 'node:test'
import assert from 'node:assert/strict'

import { ANNOTATED_PASSAGES } from '../src/data/passages.js'
import { READING_SENTENCE_STRUCTURES } from '../src/data/reading-structures/index.js'
import { literatureByKind } from '../src/data/public-domain-literature.js'
import { literatureSentences } from '../src/data/literature-sentences.js'
import { buildPunctuationNotes, punctuationOccurrences } from '../src/lib/punctuation-notes.js'

// 長文読解：構造台帳のある全文（42本）。
function readingSentences() {
  return ANNOTATED_PASSAGES.flatMap((passage) => passage.sentences.map((sentence, index) => ({
    id: sentence.reviewId,
    text: sentence.en,
    marks: READING_SENTENCE_STRUCTURES[passage.id]?.[index]?.marks ?? [],
  })))
}

// 名作英語：6作品の全文（台帳の文）。
function literatureEnglishSentences() {
  return literatureByKind('english').flatMap((work) => literatureSentences(work).map((sentence) => ({
    id: sentence.id,
    text: sentence.text,
    marks: sentence.entry.marks ?? [],
  })))
}

function tally(sentences) {
  const byMark = { '—': 0, ':': 0, ';': 0 }
  let withMarks = 0
  for (const sentence of sentences) {
    const occurrences = punctuationOccurrences(sentence.text)
    if (occurrences.length) withMarks += 1
    for (const occurrence of occurrences) byMark[occurrence.mark] += 1
    const notes = buildPunctuationNotes(sentence.text, sentence.marks)
    assert.deepEqual(notes.errors, [], `${sentence.id}: ${sentence.text}`)
    assert.equal(notes.count, occurrences.length, sentence.id)
    for (const note of notes.notes) {
      assert.ok(note.text.length >= 12, `${sentence.id}: ${note.mark} の説明が短い`)
      assert.match(note.text, /[ぁ-んァ-ヶ一-龠]/u, `${sentence.id}: ${note.mark} の説明が日本語でない`)
    }
  }
  return { byMark, withMarks, sentences: sentences.length }
}

test('長文読解42本の全1,518文：記号のある16文の : 4個・; 12個すべてに、その文での働きの説明がある（ダッシュは0個）', () => {
  const result = tally(readingSentences())
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(ANNOTATED_PASSAGES.length, 46)
  assert.equal(result.sentences, 1518 + 109)
  assert.equal(result.withMarks, 16)
  assert.deepEqual(result.byMark, { '—': 0, ':': 4, ';': 12 })
})

test('名作英語6作品の全624文：— 53個・: 28個・; 100個のすべてに、その文での働きの説明がある', () => {
  const result = tally(literatureEnglishSentences())
  // 2026-12-15、ギッシング『ヘンリー・ライクロフトの私記』の「春」第1節・第2節を足して英語7作品（83文・12段落・204区切り・1,452語）（requests/2026-12-15-ryecroft-literature.json）。
  // ライクロフトの私記の記号は — 6個・: 3個・; 22個。
  assert.equal(result.sentences, 624 + 83)
  assert.deepEqual(result.byMark, { '—': 53 + 6, ':': 28 + 3, ';': 100 + 22 })
})

// 2026-12-07、文を押して開く一文の構文解説の窓をなくした（requests/2026-12-07-reading-layered-views.json）。
// 記号の働きの説明は窓に出していたので画面には出なくなった。説明の台帳がそろっていることだけをここで守る。
