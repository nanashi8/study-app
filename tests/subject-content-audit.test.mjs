// 社会・理科の全12冊の中身の監査（2026-12-05、requests/2026-12-05-subject-content-audit.json）を守り続ける。
// 利用者「社会・理科のコンテンツに誤りがないか、コンテンツを改善する余地がないか、監査・修正しなさい。」
// 範囲は利用者の答え「機械で全件＋要所を読む」：全件を検査で照らし合わせて引っかかったものを全部読み、
// 12-05 に書き直した誤りの選択肢と、高校の物理・化学の全64単元を全文読んだ。
import assert from 'node:assert/strict'
import test from 'node:test'
import { ALL_SUBJECT_UNITS, getSubjectQuestion, getSubjectUnit } from '../src/data/subjects/index.js'
import { CHOICE_REWRITES } from '../src/data/subjects/choiceRewrites.js'
import { NOTE_REWRITES } from '../src/data/subjects/noteRewrites.js'
import {
  DETECTORS,
  contentAuditReport,
  genericNotes,
  isGenericNote,
  readUnits,
  rewritesReport,
  unitsReport,
} from '../scripts/checks/subject-content-audit.mjs'

test('検査10種が全件で引っかけたものは、すべて読んで台帳に正しい理由がある', () => {
  assert.equal(Object.keys(DETECTORS).length, 10)
  const report = contentAuditReport()
  assert.deepEqual(report.unread.map((flag) => flag.key), [])
  assert.deepEqual(report.stale, [])
})

test('選ぶ問題の選択肢の説明に、理由を書かない決まり文句が残っていない', () => {
  assert.deepEqual(genericNotes().map(({ question, choice }) => `${question.id}: ${choice}`), [])
  for (const note of ['ちがう。', '資料では、表とはちがう。', '逆である。', '理由ではない。', 'この文は正しい。']) assert.ok(isGenericNote(note), note)
  // 2026-12-05 に書き直したのは 628問・970か所。941か所が noteRewrites.js、29か所は書き直した誤りの選択肢の説明として choiceRewrites.js にある。
  assert.equal(Object.values(NOTE_REWRITES).flat().length, 941)
})

test('12-05 に書き直した誤りの選択肢は全件読んだ記録が今の中身と合う', () => {
  const report = rewritesReport()
  assert.equal(report.total, Object.keys(CHOICE_REWRITES).length)
  assert.deepEqual(report.problems, [])
})

test('高校の物理・化学の全64単元は全文読んだ記録が今の中身と合う', () => {
  const units = readUnits()
  assert.equal(units.length, 64)
  assert.equal(units.reduce((sum, unit) => sum + unit.questions.length, 0), 1314 + 4) // 2026-12-05、化学に共通テストの評価で見つけた抜けを埋めた問題4問（exam-90）
  assert.deepEqual(unitsReport().problems, [])
})

test('読んで見つけた誤りが戻っていない', () => {
  // ラパスの標高はおよそ3600m（4000mではない）。
  const allText = JSON.stringify(ALL_SUBJECT_UNITS)
  assert.match(allText, /ラパス/)
  assert.doesNotMatch(allText, /ラパス[^。"]{0,30}4000m/)
  // 仏領インドシナ連邦は1887年にベトナムとカンボジア、ラオスは1899年に加わった。問題文で手がかりのフランスを正解にだけ出さない。
  assert.match(getSubjectQuestion('hso-08-q14').text, /1899年にラオス/)
  // 統監府（1905年に設置を決め1906年に置いた）→朝鮮総督府（1910年）の順。
  assert.match(getSubjectQuestion('his-14-q51').notes['朝鮮総督府は1905年に置かれ、その5年後に統監府にかわった。'], /順番が逆/)
  // 干渉の問題の誤りの選択肢に「光の」を入れない（水面波の問題）。
  assert.ok(getSubjectQuestion('phy-21-q16').choices.includes('波長が長くなるので、強め合う線の数は減る。'))
  // v ÷ t は加速度の単位になる。
  assert.doesNotMatch(getSubjectQuestion('phy-02-q16').notes['v ÷ t で求められる。'], /単位にもならない/)
})

test('氷を一定の割合で加熱するグラフは、氷の区間のほうが水の区間より温度が速く上がる（氷の比熱は水の約半分）', () => {
  const slopes = (points) => {
    const iceEnd = points.findIndex(([, y]) => y === 0)
    const waterStart = points.findLastIndex(([, y]) => y === 0)
    const waterEnd = points.findIndex(([, y]) => y === 100)
    const ice = (points[iceEnd][1] - points[0][1]) / (points[iceEnd][0] - points[0][0])
    const water = (points[waterEnd][1] - points[waterStart][1]) / (points[waterEnd][0] - points[waterStart][0])
    return { ice, water }
  }
  const figures = [
    getSubjectQuestion('phy-07-q10').figure,
    getSubjectQuestion('chm-02-q09').figure,
    getSubjectUnit('phy-07').points.find((point) => point.figure?.caption?.includes('氷'))?.figure,
    getSubjectUnit('chm-02').points.find((point) => point.figure?.caption?.includes('氷'))?.figure,
  ]
  const added = getSubjectUnit('phy-07').questions.find((question) => question.figure?.caption === '氷を加熱したときの温度（模式図）')
  figures.push(added?.figure)
  for (const figure of figures) {
    assert.ok(figure, '加熱のグラフがある')
    const { ice, water } = slopes(figure.series[0].points)
    assert.ok(ice > water, `${figure.caption}: 氷 ${ice}K/分 が水 ${water}K/分 より速く上がる`)
  }
})
