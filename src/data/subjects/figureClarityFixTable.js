// 図の書き直しの表（形は figureClarityFixes.js の説明）。場所ごとに、元の図の指紋 from と直し fix を書く。
// 点を直線で結んだ角ばった線を、なめらかな曲線にする（点が12以下なら、測った点の印は残す）。
const smoothAll = (figure) => ({ ...figure, series: figure.series.map((series) => ({ ...series, curve: 'smooth', dots: series.points.length <= 12 })) })

const range = (from, to, step) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, index) => Math.round((from + index * step) * 1e6) / 1e6)
const round3 = (value) => Math.round(value * 1000) / 1000
// 単位のちがう2つ目の量を、右の縦軸で読む折れ線にする（2026-12-18、人口と割合が1本の軸「％・万人」で、線の交わりに意味があるように見えた）。
const rightAxis = (leftLabel, y2) => (figure) => ({
  ...figure,
  y: { ...figure.y, label: leftLabel },
  y2,
  series: figure.series.map((series, index) => (index === 1 ? { ...series, axis: 'right' } : series)),
})
// 反比例・2乗に反比例などの式の曲線を、点の間も式どおりに細かく描く（読み取る値の点は印で残す）。
// 点が4〜6個だけの曲線は、なめらかにつないでも点の間の曲がり方が式とちがって見えた（1/r² の 1〜2 の間など）。
const formula = (...fns) => (figure) => ({
  ...figure,
  series: figure.series.map((series, index) => {
    const fn = fns[index]
    if (!fn) return series
    const xs = series.points.map(([x]) => x)
    const from = Math.min(...xs)
    const to = Math.max(...xs)
    return { ...series, points: range(0, 80, 1).map((step) => { const x = from + ((to - from) * step) / 80; return [round3(x), round3(fn(x))] }), dotsAt: series.points, curve: 'smooth', dots: false }
  }),
})
// 模式図の分布の曲線（点は例の値で式と少しずれるので、点の印は置かない）
const modelCurve = (...fns) => (figure) => { const next = formula(...fns)(figure); return { ...next, series: next.series.map(({ dotsAt, ...series }) => series) } }
const maxwell = (vp, height) => (v) => height * (v / vp) ** 2 * Math.exp(1 - (v / vp) ** 2)
// 列が多く横にはみ出す表（1行目が見出しの数の並び）を、縦に並べた表にする（375pxの画面で横に動かさずに読める）。
// （データの形は変えず、見せ方だけ縦にする。数を入れる問題の検算は、もとの表の形を読むため）
const transpose = (figure) => ({ ...figure, vertical: true })
// 学ぶ要点の地図の記号（A・B…）の横に名前を書く（2026-12-18、記号だけで、題の文や表と何度も見比べないと読めなかった）。
// 点（points の label）には text、国・県の記号（marks）には markNames、文字の記号（labels の text が1字）には「A 名前」。
// 記号が近くて名前が重なる図は key: true で、地図の下に記号と名前の一覧（symbolKey）を出す。sides で名前を置く向き（left・right・above・below）
const nameSymbols = (names, { key = false, sides = {}, view } = {}) => (figure) => (key ? {
  ...figure,
  ...(view ? { view } : {}),
  symbolKey: Object.entries(names).sort(([a], [b]) => a.localeCompare(b)),
} : {
  ...figure,
  ...(view ? { view } : {}),
  ...(figure.points ? { points: figure.points.map((point) => (point.label && names[point.label] && !point.text ? { ...point, text: names[point.label], ...(sides[point.label] ? { side: sides[point.label] } : {}) } : point)) } : {}),
  ...(figure.labels ? { labels: figure.labels.map((label) => (names[label.text] ? { ...label, text: `${label.text} ${names[label.text]}` } : label)) } : {}),
  ...(figure.marks ? { markNames: Object.fromEntries(Object.entries(figure.marks).filter(([, symbol]) => names[symbol]).map(([code, symbol]) => [code, names[symbol]])) } : {}),
  ...(figure.marks && Object.keys(sides).length ? { markSides: Object.fromEntries(Object.entries(figure.marks).filter(([, symbol]) => sides[symbol]).map(([code, symbol]) => [code, sides[symbol]])) } : {}),
})

export const CLARITY_FIX_TABLE = Object.freeze({
  ...(() => {
    const wave = (from, to, amp, length, phase = 0, step = 0.1) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => { const x = from + i * step; return [Math.round(x * 1000) / 1000, Math.round(amp * Math.sin((2 * Math.PI * (x - phase)) / length) * 1000) / 1000] })
    const ellipsePts = (cx, a, b, n = 80) => Array.from({ length: n + 1 }, (_, i) => { const t = (2 * Math.PI * i) / n; return [Math.round((cx + a * Math.cos(t)) * 1000) / 1000, Math.round(b * Math.sin(t) * 1000) / 1000] })
    const springPts = (x0, x1, y, coils, amp = 0.35) => { const pts = [[x0, y], [x0 + 0.2, y]]; const w = (x1 - x0 - 0.4) / (coils * 2); for (let i = 1; i <= coils * 2; i++) pts.push([Math.round((x0 + 0.2 + w * i - w / 2) * 1000) / 1000, y + (i % 2 ? amp : -amp)]); pts.push([x1 - 0.2, y], [x1, y]); return pts }
    return {
      // あらい斜面：物体を描き、力の名前を矢印の先の外へ
      'phy-05-p5': { from: 'd52eb8f1cb09c', fix: (figure) => ({ ...figure, polygons: [...figure.polygons, { pts: [[1.6, 2.54], [2.6, 1.96], [3.0, 2.65], [2.0, 3.23]], fill: true }], arrows: [{ from: [2.3, 2.6], to: [2.3, 0.9], label: 'mg', color: '#be123c', anchor: 'start', gap: 6, side: -1, labelAt: 0.85 }, { from: [2.3, 2.6], to: [3.1, 3.99], label: 'N', color: '#1d4ed8', anchor: 'start', gap: 8, side: 1, labelAt: 0.95 }, { from: [2.3, 2.6], to: [1.09, 3.3], color: '#b45309' }, { from: [3.5, 1.7], to: [4.7, 1.0], color: '#0f766e' }], texts: [{ at: [1.2, 3.75], text: '動摩擦力', size: 11, color: '#b45309' }, { at: [4.5, 1.75], text: '運動の向き', size: 11, color: '#0f766e', anchor: 'start' }] }) },
      // 斜めの力の仕事：F cosθ の名前を床から離す
      'phy-06-p1': { from: 'ace73da659946', fix: (figure) => ({ ...figure, view: [-0.5, 8, -1.2, 3.2], arrows: [figure.arrows[0], { from: [1.8, 0.5], to: [3.5, 0.5], color: '#0f766e' }, { from: [1.8, -0.75], to: [5.4, -0.75], label: '移動距離 x', color: '#1d4ed8' }], texts: [{ at: [3.65, 0.5], text: 'F cosθ', size: 12, color: '#0f766e', anchor: 'start' }] }) },
      // ばねのエネルギー：縮んだ所・自然の長さ・伸びた所の3つの位置と、エネルギーの移り変わりを描く
      'phy-06-p5': { from: '1abd4bcdbabd05', fix: (figure) => ({ ...figure, size: [320, 250], view: [-0.6, 9.2, -3.8, 4.4], segments: [[[0, 3.2], [6.3, 3.2]], [[0, 3.2], [0, 4.2]], [[0, 1.4], [6.3, 1.4]], [[0, 1.4], [0, 2.4]], [[0, -0.4], [6.3, -0.4]], [[0, -0.4], [0, 0.6]], [[4.3, -0.9], [4.3, 4.3], { dash: true }]], paths: [{ pts: springPts(0, 2.8, 3.7, 6, 0.25) }, { pts: springPts(0, 3.6, 1.9, 6, 0.3) }, { pts: springPts(0, 5.2, 0.1, 6, 0.3) }], polygons: [{ pts: [[2.8, 3.2], [3.8, 3.2], [3.8, 4.2], [2.8, 4.2]], fill: true }, { pts: [[3.6, 1.4], [4.6, 1.4], [4.6, 2.4], [3.6, 2.4]], fill: true }, { pts: [[5.2, -0.4], [6.2, -0.4], [6.2, 0.6], [5.2, 0.6]], fill: true }], texts: [{ at: [6.4, 3.7], text: '縮む：速さ0', size: 10.5, anchor: 'start' }, { at: [6.4, 3.25], text: '弾性エネルギー最大', size: 9.5, color: '#be123c', anchor: 'start' }, { at: [6.4, 1.9], text: '自然の長さ：速さ最大', size: 10.5, anchor: 'start', dx: -6 }, { at: [6.4, 1.45], text: '運動エネルギー最大', size: 9.5, color: '#1d4ed8', anchor: 'start' }, { at: [6.4, 0.1], text: '伸びる：速さ0', size: 10.5, anchor: 'start' }, { at: [6.4, -0.35], text: '弾性エネルギー最大', size: 9.5, color: '#be123c', anchor: 'start' }, { at: [4.3, -1.3], text: '自然の長さの位置', size: 10, color: '#475569' }, { at: [4.4, -2.4], text: '弾性エネルギー ⇄ 運動エネルギー', size: 10.5, color: '#334155' }, { at: [4.4, -3.2], text: '（和の力学的エネルギーは一定）', size: 10, color: '#334155' }] }) },
      // 波形：振幅の矢印を山の上へ、名前を矢印の横へ
      'phy-08-p1': { from: '1453c5515188e6', fix: (figure) => ({ ...figure, view: [-0.4, 9.4, -2.6, 2.9], arrows: [{ from: [1, 2.35], to: [5, 2.35], label: '波長 λ', color: '#0f766e', side: -1 }, { from: [5, 0], to: [5, 1.5], label: '振幅 A', color: '#be123c', anchor: 'start', gap: 8, side: 1, labelAt: 0.4 }], segments: [[[1, 1.5], [1, 2.35], { dash: true }], [[5, 1.5], [5, 2.35], { dash: true }]], texts: [{ at: [1, 1.95], text: '山', dx: -12 }, { at: [3, -1.95], text: '谷' }] }) },
      // 定常波：すべての節と腹に名前を
      'phy-08-p5': { from: '9bc4c1a1046fe', fix: (figure) => ({ ...figure, view: [-0.4, 8.4, -3.1, 3.1], texts: [...[0, 2, 4, 6, 8].map((x) => ({ at: [x, -0.5], text: '節', size: 10.5, color: '#be123c' })), ...[1, 3, 5, 7].map((x) => ({ at: [x, 2.6], text: '腹', size: 10.5, color: '#0f766e' }))], arrows: [{ from: [0, -2.6], to: [4, -2.6], label: '波長 λ', color: '#475569' }] }) },
      // 気柱の共鳴：管の中の定常波の形と、水面の位置を描く
      'phy-09-p6': { from: '19d8cd902cfa12', fix: (figure) => ({ ...figure, size: [320, 250], view: [-1.5, 9.5, -0.6, 7.6], polygons: [{ pts: [[0, 0.5], [1.2, 0.5], [1.2, 5.2], [0, 5.2]], fill: true }, { pts: [[4, 0.5], [5.2, 0.5], [5.2, 2], [4, 2]], fill: true }], paths: [
        { pts: Array.from({ length: 31 }, (_, i) => { const y = 5.2 + (1.8 * i) / 30; return [Math.round((0.6 + 0.5 * Math.cos((Math.PI * (y - 5.2)) / 3.6)) * 1000) / 1000, Math.round(y * 1000) / 1000] }), color: '#1d4ed8' },
        { pts: Array.from({ length: 31 }, (_, i) => { const y = 5.2 + (1.8 * i) / 30; return [Math.round((0.6 - 0.5 * Math.cos((Math.PI * (y - 5.2)) / 3.6)) * 1000) / 1000, Math.round(y * 1000) / 1000] }), color: '#1d4ed8', dash: true },
        { pts: Array.from({ length: 61 }, (_, i) => { const y = 2 + (5 * i) / 60; return [Math.round((4.6 + 0.5 * Math.cos((Math.PI * (y - 2)) / 3.6)) * 1000) / 1000, Math.round(y * 1000) / 1000] }), color: '#1d4ed8' },
        { pts: Array.from({ length: 61 }, (_, i) => { const y = 2 + (5 * i) / 60; return [Math.round((4.6 - 0.5 * Math.cos((Math.PI * (y - 2)) / 3.6)) * 1000) / 1000, Math.round(y * 1000) / 1000] }), color: '#1d4ed8', dash: true },
      ], segments: [...figure.segments.slice(0, 4), [[0, 5.2], [1.2, 5.2]], [[4, 2], [5.2, 2]], [[1.6, 5.2], [3.6, 5.2], { dash: true }], [[5.6, 2], [6.6, 2], { dash: true }], [[6.4, 5.2], [6.6, 5.2], { dash: true }]], arrows: [{ from: [6.6, 5.2], to: [6.6, 2], label: '水面の差 ＝ λ÷2', color: '#be123c', anchor: 'start', gap: 6, side: -1 }], texts: [{ at: [0.6, 0.0], text: '1回目', size: 10.5 }, { at: [4.6, 0.0], text: '2回目', size: 10.5 }, { at: [0.6, 3], text: '水', size: 10, color: '#0369a1' }, { at: [-0.4, 7.3], text: '開口端（腹）', size: 9.5, anchor: 'start', dx: -14 }, { at: [1.4, 5.5], text: '水面（節）', size: 9.5, anchor: 'start' }] }) },
      // 走る人から見た雨：2つの速度の名前を離す
      'phy-13-p2': { from: 'd731fdd60a441', fix: (figure) => ({ ...figure, arrows: [{ ...figure.arrows[0], anchor: 'end', side: 1, gap: 8, labelAt: 0.5 }, { ...figure.arrows[1], labelAt: 0.5 }, { ...figure.arrows[2], anchor: 'start', side: -1, gap: 8, labelAt: 0.55 }] }) },
      // 斜方投射：0.25sごとの位置に点を打つ
      'phy-13-p3': { from: '1ae173c618ee5d', fix: (figure) => ({ ...figure, dots: figure.paths[0].pts.filter((_, i) => i % 3 === 0), arrows: [{ ...figure.arrows[0], labelAt: 0.45 }, figure.arrows[1]] }) },
      // てこ：支える力と0.20m の名前を離す
      'phy-14-p2': { from: '105a73d4a28f47', fix: (figure) => ({ ...figure, arrows: [{ ...figure.arrows[0], anchor: 'start', gap: 6, side: 1, labelAt: 0.85 }, { ...figure.arrows[1], anchor: 'end', gap: 6, side: 1, labelAt: 0.85 }, { ...figure.arrows[2], anchor: 'start', gap: 6, labelAt: 0.75 }], texts: [{ at: [1, 0.45], text: '0.20m' }, { at: [6, 0.45], text: '0.80m' }] }) },
      // はしご：力の名前を矢印の先の外へ
      'phy-14-p5': { from: '15c50671ab0610', fix: (figure) => ({ ...figure, view: [-2.2, 7.6, -1.6, 6.6], arrows: [{ from: [1.5, 2.6], to: [1.5, 0.9], label: 'mg', color: '#be123c', anchor: 'end', gap: 6, side: 1, labelAt: 0.85 }, { from: [0, 5.2], to: [1.6, 5.2], label: '壁の垂直抗力', color: '#1d4ed8', anchor: 'start', side: -1, gap: 8, labelAt: 0.1 }, { from: [3, 0], to: [3, 2.2], label: '床の垂直抗力', color: '#1d4ed8', anchor: 'start', gap: 8, side: 1, labelAt: 0.85 }, { from: [3, 0], to: [1.6, 0], label: '摩擦力', color: '#b45309', side: -1, gap: 13 }], angles: [{ at: [3, 0], from: [7, 0], to: [0, 5.2], label: 'θ', r: 20 }] }) },
      // 直方体を押す：床からの力に名前、作用点が端へ動くことを書く
      'phy-14-p6': { from: '6ee35505215cc', fix: (figure) => ({ ...figure, arrows: [
        { from: [1.6, 0], to: [1.6, 1.6], label: '床からの力', color: '#1d4ed8', anchor: 'start', gap: 6, side: -1, labelAt: 0.85 },
        { from: [7.7, 0], to: [7.7, 1.6], label: '床からの力', color: '#1d4ed8', anchor: 'start', gap: 6, side: -1, labelAt: 0.85 },
        { from: [-0.6, 3.4], to: [0.5, 3.4], label: '押す力', color: '#be123c', side: -1, gap: 18, labelAt: 0.3 },
        { from: [4.4, 3.4], to: [5.5, 3.4], label: '押す力', color: '#be123c', side: -1, gap: 18, labelAt: 0.3 },
      ], texts: [{ at: [1.6, -0.7], text: '押す力が小さい', size: 11 }, { at: [1.6, -1.25], text: '（中央付近）', size: 10.5 }, { at: [6.6, -0.7], text: '倒れる直前', size: 11 }, { at: [6.6, -1.25], text: '（右の角）', size: 10.5 }], dots: [[1.6, 0], [7.7, 0]] }) },
      // 等速円運動：速度・加速度・r の名前を離す
      'phy-16-p1': { from: '12ba6e99ec8c7d', fix: (figure) => ({ ...figure, arrows: [{ from: [1.41, 1.41], to: [-0.1, 2.9], color: '#1d4ed8' }, { from: [1.41, 1.41], to: [0.5, 0.5], color: '#be123c' }], texts: [{ at: [-0.3, 3.0], text: '速度 v', color: '#1d4ed8', anchor: 'end' }, { at: [1.2, 0.75], text: '加速度 a', color: '#be123c', anchor: 'start' }, { at: [0.45, 1.0], text: 'r' }] }) },
      // 円すい振り子：おもりを描き、向心力と mg の名前を離す
      'phy-16-p3': { from: '7ce2ae94f44b8', fix: (figure) => ({ ...figure, segments: [figure.segments[0], figure.segments[1], [[0, 2.8], [0, -1.25], { dash: true }]], circles: [{ c: [1.8, -1.6], r: 0.2, fill: '#93c5fd' }], arrows: [{ ...figure.arrows[0], labelAt: 0.75 }, { ...figure.arrows[1], anchor: 'start', gap: 8, side: -1, labelAt: 0.8 }, { from: [1.8, -1.6], to: [0.4, -1.6], color: '#0f766e' }], texts: [{ at: [0.25, -1.6], text: '向心力', color: '#0f766e', anchor: 'end' }] }) },
      // 単振り子：復元力の名前を矢印のそばに
      'phy-17-p4': { from: 'cd25c61cffb3d', fix: (figure) => ({ ...figure, arrows: [{ ...figure.arrows[0], anchor: 'start', gap: 8, side: -1, labelAt: 0.8 }, { ...figure.arrows[1], labelAt: 0.85, gap: 10 }, { ...figure.arrows[2], label: '復元力', side: 1, gap: 12, labelAt: 0.9 }], texts: [] }) },
      // だ円軌道：扇形に色を付け、名前を軌道の外へ
      'phy-18-p1': { from: '1fd2392e4aef10', fix: (figure) => ({ ...figure, texts: [{ at: [-5.2, 4.15], text: '近日点付近：速く動く', size: 10.5, anchor: 'start' }, { at: [5.3, -4.15], text: '遠日点付近：ゆっくり動く', size: 10.5, anchor: 'end' }] }) },
      // ピストン：mg の矢印に名前を付け、矢印の位置を分ける
      'phy-19-p1': { from: '1e0265f7cffdcc', fix: (figure) => ({ ...figure, arrows: [{ from: [-0.7, 4.8], to: [-0.7, 3.15], label: 'p₀S', color: '#475569', anchor: 'end', gap: 6, side: 1 }, { from: [0.7, 3.9], to: [0.7, 3.15], label: 'mg', color: '#be123c', anchor: 'start', gap: 6, side: -1 }, { from: [0, 1.4], to: [0, 2.55], label: 'pS', color: '#1d4ed8', anchor: 'end', gap: 6, side: -1, labelAt: 0.7 }], texts: [{ at: [0, 0.3], text: '気体' }, { at: [2.5, 2.85], text: 'ピストン', size: 10.5 }] }) },
      // 壁に衝突する分子：衝突後の名前を分子から離す
      'phy-19-p4': { from: '1b094b4ff828ed', fix: (figure) => ({ ...figure, circles: [{ c: [3.3, 2], r: 0.2, fill: '#93c5fd' }], arrows: [{ from: [3.8, 2.4], to: [5.2, 2.4], label: '衝突前 vx', color: '#1d4ed8', side: -1 }, { from: [5.2, 1.6], to: [3.8, 1.6], label: '衝突後 −vx', color: '#be123c', side: -1 }] }) },
      // 水面波の干渉：強め合う線・弱め合う線を引く
      'phy-21-p4': { from: 'ccdb1b1d3f561', fix: (figure) => ({ ...figure, segments: [[[0, 0], [0, 4.6], { dash: false }]], paths: [
        { pts: Array.from({ length: 21 }, (_, i) => { const y = (4.4 * i) / 20; return [Math.round(Math.sqrt(0.25 * (1 + (y * y) / 0.75)) * 1000) / 1000, Math.round(y * 1000) / 1000] }), color: '#94a3b8', dash: true },
        { pts: Array.from({ length: 21 }, (_, i) => { const y = (4.4 * i) / 20; return [-Math.round(Math.sqrt(0.25 * (1 + (y * y) / 0.75)) * 1000) / 1000, Math.round(y * 1000) / 1000] }), color: '#94a3b8', dash: true },
      ], texts: [{ at: [0, 5], text: '強め合う線（経路差0）', size: 10.5, color: '#be123c' }, { at: [2.6, 4.8], text: '弱め合う線', size: 10, color: '#64748b', anchor: 'start', dx: -20 }] }) },
      // クインケ管：2つの経路と引き出す管、音の進む向きを描く
      'phy-22-p1': { from: '64b8b56401d01', fix: (figure) => ({ ...figure, arrows: [{ from: [3.5, -1.85], to: [3.5, -2.35], color: '#be123c' }, { from: [2.4, 2.45], to: [4.6, 2.45], color: '#0f766e' }, { from: [2.4, -1.35], to: [4.6, -1.35], color: '#0f766e' }], texts: [{ at: [-0.4, 0.9], text: '音源' }, { at: [8.2, 0.9], text: '耳' }, { at: [3.5, 2.85], text: '経路1：上の管（長さ一定）', size: 10.5 }, { at: [3.5, -0.9], text: '経路2：下の管', size: 10.5 }, { at: [6, -2.1], text: '引き出すと長くなる', size: 10.5, anchor: 'start', dx: -14 }] }) },
      // 全反射：入射角の小さい光と大きい光を2つの図に分ける
      'phy-23-p2': { from: 'e489505c70fe7', fix: (figure) => ({ type: 'set', caption: figure.caption, guide: figure.guide, items: [
        { ...figure, caption: '入射角が臨界角より小さい：屈折して空気中へ出る（一部は反射）', guide: undefined, size: [320, 180], arrows: [{ from: [-1, -2.6], to: [0, 0], color: '#1d4ed8' }, { from: [0, 0], to: [1.25, 2.3], label: '屈折光', color: '#1d4ed8', anchor: 'start', gap: 6, side: -1 }, { from: [0, 0], to: [1, -2.6], color: '#93c5fd', dash: true }], texts: [{ at: [2.6, 0.5], text: '空気' }, { at: [2.6, -0.5], text: '水' }], angles: [{ at: [0, 0], from: [0, -3], to: [-1, -2.6], label: '入射角', r: 34 }] },
        { ...figure, caption: '入射角が臨界角より大きい：すべて反射する（全反射）', guide: undefined, size: [320, 180], arrows: [{ from: [-2.6, -1.5], to: [0, 0], color: '#be123c' }, { from: [0, 0], to: [2.6, -1.5], label: '全反射', color: '#be123c', side: -1 }], texts: [{ at: [2.6, 0.5], text: '空気' }, { at: [-2.6, 0.5], text: '空気へ出ない', size: 10.5, color: '#be123c' }], angles: [{ at: [0, 0], from: [0, -3], to: [-2.6, -1.5], label: '入射角', r: 30 }] },
      ] }) },
      // くさび形空気層：上から入る光と、暗線の並びを描く
      'phy-24-p5': { from: 'eec809ae48b5c', fix: (figure) => ({ ...figure, size: [320, 200], view: [-0.6, 10.6, -1.6, 3.4], arrows: [1, 3, 5, 7, 9].map((x) => ({ from: [x, 3.1], to: [x, 0.14 * x + 0.15], color: '#f59e0b' })), segments: [...figure.segments, ...[2, 4, 6, 8].map((x) => [[x, -0.35], [x, -1.0]])], texts: [{ at: [10.3, 2], text: '紙' }, { at: [5, 3.25], text: '上から光を当てる', size: 10.5, color: '#b45309' }, { at: [0.6, -0.5], text: '接点' }, { at: [5, -1.35], text: '暗線（等しい間隔で並ぶ）', size: 10.5 }] }) },
      // 電気力線：まわりへ広がる線を8本に
      'phy-25-p2': { from: '6f1c5bbfcda98', fix: (figure) => ({ ...figure, arrows: [
        ...[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => { const a = (deg * Math.PI) / 180; return { from: [-2.4 + 0.32 * Math.cos(a), 0.32 * Math.sin(a)], to: [-2.4 + 1.7 * Math.cos(a), 1.7 * Math.sin(a)], color: '#be123c' } }),
        ...[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => { const a = (deg * Math.PI) / 180; return { from: [2.4 + 1.7 * Math.cos(a), 1.7 * Math.sin(a)], to: [2.4 + 0.32 * Math.cos(a), 0.32 * Math.sin(a)], color: '#1d4ed8' } }),
      ], texts: [{ at: [-2.4, 0], text: '＋' }, { at: [2.4, 0], text: '−' }, { at: [-2.4, -2.15], text: '正電荷から出る', size: 10, color: '#be123c' }, { at: [2.4, -2.15], text: '負電荷に入る', size: 10, color: '#1d4ed8' }] }) },
      // フレミングの左手：名前を矢印の先の外へ
      'phy-28-p3': { from: 'ec0d8f25b9007', fix: (figure) => ({ ...figure, arrows: [{ ...figure.arrows[0], labelAt: 0.7, gap: 12 }, { ...figure.arrows[1], anchor: 'start', gap: 8, labelAt: 0.85 }, { ...figure.arrows[2], anchor: 'end', side: 1, gap: 8, labelAt: 0.9 }] }) },
      // 磁場の中の円運動：磁場の印を広げ、名前を円の外へ
      'phy-28-p6': { from: '4672fd4bedde9', fix: (figure) => ({ ...figure, dots: [-2.9, -1.45, 1.45, 2.9].flatMap((x) => [-2.6, -1.3, 0, 1.3, 2.6].map((y) => [x, y])).filter(([x, y]) => Math.abs(Math.hypot(x, y) - 2.2) > 0.4 && !(Math.abs(x) < 2 && y > 2)), arrows: [{ ...figure.arrows[0], labelAt: 0.6, gap: 12 }, { from: [0, 2.2], to: [0, 0.9], color: '#be123c' }], texts: [{ at: [0, 0.4], text: 'ローレンツ力', size: 11, color: '#be123c' }, { at: [0, -0.75], text: 'r ＝ mv ÷ qB', size: 11 }, { at: [-2.9, 3.0], text: '● 磁場（裏から表へ）', size: 9.5, anchor: 'start', color: '#6d28d9' }] }) },
      // レールの上の導体棒：力の名前を矢印に重ねない
      'phy-29-p3': { from: 'f7804400faa59', fix: (figure) => ({ ...figure, arrows: [figure.arrows[0], { ...figure.arrows[1], labelAt: 0.5, gap: 12 }], texts: [{ at: [-0.6, 2], text: 'R' }, { at: [5.5, 4.5], text: '長さ l' }, { at: [7.5, 0.9], text: '× × × ×' }, { at: [2.3, 0.9], text: '× × ×' }, { at: [7.5, 3.3], text: '× × × ×' }, { at: [2.3, 3.4], text: '× × ×' }] }) },
      // エネルギー準位：1.89eV の矢印と名前を準位の線から離す
      'phy-32-p1': { from: '790b0d75448ba', fix: (figure) => ({ ...figure, arrows: [{ ...figure.arrows[0], anchor: 'start', gap: 6, side: -1 }, { from: [3.4, -1.51], to: [3.4, -3.4], label: '1.89eV（赤い光）', color: '#be123c', anchor: 'start', gap: 6, side: -1, labelAt: 0.5 }] }) },
    }
  })(),
  // ── 物理・化学の座標の図（sketch）：名前の重なり・足りない部分を描き直す ──
  'phy-01-p2': { from: '1d7e2b1aed1f0a', fix: (figure) => ({ ...figure, segments: [...figure.segments, [[0, 2.4], [0, 0], { dash: true }], [[8, 2.4], [8, 0], { dash: true }], [[5, 1.1], [5, 0], { dash: true }], [[0, -1.2], [0, 0], { dash: true }]], texts: [{ at: [5, -2.55], text: '道のり ＝ 8m ＋ 3m ＝ 11m', size: 11, color: '#334155' }], view: [-1, 11, -3.1, 3.4], size: [320, 190] }) },
  'phy-01-p4': { from: '1b57cce3b6716a', fix: (figure) => ({ ...figure, view: [-0.5, 10.5, -0.2, 4.4], segments: [[[5, 3.4], [5, 0.7], { dash: true }], [[6, 2], [6, 0.7], { dash: true }]], arrows: [
    { from: [1, 3.4], to: [5, 3.4], label: '車A 20m/s', color: '#0f766e', side: -1 },
    { from: [1, 2], to: [6, 2], label: '車B 25m/s', color: '#1d4ed8', side: -1 },
    { from: [5, 0.7], to: [6, 0.7], color: '#be123c' },
  ], texts: [{ at: [4.7, 0.7], text: 'Aから見たB 5m/s', size: 11, color: '#be123c', anchor: 'end' }] }) },
  'phy-02-p1': { from: 'd6f19abf86334', fix: (figure) => ({ ...figure, view: [-0.5, 10.5, -0.3, 4.9], texts: [{ at: [0.5, 4.5], text: '速さが増えるとき（同じ向き）', size: 11, anchor: 'start' }, { at: [0.5, 2.0], text: '速さが減るとき（逆向き）', size: 11, anchor: 'start' }], arrows: [
    { from: [0.5, 3.5], to: [4.5, 3.5], label: '速度', color: '#1d4ed8' },
    { from: [5.5, 3.5], to: [8.5, 3.5], label: '加速度', color: '#be123c' },
    { from: [0.5, 1.0], to: [4.5, 1.0], label: '速度', color: '#1d4ed8' },
    { from: [8.5, 1.0], to: [5.5, 1.0], label: '加速度', color: '#be123c', side: -1 },
  ] }) },
  'phy-03-p1': { from: '1b12914c977dee', fix: (figure) => ({ ...figure, circles: figure.circles.map((circle) => ({ ...circle, r: 0.11, fill: '#93c5fd' })), segments: [[[0.4, 0], [1.9, 0], { dash: true }], [[0.4, -1.225], [1.9, -1.225], { dash: true }], [[0.4, -4.9], [1.9, -4.9], { dash: true }]], texts: [{ at: [2.1, 0], text: 't ＝ 0s（はなす）', anchor: 'start' }, { at: [2.1, -1.225], text: 't ＝ 0.5s：1.2m', anchor: 'start' }, { at: [2.1, -4.9], text: 't ＝ 1.0s：4.9m', anchor: 'start' }, { at: [-0.4, -2.5], text: '間隔が広がる', size: 10.5, anchor: 'end' }] }) },
  'phy-03-p4': { from: '179ecf008e80f2', fix: (figure) => ({ ...figure, view: [-0.5, 3.6, -2.15, 0.7], circles: [...figure.circles.slice(0, 4).map((circle) => ({ ...circle, fill: '#93c5fd' })), ...figure.circles.slice(4).map((circle) => ({ ...circle, fill: '#fca5a5' }))], arrows: [{ from: [0.15, 0.35], to: [1.0, 0.35], label: '水平に v₀', color: '#0f766e', side: -1 }], texts: [{ at: [2.3, -1.25], text: '水平投射（青）', size: 11, color: '#1d4ed8', anchor: 'start' }, { at: [0.15, -2.0], text: '自由落下（赤）', size: 11, color: '#be123c', anchor: 'start' }, { at: [2.3, -1.75], text: '同じ高さに並ぶ', size: 11, anchor: 'start' }] }) },
  'phy-04-p1': { from: 'd4062cbb3acb0', fix: (figure) => ({ ...figure, view: [-3, 3, -2.3, 2.6], arrows: [
    { from: [0, 1.2], to: [0, 2.5], label: '垂直抗力 N', color: '#1d4ed8', anchor: 'start', gap: 8, labelAt: 0.6 },
    { from: [0, 0.6], to: [0, -2.1], label: '重力 W', color: '#be123c', anchor: 'start', gap: 8, labelAt: 0.82 },
  ], texts: [{ at: [-2.2, -0.5], text: '机', size: 11, color: '#64748b' }] }) },
  'phy-05-p4': { from: '851ba9875260f', fix: (figure) => ({ ...figure, arrows: [
    { from: [2.4, 1.5], to: [3.8, 1.5], label: '張力 T', color: '#1d4ed8', side: -1 },
    { from: [6.55, -1.4], to: [6.55, -0.4], label: 'T', color: '#1d4ed8', anchor: 'start', gap: 6 },
    { from: [6, -2.2], to: [6, -3.1], label: 'mBg', color: '#be123c', anchor: 'end', gap: 8, side: 1 },
  ], texts: [{ at: [1.5, 0.5], text: 'A' }, { at: [6, -1.8], text: 'B' }, { at: [5.8, 0.95], text: '滑車', size: 10.5, color: '#475569' }] }) },
  'chm-01-p2': { from: '9a414766d2b6', fix: (figure) => ({ ...figure, size: [340, 240], view: [-0.5, 12, -1, 8],
    segments: [[[2, 3.7], [2, 5.4]], [[2, 5.2], [3.9, 4.65]], [[1.6, 6.8], [1.6, 4.9]], [[0.3, 0.6], [3.7, 0.6]], [[7.5, 3.6], [8.9, 2.2]]],
    polygons: [{ pts: [[3.9, 4.25], [7.6, 3.2], [7.6, 4.0], [3.9, 5.05]], fill: true }],
    paths: [{ pts: [[8.4, 2.0], [8.4, 0.2], [10.6, 0.2], [10.6, 2.0]] }, { pts: [[8.6, 0.9], [10.4, 0.9]], color: '#0369a1' }, { pts: [[1.0, 2.2], [3.0, 2.2]], color: '#0369a1' }],
    circles: [{ c: [2, 2.4], r: 1.3 }, { c: [1.6, 4.9], r: 0.12, fill: '#be123c' }],
    arrows: [
      { from: [7.0, 2.5], to: [7.0, 3.3], color: '#0369a1' },
      { from: [4.4, 5.0], to: [4.4, 5.9], label: '冷却水（出る）', color: '#0369a1', anchor: 'start', gap: 6, side: -1, labelAt: 0.9 },
      { from: [0.5, -0.5], to: [0.5, -0.5] },
    ].slice(0, 2),
    texts: [{ at: [2, 1.7], text: '溶液', size: 11 }, { at: [1.6, 7.3], text: '温度計（球部は枝の付け根）', size: 11, anchor: 'start', dx: -6 }, { at: [2, -0.1], text: '加熱', size: 11 }, { at: [8.3, 4.6], text: 'リービッヒ冷却器', size: 11 }, { at: [7.3, 2.3], text: '冷却水（入る）', size: 11, color: '#0369a1', anchor: 'start' }, { at: [9.5, -0.6], text: '受け器（留出液）', size: 11 }],
  }) },
  'chm-13-p4': { from: '15308f4c40cd8e', fix: (figure) => ({ ...figure, size: [340, 250], view: [-0.5, 10.5, -1, 7.6],
    polygons: [{ pts: [[0.5, 0], [5, 0], [5, 3.2], [0.5, 3.2]], fill: true }, { pts: [[5, 0], [9.5, 0], [9.5, 3.2], [5, 3.2]], fill: true }],
    arrows: [{ from: [3.4, 6.9], to: [6.6, 6.9], label: '電子 e⁻ の流れ', color: '#1d4ed8', side: -1 }, { from: [3.0, 1.6], to: [3.0, 2.4], color: '#be123c' }, { from: [7.0, 2.4], to: [7.0, 1.6], color: '#be123c' }],
    texts: [{ at: [2.5, -0.5], text: 'Zn（負極）', size: 11 }, { at: [7.5, -0.5], text: 'Cu（正極）', size: 11 }, { at: [1.6, 2.6], text: 'ZnSO₄', size: 10.5 }, { at: [8.6, 2.6], text: 'CuSO₄', size: 10.5 }, { at: [5, 3.9], text: '素焼き板', size: 10.5 }, { at: [3.6, 1.0], text: 'Zn²⁺が溶け出す', size: 9.5, color: '#be123c', anchor: 'start', dx: -50 }, { at: [6.4, 1.0], text: 'Cuが析出', size: 9.5, color: '#be123c', anchor: 'start' }] }) },
  'chm-21-p1': { from: '1c56b440facb7a', fix: (figure) => ({ ...figure, size: [320, 240], view: [-0.5, 10.5, -1, 8],
    polygons: [{ pts: [[1, 0], [9, 0], [9, 3.4], [1, 3.4]], fill: true }],
    arrows: [{ from: [6.3, 7.6], to: [3.7, 7.6], label: '電子の流れ', color: '#1d4ed8', side: -1 }],
    texts: [{ at: [3, -0.5], text: '陰極', size: 11 }, { at: [7, -0.5], text: '陽極', size: 11 }, { at: [5, 1.6], text: 'CuCl₂ 水溶液', size: 11 }, { at: [4.3, 6.2], text: '−', dx: -10 }, { at: [5.7, 6.2], text: '＋', dx: 10 }, { at: [2.6, 4.4], text: 'Cu が析出', size: 10.5, anchor: 'end' }, { at: [7.4, 4.4], text: 'Cl₂ が発生', size: 10.5, anchor: 'start' }] }) },
  // 反応の進み方とエネルギー：折れ線で角ばった山を、なめらかな山の曲線に
  ...(() => {
    const curve = (peak) => {
      const pts = []
      for (let i = 0; i <= 100; i++) {
        const x = 0.5 + (10 * i) / 100
        let y
        if (x <= 2.5) y = 3.5
        else if (x <= 4.5) y = 3.5 + (peak - 3.5) * (1 - Math.cos((Math.PI * (x - 2.5)) / 2)) / 2
        else if (x <= 7.5) y = 1.2 + (peak - 1.2) * (1 + Math.cos((Math.PI * (x - 4.5)) / 3)) / 2
        else y = 1.2
        pts.push([Math.round(x * 100) / 100, Math.round(y * 1000) / 1000])
      }
      return pts
    }
    return {
      'chm-22-p4': { from: '97b8fd4413875', fix: (figure) => ({ ...figure, view: [-0.5, 12.5, -0.5, 8], paths: [{ pts: curve(7), color: '#be123c' }, { pts: curve(5), color: '#1d4ed8', dash: true }], arrows: [{ from: [2.0, 3.5], to: [2.0, 6.95], color: '#be123c' }, { from: [9.3, 3.5], to: [9.3, 1.3], color: '#334155' }], segments: [[[0.5, 3.5], [9.6, 3.5], { dash: true }], [[2.0, 7], [4.5, 7], { dash: true }]], texts: [{ at: [1.7, 5.6], text: '活性化', size: 10.5, color: '#be123c', anchor: 'end' }, { at: [1.7, 5.0], text: 'エネルギー', size: 10.5, color: '#be123c', anchor: 'end' }, { at: [9.55, 2.7], text: '反応', size: 10.5, anchor: 'start' }, { at: [9.55, 2.1], text: 'エンタルピー', size: 10.5, anchor: 'start' }, { at: [1.4, 2.9], text: '反応物', size: 11 }, { at: [9.6, 0.6], text: '生成物', size: 11 }, { at: [4.5, 7.55], text: '遷移状態', size: 11 }, { at: [6.4, 7.3], text: '触媒なし（実線）', size: 10.5, color: '#be123c', anchor: 'start' }, { at: [6.4, 6.6], text: '触媒あり（点線）', size: 10.5, color: '#1d4ed8', anchor: 'start' }] }) },
      'chm-22-q11': { from: '75c30522d7216', fix: (figure) => ({ ...figure, paths: [{ pts: curve(7), color: '#be123c' }, { pts: curve(5), color: '#1d4ed8', dash: true }], texts: [{ at: [1.4, 2.9], text: '反応物', size: 11 }, { at: [9.6, 0.6], text: '生成物', size: 11 }, { at: [6.0, 6.6], text: '触媒なし', size: 10.5, color: '#be123c', anchor: 'start' }, { at: [3.0, 5.2], text: '触媒あり', size: 10.5, color: '#1d4ed8', anchor: 'end' }] }) },
    }
  })(),
  // ── 図解 ──
  // 学ぶ要点の図だけ、番号の矢印に短い中身を書き（named）、ハザードマップに避難の道すじを描く（route）。問題の図には出さない（答えになるため）
  'civ-08-p5.1': { from: '1ce6c99f1ef50d', fix: (figure) => ({ ...figure, named: true }) },
  'civ-09-p2.1': { from: 'b53c2fe68c9b4', fix: (figure) => ({ ...figure, named: true }) },
  'civ-10-p1.1': { from: 'e7c61c0c18266', fix: (figure) => ({ ...figure, named: true }) },
  'geo-11-p3.1': { from: '158ab7dfba32cd', fix: (figure) => ({ ...figure, route: true }) },
  'gso-19-p2.1': { from: '158ab7dfba32cd', fix: (figure) => ({ ...figure, route: true }) },
  'gtk-04-p5.2': { from: '19d27a8968094f', fix: (figure) => ({ ...figure, route: true }) },
  'sc3-14-p6.2': { from: '1e7f5d6224966b', fix: (figure) => ({ ...figure, route: true }) },
  // SDGs（社会）：色の説明を、この図の色分け（環境に関わる目標）に合わせる
  'gso-13-p1.2': { from: '11904eaefacdd0', fix: (figure) => ({ ...figure, highlightLabel: '環境に関わる目標' }) },
  // ── 関係図：箱のすき間に詰まった矢印の文字・矢印の通る文字・箱からはみ出す文字・短すぎる矢印を、箱を離して直す ──
  // 国事行為：点線の矢印の文字を矢印から離す
  'civ-04-p4.1': { from: '26ef60f3afdc0', fix: (figure) => ({ ...figure, height: 190, nodes: figure.nodes.map((node) => (node.id === 'acts' ? { ...node, x: 150, y: 160 } : node)), edges: figure.edges.map((edge) => (edge.from === 'acts' ? { from: 'acts', to: 'cabinet', dashed: true, tone: 'red', via: [[40, 160]] } : edge.from === 'emperor' ? { ...edge, anchor: 'start', shift: 8 } : edge)), labels: [{ x: 48, y: 104, text: '責任は内閣が負う', size: 9.5, tone: 'red', anchor: 'start' }] }) },
  // 直接金融と間接金融：預金・利子・間接金融の文字を矢印から離す
  'civ-12-p3.1': { from: 'e14609eb0cf56', fix: (figure) => ({ ...figure, height: 220, nodes: figure.nodes.map((node) => (node.id === 'bank' ? { ...node, y: 184 } : node)), edges: figure.edges.map((edge) => ({ ...edge, offset: edge.offset ? edge.offset * 1.6 : edge.offset, shift: edge.from === 'home' && edge.to === 'firm' ? 10 : edge.shift ? Math.sign(edge.shift) * 12 : edge.shift })), labels: [{ x: 150, y: 22, text: '直接金融', size: 10, tone: 'green' }, { x: 10, y: 214, text: '間接金融（銀行を通す）', size: 10, tone: 'blue', anchor: 'start' }] }) },
  // 食料不足の背景：4つの原因を横1列に並べ、どれも食料不足へ向かう矢印に
  'gso-15-p3.1': { from: '1a7c5acd0ecc57', fix: (figure) => ({ ...figure, height: 170, nodes: [
    { id: 'poor', x: 40, y: 34, w: 72, h: 50, text: '貧困', tone: 'red' },
    { id: 'war', x: 113, y: 34, w: 68, h: 50, text: '内戦・\n紛争', tone: 'red', size: 11 },
    { id: 'drought', x: 187, y: 34, w: 72, h: 50, text: '干ばつ・\n天候不順', tone: 'light', size: 10.5 },
    { id: 'mono', x: 262, y: 34, w: 72, h: 50, text: 'モノカル\nチャー', tone: 'light', size: 10.5 },
    { id: 'hunger', x: 150, y: 142, w: 170, h: 44, text: '食料不足・飢餓', tone: 'dark' },
  ] }) },
  // 多国籍企業の工程：箱を離して矢印と文字を見えるように
  'gtk-08-p5': { from: '190db65056f902', fix: (figure) => ({ ...figure, height: 240, nodes: figure.nodes.map((node) => ({ rd: { ...node, x: 62, y: 36, w: 112 }, parts: { ...node, x: 238, y: 36, w: 112 }, assembly: { ...node, x: 238, y: 200, w: 112 }, market: { ...node, x: 62, y: 200, w: 112 } })[node.id]), edges: figure.edges.map((edge) => ({ ...edge, shift: -10 })) }) },
  // 物流施設：箱を離して流れの矢印をのばし、運ぶものを書く
  ...Object.fromEntries([['gtk-09-p4', '3fc2e9ee35705'], ['gtk-09-q11', '597dc1537e002']].map(([where, from]) => [where, { from, fix: (figure) => ({ ...figure, height: 240, nodes: figure.nodes.map((node) => ({ maker: { ...node, x: 44, y: 120, w: 80, text: '工場・\n輸入', sub: '商品が届く' }, center: { ...node, x: 150, y: 120, w: 72, h: 60, sub: '保管・\n仕分け' }, shop: { ...node, x: 254, y: 40, w: 88 }, home: { ...node, x: 254, y: 200, w: 88 } })[node.id]), edges: [{ from: 'maker', to: 'center', text: '入荷', shift: -12, size: 9 }, { from: 'center', to: 'shop', text: '配送', shift: -10, size: 9 }, { from: 'center', to: 'home', text: '宅配', shift: 10, size: 9 }] }) }])),
  // 国境をこえるお金：箱を離して矢印と文字を見えるように
  'gtk-11-p3': { from: '13a72b251f056a', fix: (figure) => ({ ...figure, height: 220, nodes: figure.nodes.map((node) => ({ dev: { ...node, x: 55, w: 96 }, ldc: { ...node, x: 245, w: 96 }, worker: { ...node, x: 150, y: 175, w: 150 } })[node.id]), edges: [{ from: 'dev', to: 'ldc', text: '直接投資・ODA', shift: -12, size: 9 }, { from: 'worker', to: 'ldc', text: '送金', anchor: 'start', shift: 8, size: 9 }] }) },
  // 大都市の内部構造：中心から外へ広がる同心の輪で
  'gtk-13-p2.1': { from: '1a085fb00184b3', fix: () => ({ type: 'diagram', name: 'cityStructure', caption: '図1 大都市の内部構造（模式図）' }) },
  // ASEAN と周りの国：箱を離して矢印をのばし、結びつきの中身を書く
  'gtk-19-p5': { from: '10cf10b61df01f', fix: (figure) => ({ ...figure, height: 240, nodes: figure.nodes.map((node) => ({ asean: { ...node, y: 120, w: 104 }, jp: { ...node, x: 45, y: 30, w: 76 }, cn: { ...node, x: 255, y: 30, w: 76 }, kr: { ...node, x: 45, y: 210, w: 76 }, other: { ...node, x: 250, y: 210, w: 96, text: 'インド・\nオーストラリアなど', size: 10 } })[node.id]), edges: figure.edges.map((edge) => ({ ...edge, both: true })), labels: [{ x: 150, y: 70, text: '貿易・投資・観光', size: 9.5 }] }) },
  // ヨーロッパ統合の背景：はみ出す文字を2行に
  'gtk-23-p2': { from: 'aac4d2f32cc5e', fix: (figure) => ({ ...figure, nodes: figure.nodes.map((node) => (node.id === 'common' ? { ...node, sub: 'キリスト教・\nギリシャ・ローマ', h: 64 } : node.id === 'diverse' ? { ...node, sub: '多くの言語・\n国の文化', h: 64 } : node)) }) },
  // アメリカ合衆国の結びつき：箱を離して矢印をのばし、何が行き来するかを書く
  'gtk-25-p5': { from: '17c4d4f5ecacbf', fix: (figure) => ({ ...figure, height: 240, nodes: figure.nodes.map((node) => ({ usa: { ...node, x: 150, y: 120, w: 104 }, can: { ...node, x: 45, y: 30, w: 80 }, mex: { ...node, x: 45, y: 210, w: 80 }, world: { ...node, x: 260, y: 120, w: 76, sub: '企業・ドル\n・文化' } })[node.id]), edges: [{ from: 'can', to: 'usa', text: '石油・木材', anchor: 'start', shift: 8, size: 9 }, { from: 'mex', to: 'usa', text: '自動車・部品', anchor: 'start', shift: -8, size: 9 }, { from: 'usa', to: 'world' }] }) },
  // 太平洋の海：箱を離して矢印をのばす
  'gtk-28-p5': { from: '193b3dbd5299', fix: (figure) => ({ ...figure, height: 240, nodes: figure.nodes.map((node) => ({ sea: { ...node, y: 120, w: 100 }, fish: { ...node, x: 50, y: 32, w: 92 }, trash: { ...node, x: 250, y: 32, w: 92 }, coral: { ...node, x: 50, y: 208, w: 92, text: 'サンゴ礁の\n白化', size: 10.5 }, coop: { ...node, x: 250, y: 208, w: 92 } })[node.id]) }) },
  // ブロック経済：矢印の文字をはなし、締め出す矢印の文字をブロックの外へ
  'his-17-p1.1': { from: 'aac810e723b90', fix: (figure) => ({ ...figure, height: 206, frames: [{ x: 4, y: 4, w: 170, h: 198, text: 'イギリスのブロック', tone: 'blue' }], nodes: figure.nodes.map((node) => ({ home: { ...node, x: 89, y: 54, w: 140 }, colony: { ...node, x: 89, y: 164, w: 140 }, other: { ...node, x: 254, y: 54, w: 86 } })[node.id]), edges: [{ from: 'home', to: 'colony', both: true, text: '関税を低くして\n貿易を強める', anchor: 'start', shift: 8, size: 9 }, { from: 'other', to: 'home', tone: 'red', dashed: true }], labels: [{ x: 254, y: 108, text: '高い関税で', size: 9, tone: 'red' }, { x: 254, y: 121, text: '締め出す', size: 9, tone: 'red' }] }) },
  // 三国同盟と三国協商：2つのまとまりに名前を付け、対立を表す
  'hso-13-p4.1': { from: 'db610ca972dbb', fix: (figure) => ({ ...figure, height: 260, frames: [{ x: 10, y: 26, w: 120, h: 224, text: '三国同盟', tone: 'gray' }, { x: 170, y: 26, w: 120, h: 224, text: '三国協商', tone: 'blue' }], nodes: figure.nodes.map((node) => ({ ...node, y: node.y + 28 })), labels: [{ x: 150, y: 138, text: '対立', size: 11, tone: 'red' }, { x: 150, y: 154, text: '◀▶', size: 11, tone: 'red' }] }) },
  // 邪馬台国：箱を離して「使い」の矢印と文字を見えるように
  'jtk-02-p5': { from: '95f69ff839b43', fix: (figure) => ({ ...figure, height: 230, nodes: figure.nodes.map((node) => ({ wei: { ...node, x: 55, w: 96 }, himiko: { ...node, x: 245, w: 100 }, kuni: { ...node, x: 245, y: 185, w: 100 }, people: { ...node, x: 55, y: 185, w: 96 } })[node.id]), edges: [{ from: 'himiko', to: 'wei', text: '使い（239年）', shift: -12, size: 9 }, { from: 'himiko', to: 'kuni', text: '従える', anchor: 'start', shift: 8, size: 9 }, { from: 'kuni', to: 'people' }] }) },
  // 蘇我氏と物部氏：はみ出す文字を2行に
  'jtk-04-p2': { from: '1af1bc42256f2', fix: (figure) => ({ ...figure, nodes: figure.nodes.map((node) => (node.id === 'soga' ? { ...node, sub: '仏教を受け入れる。\n渡来人と結ぶ', h: 64 } : node.id === 'mononobe' ? { ...node, sub: '伝統的な神の\n祭りを重んじる', h: 64 } : node)) }) },
  // 外戚として権力をにぎる：箱を離して「后にする」の矢印を見えるように
  ...Object.fromEntries([['jtk-09-p3', '1850d0f876d5b2'], ['jtk-09-q10', 'c0debc1251956']].map(([where, from]) => [where, { from, fix: (figure) => ({ ...figure, height: 230, nodes: figure.nodes.map((node) => ({ michinaga: { ...node, x: 55, w: 96 }, daughter: { ...node, x: 245, w: 96 }, emperor: { ...node, x: 245, y: 180, w: 100 }, power: { ...node, x: 55, y: 180, w: 100 } })[node.id]), edges: figure.edges.map((edge) => (edge.text === '后にする' ? { ...edge, shift: -12 } : edge.text === '子が即位' ? { ...edge, anchor: 'start', shift: 8 } : edge)) }) }])),
  // 本地垂迹説：箱を離して「姿を変えて現れる」の矢印を見えるように
  'jtk-10-p5': { from: '11c479929f57bc', fix: (figure) => ({ ...figure, height: 210, nodes: figure.nodes.map((node) => ({ buddha: { ...node, x: 55, w: 96 }, kami: { ...node, x: 245, w: 96 }, people: { ...node, x: 245, y: 170, w: 110 } })[node.id]), edges: [{ from: 'buddha', to: 'kami', text: '姿を変えて現れる', shift: -12, size: 9 }, { from: 'kami', to: 'people' }] }) },
  // 院政：「院宣・下文」の文字を矢印の横へ
  'jtk-12-p2': { from: '797f2bb807bda', fix: (figure) => ({ ...figure, height: 240, nodes: figure.nodes.map((node) => (node.id === 'in' ? node : { ...node, y: 190 })), edges: figure.edges.map((edge) => (edge.to === 'incho' ? { from: 'in', to: 'incho' } : edge)), labels: [{ x: 148, y: 128, text: '院宣・下文', size: 9, anchor: 'end' }] }) },
  // 御家人の窮乏：3つの原因を横1列に並べ、どれも窮乏へ向かう矢印に
  'jtk-16-p4': { from: '1356e84a3cec66', fix: (figure) => ({ ...figure, height: 180, nodes: [
    { id: 'onsho', x: 52, y: 36, w: 96, h: 58, text: '恩賞の不足', sub: '新しい領地が\nない', tone: 'light', size: 10.5 },
    { id: 'bunkatsu', x: 150, y: 36, w: 92, h: 58, text: '分割相続', sub: '領地が細か\nくなる', tone: 'light', size: 10.5 },
    { id: 'kahei', x: 248, y: 36, w: 96, h: 58, text: '貨幣の経済', sub: 'お金が必要に\nなる', tone: 'light', size: 10.5 },
    { id: 'kyubo', x: 150, y: 150, w: 170, h: 50, text: '御家人の窮乏', sub: '借金・領地の売却', tone: 'dark' },
  ] }) },
  // 水の電気分解のモデル：原子を色の丸で描く図に
  'sc2-01-q39': { from: 'f9005536a87be', fix: (figure) => ({ type: 'diagram', name: 'waterElectrolysisModel', caption: figure.caption }) },
  'sc2-02-q40': { from: '56c310db60723', fix: (figure) => ({ type: 'diagram', name: 'ironSulfurModel', caption: figure.caption }) },
  // ジャガイモ：箱を離して「できる」の矢印を見えるように
  'sc3-05-q43': { from: '10c9f7e8813302', fix: (figure) => ({ ...figure, height: 230, nodes: figure.nodes.map((node) => ({ parent: { ...node, x: 58, w: 108, sub: '地下の茎に\nいもができる', h: 58 }, imo: { ...node, x: 245, w: 100 }, child: { ...node, x: 245, y: 185, w: 108, sub: 'いもから芽が\n出て育つ', h: 58 } })[node.id]), edges: [{ from: 'parent', to: 'imo', text: 'できる', shift: -12, size: 9 }, { from: 'imo', to: 'child', text: '植える', anchor: 'start', shift: 8, size: 9 }] }) },
  // エネルギーの移り変わり：箱を大きく離し、矢印の文字を矢印の外へ
  'sc3-09-p1.1': { from: '1b74f007e5dc1d', fix: (figure) => {
    const at = { light: [36, 28], nuclear: [150, 28], heat: [264, 28], chem: [36, 150], elec: [150, 150], sound: [264, 150], pos: [70, 272], motion: [230, 272] }
    const pair = { 'elec>light': 0.32, 'light>elec': 0.68, 'elec>motion': 0.32, 'motion>elec': 0.68 }
    return { ...figure, height: 300, nodes: figure.nodes.map((node) => ({ ...node, x: at[node.id][0], y: at[node.id][1], w: 66, h: 52, text: node.text.replace('エネルギー', '\nエネルギー'), subSize: 8.6 })), edges: figure.edges.map((edge) => {
      const key = `${edge.from}>${edge.to}`
      if (pair[key]) return { from: edge.from, to: edge.to, offset: 8 }
      return { ...edge, shift: -9 }
    }), labels: [{ x: 120, y: 86, text: '照明', size: 8.5, anchor: 'start' }, { x: 74, y: 116, text: '光電池', size: 8.5, anchor: 'end' }, { x: 180, y: 236, text: 'モーター', size: 8.5, anchor: 'end' }, { x: 210, y: 198, text: '発電機', size: 8.5, anchor: 'start' }] }
  } },
  // ── 地図：個別の直し ──
  // 北極の周り：横に細長い切り出しを広げ、北極海・ハドソン湾・グリーンランドの名前を書く
  ...Object.fromEntries(['geo-03-q52', 'geo-03-q74'].map((where) => [where, { from: 'ffaf4736fe688', fix: (figure) => ({ ...figure, view: { lon: [-170, -20], lat: [48, 82] }, labels: [...figure.labels, { lon: -120, lat: 78, text: '北極海', color: '#1d4ed8', italic: true }, { lon: -86, lat: 59, text: 'ハドソン湾', color: '#1d4ed8', size: 9 }, { lon: -42, lat: 74, text: 'グリーンランド', color: '#475569', size: 9 }] }) }])),
  // カカオ豆の輸出：ぴったり重なって二重線に見えた2本の矢印を離し、ギニア湾の名前を書く
  ...Object.fromEntries(['geo-06-q53', 'geo-06-q75'].map((where) => [where, { from: 'd2da49d8b665', fix: (figure) => ({ ...figure, arrows: [
    { path: [[-5, 4.3], [-12, 5.5], [-17, 12], [-17.5, 22], [-11.5, 35], [-9.5, 43], [-4.5, 48.4], [1.5, 50.8], [3.8, 51.8]] },
    { path: [[-1, 4.6], [-8, 3], [-18, 7], [-22.5, 14], [-22.5, 24], [-17, 36], [-14, 44.5], [-7, 50.5], [1.5, 53.2], [7.5, 54.2]] },
  ], labels: [{ lon: 2, lat: 2, text: 'ギニア湾', color: '#1d4ed8', italic: true, size: 9.5 }] }) }])),
  // オセアニアの島国：島がほとんど見えなかった。島々を点で表し、記号Cを島のそばに
  ...Object.fromEntries(['geo-09-q43', 'geo-09-q66'].map((where) => [where, { from: '126f543d6470a1', fix: (figure) => ({ ...figure, view: { lon: [165, -170], lat: [-22, 0] }, points: [[176.1, -5.7], [177.3, -6.3], [178.4, -7.5], [179.2, -8.5], [179.4, -9], [179.9, -10.6]].map(([lon, lat]) => ({ lon, lat, color: '#0f766e', shape: 'circle' })), labels: [{ lon: 178.2, lat: -11.8, text: 'C', size: 12 }, { lon: -176, lat: -4, text: '太平洋', color: '#1d4ed8', italic: true }, { lon: 178, lat: -19.6, text: 'フィジー', color: '#64748b', size: 9 }] }) }])),
  // 九州の工業：「IC」を「IC工場」に、印の形を種類で分けて凡例を付け、県と海の名前を書く
  'geo-12-p3.2': { from: '1cefe3f9ecc575', fix: (figure) => ({ ...figure, points: figure.points.map((point) => (point.text === 'IC' ? { ...point, text: 'IC工場', color: '#7c3aed', shape: 'diamond' } : point.text === '自動車' ? { ...point, text: '自動車工場', color: '#1d4ed8', shape: 'square' } : { ...point, color: '#b91c1c', shape: 'triangle' })), labels: [{ lon: 130.1, lat: 33.95, text: '福岡県', color: '#64748b', size: 9 }, { lon: 130.25, lat: 32.95, text: '有明海', color: '#1d4ed8', italic: true, size: 9 }, { lon: 131.8, lat: 31.9, text: '宮崎県', color: '#64748b', size: 9 }], legend: [['製鉄所', '#b91c1c', 'triangle'], ['自動車工場', '#1d4ed8', 'square'], ['IC（集積回路）工場', '#7c3aed', 'diamond']] }) },
  // 本州四国連絡橋：本州・四国・瀬戸内海の名前を書く
  'geo-13-p2.1': { from: '220b39b8b6fc', fix: (figure) => ({ ...figure, labels: [{ lon: 133.6, lat: 34.82, text: '本州', color: '#334155', size: 11 }, { lon: 133.5, lat: 33.85, text: '四国', color: '#334155', size: 11 }, { lon: 133.45, lat: 34.2, text: '瀬戸内海', color: '#1d4ed8', italic: true, size: 9.5 }] }) },
  // 四国の川：記号Gの川の線を描く
  ...Object.fromEntries(['geo-13-q53', 'geo-13-q74'].map((where) => [where, { from: '1df7cb93c3d554', fix: (figure) => ({ ...figure, arrows: [{ path: [[133.2, 33.72], [133.5, 33.8], [133.75, 33.92], [134.0, 34.0], [134.25, 34.05], [134.6, 34.08]], color: '#2563eb', width: 2.4, head: false }], labels: [{ lon: 133.9, lat: 33.8, text: 'G' }] }) }])),
  // 東海・中央高地の産地：県の名前を書く
  'geo-15-p3.1': { from: '68b745b2668e0', fix: (figure) => ({ ...figure, labels: [{ lon: 137.2, lat: 35.2, text: '愛知県', color: '#64748b', size: 9.5 }, { lon: 138.5, lat: 35.25, text: '静岡県', color: '#64748b', size: 9.5 }] }) },
  'geo-15-p4': { from: 'c2058ea961093', fix: (figure) => ({ ...figure, labels: [{ lon: 137.85, lat: 36.4, text: '長野県', color: '#64748b', size: 9.5 }, { lon: 138.85, lat: 35.45, text: '山梨県', color: '#64748b', size: 9.5 }] }) },
  // ペルシア湾岸の産油国：同じ色でぬった国に名前を書く
  'gso-10-p2.1': { from: '7255756b8c6d9', fix: (figure) => ({ ...figure, labels: [...figure.labels, { lon: 45, lat: 23.5, text: 'サウジアラビア', size: 9 }, { lon: 54, lat: 32.5, text: 'イラン', size: 9 }, { lon: 43.5, lat: 33, text: 'イラク', size: 9 }, { lon: 46.5, lat: 29.9, text: 'クウェート', size: 8.6 }, { lon: 54.5, lat: 22.4, text: 'アラブ首長国連邦', size: 8.6 }] }) },
  'gtk-07-p3.1': { from: '17d9797a75ad0c', fix: (figure) => ({ ...figure, labels: [...figure.labels, { lon: 45, lat: 23.5, text: 'サウジアラビア', size: 9 }, { lon: 54, lat: 32.5, text: 'イラン', size: 9 }, { lon: 43.5, lat: 33, text: 'イラク', size: 9 }, { lon: 46.5, lat: 29.9, text: 'クウェート', size: 8.6 }, { lon: 54.5, lat: 22.4, text: 'アラブ首長国連邦', size: 8.6 }, { lon: 51.2, lat: 24.6, text: 'カタール', size: 8.6 }] }) },
  // 国際的な人口移動：短い矢印をのばし、出発の地域の名前も書く
  'gtk-12-p3': { from: '88fe7587df98d', fix: (figure) => ({ type: 'set', caption: figure.caption, guide: figure.guide, items: [
    { type: 'worldMap', caption: 'アジア・ヨーロッパ', view: { lon: [-12, 128], lat: [2, 58] }, arrows: [
      { path: [[78, 22], [66, 23], [55, 25]], color: '#dc2626', width: 2.6 },
      { path: [[121, 14], [100, 15], [62, 22]], color: '#dc2626', width: 2.2, dashed: true },
      { path: [[35, 39], [22, 45], [9, 50]], color: '#dc2626', width: 2.6 },
    ], labels: [{ lon: 50, lat: 17, text: 'ペルシア湾岸へ', color: '#b91c1c', size: 9.5 }, { lon: 84, lat: 28, text: '南アジアから', color: '#475569', size: 9 }, { lon: 112, lat: 8, text: '東南アジアから', color: '#475569', size: 9 }, { lon: 0, lat: 55, text: '西ヨーロッパへ', color: '#b91c1c', size: 9.5 }, { lon: 40, lat: 46, text: 'トルコなどから', color: '#475569', size: 9 }] },
    { type: 'worldMap', caption: '北アメリカ', view: { lon: [-125, -70], lat: [12, 48] }, arrows: [{ path: [[-101, 20], [-102, 27], [-99, 36]], color: '#dc2626', width: 2.6 }], labels: [{ lon: -99, lat: 40, text: 'アメリカ合衆国へ', color: '#b91c1c', size: 9.5 }, { lon: -96, lat: 18, text: 'メキシコから', color: '#475569', size: 9 }] },
  ] }) },
  // 南北朝：大阪湾・紀伊山地の名前を書き、京都と吉野の位置を読みやすく
  ...Object.fromEntries([['his-07-q50', 'f6fd05a9d48a1'], ['his-07-q63', '123450a911f48b']].map(([where, from]) => [where, { from, fix: (figure) => ({ ...figure, labels: [{ lon: 135.2, lat: 34.5, text: '大阪湾', color: '#1d4ed8', italic: true, size: 9.5 }, { lon: 135.9, lat: 34.05, text: '紀伊山地', color: '#7c2d12', size: 9.5 }, { lon: 136.25, lat: 35.25, text: '琵琶湖', color: '#1d4ed8', size: 9 }] }) }])),
  // 19世紀の欧米の国々：ドイツをほかの国と見分けられる色に
  'his-11-p5.1': { from: '7d5fc947e07b', fix: (figure) => ({ ...figure, fills: { ...figure.fills, DEU: '#fcd34d' }, legend: figure.legend.map(([name, color]) => [name, name === 'ドイツ' ? '#fcd34d' : color]) }) },
  // 明治初めの国境：国境の線を引き、樺太・千島列島の名前を島のそばに
  'his-13-p4.1': { from: '1ce5b390a04a9e', fix: (figure) => ({ ...figure, points: [...figure.points, ...[[145.6, 43.7], [146.8, 44.4], [148.2, 45.1], [149.5, 45.8], [150.6, 46.5], [152.1, 47.2], [153.4, 48.1], [154.5, 49.0], [155.4, 50.0], [156.2, 50.6]].map(([lon, lat]) => ({ lon, lat, color: '#be123c' }))], arrows: [{ path: [[140.6, 45.9], [143.2, 45.6]], color: '#be123c', width: 2, dashed: true, head: false }, { path: [[155.6, 50.75], [157.6, 51.1]], color: '#be123c', width: 2, dashed: true, head: false }], labels: figure.labels.map((label) => (label.text.startsWith('樺太') ? { ...label, lon: 145.5, lat: 49.5 } : label.text.startsWith('千島列島') ? { ...label, lon: 153.2, lat: 40.6 } : label)), legend: [['国境（1875年の樺太・千島交換条約）', '#be123c']] }) },
  // ── 地図：範囲を文字だけで置いていた図に、模式の範囲の面をぬる（凡例つき）──
  ...(() => {
    const C = { mixed: '#facc15', dairy: '#60a5fa', med: '#f87171', wheat: '#fbbf24', corn: '#4ade80', cotton: '#f472b6', graze: '#c4a484', fruit: '#a78bfa', slash: '#86efac', soy: '#fde047', coffee: '#b45309', cane: '#34d399', pampas: '#fcd34d', sheep: '#d9f99d', cattle: '#fca5a5', desert: '#e7e5e4', rice: '#86efac', upland: '#fde68a', herd: '#c4b5fd' }
    const europe = (labelColor) => [
      { path: [[-1.5, 47], [-1.7, 49.5], [2.5, 51], [6, 51.8], [8.5, 53], [14, 53.8], [20, 54.4], [24, 53.5], [24, 50.5], [18, 49.5], [12.5, 48.5], [9.5, 47.6], [7, 47.4], [6, 46], [3, 45.5], [0, 45.8]], color: C.mixed },
      { path: [[3.5, 51.5], [8, 53.5], [8.3, 57.2], [10.5, 57.6], [12.3, 55.6], [10, 54], [8.5, 53], [6, 52], [4, 51.5]], color: C.dairy },
      { path: [[-10, 51.6], [-10, 55.3], [-6, 58.4], [-3, 58.5], [-1.6, 55], [-3, 53.4], [-3, 51.4], [-5.6, 50]], color: C.dairy },
      { path: [[6, 46], [7, 47.4], [9.5, 47.6], [10.5, 46.8], [9, 46], [7, 45.8]], color: C.dairy },
      { path: [[-9.3, 36.8], [-9.5, 39.5], [-6, 39.8], [-1, 40.5], [0.5, 41], [3.2, 42], [3.2, 41.5], [0.5, 40], [-0.5, 38.5], [-2, 36.6], [-5.5, 36]], color: C.med },
      { path: [[3.2, 43.2], [4.5, 43.6], [7.5, 43.9], [7, 43.3], [4, 43.3]], color: C.med },
      { path: [[7.5, 43.9], [10.5, 43.6], [12.5, 41.8], [15.5, 40.3], [16.5, 38.2], [15.6, 37.9], [14, 40.5], [12, 41.5], [10.5, 42.9]], color: C.med },
      { path: [[12.4, 38], [15.6, 38.3], [15.1, 36.7], [12.6, 37.6]], color: C.med },
      { path: [[20, 39.5], [22.6, 40.3], [24, 38], [22.5, 36.5], [21, 37.5]], color: C.med },
    ].map((area) => ({ ...area, color: labelColor?.[area.color] ?? area.color }))
    const europeLegend = [['混合農業', C.mixed], ['酪農', C.dairy], ['地中海式農業', C.med]]
    const usa = {
      wheat: [{ path: [[-104, 49], [-96.6, 49], [-97, 45], [-100, 44], [-104, 45]], color: C.wheat }, { path: [[-102, 40], [-96.5, 40], [-96.5, 36.6], [-100, 35.2], [-102, 36.6]], color: C.wheat }],
      corn: [{ path: [[-97, 43.5], [-89, 43.5], [-83.5, 41.6], [-84, 39.3], [-91, 38.8], [-96, 40]], color: C.corn }],
      dairy: [{ path: [[-93, 47], [-87.5, 46.2], [-84, 46], [-80, 43.2], [-75, 45], [-70.5, 45], [-72, 41.6], [-77, 41.6], [-84, 42.6], [-88, 42.6], [-92, 43.8]], color: C.dairy }],
      cotton: [{ path: [[-100, 34.5], [-90, 35.5], [-84, 34.5], [-79, 34], [-81, 32], [-85, 31], [-91, 31], [-97, 29.5], [-101, 31.5]], color: C.cotton }],
      graze: [{ path: [[-116, 48], [-104, 48], [-104, 36], [-103, 32], [-109, 31.5], [-114, 33], [-117, 40]], color: C.graze }],
      fruit: [{ path: [[-124, 41], [-120.5, 41], [-118.5, 35.5], [-117, 33], [-119, 34.2], [-122, 37], [-123.8, 40]], color: C.fruit }],
    }
    const australia = (sheepName, cattleName) => [
      { path: [[150.5, -26.5], [151.2, -30], [149, -35], [146, -37], [141, -36.2], [139, -33.5], [143, -32.5], [147, -30], [148.5, -27]], color: C.wheat },
      { path: [[114.8, -29], [116.5, -28.5], [119, -31], [119.5, -34], [117, -35], [115.2, -33.5]], color: C.wheat },
      { path: [[137, -24], [146, -24], [148, -27], [146.5, -30], [143, -32], [139, -32], [136, -29]], color: C.sheep },
      { path: [[123, -16.5], [129, -14.5], [136, -12.2], [141, -15], [146, -18], [148.5, -23], [146, -24], [137, -24], [130, -20], [124, -19]], color: C.cattle },
      { path: [[117, -22], [127, -19.5], [134, -22], [136, -29], [132, -31], [124, -30], [119, -27]], color: C.desert, stroke: '#a8a29e' },
    ]
    const ellipse = (lon, lat, rx, ry) => Array.from({ length: 24 }, (_, i) => [Math.round((lon + rx * Math.cos((i * Math.PI) / 12)) * 10) / 10, Math.round((lat + ry * Math.sin((i * Math.PI) / 12)) * 10) / 10])
    const nanyo = [[134.5, 7.4], [145.7, 15.2], [151.8, 7.4], [158.2, 6.9], [171.3, 7.1]].map(([lon, lat]) => ({ lon, lat }))
    return {
      'geo-05-p4.1': { from: '7081bf05d7632', fix: (figure) => ({ ...figure, areas: europe(), legend: europeLegend }) },
      'gtk-23-p3.1': { from: '1d53dee4e5deca', fix: (figure) => ({ ...figure, areas: europe(), legend: europeLegend }) },
      ...Object.fromEntries(['geo-07-q54', 'geo-07-q73'].map((where) => [where, { from: '45b84112d434', fix: (figure) => ({ ...figure, areas: [...usa.graze, ...usa.wheat, ...usa.corn, ...usa.cotton], legend: [['小麦', C.wheat], ['とうもろこし', C.corn], ['綿花', C.cotton], ['放牧', C.graze]] }) }])),
      'gtk-25-p3.1': { from: 'e453424e0fe89', fix: (figure) => ({ ...figure, areas: [...usa.graze, ...usa.fruit, ...usa.wheat, ...usa.corn, ...usa.dairy, ...usa.cotton], legend: [['酪農', C.dairy], ['コーンベルト', C.corn], ['小麦', C.wheat], ['綿花', C.cotton], ['果物・野菜', C.fruit], ['放牧', C.graze]] }) },
      'geo-08-p3': { from: '117a67a9b28b82', fix: (figure) => ({ ...figure, areas: [
        { path: [[-75, -2], [-68, 1], [-60, 2], [-52, -1], [-50, -5], [-55, -9], [-65, -11], [-72, -9], [-76, -5]], color: C.slash },
        { path: [[-60, -11], [-52, -11], [-47, -14], [-49, -19], [-55, -21], [-58, -17]], color: C.soy },
        { path: [[-48, -16.5], [-41, -17], [-42, -21], [-46, -23], [-49, -22]], color: C.coffee, opacity: 0.4 },
        { path: [[-51, -20.5], [-48, -21], [-47.5, -23.5], [-51, -23]], color: C.cane },
        { path: [[-37, -6], [-35, -6], [-35.5, -10], [-37, -11.5], [-38, -8]], color: C.cane },
        { path: [[-64, -31], [-58, -30.5], [-57.5, -34], [-58, -38.5], [-62, -39], [-65, -35.5]], color: C.pampas },
      ], legend: [['焼畑農業', C.slash], ['大豆', C.soy], ['コーヒー', C.coffee], ['さとうきび', C.cane], ['小麦・肉牛', C.pampas]] }) },
      'geo-09-p3': { from: 'f4494e6b0c853', fix: (figure) => ({ ...figure, fills: {}, areas: australia(), legend: [['小麦・羊', C.wheat], ['羊', C.sheep], ['肉牛', C.cattle], ['砂漠', C.desert]] }) },
      'gtk-27-p2.1': { from: '1cc3cc6464e7bc', fix: (figure) => ({ ...figure, areas: australia(), legend: [['小麦・羊', C.wheat], ['羊の放牧', C.sheep], ['牛の放牧', C.cattle], ['砂漠', C.desert]] }) },
      'gtk-17-p3.1': { from: '19be3d849ec229', fix: (figure) => ({ ...figure, areas: [
        { path: [[104, 34], [120, 33.5], [122, 37], [121, 40], [124, 41], [128, 45], [123, 47], [117, 43], [111, 40], [105, 38]], color: C.upland },
        { path: [[104, 34], [120, 33.5], [122, 30], [120, 26], [116, 23], [110, 21.5], [106, 22], [100, 22], [98, 25], [102, 29]], color: C.rice },
        { path: [[76, 40], [90, 47], [100, 45], [111, 41], [105, 38], [100, 35], [98, 30], [86, 28.5], [79, 32]], color: C.herd },
      ], legend: [['畑作', C.upland], ['稲作', C.rice], ['牧畜', C.herd], ...figure.legend] }) },
      'gtk-28-p3.1': { from: '10bc50e28f983e', fix: (figure) => ({ ...figure, landClip: false, areas: [
        { path: [[131, 19], [175, 19], [175, 1], [150, 1], [131, 5]], color: '#93c5fd', opacity: 0.25, dashed: true, stroke: '#1d4ed8' },
        { path: [[131, 0], [150, 0], [172, -10], [172, -24], [160, -24], [146, -12], [131, -9]], color: '#86efac', opacity: 0.25, dashed: true, stroke: '#15803d' },
        { path: [[176, 3], [180, 3], [180, -24], [174, -24], [174, -10]], color: '#fcd34d', opacity: 0.3, dashed: true, stroke: '#b45309' },
      ] }) },
      'his-11-p2.1': { from: '27a618e3bb12', fix: (figure) => ({ ...figure, areas: [{ path: [[-70.7, 43.1], [-71.5, 45], [-73.3, 45], [-73.5, 42.7], [-79.8, 42.3], [-80.5, 40.6], [-81, 39.5], [-83.5, 36.6], [-84.3, 35], [-85, 32], [-81.4, 30.7], [-81, 31.8], [-76, 35], [-75.5, 37], [-74, 39.5], [-73.8, 40.7], [-70, 41.7]], color: '#fecaca', stroke: '#be123c' }], legend: [['13の植民地（おおよその範囲）', '#fecaca']] }) },
      ...Object.fromEntries([['his-15-q49', '50d5252a4547a'], ['his-15-q61', 'd86f56464dc16']].map(([where, from]) => [where, { from, fix: (figure) => ({ ...figure, view: { lon: [110, 175], lat: [-5, 45] }, landClip: false, areas: [{ path: [[119.4, 37.6], [122.7, 37.4], [120.5, 35.6], [119.2, 35.8]], color: '#fca5a5', stroke: '#be123c' }, { path: [[132, 17], [173, 17], [173, 3], [132, 3]], color: '#fca5a5', opacity: 0.35, dashed: true, stroke: '#be123c' }], points: nanyo.map((point) => ({ ...point, color: '#be123c' })), labels: [{ lon: 120, lat: 39, text: '山東半島' }, { lon: 152, lat: 12, text: '南洋諸島' }], legend: [['日本が占領した地域', '#fca5a5']] }) }])),
      ...Object.fromEntries(['his-17-q50', 'his-17-q66'].map((where) => [where, { from: '8deb4c123d0f6', fix: (figure) => ({ ...figure, areas: [{ path: [[117.5, 41.5], [119, 40.2], [121.5, 40.6], [124.5, 40], [128.5, 42], [131, 42.8], [133, 45], [135, 48.3], [131, 48], [126, 53], [121, 53.3], [119.8, 50], [118.5, 47], [119.5, 44.5], [117, 43]], color: '#fde68a', stroke: '#b45309' }], legend: [['満州国（おおよその範囲）', '#fde68a']] }) }])),
      'sc2-12-p4.1': { from: '92f0ccba10cc6', fix: (figure) => ({ ...figure, landClip: false, areas: [{ path: ellipse(110, 50, 12, 6), color: '#93c5fd', stroke: '#1d4ed8' }, { path: ellipse(149, 52, 7, 3.5), color: '#bae6fd', stroke: '#0369a1' }, { path: ellipse(148, 27, 12, 5), color: '#fecaca', stroke: '#b91c1c' }], labels: [
        { lon: 110, lat: 51, text: 'シベリア気団', color: '#1d4ed8', size: 10 }, { lon: 110, lat: 48.2, text: '冷たく、かわいている', color: '#1d4ed8', size: 8.5 },
        { lon: 149, lat: 53, text: 'オホーツク海気団', color: '#0369a1', size: 10 }, { lon: 149, lat: 50.9, text: '冷たく、しめっている', color: '#0369a1', size: 8.5 },
        { lon: 148, lat: 28, text: '小笠原気団', color: '#b91c1c', size: 10 }, { lon: 148, lat: 25.6, text: 'あたたかく、しめっている', color: '#b91c1c', size: 8.5 },
      ] }) },
    }
  })(),
  // ── 地図：文字の重なり・切れ・線の通る文字を直す ──
  // 国連の本部：世界地図ではパリとジュネーブの印が重なった。ヨーロッパを大きくした地図を並べる
  'civ-15-p3.1': { from: '1c81f616fceb8f', fix: (figure) => ({
    type: 'set', layout: 'stack', caption: figure.caption,
    items: [
      { ...figure, caption: '図1 国際連合と主な機関の本部（世界）', points: figure.points.slice(0, 2), labels: [figure.labels[0], { lon: 2, lat: 60, text: 'ヨーロッパ（下の図）', size: 9.5, color: '#475569' }] },
      { type: 'worldMap', view: { lon: [-8, 20], lat: [41, 54] }, points: [{ ...figure.points[1], text: 'パリ', side: 'left' }, { ...figure.points[2], text: 'ジュネーブ', side: 'right' }], legend: figure.legend.slice(1), caption: 'ヨーロッパを大きくした図' },
    ],
  }) },
  // 世界地図（問題）：ふちの緯度の文字と記号R・Qが重なった。面積を比べる問題で緯度の数は使わないので、目もりの文字を出さない
  ...Object.fromEntries(['geo-01-q51', 'geo-01-q58'].map((where) => [where, { from: '1d620e479de385', fix: (figure) => ({ ...figure, gridLabels: false }) }])),
  // 日本と同じくらいの緯度の国々：右のふちの「北緯46度」とアメリカ合衆国の名前が重なった
  'geo-02-p1': { from: '1a9bd03da32043', fix: (figure) => ({ ...figure, labels: figure.labels.map((label) => (label.text === 'アメリカ合衆国' ? { ...label, lon: -108, lat: 37 } : label)) }) },
  // アメリカ合衆国の農業：「小麦」と「西経100度」の文字が重なった
  'geo-07-p3.1': { from: '1b2ecf76ed6f2b', fix: (figure) => ({ ...figure, labels: figure.labels.map((label) => (label.text === '小麦' && label.lat === 47.5 ? { ...label, lon: -103, lat: 46.5 } : label)) }) },
  // 工業都市とサンベルト：デトロイトとピッツバーグの名前が詰まり、シリコンバレーに北緯37度の線が通った
  'geo-07-p4': { from: '5fc7e4fff443c', fix: (figure) => ({ ...figure, points: figure.points.map((point) => ({ ピッツバーグ: { ...point, side: 'below' }, デトロイト: { ...point, side: 'above' }, シリコンバレー: { ...point, side: 'above' } })[point.text] ?? point), labels: figure.labels.map((label) => (label.text === '五大湖の周辺' ? { ...label, lon: -86, lat: 47.5 } : label)) }) },
  // オーストラリアからの輸出：輸出品の文字に3本の矢印が通った。文字を大陸の中へ
  'geo-09-p5': { from: '12578857f11ded', fix: (figure) => ({ ...figure, labels: [{ lon: 133, lat: -26, text: '鉄鉱石・石炭・液化天然ガスなど', color: '#7c2d12', size: 8.5 }] }) },
  // 中国・四国：「冬の季節風」の文字が上のふちで切れた
  'geo-13-p1.1': { from: '108e61486cfb6b', fix: (figure) => ({ ...figure, arrows: figure.arrows.map((arrow) => (arrow.text === '冬の季節風' ? { ...arrow, path: [[131.3, 35.75], [132.3, 35.3]], textAt: [131.75, 35.62] } : arrow)) }) },
  // 関東の自然：「からっ風」の文字が左上のふちで切れた
  'geo-16-p1': { from: '1fd198c79ff04d', fix: (figure) => ({ ...figure, arrows: figure.arrows.map((arrow) => (arrow.text?.startsWith('からっ風') ? { ...arrow, path: [[138.5, 36.9], [139.2, 36.45]], textAt: [138.42, 36.98] } : arrow)) }) },
  // 東北の地形：「奥羽山脈」の名前を山脈の帯のすぐ横へ
  'geo-17-p1.1': { from: '5989aef342a76', fix: (figure) => ({ ...figure, arrows: figure.arrows.map((arrow) => (arrow.text === '奥羽山脈' ? { ...arrow, textAt: [140.92, 40.55] } : arrow)) }) },
  // おもな海流：日本の近くで親潮・黒潮の文字が矢印に詰まった
  'gtk-02-p2': { from: 'e8ec2ea103698', fix: (figure) => ({ ...figure, labels: figure.labels.map((label) => ({ 黒潮: { ...label, lon: 128, lat: 20 }, 親潮: { ...label, lon: 158, lat: 40 } })[label.text] ?? label) }) },
  // 酸性雨：「酸性雨の原因物質」の文字に矢印が通った
  'gtk-05-p2.1': { from: '1992f41b90c079', fix: (figure) => ({ ...figure, arrows: figure.arrows.map((arrow) => (arrow.text ? { ...arrow, textAt: [-6, 51] } : arrow)) }) },
  // アフリカの自然：「コンゴ盆地（熱帯雨林）」に赤道の線が通った
  'gtk-22-p1.1': { from: '198dfed989f26a', fix: (figure) => ({ ...figure, labels: figure.labels.map((label) => (label.text.startsWith('コンゴ盆地') ? { ...label, lat: -5 } : label)) }) },
  // 新人の広がり：「アフリカ（人類が生まれた）」に矢印が通った
  'his-03-p1.2': { from: '16353ed87a8ea8', fix: (figure) => ({ ...figure, labels: [{ lon: 22, lat: -27, text: 'アフリカ（人類が生まれた）', color: '#be123c', size: 9.5 }] }) },
  // 承久の乱：「鎌倉（幕府）」に大軍の矢印が重なった
  'his-06-p4.1': { from: '10dcd6624d8d5d', fix: (figure) => ({ ...figure, points: figure.points.map((point) => (point.text === '鎌倉（幕府）' ? { ...point, side: 'below' } : point)) }) },
  // 元軍の道すじ：「中国の南部から（2度目）」に点線が通り、対馬・壱岐が矢印と詰まった
  'his-07-p1.1': { from: '16873ae8cb92a', fix: (figure) => ({ ...figure, arrows: figure.arrows.map((arrow) => (arrow.text?.startsWith('中国の南部') ? { ...arrow, textAt: [123.6, 29.6] } : arrow)), labels: [{ lon: 128.75, lat: 34.75, text: '対馬', size: 8.5 }, { lon: 129.4, lat: 33.45, text: '壱岐', size: 8.5 }] }) },
  // シベリア出兵：文字に矢印が通った
  'his-15-p3.1': { from: 'b7192f6b31838', fix: (figure) => ({ ...figure, arrows: figure.arrows.map((arrow) => ({ ...arrow, textAt: [118, 58] })) }) },
  // ドイツの侵攻：「1940年」「ドイツ」の文字に矢印が重なった
  'his-18-p1.1': { from: '126d6534be0b08', fix: (figure) => ({ ...figure, arrows: figure.arrows.map((arrow) => (arrow.text === '1940年' ? { ...arrow, textAt: [5.5, 47.2] } : arrow)), labels: figure.labels.map((label) => ({ ドイツ: { ...label, lon: 10.2, lat: 51.6 }, フランス: { ...label, lon: 1.5, lat: 45.2 } })[label.text] ?? label) }) },
  // 冷戦のヨーロッパ：「東ドイツ」「東西の境」に点線が通った
  'his-19-p4.3': { from: '1bc07e8bcc8270', fix: (figure) => ({ ...figure, labels: figure.labels.map((label) => ({ 東ドイツ: { ...label, lon: 15.2, lat: 53.8 }, 西ドイツ: { ...label, lon: 6.5, lat: 51.8 }, '東西の境（およそ）': { ...label, lon: 21, lat: 44.2 } })[label.text] ?? label) }) },
  // 下関条約：遼東半島とソウルの丸と名前が重なった
  'hso-12-p2.1': { from: '18e28bac3199ab', fix: (figure) => ({ ...figure, points: figure.points.map((point) => ({ A: { ...point, side: 'left' }, C: { ...point, side: 'right' } })[point.label] ?? point) }) },
  // 2つの陣営：東ドイツ・西ドイツの名前が重なった
  'hso-29-p2.1': { from: '2a8b2f72e7ea3', fix: (figure) => ({ ...figure, labels: [{ lon: 4.2, lat: 49.3, text: '西ドイツ', color: '#1d4ed8', size: 8.5 }, { lon: 15.6, lat: 54.6, text: '東ドイツ', color: '#b91c1c', size: 8.5 }] }) },
  // 火山灰：「火山」が丸の記号に入らずはみ出した。三角の印と名前に
  'sc1-11-q42': { from: '963e2ca45e25d', fix: (figure) => ({ ...figure, points: [{ lon: 138.73, lat: 35.36, text: '火山', color: '#b91c1c', shape: 'triangle', side: 'below' }] }) },
  // 日本海溝と震央：「震央」が丸の記号に入らずはみ出した。×のかわりに赤い点と名前に
  'sc1-12-q42': { from: '96b8468b4514f', fix: (figure) => ({ ...figure, points: [{ lon: 142.4, lat: 38.3, text: '震央', color: '#dc2626', shape: 'diamond', side: 'left' }] }) },
  // 前方後円墳の分布：点が4つで大阪と奈良が重なった。主な古墳の点を置き、地方の名前を書く
  ...Object.fromEntries([['his-04-q40', '4f4ace983542a'], ['his-04-q56', '8960018dbf4c0']].map(([where, from]) => [where, { from, fix: (figure) => ({
    ...figure,
    view: { lon: [128.6, 142.6], lat: [30.6, 39.6] },
    points: [[135.49, 34.56], [135.61, 34.56], [135.84, 34.54], [135.8, 34.68], [133.77, 34.67], [139.33, 36.29], [139.48, 36.13], [140.0, 35.6], [130.62, 32.95], [131.39, 32.11], [130.98, 33.75], [139.93, 37.49]].map(([lon, lat]) => ({ lon, lat, color: '#b45309', shape: 'square' })),
    labels: [{ lon: 135.4, lat: 35.35, text: '近畿地方（多い）', color: '#7c2d12', size: 10 }, { lon: 139.6, lat: 35.15, text: '関東地方', color: '#7c2d12', size: 10 }, { lon: 131.3, lat: 31.3, text: '九州地方', color: '#7c2d12', size: 10 }, { lon: 139.0, lat: 38.3, text: '東北地方の南部', color: '#7c2d12', size: 9 }],
    legend: [['主な前方後円墳（例）', '#b45309', 'square']],
  }) }])),
  // ── 地図：学ぶ要点の地図の記号に名前を書き足す ──
  'geo-12-p4.1': { from: '5e423e3bf2be0', fix: nameSymbols({"A":"水俣病","B":"新潟水俣病","C":"イタイイタイ病","D":"四日市ぜんそく"}) },
  'geo-13-p3.1': { from: '1bbea9b8339f34', fix: nameSymbols({"A":"倉敷市（水島地区）","B":"福山市","C":"広島市","D":"周南市","E":"今治市"}, { key: true }) },
  'geo-15-p2.1': { from: '11e93c4775b7db', fix: nameSymbols({"A":"豊田市","B":"四日市市","C":"浜松市","D":"富士市"}) },
  'geo-16-p3.1': { from: '43c013c48382f', fix: nameSymbols({"A":"京浜工業地帯","B":"京葉工業地域","C":"北関東工業地域"}, { key: true }) },
  'geo-17-p3.1': { from: 'f81a1e7397c4f', fix: nameSymbols({"A":"秋田平野","B":"庄内平野","C":"仙台平野","D":"津軽平野","E":"山形盆地","F":"福島盆地"}, { sides: { E: 'left' } }) },
  'geo-18-p3.1': { from: '185f62f00c36cf', fix: nameSymbols({"A":"石狩平野（稲作）","B":"十勝平野（畑作）","C":"根釧台地（酪農）"}, { sides: { A: 'left', C: 'left' } }) },
  'gso-03-p6.1': { from: '16a6aef83ee021', fix: nameSymbols({"A":"シンガポール","B":"ドバイ","C":"仁川"}) },
  'gso-10-p3.1': { from: '19a3ca69f2e205', fix: nameSymbols({"A":"コートジボワール","B":"ザンビア","C":"ナイジェリア","D":"ボツワナ"}, { key: true }) },
  'gso-11-p6.1': { from: '63bc49c3592dd', fix: nameSymbols({"A":"トゥールーズ","B":"ハンブルク","C":"ルール地方"}) },
  'gso-12-p2.1': { from: 'a5d7bff255455', fix: nameSymbols({"A":"ブラジル","B":"アルゼンチン","C":"メキシコ"}) },
  'gso-12-p5.1': { from: 'd85d0a99317e6', fix: nameSymbols({"A":"ブラジル","B":"チリ","C":"ベネズエラ","D":"アルゼンチン"}) },
  'gtk-01-p2.1': { from: '54ec3f239fd18', fix: nameSymbols({"A":"アイスランド","B":"東アフリカ地溝帯","C":"日本海溝","D":"ヒマラヤ山脈","E":"サンアンドレアス断層"}, { key: true }) },
  'gtk-01-p4.1': { from: 'fe3af5888ca5e', fix: nameSymbols({"A":"カナダ楯状地","B":"アパラチア山脈","C":"ウラル山脈","D":"アンデス山脈","E":"ヒマラヤ山脈"}) },
  'gtk-01-p6.1': { from: 'fa7f3aae648ab', fix: nameSymbols({"A":"スペイン北西部","B":"ノルウェー","C":"ラプラタ川","D":"グレートバリアリーフ"}) },
  'gtk-04-p2.1': { from: 'e02ab2756d41b', fix: nameSymbols({"A":"黒部川扇状地","B":"甲府盆地","C":"下総台地","D":"濃尾平野"}) },
  'gtk-04-p4.1': { from: '460fdb5dc2c4f', fix: nameSymbols({"A":"札幌","B":"上越","C":"東京","D":"松本","E":"高松","F":"那覇"}, { sides: { C: 'below', D: 'below' } }) },
  'gtk-06-p5.1': { from: '1e5b524a9f1764', fix: nameSymbols({"A":"北西太平洋","B":"北東大西洋","C":"北西大西洋","D":"南東太平洋"}) },
  'gtk-07-p2.1': { from: 'e003fdf396a19', fix: nameSymbols({"A":"オーストラリア","B":"ブラジル","C":"チリ","D":"コンゴ民主共和国","E":"中国"}) },
  'gtk-07-p4.1': { from: '15f07bdde8e7ad', fix: nameSymbols({"A":"中国","B":"フランス","C":"ブラジル","D":"ノルウェー","E":"アイスランド"}, { key: true }) },
  'gtk-08-p3.1': { from: '15feaee7d70ff2', fix: nameSymbols({"A":"ルール工業地域","B":"五大湖沿岸","C":"シリコンバレー","D":"深圳"}, { key: true }) },
  'gtk-10-p2.1': { from: '19eb8f7127264b', fix: nameSymbols({"A":"スエズ運河","B":"パナマ運河","C":"マラッカ海峡","D":"ホルムズ海峡"}, { key: true }) },
  'gtk-12-p1.1': { from: '3073a8c948978', fix: nameSymbols({"A":"インド","B":"中国","C":"アメリカ合衆国","D":"インドネシア"}, { key: true }) },
  'gtk-13-p1.1': { from: '254106148b838', fix: nameSymbols({"A":"砺波平野（散村）","B":"奈良盆地（条里）","C":"武蔵野（新田）","D":"旭川（屯田兵村）"}) },
  'gtk-15-p2.1': { from: '19b07ab47f9649', fix: nameSymbols({"A":"クルド人の地域","B":"パレスチナ","C":"カシミール","D":"南シナ海"}) },
  'gtk-15-p3': { from: '11c17d3a3def61', fix: nameSymbols({"A":"北方領土","B":"竹島","C":"尖閣諸島"}) },
  'gtk-15-p4.1': { from: '1618c176e22584', fix: nameSymbols({"A":"南鳥島","B":"沖ノ鳥島","C":"与那国島","D":"択捉島"}) },
  'gtk-17-p1.2': { from: '19fa2c804b3d53', fix: nameSymbols({"A":"深圳","B":"上海","C":"北京"}) },
  'gtk-18-p1.1': { from: 'c6e6ba88a171', fix: nameSymbols({"A":"ソウル","B":"ピョンヤン","C":"プサン"}) },
  'gtk-20-p5.1': { from: '1708b3b13382a4', fix: nameSymbols({"A":"パキスタン","B":"バングラデシュ","C":"スリランカ","D":"ネパール"}) },
  'gtk-21-p3.2': { from: 'b2df843e19a92', fix: nameSymbols({"A":"カザフスタン","B":"ウズベキスタン"}) },
  'gtk-22-p3.1': { from: '352401fbac126', fix: nameSymbols({"A":"ナイジェリア","B":"ザンビア","C":"ボツワナ","D":"コートジボワール","E":"南アフリカ共和国"}, { key: true }) },
  'gtk-23-p4.1': { from: '1adbb25d7b16ab', fix: nameSymbols({"A":"ルール地方","B":"トゥールーズ","C":"ロッテルダム","D":"ポーランド南部"}, { key: true }) },
  'gtk-24-p4.1': { from: '11dd262124aa', fix: nameSymbols({"A":"モスクワ","B":"西シベリア","C":"黒土地帯","D":"サハリン"}) },
  'gtk-25-p4.1': { from: '143245963783d1', fix: nameSymbols({"A":"ピッツバーグ","B":"デトロイト","C":"ヒューストン","D":"シリコンバレー"}, { key: true }) },
  'gtk-26-p3.1': { from: '19040c2cdaa96', fix: nameSymbols({"A":"メキシコシティ","B":"サンパウロ","C":"ブエノスアイレス"}) },
  'gtk-26-p4.1': { from: '135ab65bbbf25c', fix: nameSymbols({"A":"チリ","B":"ブラジル","C":"ベネズエラ","D":"メキシコ","E":"ボリビア"}) },
  'gtk-27-p3.1': { from: '83afc2edcc1a5', fix: nameSymbols({"A":"ピルバラ地区（鉄鉱石）","B":"東部（石炭）","C":"北部（ボーキサイト）"}) },
  'his-09-p5.1': { from: '14d623b66d6af9', fix: nameSymbols({"A":"長崎","B":"対馬藩","C":"薩摩藩","D":"松前藩"}) },
  'his-21-p2.2': { from: '7062d4b1c1690', fix: nameSymbols({"A":"カンボジア","B":"モザンビーク","C":"ゴラン高原","D":"東ティモール","E":"ハイチ","F":"南スーダン"}, { key: true }) },
  'his-21-p4.1': { from: 'ecc694dc965d', fix: nameSymbols({"A":"阪神・淡路大震災の震源","B":"東日本大震災の震源","C":"福島第一原子力発電所"}) },
  'hso-04-p5.1': { from: '1ae0ba2ac0c09b', fix: nameSymbols({"A":"広州","B":"長崎","C":"対馬","D":"琉球"}, { key: true }) },
  'hso-09-p5.1': { from: '1b25d9305e31de', fix: nameSymbols({"A":"ウラジヴォストーク","B":"黒竜江","C":"択捉島"}) },
  'hso-13-p6.1': { from: '4444209af3338', fix: nameSymbols({"A":"アドワ","B":"南アフリカ","C":"南西アフリカ"}) },
  'jtk-01-p1.1': { from: 'bb11ae2824096', fix: nameSymbols({"A":"岩宿遺跡","B":"港川","C":"野尻湖"}, { key: true }) },
  'jtk-01-p3.1': { from: 'b60576f15992d', fix: nameSymbols({"A":"三内丸山遺跡","B":"大森貝塚","C":"和田峠（黒曜石）","D":"姫川（ひすい）"}, { key: true }) },
  'jtk-02-p2.2': { from: 'f81d1eed6346a', fix: nameSymbols({"A":"銅鐸の中心","B":"銅矛・銅戈の中心","C":"荒神谷遺跡"}) },
  'jtk-03-p2.1': { from: '1e531d5c619605', fix: nameSymbols({"A":"稲荷山古墳","B":"江田船山古墳","C":"大仙陵古墳"}) },
  'jtk-04-p5.1': { from: '1ddc7f1da4e8dd', fix: (figure) => ({ ...nameSymbols({"A":"飛鳥寺","B":"法隆寺"})(figure), view: { lon: [134.9, 136.3], lat: [34.1, 35.0] }, labels: [{ lon: 135.2, lat: 34.45, text: '大阪湾', color: '#1d4ed8', italic: true }, { lon: 136.05, lat: 34.25, text: '奈良県', color: '#475569' }] }) },
  'jtk-05-p2.1': { from: '18f499cda23ab5', fix: nameSymbols({"A":"白村江","B":"大宰府","C":"近江大津宮"}) },
  'jtk-06-p2.1': { from: 'aa6c90583b408', fix: nameSymbols({"A":"平城京","B":"多賀城","C":"大宰府"}) },
  'jtk-08-p2.1': { from: '135b4094af0f4d', fix: nameSymbols({"A":"多賀城","B":"胆沢城","C":"志波城"}) },
  'jtk-16-p1.2': { from: '1e05695ada81ed', fix: nameSymbols({"A":"大都","B":"高麗","C":"博多"}, { key: true }) },
  'jtk-18-p5.1': { from: '5782fa1c5dba', fix: nameSymbols({"A":"寧波","B":"対馬","C":"首里","D":"十三湊"}) },
  'jtk-22-p1.1': { from: '1537619e5bc5a6', fix: nameSymbols({"A":"ゴア","B":"マカオ","C":"マニラ","D":"種子島"}) },
  'jtk-22-p5.1': { from: '145cf054f2831f', fix: nameSymbols({"A":"名護屋","B":"漢城","C":"釜山"}) },
  'jtk-24-p4.1': { from: '18439ba81a0b5e', fix: nameSymbols({"A":"アユタヤ","B":"マニラ","C":"ホイアン"}, { key: true }) },
  'jtk-35-p6.1': { from: '1fb5482733b047', fix: nameSymbols({"A":"樺太","B":"千島列島","C":"江華島","D":"沖縄"}) },
  'jtk-37-p2.1': { from: '4d2bb4336b1e5', fix: nameSymbols({"A":"遼東半島","B":"台湾","C":"澎湖諸島","D":"下関"}, { key: true }) },
  'jtk-38-p2.1': { from: '13a0e4cdb03a9d', fix: nameSymbols({"A":"青島","B":"南洋諸島","C":"旅順・大連"}, { key: true, view: { lon: [112, 158], lat: [2, 44] } }) },
  'jtk-40-p3.1': { from: '103f24149ff1a9', fix: nameSymbols({"A":"八幡製鉄所","C":"大冶鉄山"}) },
  'jtk-44-p1.1': { from: '1a8bc425be0a2b', fix: nameSymbols({"A":"柳条湖","B":"新京（長春）","C":"旅順・大連"}) },
  'jtk-45-p1.1': { from: '1391af2b08c259', fix: nameSymbols({"A":"盧溝橋","B":"南京","C":"重慶"}) },
  'jtk-45-p4.1': { from: 'c974eef1b43af', fix: nameSymbols({"A":"真珠湾","B":"マレー半島","C":"ミッドウェー島","D":"サイパン島"}) },
  // ── 天気図：低気圧の中心の気圧の数字が寒冷前線と重なった。数字を記号の上の右へ ──
  ...Object.fromEntries([['sc2-11-q38', '130fbf3a6b24bc'], ['sc2-11-q39', '130fbf3a6b24bc'], ['sc2-11-q43', '111ff4a8e9c286']].map(([where, from]) => [where, { from, fix: (figure) => ({ ...figure, centers: figure.centers.map((center) => (center.kind === 'low' ? { ...center, valueSide: 'right' } : center)) }) }])),
  // ── 世界全図・地形図：文字の重なり・線の通る文字を、すいた所へ ──
  'geo-01-p1': { from: '16475de4057811', fix: (figure) => ({ ...figure, labels: figure.labels.map((label) => (label.text === '北アメリカ大陸' ? { ...label, lon: -108, lat: 56 } : label.text === '大西洋' ? { ...label, lon: -40, lat: 20 } : label)) }) },
  'gso-18-q25': { from: 'd0a7e3782800d', fix: (figure) => ({ ...figure, labels: [{ x: 196, y: 22, text: '火山泥流の流れる範囲（川ぞい）', size: 8.5 }], contours: figure.contours.map((contour) => (contour.h === 500 ? { ...contour, labelAt: 3 } : contour)) }) },
  'his-08-p2': { from: '1d7a6c3a2b9a32', fix: (figure) => ({ ...figure, arrows: figure.arrows.map((arrow) => (arrow.text?.startsWith('コロンブス') ? { ...arrow, textAt: [-72, 6] } : arrow)) }) },
  'sc3-14-p4.1': { from: '84ca9c0233615', fix: (figure) => ({ ...figure, points: figure.points.map((point) => ({ ...point, side: 'left' })), labels: figure.labels.map((label) => ({ オオクチバス: { ...label, lon: -172, lat: 60 }, アメリカザリガニ: { ...label, lon: -135, lat: 18 }, 北アメリカ: { ...label, lon: -98, lat: 56 } })[label.text] ?? label) }) },
  // ── 表：列が9つで横にはみ出した気温と飽和水蒸気量の表を縦に ──
  'sc2-10-q11': { from: '1147241816de2a', fix: transpose },
  'sc2-10-q14': { from: '28a1c1f9e2b15', fix: transpose },
  'sc2-10-q15': { from: '28a1c1f9e2b15', fix: transpose },
  // ── 枝分かれの図を、向きのある関係図に（分類の枝分かれでは、流れ・上下の向きが読めなかった）──
  // 三審制：第一審→第二審→第三審と進む向きを矢印で（要点の図 civ-08-p4.1 と同じ形。「不服なとき」のように問いの言葉は書かない）
  ...Object.fromEntries(['civ-08-q46', 'civ-08-q47', 'civ-08-q59'].map((where) => [where, { from: '1fbefbbf4de4c7', fix: (figure) => ({
    type: 'relation', caption: figure.caption, height: 220,
    nodes: [
      { id: 'supreme', x: 150, y: 24, w: 160, h: 36, text: '最高裁判所', sub: '第三審', tone: 'dark', size: 11.5 },
      { id: 'high', x: 150, y: 106, w: 160, h: 36, text: '高等裁判所', sub: '第二審', tone: 'blue', size: 11.5 },
      { id: 'district', x: 82, y: 192, w: 140, h: 44, text: '地方裁判所\n家庭裁判所', sub: '第一審', tone: 'light', size: 10.5 },
      { id: 'summary', x: 238, y: 192, w: 104, h: 44, text: '簡易裁判所', sub: '第一審', tone: 'light', size: 10.5 },
    ],
    edges: [
      { from: 'district', to: 'high', text: '控訴', anchor: 'end', shift: 8, size: 10, tone: 'red' },
      { from: 'high', to: 'supreme', text: '上告', anchor: 'start', shift: 8, size: 10, tone: 'red' },
      { from: 'summary', to: 'high', dashed: true, text: '控訴（民事は地方裁判所へ）', anchor: 'start', shift: -10, size: 8.5, tone: 'red' },
    ],
  }) }])),
  // 藤原道長と天皇家：娘をきさきにし、孫が天皇になる流れを矢印で（答えの「祖父として実権」は図に書かない）
  ...Object.fromEntries(['his-05-q43', 'his-05-q57'].map((where) => [where, { from: '1432f09a686d6e', fix: (figure) => ({
    type: 'relation', caption: figure.caption, height: 196,
    nodes: [
      { id: 'michinaga', x: 76, y: 26, w: 132, h: 40, text: '藤原道長', tone: 'dark' },
      { id: 'daughter', x: 76, y: 104, w: 132, h: 40, text: 'むすめ', sub: '天皇のきさき', tone: 'light' },
      { id: 'emperor', x: 232, y: 104, w: 112, h: 40, text: '天皇', tone: 'purple' },
      { id: 'grandson', x: 154, y: 172, w: 176, h: 40, text: '孫', sub: 'のちの天皇', tone: 'purple' },
    ],
    edges: [
      { from: 'michinaga', to: 'daughter', text: 'きさきにする', anchor: 'start', shift: 8, size: 9 },
      { from: 'daughter', to: 'emperor', both: true },
      { from: 'daughter', to: 'grandson', text: '生まれた子', anchor: 'end', shift: -6, size: 9 },
      { from: 'emperor', to: 'grandson' },
    ],
  }) }])),
  // 占領のしくみ：GHQ→日本政府→国民の指令の流れを矢印で（間接統治）
  ...Object.fromEntries(['his-19-q37', 'his-19-q64'].map((where) => [where, { from: '54602963ebb3e', fix: (figure) => ({
    type: 'relation', caption: figure.caption, height: 202,
    nodes: [
      { id: 'ghq', x: 150, y: 26, w: 260, h: 42, text: '連合国軍最高司令官総司令部（GHQ）', sub: '最高司令官はマッカーサー', tone: 'dark', size: 10.5 },
      { id: 'gov', x: 150, y: 104, w: 200, h: 34, text: '日本政府', tone: 'blue' },
      { id: 'people', x: 150, y: 176, w: 200, h: 34, text: '国民', tone: 'light' },
    ],
    edges: [
      { from: 'ghq', to: 'gov', text: '指令・勧告', anchor: 'start', shift: 6, size: 9.5 },
      { from: 'gov', to: 'people', text: '法律をつくり、\n政治を行う', anchor: 'start', shift: 6, size: 9.5 },
    ],
  }) }])),
  // ── 時代の帯 ──
  // 江戸の政治の改革：名前のない帯と下の名前の線が詰まっていた。改革ごとに段を分け、帯の中に年を書き、1850年まで目もりを出す
  'his-10-p4.1': { from: '1e3f34887e9813', fix: (figure) => ({
    ...figure,
    rows: [
      { ...figure.rows[0], to: 1865 },
      ...[
        ['享保の改革', '徳川吉宗', 1716, 1745, 'green'],
        ['田沼の政治', '田沼意次', 1767, 1786, 'light'],
        ['寛政の改革', '松平定信', 1787, 1793, 'blue'],
        ['天保の改革', '水野忠邦', 1841, 1843, 'red'],
      ].map(([name, person, from, to, tone], index, list) => ({
        label: name, from: 1680, to: 1865,
        bands: [{ from, to, text: `${person}`, tone }],
        ...(index === list.length - 1 ? { ticks: [1700, 1750, 1800, 1850].map((at) => ({ at, text: `${at}年` })) } : {}),
      })),
    ],
  }) },
  // ── 帯グラフ ──
  // 原油の輸入先：似た緑だったサウジアラビアとアラブ首長国連邦の色を分ける
  'gso-14-q19': { from: '1fe87a92c69190', fix: (figure) => ({ ...figure, colors: { ...figure.colors, アラブ首長国連邦: '#7c3aed' } }) },
  'gso-14-q20': { from: '1fe87a92c69190', fix: (figure) => ({ ...figure, colors: { ...figure.colors, アラブ首長国連邦: '#7c3aed' } }) },
  // 選挙権なし：うすい灰色の帯の上の白い字を、濃い字に
  'hso-11-p3.1': { from: '1b3fc7bc6ecf97', fix: (figure) => ({ ...figure, darkText: ['選挙権なし'] }) },
  'jtk-36-p5.1': { from: '1b3fc7bc6ecf97', fix: (figure) => ({ ...figure, darkText: ['選挙権なし'] }) },
  'jtk-36-q09': { from: 'e96389a329a26', fix: (figure) => ({ ...figure, darkText: ['選挙権なし'] }) },
  // 主力艦の比率：「5比率」の文字を数だけにし、帯の下に国ごとの比率を並べる
  'jtk-39-p1.2': { from: '137572fdd7794e', fix: (figure) => ({ ...figure, unit: '', labelWidth: 50 }) },
  'jtk-39-q10': { from: '11db9936bad2b9', fix: (figure) => ({ ...figure, unit: '', labelWidth: 50, note: '主力艦の保有量の上限の比率（5：5：3：1.67：1.67）。' }) },
  // ── 棒グラフ ──
  // 基準の線：昼夜間人口比率の100、食料自給率の100%、pH 7（線より長いか短いかで読む）
  'geo-14-q51': { from: '405cfc8311824', fix: (figure) => ({ ...figure, refs: [{ value: 100, text: '100' }] }) },
  'geo-14-q60': { from: '1b092337f32725', fix: (figure) => ({ ...figure, refs: [{ value: 100, text: '100' }] }) },
  'geo-16-p2': { from: '55351e32f1426', fix: (figure) => ({ ...figure, refs: [{ value: 100, text: '100' }] }) },
  'gso-15-q19': { from: '14c37841e55197', fix: (figure) => ({ ...figure, refs: [{ value: 100, text: '100％' }] }) },
  'gso-15-q20': { from: '14c37841e55197', fix: (figure) => ({ ...figure, refs: [{ value: 100, text: '100％' }] }) },
  'chm-10-p5': { from: '46c7872205864', fix: (figure) => ({ ...figure, max: 14, refs: [{ value: 7, text: '中性 7' }], colors: figure.items.map(([, ph]) => (ph < 7 ? '#ef4444' : ph > 7 ? '#3b82f6' : '#22c55e')), legend: [['酸性', '#ef4444'], ['中性', '#22c55e'], ['塩基性', '#3b82f6']] }) },
  'chm-10-q19': { from: '2a910802811a2', fix: (figure) => ({ ...figure, refs: [{ value: 7, text: '中性 7' }], colors: figure.items.map(([, ph]) => (ph < 7 ? '#ef4444' : ph > 7 ? '#3b82f6' : '#22c55e')), legend: [['酸性', '#ef4444'], ['中性', '#22c55e'], ['アルカリ性', '#3b82f6']] }) },
  // マイナスの値：0の線から左へ（実質経済成長率 hso-32-q13・q14 は、部品が min を読むようになったので直しは要らない）
  'chm-07-p2': { from: 'e061a7ed89f8f', fix: (figure) => ({ ...figure, min: -200, max: 200, labelWidth: 60, refs: [{ value: 25, text: '室温 25℃' }] }) },
  // 単位のちがう2つの量は、別々の棒グラフに分けて並べる
  'gtk-13-q25': { from: '953e329e1eeb4', fix: (figure) => ({ type: 'set', caption: figure.caption, items: [{ type: 'bars', caption: '持ち家の割合（％）', unit: '％', labelWidth: 70, max: 100, items: [['大都市圏', 50], ['地方圏', 75]] }, { type: 'bars', caption: '通勤・通学の時間（分）', unit: '分', labelWidth: 70, max: 60, items: [['大都市圏', 45], ['地方圏', 22]] }] }) },
  'jtk-49-q25': { from: '109adc85c4418f', fix: (figure) => ({ type: 'set', caption: figure.caption, items: [{ type: 'bars', caption: '女性の雇用者の数（百万人）', unit: '', labelWidth: 70, max: 20, items: [['1960年', 7], ['1985年', 15]] }, { type: 'bars', caption: 'そのうち短い時間働く人の割合（％）', unit: '％', labelWidth: 70, max: 50, items: [['1985年', 22], ['2005年', 40]] }] }) },
  // 光の色と波長：棒をその色にする
  'phy-23-p5': { from: '78874d8e4b367', fix: (figure) => ({ ...figure, colors: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'] }) },
  'phy-32-p2': { from: '1296f75f496415', fix: (figure) => ({ ...figure, labelWidth: 100, colors: ['#ef4444', '#14b8a6', '#6366f1', '#8b5cf6'] }) },
  // 惑星：赤い棒が地球型惑星であることを凡例で示す
  'sc3-12-p3.1': { from: '7a95be212d40a', fix: (figure) => ({ ...figure, legend: [['地球型惑星', '#be123c'], ['木星型惑星', '#0f766e']] }) },
  'sc3-12-p3.2': { from: '1cdbc4ee2b15d4', fix: (figure) => ({ ...figure, legend: [['地球型惑星', '#be123c'], ['木星型惑星', '#0f766e']] }) },
  // ── 折れ線グラフ：式から細かく描いた波・曲線（点の印は出さず、山・谷も角ばらないなめらかな曲線に）──
  'phy-08-p2.1': { from: '1a3489e9c1b947', fix: smoothAll },
  'phy-08-p2.2': { from: '8f495353123aa', fix: smoothAll },
  'phy-08-q05': { from: '364d134c0ea75', fix: smoothAll },
  'phy-08-q09': { from: '1e086d5811d4c7', fix: smoothAll },
  'phy-08-q12': { from: '1eee362d5ac49c', fix: smoothAll },
  'phy-08-q13.1': { from: '7ced528e4b92', fix: smoothAll },
  'phy-08-q13.2': { from: 'ef9984f88768', fix: smoothAll },
  'phy-11-q19': { from: '1cbf2fa84f8ca', fix: smoothAll },
  'phy-17-p1': { from: 'a06951f4d1f7c', fix: smoothAll },
  'phy-17-p5': { from: '1d5011a6061e51', fix: smoothAll },
  'phy-17-p6': { from: '49e7ee5a23250', fix: smoothAll },
  'phy-17-q10': { from: '1d3333134a1a63', fix: smoothAll },
  'phy-17-q19': { from: 'a574a6236be35', fix: smoothAll },
  'phy-18-p2': { from: '1acdaf2141d070', fix: smoothAll },
  'phy-18-p4': { from: '2412471348ed1', fix: smoothAll },
  'phy-21-p1': { from: '174ca3f2e3e9ca', fix: smoothAll },
  'phy-21-q19': { from: '4120fda08f576', fix: smoothAll },
  'phy-22-q21': { from: '9e4de3c815a3e', fix: smoothAll },
  'phy-24-p6': { from: '1041e1b9430f2b', fix: smoothAll },
  'phy-25-p3': { from: '1258cf498d4e95', fix: smoothAll },
  'phy-26-p6': { from: '14e60a8780ce60', fix: smoothAll },
  'phy-29-p4': { from: '17844b03d9648f', fix: smoothAll },
  'phy-30-p1': { from: '1a7c73167d290d', fix: smoothAll },
  // ── 折れ線グラフ：個別の直し ──
  // 音の波形：山・谷の点だけを直線で結んだジグザグを、なめらかな波に（1目もり0.001秒で、2目もりで1回の振動は同じ）
  'sc1-09-q39': { from: '1111087d827fa7', fix: (figure) => ({ ...figure, series: [{ ...figure.series[0], points: range(0, 6, 0.1).map((t) => [t, round3(1.5 * Math.sin(Math.PI * t))]) }] }) },
  // うなり：点が足りずぎざぎざだった波形を、2つの音（19Hz・21Hz）の和として細かく描く
  'phy-09-p3': { from: '8852d976a1cd7', fix: (figure) => ({ ...figure, series: [{ ...figure.series[0], points: range(0, 1, 0.0025).map((t) => [t, round3(Math.sin(2 * Math.PI * 19 * t) + Math.sin(2 * Math.PI * 21 * t))]) }] }) },
  // 交流の電圧：「実効値 100V」の文字を波の谷の上（線と重ならない所）へ
  'phy-11-p3': { from: 'b0b73d98b5da8', fix: (figure) => ({ ...smoothAll(figure), marks: figure.marks.map((mark) => (mark.y === 100 ? { ...mark, at: 0.0108 } : mark)) }) },
  // 2種類の原子核：B（半減期3日）を直線から、半減期で半分ずつ減る曲線に
  'phy-12-q20': { from: '1c772c289ae6dd', fix: (figure) => ({ ...figure, series: [{ ...figure.series[0], curve: 'smooth', dots: true }, { ...figure.series[1], points: [0, 1, 2, 3].map((t) => [t, round3(100 * 2 ** (-t / 3))]), curve: 'smooth', dots: true }] }) },
  // 抵抗での電力：線と重なった「平均 ＝ 最大値の半分」を、線が下がった所の「平均」と図の下の注に分ける
  'phy-30-p3': { from: '1048be3189de6a', fix: (figure) => ({ ...smoothAll(figure), marks: [{ y: 0.5, text: '平均', at: 0.455 }], note: '点線は、電力の平均（最大値の半分）。' }) },
  // ¹⁴Cの量：なめらかな曲線にし、右はしの目もり「17190」が切れないように横の軸を少し広げる
  'chm-03-q20': { from: '169e56b0cfc1e4', fix: (figure) => ({ ...smoothAll(figure), x: { ...figure.x, max: 19000 } }) },
  // 人口と65歳以上の割合：割合を右の縦軸で読む
  'geo-19-q40': { from: '68e5e8bc11dca', fix: rightAxis('人口（万人）', { label: '65歳以上の割合（％）', min: 0, max: 40, step: 10 }) },
  'geo-19-q60': { from: '1d3e12c5bb031', fix: rightAxis('人口（万人）', { label: '65歳以上の割合（％）', min: 0, max: 40, step: 10 }) },
  // 気温と湿度：湿度を右の縦軸で読む
  'sc2-10-q08': { from: '1e6f1ab994de25', fix: (figure) => ({ ...rightAxis('気温（℃）', { label: '湿度（％）', min: 0, max: 100, step: 20 })(figure), y: { label: '気温（℃）', min: 0, max: 25, step: 5 } }) },
  // 氷の加熱：重なって「01」と読めた目もり「0」「1」を分け、1分の所は点線と文字で示す
  'phy-07-p4': { from: '15c59054596bc6', fix: (figure) => ({ ...figure, x: { ...figure.x, ticks: [0, 9, 19, 73] }, marks: [...(figure.marks ?? []), { x: 1, text: '1分' }] }) },
  'phy-07-q10': { from: '164697700e700a', fix: (figure) => ({ ...figure, x: { ...figure.x, ticks: [0, 9, 19, 73] }, marks: [...(figure.marks ?? []), { x: 1, text: '1分' }] }) },
  // 斜方投射の軌道：5点の三角形を、y ＝ x − x²/40 の放物線に（最高点 x＝20m・高さ10m、到達距離40m は同じ）
  'phy-13-q19': { from: '7bf5886ff17fe', fix: (figure) => ({ ...figure, series: [{ ...figure.series[0], points: range(0, 40, 1).map((x) => [x, round3(x - (x * x) / 40)]) }], notes: [{ x: 20, y: 11, text: '最高点' }] }) },
  // p-V グラフ：題の「色の部分の面積が仕事」の色の部分（長方形）をぬる
  'phy-20-p1': { from: '39d0a4090c15', fix: (figure) => ({ ...figure, series: [{ ...figure.series[0], area: true }], notes: [{ x: 1.5, y: 1, text: '面積＝仕事' }] }) },
  // 合成波の振幅：三角のジグザグを、|2cos(πΔ)| のなめらかな形に（強め合う・弱め合う点は同じ）
  'phy-21-q20': { from: '110c1bff3c2f4', fix: (figure) => ({ ...figure, series: [{ ...figure.series[0], points: range(0, 2, 0.025).map((x) => [x, round3(Math.abs(2 * Math.cos(Math.PI * x)))]) }] }) },
  // Q-V グラフ：題の「面積が静電エネルギー」の三角形をぬる
  'phy-26-p4': { from: '1885621bb85012', fix: (figure) => ({ ...figure, series: [{ ...figure.series[0], area: true }], notes: [{ x: 2.8, y: 1, text: '面積＝½QV' }] }) },
  // 電磁波の種類と波長：種類を名前の目もりにし、種類のあいだを線で結ばず点で示す
  'phy-30-q21': { from: '9fc07d17dec26', fix: (figure) => ({ ...figure, x: { label: '電磁波の種類（波長の長い順）', ticks: [1, 2, 3, 4, 5], tickLabels: { 1: '電波', 2: '赤外線', 3: '可視光線', 4: '紫外線', 5: 'X線' }, min: 0.5, max: 5.5 }, series: [{ ...figure.series[0], line: false }] }) },
  // 水素原子のエネルギー準位：とびとびの準位を、点を結ぶ線でなく1つずつ横の線で
  'phy-32-q19': { from: '9e4a2cdbec149', fix: (figure) => ({ ...figure, x: { ...figure.x, min: 0.5, max: 4.5 }, series: [{ ...figure.series[0], levels: true }] }) },
  // アルカンの沸点：25ごとに14個詰まった縦の目もりを50ごとに
  'chm-28-p4': { from: '7c14059b18aba', fix: (figure) => ({ ...smoothAll(figure), y: { ...figure.y, min: -200, max: 150, step: 50 } }) },
  // ── 折れ線グラフ：式の形の曲線（減り方・反比例・放物線・溶解度・蒸気圧・滴定など）を、点を結ぶ角ばった線からなめらかな曲線に ──
  'sc3-09-q41': { from: '1eac26c43b4c95', fix: smoothAll },
  'phy-01-p5': { from: '100bcbb9a5873b', fix: smoothAll },
  'phy-02-p4': { from: '1bf4eba3e08be4', fix: smoothAll },
  'phy-03-p5': { from: '1f7bf2338638be', fix: smoothAll },
  'phy-03-q20': { from: 'bed31875cc393', fix: smoothAll },
  'phy-05-p2.2': { from: '1dd75e20310b7', fix: formula((x) => 1 / x) },
  'phy-07-p3': { from: 'c942ee10d594', fix: smoothAll },
  'phy-07-q20': { from: 'd9d4433a63a3d', fix: smoothAll },
  'phy-11-q21': { from: '14339bbb91e10f', fix: formula((x) => 100 / x ** 2) },
  'phy-12-p5': { from: '70e5687c2faa4', fix: smoothAll },
  'phy-12-q09': { from: '1f10a0f065f043', fix: smoothAll },
  'phy-12-q19': { from: '175d92f5e9ecbe', fix: smoothAll },
  'phy-13-q20': { from: 'c45a5c7216f01', fix: smoothAll },
  'phy-14-q20': { from: 'b562cace29db9', fix: formula((x) => 20 / x) },
  'phy-14-q21': { from: '4d68354e98443', fix: smoothAll },
  'phy-16-q19': { from: 'e2098823ad59d', fix: formula((x) => x ** 2) },
  'phy-17-q20': { from: '7116d305b1d99', fix: formula((x) => 2 * Math.sqrt(x)) },
  'phy-18-q19': { from: 'c1f3392e51d0d', fix: formula((x) => 1 / x ** 2) },
  'phy-18-q21': { from: '17e37491f00b73', fix: formula((x) => 1 / Math.sqrt(x)) },
  'phy-19-p2': { from: '19c976227f8984', fix: formula((x) => 3 / x) },
  'phy-19-p5': { from: '3291f2769dad7', fix: modelCurve(maxwell(400, 1), maxwell(600, 0.68)) },
  'phy-19-q13': { from: 'd1279da3729c', fix: formula((x) => 2 / x, (x) => 4 / x) },
  'phy-19-q20': { from: 'dd395f9312f69', fix: formula((x) => 4 / x) },
  'phy-20-p4': { from: 'c9119873a8e76', fix: formula((x) => 4 / x, (x) => 4 * x ** (-5 / 3)) },
  'phy-20-q20': { from: 'd23320414e82b', fix: formula((x) => 4 / x) },
  'phy-21-q21': { from: '172817b92325b8', fix: smoothAll },
  'phy-22-q20': { from: '549fc76d35d9e', fix: smoothAll },
  'phy-23-q19': { from: '180d85a2bca9aa', fix: formula((a) => (10 * a) / (a - 10)) },
  'phy-23-q21': { from: '13a5802f50e79e', fix: smoothAll },
  'phy-24-q19': { from: '155fdefbd5c51a', fix: formula((x) => 1.2 / x) },
  'phy-25-q19': { from: '14490b2c14a4f3', fix: formula((x) => 1 / x ** 2) },
  'phy-26-q20': { from: 'd0bd9fc3e73ee', fix: formula((x) => 1 / x) },
  'phy-26-q21': { from: '105a79a80c0974', fix: smoothAll },
  'phy-27-p5': { from: 'b88b5aad52c4b', fix: smoothAll },
  'phy-27-p6': { from: '2c7c6f421e091', fix: smoothAll },
  'phy-27-q20': { from: 'd7638f12fd565', fix: smoothAll },
  'phy-27-q21': { from: '7fa961ba00fb3', fix: smoothAll },
  'phy-28-q19': { from: '1ca9dc5395eabb', fix: formula((x) => 1 / x) },
  'phy-30-q19': { from: '1094d7e2d27c0a', fix: smoothAll },
  'phy-30-q20': { from: '6aec686e01b7d', fix: smoothAll },
  'phy-31-p4': { from: 'ae8a1ca6f63b9', fix: smoothAll },
  'phy-31-p5': { from: 'c1e3668e8879d', fix: smoothAll },
  'phy-31-q20': { from: '11ef907d7afc75', fix: smoothAll },
  'phy-31-q21': { from: '16ab808906a313', fix: smoothAll },
  'phy-32-p4': { from: '1b263a5cccdb35', fix: smoothAll },
  'phy-32-q11': { from: '141ccb47bc4037', fix: smoothAll },
  'phy-32-q20': { from: 'adaad01aee349', fix: smoothAll },
  'chm-01-q21': { from: 'f25680adfd8d0', fix: smoothAll },
  'chm-02-q20': { from: '62b0d5edb089d', fix: smoothAll },
  'chm-03-p5': { from: '1d7f037fb5451f', fix: smoothAll },
  'chm-03-q12': { from: '6538040639a3a', fix: smoothAll },
  'chm-11-p4': { from: '2c7b04b61f56a', fix: smoothAll },
  'chm-11-q09': { from: '1b253b9150e5fd', fix: smoothAll },
  'chm-11-q19': { from: 'b75868a303c40', fix: smoothAll },
  'chm-14-p2': { from: 'f1abc766ca0f3', fix: smoothAll },
  'chm-14-q05': { from: '89a52c9dfd08b', fix: smoothAll },
  'chm-14-q19': { from: '2c46bf64b218', fix: smoothAll },
  'chm-15-p1': { from: '182f0c8280901', fix: formula((x) => 6 / x) },
  'chm-15-p6': { from: '15a1fbf0289924', fix: smoothAll },
  'chm-15-q10': { from: '35adb02a3f1e6', fix: smoothAll },
  'chm-15-q19': { from: '1c31fb4879b85', fix: smoothAll },
  'chm-17-p3': { from: '2f6c6c5a39b01', fix: smoothAll },
  'chm-17-q09': { from: '5cff1fab15f94', fix: smoothAll },
  'chm-17-q19': { from: '126b0dd454b88f', fix: smoothAll },
  'chm-17-q20': { from: '74a86efdda38d', fix: smoothAll },
  'chm-18-p3': { from: '794935f64de3e', fix: smoothAll },
  'chm-18-q10': { from: 'a406d379463af', fix: smoothAll },
  'chm-18-q19': { from: 'e2f4c7f014470', fix: smoothAll },
  'chm-19-p6': { from: '1f5817bbf9773c', fix: smoothAll },
  'chm-19-q11': { from: 'b37921baffb96', fix: smoothAll },
  'chm-22-p1': { from: '157ece26278342', fix: smoothAll },
  'chm-22-p5': { from: 'f2cc6be674bac', fix: smoothAll },
  'chm-22-q19': { from: '1554e2edb7e443', fix: smoothAll },
  'chm-22-q20': { from: '15f6487bca337b', fix: smoothAll },
  'chm-23-p1': { from: 'f12e82c54e418', fix: smoothAll },
  'chm-23-p6': { from: '6e83a445a338', fix: smoothAll },
  'chm-23-q10': { from: '1dc71000e9b713', fix: smoothAll },
  'chm-23-q19': { from: '19818134f1724c', fix: smoothAll },
  'chm-23-q20': { from: '35723214d5a75', fix: smoothAll },
  'chm-24-p2': { from: '14d2437e65f84', fix: smoothAll },
  'chm-24-q19': { from: 'bde6e5b7248fb', fix: smoothAll },
  'chm-24-q20': { from: '194284384596a9', fix: smoothAll },
  'chm-32-p6': { from: '1b685727ad021', fix: smoothAll },
  'chm-32-q21': { from: 'ce62143a65d84', fix: smoothAll },

})

export const clarityHelpers = Object.freeze({ smoothAll })
