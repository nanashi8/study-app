// 中学の社会の「資料で学ぶ」の画面の確認（依頼台帳 requests/2026-12-01-material-sets.json の set-study-screen）。
// 375px の幅の Chromium で動かし、次を確かめる。
//   単元   … 全58単元のページに「資料で学ぶ」があり、資料ごとの行（設問の数つき）が materialSets と同じだけ並び、横にはみ出さない。
//   資料   … 全1,001個の資料を開くと、資料（図）が設問の上に1回だけ出て、設問には図をくり返さず、「設問 1／n」と出る。
//   解く   … 単元のページの行を押して資料を開き、設問を順に解くと、資料は出たまま設問だけが進み、結果がすべて記録され、
//            単元のページの行に「正解 x／n」が出る（選ぶ設問と書く設問の両方）。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { PAGE_COUNT, pagePool } from './parallel-pages.mjs'
import { longestText, longestUnbreakable, questionTexts, representatives } from './representatives.mjs'
import { ALL_SUBJECT_UNITS, SUBJECTS, getSubjectQuestion, materialSets } from '../src/data/subjects/index.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const WIDTH = 375
const HEIGHT = 740
const meta = SUBJECTS.social
const junior = ALL_SUBJECT_UNITS.filter((unit) => ['geography', 'history', 'civics'].includes(unit.book))

let vite
let browser
// 全件のループを何枚かのページで分けて流す（tests/parallel-pages.mjs）。page はいま動いている組のページ（分けないテストでは1枚目）。
const pool = pagePool()
const page = pool.page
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
    if (window.__subjectTest) return
    const moduleUrl = (path) => performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    // 正解で自動で次へ進むと答え合わせの中身を読めないので、確かめる間は止める。
    useStore.getState().setContentSetting(null, 'autoAdvanceCorrect', false)
    window.__subjectTest = { store: useStore }
  })
}

const current = () => page.evaluate(() => {
  const state = window.__subjectTest.store.getState()
  return { screen: state.screen, params: JSON.parse(JSON.stringify(state.params ?? {})) }
})

async function waitScreen(screen) {
  await page.waitForFunction((name) => {
    const main = document.querySelector('.study-app-content')
    return window.__subjectTest?.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]')
  }, screen, { timeout: 30_000 })
  await settle()
}

async function open(screen, params = {}) {
  await page.evaluate(([name, screenParams]) => {
    const state = window.__subjectTest.store.getState()
    state.closeSpeechSettings()
    state.navigate(name, screenParams)
  }, [screen, params])
  await waitScreen(screen)
}

// 375px の幅で横にはみ出す要素（横に送る欄の中は除く）。見つけたら overflow にためて、最後にまとめて確かめる。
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
    cacheDir: 'node_modules/.vite-subject-test',
    // 画面の依存を最初に見つけておく（途中で見つけるとページを読み直し、開いた画面が入口へ戻る）。
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  // ページごとにコンテキストを分ける（学習の記録の保存先が別になる）。
  for (let index = 0; index < PAGE_COUNT; index += 1) {
    const context = await browser.newContext({
      viewport: { width: WIDTH, height: HEIGHT },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    })
    // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
    await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
    pool.add(await context.newPage())
  }
  await pool.onEach(boot)
})

after(async () => {
  await browser?.close()
  await vite?.close()
})


test('全58単元のページに「資料で学ぶ」があり、資料ごとの行が設問の数つきで並び、横にはみ出さない', async () => {
  assert.equal(junior.length, 58)
  const problems = []
  await pool.each(junior, async (unit) => {
    const sets = materialSets(unit.id)
    await open(meta.screens.unit, { unitId: unit.id })
    const rows = await page.locator('[data-subject-material-set]').evaluateAll((elements) => elements.map((element) => [element.getAttribute('data-subject-material-set'), element.innerText]))
    if (rows.length !== sets.length) problems.push(`${unit.id}: 行 ${rows.length} と資料 ${sets.length} がちがう`)
    sets.forEach((set, index) => {
      const row = rows[index]
      if (!row || row[0] !== set.id) problems.push(`${unit.id}: ${index + 1}行目が ${set.id} でない`)
      else if (!row[1].includes(`設問${set.questionIds.length}問`)) problems.push(`${set.id}: 設問の数が出ない`)
    })
    const heading = await page.innerText('[data-subject-material-sets] h3')
    const total = sets.reduce((sum, set) => sum + set.questionIds.length, 0)
    if (heading !== `資料で学ぶ（${sets.length}資料・${total}問）`) problems.push(`${unit.id}: 見出し「${heading}」`)
    await checkWidth(`${unit.id} の単元のページ`)
  })
  assert.deepEqual(problems, [])
})

// 2026-12-09 から、全1,001個ではなく、図の種類ごとに設問がいちばん多い・文がいちばん長い資料だけを開く（tests/representatives.mjs）。
// 資料の設問が同じ図を使うことと設問の中身は、tests/junior-social-material-sets.test.mjs が全件で確かめる。
test('代表の資料（図の種類ごと）を開くと、資料が設問の上に1回だけ出て、設問には図をくり返さない', async () => {
  const problems = []
  let opened = 0
  const everySet = junior.flatMap((unit) => materialSets(unit.id).map((set) => [unit, set]))
  assert.equal(everySet.length, 1001)
  const allSets = representatives(everySet, {
    group: ([, set]) => set.figure?.type ?? 'none',
    measures: {
      questions: ([, set]) => set.questionIds.length,
      text: ([, set]) => longestText(set.questionIds.map((id) => questionTexts(getSubjectQuestion(id)))),
      unbreakable: ([, set]) => longestUnbreakable(set.questionIds.map((id) => questionTexts(getSubjectQuestion(id)))),
      figure: ([, set]) => JSON.stringify(set.figure ?? {}).length,
    },
  })
  await pool.each(allSets, async ([unit, set]) => {
    {
      // 演習から演習へ直接移ると画面が作り直されないので、いったんポータルへ戻る。
      await open('portal')
      await open(meta.screens.practice, { unitId: unit.id, ids: [...set.questionIds], preserveOrder: true, size: set.questionIds.length, materialSet: set.id, title: '資料' })
      await page.waitForSelector(`[data-subject-practice-question="${set.questionIds[0]}"]`)
      const seen = await page.evaluate(() => ({
        sections: document.querySelectorAll('[data-subject-material-figure]').length,
        figures: document.querySelectorAll('[data-subject-material-figure] [data-subject-figure]').length,
        repeated: document.querySelectorAll('[data-subject-practice-question] [data-subject-figure]').length,
        progress: document.querySelector('[data-subject-material-progress]')?.innerText ?? '',
      }))
      if (seen.sections !== 1 || seen.figures < 1) problems.push(`${set.id}: 資料が出ない`)
      if (seen.repeated) problems.push(`${set.id}: 設問に図がくり返し出る`)
      if (seen.progress !== `資料　設問 1／${set.questionIds.length}`) problems.push(`${set.id}: 進み「${seen.progress}」`)
      // 代表だけを開くので、どの資料も幅を確かめる（全件を開いていたときは50個に1つだった）。
      await checkWidth(`${set.id} の資料`)
      opened += 1
    }
  })
  assert.equal(opened, allSets.length)
  assert.deepEqual(problems, [])
})

// 選ぶ設問は正しい答えを選び、書く設問は「わからない」で進む。
async function solveSet(unitId, setId) {
  await open(meta.screens.unit, { unitId })
  await page.click(`[data-subject-material-set="${setId}"]`)
  await waitScreen(meta.screens.practice)
  const set = materialSets(unitId).find((item) => item.id === setId)
  for (const [index, id] of set.questionIds.entries()) {
    const question = getSubjectQuestion(id)
    await page.waitForSelector(`[data-subject-practice-question="${id}"]`)
    assert.equal(await page.innerText('[data-subject-material-progress]'), `資料　設問 ${index + 1}／${set.questionIds.length}`)
    assert.equal(await page.locator('[data-subject-material-figure] [data-subject-figure]').count() >= 1, true, '資料が出たまま')
    if (question.kind === 'choice') {
      // 選択肢の語に読みがな（ruby）が付くので、読みの文字（rt・rp）を除いて答えと比べる（requests/2026-12-05-social-term-furigana.json）。
      const right = await page.locator('[data-subject-choice]').evaluateAll((elements, answer) => {
        // innerText は表示された要素でしか行を分けないので、読みがなを除いた写しを一度ページに置いて読む。
        const texts = elements.map((element) => {
          const clone = element.cloneNode(true)
          clone.querySelectorAll('rt, rp').forEach((node) => node.remove())
          document.body.appendChild(clone)
          const text = clone.innerText
          clone.remove()
          return text
        })
        const at = texts.findIndex((text) => text.trim().split('\n')[0].trim() === answer)
        return elements[at >= 0 ? at : texts.findIndex((text) => text.includes(answer))]?.getAttribute('data-subject-choice')
      }, question.answer)
      await page.click(`[data-subject-choice="${right}"]`)
    } else {
      await page.click('[data-subject-practice-unknown]')
    }
    await page.waitForSelector('[data-subject-practice-review]')
    assert.equal(await page.locator('[data-subject-practice-read] li').count(), question.read.length, `${id}: 図の読み取り方がすべて出る`)
    if (question.kind === 'choice') assert.equal(await page.locator('[data-subject-practice-review] [data-choice-explanation]').count(), question.choices.length - 1, `${id}: 正解のほかの選択肢すべての説明が出る（正解の説明は正解の欄に出る）`)
    await checkWidth(`${setId} の設問${index + 1}`)
    await page.getByRole('button', { name: index + 1 >= set.questionIds.length ? /結果を見る/ : /次の問題へ/ }).last().click()
  }
  await page.waitForSelector('[data-subject-practice-result]')
  const log = await page.evaluate(([field, ids]) => ids.map((id) => window.__subjectTest.store.getState()[field]?.[id]?.at(-1)?.result ?? null), [meta.practiceLogField, set.questionIds])
  return { set, log }
}

test('単元のページの行から資料を開き、設問を順に解くと、資料は出たまま設問が進み、結果が記録されて行に正解の数が出る', async () => {
  // 地理8の南アメリカの地図（選ぶ設問5つ）と、地理1の資料（選ぶ設問と書く設問）。
  const map = await solveSet('geo-08', 'geo-08-m01')
  assert.deepEqual(map.log, map.set.questionIds.map(() => 'correct'))
  await open(meta.screens.unit, { unitId: 'geo-08' })
  assert.match(await page.innerText('[data-subject-material-set="geo-08-m01"]'), new RegExp(`正解 ${map.set.questionIds.length}／${map.set.questionIds.length}`))

  const mixed = await solveSet('geo-01', 'geo-01-m03')
  assert.deepEqual(mixed.set.questionIds.map((id) => getSubjectQuestion(id).kind), ['choice', 'written'])
  assert.deepEqual(mixed.log, ['correct', 'unknown'])
  await open(meta.screens.unit, { unitId: 'geo-01' })
  assert.match(await page.innerText('[data-subject-material-set="geo-01-m03"]'), /正解 1／2/)
})

test('開いたどの画面も、375px の幅で横にはみ出さない', () => {
  assert.deepEqual(overflow, [])
})
