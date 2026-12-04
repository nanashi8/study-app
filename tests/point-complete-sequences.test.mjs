// 要点の並び（大きさ・年代・手順などの順）が途中までしか書かれていない所をなくす
// （依頼台帳 requests/2026-12-03-point-complete-sequences.json）。
// 2026-12-03 利用者「中学社会の大陸の大きさの順が全て表示されていない。同じような不完全な表示がないか監査して
// 結果を報告するとともに必要な修正作業を実施しなさい。」
// 母集団：中学の社会・理科の全102単元の並べる問題 170問と、中学・高校の社会の241単元の要点の全文のうち並びを示す文。
// 決まり（scripts/checks/point-complete-sequences.mjs）：
//   ・並べる問題は、全項目が答えの順のまま、同じ単元の要点の1つの文に書いてある（読んで確かめた文と指紋を記録）
//   ・「N位」と書いた文は、1位から最後の順位まで番号が飛ばない（大陸の5位の南極大陸が抜けていた形）
import test from 'node:test'
import assert from 'node:assert/strict'
import { lineAt, orderQuestions, rankGap, rankingSentences, readSequenceLedger, sequenceProblems } from '../scripts/checks/point-complete-sequences.mjs'

const plain = (text) => String(text).replace(/[〖〗]/g, '')

// 2026-12-04 に高校の物理の並べる問題32問と化学の並べる問題32問を足した（requests/2026-12-04-high-school-common-test-100.json）。
// 同じ日、高校の社会4冊も要点が全問題を網羅する冊になり、並べる問題122問が加わった（並びを1つの文に書き足した）。
test('中学170問・高校の社会276問・物理32問・化学32問の並べる問題の並びが、要点の1つの文に全部そろい、並びを示す文に順位の抜けがない', () => {
  const questions = orderQuestions()
  assert.equal(questions.filter((entry) => !/^(phy|chm|gso|hso|gtk|jtk)-/.test(entry.unit.id)).length, 170)
  // 2026-12-04、地理総合・歴史総合を共通テストの範囲を網羅するように広げ、並べる問題58問を足した（requests/2026-12-04-high-school-common-test-expand.json）。
  // 同じ日、地理探究・日本史探究も広げ、並べる問題96問を足した。
  assert.equal(questions.filter((entry) => /^(gso|hso|gtk|jtk)-/.test(entry.unit.id)).length, 122 + 58 + 96)
  assert.equal(questions.filter((entry) => /^phy-/.test(entry.unit.id)).length, 32)
  assert.equal(questions.filter((entry) => /^chm-/.test(entry.unit.id)).length, 32)
  const problems = sequenceProblems()
  assert.deepEqual(problems.slice(0, 20), [], `食いちがい ${problems.length}件`)
  assert.ok(rankingSentences().length >= 77)
})

test('記録した文には、並べる問題の全項目が答えの順に出てくるか、読んで確かめた言いかえがある', () => {
  // 項目の書き方と文の書き方がそのまま一致するものは、順番まで機械で確かめる。
  const ledger = readSequenceLedger()
  let exact = 0
  for (const entry of orderQuestions()) {
    const text = plain(lineAt(entry.unit, ledger.questions[entry.question.id].at).text)
    let at = 0
    const inOrder = entry.items.every((item) => { const found = text.indexOf(item, at); if (found < 0) return false; at = found + item.length; return true })
    if (inOrder) exact += 1
  }
  // 2026-12-03 の作業後は44問。残りの126問は、言いかえた文を読んで確かめ、指紋で守る（sequenceProblems）。
  assert.ok(exact >= 44, `そのままの順で出る問題 ${exact}問`)
})

test('大陸の大きさの順は、1位から6位まで1つの文にそろう', () => {
  const entry = orderQuestions().find((item) => item.question.id === 'geo-01-q09')
  const text = plain(lineAt(entry.unit, readSequenceLedger().questions['geo-01-q09'].at).text)
  const order = ['ユーラシア大陸', 'アフリカ大陸', '北アメリカ大陸', '南アメリカ大陸', '南極大陸', 'オーストラリア大陸']
  let at = 0
  for (const name of order) { const found = text.indexOf(name, at); assert.ok(found >= 0, `${name} が順に出ない：${text}`); at = found + name.length }
  for (const rank of [1, 2, 3, 4, 5, 6]) assert.ok(text.includes(`${rank}位`), `${rank}位がない`)
})

test('順位の抜けの決まりは、作業前の大陸の文（4位と6位だけ）を止め、1つの順位を言うだけの文は止めない', () => {
  assert.equal(rankGap('大陸を面積の大きい順に並べると、1位ユーラシア大陸、2位アフリカ大陸、3位北アメリカ大陸。'), null)
  assert.deepEqual(rankGap('4位は南アメリカ大陸で、6位のオーストラリア大陸がいちばん小さい大陸。'), [2, 3, 5])
  assert.equal(rankGap('人口が最も多い都は約1400万人で、2位は神奈川県（約920万人）。'), null)
  assert.equal(rankGap('1968年には資本主義の国で第2位になった。'), null)
  assert.equal(rankGap('2位以下の都市を大きく上回る首位都市。'), null)
})
