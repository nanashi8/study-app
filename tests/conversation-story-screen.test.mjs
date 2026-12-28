// 会話表現の教材の画面（requests/2026-12-24-conversation-endless-routes.json の screens-and-records ほか）。
// 中身（全問・全場面・全話題・つなぎ・復習・相手の気持ち・仲）は tests/conversation-story-*.test.mjs がデータで全件を確かめる。
// 画面は 375px の Chromium で、英語アプリのホームから入り、範囲選び・答え・解説・気持ちの選択・つなぎ3つ・続きから・終わる・結果・
// 町を歩く・会いに行く・話題・表現の一覧・読み上げを順に使う。前の版で保存した記録も続きから使う。
// 長い文は代表（いちばん長い問題・気持ちの選択・つなぎ）だけを開き、横にはみ出さず、選ぶ言い方が、欄の中を送れば全部見えることを見る。
// 中断したときのまとめは、「終わる」と、押さずに離れたときの入口からの両方で開く（requests/2026-12-28-conversation-stop-summary.json）。
// 選ぶ欄は、どの状態でも同じ場所・同じ高さのまま残る。せりふの和訳は、押したせりふにだけ出る（requests/2026-12-25-conversation-fixed-answer-tap-ja.json）。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { CONVERSATION_EPISODES, CONVERSATION_EXPRESSIONS, CONVERSATION_TOPICS, CONVERSATION_TURNS, conversationEpisode, conversationTopic, conversationTurn, conversationTurnsForExpression } from '../src/data/conversation/index.js'
import { CONVERSATION_FUNCTION_GROUPS } from '../src/data/conversation/functions.js'
import { CONVERSATION_SIDES, conversationSide } from '../src/data/conversation/sides.js'
import { CONVERSATION_ASKS, CONVERSATION_ENTERS } from '../src/data/conversation/links.js'
import {
  episodeQuestions,
  finishSession,
  latestThought,
  levelScenes,
  linkOf,
  reviewOf,
  startScene,
  startSide,
  startTalk,
  startTopic,
  topicPeople,
  trailReport,
  trailSoFar,
  visitablePeople,
} from '../src/lib/conversationStory.js'
import { emptyConversationStory } from '../src/lib/conversationStoryState.js'
import { answerFor, keepTalking, play, random } from './conversation-story-play.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const WIDTH = 375
const FAULT = '[data-conversation-tone="okay"], [data-conversation-tone="miss"]'
const COLORS = { best: 'rgb(4, 120, 87)', okay: 'rgb(250, 204, 21)', miss: 'rgb(220, 38, 38)' }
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
/** せりふが1つずつ出るのを待たずに、会話の欄を押して、続きを全部出す（待って出る所は、専用のテストで見る）。 */
async function flow() {
  for (let tries = 0; tries < 20; tries += 1) {
    if (await page.locator('[data-conversation-panel="ready"], [data-conversation-report]').count()) return
    if (await page.locator('[data-conversation-chat]').count()) await page.locator('[data-conversation-chat]').dispatchEvent('click')
    await settle()
  }
}
const story = () => page.evaluate(() => window.__story.getState().conversationStory)

async function waitScreen(screen) {
  await page.waitForFunction((name) => {
    const main = document.querySelector('.study-app-content')
    return window.__story?.getState().screen === name && main && !main.innerText.includes('画面を読み込み中')
  }, screen, { timeout: 30_000 })
  await settle()
  if (screen === 'conversationPlay') await flow()
}

const go = async (screen, params = {}) => {
  await page.evaluate(([name, args]) => window.__story.getState().navigate(name, args), [screen, params])
  await waitScreen(screen)
}

/** 記録を入れかえて、入口の画面を開く。 */
async function openTown(next = {}) {
  await go('home')
  await page.evaluate((value) => window.__story.getState().setConversationStory(() => value), { ...emptyConversationStory(), level: 'both', ...next })
  await go('conversation')
}

const overflowX = () => page.evaluate((width) => [...document.querySelectorAll('.study-app-content *')]
  .filter((element) => {
    const box = element.getBoundingClientRect()
    return box.width > 0 && (box.right > width + 1 || box.left < -1)
  })
  .map((element) => `${element.tagName}.${String(element.getAttribute('class')).slice(0, 40)}`)
  .slice(0, 5), WIDTH)

/** 選ぶ欄は、いつも画面の下の同じ所に、同じ高さである。高さは、画面を開くたびに同じ。 */
let panelBox = null
async function checkPanel(label) {
  const box = await page.locator('[data-conversation-panel]').boundingBox()
  assert.ok(box, `${label}: 選ぶ欄が消えている`)
  const now = [box.y, box.height].map(Math.round)
  panelBox ??= now
  assert.deepEqual(now, panelBox, `${label}: 選ぶ欄の場所か高さが変わっている`)
  assert.ok(box.y + box.height <= 741 && (await page.locator('[data-conversation-chat]').boundingBox()).height > box.height, `${label}: 会話の欄がせまい`)
}

/** 欄の中を送ると、選ぶ言い方が1つずつ全部、欄の中に見える。 */
async function checkReach(selector, count, label) {
  await checkPanel(label)
  assert.equal(await page.locator('[data-conversation-answers]').evaluate((element) => element.scrollTop), 0, `${label}: 欄が始まりから出ていない`)
  const result = await page.locator('[data-conversation-answers]').evaluate((box, name) => {
    const seen = [...box.querySelectorAll(name)].map((row) => {
      row.scrollIntoView({ block: 'nearest' })
      const [inner, outer] = [row.getBoundingClientRect(), box.getBoundingClientRect()]
      return inner.top >= outer.top - 1 && inner.bottom <= outer.bottom + 1
    })
    const longer = box.scrollHeight > box.clientHeight + 8
    box.scrollTop = 0
    return { seen, longer }
  }, selector)
  assert.deepEqual(result.seen, Array(count).fill(true), `${label}: 送っても見えない言い方がある`)
  await settle()
  assert.equal(await page.locator('[data-conversation-more]').count(), result.longer ? 1 : 0, `${label}: 続きがある印`)
}

/** 絵を使わない（アイコンの svg だけ）。横にもはみ出さない。 */
async function checkLayout(label) {
  assert.deepEqual(await overflowX(), [], `${label}: 横にはみ出している`)
  assert.equal(await page.locator('.study-app-content img, .study-app-content canvas, .study-app-content video').count(), 0, `${label}: 絵がある`)
}

const answerRow = () => page.evaluate(() => {
  const state = window.__story.getState().conversationStory.session
  return state ? { item: state.items[state.cursor], cursor: state.cursor, total: state.items.length } : null
})

/** 気持ちの選択で、index 番目の言い方を選ぶ。 */
async function pick(index) {
  assert.ok(await visibleInChat('[data-conversation-line] [lang="en"]'), '返事をする相手のせりふが見えていない')
  await checkPanel('気持ちの選択')
  await page.locator(`[data-conversation-pick="${index}"]`).click()
  await settle()
  await flow()
}

/** いまの問題に、指定した出来の言い方で答える。 */
async function answer(grade, route = 0) {
  await checkPanel('問題')
  if (grade === 'unknown') await page.getByRole('button', { name: /わからない/u }).click()
  else {
    // 分かれ道の「ぴったり」は、どの道を選んでもよい（ここでは route 番目の道）
    const { session } = await story()
    const key = answerFor(session, grade, route)
    const { en } = reviewOf(session, session.cursor).choices.find((choice) => choice.key === key)
    await page.locator('[data-conversation-choice]').filter({ hasText: en }).first().click()
  }
  await settle()
  await flow()
}

/** 解説は常には出ていない。応答の吹き出しは出来で色が変わり、押すと解説が開き、もう一度押すと閉じる。 */
async function checkFault(grade, choices) {
  assert.equal(await page.locator('[data-conversation-review]').count(), 0, '押す前に解説が出ている')
  const bubble = page.locator(FAULT).last()
  assert.equal(await bubble.getAttribute('data-conversation-tone'), grade)
  assert.equal(await bubble.evaluate((element) => getComputedStyle(element).backgroundColor), COLORS[grade])
  const [said, best] = [grade, 'best'].map((name) => choices.find((choice) => choice.grade === name))
  assert.ok((await bubble.innerText()).includes(said.en))
  await bubble.click()
  const text = await page.locator('[data-conversation-review]').innerText()
  assert.ok((await bubble.innerText()).includes(said.ja), '開いた吹き出しに和訳がない')
  for (const part of [said.why, said.thought, best.en, best.ja, best.why]) assert.ok(text.includes(part), `解説に「${part}」がない`)
  await checkLayout(`${grade} の解説`)
  await bubble.click()
  assert.equal(await page.locator('[data-conversation-review]').count(), 0, 'もう一度押しても解説が閉じない')
}

const chat = () => page.locator('[data-conversation-chat]').innerText()

/** どの場面の、どの言い方を選んだ記録か。 */
const lived = (level, scenes, grades = ['best'], feel = 0) => {
  let turn = 0
  return levelScenes(level).filter(({ kind }) => kind === 'scene').slice(0, scenes)
    .reduce((now, { id }, index) => finishSession(now, play(startScene(now, id, { seed: index + 1 }), () => grades[turn++ % grades.length], feel)), { ...emptyConversationStory(), level })
}

/** いまの会話を、つなぎの3つの返事が出る所まで進める。 */
async function untilLink(grade = 'best') {
  for (let step = 0; step < 80; step += 1) {
    if (await page.locator('[data-conversation-link-answer]').count()) return
    if (await page.locator('[data-conversation-pick]').count()) await pick(1)
    else await answer(grade)
  }
  assert.fail('つなぎの返事が出ない')
}

/** つなぎの返事を選んで、次の会話へ進む。 */
async function follow(by) {
  await checkPanel('つなぎ')
  await page.locator(`[data-conversation-link-answer="${by}"]`).click()
  await settle()
  await flow()
  await checkLayout(`つなぎ ${by} の答え`)
}

const sessionId = async () => { const { session } = await story(); return session.episode ?? session.side ?? session.topic }
const visibleInChat = async (selector) => {
  const [line, box] = await Promise.all([page.locator(selector).last().boundingBox(), page.locator('[data-conversation-chat]').boundingBox()])
  return line.y >= box.y - 1 && line.y + line.height <= box.y + box.height + 1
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
  const context = await browser.newContext({ viewport: { width: WIDTH, height: 740 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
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

test('英語アプリのホームから入り、範囲を選んで場面を始め、会話の終わりの返事で次の会話へ続き、終わると結果が出る', async () => {
  await go('home')
  await page.locator('[data-home-mode="conversation"]').click()
  await waitScreen('conversation')
  // 初めは、範囲を選ぶ3つだけが出る
  assert.equal(await page.locator('[data-conversation-start]').count(), 0)
  assert.equal(await page.locator('[data-conversation-level]').count(), 3)
  await checkLayout('範囲選び')
  await page.locator('[data-conversation-level="junior"]').click()
  assert.equal((await story()).level, 'junior')
  for (const name of ['continue', 'walk', 'people']) assert.equal(await page.locator(`[data-conversation-${name}]`).count(), 0, name)
  assert.doesNotMatch(await page.locator('.study-app-content').innerText(), /日目|滞在/u)
  await checkLayout('初めての入口')

  // 場所の一覧から、どの場面でも選んで始められる
  await page.locator('[data-conversation-group="airport"] button').first().click()
  await page.locator('[data-conversation-talk="j1-airport"]').click()
  await waitScreen('conversationPlay')
  const { turns, end, moment } = conversationEpisode('j1-airport')
  assert.equal(await page.locator('[data-conversation-choice]').count(), turns[0].choices.length)

  // ちがう言い方：相手がとまどいながら助け、言い直して、会話が続く
  await answer('miss')
  const [miss, best] = ['miss', 'best'].map((grade) => turns[0].choices.find((choice) => choice.grade === grade))
  const talk = await chat()
  for (const text of [miss.en, miss.reply.en, best.en, best.reply.en]) assert.ok(talk.includes(text), `「${text}」が会話に出ない`)
  assert.equal(await page.locator(FAULT).count(), 1, '言い直しの吹き出しまで色が変わっている')
  await checkFault('miss', turns[0].choices)
  await checkLayout('まちがえたあと')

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
      assert.equal((await answerRow()).cursor, cursor + 1)
    } else {
      assert.equal(await page.locator(FAULT).count(), faults, 'ぴったり・わからないで吹き出しの色が変わっている')
    }
    if (grade === 'unknown') assert.ok((await chat()).includes('You can say'), '「わからない」で相手が言い方を教えない')
  }
  assert.equal(forks, 1, '分かれ道が1つ出ない')
  assert.equal(asked, episodeQuestions(conversationEpisode('j1-airport')), '1回の会話であなたが話す回数')
  const farewell = await chat()
  assert.ok(['best', 'okay', 'miss'].some((grade) => farewell.includes(end[grade].en)), '別れのせりふが出ない')

  // 場面の終わりのひとこと：どれも正しい3つの言い方から、気持ちで選ぶ。選ぶ前は、どう思うかを見せない
  assert.deepEqual(await page.locator('[data-conversation-pick] [lang="en"]').allInnerTexts(), moment.says.map((row) => row.en))
  for (const row of moment.says) assert.ok(!(await page.locator('[data-conversation-play]').innerText()).includes(row.thought), '選ぶ前に相手の気持ちが見えている')
  await checkLayout('気持ちの選択')
  // 選ぶ前に離れても、同じ所から選べる
  await go('conversation')
  await page.locator('[data-conversation-continue]').click()
  await waitScreen('conversationPlay')
  assert.equal(await page.locator('[data-conversation-pick]').count(), 3)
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

  // つなぎ：英語の返事3つと行き先。読み直しても同じ3つが出る
  const link = linkOf((await story()).session, await story())
  assert.deepEqual(await page.locator('[data-conversation-link-answer] [lang="en"]').allInnerTexts(), link.answers.map((row) => row.en))
  assert.ok((await chat()).includes(link.question.en))
  await checkLayout('つなぎ')
  await go('conversation')
  await page.locator('[data-conversation-continue]').click()
  await waitScreen('conversationPlay')
  assert.deepEqual(await page.locator('[data-conversation-link-answer] [lang="en"]').allInnerTexts(), link.answers.map((row) => row.en), '読み直すと、つなぎが変わる')
  assert.ok(await visibleInChat('[data-conversation-line] [lang="en"]'), 'たずねる言葉が見えていない')

  const { queue } = finishSession(await story(), (await story()).session).stays.first
  assert.deepEqual([...queue].sort(), [turns[0].id, turns[1].id, turns[2].id].sort(), '惜しい・ちがう・わからないの3問が、言い直しを待つ')

  // 話題を変える：同じ人が、その質問に答える
  await follow('topic')
  assert.equal(await sessionId(), link.answers[1].next.id)
  assert.equal((await story()).session.person, link.asker)
  assert.ok((await chat()).includes(link.question.en), '前の会話が上に残っていない')
  assert.ok(await visibleInChat('[data-conversation-line] [lang="en"]'), '話題の最初の質問が隠れている')
  await untilLink()
  // 場所を変える・別れて別の人に会う
  for (const [at, by] of [[0, 'move'], [2, 'part']]) {
    const now = linkOf((await story()).session, await story())
    await follow(by)
    assert.equal(await sessionId(), now.answers[at].next.id, by)
    if (by === 'move') await untilLink()
  }

  // 会話の途中で終わると、続けた会話がまとまって出る
  await answer('best').catch(() => {})
  // 「終わる」を押さずに離れても、入口の「ここまでのまとめ」から見られ、会話はそのまま続けられる
  const going = (await story()).session
  const summary = trailReport(trailSoFar(await story()))
  await go('conversation')
  await checkLayout('途中の会話がある入口')
  await page.locator('[data-conversation-summary]').click()
  await waitScreen('conversationPlay')
  await page.waitForSelector('[data-conversation-report="paused"]')
  assert.equal(await page.locator('[data-conversation-correction]').count(), summary.corrections.length, 'ここまでのまとめに、言い直したい言い方が全部出ない')
  assert.deepEqual((await story()).session, going, 'まとめを見ただけで、会話が終わっている')
  await checkLayout('ここまでのまとめ')
  await page.locator('[data-conversation-resume]').click()
  await flow()
  assert.equal(await page.locator('[data-conversation-play]').count(), 1)
  assert.deepEqual((await story()).session, going, '続きが変わっている')
  await page.locator('[data-conversation-stop]').click()
  await page.waitForSelector('[data-conversation-report="trail"]')
  assert.match(await page.locator('[data-conversation-talks]').innerText(), /[34]/u)
  const report = await page.locator('[data-conversation-report]').innerText()
  assert.ok(report.includes(said.thought), '結果に相手の気持ちが出ない')
  assert.ok(report.includes('空港'), '結果に行った場所が出ない')
  // 学んだ表現は、押すと使い方と会話に出てきた文が開く。ぴったりでなかった問いは、自分の言い方とぴったりの言い方が並ぶ。
  // 途中の復習でぴったりに言えた問いは言い直しから外れるので、終わる前の記録から作ったまとめ（summary）と比べる
  for (const { en, ja } of summary.expressions) assert.ok(report.includes(en) && report.includes(ja), `まとめに「${en}」が出ない`)
  const taught = summary.expressions.find((item) => item.example)
  const learned = page.locator(`[data-conversation-learned="${taught.id}"]`)
  await learned.locator('button[aria-expanded]').click()
  const usage = await learned.locator('[data-conversation-usage]').innerText()
  for (const text of [taught.note, taught.example.en, taught.example.ja]) assert.ok(usage.includes(text), `使い方に「${text}」が出ない`)
  assert.ok(summary.corrections.length > 0)
  assert.equal(await page.locator('[data-conversation-correction]').count(), summary.corrections.length)
  for (const { id, cue, grade, said: mine, best: wordings } of summary.corrections) {
    const card = await page.locator(`[data-conversation-correction="${id}"]`).innerText()
    for (const text of [cue.en, ...(mine ? [mine.en, mine.why] : []), ...(grade === 'unknown' ? ['わからない'] : []), ...wordings.map(({ en }) => en)]) assert.ok(card.includes(text), `${id}: 言い直したい言い方に「${text}」が出ない`)
  }
  await checkLayout('結果')
  const { stays, session, trail } = await story()
  assert.deepEqual([session, trail], [null, []])
  assert.equal(stays.first.order[0], 'j1-airport')
  assert.deepEqual([stays.first.hearts['j1-airport'], stays.first.hearts['j1-airport:f']], [[1], [0]])
  // 言い直し：まちがえた問いだけを、もう一度する
  await page.locator('[data-conversation-retry]').click()
  await settle()
  assert.equal(await page.locator('[data-conversation-play]').getAttribute('data-conversation-play'), 'practice')
  await go('conversation')
  assert.equal(await page.locator('[data-conversation-continue]').count(), 0, '終わったのに、続きが残っている')
  assert.match(await page.locator('[data-conversation-reach]').innerText(), /[34]\/69/u)
})

test('町を歩くと、まちがえた問題が別の会話で出て、ぴったりで答えると言い直しがなくなる', async () => {
  const start = lived('junior', 6, ['best', 'miss', 'best', 'best'])
  const stay = start.stays.first
  await openTown(start)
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
  }
  // 歩き終えると、そのまま別の会話が始まる
  assert.ok(['scene', 'side'].includes((await story()).session.kind), '歩き終えたあと、別の会話が始まらない')
  const after = (await story()).stays.first
  assert.ok(after.queue.length < stay.queue.length)
  assert.equal(after.order.length, stay.order.length, '復習では場面が増えない')
})

test('会った人にまた会いに行くと、2回目のあいさつと前の出来の一言から始まり、別れの一言で終わる', async () => {
  // 1回だけ会った人で確かめる
  const start = lived('junior', 4)
  start.stays.first.met.helen = 1
  await openTown(start)
  for (const { person } of visitablePeople(start)) {
    const thought = latestThought(start.stays.first, person)
    if (thought) assert.ok((await page.locator(`[data-conversation-person="${person}"]`).innerText()).includes(thought), `${person} の気持ちが出ない`)
  }
  const target = page.locator('[data-conversation-person="helen"]')
  assert.equal(await target.count(), 1)
  await target.click()
  await waitScreen('conversationPlay')
  assert.ok((await chat()).includes('Come and join me!'), '2回目のあいさつが出ない')
  const { total } = await answerRow()
  for (let index = 0; index < total; index += 1) {
    await answer('best')
  }
  assert.match(await chat(), /It was fun talking with you|Thanks for the chat/u)
  assert.ok(['scene', 'side'].includes((await story()).session.kind), '別れたあと、別の会話が始まらない')
  const after = (await story()).stays.first
  assert.equal(after.met.helen, 2)
  assert.deepEqual(after.visits, { helen: 1 })
})

test('気持ちだけを選ぶ場面と話題も、一覧から自由に始められ、選んだ言い方ごとの相手の気持ちを見ながら進む', async () => {
  const side = CONVERSATION_SIDES.find((row) => row.id === 'j-hill')
  await openTown({ level: 'junior' })
  await page.locator(`[data-conversation-group="${side.place}"] button`).first().click()
  await checkLayout('場所の一覧を開いた所')
  await page.locator(`[data-conversation-talk="${side.id}"]`).click()
  await waitScreen('conversationPlay')
  assert.equal(await page.locator('[data-conversation-choice]').count(), 0, '気持ちだけを選ぶ場面に、英語の正しさを問う問題がまざる')
  assert.ok((await chat()).includes(side.call))
  for (const [index, step] of side.steps.entries()) {
    await pick(index)
    const talk = await chat()
    for (const text of [step.says[index].en, step.says[index].reply.en, step.says[index].thought]) assert.ok(talk.includes(text), `「${text}」が出ない`)
    await checkLayout(`${side.id} の${index + 1}段目`)
    if (index === side.steps.length - 1) assert.ok(talk.includes(side.end), '終わりの一文が出ない')
  }
  assert.equal(await page.locator('[data-conversation-link-answer]').count(), 3)

  await openTown({ level: 'both' })
  await page.locator('[data-conversation-group="topics"] button').first().click()
  assert.equal(await page.locator('[data-conversation-group="topics"] [data-conversation-talk]').count(), CONVERSATION_TOPICS.length)
  await page.locator('[data-conversation-talk="st-owl"]').click()
  await waitScreen('conversationPlay')
  assert.ok((await chat()).includes(conversationTopic('st-owl').open.en))
  assert.equal((await answerRow()).total, conversationTopic('st-owl').talks.length)
})

test('前の版で保存した記録（気持ちも会いに行った回数もない）を読み戻しても、滞在と途中の会話の続きから使え、つなぎで次へ進む', async () => {
  const start = lived('junior', 6, ['best', 'miss', 'best'])
  const { hearts: _hearts, visits: _visits, seen: _seen, ...oldStay } = start.stays.first
  const { hearts: _none, visits: _zero, seen: _once, ...oldEmpty } = start.stays.second
  const { picks: _picks, link: _link, by: _by, taken: _taken, topic: _topic, ...oldSession } = startScene(start, levelScenes('junior')[6].id, { seed: 7 })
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
  assert.deepEqual((await story()).stays.first, { ...start.stays.first, hearts: {}, visits: {} }, '前の版の滞在の記録が変わっている')
  await page.locator('[data-conversation-continue]').click()
  await waitScreen('conversationPlay')
  await pick(0)
  await follow('move')
  assert.equal((await story()).level, 'junior')
  assert.equal((await story()).stays.first.order.length, 7)
})

test('聞き返す・意味を聞く・考える時間をもらう は、最初から全部使える', async () => {
  await openTown({ session: startScene(emptyConversationStory(), 's1-return') })
  await go('conversationPlay')
  assert.equal(await page.locator('[data-conversation-ja]').count(), 0, '押す前に和訳が出ている')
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
  const usual = await listen('[data-conversation-line] button:not([data-conversation-bubble])')
  const slow = await listen('[data-conversation-slow] button')
  assert.ok(slow < usual * 0.8, `ゆっくりの速さになっていない（ふつう ${usual}・ゆっくり ${slow}）`)
})

test('せりふの和訳は、押したせりふにだけ出て、もう一度押すと閉じる。選ぶ言い方の和訳は「意味を聞く」で出る', async () => {
  await openTown({ level: 'junior', session: startTopic('jt-pets', 'leo') })
  await go('conversationPlay')
  const ja = page.locator('[data-conversation-ja]')
  const bubbles = page.locator('[data-conversation-bubble]')
  let checked = 0
  const each = async (label) => {
    assert.equal(await ja.count(), 0, `${label}: 押す前に和訳が出ている`)
    for (let index = 0; index < await bubbles.count(); index += 1) {
      await bubbles.nth(index).click()
      assert.equal(await ja.count(), 1, `${label}: 押したせりふのほかにも和訳が出ている`)
      assert.equal(await bubbles.nth(index).locator('[data-conversation-ja]').count(), 1, `${label}: 押したせりふに和訳が出ない`)
      assert.match(await ja.innerText(), /[ぁ-んァ-ヶ一-龠]/u)
      await bubbles.nth(index).click()
      assert.equal(await ja.count(), 0, `${label}: もう一度押しても和訳が閉じない`)
      checked += 1
    }
  }
  await each('始まり')
  await answer('best')
  await answer('miss')
  await each('まずい答えのあと')
  assert.ok(checked >= 8, `押したせりふ ${checked}`)
  await untilLink()
  const panel = page.locator('[data-conversation-panel]')
  const { answers } = linkOf((await story()).session, await story())
  for (const row of answers) assert.ok(!(await panel.innerText()).includes(row.ja), 'つなぎの返事に、聞く前から和訳が出ている')
  await page.locator('[data-conversation-meaning]').click()
  for (const row of answers) assert.ok((await panel.innerText()).includes(row.ja), '意味を聞いても、つなぎの返事に和訳が出ない')
  assert.equal(await page.locator('[data-conversation-show-ja]').count(), 0)
})

test('正しい応答は緑・惜しい応答は黄・誤った応答は赤になり、気持ちの選択と次の会話を選ぶ返事も含めて、押すとどれも解説が開く', async () => {
  const session = startScene(emptyConversationStory(), 'j1-airport')
  await openTown({ level: 'junior', session })
  await go('conversationPlay')
  const seen = new Set()
  const grades = ['miss', 'okay', 'best']
  const each = async (label) => {
    for (const [tone, color] of Object.entries(COLORS)) {
      const rows = page.locator(`[data-conversation-tone="${tone}"]`)
      for (let index = 0; index < await rows.count(); index += 1) {
        const bubble = rows.nth(index)
        assert.equal(await bubble.evaluate((element) => getComputedStyle(element).backgroundColor), color, `${label} ${tone}`)
        assert.equal(await page.locator('[data-conversation-review]').count(), 0, `${label}: 押す前に解説が出ている`)
        await bubble.click()
        const text = await page.locator('[data-conversation-review]').innerText()
        assert.ok(text.trim().split('\n').length >= 2, `${label} ${tone}: 解説の中身がない（${text}）`)
        await checkLayout(`${label} ${tone} の解説`)
        await bubble.click()
        seen.add(tone)
      }
    }
  }
  for (const grade of grades) await answer(grade)
  await each('問題')
  assert.deepEqual([...seen].sort(), ['best', 'miss', 'okay'])
  await untilLink()
  await page.locator('[data-conversation-link-answer="topic"]').click()
  await settle()
  await flow()
  const tones = await page.locator('[data-conversation-tone]').count()
  assert.ok(tones >= 4)
  await each('気持ちの選択と、次の会話を選ぶ返事')
  const text = async (part) => {
    const bubble = page.locator('[data-conversation-tone="best"]')
    let found = 0
    for (let index = 0; index < await bubble.count(); index += 1) {
      await bubble.nth(index).click()
      if ((await page.locator('[data-conversation-review]').innerText()).includes(part)) found += 1
      await bubble.nth(index).click()
    }
    return found
  }
  assert.ok(await text('使った表現') >= 1, '気持ちの選択に解説がない')
  assert.equal(await text('ほかの返事'), 1, '次の会話を選ぶ返事に解説がない')
})

test('会話を重ねた入口は、した会話・行った場所・会った人が並び、範囲を変えると選べる会話が入れかわる', async () => {
  const start = keepTalking('both', 60, random(9), () => {}, ['best', 'best', 'okay', 'miss'])
  await openTown(start)
  const talks = async () => Number((await page.locator('[data-conversation-reach]').innerText()).match(/(\d+)\/143/u)[1])
  assert.equal(await talks(), 60)
  assert.ok(await page.locator('[data-conversation-person]').count() >= 8)
  await checkLayout('会話を重ねた入口')
  await page.locator('[data-conversation-level="junior"]').click()
  assert.ok((await page.locator('[data-conversation-reach]').innerText()).includes('/69'))
  assert.equal(await page.locator('[data-conversation-group="hotel"]').count(), 0, '高校受験の範囲に、大学受験の場所が出る')
  await page.locator('[data-conversation-level="senior"]').click()
  assert.ok((await page.locator('[data-conversation-reach]').innerText()).includes('/74'))
  // 長く続けたあとの結果も、一覧を少しずつ出してはみ出さない
  await openTown({ ...start, session: startTopic('jt-pets', 'leo') })
  await go('conversationPlay')
  await page.locator('[data-conversation-stop]').click()
  await page.waitForSelector('[data-conversation-report="trail"]')
  assert.match(await page.locator('[data-conversation-talks]').innerText(), /60/u)
  await page.evaluate(() => { for (const button of document.querySelectorAll('[data-conversation-learned] button[aria-expanded="false"]')) button.click() })
  await settle()
  await checkLayout('長い結果（使い方を開いた所）')
  await page.locator('[data-conversation-list="feelings"] button').first().click()
  await settle()
  await checkLayout('長い結果')
})

test('表現の一覧は、働きごとに全部の表現が並び、押した表現の会話を練習して一覧へ戻る', async () => {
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
  await flow()
  await page.locator('[data-conversation-result]').click()
  await page.waitForSelector('[data-conversation-report="practice"]')
  assert.equal((await story()).session, null, '一覧からの練習が、途中の会話に入っている')
  await page.locator('[data-conversation-leave]').click()
  await waitScreen('conversationExpressions')
  assert.equal(await page.locator('[data-conversation-stage="senior"]').getAttribute('aria-selected'), 'true')
})

test('長い問題でも375pxからはみ出さず、選ぶ欄の中を送ると、選ぶ言い方が全部見える', async () => {
  const size = (turn) => turn.choices.reduce((sum, choice) => sum + choice.en.length, 0)
  const cue = (turn) => turn.cue.reduce((sum, line) => sum + (line.en?.length ?? 0) + line.ja.length, 0)
  const longest = (measure) => [...CONVERSATION_TURNS].sort((a, b) => measure(b) - measure(a))[0]
  const word = longest((turn) => Math.max(...turn.choices.flatMap((choice) => choice.en.split(' ').map((part) => part.length))))
  for (const turn of new Set([longest(size), longest(cue), word])) {
    await go('home')
    await go('conversationPlay', { ids: [turn.id] })
    await checkLayout(`${turn.id} の問題`)
    await checkReach('[data-conversation-choice]', turn.choices.length, turn.id)
    await page.locator('[data-conversation-choice]').first().click()
    await settle()
    await flow()
    await checkLayout(`${turn.id} の答え合わせ`)
  }
})

test('気持ちの選択は、いちばん長いものでも、選ぶ欄の中を送ると、3つの言い方が和訳つきで全部見える', async () => {
  const size = (step) => step.says.reduce((sum, row) => sum + row.en.length + row.ja.length * 2, 0)
  const longest = (rows) => [...rows].sort((a, b) => b[1] - a[1])[0][0]
  const episode = longest(CONVERSATION_EPISODES.map((row) => [row, size(row.moment)]))
  const side = longest(CONVERSATION_SIDES.map((row) => [row, Math.max(...row.steps.map(size))]))
  const at = side.steps.map(size).indexOf(Math.max(...side.steps.map(size)))
  const scene = play(startScene(emptyConversationStory(), episode.id, { seed: 3 }), 'best', 0)
  const sessions = [
    [episode.id, { ...scene, picks: [], cursor: scene.items.length }],
    [side.id, { ...startSide(side.id), picks: Array(at).fill(0), cursor: at }],
  ]
  for (const [name, session] of sessions) {
    await openTown({ session })
    await go('conversationPlay')
    await checkLayout(`${name} の気持ちの選択`)
    await page.locator('[data-conversation-meaning]').click()
    await page.locator('[data-conversation-answers]').evaluate((element) => { element.scrollTop = 0 })
    await checkReach('[data-conversation-pick]', 3, name)
    await page.locator('[data-conversation-pick="2"]').click()
    await settle()
    await flow()
    await page.locator('[data-conversation-other-thoughts]').last().click()
    await checkLayout(`${name} の相手の気持ち`)
  }
})

test('つなぎは、いちばん長いものでも、選ぶ欄の中を送ると、3つの返事が和訳つきで全部見え、相手の質問も見えている', async () => {
  const empty = { ...emptyConversationStory(), level: 'both' }
  const talks = [
    ...levelScenes('both').filter(({ id }) => CONVERSATION_ASKS[id] && CONVERSATION_ENTERS[id]),
    ...CONVERSATION_TOPICS.flatMap((topic) => topicPeople(topic).map((person) => ({ kind: 'topic', id: topic.id, person }))),
  ]
  const rows = talks.flatMap((talk) => [1, 2, 3, 4].map((seed) => {
    const session = play(startTalk(empty, talk, { seed }), 'best', seed % 3)
    const { question, answers } = linkOf(session, empty)
    const lines = (text, width) => Math.ceil(text.length / width)
    return { talk, session, size: answers.reduce((sum, row) => sum + lines(row.en, 34) * 26 + lines(row.ja, 26) * 19, 0) + lines(question.en, 26) * 31 }
  })).sort((a, b) => b.size - a.size)
  for (const { talk, session } of rows.slice(0, 8)) {
    await openTown({ session })
    await go('conversationPlay')
    await checkLayout(`${talk.id} のつなぎ`)
    await page.locator('[data-conversation-meaning]').click()
    await page.locator('[data-conversation-answers]').evaluate((element) => { element.scrollTop = 0 })
    await checkReach('[data-conversation-link-answer]', 3, talk.id)
    assert.ok(await visibleInChat('[data-conversation-line] [lang="en"]'), `${talk.id}: 質問が見えていない`)
  }
})

test('答えを選ぶだけで、相手の返事・次の問い・次の会話まで、進むボタンを押さずに1つずつ出て続く', async () => {
  await openTown({ level: 'junior', session: startTopic('jt-pets', 'leo') })
  await page.evaluate(() => window.__story.getState().navigate('conversationPlay'))
  const lines = () => page.locator('[data-conversation-chat] [data-conversation-line]').count()
  let changed = 0
  let id = await sessionId()
  for (let step = 0; step < 14 && changed < 2; step += 1) {
    await page.waitForSelector('[data-conversation-panel="ready"]', { timeout: 20_000 })
    await page.waitForTimeout(100)
    assert.equal(await page.locator('[data-conversation-panel] button').filter({ hasText: /続ける|次へ|進む|結果/u }).count(), 0, '進むボタンがある')
    assert.ok(await visibleInChat('[data-conversation-line] [lang="en"]'), '新しい問いが見えていない')
    const before = await lines()
    await page.locator('[data-conversation-link-answer="topic"], [data-conversation-choice], [data-conversation-pick]').first().click()
    await settle()
    // 自分のせりふはすぐ出る。選ぶ欄は同じ所に残り、次の選択肢が薄く出て、相手が話し終えるまで押せない
    assert.equal(await lines(), before + 1)
    assert.equal(await page.locator('[data-conversation-panel="waiting"]').count(), 1)
    await checkPanel('相手が話している間')
    const choices = page.locator('[data-conversation-answers] button')
    assert.ok(await choices.count() >= 3, '次の選択肢が先に出ていない')
    assert.equal(await page.locator('[data-conversation-answers] button:enabled').count(), 0, '話し終わる前に押せる')
    const next = await sessionId()
    if (next !== id) changed += 1
    id = next
  }
  assert.equal(changed, 2, '会話が次へ続かない')
})

test('解説を開いて読んでいる間は、会話が勝手に動かない', async () => {
  await openTown({ level: 'junior', session: startTopic('jt-pets', 'leo') })
  await go('conversationPlay')
  await answer('miss')
  await answer('best')
  await page.locator(FAULT).first().click()
  await settle()
  await settle()
  const top = () => page.locator('[data-conversation-chat]').evaluate((element) => element.scrollTop)
  const at = await top()
  const [review, box] = await Promise.all([page.locator(FAULT).first().boundingBox(), page.locator('[data-conversation-chat]').boundingBox()])
  assert.ok(review.y >= box.y - 1 && review.y < box.y + box.height, '開いた吹き出しが見えていない')
  await page.waitForTimeout(1500)
  assert.equal(await top(), at)
  assert.equal(await page.locator('[data-conversation-review]').count(), 1)
})

test('会話の題・進み具合・終わるは、どの種類の会話でも画面下部の「会話」の欄だけにあり、読み上げても前に出たままで、選ぶ欄は動かない', async () => {
  const empty = { ...emptyConversationStory(), level: 'both' }
  const scene = startScene(empty, 'j1-airport', { seed: 3 })
  const sessions = [
    ['場面', scene],
    ['気持ちの選択', { ...play(scene, 'best', 0), picks: [], cursor: play(scene, 'best', 0).items.length }],
    ['つなぎ', play(scene, 'best', 0)],
    ['別の会話', startSide(CONVERSATION_SIDES[0].id)],
    ['話題', startTopic('jt-pets', 'leo')],
    ['表現の練習', null],
  ]
  const front = () => page.evaluate(() => {
    const dock = document.querySelector('[data-study-dock]')
    const own = dock?.querySelector('[data-conversation-dock]')
    const stop = own?.querySelector('[data-conversation-stop]')
    const box = stop?.getBoundingClientRect()
    return {
      dock: document.querySelectorAll('[data-conversation-dock]').length,
      hidden: own ? Boolean(own.closest('.invisible')) : null,
      stops: document.querySelectorAll('[data-conversation-stop]').length,
      title: own?.querySelector('h1').innerText.trim(),
      place: own?.querySelector('[data-conversation-place]').innerText.trim(),
      above: document.querySelectorAll('[data-conversation-play] header, [data-conversation-play] h1').length,
      first: document.querySelector('[data-conversation-play]').firstElementChild.hasAttribute('data-conversation-chat'),
      tall: box?.height,
      reachable: box ? stop.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)) : false,
      wide: own ? [...own.querySelectorAll('*')].every((row) => row.getBoundingClientRect().right <= window.innerWidth + 1) : false,
      height: Math.round(dock?.getBoundingClientRect().height ?? 0),
    }
  })
  const check = async (label) => {
    const now = await front()
    assert.deepEqual([now.dock, now.hidden, now.stops, now.above, now.first, now.reachable, now.wide], [1, false, 1, 0, true, true, true], `${label}: ${JSON.stringify(now)}`)
    assert.ok(now.title && now.place && now.tall >= 44, `${label}: ${JSON.stringify(now)}`)
    await checkPanel(label)
    return now
  }
  for (const [label, session] of sessions) {
    if (session) {
      await openTown({ level: 'both', session })
      await go('conversationPlay')
    } else {
      await go('home')
      await go('conversationPlay', { ids: [CONVERSATION_TURNS[0].id] })
    }
    const before = await check(label)
    await page.locator('[data-conversation-chat] button[data-speech-text]').last().click()
    await page.waitForSelector('[data-study-dock-tab="speech"]')
    const after = await check(`${label}（読み上げのあと）`)
    assert.equal(after.height, before.height, `${label}: 読み上げで枠の高さが変わる`)
    // 読み上げの欄へも切り替えられ、戻せる
    await page.locator('[data-study-dock-tab="speech"]').click()
    assert.equal((await front()).hidden, true, label)
    await checkPanel(`${label}（音声の欄）`)
    await page.locator('[data-study-dock-tab="talk"]').click()
    await check(`${label}（会話の欄へ戻る）`)
  }
  // 答えると進み、終わると欄が消えて結果が出る
  await openTown({ level: 'both', session: scene })
  await go('conversationPlay')
  const { place } = await front()
  await answer('best')
  assert.notEqual((await front()).place, place, '答えても進み具合が変わらない')
  await page.locator('[data-conversation-stop]').click()
  await page.waitForSelector('[data-conversation-report="trail"]')
  assert.equal(await page.locator('[data-conversation-dock], [data-study-dock-tab="talk"]').count(), 0, '結果に会話の欄が残る')
})
