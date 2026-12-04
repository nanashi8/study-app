// 現代文アプリの画面の確認（依頼台帳 requests/2026-12-04-gendai-reading.json の screens-and-records）。
// 375px の幅の Chromium で動かし、次を確かめる。
//   入口   … ポータルに「現代文アプリ」が並び、押すとアプリのホーム（進み具合・ルールへの入口・読解問題10本）が開く。
//   ルール … 6つの段階・28のルールが（使う合図の欄なしで）並び、段階で絞り込め、ルールから、それを使う問題の本文へ移れる。
//   問題   … 全10本で、本文は全文・傍線部・空欄・段落番号が並び、3問をア〜エ＋わからないで答え、
//            答え合わせで当てはめ方・根拠になる文・4つの選択肢すべての説明・ルールのカードが出る。
//   記録   … 答え合わせで、問題ごとの結果と読んだ本文が記録され、全教材の進み具合に現代文の読解として数えられる。
//   幅     … 開いたどの画面も、375px の幅で横にはみ出さない。
// GENDAI_SHOTS に書き出し先のフォルダを入れると、画面の写真を残す（人が見て確かめる用）。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import {
  GENDAI_PASSAGES,
  GENDAI_QUIZ_DOMAIN,
  GENDAI_RULES,
  GENDAI_RULE_PHASES,
  gendaiChoiceOrder,
  gendaiQuestionId,
  gendaiRulesByPhase,
} from '../src/data/gendai/index.js'
import { contentQuizKey } from '../src/lib/contentProgress.js'

const SHOTS = process.env.GENDAI_SHOTS || ''
const shot = async (name) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: false })
}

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
    if (window.__gendaiTest) return
    const moduleUrl = (path) => performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    const { buildLearningContentProgress } = await import(moduleUrl('/src/lib/learningContentProgress.js') ?? '/src/lib/learningContentProgress.js')
    window.__gendaiTest = { store: useStore, progress: buildLearningContentProgress }
  })
}

const current = () => page.evaluate(() => {
  const state = window.__gendaiTest.store.getState()
  return { screen: state.screen, params: JSON.parse(JSON.stringify(state.params ?? {})) }
})

async function waitScreen(screen) {
  await page.waitForFunction((name) => {
    const main = document.querySelector('.study-app-content')
    return window.__gendaiTest?.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中')
  }, screen, { timeout: 30_000 })
  await settle()
}

async function open(screen, params = {}) {
  await page.evaluate(([name, screenParams]) => {
    const state = window.__gendaiTest.store.getState()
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
    cacheDir: 'node_modules/.vite-gendai-test',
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
  await browser?.close()
  await vite?.close()
})


test('ポータルに「現代文アプリ」が並び、押すとアプリのホームが開いて、読解問題10本とルールの入口が並ぶ', async () => {
  await open('portal')
  await page.getByRole('button', { name: /現代文アプリ/ }).first().click()
  await waitScreen('gendaiHome')
  const ids = await page.locator('[data-gendai-passage]').evaluateAll((elements) => elements.map((element) => element.getAttribute('data-gendai-passage')))
  assert.deepEqual(ids, GENDAI_PASSAGES.map((passage) => passage.id))
  assert.equal(await page.locator('[data-gendai-status]').count(), 1)
  await shot('home')
  await checkWidth('アプリのホーム')
  await page.click('[data-gendai-open-rules]')
  await waitScreen('gendaiRules')
})

test('ルールの一覧は6つの段階・28のルールで、段階で絞り込め、ルールから使う問題の本文へ移れる', async () => {
  await open('gendaiRules')
  assert.equal(await page.locator('[data-gendai-rule]').count(), GENDAI_RULES.length)
  // 使う合図の欄はなくした（読み手の感じ方を手がかりにする書き方が混じっていたため。requests/2026-12-04-gendai-objective.json）
  for (const text of await page.locator('[data-gendai-rule]').allInnerTexts()) assert.ok(!text.includes('合図'), '使う合図の欄が出ている')
  await shot('rules')
  await checkWidth('ルールの一覧')
  for (const phase of GENDAI_RULE_PHASES) {
    await page.getByRole('button', { name: new RegExp(phase.label) }).first().click()
    await settle()
    const shown = await page.locator('[data-gendai-rule]').evaluateAll((elements) => elements.map((element) => element.getAttribute('data-gendai-rule')))
    assert.deepEqual(shown, gendaiRulesByPhase(phase.id).map((rule) => rule.id), phase.id)
  }
  await page.getByRole('button', { name: /すべて/ }).first().click()
  await settle()
  for (const rule of GENDAI_RULES) {
    assert.ok(await page.locator(`[data-gendai-rule="${rule.id}"] [data-gendai-rule-practice]`).count() >= 1, `${rule.id}: 使う問題への入口`)
  }
  const first = page.locator('[data-gendai-rule-practice]').first()
  const target = (await first.getAttribute('data-gendai-rule-practice')).split('#')[0]
  await first.click()
  await waitScreen('gendaiLesson')
  assert.equal((await current()).params.passageId, target)
})

test('全10本で、本文・3問の答え合わせがそろい、結果が記録される', async () => {
  await page.evaluate(() => sessionStorage.clear())
  for (const passage of GENDAI_PASSAGES) {
    await open('gendaiLesson', { passageId: passage.id })
    const text = await page.locator('[data-gendai-passage-text]').innerText()
    const plain = text.replace(/\s/gu, '')
    for (const [index, sentence] of passage.sentences.entries()) {
      const blanks = (passage.blanks ?? []).filter((blank) => blank.sentence === index)
      let expected = sentence.text
      for (const blank of blanks) expected = expected.replace(blank.text, `【${blank.id}】`)
      assert.ok(plain.replace(/[0-9A-Z]/gu, '').includes(expected.replace(/[0-9A-Z]/gu, '').replace(/\s/gu, '')), `${passage.id}: 本文 第${index + 1}文`)
    }
    for (const mark of passage.marks ?? []) assert.equal(await page.locator(`[data-gendai-mark="${mark.id}"]`).count(), 1, `${passage.id}: 傍線部${mark.id}`)
    for (const blank of passage.blanks ?? []) assert.equal(await page.locator(`[data-gendai-blank="${blank.id}"]`).count(), 1, `${passage.id}: 空欄${blank.id}`)
    assert.equal(await page.locator('[data-gendai-paragraph-number]').count(), passage.numbered ? passage.sentences.filter((s) => s.paragraphStart).length : 0)
    if (passage === GENDAI_PASSAGES[0]) await shot('lesson-top')

    // 1問目は正解、2問目はまちがい、3問目は「わからない」で答える。
    for (const [index, lesson] of passage.lessons.entries()) {
      const questionId = gendaiQuestionId(passage, lesson)
      const box = page.locator(`[data-gendai-question="${questionId}"]`)
      const buttons = box.locator('button[aria-pressed]')
      assert.equal(await buttons.count(), 5, `${questionId}: ア〜エ＋わからない`)
      const order = gendaiChoiceOrder(passage, lesson)
      const shownTexts = await buttons.evaluateAll((elements) => elements.slice(0, 4).map((element) => element.textContent.slice(1)))
      assert.deepEqual(shownTexts, order.map((choiceIndex) => lesson.choices[choiceIndex][0]), `${questionId}: 選択肢の順`)
      const correctPosition = order.indexOf(lesson.answer)
      if (index === 0) await buttons.nth(correctPosition).click()
      else if (index === 1) await buttons.nth((correctPosition + 1) % 4).click()
      else await box.getByRole('button', { name: 'わからない🙈' }).click()
    }
    await checkWidth(`${passage.id}の問題`)
    await page.click('[data-gendai-check]')
    await page.waitForSelector('[data-gendai-score]')
    assert.equal(await page.getAttribute('[data-gendai-score]', 'data-gendai-score'), `1/${passage.lessons.length}`)
    for (const lesson of passage.lessons) {
      const questionId = gendaiQuestionId(passage, lesson)
      const explanation = page.locator(`[data-gendai-explanation="${questionId}"]`)
      assert.ok((await explanation.innerText()).includes(lesson.how), `${questionId}: 当てはめ方`)
      assert.equal(await explanation.locator('[data-choice-explanation]').count(), 4, `${questionId}: 4つの選択肢すべての説明`)
      assert.equal(await explanation.locator(`[data-gendai-rule="${lesson.rule}"]`).count(), 1, `${questionId}: ルールのカード`)
      assert.ok(!(await explanation.locator(`[data-gendai-rule="${lesson.rule}"]`).innerText()).includes('合図'), `${questionId}: ルールのカードに使う合図が出ている`)
    }
    if (passage === GENDAI_PASSAGES[0]) {
      await page.locator(`[data-gendai-explanation="${gendaiQuestionId(passage, passage.lessons[0])}"]`).scrollIntoViewIfNeeded()
      await shot('lesson-explanation')
    }
    await checkWidth(`${passage.id}の答え合わせ`)

    const record = await page.evaluate(([keys, id]) => {
      const state = window.__gendaiTest.store.getState()
      return {
        results: keys.map((key) => state.contentQuizResults[key]?.lastResult ?? null),
        done: state.readingsDone.includes(id),
      }
    }, [passage.lessons.map((lesson) => contentQuizKey(GENDAI_QUIZ_DOMAIN, gendaiQuestionId(passage, lesson))), passage.id])
    assert.deepEqual(record, { results: ['correct', 'wrong', 'wrong'], done: true }, passage.id)
  }

  const progress = await page.evaluate(() => {
    const content = window.__gendaiTest.progress(window.__gendaiTest.store.getState()).find((item) => item.id === 'gendai')
    return { total: content.progress.total, quizTotal: content.progress.quizTotal, quiz: content.progress.quiz }
  })
  assert.equal(progress.total, 10)
  assert.equal(progress.quizTotal, 30)
  assert.equal(progress.quiz.correct, 10)
  assert.equal(progress.quiz.incorrect, 20)
})

test('375px の幅で、開いたどの画面も横にはみ出さない', () => {
  assert.deepEqual(overflow, [])
})
