// 英作文のテーマ別を、構成ごとに模範解答3本を樹形図にした選び方にし、選ぶ候補と並べる画面に和訳を出す
// （requests/2026-12-12-writing-model-tree.json）。候補は構成の模範解答の文だけで、つながる文なら別の模範解答へ
// 乗り換えられる。どの道筋も模範解答の文の組み合わせになり、語数の条件に収まることを全件で確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { WRITING_EXERCISES, getWritingStepTranslation } from '../src/data/writing.js'
import { WRITING_STEP_TRANSLATIONS } from '../src/data/writing-theme-translations.js'
import {
  composeWritingSteps,
  planModelTrails,
  writingModelCandidates,
  writingModelPaths,
  writingWordCountOf,
} from '../src/lib/writingBranch.js'

const basis = JSON.parse(readFileSync(new URL('../docs/audits/writing-theme-exam-basis.json', import.meta.url), 'utf8'))
const officialById = new Map(basis.items.map((item) => [item.id, item.officialModels]))

test('全43構成に模範解答を3本ずつ置き、公表された正答例はその構成の模範解答に入っている', () => {
  let plans = 0
  let models = 0
  for (const exercise of WRITING_EXERCISES) {
    for (const plan of exercise.plans) {
      plans += 1
      assert.equal(plan.models.length, 3, `${exercise.id}/${plan.id}`)
      assert.equal(new Set(plan.models).size, 3, `${exercise.id}/${plan.id}: 同じ模範解答がある`)
      planModelTrails(exercise, plan).forEach((trail, index) => assert.ok(trail, `${exercise.id}/${plan.id}: ${index + 1}本目をこの構成でたどれない`))
      models += plan.models.length
      // 3本は最初の一文か途中の区切りのどこかがちがう（同じ文章をくり返さない）。
      for (const text of plan.models) {
        const words = writingWordCountOf(text)
        assert.ok(words >= exercise.wordRange[0] && words <= exercise.wordRange[1], `${exercise.id}/${plan.id}: ${words}語`)
      }
    }
    for (const text of officialById.get(exercise.id) ?? []) {
      assert.ok(exercise.plans.some((plan) => plan.models.includes(text)), `${exercise.id}: 公表された正答例が構成の模範解答にない`)
    }
  }
  assert.equal(plans, 43)
  assert.equal(models, 129)
})

test('区切りの候補は構成の模範解答の文だけ（最大3つ）で、つながる文なら乗り換えられ、どの道筋も行き止まりがなく語数の条件に収まる', () => {
  let paths = 0
  let switched = 0
  const used = new Set()
  for (const exercise of WRITING_EXERCISES) {
    for (const plan of exercise.plans) {
      const modelTexts = new Set(plan.models)
      for (const steps of writingModelPaths(exercise, plan)) {
        paths += 1
        assert.equal(steps.length, plan.slots.length, `${exercise.id}/${plan.id}`)
        const text = composeWritingSteps(steps)
        const words = writingWordCountOf(text)
        assert.ok(words >= exercise.wordRange[0] && words <= exercise.wordRange[1], `${exercise.id}/${plan.id}: ${words}語 ${text.slice(0, 50)}`)
        if (!modelTexts.has(text)) switched += 1
        for (const { option, expr } of steps) used.add(`${exercise.id}:${option.id}~${expr.key}`)
      }
      // 途中のどの区切りでも、候補は1〜3つ。
      const walk = (steps) => {
        if (steps.length === plan.slots.length) return
        const candidates = writingModelCandidates(exercise, plan, steps)
        assert.ok(candidates.length >= 1 && candidates.length <= 3, `${exercise.id}/${plan.id}: 候補${candidates.length}つ`)
        for (const candidate of candidates) walk([...steps, candidate])
      }
      walk([])
    }
  }
  assert.equal(paths, 3719)
  // 模範解答のほかに、乗り換えで作れる答案がある（生徒が別の答案を試せる）。
  assert.equal(switched, 3719 - 129)
  assert.equal(used.size, 375)
})

test('候補に出るすべての区切りの文に和訳がある（余分な和訳もない）', () => {
  const used = new Set()
  for (const exercise of WRITING_EXERCISES) {
    for (const plan of exercise.plans) {
      for (const steps of writingModelPaths(exercise, plan)) {
        for (const { option, expr } of steps) {
          used.add(`${exercise.id}:${option.id}~${expr.key}`)
          const ja = getWritingStepTranslation(exercise.id, option.id, expr.key)
          assert.ok(ja?.length > 5 && /[ぁ-んァ-ン一-龯]/.test(ja), `${exercise.id}:${option.id}~${expr.key}: 和訳がない`)
          if (expr.join) assert.match(ja, /^…/, `${exercise.id}:${option.id}~${expr.key}: 前の文に続く区切りの和訳は「…」から`)
          assert.doesNotMatch(ja.replace(/DNA|NPO|SNS/g, ''), /[A-Za-z]{3,}/, `${exercise.id}:${option.id}~${expr.key}: 和訳に英語が残る`)
        }
      }
    }
  }
  assert.deepEqual(Object.keys(WRITING_STEP_TRANSLATIONS).filter((key) => !used.has(key)), [])
  assert.equal(Object.keys(WRITING_STEP_TRANSLATIONS).length, 375)
})

test('練習画面は候補を模範解答の文から出し、選ぶ候補と並べる画面の両方に和訳を出す', () => {
  const play = readFileSync(new URL('../src/screens/WritingPlay.jsx', import.meta.url), 'utf8')
  assert.match(play, /const candidates = writingModelCandidates\(exercise, plan, steps\)/)
  assert.match(play, /data-writing-translation/)
  assert.match(play, /data-writing-arrange-translation/)
  assert.equal((play.match(/getWritingStepTranslation\(/g) ?? []).length, 2)
})
