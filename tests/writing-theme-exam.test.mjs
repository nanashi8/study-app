import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { WRITING_EXERCISES, WRITING_GRAMMAR_BY_ID, WRITING_LEVEL_ORDER } from '../src/data/writing.js'
import {
  branchPathCount,
  branchPathText,
  branchPaths,
  branchTrailForText,
  branchWordRange,
  writingSegmentCards,
  writingSegmentText,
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

test('どの課題も、選び方の全経路で行き止まりがなく、英文として完成し、語数が条件に収まる', () => {
  let paths = 0
  for (const exercise of WRITING_EXERCISES) {
    const [min, max] = exercise.wordRange
    const [low, high] = branchWordRange(exercise)
    assert.ok(low >= min && high <= max, `${exercise.id}: ${low}〜${high}語が ${min}〜${max}語の外`)
    let count = 0
    for (const path of branchPaths(exercise)) {
      count += 1
      const text = branchPathText(path)
      const label = `${exercise.id}: ${path.map(({ option }) => option.id).join(' ')}`
      assert.match(text, /^[A-Z]/, label)
      assert.match(text, /[.!?]["”]?$/, label)
      assert.doesNotMatch(text, /[.!?]["”]? [a-z]/, `${label}: 文の頭が小文字`)
      assert.doesNotMatch(text, /\s[,.;:!?]|\s{2}|[[\]{}]/, `${label}: 記号の前の空白・かっこ`)
      assert.doesNotMatch(text, /\b(\w+) \1\b/i, `${label}: 同じ語が続く`)
      const words = writingWordCountOf(text)
      assert.ok(words >= min && words <= max, `${label}: ${words}語`)
    }
    assert.equal(count, branchPathCount(exercise), exercise.id)
    paths += count
  }
  assert.equal(paths, 1573)
})

test('選んだ語句に応じて並べる語句が変わり、語順が決まるまで選ぶ・並べるが続く', () => {
  for (const exercise of WRITING_EXERCISES) {
    const reachable = new Set()
    const visit = (id) => {
      if (!id || reachable.has(id)) return
      reachable.add(id)
      for (const option of exercise.nodes[id].options) visit(option.next)
    }
    visit(exercise.start)
    assert.deepEqual(Object.keys(exercise.nodes).filter((id) => !reachable.has(id)), [], `${exercise.id}: たどり着けない選ぶところ`)
    let shortest = Infinity
    for (const path of branchPaths(exercise)) shortest = Math.min(shortest, path.length)
    assert.ok(shortest >= 2, `${exercise.id}: 選ぶところが1つで終わる経路がある`)
    for (const node of Object.values(exercise.nodes)) {
      const label = `${exercise.id}/${node.id}`
      assert.ok(node.options.length >= 2, `${label}: 候補が1つ`)
      assert.ok(node.role && node.prompt, label)
      // 兄弟の候補は、並べる語句カードの組がちがう（先に選んだ語で、並べる語が変わる）。
      const signatures = node.options.map((option) => cardSignature(option.seg))
      assert.equal(new Set(signatures).size, signatures.length, `${label}: 並べるカードが同じ候補がある`)
      const keys = node.options.map((option) => option.key)
      assert.equal(new Set(keys).size, keys.length, `${label}: 同じ語句の候補がある`)
      for (const option of node.options) {
        const at = `${exercise.id}/${option.id}`
        assert.ok(option.seg.includes(option.key), `${at}: 選ぶ語句が区切りにない`)
        const cards = writingSegmentCards(option.seg)
        assert.equal(cards.filter((card) => card.key).length, (option.key.match(/\[/g) ?? []).length, `${at}: 選んだ語句のカード`)
        assert.ok(cards.length >= 3 && cards.length <= MAX_CARDS, `${at}: カード${cards.length}枚`)
        assert.ok(cards.every((card) => !/[[\]{}]/.test(card.word)), `${at}: カードにかっこが残る`)
        assert.ok(option.ja?.length >= 2 && option.tip?.length > 10, at)
        assert.ok(WRITING_GRAMMAR_BY_ID[option.grammarId], `${at}: 文法カード ${option.grammarId}`)
        for (const alt of option.alt ?? []) {
          assert.equal(cardSignature(alt), cardSignature(option.seg), `${at}: 別の語順のカードがちがう`)
          assert.notEqual(writingSegmentText(alt), writingSegmentText(option.seg), at)
        }
        if (option.next !== null) assert.ok(exercise.nodes[option.next], `${at}: next ${option.next}`)
      }
    }
  }
})

test('模範解答はどれも、ある選び方の経路の文章と一字一句同じになる', () => {
  let models = 0
  for (const exercise of WRITING_EXERCISES) {
    assert.ok(exercise.models.length >= 1, exercise.id)
    for (const model of exercise.models) {
      models += 1
      const trail = branchTrailForText(exercise, model)
      assert.ok(trail, `${exercise.id}: 模範解答の経路がない ${model.slice(0, 50)}`)
      const [min, max] = exercise.wordRange
      const words = writingWordCountOf(model)
      assert.ok(words >= min && words <= max, `${exercise.id}: 模範解答 ${words}語`)
    }
  }
  assert.equal(models, 26)
})

test('級の順に、高校入試（5級〜3級）から大学入試（準2級〜1級）へ並ぶ', () => {
  const ranks = WRITING_EXERCISES.map((item) => WRITING_LEVEL_ORDER.indexOf(item.level))
  assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b))
  for (const exercise of WRITING_EXERCISES) {
    if (HIGH_SCHOOL_LEVELS.has(exercise.level)) assert.ok(exercise.wordRange[1] <= 40, exercise.id)
    else assert.ok(exercise.wordRange[0] >= 30, exercise.id)
  }
})
