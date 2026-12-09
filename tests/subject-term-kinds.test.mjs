// 社会・理科の語句テストで、誤りの選択肢を正解と同じ種類の語句から選ぶ（依頼台帳 requests/2026-12-01-term-quiz-same-kind.json の
// term-kinds-all・same-kind-choices）。
// 母集団：社会・理科の語句すべて（5,392語：社会4,890語・理科502語）と、その語句テスト5,392問。
// 2026-12-03 に理科の語句76語を足して5,468語（理科578語。requests/2026-12-02-choice-match-science-100.json）。
// 同じ日、前の評価用の入試9回の穴を埋める語句17語（理科の人物4人をふくむ）を足して5,485語（理科595語）。
// 2026-12-04 に高校の物理の語句468語を足して5,953語（理科1,063語）、化学の語句480語を足して6,433語（理科1,543語。requests/2026-12-04-high-school-common-test-100.json）。
// 同じ日、高校の地理総合・歴史総合に語句240語を足して6,673語（requests/2026-12-04-high-school-common-test-expand.json）。
// 2026-12-01 まで、誤りの選択肢は同じ単元の語句から種類を見ずに選んでいて、人物の語句に「識字率」「勘合」のような
// 人物でない語句がまじっていた（人物の語句279語のうち277語）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_SUBJECT_TERMS, termDistractorKinds, termKind, termQuestion } from '../src/data/subjects/index.js'
import { TERM_KIND_LABELS } from '../src/data/subjects/termKinds.js'
import { termKindsProblems } from '../scripts/checks/subject-term-kinds.mjs'

test('社会・理科の語句7,024語すべてに、読んで決めた種類があり、記録と一致する', () => {
  // 同じ日、地理探究・日本史探究に語句250語を足して6,923語。
  // 2026-12-05、共通テストの評価で見つけた抜けを埋めた語句57語（社会46・化学11）を足して6,980語（requests/2026-12-04-high-school-common-test-100.json の exam-90）。
  // 2026-12-06、追試験の社会で見つけた抜けを埋めた語句44語・問題21問（requests/2026-12-04-high-school-common-test-100.json の fresh-social-90）。
  assert.equal(ALL_SUBJECT_TERMS.length, 6923 + 57 + 44)
  assert.equal(ALL_SUBJECT_TERMS.filter((term) => term.subject === 'social').length, 4890 + 240 + 250 + 46 + 44)
  assert.equal(ALL_SUBJECT_TERMS.filter((term) => term.subject === 'science').length, 1543 + 11)
  assert.deepEqual(termKindsProblems(), [])
  for (const term of ALL_SUBJECT_TERMS) assert.ok(TERM_KIND_LABELS[termKind(term)], `${term.id}: 種類`)
})

// 2026-12-09、種類を約250の細かい種類に分け直した（requests/2026-12-09-subject-choice-kind-audit.json）。同じ種類だけでは3つそろわない
// くくりの語句（「気団」「電池」など）は、決めた近い種類（termKinds.js の TERM_KIND_FALLBACK）からも選ぶ。
test('語句テスト7,024問すべてで、誤りの選択肢3つは正解と同じ教科・同じ種類（足りないときは決めた近い種類）の語句で、選択肢すべてに説明がある', () => {
  const byTerm = new Map()
  for (const term of ALL_SUBJECT_TERMS) {
    const key = `${term.subject}:${term.term}`
    if (!byTerm.has(key)) byTerm.set(key, [])
    byTerm.get(key).push(term)
  }
  const problems = []
  for (const term of ALL_SUBJECT_TERMS) {
    const question = termQuestion(term)
    const kind = termKind(term)
    const allowed = termDistractorKinds(term)
    if (question.choices.length !== 4 || new Set(question.choices).size !== 4) problems.push(`${term.id}（${term.term}）: 選択肢が4つでない`)
    for (const choice of question.choices.filter((choice) => choice !== term.term)) {
      const sameKind = (byTerm.get(`${term.subject}:${choice}`) ?? []).some((other) => allowed.includes(termKind(other)))
      if (!sameKind) problems.push(`${term.id}（${term.term}・${TERM_KIND_LABELS[kind]}）: 「${choice}」は種類がちがう`)
    }
    for (const choice of question.choices) if (!(question.notes[choice]?.length > 0)) problems.push(`${term.id}: 「${choice}」の説明がない`)
  }
  assert.deepEqual(problems.slice(0, 20), [])
})

test('人物の語句には人物だけが選択肢に出る（報告のあった例）', () => {
  const choicesOf = (name) => {
    const term = ALL_SUBJECT_TERMS.find((item) => item.term === name)
    return termQuestion(term).choices.filter((choice) => choice !== name)
  }
  const people = new Set(ALL_SUBJECT_TERMS.filter((term) => termKind(term) === 'person').map((term) => term.term))
  for (const name of ['マンデラ', '足利義満', 'ザビエル', '田中角栄', '孔子', '始皇帝', 'ムッソリーニ', '野口英世']) {
    assert.equal(termKind(ALL_SUBJECT_TERMS.find((item) => item.term === name)), 'person', `${name} は人物`)
    for (const choice of choicesOf(name)) assert.ok(people.has(choice), `${name} の選択肢「${choice}」は人物`)
  }
})
