// 長い進捗コードを画面に出さず、「記録を保存」「記録を開く」のファイルで記録を持ち運ぶ
// （requests/2026-12-25-progress-save-file.json）。
// 保存の分かれ道と全項目の往復はデータで、画面でしか分からないこと（ボタン1つで保存・開いて続きから・375px）はブラウザで確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { isDeepStrictEqual } from 'node:util'
import { readFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import {
  canShareProgressFile, codeFromText, formatSavedAt, keepRecordsOnDevice, LAST_SAVED_NAME,
  loadLastSavedAt, progressFileName, rememberSavedAt, saveProgressFile,
} from '../src/lib/progressFile.js'
import { encodeProgress, PERSISTED_PROGRESS_FIELDS, selectProgressState } from '../src/lib/progressCode.js'
import { DIAGNOSTIC_QUESTIONS } from '../src/data/diagnostic.js'
import { scoreDiagnostic } from '../src/lib/diagnostic.js'
import { MATH_EXAM_PROBLEMS } from '../src/data/math-exam.js'
import { normalizeCustomCard } from '../src/lib/customCards.js'
import { normalizeCustomWord } from '../src/lib/customWords.js'
import { AFTER_SCHOOL_BRANCHES } from '../src/lib/afterSchoolBonds.js'
import { AFTER_SCHOOL_STORY_ARCS } from '../src/lib/storyProgression.js'
import { BATTLE_THEMES } from '../src/lib/battleThemes.js'
import { ALL_WORDS } from '../src/data/vocab.js'
import { useStore } from '../src/store/useStore.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SHOTS = process.env.PROGRESS_FILE_SHOTS // 画面の写しを置くフォルダ（確かめるときだけ渡す）
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const DATE = new Date(2026, 11, 5, 9, 7)

// 値を入れた記録の見本。読み戻す処理を一度通して、アプリが実際に持つ形にそろえてから比べる。
const record = { box: 2, due: 20900 }
const SAMPLE = {
  ...Object.fromEntries(PERSISTED_PROGRESS_FIELDS.filter((field) => /Srs$|^srs$/u.test(field)).map((field) => [field, { [`${field}-1`]: record }])),
  vocabHistory: ['future'],
  myGrammarList: ['g-1'],
  writingProgress: { 'w-1': { done: true } },
  readingsDone: ['r-1'],
  mathDone: ['m-1'],
  mathMastery: { pn: 82 },
  skillStats: { vocab: { correct: 3, answered: 4 } },
  diagnosticAttempt: 3,
  diagnosticSeed: 12345,
  engPos: 4,
  grammarStrandPos: { tense: 2 },
  battleRelicLevel: 3,
  battleStars: 500,
  battleXpSpent: 10,
  battleThemeId: BATTLE_THEMES[1].id,
  battleStudentId: 'ren',
  battleTraitInvestments: { mio: { insight: 1 } },
  afterSchoolBonds: { mio: { points: 2, visits: 1 } },
  unlockedBattleStudentIds: ['mio', 'ren'],
  storyKeyVisualAlbum: { events: [{ branchId: AFTER_SCHOOL_BRANCHES[0].id, storyArcId: AFTER_SCHOOL_STORY_ARCS[0].id }], teacherVictories: [] },
  conversationStory: { level: null, stays: {}, recent: ['j1-test'] },
  battleStoryStep: 1,
  battleStoryLastDay: 20900,
  portalOrder: ['math-quest', 'eigo-quest'],
  portalHidden: ['science-quest'],
  stats: { xp: 20, streak: 6, day: 20900, todayCount: 2, answered: 40, correct: 30 },
  settings: { ttsRate: 0.8, dailyGoal: 30 },
}
// 形の決まりが細かい項目は、画面が使うのと同じ操作で記録を入れる。
function fillWithActions() {
  const store = useStore.getState()
  const now = 1_800_000_000_000
  store.importCustomLibrary({
    words: [normalizeCustomWord({ id: 'u-save', word: 'record', meanings: '記録', createdAt: 1 }, { now })],
    cards: [normalizeCustomCard({ id: 'c-save', template: 'other', front: '用語', back: '意味', createdAt: 1 }, { now })],
    categories: [{ id: 'cat-save', title: 'テスト前', subject: null, template: null }],
  }, 'merge')
  store.toggleNotebookItem('vocab', ALL_WORDS[0].id)
  store.recordGrammarReference('gref_test', 'understood')
  store.recordMathStory('mh-test', 'understood')
  store.recordMathExamAttempt(MATH_EXAM_PROBLEMS[0].id, 'solved', 60)
  store.recordSubjectPractice('social', 'geo-01-q01', 'correct', 30)
  store.recordSubjectPractice('science', 'sc1-01-q01', 'correct', 30)
  store.startGrammarDiagnostic('nankan')
  store.startSubjectDiagnostic('social')
  store.recordSubjectDiagnosticAnswer('social', 'geo-01', 'geo-01-q30', true)
  store.startSubjectDiagnostic('science')
  store.recordDiagnosticResult(scoreDiagnostic(Object.fromEntries(DIAGNOSTIC_QUESTIONS.map((question) => [question.id, question.answer]))))
  // 解き終えると途中の答えは消えるので、次の回を1問だけ解いた形で入れる（requests/2026-12-30-diagnostic-straight-through.json）。
  store.beginDiagnosticAttempt()
  store.recordDiagnosticAnswer(DIAGNOSTIC_QUESTIONS[0].id, DIAGNOSTIC_QUESTIONS[0].answer)
  store.recordDragonVeinSession({ sessionId: 'save-1', source: 'vocab', correct: 3, answered: 4 })
}
const plain = (value) => JSON.parse(JSON.stringify(value))

test('ファイルに保存して開くと、端末に保存する全項目が同じ値で戻る（以前のコードも同じ形）', () => {
  const original = useStore.getState()
  try {
    useStore.getState().importCode(encodeProgress({ ...selectProgressState(useStore.getInitialState()), ...SAMPLE }))
    fillWithActions()
    // 一度ファイルを通し、アプリが読み戻す形にそろえた値を元にする。
    useStore.getState().importCode(encodeProgress(useStore.getState()))
    const saved = plain(selectProgressState(useStore.getState()))
    const file = `${encodeProgress(useStore.getState())}\n`
    useStore.setState(useStore.getInitialState(), true)
    const empty = plain(selectProgressState(useStore.getState()))
    assert.deepEqual(PERSISTED_PROGRESS_FIELDS.filter((field) => isDeepStrictEqual(saved[field], empty[field])), [], '見本の値が入っていない項目')
    useStore.getState().importCode(codeFromText(file))
    const opened = plain(selectProgressState(useStore.getState()))
    for (const field of PERSISTED_PROGRESS_FIELDS) assert.deepEqual(opened[field], saved[field], field)
  } finally {
    useStore.setState(original, true)
  }
})

test('ファイルの文字からコードを取り出し、関係のない文字なら null', () => {
  assert.equal(codeFromText('﻿EQ1-abc+-$\r\n'), 'EQ1-abc+-$')
  assert.equal(codeFromText('買い物メモ'), null)
  assert.equal(progressFileName(DATE), 'スタディアプリの記録-20261205.txt')
  assert.equal(formatSavedAt(DATE.getTime()), '2026年12月5日 09:07')
})

function fakeEnv({ coarse = false, share, picker, canShare = true } = {}) {
  const calls = []
  return {
    calls,
    matchMedia: () => ({ matches: coarse }),
    navigator: share ? { canShare: () => canShare, share: async (data) => { calls.push(['share', data]); await share() } } : {},
    ...(picker ? { showSaveFilePicker: async (options) => { calls.push(['picker', options]); return picker(calls) } } : {}),
    URL: { createObjectURL: (file) => { calls.push(['download', file]); return 'blob:x' }, revokeObjectURL() {} },
    document: { createElement: () => ({ click() { calls.push(['click', this.download]) } }) },
    setTimeout() {},
  }
}
const abort = () => { throw Object.assign(new Error('閉じた'), { name: 'AbortError' }) }
const names = (env) => env.calls.map(([name]) => name)

test('保存：スマホは共有画面・パソコンは保存先を選ぶ窓・どちらもなければダウンロード', async () => {
  const phone = fakeEnv({ coarse: true, share: () => {} })
  assert.equal(canShareProgressFile(phone), true)
  assert.equal(await saveProgressFile('EQ1-abc', phone, DATE), 'shared')
  assert.deepEqual(names(phone), ['share'])
  const [file] = phone.calls[0][1].files
  assert.equal(file.name, 'スタディアプリの記録-20261205.txt')
  assert.equal(await file.text(), 'EQ1-abc\n')

  const desktop = fakeEnv({
    share: () => {},
    picker: (calls) => ({ createWritable: async () => ({ write: async (text) => calls.push(['write', text]), close: async () => calls.push(['close']) }) }),
  })
  assert.equal(await saveProgressFile('EQ1-abc', desktop, DATE), 'saved')
  assert.deepEqual(names(desktop), ['picker', 'write', 'close'])
  assert.equal(desktop.calls[1][1], 'EQ1-abc\n')

  const plainEnv = fakeEnv()
  assert.equal(await saveProgressFile('EQ1-abc', plainEnv, DATE), 'downloaded')
  assert.deepEqual(names(plainEnv), ['download', 'click'])
})

test('保存：本人が閉じたら何も保存せず、共有や窓が使えないだけならダウンロードにする', async () => {
  for (const env of [fakeEnv({ coarse: true, share: abort }), fakeEnv({ picker: abort })]) {
    assert.equal(await saveProgressFile('EQ1-abc', env, DATE), 'cancelled')
    assert.ok(!names(env).includes('download'))
  }
  const broken = () => { throw new Error('使えない') }
  for (const env of [fakeEnv({ coarse: true, share: broken }), fakeEnv({ picker: broken }), fakeEnv({ coarse: true, share: broken, canShare: false })]) {
    assert.equal(await saveProgressFile('EQ1-abc', env, DATE), 'downloaded')
  }
})

test('最後に保存した日は端末だけに残し、学習の記録には載せない', async () => {
  const data = new Map()
  const storage = { getItem: async (name) => data.get(name) ?? null, setItem: (name, value) => data.set(name, value) }
  assert.equal(await loadLastSavedAt(storage), null)
  await rememberSavedAt(123, storage)
  assert.equal(await loadLastSavedAt(storage), 123)
  assert.deepEqual([...data.keys()], [LAST_SAVED_NAME])
  assert.equal(await loadLastSavedAt({ getItem: async () => { throw new Error('読めない') } }), null)
})

test('起動時に、記録を自動で消さないようブラウザに頼む（許可の窓が出る Firefox では頼まない）', async () => {
  let asked = 0
  const env = (persisted, userAgent = 'Safari') => ({ navigator: { userAgent, storage: { persisted: async () => persisted, persist: async () => { asked += 1; return true } } } })
  assert.equal(await keepRecordsOnDevice(env(false)), true)
  assert.equal(asked, 1)
  assert.equal(await keepRecordsOnDevice(env(true)), true)
  assert.equal(await keepRecordsOnDevice(env(false, 'Firefox/140')), false)
  assert.equal(await keepRecordsOnDevice({ navigator: {} }), false)
  assert.equal(asked, 1)
  assert.match(read('src/main.jsx'), /^\s+keepRecordsOnDevice\(\)$/mu)
})

test('長いコードを出す欄とコピーのボタンがなく、QR・コードへの案内も残っていない', () => {
  assert.doesNotMatch(read('src/components/ProgressBackup.jsx'), /<textarea|コードをコピー|clipboard/u)
  for (const path of ['src/lib/appMenu.js', 'src/components/SpeechSettings.jsx', 'src/screens/CustomWords.jsx']) {
    assert.doesNotMatch(read(path), /QR・コード|進捗コード・QR/u, path)
  }
})

let vite
let browser
let page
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
    cacheDir: 'node_modules/.vite-progress-file-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: SHOTS ? 2 : 1, isMobile: true, hasTouch: true, acceptDownloads: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  // 共有画面・保存先の窓はテストで押せないので、ダウンロードの道を通す（分かれ道は上のテストが確かめる）。
  await context.addInitScript(() => {
    delete window.showSaveFilePicker
    Object.defineProperty(Navigator.prototype, 'canShare', { value: () => false, configurable: true })
  })
  page = await context.newPage()
  await boot()
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

async function boot() {
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const url = performance.getEntriesByType('resource').map((entry) => entry.name).find((name) => new URL(name).pathname === '/src/store/useStore.js')
    window.__store = (await import(url)).useStore
  })
}
const setRecords = (srs) => page.evaluate((value) => window.__store.setState({ srs: value }), srs)
const words = () => page.evaluate(() => Object.keys(window.__store.getState().srs).length)
const shot = (name) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png` }) : null)
const openProgress = async () => {
  await page.evaluate(() => window.__store.getState().navigate('progress'))
  await page.waitForSelector('[data-progress-code-file-save]')
}

test('画面：1000語の記録をボタン1つで保存し、消えた端末でファイルを開くと続きから学習できる', async () => {
  await setRecords(Object.fromEntries(ALL_WORDS.slice(0, 1000).map((word, index) => [word.id, { box: index % 5, due: 20000 + index }])))
  await openProgress()
  const visible = await page.locator('.study-app-content').innerText()
  assert.doesNotMatch(visible, /EQ1-/u)
  assert.equal(await page.locator('textarea:visible').count(), 0)
  // 保存・開くの2つは、画面を動かさずに押せる所にある。
  for (const selector of ['[data-progress-code-file-save]', '[data-progress-code-file-open]']) {
    const box = await page.locator(selector).boundingBox()
    assert.ok(box.y >= 0 && box.y + box.height <= 740 && box.x >= 0 && box.x + box.width <= 375, `${selector} ${JSON.stringify(box)}`)
  }
  await shot('1-progress')
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('[data-progress-code-file-save]')])
  assert.match(download.suggestedFilename(), /^スタディアプリの記録-\d{8}\.txt$/u)
  const path = await download.path()
  assert.match(await readFile(path, 'utf8'), /^EQ1-\S+\n$/u)
  await page.waitForSelector('[data-progress-last-saved]')
  await shot('2-saved')

  await page.click('[data-progress-save-others] summary')
  await page.waitForSelector('[data-progress-qr-too-large]')

  await setRecords({})
  // 関係のないファイルは、記録に触らずに知らせる。
  await page.setInputFiles('[data-progress-code-file-input]', { name: 'memo.txt', mimeType: 'text/plain', buffer: Buffer.from('買い物') })
  await page.getByText('このファイルには学習の記録がありません').waitFor()
  assert.equal(await words(), 0)

  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-progress-code-file-open]')])
  await chooser.setFiles({ name: 'record.txt', mimeType: 'text/plain', buffer: await readFile(path) })
  await page.getByText('この内容で再開しますか？').waitFor()
  assert.equal(await words(), 0, '確かめる前に上書きした')
  assert.match(await page.locator('[data-sheet-layer]').innerText(), /1000\s+学習記録がある単語/u)
  await shot('3-confirm')
  await page.getByRole('button', { name: 'この内容で再開する' }).click()
  await page.waitForSelector('[data-progress-opened]')
  assert.equal(await words(), 1000)
  await shot('4-opened')
})

test('画面：以前のコードを貼っても開け、最後に保存した日は開き直しても残る', async () => {
  const code = encodeProgress({ ...selectProgressState(useStore.getInitialState()), srs: { future: record } })
  await page.waitForTimeout(500)
  await boot()
  await openProgress()
  await page.waitForSelector('[data-progress-last-saved]')
  await page.click('[data-progress-old-code] summary')
  await page.getByLabel('以前のコード').fill(code)
  await page.getByRole('button', { name: 'コードで開く' }).click()
  await page.getByRole('button', { name: 'この内容で再開する' }).click()
  await page.waitForSelector('[data-progress-opened]')
  assert.equal(await words(), 1)
})

test('画面：記録が少ないうちは、ほかの保存方法の中に QR が出る', async () => {
  await page.click('[data-progress-save-others] summary')
  await page.waitForSelector('[data-progress-save-others] canvas')
  await shot('5-others')
})

test('画面：リセットの前の保存でも、同じボタンでファイルに保存してリセットの確認へ戻れる', async () => {
  await page.evaluate(() => window.__store.getState().openSpeechSettings('menu'))
  await page.getByText('学習履歴を選んでリセット').first().click()
  await page.getByRole('button', { name: 'リセット前に記録を保存' }).click()
  const sheet = page.locator('[data-sheet-layer]')
  const [download] = await Promise.all([page.waitForEvent('download'), sheet.locator('[data-progress-code-file-save]').click()])
  assert.match(await readFile(await download.path(), 'utf8'), /^EQ1-\S+\n$/u)
  assert.equal(await sheet.locator('textarea').count(), 0)
  await shot('6-reset')
  await page.getByRole('button', { name: '保存を終えてリセット確認へ' }).click()
  await page.getByRole('button', { name: 'リセット前に記録を保存' }).waitFor()
})
