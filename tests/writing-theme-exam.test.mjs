import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { WRITING_EXERCISES, WRITING_GRAMMAR_BY_ID, WRITING_LEVEL_ORDER } from '../src/data/writing.js'
import {
  availableWritingExprs,
  availableWritingOptions,
  branchAdjacentPairs,
  branchDeadEnds,
  branchPathCount,
  branchTrailForText,
  branchWordRange,
  composeWritingSteps,
  nextNodeIdFor,
  planReach,
  writingSegmentCards,
  writingSegmentText,
  writingStepAlternatives,
  writingStepSeg,
  writingWordCountOf,
} from '../src/lib/writingBranch.js'

// テーマ別英作文を、実際の高校入試・大学入試の自由英作文から一から作り直した（2026-12-10、
// requests/2026-12-10-writing-reorder-exam.json）。もとにした入試と公表された正答例は台帳にある。
const ledger = JSON.parse(readFileSync(new URL('../docs/audits/writing-theme-exam-basis.json', import.meta.url), 'utf8'))
const basis = new Map(ledger.items.map((item) => [item.id, item]))
const HIGH_SCHOOL_LEVELS = new Set(['5', '4', '3'])
const MAX_CARDS = 12

const cardSignature = (seg) => writingSegmentCards(seg).map((card) => card.word).sort().join('\u0000')

test('テーマ別の課題はすべて実際の入試の自由英作文から出題し、もとにした入試が台帳にある', () => {
  assert.equal(WRITING_EXERCISES.length, 21)
  assert.equal(ledger.items.length, WRITING_EXERCISES.length)
  assert.deepEqual(ledger.counts, {
    exercises: 21,
    highSchool: 9,
    university: 12,
    withOfficialModels: 9,
    officialModels: 14,
  })
  for (const exercise of WRITING_EXERCISES) {
    const item = basis.get(exercise.id)
    assert.ok(item, `${exercise.id} が台帳にない`)
    assert.equal(item.kind, HIGH_SCHOOL_LEVELS.has(exercise.level) ? '高校入試' : '大学入試', exercise.id)
    for (const key of ['exam', 'year', 'part', 'condition']) assert.ok(item[key]?.length > 1, `${exercise.id}.${key}`)
    assert.match(item.questionUrl, /^https:\/\/www\.(pref\.(nagano|shiga|shizuoka)|nagoya-cu|hokudai|kyoto-u)\./, exercise.id)
    assert.match(item.answerUrl, /^https:\/\//, exercise.id)
    assert.equal(item.question, exercise.question, `${exercise.id}: 台帳の問いが古い`)
    assert.deepEqual(item.models, exercise.models, `${exercise.id}: 台帳の模範解答が古い`)
    assert.ok(['official', 'own'].includes(item.modelSource), exercise.id)
    assert.equal(item.modelSource === 'official', item.officialModels.length > 0, exercise.id)
    if (item.modelSource === 'own') assert.ok(item.note?.length > 20, `${exercise.id}: 公表された例がない理由がない`)
    // 公表された正答例・解答例は、どれも模範解答に入っている（＝経路の文章と一字一句同じ）。
    for (const text of item.officialModels) assert.ok(exercise.models.includes(text), `${exercise.id}: 公表例が模範解答にない ${text.slice(0, 40)}`)
  }
  // 旧テーマ別の14課題は残っていない。
  const ids = new Set(WRITING_EXERCISES.map((item) => item.id))
  assert.equal(ledger.removed.length, 14)
  for (const id of ledger.removed) assert.ok(!ids.has(id), id)
  const source = readFileSync(new URL('../src/data/writing.js', import.meta.url), 'utf8')
  assert.doesNotMatch(source, /wr_(5|4|3|pre2|2|pre1|1)_/)
})

test('画面にはもとにした入試の名前や出典を出さない', () => {
  for (const file of ['../src/screens/WritingPlay.jsx', '../src/screens/Writing.jsx']) {
    const source = readFileSync(new URL(file, import.meta.url), 'utf8')
    assert.doesNotMatch(source, /writing-theme-exam-basis|出典|教育委員会|大学入試センター/, file)
  }
  for (const exercise of WRITING_EXERCISES) {
    const shown = [exercise.title, exercise.scene, exercise.question, exercise.task, ...exercise.rubric].join(' ')
    // 場面の地名（滋賀県など）はお題の中身なので止めない。止めるのは入試の名前・年度。
    assert.doesNotMatch(shown, /入試|教育委員会|北海道大学|京都大学|名古屋市立大学|令和|年度/, exercise.id)
  }
})

// 2026-12-12 から、構成（plans）を選び、区切りごとに書き出し・表現（exprs）→ 内容（options）を選ぶ
// （requests/2026-12-12-writing-compose-choices.json）。全経路の英文は、隣り合う2つの区切りのつながりが
// どれも正しければ正しいので、すべての隣り合う組（branchAdjacentPairs）を確かめ、語数は全経路の幅を数で求める。
test('どの課題も、どの構成でも全経路に行き止まりがなく、語数が条件に収まり、隣り合う区切りがどれも英文としてつながる', () => {
  let paths = 0
  let pairs = 0
  for (const exercise of WRITING_EXERCISES) {
    const [min, max] = exercise.wordRange
    assert.deepEqual(branchDeadEnds(exercise), [], `${exercise.id}: 出せる表現がない所`)
    const used = new Set()
    for (const plan of exercise.plans) {
      const reach = planReach(exercise, plan)
      assert.deepEqual(reach.missing, [], `${exercise.id}/${plan.id}: 行き先のない候補`)
      for (const { nodeId, index, node } of reach.nodes) {
        used.add(nodeId)
        assert.equal(node.slot, plan.slots[index], `${exercise.id}/${plan.id}: ${nodeId} の区切りが構成と合わない`)
        assert.ok(availableWritingOptions(node, plan).length >= 2, `${exercise.id}/${plan.id}/${nodeId}: 内容の候補が1つ`)
      }
      const [low, high] = branchWordRange(exercise, plan)
      assert.ok(low >= min && high <= max, `${exercise.id}/${plan.id}: ${low}〜${high}語が ${min}〜${max}語の外`)
      paths += branchPathCount(exercise, plan)
    }
    assert.deepEqual(Object.keys(exercise.nodes).filter((id) => !used.has(id)), [], `${exercise.id}: どの構成からも届かない区切り`)
    for (const pair of branchAdjacentPairs(exercise)) {
      pairs += 1
      const text = composeWritingSteps(pair.steps)
      const label = `${exercise.id}/${pair.plan.id}: ${pair.steps.map(({ option, expr }) => `${option.id}~${expr.key}`).join(' ')}`
      if (pair.first) assert.match(text, /^[A-Z“"]/, label)
      assert.match(text, /[.!?]["”]?$/, label)
      assert.doesNotMatch(text, /[.!?]["”]? [a-z]/, `${label}: 文の頭が小文字`)
      assert.doesNotMatch(text, /\s[,.;:!?]|\s{2}|[[\]{}]|\.\./, `${label}: 記号の前の空白・かっこ・句点の重なり`)
      assert.doesNotMatch(text, /\b(\w+) \1\b/i, `${label}: 同じ語が続く`)
    }
  }
  assert.equal(paths, 703188)
  assert.equal(pairs, 6046)
})

test('区切りごとに書き出し・表現を級に合わせて2〜3つ出し、選んだ表現と内容で並べるカードが変わる', () => {
  for (const exercise of WRITING_EXERCISES) {
    const high = HIGH_SCHOOL_LEVELS.has(exercise.level)
    const [fewest, most] = ['5', '4'].includes(exercise.level) ? [2, 2] : [2, 3]
    assert.ok(exercise.plans.length >= 2 && exercise.plans.length <= 3, `${exercise.id}: 構成の数`)
    for (const plan of exercise.plans) {
      assert.ok(plan.label.includes('→') && plan.note.length > 10 && plan.slots.length >= 2, `${exercise.id}/${plan.id}`)
      // 前の区切りの表現ごとに、出せる表現の数を確かめる。
      const seen = new Set()
      const walk = (nodeId, index, prev) => {
        const key = `${nodeId}@${index}@${prev?.expr.key ?? ''}`
        if (seen.has(key)) return
        seen.add(key)
        const node = exercise.nodes[nodeId]
        const exprs = availableWritingExprs(node, prev)
        assert.ok(exprs.length >= fewest && exprs.length <= most, `${exercise.id}/${plan.id}/${nodeId}: 書き出しが${exprs.length}つ`)
        const slot = plan.slots[index + 1]
        if (!slot) return
        for (const option of availableWritingOptions(node, plan)) for (const expr of exprs) walk(nextNodeIdFor(option, slot), index + 1, { expr })
      }
      walk(plan.start ?? exercise.start, 0, null)
    }
    for (const node of Object.values(exercise.nodes)) {
      const label = `${exercise.id}/${node.id}`
      assert.ok(node.role && node.prompt && node.exprPrompt, label)
      assert.equal(new Set(node.exprs.map((item) => item.key)).size, node.exprs.length, `${label}: 表現の鍵が重なる`)
      for (const expr of node.exprs) {
        const at = `${label}~${expr.key}`
        assert.ok(expr.label?.length >= 3 && expr.note?.length > 5, at)
        assert.ok(WRITING_GRAMMAR_BY_ID[expr.grammarId], `${at}: 文法カード ${expr.grammarId}`)
        if (expr.join) assert.match(expr.lead, /^[a-z]/, `${at}: 前の文に続ける書き出しは小文字`)
        else if (expr.lead) assert.match(expr.lead, /^[A-Z]/, `${at}: 文を始める書き出しは大文字`)
        // 兄弟の内容は、同じ表現でも並べるカードの組がちがう。
        const signatures = node.options.map((option) => cardSignature(writingStepSeg(expr, option)))
        assert.equal(new Set(signatures).size, signatures.length, `${at}: 並べるカードが同じ内容がある`)
      }
      const keys = node.options.map((option) => option.key)
      assert.equal(new Set(keys).size, keys.length, `${label}: 同じ語句の候補がある`)
      for (const option of node.options) {
        const at = `${exercise.id}/${option.id}`
        assert.ok(option.ja?.length >= 2 && option.tip?.length > 10, at)
        if (option.grammarId) assert.ok(WRITING_GRAMMAR_BY_ID[option.grammarId], `${at}: 文法カード ${option.grammarId}`)
        assert.deepEqual(Object.keys(option.segs).sort(), node.exprs.map((item) => item.key).sort(), `${at}: 表現ごとの語句がそろわない`)
        // 同じ内容でも、表現を変えると並べるカード（先頭のカードを含む）の組が変わる。
        const byExpr = node.exprs.map((expr) => cardSignature(writingStepSeg(expr, option)))
        assert.equal(new Set(byExpr).size, byExpr.length, `${at}: 表現を変えてもカードが同じ`)
        for (const expr of node.exprs) {
          const seg = writingStepSeg(expr, option)
          const where = `${at}~${expr.key}`
          const cards = writingSegmentCards(seg)
          assert.equal(cards.filter((card) => card.key).length, (option.key.match(/\[/g) ?? []).length, `${where}: 選んだ語句のカード`)
          assert.ok(cards.length >= 3 && cards.length <= MAX_CARDS, `${where}: カード${cards.length}枚`)
          assert.ok(cards.every((card) => !/[[\]{}]/.test(card.word)), `${where}: カードにかっこが残る`)
          assert.doesNotMatch(writingSegmentText(seg), /[.]$/, `${where}: 区切りの終わりの "." は書かない（つなぐときに打つ）`)
          for (const alt of writingStepAlternatives(expr, option)) {
            assert.equal(cardSignature(alt), cardSignature(seg), `${where}: 別の語順のカードがちがう`)
            assert.notEqual(writingSegmentText(alt), writingSegmentText(seg), where)
            // 先頭のカードは置いた状態で始めるので、別の語順でも先頭は同じ。
            assert.equal(writingSegmentCards(alt)[0].word, cards[0].word, `${where}: 別の語順の先頭のカードがちがう`)
          }
        }
      }
    }
    if (high) assert.ok(exercise.plans.every((plan) => plan.slots.length <= 4), exercise.id)
  }
})

test('模範解答はどれも、ある選び方の経路の文章と一字一句同じになる', () => {
  let models = 0
  for (const exercise of WRITING_EXERCISES) {
    assert.ok(exercise.models.length >= 1, exercise.id)
    for (const model of exercise.models) {
      models += 1
      const found = branchTrailForText(exercise, model)
      assert.ok(found, `${exercise.id}: 模範解答の経路がない ${model.slice(0, 50)}`)
      const [min, max] = exercise.wordRange
      const words = writingWordCountOf(model)
      assert.ok(words >= min && words <= max, `${exercise.id}: 模範解答 ${words}語`)
    }
  }
  assert.equal(models, 129)
})

test('級の順に、高校入試（5級〜3級）から大学入試（準2級〜1級）へ並ぶ', () => {
  const ranks = WRITING_EXERCISES.map((item) => WRITING_LEVEL_ORDER.indexOf(item.level))
  assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b))
  for (const exercise of WRITING_EXERCISES) {
    if (HIGH_SCHOOL_LEVELS.has(exercise.level)) assert.ok(exercise.wordRange[1] <= 40, exercise.id)
    else assert.ok(exercise.wordRange[0] >= 30, exercise.id)
  }
})
