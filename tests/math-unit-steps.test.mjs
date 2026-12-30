// 数学の単元を3段（①この単元で学ぶこと ②例題 ③問題演習）で進める画面の確認
// （依頼台帳 requests/2026-12-08-math-unit-three-steps.json）。375px の幅の Chromium で動かし、次を確かめる。
//   トップ   … ポータルの「数学アプリ」から学習マップが開き、全45単元が分野ごとに3段の進み具合つきで並ぶ。
//              歴史のコース・入試の総合演習・自作カード・内訳の入口は消えずに、単元の一覧のあとの「通して学ぶ」にある。
//              学年別の単元一覧も、全45単元が3段の進み具合つきで単元ページへ行く。
//   単元     … 全45単元のページに3段のタブがあり、初めて開くと①から。
//              ①で最初から見えるのは「生まれたきっかけ」「役に立つところ」と閉じた1行だけ。1行を開くと、歴史の話への入口と
//              道具（3つ以上。どの道具も操作すると図と関係が変わり、はじめの値にもどせる）が全部使える
//              （2026-12-30、requests/2026-12-30-math-learn-origin-use.json）。②へ進むと①が「読んだ」になる。
//              ②は単元の考え方・用語集と例題すべて（例題ごとの用語）、③は基礎→標準の順（どちらも4問以上）。下のボタンで次の段・例題・演習へ進む。
//   例題     … 全274問で、解く前に「この例題の用語」（例題に出てくる用語すべて）と「考え方」（着眼点・公式）が、
//              計算の経過より上に出る。やめると単元ページの②へ戻る。
//   演習     … ③の「基礎から順に解く」は基礎1→…→最後の標準の順に出題し、全566問に「基礎 n/全数」「標準 n/全数」の段と
//              計算の経過・行の考え方がある（データで全問、画面は単元ごとの代表）。2026-12-26 に入試をもとにした206問を足した
//              （requests/2026-12-25-math-exam-expand.json）。
//   幅       … 開いたどの画面も、375px の幅で横にはみ出さない。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { MATH_PROBLEMS, MATH_UNITS } from '../src/data/math.js'
import { chaptersForUnit } from '../src/data/math-history.js'
import { introForUnit } from '../src/data/math-intros.js'
import { mathGuidedWork } from '../src/data/math-guided-work.js'
import { MATH_EXAM_PROBLEMS } from '../src/data/math-exam.js'
import { mathExamWork } from '../src/data/math-exam-work.js'
import { mathUnitGuide, mathUnitTermsForProblem } from '../src/data/math-unit-guide.js'
import { mathUnitArticle } from '../src/data/math-unit-articles.js'
import { toolboxForUnit } from '../src/data/math-unit-tools.js'
import { mathPracticeProblems, mathPracticeStage } from '../src/lib/mathUnitSteps.js'
import { longestText, longestUnbreakable, representatives } from './representatives.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const WIDTH = 375
const HEIGHT = 740

let vite
let browser
let page
let base
const overflow = []

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

const settle = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))

async function boot() {
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    if (window.__mathTest) return
    const moduleUrl = (path) => performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    window.__mathTest = { store: useStore }
  })
}

const current = () => page.evaluate(() => {
  const state = window.__mathTest.store.getState()
  return { screen: state.screen, params: JSON.parse(JSON.stringify(state.params ?? {})) }
})

async function waitScreen(screen) {
  await page.waitForFunction((name) => {
    const main = document.querySelector('.study-app-content')
    return window.__mathTest?.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]')
  }, screen, { timeout: 30_000 })
  await settle()
}

async function open(screen, params = {}) {
  await page.evaluate(([name, screenParams]) => {
    const state = window.__mathTest.store.getState()
    state.closeSpeechSettings()
    state.navigate(name, screenParams)
  }, [screen, params])
  await waitScreen(screen)
}

// 375px の幅で横にはみ出す要素（横に送る欄の中は除く）。
async function checkWidth(where) {
  const problems = await page.evaluate((label) => {
    const width = window.innerWidth
    const found = []
    if (document.documentElement.scrollWidth > width + 1) found.push(`${label}: ページが横に${document.documentElement.scrollWidth - width}px はみ出す`)
    const main = document.querySelector('.study-app-content')
    const inScroller = (element) => {
      for (let node = element.parentElement; node && node !== main; node = node.parentElement) {
        if (['auto', 'scroll', 'hidden', 'clip'].includes(getComputedStyle(node).overflowX)) return true
      }
      return false
    }
    for (const element of main.querySelectorAll('*')) {
      const rect = element.getBoundingClientRect()
      if (!rect.width || !rect.height) continue
      if ((rect.right > width + 1 || rect.left < -1) && !inScroller(element)) {
        found.push(`${label}: <${element.tagName.toLowerCase()}>「${(element.textContent ?? '').trim().slice(0, 16)}」が横にはみ出す（${Math.round(rect.left)}〜${Math.round(rect.right)}px）`)
        if (found.length >= 3) break
      }
    }
    return found
  }, where)
  overflow.push(...problems)
}

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    // 動かしている開発サーバーの依存の置き場を書き換えない。
    cacheDir: 'node_modules/.vite-math-unit-test',
    // 画面の依存を最初に見つけておく（途中で見つけるとページを読み直し、開いた画面が入口へ戻る）。
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  })
  // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await boot()
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

test('ポータルの「数学アプリ」から学習マップが開き、全45単元が3段の進み具合つきで並び、ほかの入口は単元の一覧のあとの「通して学ぶ」にある', async () => {
  await page.evaluate(() => window.__mathTest.store.getState().goPortal())
  await waitScreen('portal')
  await page.getByText('数学アプリ', { exact: true }).click()
  await waitScreen('mathMap')
  const map = await page.evaluate(() => {
    const units = [...document.querySelectorAll('[data-math-map-unit]')]
    const more = document.querySelector('[data-math-map-more]')
    const after = (selector) => {
      const element = document.querySelector(selector)
      return Boolean(element && more && (more.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING))
    }
    const lastUnit = units.at(-1)
    return {
      ids: units.map((element) => element.dataset.mathMapUnit),
      steps: units.map((element) => element.querySelector('[data-math-map-unit-steps]')?.innerText.replace(/\s+/g, '')),
      moreAfterUnits: Boolean(lastUnit && more && (lastUnit.compareDocumentPosition(more) & Node.DOCUMENT_POSITION_FOLLOWING)),
      history: after('[data-math-history-entry]'),
      exam: after('[data-math-exam-entry]'),
      status: after('[data-content-status="math"]'),
      lead: document.querySelector('[data-math-map-steps]')?.innerText ?? '',
    }
  })
  assert.deepEqual([...map.ids].sort(), MATH_UNITS.map((unit) => unit.id).sort())
  for (const [index, unitId] of map.ids.entries()) {
    const examples = MATH_PROBLEMS[unitId].length
    assert.equal(map.steps[index], `①学ぶことまだ②例題0/${examples}③問題演習0/${mathPracticeProblems(unitId).length}`, unitId)
  }
  assert.ok(map.moreAfterUnits, '「通して学ぶ」が単元の一覧のあとにない')
  assert.ok(map.history && map.exam && map.status, '歴史のコース・入試演習・内訳の入口が「通して学ぶ」にない')
  assert.match(map.lead, /①学ぶこと → ②例題 → ③問題演習/)
  await checkWidth('学習マップ')

  await page.locator('[data-math-map-unit="eq1"] button').first().click()
  await waitScreen('mathIntro')
  assert.equal((await current()).params.unitId, 'eq1')

  await open('mathUnits')
  const units = await page.evaluate(() => [...document.querySelectorAll('[data-math-units-unit]')].map((element) => element.dataset.mathUnitsUnit))
  assert.deepEqual([...units].sort(), MATH_UNITS.map((unit) => unit.id).sort())
  await checkWidth('学年別の単元一覧')
  await page.locator('[data-math-units-unit="pn"]').click()
  await waitScreen('mathIntro')
  assert.equal((await current()).params.unitId, 'pn')
})

test('全45単元のページは3段で、①きっかけと役に立つところ、②考え方・用語集と例題、③基礎→標準の演習が並び、下のボタンで先へ進む', async () => {
  const problems = []
  for (const unit of MATH_UNITS) {
    const guide = mathUnitGuide(unit.id)
    const chapters = chaptersForUnit(unit.id)
    await open('mathIntro', { unitId: unit.id })
    const article = mathUnitArticle(unit.id)
    const learn = await page.evaluate(() => {
      const text = (selector) => document.querySelector(selector)?.innerText.trim() ?? ''
      const body = document.querySelector('[data-return-scroll="math-intro"]')
      return {
        step: document.querySelector('[data-math-unit-page]')?.dataset.mathUnitStep,
        tabs: [...document.querySelectorAll('[data-math-unit-step-tab]')].map((element) => element.dataset.mathUnitStepTab),
        when: text('[data-math-unit-when]'),
        born: text('[data-math-unit-born]'),
        point: text('[data-math-unit-point]'),
        uses: [...document.querySelectorAll('[data-math-unit-use]')].map((element) => element.innerText),
        headings: [...body.querySelectorAll('h2, h3, h4')].map((element) => element.innerText.trim()),
        more: document.querySelector('[data-math-unit-more]')?.dataset.mathUnitMore,
        hidden: document.querySelectorAll('[data-math-unit-tool], [data-math-unit-story-open], [data-math-unit-idea]').length,
        next: text('[data-math-unit-next]'),
      }
    })
    if (learn.step !== 'learn') problems.push(`${unit.id}: 初めて開いた段が ${learn.step}`)
    if (learn.tabs.join() !== 'learn,examples,practice') problems.push(`${unit.id}: 段のタブが ${learn.tabs.join()}`)
    for (const key of ['when', 'born', 'point']) if (learn[key] !== article[key]) problems.push(`${unit.id}: ${key} が「${learn[key]}」`)
    if (learn.uses.length !== article.uses.length || !article.uses.every((use, index) => learn.uses[index].includes(use.title) && learn.uses[index].includes(use.text))) problems.push(`${unit.id}: 例が出ていない`)
    if (learn.headings.join() !== '生まれたきっかけ,役に立つところ') problems.push(`${unit.id}: ①の見出しが ${learn.headings.join()}`)
    if (learn.more !== 'closed' || learn.hidden) problems.push(`${unit.id}: 図や話が最初から出ている（${learn.hidden}）`)
    await checkWidth(`${unit.id} ①学ぶこと`)

    // 閉じた1行を開くと、話の入口と道具が全部出る。
    await page.locator('[data-math-unit-more-toggle]').click()
    await settle()
    const opened = await page.evaluate(() => ({
      stories: [...document.querySelectorAll('[data-math-unit-story-open]')].map((element) => element.dataset.mathUnitStoryOpen),
      tools: [...document.querySelectorAll('[data-math-unit-tool]')].map((element) => ({
        key: element.dataset.mathUnitTool,
        figure: Boolean(element.querySelector('[data-math-unit-tool-figure] svg, [data-math-unit-tool-figure] canvas')),
        controls: element.querySelectorAll('fieldset').length,
        relation: Boolean(element.querySelector('[data-math-unit-tool-relation] .katex')),
      })),
    }))
    if (opened.stories.join() !== chapters.map((chapter) => chapter.id).join()) problems.push(`${unit.id}: 話の入口が ${opened.stories.join()}`)
    const toolbox = toolboxForUnit(unit.id, introForUnit(unit.id), chapters)
    if (opened.tools.map((tool) => tool.key).join() !== toolbox.map((tool) => tool.key).join()) {
      problems.push(`${unit.id}: 道具箱が ${opened.tools.map((tool) => tool.key).join()}`)
    }
    if (toolbox.length < 3) problems.push(`${unit.id}: 道具が${toolbox.length}つしかない`)
    for (const [index, tool] of opened.tools.entries()) {
      if (!tool.figure) problems.push(`${unit.id}/${tool.key}: 図がない`)
      if (tool.controls !== toolbox[index]?.controls.length) problems.push(`${unit.id}/${tool.key}: 操作が ${tool.controls}`)
      if (!tool.relation) problems.push(`${unit.id}/${tool.key}: いまの関係の式がない`)
    }
    // どの道具も、操作を1つ動かすと図と関係が変わり、はじめの値にもどせる。
    for (const tool of toolbox) {
      const card = page.locator(`[data-math-unit-tool="${tool.key}"]`)
      // 図は、要素ごとに属性を名前の順に並べた形で比べる（付け直した属性は末尾に回るので、innerHTML のままだと見た目が同じでも変わる）。
      const read = () => card.evaluate((element) => ({
        figure: [...(element.querySelector('[data-math-unit-tool-figure]')?.querySelectorAll('*') ?? [])]
          .map((node) => `${node.tagName}[${[...node.attributes].map((item) => `${item.name}=${item.value}`).sort().join(' ')}]${node.children.length ? '' : node.textContent}`)
          .join('|'),
        relation: element.querySelector('[data-math-unit-tool-relation]')?.innerText ?? '',
      }))
      const before = await read()
      const control = tool.controls[0]
      if (control.type === 'options') {
        const other = control.options.findIndex((option) => String(option.value) !== String(control.initial))
        await card.locator('fieldset').first().locator('button').nth(other).click()
      } else {
        const label = Number(control.initial) >= Number(control.max) ? '前の値' : '次の値'
        await card.locator(`button[aria-label="${control.label}：${label}"]`).click()
      }
      await settle()
      const after = await read()
      if (after.figure === before.figure) problems.push(`${unit.id}/${tool.key}: 操作しても図が変わらない`)
      if (after.relation === before.relation && after.figure === before.figure) problems.push(`${unit.id}/${tool.key}: 操作しても関係が変わらない`)
      const reset = card.locator('[data-math-unit-tool-reset]')
      if (!(await reset.count())) problems.push(`${unit.id}/${tool.key}: はじめの値にもどすボタンがない`)
      else {
        await reset.click()
        await settle()
        if ((await read()).figure !== before.figure) problems.push(`${unit.id}/${tool.key}: はじめの値にもどらない`)
      }
    }
    if (!learn.next.includes('②例題へ進む')) problems.push(`${unit.id}: ①の下のボタンが「${learn.next}」`)
    await checkWidth(`${unit.id} ①の図と話`)

    // ①の下のボタンで②へ。
    await page.locator('[data-math-unit-next]').click()
    await settle()
    const examples = await page.evaluate(() => ({
      step: document.querySelector('[data-math-unit-page]')?.dataset.mathUnitStep,
      read: document.querySelector('[data-math-unit-step-tab="learn"]')?.innerText.includes('読んだ'),
      idea: document.querySelectorAll('[data-math-unit-idea] li').length,
      terms: [...document.querySelectorAll('[data-math-unit-term]')].map((element) => element.dataset.mathUnitTerm),
      rows: [...document.querySelectorAll('[data-math-unit-example]')].map((element) => ({
        id: element.dataset.mathUnitExample,
        chips: element.innerText,
      })),
      next: document.querySelector('[data-math-unit-next]')?.innerText ?? '',
    }))
    if (examples.step !== 'examples') problems.push(`${unit.id}: ①のボタンで ${examples.step} になった`)
    if (!examples.read) problems.push(`${unit.id}: ②へ進んでも①が「読んだ」にならない`)
    if (examples.idea !== guide.idea.length) problems.push(`${unit.id}: 考え方が ${examples.idea}/${guide.idea.length}`)
    if (examples.terms.join() !== guide.terms.map((entry) => entry.term).join()) problems.push(`${unit.id}: 用語集が ${examples.terms.join()}`)
    const unitProblems = MATH_PROBLEMS[unit.id]
    if (examples.rows.map((row) => row.id).join() !== unitProblems.map((problem) => problem.id).join()) problems.push(`${unit.id}: 例題の並びが違う`)
    for (const problem of unitProblems) {
      const row = examples.rows.find((item) => item.id === problem.id)
      for (const entry of mathUnitTermsForProblem(unit.id, problem, mathGuidedWork(problem.id))) {
        if (row && !row.chips.includes(entry.term)) problems.push(`${problem.id}: 例題の行に用語「${entry.term}」がない`)
      }
    }
    if (!examples.next.includes(`例題を順に解く（${unitProblems.length}問）`)) problems.push(`${unit.id}: ②の下のボタンが「${examples.next}」`)
    await checkWidth(`${unit.id} ②例題`)

    await page.locator('[data-math-unit-step-tab="practice"]').click()
    await settle()
    const practice = await page.evaluate(() => ({
      levels: [...document.querySelectorAll('[data-math-unit-practice-level]')].map((section) => ({
        level: section.dataset.mathUnitPracticeLevel,
        ids: [...section.querySelectorAll('[data-math-unit-practice]')].map((element) => element.dataset.mathUnitPractice),
      })),
      next: document.querySelector('[data-math-unit-next]')?.innerText ?? '',
    }))
    const ordered = mathPracticeProblems(unit.id)
    const expectedLevels = [
      { level: 'basic', ids: ordered.filter((problem) => problem.level === 'basic').map((problem) => problem.id) },
      { level: 'standard', ids: ordered.filter((problem) => problem.level !== 'basic').map((problem) => problem.id) },
    ]
    if (JSON.stringify(practice.levels) !== JSON.stringify(expectedLevels)) problems.push(`${unit.id}: ③の並びが ${JSON.stringify(practice.levels)}`)
    if (expectedLevels[0].ids.length < 4 || expectedLevels[1].ids.length < 4) problems.push(`${unit.id}: 基礎・標準が4問ずつない`)
    if (!practice.next.includes(`基礎から順に解く（${mathPracticeProblems(unit.id).length}問）`)) problems.push(`${unit.id}: ③の下のボタンが「${practice.next}」`)
    await checkWidth(`${unit.id} ③問題演習`)
  }
  assert.deepEqual(problems, [])
})

test('例題全274問で、解く前に例題の用語と考え方が計算の経過より上に出て、やめると単元ページの②へ戻る', async () => {
  const problems = []
  let count = 0
  for (const unit of MATH_UNITS) {
    for (const problem of MATH_PROBLEMS[unit.id]) {
      count += 1
      const returnTo = { screen: 'mathIntro', params: { unitId: unit.id, step: 'examples' } }
      await open('mathSolve', { unitId: unit.id, problemIds: [problem.id], returnTo })
      const shown = await page.evaluate(() => {
        const terms = document.querySelector('[data-math-guided-terms]')
        const recall = document.querySelector('[data-math-recall]')
        const work = document.querySelector('[data-math-work]')
        const before = (a, b) => Boolean(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING))
        return {
          id: document.querySelector('[data-math-guided]')?.dataset.mathGuided,
          terms: [...document.querySelectorAll('[data-math-guided-term]')].map((element) => element.dataset.mathGuidedTerm),
          points: recall ? recall.querySelectorAll('li').length : 0,
          order: before(terms, recall) && before(recall, work),
        }
      })
      const expected = mathUnitTermsForProblem(unit.id, problem, mathGuidedWork(problem.id)).map((entry) => entry.term)
      if (shown.id !== problem.id) problems.push(`${problem.id}: 開いた例題が ${shown.id}`)
      if (shown.terms.join() !== expected.join()) problems.push(`${problem.id}: 用語が ${shown.terms.join()}（${expected.join()}）`)
      if (shown.points !== (problem.recall?.points ?? []).length || !shown.points) problems.push(`${problem.id}: 考え方が ${shown.points}`)
      if (!shown.order) problems.push(`${problem.id}: 用語→考え方→計算の経過の順でない`)
      if (count % 25 === 1) await checkWidth(`${problem.id} 例題`)
    }
  }
  assert.equal(count, 274)
  // やめると単元ページの②へ。
  await page.getByRole('button', { name: 'やめる' }).click()
  await waitScreen('mathIntro')
  const back = await page.evaluate(() => document.querySelector('[data-math-unit-page]')?.dataset.mathUnitStep)
  assert.equal(back, 'examples')
  assert.deepEqual(problems, [])
})

test('③の「基礎から順に解く」は基礎→標準の順に出し、全566問に段と計算の経過がある', async () => {
  await open('mathIntro', { unitId: 'eq1', step: 'practice' })
  await page.locator('[data-math-unit-next]').click()
  await waitScreen('mathExamSolve')
  const { params } = await current()
  assert.deepEqual(params.ids, mathPracticeProblems('eq1').map((problem) => problem.id))
  assert.equal(params.preserveOrder, true)
  const eq1Basic = mathPracticeProblems('eq1').filter((problem) => problem.level === 'basic').length
  const first = await page.evaluate(() => ({
    id: document.querySelector('[data-math-exam-question]')?.dataset.mathExamQuestion,
    stage: document.querySelector('[data-math-exam-stage]')?.textContent,
  }))
  assert.deepEqual(first, { id: 'mx-eq1-01', stage: `基礎 1/${eq1Basic}` })

  const problems = []
  assert.equal(MATH_EXAM_PROBLEMS.length, 360 + 206)
  const stageLabel = (problem) => {
    const { index, total } = mathPracticeStage(problem)
    return `${problem.level === 'basic' ? '基礎' : '標準'} ${index}/${total}`
  }
  // 中身はデータで全問：基礎→標準の順に1から抜けなく並び、どの問題にも計算の経過と行の考え方がある。
  for (const unit of MATH_UNITS) {
    const practice = mathPracticeProblems(unit.id)
    const levels = [['基礎', practice.filter((problem) => problem.level === 'basic')], ['標準', practice.filter((problem) => problem.level !== 'basic')]]
    for (const [name, list] of levels) if (list.length < 4) problems.push(`${unit.id}: ${name}が${list.length}問`)
    assert.deepEqual(practice.map(stageLabel), levels.flatMap(([name, list]) => list.map((_, index) => `${name} ${index + 1}/${list.length}`)), unit.id)
  }
  for (const problem of MATH_EXAM_PROBLEMS) {
    const fills = mathExamWork(problem.id).filter((line) => !line.given)
    if (!fills.length) problems.push(`${problem.id}: 計算の経過がない`)
    if (fills.some((line) => !line.why?.trim())) problems.push(`${problem.id}: 行の考え方がない`)
  }
  // 画面は単元ごとの代表：最初の問題と、文・折り返せない式がいちばん長い問題・経過の行がいちばん多い問題。
  const opened = representatives(MATH_EXAM_PROBLEMS, {
    group: (problem) => problem.unit,
    measures: {
      文の長さ: (problem) => longestText(problem.text, problem.parts.map((part) => part.q)),
      式の長さ: (problem) => longestUnbreakable(problem.math, problem.parts.map((part) => part.answer)),
      経過の行数: (problem) => mathExamWork(problem.id).length,
    },
  })
  for (const problem of opened) {
    const label = stageLabel(problem)
    // 同じ画面のまま次の問題へ移ると前の出題が残るので、単元ページを挟んで開き直す（利用者も単元ページから1問ずつ開く）。
    await open('mathIntro', { unitId: problem.unit, step: 'practice' })
    await open('mathExamSolve', { unitId: problem.unit, ids: [problem.id], preserveOrder: true, title: 'テスト' })
    const shown = await page.evaluate(() => ({
      id: document.querySelector('[data-math-exam-question]')?.dataset.mathExamQuestion,
      stage: document.querySelector('[data-math-exam-stage]')?.textContent,
      work: Boolean(document.querySelector('[data-math-work]')),
      hint: Boolean(document.querySelector('[data-math-work-hint-button]')),
    }))
    if (shown.id !== problem.id) problems.push(`${problem.id}: 開いた問題が ${shown.id}`)
    if (shown.stage !== label) problems.push(`${problem.id}: 段が「${shown.stage}」（${label}）`)
    if (!shown.work) problems.push(`${problem.id}: 計算の経過がない`)
    if (!shown.hint) problems.push(`${problem.id}: 行の考え方のヒントがない`)
    await checkWidth(`${problem.id} 問題演習`)
  }
  assert.deepEqual(problems, [])
})

test('375px の幅で、開いたどの画面も横にはみ出さない', () => {
  assert.deepEqual(overflow, [])
})
