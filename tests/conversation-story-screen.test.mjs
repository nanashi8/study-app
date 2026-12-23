// 会話表現の教材の画面（requests/2026-12-23-conversation-story.json の screens）。
// 中身（全269問・全場面・ルート・復習）は tests/conversation-story-*.test.mjs がデータで全件を確かめる。
// 画面は 375px の Chromium で、英語アプリのホームから入り、答え・返事・解説・続きから・広がり・町を歩く・会いに行く・
// 会話の中でできること・表現の一覧・記録・読み上げを順に使う。長い文は代表（いちばん長い問題）だけを開き、横にはみ出さないことを見る。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { CONVERSATION_EXPRESSIONS, CONVERSATION_TURNS, conversationEpisode, conversationTurn, conversationTurnsForExpression } from '../src/data/conversation/index.js'
import { CONVERSATION_FUNCTION_GROUPS } from '../src/data/conversation/functions.js'
import { answerSession, advanceSession, finishSession, openScenes, sessionComplete, startScene } from '../src/lib/conversationStory.js'
import { emptyConversationStay, emptyConversationStory } from '../src/lib/conversationStoryState.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const WIDTH = 375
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

const settle = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
const story = () => page.evaluate(() => window.__story.getState().conversationStory)

async function waitScreen(screen) {
  await page.waitForFunction((name) => {
    const main = document.querySelector('.study-app-content')
    return window.__story?.getState().screen === name && main && !main.innerText.includes('画面を読み込み中')
  }, screen, { timeout: 30_000 })
  await settle()
}

const go = async (screen, params = {}) => {
  await page.evaluate(([name, args]) => window.__story.getState().navigate(name, args), [screen, params])
  await waitScreen(screen)
}

/** 記録を入れかえて、町の画面を開く。 */
async function openTown(next = {}) {
  await go('home')
  await page.evaluate((value) => window.__story.getState().setConversationStory(() => value), { ...emptyConversationStory(), ...next })
  await go('conversation')
}

const overflowX = () => page.evaluate((width) => [...document.querySelectorAll('.study-app-content *')]
  .filter((element) => {
    const box = element.getBoundingClientRect()
    return box.width > 0 && (box.right > width + 1 || box.left < -1)
  })
  .map((element) => `${element.tagName}.${String(element.getAttribute('class')).slice(0, 40)}`)
  .slice(0, 5), WIDTH)

/** 絵を使わない（アイコンの svg だけ）。横にもはみ出さない。 */
async function checkLayout(label) {
  assert.deepEqual(await overflowX(), [], `${label}: 横にはみ出している`)
  assert.equal(await page.locator('.study-app-content img, .study-app-content canvas, .study-app-content video').count(), 0, `${label}: 絵がある`)
}

const answerRow = () => page.evaluate(() => {
  const state = window.__story.getState().conversationStory.session
  return state ? { item: state.items[state.cursor], cursor: state.cursor, total: state.items.length } : null
})

/** いまの問題に、指定した出来の言い方で答える。 */
async function answer(grade) {
  if (grade === 'unknown') await page.getByRole('button', { name: /わからない/u }).click()
  else {
    const { item } = await answerRow()
    const turn = conversationTurn(item.id)
    const source = item.type === 'again' ? turn.again : turn
    const { en } = source.choices.find((choice) => choice.grade === grade)
    await page.locator('[data-conversation-choice]').filter({ hasText: en }).first().click()
  }
  await settle()
}

const proceed = async () => {
  await page.locator('[data-conversation-panel] [data-conversation-next]').click()
  await settle()
}

const chat = () => page.locator('[data-conversation-chat]').innerText()

/** 場面を n 個終えた滞在の記録を作る（出来は grades を順にくり返す）。 */
function livedStay(stayId, scenes, grades = ['best']) {
  let stay = emptyConversationStay()
  let turn = 0
  for (let index = 0; index < scenes; index += 1) {
    let session = startScene(stayId, stay, openScenes(stayId, stay)[0].id, { seed: index + 1 })
    for (;;) {
      session = answerSession(session, grades[turn % grades.length])
      turn += 1
      if (sessionComplete(session)) break
      session = advanceSession(session)
    }
    stay = finishSession(stay, session).stay
  }
  return stay
}

before(async () => {
  const port = await freePort()
  vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-conversation-story-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: WIDTH, height: 740 }, isMobile: true, hasTouch: true })
  // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    window.__story = useStore
    // 端末の声の代わりに、読んだ文を記録する。
    window.__spoken = []
    window.speechSynthesis.speak = (utterance) => {
      window.__spoken.push({ text: utterance.text, rate: utterance.rate })
      setTimeout(() => utterance.onend?.({}), 0)
    }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

test('英語アプリのホームから入り、着いた日は行き先が1つで、場面を終えると滞在の日数と行き先が増える', async () => {
  await go('home')
  await page.locator('[data-home-mode="conversation"]').click()
  await waitScreen('conversation')
  assert.equal(await page.locator('[data-conversation-day]').getAttribute('data-conversation-day'), '1')
  assert.equal(await page.locator('[data-conversation-scene]').count(), 1)
  assert.ok(await page.locator('[data-conversation-coming] li').count() > 0, '日がたつと行ける所が見えない')
  assert.equal(await page.locator('[data-conversation-walk]').count(), 0)
  await checkLayout('着いた日の町')

  await page.locator('[data-conversation-scene="j1-airport"]').click()
  await waitScreen('conversationPlay')
  const { turns, end } = conversationEpisode('j1-airport')
  assert.equal(await page.locator('[data-conversation-choice]').count(), 3)

  // ちがう言い方：相手がとまどいながら助け、言い直して、会話が続く
  await answer('miss')
  const [miss, best] = ['miss', 'best'].map((grade) => turns[0].choices.find((choice) => choice.grade === grade))
  const talk = await chat()
  for (const text of [miss.en, miss.reply.en, best.en, best.reply.en]) assert.ok(talk.includes(text), `「${text}」が会話に出ない`)
  assert.equal(await page.locator('[data-conversation-review]').getAttribute('data-conversation-answer'), 'miss')
  const explained = await page.locator('[data-conversation-review]').innerText()
  for (const choice of turns[0].choices) assert.ok(explained.includes(choice.why), `「${choice.en}」の理由が出ない`)
  assert.ok(await page.locator('[data-conversation-note]').count() > 0, '表現の解説が出ない')
  await checkLayout('まちがえたあと')
  await proceed()

  // 惜しい言い方：ぴったりとはちがう返事が返る
  await answer('okay')
  assert.ok((await chat()).includes(turns[1].choices.find((choice) => choice.grade === 'okay').reply.en))

  // 途中でやめても、町の画面の「続きから」で同じ所から始まる
  await go('conversation')
  await page.locator('[data-conversation-continue]').click()
  await waitScreen('conversationPlay')
  assert.equal((await answerRow()).cursor, 1)
  await proceed()
  for (let index = 2; index < turns.length; index += 1) {
    await answer(index === 2 ? 'unknown' : 'best')
    if (index === 2) assert.ok((await chat()).includes('You can say'), '「わからない」で相手が言い方を教えない')
    if (index < turns.length - 1) await proceed()
  }
  assert.ok(Object.values(end).some((line) => line.en), '別れのせりふがない')
  const farewell = await chat()
  assert.ok(Object.values(end).some((line) => farewell.includes(line.en)), '別れのせりふが出ない')
  await page.locator('[data-conversation-panel] [data-conversation-next]').click()
  await page.waitForSelector('[data-conversation-report]')
  const { stays } = await story()
  assert.ok((await page.locator('[data-conversation-days]').innerText()).includes('1日目 → 2日目'))
  assert.ok(await page.locator('[data-conversation-wider]').count() > 0, '広がったことが出ない')
  assert.equal(await page.locator('[data-conversation-next-scene]').count(), 1)
  assert.deepEqual(stays.first.order, ['j1-airport'])
  assert.equal(stays.first.queue.length, 3, '惜しい・ちがう・わからないの3問が、言い直しを待つ')
  await checkLayout('場面の結果')
  await page.locator('[data-conversation-to-town]').click()
  await waitScreen('conversation')
  assert.equal(await page.locator('[data-conversation-day]').getAttribute('data-conversation-day'), '2')
})

test('町を歩くと、まちがえた問題が別の会話で出て、ぴったりで答えると言い直しがなくなる', async () => {
  const stay = livedStay('first', 6, ['best', 'miss', 'best', 'best'])
  await openTown({ stays: { first: stay, second: emptyConversationStay() } })
  await page.locator('[data-conversation-walk]').click()
  await waitScreen('conversationPlay')
  const waiting = new Set(stay.queue)
  const { total } = await answerRow()
  for (let index = 0; index < total; index += 1) {
    const { item } = await answerRow()
    assert.equal(item.type, 'again')
    if (index === 0) {
      assert.ok(waiting.has(item.id), 'まちがえた問題が先に出ない')
      assert.ok((await chat()).includes(conversationTurn(item.id).again.setup), '別の会話の場面が出ない')
    }
    await answer('best')
    await proceed()
  }
  await page.waitForSelector('[data-conversation-report="best"]')
  const after = (await story()).stays.first
  assert.ok(after.queue.length < stay.queue.length)
  assert.equal(after.order.length, stay.order.length, '復習では場面が増えない')
})

test('会った人にまた会いに行くと、2回目のあいさつと前の出来の一言から始まり、別れの一言で終わる', async () => {
  const stay = livedStay('first', 4)
  assert.equal(stay.met.helen, 1, '1回だけ会った人で確かめる')
  await openTown({ stays: { first: stay, second: emptyConversationStay() } })
  const target = page.locator('[data-conversation-person="helen"]')
  assert.equal(await target.count(), 1)
  await target.click()
  await waitScreen('conversationPlay')
  assert.ok((await chat()).includes('Come and join me!'), '2回目のあいさつが出ない')
  const { total } = await answerRow()
  for (let index = 0; index < total; index += 1) {
    await answer('best')
    if (index === total - 1) assert.match(await chat(), /It was fun talking with you|Thanks for the chat/u)
    await proceed()
  }
  await page.waitForSelector('[data-conversation-report="best"]')
  assert.equal((await story()).stays.first.met.helen, 2)
})

test('聞き返す・意味を聞く・考える時間をもらう は、その言い方を学ぶまで出ず、学ぶと使える', async () => {
  await openTown()
  assert.deepEqual(await page.locator('[data-conversation-skill]').evaluateAll((rows) => rows.map((row) => row.dataset.ready)), ['false', 'false', 'false'])
  await page.locator('[data-conversation-scene]').first().click()
  await waitScreen('conversationPlay')
  for (const name of ['slow', 'think', 'meaning']) assert.equal(await page.locator(`[data-conversation-${name}]`).count(), 0, name)

  // 2つ目の滞在では、最初から全部使える
  await openTown({ stay: 'second', showJa: false })
  assert.deepEqual(await page.locator('[data-conversation-skill]').evaluateAll((rows) => rows.map((row) => row.dataset.ready)), ['true', 'true', 'true'])
  await page.locator('[data-conversation-scene="s1-return"]').click()
  await waitScreen('conversationPlay')
  assert.equal(await page.locator('[data-conversation-ja]').count(), 0, '和訳を消しているのに出ている')
  await page.locator('[data-conversation-meaning]').click()
  assert.ok(await page.locator('[data-conversation-ja]').count() > 0, '意味を聞いても和訳が出ない')
  await page.locator('[data-conversation-think]').click()
  const hint = await page.locator('[data-conversation-hint]').innerText()
  assert.match(hint, /で始まる\d+語/u)
  assert.ok(!hint.includes(conversationTurn('s1-01').choices[0].en), '手がかりに答えが出ている')
  // 🔊はそのせりふを1回だけ読み、「ゆっくり」は同じせりふを遅く読む（文ごとに分けて声に渡る）
  const { en } = conversationTurn('s1-01').cue[0]
  const listen = async (selector) => {
    await page.evaluate(() => { window.__spoken.length = 0 })
    await page.locator(selector).first().click()
    await page.waitForFunction((text) => window.__spoken.map((item) => item.text.trim()).filter(Boolean).join(' ').length >= text.length, en)
    await page.waitForTimeout(300)
    const spoken = (await page.evaluate(() => window.__spoken)).filter((item) => item.text.trim())
    assert.equal(spoken.map((item) => item.text.trim()).join(' '), en)
    return spoken[0].rate
  }
  const usual = await listen('[data-conversation-line] button')
  const slow = await listen('[data-conversation-slow] button')
  assert.ok(slow < usual * 0.8, `ゆっくりの速さになっていない（ふつう ${usual}・ゆっくり ${slow}）`)
  await page.locator('[data-conversation-show-ja]').click()
  assert.ok(await page.locator('[data-conversation-ja]').count() > 0)
  assert.equal((await story()).showJa, true)
})

test('滞在が進んだ町は、行き先・会った人・記録が並び、記録から場面をもう一度開ける', async () => {
  const stays = { first: livedStay('first', 22, ['best', 'okay', 'best', 'miss', 'best']), second: emptyConversationStay() }
  await openTown({ stays })
  assert.ok(await page.locator('[data-conversation-scene]').count() >= 3)
  assert.ok(await page.locator('[data-conversation-person]').count() >= 8)
  // 行き先に出す問題の数（場面の問題＋途中の復習）は、開いた会話の問題の数と同じ
  const row = page.locator('[data-conversation-scene]').first()
  const [, own, review = '0'] = (await row.innerText()).match(/・(\d+)問(?:＋復習(\d+)問)?/u)
  const planned = startScene('first', stays.first, await row.getAttribute('data-conversation-scene')).items
  assert.equal(Number(own) + Number(review), planned.length)
  assert.equal(Number(review), planned.filter((entry) => entry.type === 'again').length)
  await checkLayout('進んだ町')
  await page.locator('[data-conversation-record-toggle]').click()
  assert.equal(await page.locator('[data-conversation-record-row]').count(), 22)
  await checkLayout('滞在の記録')
  await page.locator('[data-conversation-record-row="j1-store"]').click()
  await waitScreen('conversationPlay')
  const { item, total } = await answerRow()
  assert.equal(item.type, 'turn')
  assert.equal(total, conversationEpisode('j1-store').turns.length, 'もう一度開いた場面に、寄り道の復習がまざる')
  // もう一方の滞在に切り替えても、進み具合は別々に残る
  await openTown({ stays })
  await page.locator('[data-conversation-stay="second"]').click()
  assert.equal(await page.locator('[data-conversation-day]').getAttribute('data-conversation-day'), '1')
  await page.locator('[data-conversation-stay="first"]').click()
  assert.notEqual(await page.locator('[data-conversation-day]').getAttribute('data-conversation-day'), '1')
})

test('表現の一覧は、働きごとに全349表現が並び、押した表現の会話を練習して一覧へ戻る', async () => {
  await openTown()
  await page.locator('[data-conversation-expressions]').click()
  await waitScreen('conversationExpressions')
  const seen = new Set()
  for (const stage of ['junior', 'senior']) {
    await page.locator(`[data-conversation-stage="${stage}"]`).click()
    for (const group of CONVERSATION_FUNCTION_GROUPS) {
      await page.locator(`[data-conversation-group="${group.id}"]`).click()
      await settle()
      for (const id of await page.locator('[data-conversation-expression]').evaluateAll((rows) => rows.map((row) => row.dataset.conversationExpression))) seen.add(id)
      await checkLayout(`表現の一覧 ${stage} ${group.id}`)
    }
  }
  assert.deepEqual([...seen].sort(), CONVERSATION_EXPRESSIONS.map((item) => item.id).sort())

  await page.locator('[data-conversation-group="smooth"]').click()
  await page.locator('[data-conversation-expression="long-time-no-see"]').locator('button').last().click()
  await waitScreen('conversationPlay')
  const kind = await page.locator('[data-conversation-play]').getAttribute('data-conversation-play')
  assert.equal(kind, 'practice')
  const turn = conversationTurnsForExpression('long-time-no-see')[0]
  await page.locator('[data-conversation-choice]').filter({ hasText: turn.choices.find((choice) => choice.grade === 'best').en }).click()
  await settle()
  await page.locator('[data-conversation-panel] [data-conversation-next]').click()
  await page.waitForSelector('[data-conversation-report="best"]')
  assert.equal((await story()).session, null, '一覧からの練習が、滞在の途中の会話に入っている')
  await page.locator('[data-conversation-to-town]').click()
  await waitScreen('conversationExpressions')
  assert.equal(await page.locator('[data-conversation-stage="senior"]').getAttribute('aria-selected'), 'true')
})

test('長い問題でも375pxからはみ出さず、3つの言い方が全部見える所にある', async () => {
  const size = (turn) => turn.choices.reduce((sum, choice) => sum + choice.en.length, 0)
  const cue = (turn) => turn.cue.reduce((sum, line) => sum + (line.en?.length ?? 0) + line.ja.length, 0)
  const longest = (measure) => [...CONVERSATION_TURNS].sort((a, b) => measure(b) - measure(a))[0]
  const word = longest((turn) => Math.max(...turn.choices.flatMap((choice) => choice.en.split(' ').map((part) => part.length))))
  for (const turn of new Set([longest(size), longest(cue), word])) {
    await go('home')
    await go('conversationPlay', { ids: [turn.id] })
    await checkLayout(`${turn.id} の問題`)
    const boxes = await page.locator('[data-conversation-choice]').evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().bottom))
    assert.equal(boxes.length, 3)
    const goal = await page.locator('[data-conversation-goal]').evaluate((element) => element.getBoundingClientRect().top)
    assert.ok(goal > 0 && Math.max(...boxes) <= 740, `${turn.id}: 選ぶ言い方が画面の外にある`)
    await page.locator('[data-conversation-choice]').first().click()
    await settle()
    await checkLayout(`${turn.id} の答え合わせ`)
  }
})
