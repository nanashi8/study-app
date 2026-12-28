// 社会の問題文・語句の意味の文・図の見出しに、答えの一部が出ていないこと（requests/2026-12-10-social-answer-leak.json）。
// 2026-12-10 利用者「社会の問題と答えの組み合わせの品質が悪い。問題文中に答えの一部が表示されているものがある。」
// 全語句 5,470語と選ぶ問題 5,849問を検査で確かめる。手がかりにならないものは理由を台帳に書いたものだけ。
import { lengthFixedChoice } from '../src/data/subjects/choiceLengthFixes.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { answerLeakReport, leakClues, leakItems, PARTS } from '../scripts/checks/social-answer-leak.mjs'
import { ALL_SUBJECT_QUESTIONS, ALL_SUBJECT_TERMS } from '../src/data/subjects/index.js'
import { CHOICE_LEAK_FIXES, FIGURE_CAPTION_LEAK_FIXES, QUESTION_TEXT_LEAK_FIXES, TERM_MEANING_LEAK_FIXES } from '../src/data/subjects/answerLeakFixes.js'

test('社会の全語句・全選ぶ問題で、答えの一部が問題文に出ない（出るものは理由を台帳に書いた）', () => {
  const { result, problems } = answerLeakReport()
  assert.deepEqual(problems, [])
  const count = (part) => result[part].items.length
  assert.equal(count('terms'), ALL_SUBJECT_TERMS.filter((term) => term.subject === 'social').length)
  assert.equal(count('short') + count('sentence'), ALL_SUBJECT_QUESTIONS.filter((question) => question.subject === 'social' && question.kind === 'choice').length)
})

test('検査は、答えの一部・漢数字・図の見出しの手がかりを見つける', () => {
  assert.deepEqual(leakClues('地中海沿岸で行われている農業を何というか。', '地中海式農業', { part: 'short' }), ['地中海', '農業'])
  assert.deepEqual(leakClues('1932年5月15日に起きた事件', '五・一五事件', { part: 'short' }), ['15', '事件'])
  // 種類を表す末尾の語だけ（山脈）は数えない
  assert.deepEqual(leakClues('東北地方の中央を南北にのびる山脈。', '奥羽山脈'), [])
  // 別のカタカナ語の一部が重なっただけ（ユーラシアのシア）は数えない
  assert.deepEqual(leakClues('ユーラシア大陸の北部に広がる国', 'ロシア連邦'), [])
  // 誤りの選択肢にも出る言葉は手がかりにならない
  assert.deepEqual(leakClues('カカオ豆の生産量の割合', 'ギニア湾の沿岸で、カカオ豆の多くがつくられる。', { exclude: ['カカオ豆は、主にヨーロッパでつくられる。'], part: 'sentence' }), [])
  const withCaption = leakItems('short').find((item) => item.id === 'hso-15-q15')
  assert.ok(withCaption.text.includes('\n'), '選ぶ問題は図の見出しも合わせて確かめる')
})

test('書き直しの表は、今のデータに当たっている', () => {
  for (const [id, [, meaning]] of Object.entries(TERM_MEANING_LEAK_FIXES)) {
    assert.equal(ALL_SUBJECT_TERMS.find((term) => term.id === id)?.meaning, meaning, id)
  }
  const byId = new Map(ALL_SUBJECT_QUESTIONS.map((question) => [question.id, question]))
  for (const [id, [, text]] of Object.entries(QUESTION_TEXT_LEAK_FIXES)) assert.equal(byId.get(id)?.text, text, id)
  for (const [id, [, caption]] of Object.entries(FIGURE_CAPTION_LEAK_FIXES)) assert.equal(byId.get(id)?.figure?.caption, caption, id)
  for (const [id, list] of Object.entries(CHOICE_LEAK_FIXES)) {
    for (const [, to, note] of list) {
      // 2026-12-28、長さをそろえて言い直した選択肢（choiceLengthFixes.js）は、説明はそのまま。
      const shown = lengthFixedChoice(id, to)
      assert.ok(byId.get(id).choices.includes(shown), `${id}: ${shown}`)
      assert.equal(byId.get(id).notes[shown], note)
    }
  }
  assert.equal(PARTS.length, 3)
})
