// 英単語・熟語の暗記の「確認」（書き取りの練習）を画面で押して確かめる（依頼 requests/2026-12-19-card-confirm-drill.json の drill-flow-screen と、
// requests/2026-12-19-card-confirm-drill-meaning-each-round.json の meaning-on-spell-screen・final-choice-screen と、
// requests/2026-12-20-card-confirm-drill-study-meaning.json の screen）。
// 問題を全件で作れること・ボタンの置き場所・回数の決まりは tests/card-confirm-drill.test.mjs が確かめる。
// ここでは画面でしか分からないこと（決めた回数だけ並べる・1回目だけ見本・違う文字は置けない・並べる画面に意味の黒塗りがあり回ごとに
// 黒塗りへ戻る・並べ終えて黒塗りを押すまで次の回へ進まない・最後に語と意味を見せて「まだ」「覚えた」を選び、その記録になる・
// 選び直しにも確認がある・下部の枠で回数を変える・375px で横にはみ出さない）を、
// 崩れやすい代表（いちばん長い英単語・当てはめの記号つきの熟語）で開く。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { ALL_WORDS } from '../src/data/vocab.js'
import { PHRASES } from '../src/data/phrases.js'
import { spellingPuzzleForPhrase, spellingPuzzleForWord } from '../src/lib/spellingPuzzle.js'
import { phraseSpeechText } from '../src/lib/phrase-speech.js'
import { heteronymFor } from '../src/lib/speechGuard.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const longestBy = (items, size) => items.reduce((best, item) => (size(item) > size(best) ? item : best))
const LONG_WORD = longestBy(ALL_WORDS, (word) => spellingPuzzleForWord(word).answer.length)
const SHORT_WORD = ALL_WORDS.find((word) => word.word === 'apple')
const HETERONYM = ALL_WORDS.find((word) => heteronymFor(word))
const TEMPLATE = PHRASES.find((phrase) => phrase.phrase === 'not only A but also B')
const OTHER_PHRASE = PHRASES.find((phrase) => phrase.kind === 'idiom' && phrase.id !== TEMPLATE.id)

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
    cacheDir: 'node_modules/.vite-card-confirm-drill-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource').map((entry) => entry.name).find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    window.__confirmTest = { store: useStore }
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

const store = (fn, arg) => page.evaluate(fn, arg)

async function openStudy(screen, params) {
  await store(() => window.__confirmTest.store.getState().navigate('portal'))
  await store(({ screen: target, params: screenParams }) => window.__confirmTest.store.getState().navigate(target, screenParams), { screen, params })
  await page.waitForSelector('[data-card-swipe-region]', { timeout: 30_000 })
  await page.waitForTimeout(300)
}

async function assertNoOverflow(selector, label) {
  const overflow = await page.evaluate((target) => {
    const root = document.querySelector(target)
    const width = document.documentElement.clientWidth
    return [...root.querySelectorAll('*')]
      .filter((element) => element.getBoundingClientRect().right > width + 1)
      .map((element) => element.outerHTML.slice(0, 80))
  }, selector)
  assert.deepEqual(overflow, [], `${label}：横にはみ出す`)
}

// 下部の枠の「確認」で回数を選ぶ。
async function chooseRounds(rounds) {
  await page.locator('[data-study-dock-tab="confirm"]').click()
  await page.locator(`[data-confirm-rounds="${rounds}"]`).click()
  assert.equal(await page.locator(`[data-confirm-rounds="${rounds}"]`).getAttribute('aria-pressed'), 'true')
}

// 1回分。黒塗りの意味が並べる画面にあり、黒塗りで始まることを見る。最初の1文字は違う文字を押して置けないことを確かめる。
// 半分の回は先に黒塗りを押してから並べ、残りの回は並べ終えてから黒塗りを押す（どちらの順でも、両方そろうまで進まない）。
let expectedMeaning = null

// 発音ボタンを押す前から、下部の「音声」の枠に答えの英語を出さない。「次へ」で例文へ移っても出さない
// （requests/2027-01-01-confirm-drill-speech-panel-hide.json）。暗記カードの列のまま（「範囲」がある）で見る。
async function assertPanelHidesEnglish(name, label) {
  const panel = page.locator('[data-study-dock-panel="speech"]')
  await page.locator('[data-study-dock-tab="speech"]').click()
  assert.equal(await panel.locator('[data-speech-console-range]').count(), 1, `${label}：暗記カードの列でない`)
  const heading = () => panel.locator('[data-speech-console] p').innerText()
  assert.ok((await heading()).startsWith(name), `${label}：再生パネルの見出し ${await heading()}`)
  assert.doesNotMatch(await heading(), /[A-Za-z]/, `${label}：再生パネルに英語が出る`)
  const next = panel.getByRole('button', { name: '次へ', exact: true })
  if (await next.isEnabled()) {
    await next.click()
    assert.ok((await heading()).startsWith(`${name}の例文`), `${label}：例文の見出し ${await heading()}`)
    assert.doesNotMatch(await heading(), /[A-Za-z]/, `${label}：例文の英語が出る`)
    await panel.getByRole('button', { name: '前へ', exact: true }).click()
  }
}

async function spellRound(answer, round, rounds, { model }) {
  await page.waitForSelector(`[data-card-confirm-round="${round}"]`)
  assert.match(await page.locator('[data-card-confirm-round]').innerText(), new RegExp(`${round}回目／${rounds}回`))
  assert.equal(await page.locator('[data-card-confirm-model]').count(), model ? 1 : 0, `${round}回目の見本`)
  assert.equal(await page.locator('[data-card-confirm-meaning]').getAttribute('data-card-confirm-meaning'), 'hidden', `${round}回目が黒塗りで始まらない`)
  const meaningFirst = round % 2 === 0
  if (meaningFirst) {
    await page.locator('[data-card-confirm-meaning]').click()
    assert.equal(await page.locator('[data-card-confirm-meaning]').getAttribute('data-card-confirm-meaning'), 'shown')
    await page.waitForTimeout(800)
    assert.equal(await page.locator(`[data-card-confirm-round="${round}"]`).count(), 1, `${round}回目：並べる前に次へ進んだ`)
  }
  // 文字は QWERTY の3段のキーボード（a〜z の26字）。違うキーは揺れて置けない（requests/2026-12-21-card-confirm-drill-keyboard.json）。
  assert.deepEqual(
    await page.locator('[data-confirm-key-row]').evaluateAll((rows) => rows.slice(0, 3).map((row) => [...row.querySelectorAll('[data-confirm-key]')].map((key) => key.textContent).join(''))),
    ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'],
  )
  // 押せるのは語に使う文字のキーだけ。語に使わないキーは押せない（追加の指示）。
  const keyStates = () => page.locator('[data-confirm-key]').evaluateAll((keys) => Object.fromEntries(keys.map((key) => [key.dataset.confirmKey, [key.dataset.confirmKeyState, key.disabled]])))
  const wordKeys = new Set(answer.map((char) => char.toLowerCase()))
  for (const [key, [state, disabled]] of Object.entries(await keyStates())) {
    assert.equal(state, wordKeys.has(key) ? 'open' : 'unused', `${round}回目の始め：${key} の状態`)
    assert.equal(disabled, !wordKeys.has(key), `${round}回目の始め：${key} の押せる・押せない`)
  }
  // 語に使う文字でも、順が違うキーは揺れて置けない。
  const wrongKey = [...wordKeys].find((key) => key !== answer[0].toLowerCase())
  if (wrongKey) {
    await page.locator(`[data-confirm-key="${wrongKey}"]`).click()
    assert.equal(await page.locator('[data-confirm-slot="filled"]').count(), 0, '違う文字が置けた')
  }
  for (const [index, char] of answer.entries()) {
    const key = char.toLowerCase()
    await page.locator(`[data-confirm-key="${key}"]`).click()
    // その文字を使い切ったキーは薄灰色（used）で押せない。まだ残るキーは押せる。
    const rest = answer.slice(index + 1).some((other) => other.toLowerCase() === key)
    const [state, disabled] = (await keyStates())[key]
    assert.equal(state, rest ? 'open' : 'used', `${round}回目：${key} を押したあとの状態`)
    // 濃さは残りの回数（3以上は3）。押すたびに淡くなる。
    const left = answer.slice(index + 1).filter((other) => other.toLowerCase() === key).length
    assert.equal(await page.locator(`[data-confirm-key="${key}"]`).getAttribute('data-confirm-key-shade'), String(Math.min(left, 3)), `${round}回目：${key} の濃さ`)
    assert.equal(disabled, !rest)
  }
  // 押したあともキーは消えず、26字が残る。
  assert.equal(await page.locator('[data-confirm-key-row="0"] [data-confirm-key], [data-confirm-key-row="1"] [data-confirm-key], [data-confirm-key-row="2"] [data-confirm-key]').count(), 26)
  assert.equal(await page.locator('[data-confirm-slot="filled"]').count(), answer.length)
  if (expectedMeaning) {
    if ((await page.locator('[data-card-confirm-meaning]').getAttribute('data-card-confirm-meaning')) === 'hidden') {
      assert.equal((await page.locator('[data-card-confirm-meaning]').innerText()).trim(), expectedMeaning, `${round}回目：黒塗りの下の意味が暗記カードと違う`)
    } else {
      assert.equal((await page.locator('[data-card-confirm-meaning]').innerText()).trim(), expectedMeaning, `${round}回目：黒塗りを押して見える意味が暗記カードと違う`)
    }
  }
  if (!meaningFirst) {
    await page.waitForTimeout(800)
    assert.equal(await page.locator(`[data-card-confirm-round="${round}"]`).count(), 1, `${round}回目：黒塗りを押す前に次へ進んだ`)
    assert.equal(await page.locator('[data-card-confirm-step="spell"]').count(), 1)
    await page.locator('[data-card-confirm-meaning]').click()
  }
}

// 暗記カードを開いて「意味」の欄の文を読む（確認の意味はこれと同じでなければならない）。
async function cardMeaningText() {
  await page.getByText(/^タップして/).first().click()
  const label = page.locator('div', { hasText: /^意味$/ }).first()
  await label.waitFor()
  return (await label.locator('xpath=following-sibling::div[1]').innerText()).trim()
}

// 書き取りを最後まで進め、最後の画面で語と意味を見て choice（'forgot'＝まだ／'remembered'＝覚えた）を押す。
async function runDrill(answer, rounds, label, choice, cardMeaning) {
  expectedMeaning = cardMeaning ?? null
  await page.locator('[data-card-confirm-open]').click()
  await page.waitForSelector('[data-card-confirm-drill]')
  await assertNoOverflow('[data-card-confirm-drill]', `${label}の書き取り`)
  await assertNoOverflow('[data-card-confirm-keyboard]', `${label}のキーボード`)
  for (let round = 1; round <= rounds; round += 1) {
    await spellRound(answer, round, rounds, { model: round === 1 })
  }
  await page.waitForSelector('[data-card-confirm-step="choose"]')
  if (cardMeaning) {
    assert.equal((await page.locator('[data-card-confirm-final-meaning]').innerText()).trim(), cardMeaning, `${label}：最後の画面の意味が暗記カードと違う`)
  }
  await assertNoOverflow('[data-card-confirm-drill]', `${label}の最後の画面`)
  assert.deepEqual(await page.locator('[data-card-confirm-choice] button').allInnerTexts(), ['まだ🤔', '覚えた👍'])
  assert.equal(await page.locator('[data-card-confirm-final-meaning]').innerText().then((text) => text.trim().length > 0), true, '最後の画面に意味がない')
  await page.locator(`[data-card-confirm-answer="${choice}"]`).click()
  await page.waitForSelector('[data-card-swipe-region]')
}

test('英単語の暗記：下部で選んだ回数だけ、黒塗りの意味と一緒に並べ、最後に「まだ」を選ぶと「まだ」と記録してカードが抜ける', async () => {
  await openStudy('vocabStudy', { source: { type: 'deck', ids: [LONG_WORD.id, SHORT_WORD.id], preserveOrder: true }, title: '確認の代表' })
  assert.equal(await page.locator('[data-card-swipe-region]').getAttribute('data-card-swipe-item'), LONG_WORD.id)
  // 答える前のボタンは まだ・確認・覚えた の3つ。
  assert.deepEqual(await page.locator('[data-vocab-study-actions] button').allInnerTexts(), ['まだ🤔', '確認✍️', '覚えた👍'])
  await assertNoOverflow('[data-vocab-study-actions]', '英単語の暗記の下のボタン')
  await chooseRounds(2)
  // やめるとカードへ戻り、記録しない。
  await page.locator('[data-card-confirm-open]').click()
  await page.locator('[data-card-confirm-cancel]').click()
  await page.waitForSelector('[data-card-swipe-region]')
  assert.equal(await store((id) => Boolean(window.__confirmTest.store.getState().srs[id]), LONG_WORD.id), false)

  const longMeaning = await cardMeaningText()
  await runDrill(spellingPuzzleForWord(LONG_WORD).answer, 2, LONG_WORD.word, 'forgot', longMeaning)
  // 「まだ」と記録し、次のカードへ進んで、残りは1枚。
  assert.equal(await page.locator('[data-card-swipe-region]').getAttribute('data-card-swipe-item'), SHORT_WORD.id)
  assert.equal(await page.locator('[data-card-swipe-region]').getAttribute('data-card-swipe-remaining'), '1')
  const entry = await store((id) => window.__confirmTest.store.getState().srs[id], LONG_WORD.id)
  assert.ok(entry, '記録がない')
  assert.equal(entry.memory?.lastJudgment, 'forgot', '「まだ」と同じ記録になっていない')
  assert.equal(entry.memory?.forgot, 1)
  // 選び直し：直前の1枚へ戻ると、まだ・確認・覚えた が並ぶ。
  await page.locator('[data-last-answered-return]').click()
  await page.waitForSelector('[data-card-answer-reselect]')
  assert.deepEqual(await page.locator('[data-card-answer-reselect] button').allInnerTexts(), ['まだ🤔', '確認✍️', '覚えた👍'])
  // 選び直しの確認で「覚えた」を選ぶと、「まだ」の記録を「覚えた」に置き換える。
  await runDrill(spellingPuzzleForWord(LONG_WORD).answer, 2, LONG_WORD.word, 'remembered')
  const revised = await store((id) => window.__confirmTest.store.getState().srs[id], LONG_WORD.id)
  assert.equal(revised.memory?.lastJudgment, 'remembered', '選び直しの「覚えた」が記録にない')
})

test('熟語の暗記：記号は枠にせず見せ、既定の3回で並べて、最後に「覚えた」を選ぶとカードの「覚えた」と同じに記録する。回数は教材の設定に残る', async () => {
  await openStudy('phraseStudy', { source: { type: 'phraseList', ids: [TEMPLATE.id, OTHER_PHRASE.id], preserveOrder: true }, title: '確認の代表' })
  assert.equal(await page.locator('[data-card-swipe-region]').getAttribute('data-card-swipe-item'), TEMPLATE.id)
  await page.locator('[data-study-dock-tab="confirm"]').click()
  // 熟語の教材ではまだ回数を変えていないので既定の3回。
  assert.equal(await page.locator('[data-confirm-rounds="3"]').getAttribute('aria-pressed'), 'true')
  await page.locator('[data-card-confirm-open]').click()
  await page.waitForSelector('[data-card-confirm-drill]')
  // 当てはめの記号 A・B は枠にせず、その位置に見せる。
  const shown = await page.locator('[data-confirm-slots]').innerText()
  assert.match(shown, /A/)
  assert.match(shown, /B/)
  await page.locator('[data-card-confirm-cancel]').click()
  await page.waitForSelector('[data-card-swipe-region]')
  const templateMeaning = await cardMeaningText()
  await runDrill(spellingPuzzleForPhrase(TEMPLATE).answer, 3, TEMPLATE.phrase, 'remembered', templateMeaning)
  assert.equal(await page.locator('[data-card-swipe-region]').getAttribute('data-card-swipe-item'), OTHER_PHRASE.id)
  const entry = await store((id) => window.__confirmTest.store.getState().srs[id], TEMPLATE.id)
  assert.equal(entry?.memory?.lastJudgment, 'remembered', '「覚えた」と同じ記録になっていない')
  // 英単語の教材で選んだ2回は、英単語の教材の設定に残る。
  const saved = await store(() => window.__confirmTest.store.getState().settings.byContent?.vocabLevels?.confirmRounds)
  assert.equal(saved, 2)
  // 確認は暗記の画面にだけ出し、テストの画面には出さない。
  await store(() => window.__confirmTest.store.getState().navigate('vocabQuiz', { source: { type: 'deck', ids: ['apple'] } }))
  await page.waitForTimeout(500)
  assert.equal(await page.locator('[data-study-dock-tab="confirm"]').count(), 0)
})

// 回と回の間の移り方（requests/2026-12-20-card-confirm-drill-flow-setting.json の dock-control・drill-follows-setting）。
// 自動の代表に3秒、もう1つは「次へを押す」を開く。値ごとの待ち時間は tests/card-confirm-drill.test.mjs で全件。
async function chooseAdvance(id) {
  expectedMeaning = null
  await page.locator('[data-study-dock-tab="confirm"]').click()
  await page.locator(`[data-confirm-advance="${id}"]`).click()
  assert.equal(await page.locator(`[data-confirm-advance="${id}"]`).getAttribute('aria-pressed'), 'true')
  assert.deepEqual(await page.locator('[data-confirm-advance]').allInnerTexts(), ['すぐ', '1.5秒', '3秒', '次へを押す'])
  await assertCompactConsole()
}

// 「確認」の欄は、札（回数・移り方）を左に置いた2行（requests/2026-12-20-study-dock-compact.json）。
// 全9ボタンが2つの行に並び、どれも字が1行に収まり、押せる高さ（40px）を保つ。欄の高さは前の4行（約170px）より低い。
async function assertCompactConsole() {
  const layout = await page.locator('[data-confirm-drill-console]').evaluate((root) => {
    const box = root.getBoundingClientRect()
    const buttons = [...root.querySelectorAll('button')].map((button) => {
      const rect = button.getBoundingClientRect()
      const range = document.createRange()
      range.selectNodeContents(button)
      const lines = new Set([...range.getClientRects()].map((line) => Math.round(line.top))).size
      return { text: button.textContent, top: Math.round(rect.top), height: rect.height, lines, overflow: button.scrollWidth > button.clientWidth + 1 }
    })
    const labels = [...root.querySelectorAll('[data-confirm-drill-row]')].map((row) => {
      const label = row.firstElementChild.getBoundingClientRect()
      const group = row.lastElementChild.getBoundingClientRect()
      return { text: row.firstElementChild.textContent, leftOfButtons: label.right <= group.left + 1, sameRow: label.top < group.bottom && label.bottom > group.top }
    })
    return { height: box.height, buttons, labels }
  })
  assert.equal(layout.buttons.length, 9)
  assert.equal(new Set(layout.buttons.map((button) => button.top)).size, 2, '確認の欄のボタンが2行に並ばない')
  for (const button of layout.buttons) {
    assert.equal(button.lines, 1, `${button.text} が2行に折れる`)
    assert.equal(button.overflow, false, `${button.text} がボタンからはみ出す`)
    assert.ok(button.height >= 40, `${button.text} の高さが ${button.height}px で低すぎる`)
  }
  assert.deepEqual(layout.labels.map((label) => label.text), ['回数', '移り方'])
  for (const label of layout.labels) assert.ok(label.leftOfButtons && label.sameRow, `札「${label.text}」がボタンの左の同じ行にない`)
  assert.ok(layout.height <= 110, `確認の欄の高さが ${layout.height}px で縮んでいない`)
}

test('下部の枠で「次へを押す」を選ぶと、回を終えても「次へ」を押すまで移らず、最後の回のあとも押してから「まだ／覚えた」へ移る', async () => {
  await openStudy('vocabStudy', { source: { type: 'deck', ids: [SHORT_WORD.id, LONG_WORD.id], preserveOrder: true }, title: '移り方の代表' })
  await chooseRounds(2)
  await chooseAdvance('tap')
  await assertNoOverflow('[data-study-dock]', '下部の枠の確認')
  const answer = spellingPuzzleForWord(SHORT_WORD).answer
  await page.locator('[data-card-confirm-open]').click()
  await page.waitForSelector('[data-card-confirm-drill]')
  for (let round = 1; round <= 2; round += 1) {
    await spellRound(answer, round, 2, { model: round === 1 })
    await page.waitForTimeout(1200)
    assert.equal(await page.locator(`[data-card-confirm-round="${round}"]`).count(), 1, `${round}回目：次へを押す前に移った`)
    const next = page.locator('[data-card-confirm-next]')
    assert.equal(await next.innerText(), round === 1 ? '次へ（2回目）' : '次へ（まだ・覚えたを選ぶ）')
    await assertNoOverflow('[data-card-confirm-drill]', `${round}回目の次へ`)
    await next.click()
  }
  await page.waitForSelector('[data-card-confirm-step="choose"]')
  await page.locator('[data-card-confirm-answer="remembered"]').click()
  await page.waitForSelector('[data-card-swipe-region]')
  // 選んだ移り方は英単語の教材の設定に残る。
  assert.equal(await store(() => window.__confirmTest.store.getState().settings.byContent?.vocabLevels?.confirmAdvance), 'tap')
})

test('下部の枠で「3秒」を選ぶと、回を終えて3秒たつまで移らず、たつと「次へ」を押さずに移る（熟語の暗記）', async () => {
  await openStudy('phraseStudy', { source: { type: 'phraseList', ids: [OTHER_PHRASE.id, TEMPLATE.id], preserveOrder: true }, title: '移り方の代表' })
  await page.locator('[data-study-dock-tab="confirm"]').click()
  // 熟語の教材ではまだ変えていないので、既定の「すぐ」。
  assert.equal(await page.locator('[data-confirm-advance="quick"]').getAttribute('aria-pressed'), 'true')
  await assertCompactConsole()
  await chooseRounds(1)
  await chooseAdvance('slow')
  const answer = spellingPuzzleForPhrase(OTHER_PHRASE).answer
  await page.locator('[data-card-confirm-open]').click()
  await page.waitForSelector('[data-card-confirm-drill]')
  await spellRound(answer, 1, 1, { model: true })
  const finishedAt = Date.now()
  await page.waitForTimeout(2000)
  assert.equal(await page.locator('[data-card-confirm-step="spell"]').count(), 1, '3秒たつ前に移った')
  assert.equal(await page.locator('[data-card-confirm-next]').count(), 0, '自動なのに次へのボタンが出た')
  await page.waitForSelector('[data-card-confirm-step="choose"]', { timeout: 5000 })
  assert.ok(Date.now() - finishedAt >= 2900, '3秒より早く移った')
  assert.equal(await store(() => window.__confirmTest.store.getState().settings.byContent?.phrases?.confirmAdvance), 'slow')
})

// 発音ボタン（requests/2026-12-30-confirm-drill-speak-button.json の screen）。
test('英単語の確認：全部の回と最後の画面で発音ボタンを押すとその語を読み、見本のない回につづりを出さず、カードへ戻るとパネルがカードの列に戻る', async () => {
  await openStudy('vocabStudy', { source: { type: 'deck', ids: [SHORT_WORD.id, HETERONYM.id], preserveOrder: true }, title: '発音の代表' })
  await chooseRounds(2)
  await page.locator('[data-confirm-advance="quick"]').click()
  await page.evaluate(() => {
    window.__spoken = []
    window.speechSynthesis.speak = (utterance) => window.__spoken.push(utterance.text)
  })
  const panel = page.locator('[data-study-dock-panel="speech"]')
  const speakButton = page.locator('[data-card-confirm-drill] button[data-speech-text]')
  const pressSpeak = async (label) => {
    await page.evaluate(() => { window.__spoken = [] })
    assert.equal(await speakButton.getAttribute('aria-label'), '「この単語」を読み上げる')
    const box = await speakButton.boundingBox()
    assert.ok(box.width >= 44 && box.height >= 44, `${label}：発音ボタンが小さい`)
    await speakButton.click()
    await page.waitForFunction(() => window.__spoken.length > 0)
    assert.deepEqual(await page.evaluate(() => window.__spoken), [SHORT_WORD.word], `${label}：読む語が違う`)
    const text = await panel.textContent()
    assert.equal(text.split('この単語').length - 1, 1, `${label}：再生パネルの見出し`)
    assert.ok(!text.includes(SHORT_WORD.word), `${label}：再生パネルにつづりが出る`)
    await assertNoOverflow('[data-card-confirm-drill]', label)
  }
  expectedMeaning = null
  const answer = spellingPuzzleForWord(SHORT_WORD).answer
  await page.locator('[data-card-confirm-open]').click()
  await page.waitForSelector('[data-card-confirm-round="1"]')
  await assertPanelHidesEnglish('この単語', '1回目')
  await spellRound(answer, 1, 2, { model: true })
  await page.waitForSelector('[data-card-confirm-round="2"]')
  await assertPanelHidesEnglish('この単語', '2回目')
  // 押さずにやめても、暗記カードの見出しに戻る。
  await page.locator('[data-card-confirm-cancel]').click()
  await page.waitForSelector('[data-card-swipe-region]')
  assert.ok((await panel.textContent()).includes(SHORT_WORD.word))
  await page.locator('[data-card-confirm-open]').click()
  await page.waitForSelector('[data-card-confirm-round="1"]')
  await pressSpeak('1回目')
  await spellRound(answer, 1, 2, { model: true })
  await page.waitForSelector('[data-card-confirm-round="2"]')
  await pressSpeak('2回目')
  assert.ok(!(await page.locator('[data-card-confirm-drill]').innerText()).includes(SHORT_WORD.word), '見本のない回につづりが見える')
  // 途中でやめると、パネルは暗記カードの列（範囲を選べる）に戻る。
  await page.locator('[data-card-confirm-cancel]').click()
  await page.waitForSelector('[data-card-swipe-region]')
  await panel.locator('[data-speech-console-range]').waitFor({ state: 'attached' })
  assert.ok((await panel.textContent()).includes(SHORT_WORD.word))
  // 最後の画面でも読める。
  await page.locator('[data-card-confirm-open]').click()
  for (let round = 1; round <= 2; round += 1) await spellRound(answer, round, 2, { model: round === 1 })
  await page.waitForSelector('[data-card-confirm-step="choose"]')
  await pressSpeak('最後の画面')
  await page.locator('[data-card-confirm-answer="remembered"]').click()
  // 使い方で発音が変わる語はボタンがなく、注釈だけを出す。
  await page.waitForSelector(`[data-card-swipe-item="${HETERONYM.id}"]`)
  await page.locator('[data-card-confirm-open]').click()
  await page.waitForSelector('[data-card-confirm-round="1"]')
  assert.equal(await speakButton.count(), 0)
  assert.equal(await page.locator('[data-card-confirm-drill] [data-pronunciation-note-compact]').count(), 1)
  await page.locator('[data-card-confirm-cancel]').click()
})

// 熟語・構文の発音ボタン（requests/2026-12-30-confirm-drill-speak-phrase.json の screen）。
test('熟語・構文の確認：全部の回と最後の画面で発音ボタンを押すと暗記カードと同じ文を読み、見本のない回に英語を出さず、カードへ戻るとパネルがカードの列に戻る', async () => {
  const IDIOM = PHRASES.find((phrase) => phrase.phrase === 'look forward to')
    ?? PHRASES.find((phrase) => phrase.kind === 'idiom' && phrase.category !== 'expression' && phrase.phrase.length < 14)
  const SYNTAX = PHRASES.find((phrase) => phrase.phrase === 'as soon as ~')
  const LONGEST = longestBy(PHRASES, (phrase) => phrase.phrase.length)
  const cases = [
    { item: IDIOM, name: 'この熟語' },
    { item: SYNTAX, name: 'この構文' },
    { item: LONGEST, name: 'この構文' },
  ]
  await openStudy('phraseStudy', { source: { type: 'phraseList', ids: cases.map(({ item }) => item.id), preserveOrder: true }, title: '発音の代表' })
  await chooseRounds(2)
  await page.locator('[data-confirm-advance="quick"]').click()
  await page.evaluate(() => {
    window.__spoken = []
    window.speechSynthesis.speak = (utterance) => window.__spoken.push(utterance.text)
  })
  expectedMeaning = null
  const panel = page.locator('[data-study-dock-panel="speech"]')
  const words = (text) => text.toLowerCase().match(/[a-z]+/g) ?? []
  for (const { item, name } of cases) {
    const speech = phraseSpeechText(item)
    const pressSpeak = async (label) => {
      await page.evaluate(() => { window.__spoken = [] })
      const button = page.locator('[data-card-confirm-drill] button[data-speech-text]')
      assert.equal(await button.getAttribute('aria-label'), `「${name}」を読み上げる`)
      const box = await button.boundingBox()
      assert.ok(box.width >= 44 && box.height >= 44, `${label}：発音ボタンが小さい`)
      await button.click()
      await page.waitForFunction(() => window.__spoken.length > 0)
      const spoken = await page.evaluate(() => window.__spoken)
      // 長い文は声に渡すときに区切られることがあるので、語の並びの始まりで比べる。
      assert.deepEqual(words(spoken.join(' ')), words(speech).slice(0, words(spoken.join(' ')).length), `${label}：読む文が違う`)
      const text = await panel.textContent()
      assert.equal(text.split(name).length - 1, 1, `${label}：再生パネルの見出し`)
      assert.ok(!text.includes(item.phrase) && !text.includes(speech), `${label}：再生パネルに英語が出る`)
      await assertNoOverflow('[data-card-confirm-drill]', label)
    }
    await page.waitForSelector(`[data-card-swipe-item="${item.id}"]`)
    const answer = spellingPuzzleForPhrase(item).answer
    await page.locator('[data-card-confirm-open]').click()
    await page.waitForSelector('[data-card-confirm-round="1"]')
    await assertPanelHidesEnglish(name, `${item.phrase}の1回目`)
    await spellRound(answer, 1, 2, { model: true })
    await page.waitForSelector('[data-card-confirm-round="2"]')
    await assertPanelHidesEnglish(name, `${item.phrase}の2回目`)
    await pressSpeak(`${item.phrase}の2回目`)
    const drillText = await page.locator('[data-card-confirm-drill]').innerText()
    assert.ok(!drillText.includes(item.phrase) && !drillText.includes(speech), `${item.phrase}：見本のない回に英語が見える`)
    if (item === IDIOM) {
      // 途中でやめると、パネルは暗記カードの列（範囲を選べる）に戻る。
      await page.locator('[data-card-confirm-cancel]').click()
      await page.waitForSelector('[data-card-swipe-region]')
      await panel.locator('[data-speech-console-range]').waitFor({ state: 'attached' })
      assert.ok((await panel.textContent()).includes(item.phrase))
      await page.locator('[data-card-confirm-open]').click()
      await spellRound(answer, 1, 2, { model: true })
    }
    await spellRound(answer, 2, 2, { model: false })
    await page.waitForSelector('[data-card-confirm-step="choose"]')
    await pressSpeak(`${item.phrase}の最後の画面`)
    await page.locator('[data-card-confirm-answer="remembered"]').click()
  }
})
