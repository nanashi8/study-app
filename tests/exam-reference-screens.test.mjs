// 〔参考：◯◯〕が、参考にした入試のある教材の画面に出ることの確認（requests/2026-12-26-copyright-and-exam-credit.json）。
// 名前の中身は tests/copyright-and-exam-credit.test.mjs がデータで全件確かめる。ここでは375pxの幅で画面ごとの代表を開き、
// 名前が見えて横にはみ出さないことと、記録のない問題では何も出ないことを確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { startTalk } from '../src/lib/conversationStory.js'
import { SUBJECT_REFERENCE_RANGES } from '../src/data/exam-references/subjects.js'
import { COMPREHENSION_REFERENCE_RANGES } from '../src/data/exam-references/comprehension.js'
import { expandReferenceRanges } from '../src/lib/examReferences.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
let vite
let browser
let page
let base
const errors = []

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
  vite = await createServer({ root: ROOT, server: { port, strictPort: true, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'silent', cacheDir: 'node_modules/.vite-exam-reference-test', optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] } })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  page = await browser.newPage({ viewport: { width: 375, height: 740 } })
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const url = performance.getEntriesByType('resource').map((entry) => entry.name).find((name) => new URL(name).pathname === '/src/store/useStore.js')
    window.__store = (await import(url)).useStore
    window.__store.getState().setContentSetting(null, 'autoAdvanceCorrect', false)
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

async function open(screen, params, ready) {
  // 同じ画面を続けて開くと前の問題が残るので、いったん別の画面へ移る。
  await page.evaluate(() => window.__store.getState().navigate('portal', {}))
  await page.waitForFunction(() => !document.querySelector('[data-subject-practice-question], [data-math-exam-question], [data-kokugo-question]'))
  await page.evaluate(([name, value]) => window.__store.getState().navigate(name, value), [screen, params])
  await page.waitForSelector(ready, { timeout: 12_000 })
}

async function shown(name, label) {
  const mark = page.locator('[data-exam-reference]').first()
  await mark.waitFor({ timeout: 10_000 })
  await mark.scrollIntoViewIfNeeded()
  assert.equal(await mark.innerText(), `〔参考：${name}〕`, label)
  const box = await mark.boundingBox()
  assert.ok(box.x >= 0 && box.x + box.width <= 375, `${label}: 横にはみ出す`)
}

test('社会・理科の演習は、参考にした都道府県・共通テストを出し、記録のない問題では何も出さない', async () => {
  for (const [screen, id, name] of [['socialPractice', 'geo-01-q10', '神奈川県'], ['socialPractice', 'gso-01-q20', '共通テスト'], ['sciencePractice', 'sc1-01-q10', null]]) {
    const expected = name ?? expandReferenceRanges(SUBJECT_REFERENCE_RANGES, '-q').get(id)
    await open(screen, { ids: [id], preserveOrder: true }, `[data-subject-practice-question="${id}"]`)
    await shown(expected, id)
  }
  await open('socialPractice', { ids: ['geo-01-q01'], preserveOrder: true }, '[data-subject-practice-question="geo-01-q01"]')
  assert.equal(await page.locator('[data-exam-reference]').count(), 0)
})

test('数学の入試の計算・入試演習に出る。もとからの自作の問題には出ない', async () => {
  await open('mathCalcSolve', { ids: ['mc-seq-16'] }, '[data-math-calc-question="mc-seq-16"]')
  await shown('佐賀大', 'mc-seq-16')
  await open('mathExamSolve', { ids: ['mx-expr1-13'] }, '[data-math-exam-question="mx-expr1-13"]')
  await shown('青森県・秋田県', 'mx-expr1-13')
  await open('mathExamSolve', { ids: ['mx-expr1-01'] }, '[data-math-exam-question="mx-expr1-01"]')
  assert.equal(await page.locator('[data-exam-reference]').count(), 0)
})

test('英作文のテーマ別・文法別と会話表現に出る', async () => {
  await open('writingPlay', { exerciseId: 'wt_5_important_thing' }, '[data-writing-exam]')
  await shown('長野県', 'テーマ別')
  await open('writingExam', { unitId: 'wx_5_be', mode: 'free' }, '[data-exam-reference]')
  await shown('神奈川県・名古屋市立大', '文法別')
  const story = startTalk({ ...await page.evaluate(() => JSON.parse(JSON.stringify(window.__store.getState().conversationStory ?? {}))), level: 'senior' }, { kind: 'scene', id: 's6-movie' }, { seed: 7 })
  await page.evaluate((session) => {
    window.__store.setState((state) => ({ conversationStory: { ...state.conversationStory, level: 'senior', session } }))
    window.__store.getState().navigate('conversationPlay')
  }, story)
  await page.waitForSelector('[data-conversation-title]', { timeout: 12_000 })
  await shown('同志社大', '会話表現')
})

test('英語の長文の設問とリスニングは、答えたあとの解説の下に出る', async () => {
  // 参考の名前は記録から引く。大学入試の段に足した設問（6問目）と、足したリスニング（21番から）の最初の問題を開く。
  const passageId = 'p_pre2_pond_comeback'
  const readingName = expandReferenceRanges(COMPREHENSION_REFERENCE_RANGES, '#').get(`${passageId}#06`)
  assert.ok(readingName, '長文の参考')
  await open('reader', { passageId, readingView: 'check' }, `[data-reading-check-under-passage="${passageId}"]`)
  assert.equal(await page.locator('[data-exam-reference]').count(), 0, '長文：答える前は出さない')
  const question = page.locator(`[data-reading-check-under-passage="${passageId}"] [data-reading-question-type]`).nth(5)
  await question.locator('button').first().click()
  await question.locator('[data-reading-question-graded]').waitFor({ timeout: 10_000 })
  await shown(readingName, '長文')

  // リスニングは、もとからの問題（1番）には出ず、足した問題（25番）に出る。
  const names = expandReferenceRanges(COMPREHENSION_REFERENCE_RANGES, '_')
  for (const id of ['listen_2_01', 'listen_2_25']) {
    await open('listeningQuiz', { source: { type: 'listeningList', ids: [id] }, size: 0 }, `[aria-controls="listening-transcript-${id}"]`)
    assert.equal(await page.locator('[data-exam-reference]').count(), 0, `${id}：答える前は出さない`)
    await page.getByRole('button', { name: /わからない/u }).click()
    await page.locator('[data-listening-explanation]').waitFor({ timeout: 10_000 })
    if (id === 'listen_2_25') await shown(names.get(id), id)
    else assert.equal(await page.locator('[data-exam-reference]').count(), 0, `${id}：記録がないのに出る`)
  }
})

test('漢文の読解は、答える前は傍線部を白文で出し、答えたあとに訓点・書き下し文・訳・竪点を出す。375px で横にはみ出さない', async () => {
  const wide = () => page.evaluate(() => {
    const frame = document.querySelector('.study-app-content')
    return Math.max(frame.scrollWidth - frame.clientWidth, document.documentElement.scrollWidth - innerWidth)
  })
  await open('kanbunReadingQuiz', { ids: ['kr_hakuraku_2'], preserveOrder: true }, '[data-kanbun-reading-passage]')
  await shown('共通テスト', '漢文の読解')
  const target = page.locator('[data-kanbun-reading-target]')
  assert.equal((await target.first().innerText()).replace(/\s/gu, ''), '不以千里称也', '答える前の傍線部は白文')
  // 本文の中の「駢死」は、二字を続けて読む竪点の線でつなぐ。
  assert.ok(await page.locator('[data-kanbun-linking-mark]').count() >= 1)
  assert.equal(await page.locator('[data-kanbun-reading-passage]').getByText('その馬が千里を走れることを').count(), 0, '答える前に訳を出さない')
  assert.ok(await wide() <= 0, '答える前に横にはみ出す')
  await page.getByRole('button', { name: /千里を以て称せられざるなり/u }).first().click()
  await page.getByText('選択肢解説').first().waitFor({ timeout: 10_000 })
  assert.match((await target.first().innerText()).replace(/\s/gu, ''), /セラレ/u, '答えたあとの傍線部に送り仮名')
  assert.ok(await page.locator('[data-kanbun-reading-passage]').getByText('その馬が千里を走れることを').count() >= 1)
  assert.ok(await wide() <= 0, '答えたあとに横にはみ出す')
})

test('国語の語彙は答えの面と答え合わせに、現代文は題の下に出る', async () => {
  await open('kokugoVocabStudy', { ids: ['kw-偉大'], domain: 'kanjiWrite', preserveOrder: true }, 'text=思い出してからタップ')
  assert.equal(await page.locator('[data-exam-reference]').count(), 0, '答えを見る前は出さない')
  await page.locator('text=思い出してからタップ').click()
  await shown('共通テスト・南山大・日本経済大', '暗記')
  await open('kokugoVocabQuiz', { ids: ['kw-偉大'], domain: 'kanjiWrite', preserveOrder: true }, '[data-kokugo-question]')
  await page.locator('.mt-4.space-y-2\\.5 button').first().click()
  await page.waitForSelector('[data-kokugo-answer-detail]', { timeout: 10_000 })
  await shown('共通テスト・南山大・日本経済大', 'テスト')
  await open('gendaiLesson', { passageId: 'gd_ct_mitate' }, '[data-gendai-step-words], [data-exam-reference]')
  await shown('共通テスト', '現代文')
  assert.deepEqual(errors, [])
})
