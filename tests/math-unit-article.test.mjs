// 数学の単元ページ「①学ぶこと」の読み物（requests/2026-12-10-math-learn-article.json）。
//   データ … 全45単元に、人が書いた記事の見出しとリード文があり、見出し・リード文に数式の記号（$ \）を入れていない。
//            リード文は2文以上で、つながる歴史の話の人物・年代と食いちがう新しい史実を足していない（話にない人名を書かない）。
//   画面   … MathIntro.jsx の①が、見出し → リード文 → 年表（話が2つ以上のとき）→ 話ごとの困っていたこと・発見の筋道の全段落・
//            いまの使われ方 → まとめ（考え方）→ 理解したかの記録 → 道具箱 の順に組まれている（構文で並びを確かめる）。
//            画面で全45単元を開く確かめは tests/math-unit-steps.test.mjs。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MATH_UNITS } from '../src/data/math.js'
import { chaptersForUnit } from '../src/data/math-history.js'
import { MATH_UNIT_ARTICLES, mathUnitArticle } from '../src/data/math-unit-articles.js'
import { sentencesOf } from '../scripts/checks/math-learn-plain.mjs'

test('全45単元に、記事の見出しとリード文がある（余分な単元はない）', () => {
  assert.deepEqual(Object.keys(MATH_UNIT_ARTICLES).sort(), MATH_UNITS.map((unit) => unit.id).sort())
  for (const unit of MATH_UNITS) {
    const article = mathUnitArticle(unit.id)
    assert.ok(article?.headline?.length >= 6, `${unit.id}: 見出しが短い`)
    assert.ok(!/[$\\]/.test(article.headline), `${unit.id}: 見出しに数式の記号がある`)
    assert.ok(!/[$\\]/.test(article.lead), `${unit.id}: リード文に数式の記号がある`)
    assert.ok(sentencesOf(article.lead).length >= 2, `${unit.id}: リード文が1文しかない`)
    assert.notEqual(article.headline, unit.title, `${unit.id}: 見出しが単元名のまま`)
  }
})

test('見出しはどれも別々で、リード文も単元ごとにちがう', () => {
  const headlines = MATH_UNITS.map((unit) => mathUnitArticle(unit.id).headline)
  const leads = MATH_UNITS.map((unit) => mathUnitArticle(unit.id).lead)
  assert.equal(new Set(headlines).size, headlines.length)
  assert.equal(new Set(leads).size, leads.length)
})

// リード文に出てくる人名は、その単元につながる歴史の話の人物か本文に出てくる人だけ（新しい史実を足さない）。
const PEOPLE_IN_LEADS = ['パスカル', 'フェルマー', 'ユークリッド', 'テューキー', 'ガリレオ', 'ラプラス', 'ブール', 'ベン', 'ゴールトン',
  'デカルト', 'フーリエ', 'ネイピア', 'ニュートン', 'ライプニッツ', 'アルキメデス', 'ケプラー', 'タレス']
test('リード文の人名は、つながる歴史の話に出てくる人だけ', () => {
  for (const unit of MATH_UNITS) {
    const lead = mathUnitArticle(unit.id).lead
    const storyText = chaptersForUnit(unit.id).map((chapter) => [chapter.people.join(' '), chapter.headline, ...chapter.story].join(' ')).join(' ')
    for (const name of PEOPLE_IN_LEADS) {
      if (lead.includes(name)) assert.ok(storyText.includes(name), `${unit.id}: リード文の「${name}」が話にない`)
    }
  }
})

test('①の画面は、見出し → リード文 → 年表 → 話の全段落 → 使われ方 → まとめ → 記録 → 道具箱 の順に組まれている', () => {
  const source = readFileSync(new URL('../src/screens/MathIntro.jsx', import.meta.url), 'utf8')
  const order = [
    'data-math-unit-article={unit.id}',
    'data-math-unit-article-headline',
    'data-math-unit-article-lead',
    'data-math-unit-timeline',
    'data-math-unit-story={chapter.id}',
    'data-math-unit-story-question',
    'chapter.story.map(',
    'data-math-unit-uses',
    'data-math-unit-idea={unit.id}',
    'data-math-unit-article-check',
    'data-math-unit-toolbox={tools.length}',
  ]
  // LearnStep は UnitArticle のあとに道具箱を置くので、UnitArticle の定義から並びを読み、道具箱は LearnStep の中で記事のあとかを見る。
  const article = source.slice(source.indexOf('function UnitArticle('))
  let at = 0
  for (const marker of order.slice(0, -1)) {
    const next = article.indexOf(marker, at)
    assert.ok(next >= 0, `「${marker}」が並びの順にない`)
    at = next
  }
  const learn = source.slice(source.indexOf('function LearnStep('), source.indexOf('function UnitArticle('))
  assert.ok(learn.indexOf('<UnitArticle') >= 0 && learn.indexOf('<UnitArticle') < learn.indexOf(order.at(-1)), '道具箱が読み物のあとにない')
  // 話は書き出しだけでなく、すべての段落を出す。
  assert.match(article, /chapter\.story\.map\(\(paragraph, paragraphIndex\)/)
})
