// 要点の確認のページに、①準備と同じ読み方の中身を載せる（requests/2026-12-18-reading-key-points-guides.json）。
// 2026-12-18 利用者「別の要点の確認にあった、読解のルールの使い方や図形を使った読み解き方等が、要点の確認から消えてしまっているので、
//   戻して要点の確認にコンテンツとして載せなさい。」
// 中身は英語の長文99本の全部をデータで確かめ、①準備の段が出すものと同じであることを、準備の段と同じ関数で作り直して比べる。
// 画面で代表を開くのは tests/reading-key-points-screen.test.mjs。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { READING_KEY_POINT_ITEMS } from '../src/lib/readingKeyPoints.js'
import { readingKeyPointGuidesFor } from '../src/lib/readingKeyPointGuides.js'
import { getPassage } from '../src/data/passages.js'
import { getBasicReadingPassage } from '../src/data/basic-reading/index.js'
import { basicReadingApproach } from '../src/data/basic-reading/approaches.js'
import { readingApproachForPassage } from '../src/data/reading-rules.js'
import { readingPrepRulesForPassage } from '../src/lib/readingPrepRules.js'
import { basicReadingPassageRules } from '../src/lib/basicReadingSentence.js'
import { MARK_GUIDE_KINDS } from '../src/data/mark-guide.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const flatRules = (guides) => guides.ruleGroups.flatMap((group) => group.uses.map((use) => use.rule.id))

test('英語の長文99本すべての要点に、読解ルールのカードと記号（図形）の見方がある', () => {
  assert.equal(READING_KEY_POINT_ITEMS.length, 99 + 4)
  const counts = { passage: 0, basic: 0, literature: 0 }
  for (const item of READING_KEY_POINT_ITEMS) {
    const guides = readingKeyPointGuidesFor(item.id)
    assert.ok(guides, item.id)
    // 読解ルール：段ごとにまとめ、どのルールにも使い方（ルールのカードの中身）がある。
    assert.ok(guides.ruleCount >= 4, `${item.id}：ルール ${guides.ruleCount}件`)
    assert.equal(flatRules(guides).length, guides.ruleCount, item.id)
    for (const group of guides.ruleGroups) {
      assert.ok(group.phase?.label, `${item.id}：段の名前`)
      for (const { rule } of group.uses) assert.equal(rule.phase, group.phase.id, `${item.id}：${rule.id} の段`)
    }
    assert.ok(guides.ruleNote, item.id)
    // 記号（図形）の見方：記号の種類がすべて並び、この長文に出る記号が1つ以上あって、その実例の文がある。
    const guide = guides.markGuide
    assert.ok(guide, `${item.id}：記号の見方`)
    assert.equal(guide.kinds.length, MARK_GUIDE_KINDS.length, item.id)
    const found = guide.kinds.filter((kind) => kind.count > 0)
    assert.ok(found.length >= 1, `${item.id}：この長文に出る記号`)
    for (const kind of found) assert.ok(kind.example?.en, `${item.id}：${kind.id} の実例`)
    // テーマの読み方：長文と基礎長文は全部にある。名作の英語は①準備にもないので載せない。
    if (item.group === 'literature') assert.equal(guides.approach, null, item.id)
    else {
      assert.ok(guides.approach?.title && guides.approach.steps.length >= 2, `${item.id}：テーマの読み方`)
    }
    counts[item.group] += 1
  }
  assert.deepEqual(counts, { passage: 46, basic: 50, literature: 7 })
})

test('要点のページの読み方は、①準備の段と同じ関数から作り、中身が同じ', () => {
  for (const item of READING_KEY_POINT_ITEMS) {
    const guides = readingKeyPointGuidesFor(item.id)
    if (item.group === 'passage') {
      const passage = getPassage(item.id)
      assert.deepEqual(flatRules(guides), readingPrepRulesForPassage(passage).map(({ rule }) => rule.id), item.id)
      assert.equal(guides.approach.title, readingApproachForPassage(passage).title, item.id)
    } else if (item.group === 'basic') {
      const passage = getBasicReadingPassage(item.id)
      assert.deepEqual(flatRules(guides), basicReadingPassageRules(passage).map(({ rule }) => rule.id), item.id)
      assert.equal(guides.approach.title, basicReadingApproach(passage).title, item.id)
    }
  }
  // 名作の英語は、作品の①準備と同じく readingRulesForPassage の4件（LiteratureReader.jsx と同じ選び方）。
  assert.match(read('src/screens/LiteratureReader.jsx'), /readingRulesForPassage\(\{[\s\S]*?\}, 4\)/)
  assert.match(read('src/lib/readingKeyPointGuides.js'), /readingRulesForPassage\(\{[\s\S]*?\}, 4\)/)
})

test('要点のページは、読む前の道具を出し、最後に本文を読む（記号の見方から④文型へ進める）', () => {
  const screen = read('src/screens/ReadingKeyPoints.jsx')
  const at = (marker) => {
    const index = screen.indexOf(marker)
    assert.ok(index > 0, marker)
    return index
  }
  // 2026-12-18 から、読む前の道具だけを出す（requests/2026-12-18-reading-key-points-no-spoiler.json）。主張・流れ・キーポイントの文は
  // ④文型と読後へ移した。並び：読む前に決めること → 読み方の型 → パラグラフリーディング → 読解ルール → 記号の見方 → 本文を読む。
  const order = ['data-reading-before-lead', '<ReadingTypeGuide', '<ParagraphReading', 'data-reading-key-point-rules=', '<SvocMarkGuide', 'data-reading-key-point-read'].map(at)
  assert.deepEqual([...order].sort((a, b) => a - b), order)
  assert.match(screen, /<ReadingRuleCard rule=\{rule\} compact withApplication=\{false\} \/>/)
  // 記号の見方から、その長文の④文型の段を開ける。
  assert.match(screen, /readingView: 'svoc'/)
  assert.match(screen, /<SvocMarkGuide guide=\{guides\.markGuide\} onOpenSvoc=\{openSvoc\}/)

})
