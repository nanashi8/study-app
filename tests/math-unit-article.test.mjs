// 数学の単元ページ「①学ぶこと」（requests/2026-12-30-math-learn-origin-use.json）。
//   データ … 全45単元に、生まれたきっかけ（いつ・どこ・2〜3文）と、役に立つところ（1文と、身近な例2つ）がある。
//            年代と人名は、その単元につながる歴史の話（史実を確かめてある）に出てくるものだけ。数式の記号（$ \\）は入れない。
//   画面   … ①で最初から見えるのは、この2つの欄と、閉じた1行だけ（構文で確かめる。実際の画面は tests/math-unit-steps.test.mjs）。
//   記録   … ②へ進むと読んだ記録が付き、歴史の話の「理解した」の数には入らない。前の版で話を全部理解した人は、読んだまま。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MATH_UNITS } from '../src/data/math.js'
import { MATH_HISTORY_CHAPTERS, chaptersForUnit } from '../src/data/math-history.js'
import { MATH_UNIT_ARTICLES, mathUnitArticle } from '../src/data/math-unit-articles.js'
import { appendMathStoryLog, mathUnitLearnId, normalizeMathStoryLog, understoodMathStories } from '../src/lib/mathStoryLog.js'
import { mathUnitStepProgress } from '../src/lib/mathUnitSteps.js'
import { sentencesOf } from '../scripts/checks/math-learn-plain.mjs'

const textsOf = (article) => [article.when, article.born, article.point, ...article.uses.flatMap((use) => [use.title, use.text])]

test('全45単元に、生まれたきっかけと役に立つところ（例は2つ）がある', () => {
  assert.equal(MATH_UNITS.length, 45)
  assert.deepEqual(Object.keys(MATH_UNIT_ARTICLES).sort(), MATH_UNITS.map((unit) => unit.id).sort())
  for (const unit of MATH_UNITS) {
    const article = mathUnitArticle(unit.id)
    assert.match(article.when, /(世紀|年|年代).*/, `${unit.id}: いつかがない`)
    assert.ok([2, 3].includes(sentencesOf(article.born).length), `${unit.id}: きっかけが${sentencesOf(article.born).length}文`)
    assert.ok(article.born.length <= 90, `${unit.id}: きっかけが${article.born.length}字で長い`)
    assert.equal(sentencesOf(article.point).length, 1, `${unit.id}: 役に立つところが1文でない`)
    assert.equal(article.uses.length, 2, `${unit.id}: 例が2つでない`)
    for (const use of article.uses) assert.ok(use.emoji && use.title && use.text.length >= 12 && use.text.length <= 45, `${unit.id}: 例「${use.title}」が${use.text.length}字`)
    for (const text of textsOf(article)) assert.ok(!/[$\\]/.test(text), `${unit.id}: 数式の記号がある「${text}」`)
  }
  for (const key of ['born', 'point']) {
    const all = MATH_UNITS.map((unit) => mathUnitArticle(unit.id)[key])
    assert.equal(new Set(all).size, all.length, `${key} が同じ単元がある`)
  }
})

test('年代と人名は、その単元につながる歴史の話に出てくるものだけ', () => {
  // 話に出てくる人の名前（かたかな）を全部集め、①の文に出たら、その単元の話にもあるかを見る。
  const names = [...new Set(MATH_HISTORY_CHAPTERS.flatMap((chapter) => chapter.people).map((name) => name.replace(/（.*/, '')).filter((name) => name.length >= 2))]
  let people = 0
  let years = 0
  for (const unit of MATH_UNITS) {
    const story = chaptersForUnit(unit.id).map((chapter) => [chapter.era, chapter.people.join(' '), chapter.headline, ...chapter.story].join(' ')).join(' ')
    const text = textsOf(mathUnitArticle(unit.id)).join(' ')
    for (const name of names.filter((item) => text.includes(item))) {
      people += 1
      assert.ok(story.includes(name), `${unit.id}: 「${name}」がつながる話にない`)
    }
    for (const year of text.match(/\d{3,4}(?=年(?!代|後))/g) ?? []) {
      if (text.includes(`約${year}年`)) continue
      years += 1
      assert.ok(story.includes(year), `${unit.id}: ${year}年がつながる話にない`)
    }
  }
  assert.ok(people >= 20 && years >= 10, `照合した人名${people}・年代${years}が少ない`)
})

test('①で最初から見えるのは2つの欄だけで、図と話の全文は閉じた1行の中にある', () => {
  const source = readFileSync(new URL('../src/screens/MathIntro.jsx', import.meta.url), 'utf8')
  const learn = source.slice(source.indexOf('function LearnStep('), source.indexOf('function LearnMore('))
  const more = source.slice(source.indexOf('function LearnMore('), source.indexOf('function ToolCard('))
  assert.equal(learn.match(/<section/g).length, 2)
  assert.ok(learn.indexOf('data-math-unit-origin') < learn.indexOf('data-math-unit-useful'))
  assert.ok(!/ToolCard|chapter|guide/.test(learn))
  assert.match(more, /useScreenParam\('more', readOpen\)/)
  assert.ok(more.indexOf('{open && (') < more.indexOf('data-math-unit-story-open') && more.indexOf('{open && (') < more.indexOf('<ToolCard'))
})

test('①を読んだ記録は単元ごとに1つで、保存して読み直しても残り、歴史の話の数には入らない', () => {
  const ids = MATH_UNITS.map((unit) => mathUnitLearnId(unit.id))
  assert.equal(new Set(ids).size, MATH_UNITS.length)
  assert.ok(MATH_HISTORY_CHAPTERS.every((chapter) => !chapter.id.startsWith('mh-unit-')))
  for (const unit of MATH_UNITS) {
    assert.deepEqual(mathUnitStepProgress(unit.id, {}).learn, { done: 0, total: 1 })
    const log = normalizeMathStoryLog(JSON.parse(JSON.stringify(appendMathStoryLog({}, mathUnitLearnId(unit.id), 'understood', 20000))))
    assert.deepEqual(mathUnitStepProgress(unit.id, { mathStoryLog: log }).learn, { done: 1, total: 1 }, unit.id)
    assert.deepEqual(understoodMathStories(log), [])
    let old = {}
    for (const chapter of chaptersForUnit(unit.id)) old = appendMathStoryLog(old, chapter.id, 'understood', 20000)
    assert.equal(mathUnitStepProgress(unit.id, { mathStoryLog: old }).learn.done, 1, `${unit.id}: 前の版の記録`)
  }
})
