// 英作文のテーマ別を、構成と書き出し（先頭のカード）・文法表現を選んで並べる語句が変わる形にし、
// 英作文の画面全体をシンプルにした依頼の条件を守るテスト（requests/2026-12-12-writing-compose-choices.json）。
// 全経路の英文・語数・カードはデータのテスト（tests/writing-theme-exam.test.mjs）、画面の流れは
// tests/writing-reorder-screens.test.mjs が確かめる。ここは依頼の条件そのものを全件で確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { WRITING_EXERCISES } from '../src/data/writing.js'
import {
  availableWritingOptions,
  branchTrailForText,
  planReach,
  writingSegmentCards,
  writingStepAlternativesInPlan,
  writingStepSeg,
  writingStepSegInPlan,
  writingStepStartCards,
  writingThemeSteps,
} from '../src/lib/writingBranch.js'

const source = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
// コメントを除いた画面の文（画面に出る文字だけを見る）。
const screenCode = (path) => source(path).split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line)).join('\n')

test('書き出しを選んだあとに「先頭のカード」の表示を出さず、選んだ書き出しのカードを並べる欄の先頭に置いて始める', () => {
  const play = screenCode('../src/screens/WritingPlay.jsx')
  assert.doesNotMatch(play, /先頭のカード/)
  assert.match(play, /writingStepStartCards\(/)
  assert.match(play, /card\.locked/)
  let steps = 0
  for (const exercise of WRITING_EXERCISES) {
    for (const { id, expr, seg } of writingThemeSteps(exercise)) {
      steps += 1
      const start = writingStepStartCards(seg, id)
      const cards = writingSegmentCards(seg)
      assert.equal(start.placed.length, 1, id)
      assert.equal(start.placed[0].locked, true, id)
      assert.equal(start.placed[0].word, cards[0].word, id)
      if (expr.lead) assert.equal(cards[0].word, expr.lead, `${id}: 先頭のカードが選んだ書き出しでない`)
      assert.equal(start.bank.length, cards.length - 1, id)
    }
  }
  assert.equal(steps, 1008)
})

test('全21題で、模範解答となるような構成をお題の最初に2〜3通りから選べ、どの構成も最後まで書ける', () => {
  assert.equal(WRITING_EXERCISES.length, 21)
  let plans = 0
  let models = 0
  for (const exercise of WRITING_EXERCISES) {
    assert.ok(exercise.plans.length >= 2 && exercise.plans.length <= 3, exercise.id)
    assert.equal(new Set(exercise.plans.map((plan) => plan.label)).size, exercise.plans.length, `${exercise.id}: 同じ名前の構成`)
    for (const plan of exercise.plans) {
      plans += 1
      assert.deepEqual(planReach(exercise, plan).missing, [], `${exercise.id}/${plan.id}`)
      assert.equal(plan.label.split('→').length, plan.slots.length, `${exercise.id}/${plan.id}: 構成の名前と区切りの数が合わない`)
    }
    // 模範解答（公表された正答例を含む）は、どれもある構成・選び方の文章と一字一句同じ。
    for (const model of exercise.models) {
      models += 1
      assert.ok(branchTrailForText(exercise, model), `${exercise.id}: ${model.slice(0, 40)}`)
    }
  }
  assert.equal(plans, 43)
  assert.equal(models, 129)
})

test('区切りごとに書き出し・文法表現の候補を説明つきで出し、選んだ表現で並べるカードが変わる', () => {
  let nodes = 0
  let changed = 0
  for (const exercise of WRITING_EXERCISES) {
    for (const node of Object.values(exercise.nodes)) {
      nodes += 1
      for (const expr of node.exprs) assert.ok(expr.label && expr.note && expr.grammarId, `${exercise.id}/${node.id}~${expr.key}`)
      for (const option of node.options) {
        const sets = node.exprs.map((expr) => writingSegmentCards(writingStepSeg(expr, option)).map((card) => card.word).sort().join('\u0000'))
        assert.equal(new Set(sets).size, sets.length, `${exercise.id}/${option.id}: 表現を変えてもカードが同じ`)
        changed += 1
      }
    }
  }
  assert.equal(nodes, 224)
  assert.equal(changed, 455)
})

test('文を終える区切りは最後のカードに「.」が付き、出す別の並びはどれもそのカードで作れる', () => {
  let checked = 0
  for (const exercise of WRITING_EXERCISES) {
    for (const plan of exercise.plans) {
      for (const { node, index } of planReach(exercise, plan).nodes) {
        for (const option of availableWritingOptions(node, plan)) {
          for (const expr of node.exprs) {
            const seg = writingStepSegInPlan(exercise, plan, index, expr, option)
            const signature = writingSegmentCards(seg).map((card) => card.word).sort().join('\u0000')
            for (const alt of writingStepAlternativesInPlan(exercise, plan, index, expr, option)) {
              checked += 1
              assert.equal(writingSegmentCards(alt).map((card) => card.word).sort().join('\u0000'), signature, `${exercise.id}/${plan.id}/${option.id}~${expr.key}: ${alt}`)
            }
          }
        }
      }
    }
  }
  assert.ok(checked > 0)
})

test('英作文の画面は1画面に選ぶことを1つにし、飾りの大きな帯を置かない', () => {
  const play = screenCode('../src/screens/WritingPlay.jsx')
  const list = screenCode('../src/screens/Writing.jsx')
  const exam = screenCode('../src/screens/WritingExam.jsx')
  for (const [name, code] of [['WritingPlay', play], ['Writing', list], ['WritingExam', exam]]) {
    assert.doesNotMatch(code, /bg-gradient-to-/, `${name}: 飾りの大きな帯が残っている`)
  }
  // 練習画面は、書き出しの語と内容を選ぶ・並べるのどちらか1つだけを出す。2026-12-12 から、内容を選ぶ別の画面はなく、
  // 書き出しの語ごとに内容の語句を並べて1回で選ぶ（requests/2026-12-12-writing-start-word-choice.json）。
  for (const phase of ['expr', 'arrange']) assert.match(play, new RegExp(`phase === '${phase}'`))
  assert.doesNotMatch(play, /phase === 'content'|setPhase\('content'\)/)
  assert.match(play, /data-writing-start=\{`\$\{item\.key\}:\$\{choice\.id\}`\}/)
  assert.match(play, /onClick=\{\(\) => chooseStart\(item, choice\)\}/)
  assert.equal((play.match(/<h1 /g) ?? []).length, 3, '見出しは お題の構成・書き出しと内容・並べる の各画面に1つ')
  // お題の画面の「どの構成で書く？」より上は問題文だけ（2026-12-12、requests/2026-12-12-writing-briefing-question-only.json）。
  // 同じ日から、問題文は要約した場面・問い・指示ではなく、もとにした入試の冊子のとおりの並び
  // （requests/2026-12-12-writing-real-exam.json）。採点で見られるところの一覧は出さない。
  const briefing = play.slice(play.indexOf('function WritingThemeBriefing'), play.indexOf('どの構成で書く？'))
  assert.doesNotMatch(briefing, /rubric/)
  // 2026-12-13 から、問題文は段（①語句 ②直訳 ③文型 ④和訳 ⑤問題）で読み、「どの構成で書く？」は⑤の中
  // （requests/2026-12-13-writing-exam-layers.json）。
  // 構成の選択より上に、課題の要約（場面・問い・指示）を出さない。問題文は課題の id で引く。
  assert.deepEqual([...new Set([...briefing.matchAll(/\{exercise\.(\w+)\}/g)].map((m) => m[1]))], ['id'])
  const briefingAll = play.slice(play.indexOf('function WritingThemeBriefing'), play.indexOf('function WritingExamMidway'))
  assert.match(briefingAll, /<ReadingSteps[\s\S]*stepIds=\{WRITING_EXAM_STEPS\}/)
  assert.match(briefing, /<WritingExamLayered exerciseId=\{exercise\.id\} exam=\{exam\} view="words" blocks=\{askBlocks\} \/>/)
  // 入口は、切り替え2つ・級・一覧だけ。
  assert.match(list, /function Segmented/)
  assert.doesNotMatch(list, /data-writing-roles|profile\.skills|英文を組み立てる/)
})
