// 社会・理科の語句テストの画面で、誤りの選択肢が正解と同じ種類の語句になっているかの確認
// （依頼台帳 requests/2026-12-01-term-quiz-same-kind.json の quiz-screen）。
// 375px の幅の Chromium で、人物の語句（報告のあった例）と、ほかの種類の語句（年貢などの税・理科の器官）の語句テストを開き、
// 答え合わせに出る選択肢すべての説明の行が、どれも正解と同じ種類の語句であることを確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { ALL_SUBJECT_TERMS, SUBJECTS, termKind } from '../src/data/subjects/index.js'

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
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  })
  // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await boot()
})

after(async () => {
  if (process.env.TERM_KINDS_TRACE) console.error('… 後片付け')
  await browser?.close()
  if (process.env.TERM_KINDS_TRACE) console.error('… ブラウザを閉じた')
  await vite?.close()
  if (process.env.TERM_KINDS_TRACE) console.error('… vite を閉じた')
})




const termNamed = (subject, name) => ALL_SUBJECT_TERMS.find((term) => term.subject === subject && term.term === name)

async function checkQuiz(subject, names) {
  const trace = (text) => { if (process.env.TERM_KINDS_TRACE) console.error(`… ${text}`) }
  const meta = SUBJECTS[subject]
  const terms = names.map((name) => termNamed(subject, name))
  trace('ポータル')
  await open('portal')
  trace('語句テスト')
  await open(meta.screens.quiz, { ids: terms.map((term) => term.id), preserveOrder: true, title: '語句テスト' })
  const problems = []
  for (let round = 0; round < terms.length; round += 1) {
    const questionId = await page.getAttribute('[data-subject-quiz-question]', 'data-subject-quiz-question')
    const term = ALL_SUBJECT_TERMS.find((item) => item.id === questionId)
    const kind = termKind(term)
    const sameKind = ALL_SUBJECT_TERMS.filter((other) => other.subject === subject && termKind(other) === kind).map((other) => other.term)
    trace(`問題 ${questionId}`)
    await page.getByRole('button', { name: /わからない/ }).click()
    await page.waitForSelector('[data-choice-explanations]')
    // 語句の読みがな（ルビの rt）を外した文字で照らし合わせる（2026-12-09、「南京条約」が「南京ナンキン条約」と読めて止まった）。
    const rows = await page.locator('[data-choice-explanations] [data-choice-explanation]').evaluateAll((elements) => elements.map((element) => {
      const copy = element.cloneNode(true)
      for (const ruby of copy.querySelectorAll('rt, rp')) ruby.remove()
      return copy.textContent
    }))
    if (rows.length !== 3) problems.push(`${term.term}: 選択肢の説明が3つでない（${rows.length}）`)
    for (const row of rows) {
      const flat = row.replace(/\s+/g, '')
      if (!sameKind.some((name) => flat.startsWith(name.replace(/\s+/g, '')))) problems.push(`${term.term}: 「${row.slice(0, 20)}」は同じ種類の語句でない`)
    }
    if (!rows.some((row) => row.replace(/\s+/g, '').startsWith(term.term.replace(/\s+/g, '')))) problems.push(`${term.term}: 正解の説明がない`)
    await checkWidth(`語句テスト ${term.term}`)
    trace(`次へ ${questionId}`)
    await page.getByRole('button', { name: /次の問題へ|結果を見る/ }).last().click()
    trace(`落ち着く ${questionId}`)
    await settle()
  }
  trace('終わり')
  return problems
}

test('人物の語句テストでは、選択肢がすべて人物で、選択肢すべての説明が出る', async () => {
  const names = ['マンデラ', '足利義満', 'ザビエル', '田中角栄', '孔子']
  for (const name of names) assert.equal(termKind(termNamed('social', name)), 'person')
  assert.deepEqual(await checkQuiz('social', names), [])
})

test('ほかの種類の語句テストでも、選択肢が正解と同じ種類になる（税・条約・地形・理科の器官）', async () => {
  assert.deepEqual(await checkQuiz('social', ['租', '日米和親条約', '扇状地']), [])
  assert.deepEqual(await checkQuiz('science', ['網膜', '光合成']), [])
})

test('開いたどの画面も、375px の幅で横にはみ出さない', () => {
  assert.deepEqual(overflow, [])
})
