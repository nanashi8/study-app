// 更新などで読み込み直しても、開いていた画面の途中から続けられることを画面で確かめる
// （依頼 requests/2026-12-27-resume-after-update.json の session-progress-all・real-update-in-browser）。
//  1. 途中の状態を持つ全画面（navigationPolicy の IN_PROGRESS_SCREENS と、ほかに途中の状態を預ける画面）を開いて答え、読み込み直し、
//     画面が書く途中の状態と、見えている中身が、読み込み直す前と同じことを確かめる。
//  2. 公開と同じビルドで、新しい版への更新が遅い通信で届く間に学習へ進んだときと、消えた部品を取り直したときに、続きから始まる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import net from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build, preview } from 'vite'
import { chromium } from 'playwright'
import { IN_PROGRESS_SCREENS } from '../src/lib/navigationPolicy.js'
import { RESUME_KEY } from '../src/lib/sessionResume.js'
import { ALL_WORDS, ETYMOLOGY_PACKS } from '../src/data/vocab.js'
import { KOTEN_WORDS } from '../src/data/koten.js'
import { KOTEN_GRAMMAR } from '../src/data/koten-grammar.js'
import { KOTEN_CULTURE } from '../src/data/koten-culture.js'
import { KOTEN_INTERPRETATIONS } from '../src/data/koten-interpretations.js'
import { kanbunItems } from '../src/data/kanbun-content.js'
import { KANBUN_KUNDOKU_EXERCISES } from '../src/data/kanbun-kundoku.js'
import { KANBUN_READINGS } from '../src/data/kanbun-readings.js'
import { KOKUGO_VOCAB } from '../src/data/kokugo-vocab/index.js'
import { ALL_SUBJECT_UNITS } from '../src/data/subjects/index.js'
import { MATH_CALC_PROBLEMS } from '../src/data/math-calc.js'
import { MATH_EXAM_PROBLEMS } from '../src/data/math-exam.js'
import { WRITING_EXERCISES, WRITING_GRAMMAR } from '../src/data/writing.js'
import { WRITING_EXAM_UNITS } from '../src/data/writing-exam.js'
import { PAGE_COUNT } from './parallel-pages.mjs'
import { PASSAGES } from '../src/data/passages.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const ids = (items, count = 8) => items.slice(0, count).map((item) => item.id)
const unitOf = (subject) => ALL_SUBJECT_UNITS.find((unit) => unit.subject === subject)
const levelSource = { type: 'level', levelId: '3' }

// 開き方（画面・params）と、途中まで進める操作。操作は [押すもの, 回数]。押せるものがなくなったら次へ。
const REMEMBER = ['button:has-text("覚えた👍"), button:has-text("覚えた 👍")']
const CHOICE = ['[data-quiz-choice]', '.study-app-content main button:not([aria-expanded]), .study-app-content button.text-left:not([aria-expanded])', 'button:has-text("わからない")']
const CASES = [
  { screen: 'vocabStudy', params: { source: levelSource, title: '確かめ', size: 10 }, press: REMEMBER },
  { screen: 'vocabQuiz', params: { source: levelSource, title: '確かめ', size: 10 }, press: CHOICE },
  { screen: 'vocabQuiz', name: 'vocabQuiz（スペル）', params: { source: levelSource, title: '確かめ', size: 10, quizType: 'spelling' }, press: ['button:has-text("ヒント")', 'button:has-text("わからない")'] },
  { screen: 'phraseStudy', params: { source: { type: 'phrase', kind: 'idiom' }, size: 10 }, press: REMEMBER },
  { screen: 'phraseQuiz', params: { source: { type: 'phrase', kind: 'idiom' }, size: 10 }, press: CHOICE },
  { screen: 'phraseQuiz', name: 'phraseQuiz（スペル）', params: { source: { type: 'phrase', kind: 'idiom' }, size: 10, quizType: 'spelling' }, press: ['button:has-text("ヒント")', 'button:has-text("わからない")'] },
  { screen: 'etymologyStudy', params: { ids: ids(ETYMOLOGY_PACKS) }, press: REMEMBER },
  { screen: 'etymologyQuiz', params: { ids: ids(ETYMOLOGY_PACKS) }, press: CHOICE },
  { screen: 'listeningQuiz', params: { source: levelSource, size: 5 }, press: CHOICE },
  { screen: 'dictationPlay', params: { source: levelSource, size: 5 }, press: ['button[aria-label$="を次に置く"]'] },
  { screen: 'mathSolve', params: { unitId: MATH_CALC_PROBLEMS[0].unit }, press: CHOICE },
  { screen: 'mathExamSolve', params: { unitId: MATH_EXAM_PROBLEMS[0].unit }, press: CHOICE },
  { screen: 'mathCalcSolve', params: { unitId: MATH_CALC_PROBLEMS[0].unit }, press: CHOICE },
  { screen: 'grammarQuiz', params: { source: { type: 'grammar', level: '3' }, size: 10 }, press: CHOICE },
  { screen: 'conversationPlay', from: { screen: 'conversation', press: ['[data-conversation-level]', '[data-conversation-start]'] }, params: {}, press: ['[data-conversation-choice]:visible, [data-conversation-link-answer]:visible, [data-conversation-pick]:visible'] },
  { screen: 'writingPlay', params: { exerciseId: WRITING_EXERCISES[0].id, writingExamView: 'check' }, press: ['[data-writing-plan]', '[data-writing-start]', 'button[aria-label$="を次に置く"]'] },
  { screen: 'writingExam', params: { unitId: WRITING_EXAM_UNITS[0].id }, press: CHOICE },
  { screen: 'writingGrammarReview', params: {}, state: { myGrammarList: ids(WRITING_GRAMMAR) }, press: ['button:has-text("見る")', ...REMEMBER] },
  { screen: 'diagnostic', params: {}, press: ['button:has-text("始める")', 'button:has-text("はじめる")', ...CHOICE] },
  { screen: 'kotenStudy', params: { ids: ids(KOTEN_WORDS) }, press: REMEMBER },
  { screen: 'kotenQuiz', params: { ids: ids(KOTEN_WORDS) }, press: CHOICE },
  { screen: 'kotenInterpretationQuiz', params: { ids: ids(KOTEN_INTERPRETATIONS) }, press: CHOICE },
  { screen: 'kotenGrammarStudy', params: { ids: ids(KOTEN_GRAMMAR) }, press: REMEMBER },
  { screen: 'kotenGrammarQuiz', params: { ids: ids(KOTEN_GRAMMAR) }, press: CHOICE },
  { screen: 'kotenCultureStudy', params: { ids: ids(KOTEN_CULTURE) }, press: REMEMBER },
  { screen: 'kotenCultureQuiz', params: { ids: ids(KOTEN_CULTURE) }, press: CHOICE },
  { screen: 'kanbunStudy', params: { domain: 'vocab', ids: ids(kanbunItems('vocab')) }, press: REMEMBER },
  { screen: 'kanbunQuiz', params: { domain: 'vocab', ids: ids(kanbunItems('vocab')) }, press: CHOICE },
  { screen: 'kanbunKundokuQuiz', params: { ids: ids(KANBUN_KUNDOKU_EXERCISES) }, press: ['button.font-serif'] },
  { screen: 'kanbunReadingQuiz', params: { ids: ids(KANBUN_READINGS) }, press: CHOICE },
  { screen: 'kokugoVocabStudy', params: { ids: ids(KOKUGO_VOCAB) }, press: REMEMBER },
  { screen: 'kokugoVocabQuiz', params: { ids: ids(KOKUGO_VOCAB) }, press: CHOICE },
  ...['social', 'science'].flatMap((subject) => [
    { screen: `${subject}Study`, params: { ids: ids(unitOf(subject).terms) }, press: REMEMBER },
    { screen: `${subject}Quiz`, params: { ids: ids(unitOf(subject).terms) }, press: CHOICE },
    { screen: `${subject}Practice`, params: { unitId: unitOf(subject).id }, press: CHOICE },
  ]),
  { screen: 'customCardStudy', custom: true, params: {}, press: REMEMBER },
  { screen: 'customCardQuiz', custom: true, params: {}, press: CHOICE },
  { screen: 'reader', params: { passageId: PASSAGES[0].id, readingView: 'check' }, press: ['[data-reading-check-under-passage] button.text-left'], placeOnly: true },
  { screen: 'literatureReader', params: { workId: 'lit_ja_hojoki_flow' }, press: ['button:has-text("覚えた")', 'button:has-text("カードで暗記")', '[data-literature-vocabulary-open]'] },
  { screen: 'literatureReader', name: 'literatureReader（設問）', params: { workId: 'lit_en_alice_rabbit_hole', readingView: 'check' }, press: ['[data-literature-question] button.text-left'] },
  { screen: 'reader', name: 'reader（本文の途中）', params: { passageId: PASSAGES.at(-1).id, readingView: 'words' }, press: [], placeOnly: true, scroll: 400 },
  { screen: 'kotenList', name: 'kotenList（一覧の途中）', params: { view: 'list' }, press: [], placeOnly: true, scroll: 900 },
  { screen: 'sessionResult', params: { title: '確かめ', mode: 'quiz', engine: 'word', total: 3, correct: 2, wrong: 1, reviewIds: ids(ALL_WORDS, 1), source: levelSource }, press: [] },
]

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

// 公開と同じビルドで確かめる。画面を直接開けるように、テストのビルドだけストアを window に出す。
// RESUME_ROOT に別の版のフォルダーを渡すと、その版で流せる（直す前の版で落ちることを確かめるのに使う）。
const APP_ROOT = process.env.RESUME_ROOT ?? ROOT
const exposeStore = {
  name: 'expose-store',
  transform: (code, id) => (id.endsWith('/src/main.jsx') ? { code: `${code}\nwindow.__store = useStore\n`, map: null } : null),
}
// 読み込み直しの応答を、前のページが /study-done を取りに来るまで遅らせる（通信が遅いとき）。
const slowReload = { asked: false, wait: null, release: () => {} }
const delayReload = {
  name: 'delay-reload',
  configurePreviewServer(preview) {
    preview.middlewares.use(async (req, res, next) => {
      if (req.url.startsWith('/study-done')) {
        slowReload.release()
        return res.end('ok')
      }
      if (slowReload.wait && /[?&]r=\d/.test(req.url)) {
        slowReload.asked = true
        await slowReload.wait
      }
      return next()
    })
  },
}
let browser
let server
let outDir
let base
const open = async () => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  return context
}

before(async () => {
  outDir = mkdtempSync(join(tmpdir(), 'study-app-resume-build-'))
  await build({ root: APP_ROOT, logLevel: 'silent', plugins: [exposeStore], build: { outDir, emptyOutDir: true } })
  const port = await freePort()
  server = await preview({ root: APP_ROOT, logLevel: 'silent', plugins: [delayReload], build: { outDir }, preview: { port, host: '127.0.0.1', strictPort: true } })
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
}, { timeout: 180_000 })
after(async () => {
  await browser?.close()
  await new Promise((resolve) => (server ? server.httpServer.close(resolve) : resolve()))
  if (outDir) rmSync(outDir, { recursive: true, force: true })
})

async function boot(page) {
  await page.waitForFunction(() => window.__store && document.querySelector('.study-app-content'), null, { timeout: 60_000, polling: 100 })
  await page.evaluate(() => {
    window.__store.getState().setSetting('autoSpeak', false)
    window.__store.getState().setSetting('autoAdvanceCorrect', false)
  })
}
const settle = async (page) => {
  await page.waitForFunction(() => !document.querySelector('[data-screen-loading]') && document.querySelector('.study-app-content')?.innerText.trim(), null, { timeout: 30_000, polling: 100 })
  await page.waitForTimeout(400)
}
// 離れるときに書くものを、裏へ回った合図で書かせて読む。
const snapshot = (page) => page.evaluate((key) => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
  document.dispatchEvent(new Event('visibilitychange'))
  delete document.visibilityState
  const saved = JSON.parse(sessionStorage.getItem(key))
  return { saved, text: document.body.innerText }
}, RESUME_KEY)

// 答えた問題を開き直したので、「選び直せる」の一行は足されてよい。
const shown = (text) => text.split('\n').filter((line) => line && !line.startsWith('答えた問題です。')).join('\n')
const lineDiff = (was, now) => {
  const [a, b] = [was.split('\n'), now.split('\n')]
  return JSON.stringify({ 前: a.filter((line) => !b.includes(line)).slice(0, 8), 後: b.filter((line) => !a.includes(line)).slice(0, 8) })
}

test('確かめる画面の表は、途中の状態を持つ全画面をふくむ', () => {
  const covered = new Set(CASES.map((item) => item.screen))
  assert.deepEqual([...IN_PROGRESS_SCREENS].filter((screen) => !covered.has(screen)), [])
})

test('途中の状態を持つ全画面：答えてから読み込み直しても、同じ問題・同じ答え・同じ集計のまま続く', async () => {
  const problems = []
  const only = process.env.RESUME_ONLY
  const queue = CASES.filter((entry) => !only || only.split(',').includes(entry.screen))
  // 1つずつ別の保存先（コンテキスト）で開き、空いたところへ次の画面を渡す。
  await Promise.all(Array.from({ length: PAGE_COUNT }, async () => {
    const context = await open()
    const page = await context.newPage()
    await page.goto(base)
    while (queue.length) await check(page, queue.shift())
    await context.close()
  }))
  assert.deepEqual(problems, [], problems.join('\n'))

  async function check(page, item) {
    const name = item.name ?? item.screen
    const errors = []
    const onError = (error) => errors.push(error.message)
    page.on('pageerror', onError)
    try {
      await boot(page)
      await page.evaluate(({ screen, params, state, custom, from }) => {
        const store = window.__store
        if (state) store.setState(state)
        let given = params
        if (from) return store.getState().navigate(from)
        if (custom) {
          for (let n = 0; n < 6; n += 1) store.getState().saveCustomEntry({ template: 'qa', category: null, values: { front: `問い${n}`, back: `答え${n}` } })
          given = { ids: store.getState().customCards.map((card) => card.id) }
        }
        store.getState().navigate('portal')
        store.getState().navigate('home')
        store.getState().navigate(screen, given)
      }, { ...item, from: item.from?.screen })
      await settle(page)
      if (item.from) {
        for (const selector of item.from.press) {
          await page.locator(selector).first().click()
          await settle(page)
        }
      }
      if (item.from) await page.locator(item.press.join(', ')).and(page.locator(':enabled:visible')).first().waitFor({ timeout: 20_000 })
      let pressed = 0
      let failed = ''
      for (let round = 0; round < 4; round += 1) {
        for (const selector of item.press) {
          const target = page.locator(selector).and(page.locator(':enabled:visible')).first()
          if (!(await target.count())) continue
          await target.click({ timeout: 2000 }).then(() => { pressed += 1 }, (error) => { failed = error.message.slice(0, 600) })
          break
        }
        if (round === 1) {
          const next = page.locator('[data-question-next]:enabled')
          if (await next.count()) await next.first().click().catch(() => {})
        }
        await page.waitForTimeout(120)
      }
      await page.waitForTimeout(600)
      if (item.scroll) {
        // 一覧の行・本文が並ぶまで待つ。
        await page.waitForFunction(() => [document.querySelector('.study-app-content'), ...document.querySelectorAll('.study-app-content [data-return-scroll]')]
          .some((area) => area.scrollHeight > area.clientHeight + 200 || (area.matches('[data-vertical-scroll]') && area.scrollWidth > area.clientWidth + 200)), null, { timeout: 20_000, polling: 100 })
        await page.evaluate((top) => {
          const areas = [document.querySelector('.study-app-content'), ...document.querySelectorAll('.study-app-content [data-return-scroll]')]
          // 国語の縦書きの欄は左へ送る（requests/2026-12-29-kokugo-all-vertical.json）。
          for (const area of areas) {
            if (area.matches('[data-vertical-scroll]')) area.scrollLeft = area.scrollWidth - area.clientWidth - top
            else area.scrollTop = top
          }
        }, item.scroll)
        await page.waitForTimeout(400)
      }
      const before = await snapshot(page)
      await page.reload()
      await boot(page)
      await settle(page)
      // 置き終えるまで（遅い機械で3秒まで）待ってから比べる。
      // 一覧の部品を読み込んでいる間は、まだ置き終えていない。
      const loading = () => page.evaluate(() => Boolean(document.querySelector('[data-record-list-loading]')))
      const same = (now) => JSON.stringify([now.place?.top, now.place?.areas]) === JSON.stringify([before.saved.place?.top, before.saved.place?.areas])
      let after = await snapshot(page)
      for (let n = 0; n < 6 && (await loading() || !same(after.saved)); n += 1) {
        await page.waitForTimeout(500)
        after = await snapshot(page)
      }
      after.settled = same(after.saved)
      if (process.env.RESUME_SHOW) console.log(name, before.saved.screen, '押した', pressed, JSON.stringify(before.saved.session)?.length, JSON.stringify(before.saved.session)?.slice(0, 500), '\n', before.text.slice(0, 200).replaceAll('\n', '/'))
      if (item.press.length && !pressed) problems.push(`${name}: 何も押せていない ${failed}`)
      if (before.saved.screen !== item.screen) problems.push(`${name}: 操作で ${before.saved.screen} へ移った`)
      if (!item.placeOnly && !before.saved.session) problems.push(`${name}: 途中の状態を書いていない`)
      const tops = ({ place }) => [place.top, ...Object.values(place.areas ?? {})]
      if (item.scroll && !tops(before.saved).some((top) => top > 100)) problems.push(`${name}: 画面を動かせていない`)
      if (!after.settled) problems.push(`${name}: 離れたときの位置 ${tops(before.saved)} に置かれない（${tops(after.saved)}）`)
      for (const key of ['screen', 'params', 'stack']) {
        try { assert.deepEqual(after.saved[key], before.saved[key]) } catch { problems.push(`${name}: ${key} が変わった`) }
      }
      const [was, now] = [before.saved.session?.values ?? {}, after.saved.session?.values ?? {}]
      for (const key of new Set([...Object.keys(was), ...Object.keys(now)])) {
        try { assert.deepEqual(now[key], was[key]) } catch { problems.push(`${name}: 途中の状態 ${key} が変わった（${JSON.stringify(was[key])?.slice(0, 160)} → ${JSON.stringify(now[key])?.slice(0, 160)}）`) }
      }
      if (shown(after.text) !== shown(before.text)) problems.push(`${name}: 見えている中身が変わった ${lineDiff(before.text, after.text)}`)
      if (errors.length) problems.push(`${name}: ${errors[0]}`)
    } catch (error) {
      problems.push(`${name}: ${error.message.slice(0, 300)}`)
    } finally {
      page.off('pageerror', onError)
    }
  }
})

// ── 実際の読み込み直し ──────────────────────────────────
const place = (page) => page.evaluate(() => {
  const { screen, params, stack } = window.__store.getState()
  return { screen, params, stack: stack.map((entry) => entry.screen) }
})
const cardText = async (page) => shown(await page.evaluate(() => document.querySelector('.study-app-content').innerText))
const study = async (page) => {
  await page.evaluate((source) => {
    window.__store.getState().navigate('home')
    window.__store.getState().navigate('vocabStudy', { source, title: '確かめ', size: 10 })
  }, levelSource)
  await settle(page)
  for (let n = 0; n < 3; n += 1) {
    await page.locator('button:has-text("覚えた👍")').click()
    await page.waitForTimeout(500)
  }
}
const isReload = (url) => url.href.startsWith(base) && /[?&]r=\d/.test(url.search)
const missingFile = { status: 404, contentType: 'text/html', body: '<p>404</p>' }
const reloaded = async (page) => {
  await page.waitForURL(/\?r=\d+/, { timeout: 30_000 })
  await boot(page)
  await settle(page)
}

test('新しい版への読み込み直し：届くのが遅く、待つ間に学習へ進んでいても、同じカードから続く', async () => {
  const context = await open()
  const versionFile = join(outDir, 'version.json')
  const original = readFileSync(versionFile, 'utf8')
  try {
    const page = await context.newPage()
    slowReload.wait = new Promise((resolve) => { slowReload.release = resolve })
    // 読み込み直しを待つ間は、Playwright からページを操作できない。前のページの中で動く台本に学習させる。
    await page.addInitScript((source) => {
      if (location.search) return
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
      const until = async (find) => {
        for (;;) {
          const found = find()
          if (found) return found
          await wait(100)
        }
      }
      const learn = async () => {
        await until(() => window.__store && document.querySelector('.study-app-content button'))
        const store = window.__store.getState()
        // ホームにいるあいだに読み込み直しを頼ませてから、学習へ進む。
        await until(() => performance.getEntriesByType('resource').some((entry) => entry.name.includes('version.json')))
        await wait(1500)
        store.setSetting('autoSpeak', false)
        store.navigate('home')
        store.navigate('vocabStudy', { source, title: '確かめ', size: 10 })
        for (let n = 0; n < 3; n += 1) {
          (await until(() => [...document.querySelectorAll('.study-app-content button')].find((button) => button.innerText.includes('覚えた👍')))).click()
          await wait(500)
        }
        const { screen, params, stack } = window.__store.getState()
        sessionStorage.setItem('test-before', JSON.stringify({
          was: { screen, params, stack: stack.map((entry) => entry.screen) },
          text: document.querySelector('.study-app-content').innerText,
        }))
        fetch('/study-done')
      }
      learn()
    }, levelSource)
    writeFileSync(versionFile, JSON.stringify({ version: 'newer-version' }))
    await page.goto(base)
    await page.waitForURL(/\?r=\d+/, { timeout: 40_000 })
    assert.equal(slowReload.asked, true)
    const before = await page.evaluate(() => JSON.parse(sessionStorage.getItem('test-before')))
    assert.ok(before, '読み込み直しを待つ間に学習へ進めていない')
    const { was } = before
    const text = shown(before.text)
    assert.equal(was.screen, 'vocabStudy')
    await reloaded(page)
    assert.deepEqual(await place(page), was)
    assert.equal(await cardText(page), text)
    // 戻るボタンの行き先も残っている。
    await page.evaluate(() => window.__store.getState().back())
    assert.equal((await place(page)).screen, 'home')
  } finally {
    slowReload.wait = null
    writeFileSync(versionFile, original)
    await context.close()
  }
})

test('消えた部品の取り直し：学習の途中で開いた画面の部品が404でも、その画面が開き、戻れば同じカードから続く', async () => {
  const context = await open()
  try {
    const page = await context.newPage()
    let missing = true
    await context.route(/\/assets\/WordDetail-[^/]+\.js/, (route) => (missing ? route.fulfill(missingFile) : route.continue()))
    await context.route(isReload, (route) => { missing = false; return route.continue() })
    await page.goto(base)
    await boot(page)
    await study(page)
    await page.getByText('タップして意味と語源を見る').click()
    await page.waitForTimeout(600)
    const text = await cardText(page)
    const stack = [...(await place(page)).stack, 'vocabStudy']
    await page.getByRole('button', { name: '辞書ページで関連語も見る' }).click()
    await reloaded(page)
    const opened = await place(page)
    assert.deepEqual([opened.screen, opened.stack], ['wordDetail', stack])
    await page.evaluate(() => window.__store.getState().back())
    await settle(page)
    assert.equal((await place(page)).screen, 'vocabStudy')
    // 「直前の1枚を選び直す」は、読み込み直しがなくても、辞書から戻ると出ない（退避に入れていない）。
    assert.equal(await cardText(page), text.replace('直前の1枚を選び直す\n', ''))
  } finally {
    await context.close()
  }
})

test('起動しないときの取り直し（index.html）：読み込み直したページの本体が読めず、もう一度取り直しても、同じカードから続く', async () => {
  const context = await open()
  try {
    const page = await context.newPage()
    await page.goto(base)
    await boot(page)
    await study(page)
    const [was, text] = [await place(page), await cardText(page)]
    const entry = await page.evaluate(() => document.querySelector('script[type="module"][src]').src)
    let asked = 0
    await context.route(entry, (route) => {
      asked += 1
      return asked === 1 ? route.fulfill(missingFile) : route.continue()
    })
    await page.reload()
    await reloaded(page)
    assert.ok(asked >= 2, '本体の読み込みを失敗させられていない')
    assert.deepEqual(await place(page), was)
    assert.equal(await cardText(page), text)
  } finally {
    await context.close()
  }
})
