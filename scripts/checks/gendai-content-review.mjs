// 現代文アプリの全教材を人が読んで確かめた台帳（docs/audits/gendai-content-review.json）と、その指紋の照合。
// 依頼：requests/2026-12-06-gendai-content-audit.json（「現代文コンテンツを監査しなさい。」）
//
// 台帳には、段階・ルール・本文・問題の一つずつに、読んだときの中身の指紋（sha256 の先16字）と結果を書く。
// 中身が変わると指紋が合わなくなり、tests/gendai-content-review.test.mjs が止める。
// 読み直したら `node scripts/checks/gendai-content-review.mjs --stamp` で指紋を押し直す（結果と注記はそのまま残る）。
// 問題の指紋には本文の指紋もふくめる（本文を変えたら、その本文の問題も読み直す）。
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import {
  GENDAI_PASSAGES,
  GENDAI_RULES,
  GENDAI_RULE_PHASES,
  gendaiLessonKey,
  gendaiQuestionId,
  materialTexts,
} from '../../src/data/gendai/index.js'

export const REVIEW_PATH = fileURLToPath(new URL('../../docs/audits/gendai-content-review.json', import.meta.url))

const hash = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16)

export function phaseHash(phase) {
  return hash([phase.id, phase.label, phase.description])
}

export function ruleHash(rule) {
  return hash([rule.id, rule.phase, rule.title, rule.short, rule.steps, rule.example, rule.caution, rule.kinds, rule.courses])
}

export function passageHash(passage) {
  return hash([
    passage.id,
    passage.title,
    passage.lead ?? '',
    passage.kind,
    passage.course,
    passage.track,
    passage.sentences.map((sentence) => [sentence.text, sentence.paragraphStart, sentence.section ?? '', sentence.sectionNote ?? '']),
    passage.marks,
    passage.blanks,
    (passage.materials ?? []).map((material) => materialTexts(material)),
  ])
}

export function questionHash(passage, lesson) {
  return hash([
    passageHash(passage),
    gendaiLessonKey(lesson),
    lesson.rule,
    lesson.type ?? 'choice',
    lesson.question,
    lesson.how,
    lesson.sentences,
    lesson.type === 'extract' ? [lesson.answerText, lesson.length, lesson.accept ?? []] : [lesson.choices, lesson.answer],
  ])
}

// 今の教材から、台帳に載るべき項目と指紋を作る。
export function currentItems() {
  return {
    phases: GENDAI_RULE_PHASES.map((phase) => ({ id: phase.id, hash: phaseHash(phase) })),
    rules: GENDAI_RULES.map((rule) => ({ id: rule.id, hash: ruleHash(rule) })),
    passages: GENDAI_PASSAGES.map((passage) => ({ id: passage.id, hash: passageHash(passage) })),
    questions: GENDAI_PASSAGES.flatMap((passage) =>
      passage.lessons.map((lesson) => ({ id: gendaiQuestionId(passage, lesson), hash: questionHash(passage, lesson) })),
    ),
  }
}

export function readReview() {
  return JSON.parse(readFileSync(REVIEW_PATH, 'utf8'))
}

const VERDICTS = new Set(['ok', 'fixed'])

// 台帳と今の教材の食い違い（空なら、全項目を読んで、読んだときから中身が変わっていない）。
export function reviewProblems(review = readReview()) {
  const problems = []
  const current = currentItems()
  for (const group of Object.keys(current)) {
    const rows = review[group] ?? []
    const byId = new Map(rows.map((row) => [row.id, row]))
    if (byId.size !== rows.length) problems.push(`${group}：同じ id が二度ある`)
    for (const item of current[group]) {
      const row = byId.get(item.id)
      if (!row) problems.push(`${group} ${item.id}：台帳にない（読んでいない）`)
      else {
        if (row.hash !== item.hash) problems.push(`${group} ${item.id}：読んだときから中身が変わった（読み直して --stamp）`)
        if (!VERDICTS.has(row.verdict)) problems.push(`${group} ${item.id}：結果が ok か fixed でない`)
        if (row.verdict === 'fixed' && !(row.fixes?.length > 0)) problems.push(`${group} ${item.id}：直した中身が書かれていない`)
      }
    }
    const ids = new Set(current[group].map((item) => item.id))
    for (const row of rows) if (!ids.has(row.id)) problems.push(`${group} ${row.id}：教材にない（台帳から消す）`)
  }
  return problems
}

// 指紋を押し直す（結果・注記は残し、新しい項目は結果なしで足す）。
export function stampReview() {
  const review = readReview()
  const current = currentItems()
  for (const group of Object.keys(current)) {
    const old = new Map((review[group] ?? []).map((row) => [row.id, row]))
    review[group] = current[group].map((item) => ({ ...(old.get(item.id) ?? { verdict: '' }), id: item.id, hash: item.hash }))
  }
  writeFileSync(REVIEW_PATH, `${JSON.stringify(review, null, 2)}\n`)
  return review
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--stamp')) {
    stampReview()
    console.log('現代文の読んだ台帳の指紋を押し直しました')
  }
  const problems = reviewProblems()
  if (problems.length > 0) {
    console.error(`❌ 現代文の読んだ台帳と教材が合わない（${problems.length}件）\n${problems.slice(0, 30).join('\n')}`)
    process.exitCode = 1
  } else {
    const review = readReview()
    const fixed = Object.values(review).filter(Array.isArray).flat().filter((row) => row.verdict === 'fixed').length
    console.log(`✅ 現代文の読んだ台帳：段階${review.phases.length}・ルール${review.rules.length}・本文${review.passages.length}本・問題${review.questions.length}問（直した項目${fixed}）`)
  }
}
