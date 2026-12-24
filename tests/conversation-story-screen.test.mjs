// 会話表現の教材の画面（requests/2026-12-23-conversation-story.json と 2026-12-23-conversation-flow-relations.json の screens）。
// 中身（全269問・全場面・ルート・復習・気持ちの選択・相手の気持ち・仲）は tests/conversation-story-*.test.mjs がデータで全件を確かめる。
// 画面は 375px の Chromium で、英語アプリのホームから入り、答え・返事・相手の気持ち・解説・気持ちの選択・続きから・広がり・町を歩く・
// 会いに行く・仲が深まって開いた場面・さそい・会話の中でできること・表現の一覧・記録・読み上げを順に使う。前の版で保存した記録も続きから使う。
// 長い文は代表（いちばん長い問題と気持ちの選択）だけを開き、横にはみ出さないことを見る。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { CONVERSATION_EPISODES, CONVERSATION_EXPRESSIONS, CONVERSATION_TURNS, conversationEpisode, conversationTurn, conversationTurnsForExpression } from '../src/data/conversation/index.js'
import { CONVERSATION_FUNCTION_GROUPS } from '../src/data/conversation/functions.js'
import { CONVERSATION_SIDES, conversationSide } from '../src/data/conversation/sides.js'
import {
  episodeQuestions,
  finishSession,
  latestThought,
  openInvites,
  openScenes,
  openSides,
  peopleWithMore,
  reviewOf,
  sessionBlocks,
  startScene,
  startSide,
  startVisit,
  visitablePeople,
} from '../src/lib/conversationStory.js'
import { emptyConversationStay, emptyConversationStory } from '../src/lib/conversationStoryState.js'
import { answerFor, play } from './conversation-story-play.mjs'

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

/** 相手のせりふを読み終えて、気持ちの選択を出す。返事をする相手のせりふは、選ぶあいだも見えている。 */
async function reply() {
  assert.equal(await page.locator('[data-conversation-pick]').count(), 0, 'せりふを読む前に、選ぶ言い方が出ている')
  await page.locator('[data-conversation-reply]').click()
  await settle()
  const [line, chatBox] = await Promise.all([
    page.locator('[data-conversation-chat] [data-conversation-line] [lang="en"]').last().boundingBox(),
    page.locator('[data-conversation-chat]').boundingBox(),
  ])
  assert.ok(line.y >= chatBox.y - 1 && line.y + line.height <= chatBox.y + chatBox.height + 1, '返事をする相手のせりふが見えていない')
}

/** 気持ちの選択で、index 番目の言い方を選ぶ。 */
async function pick(index) {
  if (await page.locator('[data-conversation-reply]').count()) await reply()
  await page.locator(`[data-conversation-pick="${index}"]`).click()
  await settle()
}

/** いまの問題に、指定した出来の言い方で答える。 */
async function answer(grade, route = 0) {
  if (grade === 'unknown') await page.getByRole('button', { name: /わからない/u }).click()
  else {
    // 分かれ道の「ぴったり」は、どの道を選んでもよい（ここでは route 番目の道）
    const { session } = await story()
    const key = answerFor(session, grade, route)
    const { en } = reviewOf(session, session.cursor).choices.find((choice) => choice.key === key)
    await page.locator('[data-conversation-choice]').filter({ hasText: en }).first().click()
  }
  await settle()
}

/** 解説は常には出ていない。まずい答えの吹き出しだけ色が変わり、押すと解説が開き、もう一度押すと閉じる。 */
async function checkFault(grade, choices) {
  assert.equal(await page.locator('[data-conversation-review]').count(), 0, '押す前に解説が出ている')
  const bubble = page.locator('[data-conversation-fault]').last()
  assert.equal(await bubble.getAttribute('data-conversation-fault'), grade)
  assert.equal(await bubble.evaluate((element) => getComputedStyle(element).backgroundColor), { okay: 'rgb(180, 83, 9)', miss: 'rgb(190, 18, 60)' }[grade])
  const [said, best] = [grade, 'best'].map((name) => choices.find((choice) => choice.grade === name))
  assert.ok((await bubble.innerText()).includes(said.en))
  await bubble.click()
  const text = await page.locator('[data-conversation-review]').innerText()
  for (const part of [said.why, said.thought, best.en, best.ja, best.why]) assert.ok(text.includes(part), `解説に「${part}」がない`)
  await checkLayout(`${grade} の解説`)
  await bubble.click()
  assert.equal(await page.locator('[data-conversation-review]').count(), 0, 'もう一度押しても解説が閉じない')
}

/** 解説が常には出ていないことを確かめてから、次へ進む。 */
const proceed = async () => {
  assert.equal(await page.locator('[data-conversation-review]').count(), 0, '押していないのに解説が出ている')
  await page.locator('[data-conversation-panel] [data-conversation-next]').click()
  await settle()
}

const chat = () => page.locator('[data-conversation-chat]').innerText()

/** 場面を n 個終えた滞在の記録を作る（出来は grades を順にくり返し、気持ちの選択は feel が決める）。 */
function livedStay(stayId, scenes, grades = ['best'], feel = () => 0) {
  let stay = emptyConversationStay()
  let turn = 0
  for (let index = 0; index < scenes; index += 1) {
    const session = play(startScene(stayId, stay, openScenes(stayId, stay)[0].id, { seed: index + 1 }), () => grades[turn++ % grades.length], feel)
    stay = finishSession(stay, session).stay
  }
  return stay
}

/** その仲がいちばん深まる言い方を選ぶ。 */
const closest = (bond) => (session) => {
  const says = session.kind === 'side' ? conversationSide(session.side).steps[session.picks.length].says : conversationEpisode(session.episode).moment.says
  const depth = says.map((row) => row.bonds[bond] ?? 0)
  return depth.indexOf(Math.max(...depth))
}

/** 開発用の画面を開き、記録の本体（store）を window.__story に置く。読み直したあとにも使う。 */
async function boot() {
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
  await boot()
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
  const { turns, end, moment } = conversationEpisode('j1-airport')
  assert.equal(await page.locator('[data-conversation-choice]').count(), turns[0].choices.length)

  // ちがう言い方：相手がとまどいながら助け、言い直して、会話が続く
  await answer('miss')
  const [miss, best] = ['miss', 'best'].map((grade) => turns[0].choices.find((choice) => choice.grade === grade))
  const talk = await chat()
  for (const text of [miss.en, miss.reply.en, best.en, best.reply.en]) assert.ok(talk.includes(text), `「${text}」が会話に出ない`)
  assert.equal(await page.locator('[data-conversation-fault]').count(), 1, '言い直しの吹き出しまで色が変わっている')
  await checkFault('miss', turns[0].choices)
  await checkLayout('まちがえたあと')
  await proceed()

  // 場面の問題のほかに、会話を続ける問いと分かれ道もはさまる。2つ目の問題は惜しい言い方、3つ目は「わからない」で答える
  const grades = { [turns[1].id]: 'okay', [turns[2].id]: 'unknown' }
  let faults = 1
  let forks = 0
  let asked = 1
  for (let left = (await answerRow()).total - 1; left > 0; left -= 1) {
    const { item, cursor } = await answerRow()
    const grade = grades[item.id] ?? 'best'
    const { route } = reviewOf((await story()).session, cursor).choices.find((choice) => choice.route) ?? {}
    await answer(grade)
    asked += 1
    if (route) {
      // 分かれ道を選ぶと、その道の問いが足される
      forks += 1
      left = (await answerRow()).total - cursor
      await checkLayout('分かれ道の答え合わせ')
    }
    if (grade === 'okay') {
      // 惜しい言い方：ぴったりとはちがう返事が返る
      faults += 1
      assert.ok((await chat()).includes(turns[1].choices.find((choice) => choice.grade === 'okay').reply.en))
      await checkFault('okay', turns[1].choices)
      // 途中でやめても、町の画面の「続きから」で同じ所から始まる
      await go('conversation')
      await page.locator('[data-conversation-continue]').click()
      await waitScreen('conversationPlay')
      assert.equal((await answerRow()).cursor, cursor)
    } else {
      assert.equal(await page.locator('[data-conversation-fault]').count(), faults, 'ぴったり・わからないで吹き出しの色が変わっている')
    }
    if (grade === 'unknown') assert.ok((await chat()).includes('You can say'), '「わからない」で相手が言い方を教えない')
    await proceed()
  }
  assert.equal(forks, 1, '分かれ道が1つ出ない')
  assert.equal(asked, episodeQuestions(conversationEpisode('j1-airport')), '1回の会話であなたが話す回数')
  const farewell = await chat()
  assert.ok(['best', 'okay', 'miss'].some((grade) => farewell.includes(end[grade].en)), '別れのせりふが出ない')

  // 場面の終わりのひとこと：どれも正しい3つの言い方から、気持ちで選ぶ。選ぶ前は、どう思うかを見せない
  await reply()
  assert.deepEqual(await page.locator('[data-conversation-pick] [lang="en"]').allInnerTexts(), moment.says.map((row) => row.en))
  for (const row of moment.says) assert.ok(!(await page.locator('[data-conversation-play]').innerText()).includes(row.thought), '選ぶ前に相手の気持ちが見えている')
  await checkLayout('気持ちの選択')
  // 選ぶ前に離れても、同じ所から選べる
  await go('conversation')
  await page.locator('[data-conversation-continue]').click()
  await waitScreen('conversationPlay')
  assert.equal(await page.locator('[data-conversation-reply]').count(), 1)
  await pick(1)
  const said = moment.says[1]
  for (const text of [said.en, said.reply.en]) assert.ok((await chat()).includes(text), `「${text}」が会話に出ない`)
  assert.ok((await page.locator('[data-conversation-picked] > [data-conversation-thought]').innerText()).includes(said.thought), '選んだ言い方への気持ちが出ない')
  assert.equal(await page.locator('[data-conversation-other]').count(), 0)
  await page.locator('[data-conversation-other-thoughts]').click()
  const others = (await page.locator('[data-conversation-other]').allInnerTexts()).join('\n')
  for (const row of [moment.says[0], moment.says[2]]) assert.ok(others.includes(row.en) && others.includes(row.thought), `ほかの言い方「${row.en}」への気持ちが出ない`)
  assert.ok(await page.locator('[data-conversation-used]').count() > 0, '使った表現が出ない')
  await checkLayout('気持ちを選んだあと')
  await page.locator('[data-conversation-panel] [data-conversation-next]').click()
  await page.waitForSelector('[data-conversation-report]')
  assert.ok((await page.locator('[data-conversation-feelings]').innerText()).includes(said.thought), '結果に相手の気持ちが出ない')
  const { stays } = await story()
  assert.ok((await page.locator('[data-conversation-days]').innerText()).includes('1日目 → 2日目'))
  assert.ok(await page.locator('[data-conversation-wider]').count() > 0, '広がったことが出ない')
  assert.equal(await page.locator('[data-conversation-next-scene]').count(), 1)
  assert.deepEqual(stays.first.order, ['j1-airport'])
  assert.deepEqual(stays.first.hearts, { 'j1-airport': [1], 'j1-airport:f': [0] })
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
  const lived = (await story()).stays.first
  assert.equal(lived.met.helen, 2)
  assert.deepEqual(lived.visits, { helen: 1 })
})

test('仲が深まると、待っている人の場面が開き、選んだ言い方ごとの相手の気持ちを見ながら進み、終えると記録からもう一度開ける', async () => {
  // 会うはずの場面を全部終えても仲が浅い滞在と、同じ場面で仲が深まる言い方を選んだ滞在をくらべる
  const side = CONVERSATION_SIDES.find((row) => row.id === 'j-hill')
  const [bond, depth] = Object.entries(side.needs)[0]
  const farthest = (session) => {
    const { says } = conversationEpisode(session.episode).moment
    const far = says.map((row) => row.bonds[bond] ?? 0)
    return far.indexOf(Math.min(...far))
  }
  const until = (feel) => {
    for (let scenes = 1; scenes <= 32; scenes += 1) {
      const stay = livedStay('first', scenes, ['best'], feel)
      if (side.after.every((id) => stay.done[id])) return stay
    }
    return null
  }
  const apart = until(farthest)
  const close = until(closest(bond))
  assert.ok(!openSides('first', apart).some((row) => row.id === side.id) && peopleWithMore('first', apart).includes(side.who), '仲が浅い滞在を作れていない')
  assert.ok(openSides('first', close).some((row) => row.id === side.id), `仲が ${depth} まで深まった滞在を作れていない`)

  await openTown({ stays: { first: apart, second: emptyConversationStay() } })
  assert.equal(await page.locator(`[data-conversation-side="${side.id}"]`).count(), 0)
  assert.equal(await page.locator(`[data-conversation-person="${side.who}"] [data-conversation-more]`).count(), 1, 'まだ話がありそうな人が分からない')
  assert.equal(await page.locator('[data-conversation-closer]').count(), 1)
  for (const { person } of visitablePeople('first', apart)) {
    const thought = latestThought(apart, person)
    if (thought) assert.ok((await page.locator(`[data-conversation-person="${person}"]`).innerText()).includes(thought), `${person} の気持ちが出ない`)
  }
  await checkLayout('仲が浅い町')

  await openTown({ stays: { first: close, second: emptyConversationStay() } })
  const row = page.locator(`[data-conversation-side="${side.id}"]`)
  assert.ok((await row.innerText()).includes('Emmaが待っている'))
  await row.click()
  await waitScreen('conversationPlay')
  assert.equal(await page.locator('[data-conversation-choice]').count(), 0, '仲で開く場面に、英語の正しさを問う問題がまざる')
  assert.ok((await chat()).includes(side.call))
  for (const [index, step] of side.steps.entries()) {
    await pick(index)
    const talk = await chat()
    for (const text of [step.says[index].en, step.says[index].reply.en, step.says[index].thought]) assert.ok(talk.includes(text), `「${text}」が出ない`)
    await checkLayout(`${side.id} の${index + 1}段目`)
    if (index === side.steps.length - 1) assert.ok(talk.includes(side.end), '終わりの一文が出ない')
    await proceed()
  }
  await page.waitForSelector('[data-conversation-report="side"]')
  assert.equal(await page.locator('[data-conversation-feelings] [data-conversation-thought]').count(), 3)
  assert.equal(await page.locator('[data-conversation-days]').count(), 0, '仲で開く場面で日数が進んでいる')
  await checkLayout('仲で開いた場面の結果')
  await page.locator('[data-conversation-to-town]').click()
  await waitScreen('conversation')
  assert.equal(await page.locator(`[data-conversation-side="${side.id}"]`).count(), 0, '終えた場面がまた開いている')
  await page.locator('[data-conversation-record-toggle]').click()
  await page.locator(`[data-conversation-record-row="${side.id}"]`).click()
  await waitScreen('conversationPlay')
  await reply()
  assert.equal(await page.locator('[data-conversation-pick]').count(), 3)
})

test('会いに行って仲が深まり、前に終えた場面のさそいが開くと、だれから何と言われたかが結果に出る', async () => {
  // さそう人が会いに行ける人で、ぴったりで終えていない場面のさそいを、会いに行って開く
  const found = (() => {
    for (const stayId of ['first', 'second']) {
      for (let scenes = 3; scenes < 30; scenes += 1) {
        const stay = livedStay(stayId, scenes, ['okay'], () => 0)
        for (const { person } of visitablePeople(stayId, stay)) {
          let now = stay
          for (let times = 0; times < 3; times += 1) {
            const { stay: next, report } = finishSession(now, play(startVisit(stayId, now, person), 'best'))
            if (report.calls.length) return { stayId, stay: now, person, call: report.calls[0] }
            now = next
          }
        }
      }
    }
    return null
  })()
  assert.ok(found, 'さそいが開く滞在を作れない')
  await openTown({ stay: found.stayId, stays: { first: emptyConversationStay(), second: emptyConversationStay(), [found.stayId]: found.stay } })
  await page.locator(`[data-conversation-person="${found.person}"]`).click()
  await waitScreen('conversationPlay')
  const { total } = await answerRow()
  for (let index = 0; index < total; index += 1) {
    await answer('best')
    await proceed()
  }
  await page.waitForSelector('[data-conversation-report]')
  const calls = await page.locator('[data-conversation-calls]').innerText()
  assert.ok(calls.includes(found.call.line.en) && calls.includes(conversationEpisode(found.call.to).title), 'さそいのせりふと行き先が出ない')
  await checkLayout('さそわれた結果')
  // 町では、日数を待たずに開いた行き先に、だれのさそいかが付く
  await page.locator('[data-conversation-to-town]').click()
  await waitScreen('conversation')
  const lived = (await story()).stays[found.stayId]
  const opened = new Set(openScenes(found.stayId, lived).map((scene) => scene.id))
  for (const invite of openInvites(found.stayId, lived).filter((item) => opened.has(item.to))) {
    assert.equal(await page.locator(`[data-conversation-scene="${invite.to}"]`).count(), 1)
  }
})

test('前の版で保存した記録（気持ちも会いに行った回数もない）を読み戻しても、滞在と途中の会話の続きから使える', async () => {
  const lived = livedStay('first', 6, ['best', 'miss', 'best'])
  const { hearts: _hearts, visits: _visits, ...oldStay } = lived
  const { hearts: _none, visits: _zero, ...oldEmpty } = emptyConversationStay()
  const { picks: _picks, ...oldSession } = startScene('first', lived, openScenes('first', lived)[0].id, { seed: 7 })
  // 前の版は、最後の問題に答えた所で途中の会話が終わった
  oldSession.items = oldSession.items.filter((item) => item.type === 'turn' || item.type === 'again')
  const oldStory = { stay: 'first', showJa: true, stays: { first: oldStay, second: oldEmpty }, session: { ...oldSession, answers: oldSession.items.map(() => 'best'), cursor: oldSession.items.length - 1 } }
  await go('home')
  await page.evaluate((value) => window.__story.setState({ conversationStory: value }), oldStory)
  // 端末の保存（IndexedDB）に書けるのを待ってから、読み直す（waitForFunction は約束を返す関数の中身を待たないので、自分で読み直して待つ）
  const savedStory = () => page.evaluate(() => new Promise((resolve, reject) => {
    const request = indexedDB.open('eigo-quest-store')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const get = db.transaction('kv').objectStore('kv').get('eigo-quest')
      get.onsuccess = () => { db.close(); resolve(JSON.parse(get.result ?? 'null')?.state?.conversationStory ?? null) }
      get.onerror = () => { db.close(); reject(get.error) }
    }
  }))
  const wanted = JSON.stringify(oldStory)
  for (let tries = 0; JSON.stringify(await savedStory()) !== wanted; tries += 1) {
    assert.ok(tries < 100, '前の版の形の記録を、端末の保存に置けない')
    await page.waitForTimeout(100)
  }
  await page.reload()
  await boot()
  await go('conversation')
  assert.deepEqual((await story()).stays.first, { ...lived, hearts: {}, visits: {} }, '前の版の滞在の記録が変わっている')
  await page.locator('[data-conversation-continue]').click()
  await waitScreen('conversationPlay')
  await proceed()
  await pick(0)
  await proceed()
  await page.waitForSelector('[data-conversation-report="best"]')
  assert.equal((await story()).stays.first.order.length, 7)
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
  const place = conversationEpisode(await row.getAttribute('data-conversation-scene'))
  assert.equal(Number(own), episodeQuestions(place))
  assert.equal(planned.filter((entry) => entry.type !== 'again').length, place.items.length)
  assert.equal(Number(review), planned.filter((entry) => entry.type === 'again').length)
  await checkLayout('進んだ町')
  await page.locator('[data-conversation-record-toggle]').click()
  assert.equal(await page.locator('[data-conversation-record-row]').count(), 22)
  await checkLayout('滞在の記録')
  await page.locator('[data-conversation-record-row="j1-store"]').click()
  await waitScreen('conversationPlay')
  const { item, total } = await answerRow()
  assert.equal(item.type, 'turn')
  assert.equal(total, conversationEpisode('j1-store').items.length, 'もう一度開いた場面に、寄り道の復習がまざる')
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

test('長い問題でも375pxからはみ出さず、選ぶ言い方が全部見える所にある', async () => {
  const size = (turn) => turn.choices.reduce((sum, choice) => sum + choice.en.length, 0)
  const cue = (turn) => turn.cue.reduce((sum, line) => sum + (line.en?.length ?? 0) + line.ja.length, 0)
  const longest = (measure) => [...CONVERSATION_TURNS].sort((a, b) => measure(b) - measure(a))[0]
  const word = longest((turn) => Math.max(...turn.choices.flatMap((choice) => choice.en.split(' ').map((part) => part.length))))
  for (const turn of new Set([longest(size), longest(cue), word])) {
    await go('home')
    await go('conversationPlay', { ids: [turn.id] })
    await checkLayout(`${turn.id} の問題`)
    const boxes = await page.locator('[data-conversation-choice]').evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().bottom))
    assert.equal(boxes.length, turn.choices.length)
    const goal = await page.locator('[data-conversation-goal]').evaluate((element) => element.getBoundingClientRect().top)
    assert.ok(goal > 0 && Math.max(...boxes) <= 740, `${turn.id}: 選ぶ言い方が画面の外にある`)
    await page.locator('[data-conversation-choice]').first().click()
    await settle()
    await checkLayout(`${turn.id} の答え合わせ`)
  }
})

test('気持ちの選択は、いちばん長いものでも、3つの言い方が和訳つきで全部見える所にある', async () => {
  const size = (step) => step.says.reduce((sum, row) => sum + row.en.length + row.ja.length * 2, 0)
  const longest = (rows) => [...rows].sort((a, b) => b[1] - a[1])[0][0]
  const episode = longest(CONVERSATION_EPISODES.map((row) => [row, size(row.moment)]))
  const side = longest(CONVERSATION_SIDES.map((row) => [row, Math.max(...row.steps.map(size))]))
  const at = side.steps.map(size).indexOf(Math.max(...side.steps.map(size)))
  const stayOf = (id) => (id.startsWith('j') ? 'first' : 'second')
  const scene = play(startScene(stayOf(episode.id), emptyConversationStay(), episode.id, { seed: 3 }), 'best', 0)
  const sessions = [
    [episode.id, { ...scene, picks: [] }],
    [side.id, { ...startSide(side.stay, side.id), picks: Array(at).fill(0), cursor: at }],
  ]
  for (const [name, session] of sessions) {
    await openTown({ stay: session.stay, session })
    await go('conversationPlay')
    await checkLayout(`${name} の相手のせりふ`)
    await reply()
    await checkLayout(`${name} の気持ちの選択`)
    const boxes = await page.locator('[data-conversation-pick]').evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect()).map(({ top, bottom }) => ({ top, bottom })))
    assert.equal(boxes.length, 3)
    assert.ok(boxes[0].top > 0 && Math.max(...boxes.map((box) => box.bottom)) <= 740, `${name}: 選ぶ言い方が画面の外にある`)
    assert.ok(sessionBlocks(session, emptyConversationStay()).length > 0)
    await page.locator('[data-conversation-pick="2"]').click()
    await settle()
    await page.locator('[data-conversation-other-thoughts]').last().click()
    await checkLayout(`${name} の相手の気持ち`)
  }
})
