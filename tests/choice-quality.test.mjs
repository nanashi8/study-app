// 社会・理科の選ぶ問題で、正解だけが目立つ選択肢をなくしたことの確認（requests/2026-12-05-choice-quality.json）。
// 2026-12-05 利用者「問題の選択肢の質を上げられないか？」。範囲は利用者の答え「社会・理科の目立つ問題」。
// 誤りの選択肢の書き直しは src/data/subjects/choiceRewrites.js、問題文の言葉が正解にだけ入っても自然な問題は docs/audits/choice-quality.json。
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  LONGEST_RATE_LIMIT,
  choiceQualityReport,
  choiceQuestions,
  isAnswerLongest,
  isAnswerProminent,
  readChoiceQualityLedger,
  stemEchoes,
} from '../scripts/checks/choice-quality.mjs'
import { CHOICE_REWRITES } from '../src/data/subjects/choiceRewrites.js'
import { CHOICE_LENGTH_FIXES } from '../src/data/subjects/choiceLengthFixes.js'
import { NOTE_EXPANSIONS } from '../src/data/subjects/noteExpansions.js'

test('正解だけが目立って長い問題がなく、正解がいちばん長い問題は32%以下で、問題文の言葉が正解にだけ入る問題はすべて読んである', () => {
  const report = choiceQualityReport()
  assert.deepEqual(report.problems, [])
  assert.equal(report.prominent.length, 0)
  assert.ok(report.longest.length / report.questions.length <= LONGEST_RATE_LIMIT)
  // 2026-12-05 の時点で、社会・理科の選ぶ問題は 7,899問。直す前は目立って長い 1,483問・正解がいちばん長い 3,579問（45.3%）・問題文の言葉が正解にだけ入る 633問だった。
  // 2026-12-05、共通テストの評価で見つけた抜けを埋めた選ぶ問題33問を足した（requests/2026-12-04-high-school-common-test-100.json の exam-90）。
  // 2026-12-06、追試験の社会で見つけた抜けを埋めた語句44語・問題21問（requests/2026-12-04-high-school-common-test-100.json の fresh-social-90）。
  assert.equal(report.questions.length, 7899 + 33 + 21)
})

test('目立って長いかの物差しは、正解が誤りのどれよりも長く、いちばん長い誤りの1.5倍以上かつ6字以上長いこと', () => {
  const make = (answer, ...wrong) => ({ answer, choices: [answer, ...wrong] })
  assert.equal(isAnswerProminent(make('あいうえおかきくけこさしすせそ', 'あいうえおかき', 'あい', 'あいう')), true)
  assert.equal(isAnswerProminent(make('あいうえおかきくけこ', 'あいうえおかき', 'あい', 'あいう')), false)
  assert.equal(isAnswerLongest(make('あいう', 'かきく', 'あ', 'あい')), false)
  assert.equal(isAnswerLongest(make('あいうえ', 'あいう', 'あ', 'あい')), true)
})

test('問題文の言葉は、正解に入って誤りのどれにも入らない2字以上の漢字・カタカナの並びとして拾う', () => {
  const question = { text: '日本の暖流はどれか。', answer: '黒潮（日本海流）', choices: ['黒潮（日本海流）', '親潮', '対馬海流', 'リマン海流'] }
  assert.deepEqual(stemEchoes(question), ['日本'])
  assert.deepEqual(stemEchoes({ ...question, choices: [...question.choices.slice(0, 3), '日本海の海流'] }), [])
})

test('自然と決めた問題には、どれも理由が書いてある', () => {
  const ledger = readChoiceQualityLedger()
  const echoIds = new Set(choiceQuestions().filter((question) => stemEchoes(question).length).map((question) => question.id))
  for (const [id, reason] of Object.entries(ledger.natural)) {
    assert.ok(echoIds.has(id), `${id} はもう問題文の言葉が正解にだけ入る問題ではない`)
    assert.ok(reason.length >= 20, `${id} の理由が短い`)
  }
  assert.equal(Object.keys(ledger.natural).length, echoIds.size)
})

test('書き直した誤りの選択肢は、どれも説明があり、正解やほかの選択肢と重ならない', () => {
  const byId = new Map(choiceQuestions().map((question) => [question.id, question]))
  let rows = 0
  for (const [id, list] of Object.entries(CHOICE_REWRITES)) {
    const question = byId.get(id)
    assert.ok(question, `${id} は社会・理科の選ぶ問題にない`)
    for (const [from, to, note] of list) {
      rows += 1
      assert.notEqual(from, to, `${id}: 「${from}」が同じ文に書き直されている`)
      // 2026-12-28、長さをそろえるためにもう一度言い直したもの（choiceLengthFixes.js。説明は同じ）。
      const shown = CHOICE_LENGTH_FIXES[id]?.[0] === to ? CHOICE_LENGTH_FIXES[id][1] : to
      assert.ok(question.choices.includes(shown), `${id}: 書き直した「${shown}」が選択肢にない`)
      assert.notEqual(to, question.answer, `${id}: 正解を書き直している`)
      // 2026-12-27、短すぎる説明は noteExpansions.js で書き足した（requests/2026-12-27-all-content-truth-and-explanations.json）。
      const expanded = NOTE_EXPANSIONS[id]?.find(([choice]) => choice === to)
      if (expanded) assert.equal(expanded[1], note, `${id}: 「${to}」の書き足す前の説明が書き直しと合わない`)
      assert.equal(question.notes[shown], expanded?.[2] ?? note, `${id}: 「${to}」の説明が書き直しと合わない`)
      assert.ok(note.trim().length > 0, `${id}: 「${to}」の説明がない`)
      assert.doesNotMatch(note, /^(正しい|正解)/, `${id}: 誤りの説明が「正しい・正解」で始まる`)
    }
    assert.equal(new Set(question.choices).size, question.choices.length, `${id}: 同じ選択肢がある`)
  }
  // 2026-12-05 に書き直したのは 1,938問・4,914か所。
  assert.equal(Object.keys(CHOICE_REWRITES).length, 1937)
  assert.equal(rows, 4913)
})
