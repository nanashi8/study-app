// 中学の社会・理科の要点の黒塗りが、答えを思い出せる黒塗りになっているか
// （依頼台帳 requests/2026-12-03-subject-point-mask-quality.json）。
// 2026-12-03 利用者「黒塗りが多すぎて、範囲が広すぎて、黒塗り部分を答えられない問題があるのではないか、
// 黒塗りとしての品質を入念に監査して適切に修正しなさい。」
// 母集団：全102単元の要点の全文（本文538・書き足した文2,455、計2,993文）と見出し538。
// 決まり（scripts/checks/subject-point-mask-quality.mjs）：
//   long … 1か所の黒塗りは20字以下
//   cue・ratio … 文に見える語が4字以上あり、黒塗りの字数は見える字数をこえない
//   joined … 黒塗りどうしが記号だけでつながらない
//   figure … 書き足した文が、要点に出ていない図・表の記号（地図のA・表のXなど）を手がかりにしない
//   giveaway … 黒塗りの語句が、同じ要点の見える所（見出し・本文・書き足した文）に出ない
//   read … 全文を黒塗りの見え方で読んで判断した記録（文の指紋）が docs/audits/subject-point-mask-review.json にある
// 2026-12-03 利用者「高校の社会も同じように黒塗りの品質を監査しなさい。」（requests/2026-12-03-high-social-mask-quality.json）。
// 母集団：高校の社会（地理総合20・歴史総合38・地理探究29・日本史探究52）の全139単元の要点の本文761文と見出し761。
import test from 'node:test'
import assert from 'node:assert/strict'
import { maskSegments, pointHeadingMarks } from '../src/lib/subjectPointMask.js'
import { juniorUnits } from '../scripts/checks/subject-point-coverage.mjs'
import { highSocialUnits, maskLines, maskQualityProblems, maskUnits, readMaskReview } from '../scripts/checks/subject-point-mask-quality.mjs'

test('全102単元の要点の全文が、短い黒塗り・手がかりつき・答えが見えない形で、読んだ記録と一致する', () => {
  const units = juniorUnits()
  assert.equal(units.length, 102)
  const lines = units.flatMap((unit) => maskLines(unit))
  assert.equal(lines.filter((line) => line.at.endsWith('.b')).length, 538)
  assert.ok(lines.length >= 2993, `文 ${lines.length}`)
  const problems = maskQualityProblems(readMaskReview(), units)
  assert.deepEqual(problems.slice(0, 20), [], `食いちがい ${problems.length}件`)
})

test('高校の社会の全139単元の要点の全文も、同じ決まりの黒塗りで、読んだ記録と一致する', () => {
  const units = highSocialUnits()
  assert.equal(units.length, 139)
  const byBook = Object.fromEntries(['geoSogo', 'hisSogo', 'geoTankyu', 'jhsTankyu'].map((book) => [book, units.filter((unit) => unit.book === book).length]))
  assert.deepEqual(byBook, { geoSogo: 20, hisSogo: 38, geoTankyu: 29, jhsTankyu: 52 })
  const lines = units.flatMap((unit) => maskLines(unit))
  assert.equal(lines.filter((line) => line.at.endsWith('.b')).length, 761)
  const problems = maskQualityProblems(readMaskReview(), units)
  assert.deepEqual(problems.slice(0, 20), [], `食いちがい ${problems.length}件`)
  // 読んだ記録は、中学と高校の全文ちょうど（余りも足りないものもない）。
  const all = maskUnits().flatMap((unit) => maskLines(unit).map((line) => `${unit.id}:${line.at}`))
  assert.deepEqual(Object.keys(readMaskReview().lines).sort(), all.sort())
})

test('決まりが、隠しすぎ・手がかりなし・記号だけのつながり・図の記号・見出しに出る答えを見つける', () => {
  const unit = {
    id: 'x-01',
    terms: [{ term: '力の合成' }],
    points: [{
      heading: '力の合成',
      body: '2つの力を1つにすることを力の合成という。',
      marks: [],
      add: [
        '作図：〖2つの力の矢印を2辺とする平行四辺形をかき、その対角線を合力とする〗。',
        '〖大きさ〗・〖向き〗が同じ。',
        '地図のAは〖東京〗。',
        '東京は首都で、〖東京〗にある。',
      ],
    }],
  }
  const rules = maskQualityProblems({ lines: {} }, [unit]).map((problem) => `${problem.rule} ${problem.where}`)
  assert.ok(rules.includes('long x-01 1.1'))
  assert.ok(rules.includes('cue x-01 1.1'))
  assert.ok(rules.includes('joined x-01 1.2'))
  assert.ok(rules.includes('figure x-01 1.3'))
  assert.ok(rules.includes('giveaway x-01 1.4'))
  assert.ok(rules.includes('read x-01 1.b'))
  assert.ok(!rules.some((rule) => rule.startsWith('giveaway x-01 1.b')), '見出しの「力の合成」は見出しでも隠れる')
})

test('見出しは、その要点の本文と書き足した文で隠れる語句を同じように隠す', () => {
  const point = { heading: '緯度と経度', body: '赤道からの角度を緯度、本初子午線からの角度を経度という。', marks: [], add: ['東京は北緯〖35度〗。'] }
  const marks = pointHeadingMarks(point, ['緯度', '経度'])
  assert.deepEqual(maskSegments(point.heading, { marks }).map(({ text, hidden }) => [text, hidden]), [['緯度', true], ['と', false], ['経度', true]])
  assert.deepEqual(pointHeadingMarks({ ...point, show: ['経度'] }, ['緯度', '経度']), ['35度', '緯度'])
})
