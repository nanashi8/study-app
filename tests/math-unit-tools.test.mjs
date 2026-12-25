// 数学の単元ページ「①学ぶこと」の道具箱（requests/2026-12-10-math-learn-article.json）。
//   数   … 全45単元で、道具が3つ以上（単元の図・確かめの道具・つながる歴史の話の図）。
//   道具 … 足した道具（src/data/math-unit-tools.js）は、操作のすべての値の組み合わせで、図が描け（SVG を文字にして確かめる）、
//           関係の式と分かることの文が出て、図に置いた値（data-tool-…）が計算と合う。
//   数値 … 解の個数・円周角・方べき・さいころ・標本・平均などを、別の求め方で確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { MATH_UNITS } from '../src/data/math.js'
import { chaptersForUnit } from '../src/data/math-history.js'
import { introForUnit } from '../src/data/math-intros.js'
import {
  CYCLIC_POINTS, MATH_UNIT_TOOLS, SAMPLE_TRUE_RATE, angleAt, chordThrough, commuteSummary, complexRoots, cyclicAngles,
  diceCounts, discriminantOf, extraToolsForUnit, gridDistance, lineMeet, onCircle, quadRoots, rateOfSquare, sampleRates, toolboxForUnit,
} from '../src/data/math-unit-tools.js'

// 図の部品は JSX なので、vite で読み込む。
let vite
let MathUnitToolVisual
let MATH_UNIT_TOOL_SCENES
before(async () => {
  vite = await createServer({ configFile: false, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true } })
  ;({ MathUnitToolVisual, MATH_UNIT_TOOL_SCENES } = await vite.ssrLoadModule('/src/components/MathUnitTools.jsx'))
})
after(async () => {
  await vite?.close()
})

const valuesOf = (control) => (control.type === 'options'
  ? control.options.map((option) => option.value)
  : Array.from({ length: Math.round((control.max - control.min) / control.step) + 1 }, (_, k) => Number((control.min + k * control.step).toFixed(6))))
const combos = (tool) => tool.controls.reduce((list, control) => list.flatMap((values) => valuesOf(control).map((value) => ({ ...values, [control.id]: value }))), [{}])
const attr = (html, name) => html.match(new RegExp(`${name}="([^"]*)"`))?.[1]

test('全45単元で、道具箱に手で動かす道具が3つ以上ある', () => {
  for (const unit of MATH_UNITS) {
    const tools = toolboxForUnit(unit.id, introForUnit(unit.id), chaptersForUnit(unit.id))
    assert.ok(tools.length >= 3, `${unit.id}: 道具が${tools.length}つしかない`)
    assert.equal(tools[0].source, 'intro', `${unit.id}: 最初が単元の図でない`)
    assert.equal(new Set(tools.map((tool) => tool.key)).size, tools.length, `${unit.id}: 同じ道具が2回ある`)
    for (const tool of tools) {
      assert.ok(tool.title && tool.instruction && tool.controls.length > 0, `${unit.id}: ${tool.key} に題・案内・操作がない`)
    }
  }
})

test('足した道具は16個で、どれも図があり、単元と結びついている', () => {
  assert.equal(MATH_UNIT_TOOLS.length, 16)
  assert.equal(new Set(MATH_UNIT_TOOLS.map((tool) => tool.id)).size, 16)
  for (const tool of MATH_UNIT_TOOLS) {
    assert.ok(MATH_UNIT_TOOL_SCENES[tool.scene], `${tool.id}: 図 ${tool.scene} がない`)
    assert.ok(MATH_UNITS.some((unit) => unit.id === tool.unit), `${tool.id}: 単元 ${tool.unit} がない`)
    assert.ok(extraToolsForUnit(tool.unit).includes(tool))
  }
})

test('足した道具は、操作のすべての値の組み合わせで図・式・文が出る', () => {
  let count = 0
  for (const tool of MATH_UNIT_TOOLS) {
    for (const values of combos(tool)) {
      const html = renderToStaticMarkup(createElement(MathUnitToolVisual, { tool, values, color: '#047857', label: tool.question }))
      assert.match(html, /^<svg/, `${tool.id} ${JSON.stringify(values)}: 図が描けない`)
      assert.ok(!/NaN|undefined|Infinity/.test(html), `${tool.id} ${JSON.stringify(values)}: 図に NaN などがある`)
      const formula = tool.formula(values)
      const insight = tool.insight(values)
      assert.ok(formula && !/NaN|undefined|Infinity/.test(formula), `${tool.id} ${JSON.stringify(values)}: 式がおかしい「${formula}」`)
      assert.ok(insight && !/NaN|undefined|Infinity/.test(insight), `${tool.id} ${JSON.stringify(values)}: 文がおかしい「${insight}」`)
      count += 1
    }
  }
  assert.equal(count, 291, `確かめた組み合わせの数がちがう（${count}）。道具や操作を変えたら数え直す`)
})

test('一次方程式・連立方程式・二次方程式の道具は、解を正しく示す', () => {
  const eq = MATH_UNIT_TOOLS.find((tool) => tool.id === 'tool-eq-check')
  for (const x of [0, 1, 2, 3, 4, 5, 6]) {
    const html = renderToStaticMarkup(createElement(MathUnitToolVisual, { tool: eq, values: { x }, color: '#047857', label: '' }))
    assert.equal(attr(html, 'data-tool-eq-match'), x === 3 ? 'yes' : 'no')
  }
  // y＝x＋1 と y＝mx＋k の交点を、代入して確かめる。
  for (const m of [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2]) {
    for (const k of [-2, -1, 0, 1, 2, 3, 4]) {
      const meet = lineMeet(m, k)
      if (m === 1) assert.equal(meet.kind, k === 1 ? 'many' : 'none')
      else {
        assert.equal(meet.kind, 'one')
        assert.ok(Math.abs(meet.y - (meet.x + 1)) < 1e-9 && Math.abs(meet.y - (m * meet.x + k)) < 1e-9)
      }
    }
  }
  // x²＋2x＋c＝0 の解は代入して0、解の個数は判別式の符号どおり。
  for (let c = -3; c <= 3; c += 1) {
    const roots = quadRoots(c)
    for (const r of roots) assert.ok(Math.abs(r * r + 2 * r + c) < 1e-9)
    assert.equal(roots.length, discriminantOf(c) > 0 ? 2 : discriminantOf(c) === 0 ? 1 : 0)
  }
  // x²−2x＋c＝0 の解は、複素数で代入して0になる。
  for (let c = -3; c <= 5; c += 1) {
    for (const [re, im] of complexRoots(c)) {
      const realPart = re * re - im * im - 2 * re + c
      const imagPart = 2 * re * im - 2 * im
      assert.ok(Math.abs(realPart) < 1e-9 && Math.abs(imagPart) < 1e-9, `c=${c}`)
    }
  }
})

test('図形の道具：円に内接する四角形・方べき・2点の距離は、座標で測った値と合う', () => {
  for (let t = 60; t <= 170; t += 10) {
    const P = onCircle
    const A = angleAt(P(t), P(CYCLIC_POINTS.A), P(CYCLIC_POINTS.B))
    const C = angleAt(P(CYCLIC_POINTS.B), P(CYCLIC_POINTS.C), P(t))
    const expected = cyclicAngles(t)
    assert.ok(Math.abs(A - expected.A) < 1e-6 && Math.abs(C - expected.C) < 1e-6, `t=${t}`)
    assert.equal(expected.A + expected.C, 180)
  }
  for (let theta = 0; theta <= 165; theta += 15) {
    const { PA, PB } = chordThrough(theta)
    assert.ok(Math.abs(PA * PB - 21) < 1e-9, `θ=${theta}`)
  }
  assert.equal(gridDistance(3, 4), 5)
  assert.equal(gridDistance(6, 8), 10)
})

test('データの道具：さいころは回数が多いほど6分の1に近く、標本は大きいほどぶれが小さく、外れた値は中央値を動かさない', () => {
  const gap = (n) => Math.max(...diceCounts(n).map((count) => Math.abs(count / n - 1 / 6)))
  assert.equal(diceCounts(6000).reduce((a, b) => a + b, 0), 6000)
  assert.ok(gap(6000) < gap(600) && gap(600) < gap(60), 'さいころの差が回数とともに小さくならない')
  const spread = (n) => { const rates = sampleRates(n); return Math.max(...rates) - Math.min(...rates) }
  assert.ok(spread(160) < spread(40) && spread(40) < spread(10), '標本のぶれが小さくならない')
  for (const n of [10, 40, 160]) {
    const mean = sampleRates(n).reduce((a, b) => a + b, 0) / 20
    assert.ok(Math.abs(mean - SAMPLE_TRUE_RATE) < 0.05, `標本 ${n}: 平均が0.4から離れすぎ`)
  }
  const base = commuteSummary(20)
  for (let x = 20; x <= 90; x += 10) {
    const s = commuteSummary(x)
    assert.deepEqual([s.q1, s.median, s.q3], [base.q1, base.median, base.q3])
    assert.equal(s.max, x)
  }
  assert.ok(commuteSummary(90).mean > commuteSummary(20).mean)
})

test('関数の道具：y＝x² の変化の割合は左はし＋右はし', () => {
  for (let p = -3; p <= 2; p += 1) for (const h of [1, 2]) assert.equal(rateOfSquare(p, p + h), 2 * p + h)
})
