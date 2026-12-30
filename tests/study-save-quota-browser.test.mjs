// 暗記の途中で次の単語へ進まなくなった不具合（requests/2026-10-07-study-save-quota.json）を、ブラウザ（Chromium）で確かめる。
// 2026-10-07 利用者:
//   英単語を1回のカード数を100で10問中10問未習からの出題で英検準1級を暗記していたところ、途中から自動で次の単語に
//   進まなくなる不具合が発生したので、原因を究明して、同様の不具合が発生しないようにしなさい。
//
// ・capacity-all-content：全教材31,217項目を暗記とテストで学んだ最大の記録（localStorage の上限を超える）を保存し、読み直しても同じ。
// ・migrate-local-storage：前の版が localStorage に残した記録を、読み直したときにそのまま引き継ぐ（前の版の読み戻しと全欄が一致）。
// ・user-scenario：localStorage がいっぱいの端末で、準1級・100枚・未修だけの暗記を100枚とも進め、記録が読み直しても残る。
// ・save-failure-notice：保存できない端末（IndexedDB なし・localStorage いっぱい）で知らせが出て、カードは進み、空いたら消える。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

import { PERSISTED_PROGRESS_FIELDS } from '../src/lib/progressCode.js'
import { LEARNING_CONTENTS } from '../src/lib/learningContentProgress.js'
import { buildFullLearningState } from './study-save-quota-state.mjs'
import { ADDED_HEADWORDS } from '../scripts/checks/basic-word-coverage.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const KEY = 'eigo-quest'
let vite
let browser
let base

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
    cacheDir: 'node_modules/.vite-save-quota-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

// 新しい端末（保存が空のブラウザ）を1つ開く。init は読み込みの前に毎回流す台本。
async function openPhone(init = null) {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true })
  // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  if (init) await context.addInitScript(init.script, init.arg)
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(String(error)))
  await load(page)
  return { context, page, errors }
}

async function load(page, reload = false) {
  if (reload) await page.reload()
  else await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === path) ?? path
    window.__store = (await import(moduleUrl('/src/store/useStore.js'))).useStore
    window.__progress = await import(moduleUrl('/src/lib/progressCode.js'))
    window.__readIdb = () => new Promise((resolve, reject) => {
      const request = indexedDB.open('eigo-quest-store')
      request.onsuccess = () => {
        const db = request.result
        const get = db.transaction('kv').objectStore('kv').get('eigo-quest')
        get.onsuccess = () => {
          db.close()
          resolve(get.result ?? null)
        }
        get.onerror = () => reject(get.error)
      }
      request.onerror = () => reject(request.error)
    })
  })
}

// 保存の書き込みが落ち着くまで待つ（IndexedDB の記録が止まって同じになるまで）。
async function waitSaved(page, predicate = 'true') {
  await page.waitForFunction(`(async () => {
    const raw = await window.__readIdb()
    if (!raw) return false
    const state = JSON.parse(raw).state
    return ${predicate}
  })()`, null, { timeout: 120_000, polling: 200 })
}

const persistedFields = (page) => page.evaluate(() => (
  JSON.stringify(window.__progress.selectProgressState(window.__store.getState()))
))

// localStorage を残りがなくなるまで埋める（容量がいっぱいの端末）。埋めた文字数を返す。
const FILL_LOCAL_STORAGE = () => {
  let chunk = 'x'.repeat(1 << 20)
  let index = 0
  while (chunk.length >= 1) {
    try {
      localStorage.setItem(`filler${index}`, chunk)
      index += 1
    } catch {
      chunk = chunk.slice(0, Math.floor(chunk.length / 2))
    }
  }
  let used = 0
  for (let at = 0; at < localStorage.length; at += 1) {
    const key = localStorage.key(at)
    used += key.length + localStorage.getItem(key).length
  }
  return used
}

test('全教材46,558項目を暗記とテストで学んだ最大の記録（localStorage の上限を超える）を保存し、読み直しても同じ記録が戻る', async () => {
  const { state, itemCount, counts } = buildFullLearningState()
  assert.equal(LEARNING_CONTENTS.length, 34)
  // 2026-12-27、漢文の読解60問で34教材（requests/2026-12-27-university-exam-gaps.json）。
  // 2026-11-04、地理総合・歴史総合の語句と問題を足し、地理探究・日本史探究を加えて 21,632 から 24,195 項目になった。
  // 2026-11-28、中学の入試の段の問題1998問を足して 24,249 から 26,247 項目になった（requests/2026-11-28-junior-exam-questions.json）。
  // 2026-12-01、中学の社会の文で書く問題580問と語句2,255を足して 29,082 項目になった（requests/2026-12-01-junior-social-80.json）。
  // 2026-12-01、中学の社会の資料を読む問題986問・資料を読んで書く問題580問と語句2語を足して 30,650 項目になった（requests/2026-12-01-junior-social-100.json）。
  // 2026-12-01、資料ごとに設問を2つ以上にするため選ぶ設問567問を足して 31,217 項目になった（requests/2026-12-01-material-sets.json）。
  // 2026-12-03、理科に入試の形の問題409問と語句76語を足して 31,702 項目になった（requests/2026-12-02-choice-match-science-100.json）。
  // 同じ日、前の評価用の入試9回の穴を埋める理科の問題39問と語句17語を足して 31,758 項目になった。
  // 2026-12-04、高校の物理の冊の語句468語・問題512問を足して 32,738 項目、化学の冊の語句480語・問題512問を足して 33,730 項目になった（requests/2026-12-04-high-school-common-test-100.json）。
  // 同じ日、高校の社会4冊の資料を読む問題1,112問を足して 34,842 項目になった。
  // 同じ日、現代文の読解の本文10本を足して 34,852 項目になった（requests/2026-12-04-gendai-reading.json）。
  // 同じ日、高校の地理総合・歴史総合に語句240語・問題263問を足して 35,355 項目になった（requests/2026-12-04-high-school-common-test-expand.json）。
  // 同じ日、地理探究・日本史探究に語句250語・問題261問、物理に問題143問、化学に問題147問を足して 36,156 項目になった。
  // 2026-12-05、現代文を高校入試・大学入試の2コースに分け、入試の型の本文13本を足して 36,169 項目になった（requests/2026-12-05-gendai-exam-courses.json）。
  // 2026-12-05、共通テストの評価で見つけた抜けを埋めた問題35問・語句57語を足して 36,261 項目になった（requests/2026-12-04-high-school-common-test-100.json の exam-90）。
  // 2026-12-10、英作文のテーマ別を入試の自由英作文の21題に作り直して +7（requests/2026-12-10-writing-reorder-exam.json）。
  // 2026-12-11、国語の語彙の漢字の書き1,006語を足して 37,428 項目、漢字の読み997語を足して 38,425 項目、四字熟語962語を足して 39,387 項目、ことわざ・慣用句985語と抽象語句987語を足して 41,359 項目になった（requests/2026-12-11-kokugo-vocab-quiz.json）。
  // 同じ日、国語の語彙の高校の段を広げた1,663語を足して 43,022 項目になった（requests/2026-12-11-kokugo-vocab-high-expand.json）。
  // 同じ日、数学の入試の計算420問を足して 43,442 項目・32教材になった（requests/2026-12-11-math-calc-from-exams.json）。
  assert.equal(itemCount, 24249 + 1998 + 580 + 2255 + 986 + 580 + 2 + 567 + 409 + 76 + 39 + 17 + 468 + 512 + 480 + 512 + 1112 + 10 + 240 + 263 + 250 + 261 + 143 + 147 + 13 + 35 + 57 + 65 + 89 + 7 + 1006 + 997 + 962 + 985 + 987 + 346 + 386 + 219 + 358 + 354 + 420 + 4
    // 2026-12-15、名作にライクロフトの私記を足した（requests/2026-12-15-ryecroft-literature.json）。
    + 1
    // 2026-12-18、英和辞書で引けなかった基本語を見出し語にした（requests/2026-12-18-dictionary-basic-word-gaps.json）。
    + ADDED_HEADWORDS
    // 2026-12-23、会話表現の349表現を足した（requests/2026-12-23-conversation-story.json）。滞在の記録も2つとも最後まで終えた形で入れる。
    + 349
    // 2026-12-24、会話表現に高校入試・大学入試に出る場面の表現を足した（高校44・大学52、requests/2026-12-24-conversation-real-turns.json）。
    + 44 + 52
    // 2026-12-25、own の問題を4級の代名詞に3問足した（requests/2026-12-25-junior-word-usage-cards.json）。
    + 3
    // 2026-12-26、数学の入試演習に、実際の入試をもとにした206問を足した（requests/2026-12-25-math-exam-expand.json）。
    + 206
    // 2026-12-26、入試をもとにした文法・語法の問題で +1,270（requests/2026-12-26-grammar-exam-questions.json）。
    + 1270
    // 2026-12-27、大学入試の84単元に5問ずつ420問を足した（requests/2026-12-27-university-exam-expand.json）。
    + 420
    // 同じ依頼で、短文解釈60問・返り点20題・現代文の本文5本・リスニング50問を足した。
    + 80 + 5 + 50
    // 2026-12-27、漢文の読解60問を足した（requests/2026-12-27-university-exam-gaps.json）。
    + 60)
  const text = JSON.stringify({ state, version: 11 })

  const { context, page, errors } = await openPhone()
  try {
    // この端末の localStorage の上限（Chromium は 5,242,880 文字）より大きいこと。前の作りでは保存できなかった大きさ。
    const blank = await browser.newContext()
    const probe = await blank.newPage()
    await probe.route('**/*', (route) => route.fulfill({ body: '<html></html>', contentType: 'text/html' }))
    await probe.goto(base)
    const localLimit = await probe.evaluate(FILL_LOCAL_STORAGE)
    await blank.close()
    assert.ok(text.length > localLimit, `最大の記録 ${text.length} 文字が localStorage の上限 ${localLimit} 文字に収まってしまう`)

    await page.evaluate((json) => window.__store.setState(JSON.parse(json).state), text)
    await waitSaved(page, `Object.keys(state.srs).length >= ${counts.vocab}`)
    const stored = JSON.parse(await page.evaluate(() => window.__readIdb()))
    for (const field of PERSISTED_PROGRESS_FIELDS) {
      assert.equal(JSON.stringify(stored.state[field]), JSON.stringify(state[field]), `保存した ${field} が書いた記録と違う`)
    }

    await load(page, true)
    const reloaded = JSON.parse(await persistedFields(page))
    for (const field of PERSISTED_PROGRESS_FIELDS) {
      assert.equal(JSON.stringify(reloaded[field]), JSON.stringify(state[field]), `読み直した ${field} が書いた記録と違う`)
    }
    // 暗記・テストで記録する教材は、全項目の記録が戻っている。
    for (const content of LEARNING_CONTENTS.filter((item) => item.kind === 'srs')) {
      const missing = content.items.filter((item) => !reloaded[content.store]?.[item.id])
      assert.deepEqual(missing.map((item) => item.id), [], `${content.label} の記録が戻らない`)
    }
    assert.equal(await page.locator('[data-save-failure-notice]').count(), 0)
    assert.deepEqual(errors, [])
  } finally {
    await context.close()
  }
})

test('前の版が localStorage に残した記録を、前の版の読み戻しと全欄同じに引き継ぎ、IndexedDB へ写して localStorage から消す。読み戻すまで画面を出さない', async () => {
  // 前の版の記録：全教材の記録を、localStorage に入る大きさ（欄ごとに先頭400件）にしたもの。
  const { state } = buildFullLearningState()
  const legacyState = Object.fromEntries(Object.entries(state).map(([field, value]) => [
    field,
    value && typeof value === 'object' && !Array.isArray(value) && field.endsWith('Srs') || field === 'srs'
      ? Object.fromEntries(Object.entries(value).slice(0, 400))
      : value,
  ]))
  const legacy = JSON.stringify({ state: legacyState, version: 11 })
  // localStorage の上限（5,242,880 文字）に十分入る大きさ。2026-12-01 に中学の社会の語句・文で書く問題を足して約204万文字になった。
  // 2026-12-04 に高校の物理の冊の語句・問題を足して約257万文字になった（requests/2026-12-04-high-school-common-test-100.json）。
  // 上限の 5,242,880 文字にはまだ十分入るので、確かめる上限を300万文字にした。
  // 2026-12-05、現代文の入試の型の本文13本・問題73問を足して約300万字をこえた（requests/2026-12-05-gendai-exam-courses.json）。上限にはまだ十分入るので、確かめる上限を350万文字にした。
  assert.ok(legacy.length < 3_500_000, `前の版の記録 ${legacy.length} 文字`)

  // 前の版と同じ読み戻し（IndexedDB の無いブラウザは、前の版と同じく localStorage から読む）。
  const old = await openPhone({
    script: (arg) => {
      Object.defineProperty(window, 'indexedDB', { value: undefined, configurable: true })
      localStorage.setItem(arg.key, arg.value)
    },
    arg: { key: KEY, value: legacy },
  })
  const expected = JSON.parse(await persistedFields(old.page))
  await old.context.close()

  // 新しい版：最初の読み込みだけ、前の版の記録を localStorage に置き、IndexedDB を開くのを、合図（__releaseIdb）を出すまで待たせる。
  // 2026-12-25 までは1.5秒の遅れで、機械が混むと、見る前に1.5秒が過ぎて「1 !== 0」と落ちた（requests/2026-12-25-waei-dictionary.json）。
  // そのあいだは画面を出さず、localStorage の記録も書き換えないことを確かめる。
  const context = await browser.newContext({ viewport: { width: 375, height: 812 } })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  await context.addInitScript(({ key, value }) => {
    if (sessionStorage.getItem('first-load-done')) return
    sessionStorage.setItem('first-load-done', '1')
    localStorage.setItem(key, value)
    const open = IDBFactory.prototype.open
    IDBFactory.prototype.open = function slowOpen(...args) {
      const request = open.apply(this, args)
      const wrapper = {}
      Object.defineProperty(wrapper, 'result', { get: () => request.result })
      Object.defineProperty(wrapper, 'error', { get: () => request.error })
      request.onupgradeneeded = (event) => wrapper.onupgradeneeded?.(event)
      request.onsuccess = (event) => {
        const deliver = () => (window.__releaseIdb ? wrapper.onsuccess?.(event) : setTimeout(deliver, 50))
        deliver()
      }
      request.onerror = (event) => wrapper.onerror?.(event)
      request.onblocked = (event) => wrapper.onblocked?.(event)
      return wrapper
    }
  }, { key: KEY, value: legacy })
  const page = await context.newPage()
  try {
    await page.goto(base)
    await page.waitForTimeout(700)
    assert.equal(await page.locator('.study-app-content').count(), 0, '読み戻す前に画面を出した')
    assert.equal(await page.evaluate((key) => localStorage.getItem(key)?.length ?? 0, KEY), legacy.length, '読み戻す前に localStorage の記録を書き換えた')
    await page.evaluate(() => { window.__releaseIdb = true })
    await load(page)
    const migrated = JSON.parse(await persistedFields(page))
    for (const field of PERSISTED_PROGRESS_FIELDS) {
      assert.equal(JSON.stringify(migrated[field]), JSON.stringify(expected[field]), `引き継いだ ${field} が前の版の読み戻しと違う`)
    }
    // スペルのテストの記録（spellingSrs）で 54（2026-12-11、requests/2026-12-11-vocab-test-meaning-spelling.json）。
    // 2026-12-11、国語の語彙の記録（kokugoVocabSrs）で 55（requests/2026-12-11-kokugo-vocab-quiz.json）。
    // 2026-12-23、会話表現の滞在の記録（conversationStory）で 56（requests/2026-12-23-conversation-story.json）。
    // 2026-12-27、社会・理科の実力診断の記録（subjectDiagnostics）で 57（requests/2026-12-27-junior-subject-diagnostic.json）。
    // 2026-12-30、学習診断の途中の答え（diagnosticProgress）で 59（requests/2026-12-30-diagnostic-straight-through.json）。
    assert.equal(PERSISTED_PROGRESS_FIELDS.length, 59)
    assert.equal(await page.evaluate(() => window.__readIdb()), legacy, '引き継いだ記録をそのまま IndexedDB へ写していない')
    assert.equal(await page.evaluate((key) => localStorage.getItem(key), KEY), null, 'localStorage の古い記録が残った')
    // 読み直しても、IndexedDB から同じ記録が戻る。
    await load(page, true)
    assert.equal(await persistedFields(page), JSON.stringify(migrated))
  } finally {
    await context.close()
  }
})

test('利用者の場面：localStorage がいっぱいの端末で、準1級・1回100枚・未修だけの暗記を100枚とも進め、記録は読み直しても残る', async () => {
  const { context, page, errors } = await openPhone()
  try {
    const filled = await page.evaluate(FILL_LOCAL_STORAGE)
    assert.ok(filled > 5_000_000)
    await page.evaluate(() => {
      const store = window.__store.getState()
      store.setContentSetting(null, 'sessionSize', 100)
      store.setContentSetting(null, 'vocabMix', 'fresh-only')
      store.navigate('vocabStudy', { source: { type: 'level', levelId: 'pre1' }, title: '英検準1級', mode: 'study', returnTo: { screen: 'vocabLevels' } })
    })
    await page.waitForSelector('[data-vocab-study-actions]')
    const card = () => page.evaluate(() => ({
      head: document.querySelector('.study-app-content h2')?.textContent ?? null,
      status: document.querySelector('[data-question-session-controls] [data-question-session-progress]')?.innerText ?? '',
      screen: window.__store.getState().screen,
    }))
    // 10枚ごとに差し込む「10語を含む文章」の確認（requests/2026-12-14-five-word-sentences.json を
    // requests/2026-12-15-ten-word-passages.json で10語にした）は、10語に覚えたを付けて進める。
    // 文章の10語には100枚の外の語も入るので、記録の数は100より増えうる。
    const answerSentence = async () => {
      if (!(await page.locator('[data-word-sentence]').count())) return false
      for (const mark of await page.locator('[data-sentence-mark="remembered"]').all()) await mark.click()
      await page.locator('[data-sentence-continue]').click()
      await page.waitForFunction(() => !document.querySelector('[data-word-sentence]'))
      return true
    }
    const seen = []
    let sentences = 0
    for (let count = 0; count < 100; count += 1) {
      if (await answerSentence()) sentences += 1
      await page.waitForSelector('[data-vocab-study-actions]')
      const before = await card()
      assert.equal(before.screen, 'vocabStudy', `${count + 1}枚目の前に暗記を抜けた`)
      await page.evaluate(() => { window.__srsBefore = window.__store.getState().srs })
      const label = count % 3 === 0 ? 'まだ🤔' : '覚えた👍'
      await page.getByRole('button', { name: label, exact: true }).click()
      await page.waitForFunction((head) => (
        window.__store.getState().screen !== 'vocabStudy'
        || document.querySelector('[data-word-sentence]')
        || document.querySelector('.study-app-content h2')?.textContent !== head
      ), before.head, { timeout: 5_000 }).catch(() => {})
      const afterCard = await card()
      // 答えたカードは、見出しのつづりではなく、記録が変わった語の id で数える。準1級には pawn と pawn_2 のように
      // 同じつづりの別の語が3組あり、両方が出た回は、100枚進んでも見出しでは99になる
      // （requests/2026-12-25-waei-dictionary.json の全教材監査で「99 !== 100」と落ちた）。
      seen.push(...await page.evaluate(() => {
        const now = window.__store.getState().srs
        return Object.keys(now).filter((id) => now[id] !== window.__srsBefore[id])
      }))
      if (count < 99) assert.notEqual(afterCard.head, before.head, `${count + 1}枚目（${before.head}）で次のカードへ進まなかった`)
    }
    if (await answerSentence()) sentences += 1
    await page.waitForFunction(() => window.__store.getState().screen === 'sessionResult')
    assert.equal(seen.length, 100)
    assert.equal(new Set(seen).size, 100)
    assert.ok(sentences >= 9, `10語の文章の確認が ${sentences} 回しか出なかった`)
    assert.equal(await page.locator('[data-save-failure-notice]').count(), 0, '保存できたのに知らせが出た')
    const answered = await page.evaluate(() => Object.keys(window.__store.getState().srs).length)
    assert.ok(answered >= 100, `記録が ${answered} 語しかない`)
    await waitSaved(page, `Object.keys(state.srs).length === ${answered}`)
    await load(page, true)
    const kept = await page.evaluate(() => Object.keys(window.__store.getState().srs).length)
    assert.equal(kept, answered, '読み直したら記録が消えた')
    assert.equal(await page.evaluate(() => localStorage.getItem('eigo-quest')), null)
    assert.deepEqual(errors, [])
  } finally {
    await context.close()
  }
})

test('保存できない端末（IndexedDB なし・localStorage いっぱい）では知らせを出し、カードは進み、空きができて保存できたら知らせが消える', async () => {
  const { context, page, errors } = await openPhone({
    script: () => Object.defineProperty(window, 'indexedDB', { value: undefined, configurable: true }),
  })
  try {
    await page.evaluate(FILL_LOCAL_STORAGE)
    await page.evaluate(() => {
      const store = window.__store.getState()
      store.navigate('vocabStudy', { source: { type: 'level', levelId: 'pre1' }, title: '英検準1級', mode: 'study', returnTo: { screen: 'vocabLevels' } })
    })
    await page.waitForSelector('[data-vocab-study-actions]')
    const head = () => page.evaluate(() => document.querySelector('.study-app-content h2')?.textContent)
    const first = await head()
    await page.getByRole('button', { name: '覚えた👍', exact: true }).click()
    await page.waitForSelector('[data-save-failure-notice="quota"]')
    assert.notEqual(await head(), first, '保存できなくてもカードは進む')
    const notice = await page.locator('[data-save-failure-notice]').innerText()
    assert.match(notice, /学習の記録を保存できませんでした/)
    assert.match(notice, /端末の空き容量が足りません/)
    // 375px の画面で、知らせが横にはみ出さない。
    const overflow = await page.evaluate(() => document.querySelector('[data-save-failure-notice]').scrollWidth - document.querySelector('[data-save-failure-notice]').clientWidth)
    assert.ok(overflow <= 0)
    await page.evaluate(() => {
      for (const key of Object.keys(localStorage)) if (key.startsWith('filler')) localStorage.removeItem(key)
    })
    await page.getByRole('button', { name: 'まだ🤔', exact: true }).click()
    await page.waitForSelector('[data-save-failure-notice]', { state: 'detached' })
    assert.ok(await page.evaluate(() => localStorage.getItem('eigo-quest')?.length > 0))
    assert.deepEqual(errors, [])
  } finally {
    await context.close()
  }
})
