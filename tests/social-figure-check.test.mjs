// 社会の図と資料の確かめ（依頼台帳 requests/2026-12-09-social-figure-check.json の gulf-stream・machine-all・visual-maps-charts）。
// 2026-12-09 利用者「社会のメキシコ海流の図がおかしいので修正しなさい。そのほかの図や資料も確認しなさい。」
//   メキシコ湾流の矢印が、地図の切れ目（西経25度）をまたいで、太平洋の上を横切って地図の反対の端までのびていた。
//   地図の部品（矢印の点を前の点から近いほうへつなぐ）を直し、社会の全部の図（3,843枚）を機械で、地図・グラフ・図解
//   （1,000枚あまり）を描いた画像で1枚ずつ見直した。見つけた誤りの型は scripts/checks/social-figure-check.mjs が全件止める。
import test from 'node:test'
import assert from 'node:assert/strict'
import { getSubjectUnit } from '../src/data/subjects/index.js'
import { WORLD_MAP } from '../src/data/subjects/maps.js'
import { projectWorldPath } from '../src/data/subjects/projection.js'
import { figureReviewProblems, socialFigureProblems, socialFigures } from '../scripts/checks/social-figure-check.mjs'

const figures = socialFigures()
const item = (type, figure) => [{ key: 'test', type, where: ['テストの図'], figure }]

test('メキシコ湾流の矢印は、地図の切れ目をまたいでも反対の端へ飛ばず、北大西洋海流・カリフォルニア海流の名前もある', () => {
  const point = getSubjectUnit('gtk-02').points.find((entry) => entry.heading === '海洋の循環')
  const figure = point.figure
  for (const arrow of figure.arrows) {
    const { points } = projectWorldPath(arrow.path, figure.view)
    for (let index = 1; index < points.length; index += 1) {
      assert.ok(Math.abs(points[index][0] - points[index - 1][0]) < WORLD_MAP.width / 4, `矢印 ${JSON.stringify(arrow.path)} が地図を横切る`)
    }
  }
  const names = figure.labels.map((label) => label.text)
  for (const name of ['メキシコ湾流', '北大西洋海流', 'カリフォルニア海流', '黒潮', '親潮', 'ペルー海流', 'ベンゲラ海流']) assert.ok(names.includes(name), `${name}の名前がない`)
  // 切れ目をまたぐ航路（ヨーロッパから西へ出る）は、反対側の写しも描く。またがない線には写しを作らない。
  assert.equal(projectWorldPath([[-6, 37], [-30, 28], [-75, 20]]).copies.length, 1)
  assert.equal(projectWorldPath([[-9, 38], [-17, 15], [18, -35]]).copies.length, 0)
})

test('社会の全部の図（要点・問題・図の組の中の図）に、機械で見つかる誤りがない', () => {
  assert.ok(figures.length >= 3800, `社会の図が ${figures.length} 枚しかない`)
  assert.deepEqual(socialFigureProblems(figures), [])
})

test('地図・グラフ・図解は、すべて描いた画像で見直した記録（指紋）がある', () => {
  assert.deepEqual(figureReviewProblems(figures), [])
})

test('機械の確かめは、見つけた誤りの型を止める', () => {
  const cases = [
    // 表示範囲が地図のふちの外にかかる（陸がかけない）
    ['worldMap', { type: 'worldMap', view: { lon: [-26, 30], lat: [0, 60] } }, /地図のふち/],
    // 矢印が地図の外だけを通る
    ['worldMap', { type: 'worldMap', view: { lon: [100, 150], lat: [0, 50] }, arrows: [{ path: [[-80, 26], [-60, 36]] }] }, /矢印.*地図の外/],
    // 範囲を決めた日本地図に、南西諸島の点
    ['japanMap', { type: 'japanMap', view: { lon: [128.5, 146], lat: [30.5, 45.6] }, points: [{ lon: 127.7, lat: 26.2, label: 'D' }] }, /南西諸島/],
    // 題の気候区と平年値の気候区がちがう
    ['climate', { type: 'climate', station: 'manaus', caption: '熱帯雨林気候（マナオス）' }, /熱帯モンスーン気候/],
    ['climate', { type: 'climate', station: 'yakutsk', caption: '冷帯冬季少雨気候（ヤクーツク）' }, /冷帯湿潤気候/],
    // ％の割合の合計が100でない
    ['ratio', { type: 'ratio', rows: [{ label: 'ある国', parts: [['米', 70], ['麦', 20]] }] }, /合計が 90/],
    // 名前もしるしもない帯
    ['periods', { type: 'periods', rows: [{ from: 1700, to: 2025, bands: [{ from: 1700, to: 1868, text: '江戸' }, { from: 1868, to: 1912, text: '明治', quiet: true }, { from: 1912, to: 2025, text: '大正〜' }] }] }, /名前もしるしもない/],
    // 年表の年が古い順でない
    ['timeline', { type: 'timeline', groups: [{ events: [['1900年', 'あ'], ['1890年', 'い']] }] }, /古い/],
    // 四分割の図の軸がない
    ['diagram', { type: 'diagram', name: 'quadrant' }, /軸/],
    // 地形図の海が多角形の並びでない
    ['topomap', { type: 'topomap', sea: [[0, 10], [300, 10], [300, 0]] }, /多角形/],
    // 表のますの数
    ['table', { type: 'table', columns: ['a', 'b'], rows: [['1']] }, /ますの数/],
  ]
  for (const [type, figure, pattern] of cases) {
    const problems = socialFigureProblems(item(type, figure))
    assert.ok(problems.some((problem) => pattern.test(problem)), `${type} の誤りを止めない：${JSON.stringify(figure)} → ${problems.join(' / ')}`)
  }
  // 地図の外から入ってくる矢印（季節風など）は、点の1つが地図の中にあればよい。
  assert.deepEqual(socialFigureProblems(item('japanMap', { type: 'japanMap', view: { lon: [130.7, 135.1], lat: [32.6, 35.8] }, arrows: [{ path: [[131.45, 35.95], [132.45, 35.5]] }] })), [])
})
