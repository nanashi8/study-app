// 数学の単元ページ「①この単元で学ぶこと」の文が、中学生でも分かる平易な文か（requests/2026-12-08-math-learn-plain.json）。
//   全45単元の①に出る文（考え方・生まれたきっかけ・役に立つところ・つながる歴史の話の見出し／困っていたこと／発見の筋道の全段落／
//   今の使われ方・道具箱の道具すべての問い／案内／操作の名前／図の値のすべての組み合わせの文）について、
//   （2026-12-10 に①を読み物と道具箱にしたとき、読み物と道具箱の文を足した。requests/2026-12-10-math-learn-article.json）
//   ・1文が数式を除いて60字以内
//   ・中学生が分からない語（scripts/checks/math-learn-plain.mjs の HARD_WORDS）を、言いかえや説明なしに使っていない
//   ・すべての文を人が読んだ指紋が台帳（docs/audits/math-learn-plain.json）と一致する（文を変えたら読み直して --stamp）
import test from 'node:test'
import assert from 'node:assert/strict'
import { MATH_UNITS } from '../src/data/math.js'
import { chaptersForUnit } from '../src/data/math-history.js'
import { introForUnit } from '../src/data/math-intros.js'
import { toolboxForUnit } from '../src/data/math-unit-tools.js'
import { collectLearnTexts, plainIssues, HARD_WORDS, MAX_SENTENCE, sentencesOf } from '../scripts/checks/math-learn-plain.mjs'

test('①に出る文を、全45単元の考え方・生まれたきっかけ・役に立つところ・つながる歴史の話の全段落・道具箱の道具すべてから集めている', () => {
  const items = collectLearnTexts()
  const keys = new Set(items.map((item) => item.key))
  for (const unit of MATH_UNITS) {
    assert.ok(keys.has(`idea:${unit.id}:0`), `${unit.id}: 考え方がない`)
    assert.ok(keys.has(`intro-question:${unit.id}`), `${unit.id}: 図の問いがない`)
    assert.ok(keys.has(`intro-instruction:${unit.id}`), `${unit.id}: 図の案内がない`)
    for (const chapter of chaptersForUnit(unit.id)) {
      for (const kind of ['headline', 'question', 'lead']) assert.ok(keys.has(`history-${kind}:${chapter.id}`), `${chapter.id}: ${kind} がない`)
      for (const use of chapter.uses) assert.ok(keys.has(`history-use:${chapter.id}:${use.title}`), `${chapter.id}: 使われ方「${use.title}」がない`)
      chapter.story.slice(1).forEach((_, index) => assert.ok(keys.has(`history-story:${chapter.id}:${index + 1}`), `${chapter.id}: ${index + 2}段落目がない`))
    }
    for (const kind of ['when', 'born', 'point']) assert.ok(keys.has(`article-${kind}:${unit.id}`), `${unit.id}: ${kind} がない`)
    for (const index of [0, 1]) assert.ok(keys.has(`article-use:${unit.id}:${index}`), `${unit.id}: 例${index + 1}がない`)
    for (const tool of toolboxForUnit(unit.id, introForUnit(unit.id), chaptersForUnit(unit.id)).filter((item) => item.source !== 'intro')) {
      for (const kind of ['title', 'instruction']) assert.ok(keys.has(`tool:${tool.key}:${kind}`), `${unit.id}: 道具 ${tool.key} の ${kind} がない`)
      assert.ok(items.some((item) => item.key.startsWith(`tool:${tool.key}:insight:`)), `${unit.id}: 道具 ${tool.key} の関係の文がない`)
    }
  }
  assert.ok(items.length >= 6600, `集めた文が少ない（${items.length}）`)
})

test('①の文はすべて、1文60字以内・難しい語なし・人が読んだ指紋と一致する', () => {
  assert.deepEqual(plainIssues(), [])
})

test('検査は、長すぎる文と難しい語と読んでいない文を見つける（壊して確かめる）', () => {
  const long = { key: 'x', where: 'ためし', text: 'あ'.repeat(MAX_SENTENCE + 1) + '。' }
  const hard = { key: 'y', where: 'ためし', text: `この図は${HARD_WORDS[0]}を使う。` }
  const explained = { key: 'z', where: 'ためし', text: `約束（${HARD_WORDS[0]}）から始める。` }
  const ledger = { reviewed: {} }
  const problems = plainIssues([long, hard, explained], ledger)
  assert.ok(problems.some((p) => p.includes('1文が')))
  assert.ok(problems.some((p) => p.includes(`「${HARD_WORDS[0]}」が難しい`) && p.includes('この図は')))
  assert.ok(!problems.some((p) => p.includes('難しい') && p.includes('約束（')), '説明を添えた語は難しい語に数えない')
  assert.equal(problems.filter((p) => p.includes('まだ読んでいない')).length, 3)
  // 数式は字数に数えず、。！？で文を区切る。
  assert.deepEqual(sentencesOf('一つ目。$x^2+y^2$ 二つ目！'), ['一つ目。', '二つ目！'])
})
