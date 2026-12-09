// 社会・理科の選ぶ問題と語句テストで、選択肢の種類がそろっていること（依頼台帳 requests/2026-12-09-subject-choice-kind-audit.json）。
// 2026-12-09 利用者「山の名前を問題で選択肢に山でないものが混ざっているなどする」。原因は2つあった。
//   ① 語句テスト：語句の種類が「地名（都市・地域・山・川・海など）」「そのほかの用語」「量・単位」のように大まかで、
//      山の問題に川や都市が、量の問題に単位が選択肢に出ていた。全7,024語を約250の細かい種類に分け直した（termKinds.js）。
//      同じものの別の書き方（「ニクソン・ショック」と「ニクソン＝ショック」）や、くくりとその中のもの（「文化財」と「国宝」）も
//      誤りの選択肢にしない（index.js の termNamesClash、termKinds.js の TERM_SAME_THINGS・TERM_BROADER）。
//   ② 作った選ぶ問題：社会5,849問・理科2,104問の選択肢を機械で種類に分け、まじる問題と機械で決められない問題の計2,712問を
//      1問ずつ読み、種類のちがう誤りの選択肢を176問・258か所、同じ種類のものに入れかえた（choiceKindFixes.js）。
// 母集団：社会・理科の語句すべて（7,024語）と語句テスト7,024問、社会・理科の選ぶ問題すべて（7,953問）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_SUBJECT_QUESTIONS, ALL_SUBJECT_TERMS, termDistractorKinds, termKind, termNamesClash, termNamesSame, termQuestion } from '../src/data/subjects/index.js'
import { TERM_KIND_LABELS } from '../src/data/subjects/termKinds.js'
import { CHOICE_KIND_FIXES, CHOICE_KIND_FIXES_IN_REWRITES } from '../src/data/subjects/choiceKindFixes.js'
import { choiceKindReport, choiceKindsProblems, choiceQuestions } from '../scripts/checks/subject-choice-kinds.mjs'

const byName = new Map()
for (const term of ALL_SUBJECT_TERMS) {
  const key = `${term.subject}:${term.term}`
  if (!byName.has(key)) byName.set(key, [])
  byName.get(key).push(term)
}
const termNamed = (subject, name) => ALL_SUBJECT_TERMS.find((term) => term.subject === subject && term.term === name)
const choicesOf = (subject, name) => termQuestion(termNamed(subject, name)).choices.filter((choice) => choice !== name)
const kindOfName = (subject, name) => (byName.get(`${subject}:${name}`) ?? []).map(termKind)

test('語句7,024語すべてに細かい種類があり、大まかな種類（地名・そのほかの用語・量・単位）は残っていない', () => {
  assert.equal(ALL_SUBJECT_TERMS.length, 7024)
  const coarse = ['place', 'concept', 'quantity']
  for (const term of ALL_SUBJECT_TERMS) {
    assert.ok(TERM_KIND_LABELS[termKind(term)], `${term.id}（${term.term}）: 種類の名前がない`)
    assert.ok(!coarse.includes(termKind(term)), `${term.id}（${term.term}）: 大まかな種類「${termKind(term)}」のまま`)
  }
  assert.ok(Object.keys(TERM_KIND_LABELS).length >= 240, '細かい種類の数')
})

test('語句テスト7,024問すべてで、選択肢は4つ、誤りは正解と同じ種類（足りないときだけ決めた近い種類）で、同じもの・くくりの組が並ばない', () => {
  const problems = []
  for (const term of ALL_SUBJECT_TERMS) {
    const question = termQuestion(term)
    const allowed = termDistractorKinds(term)
    if (question.choices.length !== 4 || new Set(question.choices).size !== 4) problems.push(`${term.id}（${term.term}）: 選択肢が4つでない`)
    for (const choice of question.choices.filter((item) => item !== term.term)) {
      if (!kindOfName(term.subject, choice).some((kind) => allowed.includes(kind))) problems.push(`${term.id}（${term.term}・${TERM_KIND_LABELS[termKind(term)]}）: 「${choice}」は種類がちがう`)
    }
    for (const choice of question.choices.filter((item) => item !== term.term)) {
      if (termNamesClash(choice, term.term)) problems.push(`${term.id}: 正解「${term.term}」と「${choice}」は同じもの・くくりの組`)
    }
    for (let a = 0; a < question.choices.length; a += 1) {
      for (let b = a + 1; b < question.choices.length; b += 1) {
        if (termNamesSame(question.choices[a], question.choices[b])) problems.push(`${term.id}: 「${question.choices[a]}」と「${question.choices[b]}」は同じものの別の書き方`)
      }
    }
    for (const choice of question.choices) if (!(question.notes[choice]?.length > 0)) problems.push(`${term.id}: 「${choice}」の説明がない`)
  }
  assert.deepEqual(problems.slice(0, 20), [])
})

test('報告のあった型：山の問題には山だけ、川には川、単位には単位、イオンの名前にはイオンの名前が選択肢に出る', () => {
  const cases = [
    ['social', '阿蘇山', 'mountain'], ['social', 'キリマンジャロ山', 'mountain'], ['social', 'ヒマラヤ山脈', 'range'], ['social', '利根川', 'river'],
    ['social', '琵琶湖', 'lake'], ['social', '関ヶ原の戦い', 'war'], ['social', '下関条約', 'treaty'], ['social', '大仙古墳', 'tomb'],
    ['social', 'サバナ気候', 'climate-zone'], ['social', '黒潮', 'current'], ['science', 'ニュートン', 'unit'], ['science', '電流', 'electric-q'],
    ['science', 'ナトリウムイオン', 'ion'], ['science', '金星', 'celestial'], ['science', '寒冷前線', 'front'],
  ]
  for (const [subject, name, kind] of cases) {
    assert.equal(termKind(termNamed(subject, name)), kind, `${name} の種類`)
    for (const choice of choicesOf(subject, name)) assert.ok(kindOfName(subject, choice).includes(kind), `${name} の選択肢「${choice}」は ${TERM_KIND_LABELS[kind]}`)
  }
  // くくりの語や同じものの別名は、誤りの選択肢に出ない。
  assert.ok(!choicesOf('science', 'ナトリウムイオン').includes('陽イオン'))
  assert.ok(!choicesOf('social', '大仙古墳').some((choice) => ['古墳', '前方後円墳', '大仙陵古墳'].includes(choice)))
  assert.ok(!choicesOf('social', '聖徳太子').includes('厩戸王'))
  assert.ok(!choicesOf('social', '国宝').some((choice) => ['文化財', '重要文化財', '有形文化財'].includes(choice)))
})

test('作った選ぶ問題7,953問のうち、種類がまじる・機械で決められない問題はすべて読んだ記録があり、読んだあとに変わっていない', () => {
  assert.equal(choiceQuestions().length, 7953)
  assert.deepEqual(choiceKindsProblems(), [])
})

test('種類を直した176問・258か所は、正解を変えず、入れかえた選択肢に説明がある', () => {
  // 171問・249か所は choiceKindFixes.js、残りの9か所（5問の8か所と geo-19-q17 の1か所）は、同じ選択肢を書き直していた choiceRewrites.js の中で直した。
  const ids = Object.keys(CHOICE_KIND_FIXES)
  assert.equal(ids.length, 171)
  assert.equal(Object.values(CHOICE_KIND_FIXES).flat().length, 249)
  assert.equal(CHOICE_KIND_FIXES_IN_REWRITES.length, 5)
  for (const id of ids) {
    const question = ALL_SUBJECT_QUESTIONS.find((item) => item.id === id)
    for (const [from, to, note] of CHOICE_KIND_FIXES[id]) {
      assert.ok(!question.choices.includes(from), `${id}: 「${from}」が残っている`)
      assert.ok(question.choices.includes(to), `${id}: 「${to}」がない`)
      assert.notEqual(question.answer, to, `${id}: 正解を入れかえた`)
      assert.equal(question.notes[to], note, `${id}: 「${to}」の説明`)
      assert.ok(!/^(正しい|正解)/.test(note), `${id}: 誤りの説明が「正しい・正解」で始まる`)
    }
  }
})

test('報告のあった型：作った問題で、地溝帯・山脈・工場・役所を問うのに種類のちがう選択肢が出ない', () => {
  const kindsOf = (id) => {
    const question = ALL_SUBJECT_QUESTIONS.find((item) => item.id === id)
    return { question, report: choiceKindReport(question) }
  }
  for (const [id, mustNot] of [['geo-11-q39', ['日本アルプス', '関東平野']], ['geo-15-q15', ['フォッサマグナ']], ['geo-12-q04', ['足尾銅山', '石見銀山']], ['his-05-q47', ['国分寺', '出島']], ['his-04-q05', ['ピラミッド']]]) {
    const { question } = kindsOf(id)
    for (const choice of mustNot) assert.ok(!question.choices.includes(choice), `${id}: 「${choice}」が残っている`)
  }
})
