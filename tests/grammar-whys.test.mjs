// 文法の「なぜ、この語順・この形？」の説明が、全部の解説に付いているか（requests/2026-12-27-grammar-why-explanations.json）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { GRAMMAR_PRACTICE } from '../src/data/grammar.js'
import { GRAMMAR_REFERENCE_UNITS } from '../src/data/grammar-reference/index.js'
import { GRAMMAR_STRAND_REFERENCES } from '../src/data/grammar-reference/strands.js'
import { WRITING_GRAMMAR } from '../src/data/writing.js'
import { DICTATION_ITEMS } from '../src/data/dictation.js'
import {
  GRAMMAR_WHYS,
  grammarWhysForDictation,
  grammarWhysForQuestion,
  grammarWhysForStrand,
  grammarWhysForUnit,
  grammarWhysForWriting,
} from '../src/data/grammar-whys/index.js'
import { GRAMMAR_WHY_LINKS } from '../src/data/grammar-whys/links.js'
import { prepareReferenceWhys } from '../src/lib/grammarReferenceText.js'
import { MAX_WHYS_PER_QUESTION, checkGrammarWhys } from '../scripts/grammar-whys.mjs'

const sentences = new Map(GRAMMAR_PRACTICE.map((item) => [item.id, item.sentence]))

test('結び付けに抜け・まちがいがなく、解説も説明も読んだときの文のまま', async () => {
  const { errors, texts } = await checkGrammarWhys()
  assert.deepEqual(errors.slice(0, 20), [], `${errors.length}件`)
  // 2026-12-27、大学入試の問題を足した分の解説 +420（requests/2026-12-27-university-exam-expand.json）
  assert.equal(texts, 2956 + 420)
})

test('文法の全6,177問の解説に、「なぜ」の説明が1〜3つ付く', () => {
  // 2026-12-27、大学入試の文法を84単元×5問足した +420
  assert.equal(GRAMMAR_PRACTICE.length, 5757 + 420)
  for (const item of GRAMMAR_PRACTICE) {
    const { length } = grammarWhysForQuestion(item)
    assert.ok(length >= 1 && length <= MAX_WHYS_PER_QUESTION, `${item.id}: ${length}`)
  }
})

test('参考書の全152ページに「なぜ」の欄があり、どの説明にも例文が付く', () => {
  const pages = [
    ...GRAMMAR_REFERENCE_UNITS.map((unit) => [unit.id, grammarWhysForUnit(unit.id)]),
    ...GRAMMAR_STRAND_REFERENCES.map((strand) => [strand.id, grammarWhysForStrand(strand.id)]),
  ]
  assert.equal(pages.length, 152)
  for (const [id, rows] of pages) {
    assert.ok(rows.length >= 2, `${id}: ${rows.length}`)
    for (const why of prepareReferenceWhys(rows, (sampleId) => sentences.get(sampleId))) {
      assert.ok(why.examples.length >= 1, `${id} ${why.id} に例文がない`)
      for (const example of why.examples) assert.ok(example.en && example.ja, `${id} ${why.id}`)
    }
  }
})

test('英作文の文法88件とディクテーション140文にも付く', () => {
  assert.equal(WRITING_GRAMMAR.length, 88)
  assert.equal(DICTATION_ITEMS.length, 140)
  for (const item of WRITING_GRAMMAR) assert.ok(grammarWhysForWriting(item.id).length, item.id)
  for (const item of DICTATION_ITEMS) assert.ok(grammarWhysForDictation(item.id).length, item.id)
})

test('依頼のもとの問題（Neither do I.）で、語順の理由を答える', () => {
  const item = GRAMMAR_PRACTICE.find((entry) => entry.explain?.includes('前の文が否定なので、「私も〜ない」は Neither do I.'))
  const whys = grammarWhysForQuestion(item)
  assert.ok(whys.some((why) => /語順|順|前に出/.test(why.q + why.a) && /Neither|So/.test(why.q + why.a)), whys.map((why) => why.q).join(' '))
})

test('説明は、問いの形で始まり、理由を文で答え、長すぎない', () => {
  for (const why of GRAMMAR_WHYS) {
    assert.match(why.q, /？$/, why.id)
    const answer = [why.a].flat().join('')
    assert.match(answer, /[。）」]$/, why.id)
    assert.ok(answer.length >= 40 && answer.length <= 320, `${why.id}: ${answer.length}字`)
    assert.ok(why.q.length <= 60, `${why.id}: 問いが${why.q.length}字`)
  }
})

// 「前置詞は時・場所…」のように、1つの解説の文をいくつもの語の問題で使う組は、問題ごとに説明を決める。
// 2026-12-27、代表の1問だけで決めていて、below の問題に by と until の説明が出ていた。
test('まとめて説明する解説の組では、その問題が聞いている語の説明が付く', () => {
  const idsOf = (id) => grammarWhysForQuestion(GRAMMAR_PRACTICE.find((entry) => entry.id === id)).map((why) => why.id)
  assert.deepEqual(idsOf('gr_exam_eiken_3_preposition_2_010'), ['3_prep.above'])
  assert.deepEqual(idsOf('gr_exam_eiken_3_preposition_1_001'), ['3_prep.by'])
  assert.deepEqual(idsOf('gr_exam_eiken_2_conjunction_advanced_2_010'), ['pre2_conj.incase'])
  assert.deepEqual(idsOf('gr_exam_eiken_5_imperative_2_010'), ['5_imperative.lets'])
  assert.equal(Object.keys(GRAMMAR_WHY_LINKS.item).length, 403)
})
