// 数学で選んで解く画面3つ（入試演習・例題・入試の計算）の選択肢は、画面下部の動かない欄に出す
// （requests/2026-12-25-math-choices-bottom.json）。
// 中身は全1,260問の全段をデータで確かめ、画面は375pxの Chromium で、選択肢がいちばん場所をとる代表だけを開く。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { MATH_PROBLEMS } from '../src/data/math.js'
import { MATH_EXAM_PROBLEMS } from '../src/data/math-exam.js'
import { mathGuidedWork } from '../src/data/math-guided-work.js'
import { mathExamWork } from '../src/data/math-exam-work.js'
import { MATH_CALC_PROBLEMS } from '../src/data/math-calc.js'
import { fillLineIndexes } from '../src/lib/mathWork.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const WIDTH = 375
const HEIGHT = 740
const GUIDED = Object.entries(MATH_PROBLEMS).flatMap(([unitId, list]) => list.map((problem) => ({ unitId, id: problem.id, lines: mathGuidedWork(problem.id) })))
const EXAM = MATH_EXAM_PROBLEMS.map((problem) => ({ id: problem.id, lines: mathExamWork(problem.id) }))

let vite
let browser
let page
let base
let Work
let Moves

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-math-choices-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  Work = await vite.ssrLoadModule('/src/components/MathWork.jsx')
  Moves = await vite.ssrLoadModule('/src/components/MathCalcMoves.jsx')
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const found = performance.getEntriesByType('resource').map((entry) => entry.name).find((name) => new URL(name).pathname === '/src/store/useStore.js')
    window.__choicesTest = { store: (await import(found)).useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

const markup = (component, props) => renderToStaticMarkup(React.createElement(component, props))
const count = (html, pattern) => (html.match(pattern) ?? []).length

// ── choices-at-bottom ──
test('全1,260問の全段で、選択肢は下部の欄に全部あり、本文には1つもない', () => {
  assert.equal(GUIDED.length + EXAM.length + MATH_CALC_PROBLEMS.length, 1054 + 206) // 2026-12-26、入試演習に206問（requests/2026-12-25-math-exam-expand.json）
  const failures = []
  for (const { id, lines } of [...GUIDED, ...EXAM]) {
    const state = {}
    for (const index of fillLineIndexes(lines)) {
      const controls = markup(Work.MathWorkControls, { problemId: id, lines, state })
      const body = markup(Work.MathWorkSteps, { problemId: id, lines, state })
      const line = lines[index]
      if (!controls.includes(`data-math-work-controls="${index}"`)) failures.push(`${id} 行${index + 1}: 下部の欄がいまの行でない`)
      if (count(controls, /data-math-work-tile="/g) !== line.tiles.length) failures.push(`${id} 行${index + 1}: タイルがそろっていない`)
      if (count(controls, /data-math-work-slot="/g) !== line.blanks.length) failures.push(`${id} 行${index + 1}: 空所がそろっていない`)
      if (!/data-math-work-hint-button/.test(controls)) failures.push(`${id} 行${index + 1}: ヒントがない`)
      if (!body.includes(`data-math-work-current="${index}"`) || /<button/.test(body)) failures.push(`${id} 行${index + 1}: 本文にいまの行がない、または選択肢が残っている`)
      state[index] = { placed: line.blanks.map((_, slot) => line.tiles.findIndex((tile) => tile.blank === slot)), solved: true }
    }
  }
  for (const problem of MATH_CALC_PROBLEMS) {
    problem.steps.forEach((item, step) => {
      const state = { step, misses: {}, gaveUp: false }
      const choices = markup(Moves.MathCalcChoices, { problem, state })
      const body = markup(Moves.MathCalcMoves, { problem, state })
      if (count(choices, /data-math-calc-choice="/g) !== item.wrong.length + 1) failures.push(`${problem.id} 段${step + 1}: 候補がそろっていない`)
      if (!body.includes(`data-math-calc-current="${step}"`) || /<button/.test(body)) failures.push(`${problem.id} 段${step + 1}: 本文に候補が残っている`)
    })
  }
  assert.deepEqual(failures, [])
  // 3つの画面とも、送る本文の外（下部の動かない欄）に置く。
  for (const [file, tag] of [['MathExamSolve', '<MathWorkControls'], ['MathSolve', '<MathWorkControls'], ['MathCalcSolve', '<MathCalcChoices']]) {
    const source = read(`src/screens/${file}.jsx`)
    assert.ok(source.indexOf(tag) > source.indexOf('shrink-0 border-t border-violet-100'), `${file}: 選択肢が下部の欄にない`)
  }
})

const settle = () => page.waitForTimeout(120)
// 行が進んだ直後のひと押しは、二度押しとして受けない（MathWork.jsx の ADVANCE_GUARD_MS）。
const advance = () => page.waitForTimeout(400)

async function open(screen, params, selector) {
  await page.evaluate(() => window.__choicesTest.store.getState().navigate('mathMap', {}))
  await settle()
  await page.evaluate(([name, args]) => window.__choicesTest.store.getState().navigate(name, args), [screen, params])
  await page.waitForSelector(selector, { timeout: 30_000 })
  await settle()
}

const openWork = (kind, problem) => (kind === 'exam'
  ? open('mathExamSolve', { ids: [problem.id], preserveOrder: true, title: '確かめ' }, `[data-math-exam-question="${problem.id}"]`)
  : open('mathSolve', { unitId: problem.unitId, problemIds: [problem.id], title: '確かめ' }, `[data-math-guided="${problem.id}"]`))

/** 下部の欄の位置・本文の高さ・横のはみ出し・押せない選択肢。 */
const layout = (controls, choice) => page.evaluate(([controlsSel, choiceSel, width]) => {
  const panel = document.querySelector(controlsSel)
  const box = panel.getBoundingClientRect()
  let body = panel.parentElement
  while (!body.previousElementSibling?.classList.contains('overflow-y-auto')) body = body.parentElement
  body = body.previousElementSibling
  const unreachable = []
  for (const element of document.querySelectorAll(choiceSel)) {
    element.scrollIntoView({ block: 'nearest' })
    const rect = element.getBoundingClientRect()
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
    if (rect.left < 0 || rect.right > width || !hit || !(hit === element || element.contains(hit))) unreachable.push(element.textContent.slice(0, 30))
  }
  return { top: box.top, bottom: box.bottom, right: box.right, bodyHeight: body.clientHeight, unreachable }
}, [controls, choice, WIDTH])

const scrollBody = (selector, where) => page.evaluate(([sel, to]) => {
  const body = document.querySelector(sel).closest('.overflow-y-auto')
  body.scrollTop = to === 'top' ? 0 : body.scrollHeight
}, [selector, where])

const inBody = (selector) => page.evaluate((sel) => {
  const element = document.querySelector(sel)
  const box = element.getBoundingClientRect()
  const body = element.closest('.overflow-y-auto').getBoundingClientRect()
  return box.bottom > body.top && box.bottom <= body.bottom + 1
}, selector)

test('本文を上下に送っても選択肢は動かず、入れる・まちがえる・進むたびに、いまの行が本文に見える', async () => {
  for (const [kind, id] of [['exam', 'mx-realexpr-05'], ['guided', GUIDED[0].id]]) {
    const problem = (kind === 'exam' ? EXAM : GUIDED).find((item) => item.id === id)
    await openWork(kind, problem)
    const panel = '[data-math-work-controls]'
    await scrollBody('[data-math-work]', 'top')
    const top = (await layout(panel, '[data-math-work-tile]')).top
    await scrollBody('[data-math-work]', 'bottom')
    assert.equal((await layout(panel, '[data-math-work-tile]')).top, top, `${id}: 本文を送ると選択肢が動く`)
    await scrollBody('[data-math-work]', 'top')

    const fills = fillLineIndexes(problem.lines)
    for (const [at, index] of fills.entries()) {
      const line = problem.lines[index]
      if (at === 0) {
        // 1行目：まちがいのタイルを入れる → ボタンを押さなくても説明が本文の見える所に出る
        const wrong = line.tiles.findIndex((tile) => tile.blank === null)
        const rest = line.blanks.slice(1).map((_, slot) => line.tiles.findIndex((tile) => tile.blank === slot + 1))
        for (const tile of [wrong, ...rest]) await page.locator(`[data-math-work-tile="${tile}"]`).click()
        await page.waitForTimeout(500)
        assert.ok(await inBody('[data-math-work-wrong]'), `${id}: まちがいの説明が見えない`)
        // 外さなくても、正しいタイルを押せば×の空所に入って次の行へ進む
        await page.locator(`[data-math-work-tile="${line.tiles.findIndex((tile) => tile.blank === 0)}"]`).click()
      } else {
        await page.waitForTimeout(500)
        assert.ok(await inBody('[data-math-work-current]'), `${id}: ${at + 1}行目が見えない`)
        for (const slot of line.blanks.keys()) await page.locator(`[data-math-work-tile="${line.tiles.findIndex((tile) => tile.blank === slot)}"]`).click()
      }
      await advance()
    }
    assert.equal(await page.locator(panel).count(), 0, `${id}: 解き終わりに選択肢が残っている`)
    assert.equal(await page.locator('[data-math-work-reviews]').count(), 1)
  }
})

// ── auto-advance（requests/2026-12-25-math-auto-check.json）──
test('タイルを二度押ししても、進んだ先の行には答えが入らない', async () => {
  const problem = EXAM.find((item) => item.id === 'mx-realexpr-05')
  await openWork('exam', problem)
  const [first, second] = fillLineIndexes(problem.lines)
  const line = problem.lines[first]
  assert.equal(line.blanks.length, 1)
  // 同じ場所を続けて押す（2回目は、次の行のタイルが出たあとに届く）。
  const pressed = await page.evaluate(async ([tile, next]) => {
    const element = document.querySelector(`[data-math-work-tile="${tile}"]`)
    element.click()
    while (!document.querySelector(`[data-math-work-controls="${next}"]`)) await new Promise((resolve) => { setTimeout(resolve, 5) })
    const after = document.querySelector('[data-math-work-tile]')
    after.click()
    return Boolean(after)
  }, [line.tiles.findIndex((tile) => tile.blank === 0), second])
  assert.equal(pressed, true)
  await advance()
  assert.equal(await page.locator(`[data-math-work-controls="${second}"]`).count(), 1, '二度押しで次の行まで進んだ')
  assert.equal(await page.locator('[data-math-work-wrong]').count(), 0, '二度押しで次の行をまちがえた')
  // 少したてば、次の行のタイルを押せる。
  const right = problem.lines[second].tiles.findIndex((tile) => tile.blank === 0)
  await page.locator(`[data-math-work-tile="${right}"]`).click()
  await settle()
  assert.equal(await page.locator(`[data-math-work-controls="${second}"] [data-math-work-tile="${right}"]:not([disabled])`).count(), 0)
})

// ── unknown-with-choices（requests/2026-12-25-math-unknown-inline.json）──
test('全1,260問の全段で、「わからない」は選択肢と同じ並びにあり、だけの段を作るのはタイルで行がいっぱいのときだけ', async () => {
  // 3つの画面とも、選択肢の部品に「わからない」を渡す（下に別の段を作らない）。
  for (const file of ['MathExamSolve', 'MathSolve', 'MathCalcSolve']) assert.match(read(`src/screens/${file}.jsx`), /unknown=\{\(?\s*<MathUnknownButton/, file)
  const unknown = React.createElement(Work.MathUnknownButton, { 'data-unknown': true })
  const panels = []
  for (const { id, lines } of [...GUIDED, ...EXAM]) {
    const state = {}
    for (const index of fillLineIndexes(lines)) {
      panels.push({ id: `${id} 行${index + 1}`, kind: 'work', html: markup(Work.MathWorkControls, { problemId: id, lines, state, unknown }) })
      state[index] = { solved: true }
    }
  }
  for (const problem of MATH_CALC_PROBLEMS) problem.steps.forEach((_, step) => panels.push({ id: `${problem.id} 段${step + 1}`, kind: 'calc', html: markup(Moves.MathCalcChoices, { problem, state: { step, misses: {}, gaveUp: false }, unknown }) }))
  await openWork('exam', EXAM[0])
  const totals = { work: 0, workBeside: 0, calc: 0, calcBeside: 0 }
  const failures = []
  for (let at = 0; at < panels.length; at += 200) {
    const rows = await page.evaluate((list) => {
      const host = document.createElement('div')
      // 画面の下の欄と同じ幅（左右の余白 12px ずつ）。
      host.style.cssText = 'position:fixed;left:0;top:0;width:375px;visibility:hidden'
      host.innerHTML = list.map((item) => `<div style="padding:0 12px">${item.html}</div>`).join('')
      document.body.append(host)
      const result = [...host.children].map((panel) => {
        const choices = [...panel.querySelectorAll('[data-math-work-tile],[data-math-calc-choice]')].map((element) => element.getBoundingClientRect())
        const own = panel.querySelector('[data-unknown]').getBoundingClientRect()
        const last = choices.at(-1)
        const middle = (own.top + own.bottom) / 2
        const beside = last.top <= middle && last.bottom >= middle
        // 横に置ける幅（すき間 8px）が残っているのに折り返していたら失敗。
        const area = panel.querySelector('[data-unknown]').parentElement.getBoundingClientRect()
        return { beside, room: area.right - 2 - last.right - 8 >= own.width, right: Math.max(own.right, ...choices.map((box) => box.right)), height: own.height }
      })
      host.remove()
      return result
    }, panels.slice(at, at + 200))
    rows.forEach((row, offset) => {
      const { id, kind } = panels[at + offset]
      totals[kind] += 1
      if (row.beside) totals[`${kind}Beside`] += 1
      if (!row.beside && (kind === 'calc' || row.room)) failures.push(`${id}: 「わからない」だけの段がある`)
      if (row.right > 363.5) failures.push(`${id}: 右へはみ出し ${row.right}`)
      if (row.height < 44) failures.push(`${id}: 「わからない」が ${row.height}px しかない`)
    })
  }
  console.log(`「わからない」が選択肢の横に並ぶ：タイルの行 ${totals.workBeside}/${totals.work}・次の一手の段 ${totals.calcBeside}/${totals.calc}`)
  assert.deepEqual(failures, [])
})

// ── choices-fit ──
test('選択肢がいちばん場所をとる問題でも、横にはみ出さず、本文が200px以上残り、全部の選択肢を押せる', async () => {
  const plain = (text) => String(text).replace(/\\(text|dfrac|frac|sqrt|times|quad|triangle|angle)/g, '').length
  const first = (problem) => problem.lines[fillLineIndexes(problem.lines)[0]]
  const measures = [
    (line) => line.tiles.reduce((sum, tile) => sum + plain(tile.label), 0),
    (line) => Math.max(...line.tiles.map((tile) => plain(tile.label))),
    (line) => line.tiles.length * 100 + line.blanks.length,
  ]
  for (const [kind, problems] of [['exam', EXAM], ['guided', GUIDED]]) {
    for (const measure of measures) {
      // どの行でも起こりうるので、全行でいちばん大きい問題を選び、その行まで正しく埋めて進める。
      const worst = problems.flatMap((problem) => fillLineIndexes(problem.lines).map((index) => ({ problem, index, size: measure(problem.lines[index]) }))).sort((a, b) => b.size - a.size)[0]
      await openWork(kind, worst.problem)
      for (const index of fillLineIndexes(worst.problem.lines).filter((item) => item < worst.index)) {
        const line = worst.problem.lines[index]
        for (const slot of line.blanks.keys()) await page.locator(`[data-math-work-tile="${line.tiles.findIndex((tile) => tile.blank === slot)}"]`).click()
        await advance()
      }
      const seen = await layout('[data-math-work-controls]', '[data-math-work-tile]')
      assert.deepEqual(seen.unreachable, [], `${worst.problem.id} 行${worst.index + 1}`)
      assert.ok(seen.right <= WIDTH && seen.bottom <= HEIGHT, `${worst.problem.id}: はみ出し ${JSON.stringify(seen)}`)
      assert.ok(seen.bodyHeight >= 200, `${worst.problem.id}: 本文が ${seen.bodyHeight}px しか残らない`)
      assert.ok(first(worst.problem))
    }
  }
  const longest = MATH_CALC_PROBLEMS.flatMap((problem) => problem.steps.map((item, step) => ({ problem, step, size: [item.pick ?? item.move, ...item.wrong.map((wrong) => wrong.label)].reduce((sum, label) => sum + plain(label), 0) }))).sort((a, b) => b.size - a.size)[0]
  await open('mathCalcSolve', { ids: [longest.problem.id], preserveOrder: true, title: '確かめ' }, `[data-math-calc-question="${longest.problem.id}"]`)
  for (let step = 0; step < longest.step; step += 1) {
    await page.locator('[data-math-calc-choice="ok"]').click()
    await settle()
  }
  const seen = await layout('[data-math-calc-choices]', '[data-math-calc-choice]')
  assert.deepEqual(seen.unreachable, [], longest.problem.id)
  assert.ok(seen.bodyHeight >= 200, `${longest.problem.id}: 本文が ${seen.bodyHeight}px しか残らない`)
})
