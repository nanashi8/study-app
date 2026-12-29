// 現代文アプリの画面の確認（依頼台帳 requests/2026-12-04-gendai-reading.json の screens-and-records、
// requests/2026-12-05-gendai-exam-courses.json の screens）。375px の幅の Chromium で動かし、次を確かめる。
//   入口   … ポータルの「国語アプリ」から「現代文」を押すとホームが開く（2026-12-08 に国語アプリの中へ）。高校入試・大学入試のコースを切り替えると、
//            そのコースの入試の型ごとの本文・進み具合・ルールへの入口が並ぶ。
//   ルール … 7つの段階のルールが（使う合図の欄なしで）コースごとに並び、段階で絞り込め、ルールから、そのコースの問題の本文へ移れる。
//   問題   … 全28本で、本文は全文・傍線部・空欄・段落番号・本文の前の説明・文章の見出し・資料が並び、
//            選ぶ問題（高校入試はア〜エ、大学入試はア〜オ）＋わからないと、抜き出しの入力欄で答え、
//            選んだとき（抜き出しは「答える」を押したとき）に、その問題だけ答え合わせし、当てはめ方・図解（図解のある問題）・
//            根拠になる文・選択肢すべての説明（抜き出しは本文の答え）・ルールのカードが出る（requests/2026-12-08-gendai-instant-answers-diagrams.json）。
//   記録   … 答えた問題ごとに結果が、全問に答えると読んだ本文が記録され、全教材の進み具合に現代文の読解として数えられる。
//   幅     … 開いたどの画面も、375px の幅で横にはみ出さない。
// GENDAI_SHOTS に書き出し先のフォルダを入れると、画面の写真を残す（人が見て確かめる用）。
import test, { after, before } from 'node:test'
import { markTextParts } from '../src/lib/markTextParts.js'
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
import { GENDAI_DIAGRAMS } from '../src/data/gendai/diagrams.js'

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
    return window.__gendaiTest?.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]')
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

test('ルールの一覧は7つの段階で、コースを切り替えるとそのコースのルールだけになり、段階で絞り込める（ルールから特定の問題へ行く入口は置かない）', async () => {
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
    // ルールの画面から特定の問題へ行く入口はなくした（2026-12-20、requests/2026-12-20-reading-method-with-marks.json。解き方は各問題の解説に書く）。
    assert.equal(await page.locator('[data-gendai-rule-practice]').count(), 0)
  }
})

// 答えた直後のその問題の解説を確かめる。
async function checkExplanation(passage, lesson) {
  const questionId = gendaiQuestionId(passage, lesson)
  const explanation = page.locator(`[data-gendai-explanation="${questionId}"]`)
  await explanation.waitFor({ timeout: 5_000 })
  // 解説の中の 記号{語} は図形として描かれる（字は語だけが出る）。空白は図形の余白で変わるので、詰めて比べる。
  const howText = markTextParts(lesson.how).map((part) => part.text ?? (part.kind === 'example' ? `（${part.word}）` : part.word ?? '')).join('').replace(/\s/gu, '')
  assert.ok((await explanation.innerText()).replace(/\s/gu, '').includes(howText), `${questionId}: 当てはめ方`)
  if (lesson.paraphrase) assert.equal(await explanation.locator('[data-paraphrase-trail]').count(), 1, `${questionId}: 言い換えを追う図解`)
  if (lesson.type === 'extract') {
    assert.ok((await page.locator(`[data-gendai-question="${questionId}"] [data-gendai-extract-answer]`).innerText()).includes(lesson.answerText), `${questionId}: 抜き出しの答え`)
  } else {
    assert.equal(await explanation.locator('[data-choice-explanation]').count(), lesson.choices.length, `${questionId}: 選択肢すべての説明`)
  }
  assert.equal(await explanation.locator(`[data-gendai-rule="${lesson.rule}"]`).count(), 1, `${questionId}: ルールのカード`)
  assert.ok(!(await explanation.locator(`[data-gendai-rule="${lesson.rule}"]`).innerText()).includes('合図'), `${questionId}: ルールのカードに使う合図が出ている`)
  const diagram = GENDAI_DIAGRAMS[questionId]
  const shown = explanation.locator(`[data-gendai-diagram="${questionId}"]`)
  if (diagram.skip) {
    assert.equal(await shown.count(), 0, `${questionId}: 図解を付けない問題に図解が出ている`)
    return
  }
  assert.equal(await shown.count(), 1, `${questionId}: 図解`)
  assert.equal(await shown.getAttribute('data-gendai-diagram-layout'), diagram.layout, `${questionId}: 図解の形`)
  const text = (await shown.innerText()).replace(/\s/gu, '')
  const pieces = [
    ...(diagram.boxes ?? []).flatMap((box) => box.texts),
    ...(diagram.sides ?? []).flatMap((side) => side.texts),
    ...(diagram.rows ?? []).flatMap((row) => (Array.isArray(row[1]) ? row[1] : [row[1]])),
    ...(diagram.claim?.texts ?? []),
  ]
  for (const piece of pieces) assert.ok(text.includes(piece.replace(/\s/gu, '')), `${questionId}: 図解の語句「${piece.slice(0, 12)}」`)
  // 筆者の主張などは色と印で目立たせる。
  assert.ok(await shown.locator('[data-gendai-diagram-box="claim"], [data-gendai-diagram-box="focus"]').count() >= 1, `${questionId}: 目立たせる所`)
  diagramsShown.add(questionId)
}

// 解説を閉じると、問題文と選択肢（抜き出しは入力欄と本文の答え）だけの表示に戻り、問題の頭へ送られて次の問題が見える。
// 上と下のどちらのボタンでも閉じられ、もう一度開ける（requests/2026-12-08-gendai-explanation-collapse.json）。
async function checkCollapse(passage, lesson, index) {
  const questionId = gendaiQuestionId(passage, lesson)
  const box = page.locator(`[data-gendai-question="${questionId}"]`)
  const explanation = page.locator(`[data-gendai-explanation="${questionId}"]`)
  const toggle = (where) => box.locator(`[data-gendai-explanation-toggle="${questionId}"][data-gendai-explanation-toggle-where="${where}"]`)
  // 縦書きなので、問題は左へ並び、開いた解説の分だけ横に伸びる（requests/2026-12-28-kokugo-vertical-app.json）。
  const openWidth = (await box.boundingBox()).width
  const closeWith = async (where) => {
    await toggle(where).click()
    await settle()
    assert.equal(await explanation.count(), 0, `${questionId}: ${where}のボタンで閉じない`)
    assert.equal(await toggle('top').getAttribute('aria-expanded'), 'false', `${questionId}: 閉じた印`)
    assert.equal(await box.locator('[data-gendai-diagram]').count(), 0, `${questionId}: 閉じても図解が残る`)
    assert.ok((await box.innerText()).includes(lesson.question), `${questionId}: 閉じたら問題文が消えた`)
    if (lesson.type === 'extract') assert.equal(await box.locator('[data-gendai-extract-answer]').count(), 1, `${questionId}: 閉じても本文の答えは残る`)
    else assert.equal(await box.locator('button[aria-pressed]').count(), lesson.choices.length + 1, `${questionId}: 閉じても選択肢は残る`)
    const closedWidth = (await box.boundingBox()).width
    assert.ok(closedWidth < openWidth, `${questionId}: 閉じても縮まない（${openWidth}→${closedWidth}）`)
    // 問題の頭へ送られ、次の問題の頭が見える。
    const top = await box.evaluate((element) => {
      const scroller = element.closest('[data-return-scroll]')
      return scroller.getBoundingClientRect().right - element.getBoundingClientRect().right
    })
    assert.ok(top >= -2 && top <= 40, `${questionId}: 閉じたあと問題の頭へ送られない（${Math.round(top)}px）`)
    const next = passage.lessons[index + 1]
    if (next && closedWidth < 240) {
      const nextTop = await page.locator(`[data-gendai-question="${gendaiQuestionId(passage, next)}"]`).evaluate((element) => {
        const scroller = element.closest('[data-return-scroll]').getBoundingClientRect()
        return { right: element.getBoundingClientRect().right, left: scroller.left }
      })
      assert.ok(nextTop.right > nextTop.left, `${questionId}: 閉じても次の問題が見えない`)
    }
  }
  await closeWith('top')
  await toggle('top').click()
  await explanation.waitFor({ timeout: 5_000 })
  const howText = markTextParts(lesson.how).map((part) => part.text ?? (part.kind === 'example' ? `（${part.word}）` : part.word ?? '')).join('').replace(/\s/gu, '')
  assert.ok((await explanation.innerText()).replace(/\s/gu, '').includes(howText), `${questionId}: 開き直しても解説が出ない`)
  await closeWith('bottom')
  await toggle('top').click()
  await explanation.waitFor({ timeout: 5_000 })
  collapsed.add(questionId)
}
const collapsed = new Set()
const diagramsShown = new Set()

test('全28本で、本文・本文の前の説明・文章の見出し・資料がそろい、選ぶ問題と抜き出しに答えるとその問題がすぐ答え合わせされ、結果が記録される', async () => {
  await page.evaluate(() => sessionStorage.clear())
  for (const passage of GENDAI_PASSAGES) {
    await open('gendaiLesson', { passageId: passage.id })
    // 論理の印の札（A・B・＝ など。requests/2026-12-18-gendai-reading-structure.json）は本文の字ではないので除いて比べる。
    const text = await page.locator('[data-gendai-plain-text]').evaluate((box) => {
      const copy = box.cloneNode(true)
      copy.querySelectorAll('[data-gendai-logic-badge]').forEach((badge) => badge.remove())
      return copy.textContent
    })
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

    // 問題は④問題の段（requests/2026-12-18-gendai-reading-structure.json で本文の画面を ①準備 ②本文 ③構造 ④問題 に分けた）。
    await open('gendaiLesson', { passageId: passage.id, readingView: 'check' })
    await page.waitForSelector('[data-gendai-step-check]')
    // 1問目は正解、2問目はまちがい、3問目からは「わからない」で答える。抜き出しは打ちこむ。
    for (const [index, lesson] of passage.lessons.entries()) {
      const questionId = gendaiQuestionId(passage, lesson)
      const box = page.locator(`[data-gendai-question="${questionId}"]`)
      // 答える前は、その問題の解説は出ていない。
      assert.equal(await page.locator(`[data-gendai-explanation="${questionId}"]`).count(), 0, `${questionId}: 答える前に解説が出ている`)
      if (lesson.type === 'extract') {
        const writer = box.locator(`[data-gendai-extract-open="${questionId}"]`)
        assert.equal(await writer.count(), 1, `${questionId}: 抜き出しの入力欄`)
        if (index <= 1) {
          const answer = index === 0 ? lesson.answerText : lesson.answerText.slice(1)
          // 縦の欄を押すと下から欄が開き、そこで打って「決める」と、縦の欄に映る。
          await writer.click()
          await page.locator(`[data-gendai-extract-input="${questionId}"]`).fill(answer)
          await page.locator('[data-gendai-extract-done]').click()
          assert.equal((await writer.textContent()).trim(), answer, `${questionId}: 打った字が縦の欄に映らない`)
          // 打っただけでは答え合わせしない。「答える」を押すと答え合わせする。
          assert.equal(await page.locator(`[data-gendai-explanation="${questionId}"]`).count(), 0, `${questionId}: 打っただけで解説が出ている`)
          await box.locator(`[data-gendai-extract-submit="${questionId}"]`).click()
        } else await box.getByRole('button', { name: 'わからない🙈' }).click()
        await checkExplanation(passage, lesson)
        await checkCollapse(passage, lesson, index)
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
      await checkExplanation(passage, lesson)
      await checkCollapse(passage, lesson, index)
      if (index < passage.lessons.length - 1) assert.equal(await page.locator('[data-gendai-score]').count(), 0, `${questionId}: 全問に答える前に点数が出ている`)
    }
    await checkWidth(`${passage.id}の問題`)
    if (SHOTS && passage.lessons.some((lesson) => lesson.type === 'extract') && passage.track === 'private') {
      await page.locator(`[data-gendai-question="${gendaiQuestionId(passage, passage.lessons.find((lesson) => lesson.type === 'extract'))}"]`).scrollIntoViewIfNeeded()
      await shot(`extract-${passage.id}`)
    }
    await page.waitForSelector('[data-gendai-score]')
    assert.equal(await page.getAttribute('[data-gendai-score]', 'data-gendai-score'), `1/${passage.lessons.length}`)
    if (SHOTS) {
      const withDiagram = passage.lessons.map((lesson) => gendaiQuestionId(passage, lesson)).find((id) => !GENDAI_DIAGRAMS[id].skip)
      if (withDiagram) {
        await page.locator(`[data-gendai-diagram="${withDiagram}"]`).scrollIntoViewIfNeeded()
        await shot(`diagram-${passage.id}`)
      }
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
  assert.equal(progress.total, 28)
  assert.equal(progress.quizTotal, 131)
  assert.equal(questions, 131)
  assert.equal(progress.quiz.correct, 28)
  assert.equal(progress.quiz.incorrect, 103)
  // 全131問で、解説を閉じて開けた。
  assert.equal(collapsed.size, 131)
  // 図解のある問題はすべて、答えたあとに図解が出た。
  assert.deepEqual([...diagramsShown].sort(), Object.keys(GENDAI_DIAGRAMS).filter((id) => !GENDAI_DIAGRAMS[id].skip).sort())
})

test('375px の幅で、開いたどの画面も横にはみ出さない', () => {
  assert.deepEqual(overflow, [])
})
