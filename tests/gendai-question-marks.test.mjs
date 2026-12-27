// 現代文の本文の問いの「か」に付ける◇（requests/2026-12-26-question-diamond-mark.json の gendai-question-marks）。
// 2026-12-26 利用者「現代文で問題提起の〜だろうか。〜ないか。等も、「か」を◇図形で囲うようにしなさい。」
// 全28本・1419文の、助詞の「か」のすべてに、◇か付けない理由のどちらかがあり、◇は「か」の1字だけを囲むことを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js'
import { gendaiDiscourseMarks } from '../src/data/gendai/discourse-marks.js'
import {
  GENDAI_QUESTION_MARKS, GENDAI_QUESTION_SKIPS, GENDAI_QUESTION_SKIP_REASONS, GENDAI_QUESTION_USES,
  gendaiQuestionAt, gendaiQuestionCandidates,
} from '../src/data/gendai/question-marks.js'

test('全28本・1419文：問いの「か」の候補の全部が、◇か付けない理由のどちらか1つにある', () => {
  const problems = []
  let candidates = 0
  let marked = 0
  let skipped = 0
  for (const passage of GENDAI_PASSAGES) {
    const decided = new Map()
    for (const [table, kind] of [[GENDAI_QUESTION_MARKS, 'mark'], [GENDAI_QUESTION_SKIPS, 'skip']]) {
      for (const [number, phrase, code] of table[passage.id] ?? []) {
        const where = `${passage.id} 第${number}文「${phrase}」`
        const at = gendaiQuestionAt(passage.sentences[number - 1]?.text ?? '', phrase)
        if (at < 0) { problems.push(`${where}：文に1回だけ出る「か」で終わる語句ではない`); continue }
        if (!(kind === 'mark' ? GENDAI_QUESTION_USES : GENDAI_QUESTION_SKIP_REASONS)[code]) problems.push(`${where}：働き・理由「${code}」がない`)
        if (decided.has(`${number}:${at}`)) problems.push(`${where}：同じ「か」が2回ある`)
        decided.set(`${number}:${at}`, kind)
        if (kind === 'mark') marked += 1
        else skipped += 1
      }
    }
    passage.sentences.forEach((sentence, index) => {
      for (const at of gendaiQuestionCandidates(sentence.text)) {
        candidates += 1
        if (!decided.delete(`${index + 1}:${at}`)) problems.push(`${passage.id} 第${index + 1}文 ${at}字目の「か」：◇も付けない理由もない（${sentence.text}）`)
      }
    })
    for (const key of decided.keys()) problems.push(`${passage.id} ${key}：候補に当たらない行`)
  }
  assert.deepEqual(problems, [])
  assert.equal(marked, 39)
  assert.equal(candidates, marked + skipped)
})

test('◇は「か」の1字だけを囲み、「〜か。」で終わる地の文は、せりふ・お知らせの質問・選ぶ中身を並べた文のほかは全部◇', () => {
  const unmarked = []
  let count = 0
  for (const passage of GENDAI_PASSAGES) {
    const sentences = gendaiDiscourseMarks(passage)
    passage.sentences.forEach((sentence, index) => {
      const marks = sentences[index].marks.filter((mark) => mark.kind === 'question')
      count += marks.length
      for (const mark of marks) assert.equal(sentence.text.slice(mark.start, mark.end), 'か', `${passage.id} 第${index + 1}文`)
      if (/か。$/u.test(sentence.text) && !marks.length) unmarked.push(`${passage.id} ${index + 1}`)
    })
  }
  assert.equal(count, 39)
  assert.deepEqual(unmarked, ['gd_ct_mitate 7', 'gd_ct_gomi 43', 'gd_ct_gomi 47', 'gd_ct_gomi 50', 'gd_ct_gomi 57'])
})

test('問いの形の主張（〜ないか）は波線と◇が重なり、小説には◇を付けない', () => {
  for (const passage of GENDAI_PASSAGES) {
    if (passage.kind === 'novel') assert.equal(GENDAI_QUESTION_MARKS[passage.id], undefined, passage.id)
    for (const [number, phrase, use] of GENDAI_QUESTION_MARKS[passage.id] ?? []) {
      assert.equal(use === 'claim', /ない(?:だろう)?か$/u.test(phrase), `${passage.id} 第${number}文「${phrase}」`)
    }
  }
})
