// 現代文アプリの画面の確認（依頼台帳 requests/2026-12-04-gendai-reading.json の screens-and-records、
// requests/2026-12-05-gendai-exam-courses.json の screens）。375px の幅の Chromium で動かし、次を確かめる。
//   入口   … ポータルの「国語アプリ」から「現代文」を押すとホームが開く（2026-12-08 に国語アプリの中へ）。高校入試・大学入試のコースを切り替えると、
//            そのコースの入試の型ごとの本文・進み具合・ルールへの入口が並ぶ。
//   ルール … 7つの段階のルールが（使う合図の欄なしで）コースごとに並び、段階で絞り込め、ルールから、そのコースの問題の本文へ移れる。
//   問題   … 全23本で、本文は全文・傍線部・空欄・段落番号・本文の前の説明・文章の見出し・資料が並び、
//            選ぶ問題（高校入試はア〜エ、大学入試はア〜オ）＋わからないと、抜き出しの入力欄で答え、
//            答え合わせで当てはめ方・根拠になる文・選択肢すべての説明（抜き出しは本文の答え）・ルールのカードが出る。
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
  GENDAI_COURSES,
  GENDAI_PASSAGES,
  GENDAI_QUIZ_DOMAIN,
  GENDAI_RULE_PHASES,
  gendaiChoiceOrder,
  gendaiQuestionId,
  gendaiRulesByPhase,
  gendaiRulesForCourse,
  materialTexts,
} from '../src/data/gendai/index.js'
import { contentQuizKey } from '../src/lib/contentProgress.js'

const SHOTS = process.env.GENDAI_SHOTS || ''
const shot = async (name) => {
  if (!SHOTS) return
  // 色が切りかわる途中（transition）を写さないよう、少し待ってから写す。
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: false })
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


test('ポータルの「国語アプリ」から「現代文」を押すとホームが開き、高校入試・大学入試のコースを切り替えると、そのコースの本文とルールの入口が並ぶ', async () => {
  await open('portal')
  await page.getByRole('button', { name: /国語アプリ/ }).first().click()
  await waitScreen('kokugoHome')
  await page.click('[data-kokugo-entry="gendai"]')
  await waitScreen('gendaiHome')
  assert.equal(await page.locator('[data-gendai-course]').count(), 2)
  for (const course of GENDAI_COURSES) {
    await page.click(`[data-gendai-course="${course.id}"]`)
    await settle()
    assert.equal((await current()).params.course, course.id)
    const ids = await page.locator('[data-gendai-passage]').evaluateAll((elements) => elements.map((element) => element.getAttribute('data-gendai-passage')))
    assert.deepEqual(ids, course.tracks.flatMap((track) => GENDAI_PASSAGES.filter((passage) => passage.track === track).map((passage) => passage.id)), course.id)
    const tracks = await page.locator('[data-gendai-track]').evaluateAll((elements) => elements.map((element) => element.getAttribute('data-gendai-track')))
    assert.deepEqual(tracks, course.tracks, course.id)
    assert.equal(await page.locator(`[data-gendai-status="${course.id}"]`).count(), 1)
    await shot(`home-${course.id}`)
    await checkWidth(`アプリのホーム（${course.label}）`)
  }
  await page.click('[data-gendai-open-rules]')
  await waitScreen('gendaiRules')
  assert.equal((await current()).params.course, 'univ')
})

test('ルールの一覧は7つの段階で、コースを切り替えるとそのコースのルールだけになり、段階で絞り込め、ルールからそのコースの問題の本文へ移れる', async () => {
  for (const course of GENDAI_COURSES) {
    await open('gendaiRules', { course: course.id })
    const rules = gendaiRulesForCourse(course.id)
    const shownAll = await page.locator('[data-gendai-rule]').evaluateAll((elements) => elements.map((element) => element.getAttribute('data-gendai-rule')))
    assert.deepEqual(shownAll, rules.map((rule) => rule.id), course.id)
    // 使う合図の欄はなくした（読み手の感じ方を手がかりにする書き方が混じっていたため。requests/2026-12-04-gendai-objective.json）
    for (const text of await page.locator('[data-gendai-rule]').allInnerTexts()) assert.ok(!text.includes('合図'), '使う合図の欄が出ている')
    await shot(`rules-${course.id}`)
    await checkWidth(`ルールの一覧（${course.label}）`)
    for (const phase of GENDAI_RULE_PHASES) {
      await page.getByRole('button', { name: new RegExp(phase.label) }).first().click()
      await settle()
      const shown = await page.locator('[data-gendai-rule]').evaluateAll((elements) => elements.map((element) => element.getAttribute('data-gendai-rule')))
      assert.deepEqual(shown, gendaiRulesByPhase(phase.id, course.id).map((rule) => rule.id), `${course.id} ${phase.id}`)
    }
    await page.getByRole('button', { name: /すべて/ }).first().click()
    await settle()
    for (const rule of rules) {
      const targets = await page.locator(`[data-gendai-rule="${rule.id}"] [data-gendai-rule-practice]`).evaluateAll((elements) => elements.map((element) => element.getAttribute('data-gendai-rule-practice').split('#')[0]))
      assert.ok(targets.length >= 1, `${course.id} ${rule.id}: 使う問題への入口`)
      for (const id of targets) assert.equal(GENDAI_PASSAGES.find((passage) => passage.id === id).course, course.id, `${course.id} ${rule.id}: ほかのコースの問題`)
    }
  }
  const first = page.locator('[data-gendai-rule-practice]').first()
  const target = (await first.getAttribute('data-gendai-rule-practice')).split('#')[0]
  await first.click()
  await waitScreen('gendaiLesson')
  assert.equal((await current()).params.passageId, target)
})

test('全23本で、本文・本文の前の説明・文章の見出し・資料がそろい、選ぶ問題と抜き出しに答えて答え合わせができ、結果が記録される', async () => {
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
    assert.equal(await page.locator('[data-gendai-lead]').count(), passage.lead ? 1 : 0, `${passage.id}: 本文の前の説明`)
    const sections = passage.sentences.filter((sentence) => sentence.section).map((sentence) => sentence.section)
    assert.deepEqual(await page.locator('[data-gendai-section]').evaluateAll((elements) => elements.map((element) => element.getAttribute('data-gendai-section'))), sections, `${passage.id}: 文章の見出し`)
    for (const material of passage.materials ?? []) {
      const box = page.locator(`[data-gendai-material="${material.id}"]`)
      assert.equal(await box.count(), 1, `${passage.id}: 資料 ${material.id}`)
      const shown = (await box.innerText()).replace(/\s/gu, '')
      for (const piece of materialTexts(material)) assert.ok(shown.includes(piece.replace(/\s/gu, '')), `${passage.id}: 資料 ${material.id}「${piece.slice(0, 12)}」`)
    }
    if (passage === GENDAI_PASSAGES[0]) await shot('lesson-top')
    if (SHOTS && passage.materials?.length) {
      await page.locator('[data-gendai-materials]').scrollIntoViewIfNeeded()
      await shot(`materials-${passage.id}`)
    }

    // 1問目は正解、2問目はまちがい、3問目からは「わからない」で答える。抜き出しは打ちこむ。
    for (const [index, lesson] of passage.lessons.entries()) {
      const questionId = gendaiQuestionId(passage, lesson)
      const box = page.locator(`[data-gendai-question="${questionId}"]`)
      if (lesson.type === 'extract') {
        const input = box.locator(`[data-gendai-extract-input="${questionId}"]`)
        assert.equal(await input.count(), 1, `${questionId}: 抜き出しの入力欄`)
        if (index === 0) await input.fill(lesson.answerText)
        else if (index === 1) await input.fill(lesson.answerText.slice(1))
        else await box.getByRole('button', { name: 'わからない🙈' }).click()
        continue
      }
      const count = lesson.choices.length
      const buttons = box.locator('button[aria-pressed]')
      assert.equal(await buttons.count(), count + 1, `${questionId}: 選択肢${count}つ＋わからない`)
      const order = gendaiChoiceOrder(passage, lesson)
      const shownTexts = await buttons.evaluateAll((elements, n) => elements.slice(0, n).map((element) => element.textContent.slice(1)), count)
      assert.deepEqual(shownTexts, order.map((choiceIndex) => lesson.choices[choiceIndex][0]), `${questionId}: 選択肢の順`)
      const correctPosition = order.indexOf(lesson.answer)
      if (index === 0) await buttons.nth(correctPosition).click()
      else if (index === 1) await buttons.nth((correctPosition + 1) % count).click()
      else await box.getByRole('button', { name: 'わからない🙈' }).click()
    }
    await checkWidth(`${passage.id}の問題`)
    if (SHOTS && passage.lessons.some((lesson) => lesson.type === 'extract') && passage.track === 'private') {
      await page.locator(`[data-gendai-question="${gendaiQuestionId(passage, passage.lessons.find((lesson) => lesson.type === 'extract'))}"]`).scrollIntoViewIfNeeded()
      await shot(`extract-${passage.id}`)
    }
    await page.click('[data-gendai-check]')
    await page.waitForSelector('[data-gendai-score]')
    assert.equal(await page.getAttribute('[data-gendai-score]', 'data-gendai-score'), `1/${passage.lessons.length}`)
    for (const lesson of passage.lessons) {
      const questionId = gendaiQuestionId(passage, lesson)
      const explanation = page.locator(`[data-gendai-explanation="${questionId}"]`)
      assert.ok((await explanation.innerText()).includes(lesson.how), `${questionId}: 当てはめ方`)
      if (lesson.type === 'extract') {
        assert.ok((await page.locator(`[data-gendai-question="${questionId}"] [data-gendai-extract-answer]`).innerText()).includes(lesson.answerText), `${questionId}: 抜き出しの答え`)
      } else {
        assert.equal(await explanation.locator('[data-choice-explanation]').count(), lesson.choices.length, `${questionId}: 選択肢すべての説明`)
      }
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
    assert.deepEqual(record, { results: passage.lessons.map((_, index) => (index === 0 ? 'correct' : 'wrong')), done: true }, passage.id)
  }

  const progress = await page.evaluate(() => {
    const content = window.__gendaiTest.progress(window.__gendaiTest.store.getState()).find((item) => item.id === 'gendai')
    return { total: content.progress.total, quizTotal: content.progress.quizTotal, quiz: content.progress.quiz }
  })
  const questions = GENDAI_PASSAGES.reduce((sum, passage) => sum + passage.lessons.length, 0)
  assert.equal(progress.total, 23)
  assert.equal(progress.quizTotal, 103)
  assert.equal(questions, 103)
  assert.equal(progress.quiz.correct, 23)
  assert.equal(progress.quiz.incorrect, 80)
})

test('375px の幅で、開いたどの画面も横にはみ出さない', () => {
  assert.deepEqual(overflow, [])
})
