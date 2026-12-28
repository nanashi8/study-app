// 英語の長文の4段を、実際のブラウザで指で払って行き来する（requests/2026-12-07-reading-layered-views.json の swipe-real-browser）。
// 2026-12-07 利用者：右にスワイプすると画面がかわり…（指を右から左へ払うと次の段、左から右で前の段）。
// 4つの画面（受験長文・ロングリーディング・基礎長文・名作の英語）を開発版で開き、本文を指でなでて①→④→①と移ることと、
// ②で語を押すとその語の真下に意味が出ること、熟語の中の語を押すと熟語の意味だけが出ることを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SCREENS = [
  { name: '受験長文', screen: 'reader', params: { passageId: 'p_1_choice_architecture' } },
  { name: 'ロングリーディング', screen: 'reader', params: { passageId: 'p_ext_1000_civic_decisions' } },
  { name: '基礎長文', screen: 'basicReadingLesson', params: { passageId: 'br2_food_waste' } },
  { name: '名作の英語', screen: 'literatureReader', params: { workId: 'lit_en_alice_rabbit_hole' } },
]
const ORDER = ['words', 'literal', 'svoc', 'japanese']

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

async function openDevBrowser() {
  const { createServer } = await import('vite')
  const { chromium } = await import('playwright')
  const port = await freePort()
  const vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-reading-layered-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const browser = await chromium.launch()
  return { vite, browser, base: `http://127.0.0.1:${port}/` }
}

// 本文の上を指で横へなでる。dx が負なら右から左（次の段）。
async function swipe(page, cdp, dx) {
  const region = page.locator('[data-reading-swipe-region]').first()
  let box = await region.boundingBox()
  // 本文の頭が画面の下の方にあるときは、本文が見えるところまで送る（上に留まる段の切り替えに指を置かない）。
  if (box.y > 400) {
    await page.mouse.move(187, 300)
    await page.mouse.wheel(0, box.y - 250)
    await page.waitForTimeout(200)
    box = await region.boundingBox()
  }
  const y = Math.round(Math.max(Math.min(box.y + 120, 600), 260))
  const x0 = Math.round(box.x + box.width / 2 - dx / 2)
  const point = (x) => [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }]
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(x0) })
  for (let step = 1; step <= 8; step += 1) {
    await page.waitForTimeout(16)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(x0 + Math.round((dx * step) / 8)) })
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForTimeout(150)
}

const currentView = (page) => page.locator('[data-reading-steps]').first().getAttribute('data-reading-steps')

// 開いている下線の下の意味を全部測る（requests/2026-12-17-reading-gloss-gap.json）。
// gap：下線の下端から意味の文字の上端まで。1語でも熟語・働きのまとまりでも同じ（差 1px 未満）。
// center：意味の真ん中と、その下線（熟語は最後の行の下線）の真ん中の差。arc：曲線の下端が意味の文字の上端より上か。
// spread：同じ行の下線の高さの差（1語と熟語の語で同じ高さに引く）。line：熟語の SVG の下線が、語の枠の下線の場所の真ん中に引かれているか。
async function glossGeometry(page) {
  return page.evaluate(() => {
    const textTop = (node) => {
      const range = document.createRange()
      range.selectNodeContents(node)
      return range.getBoundingClientRect()
    }
    const glosses = []
    for (const gloss of document.querySelectorAll('[data-reading-swipe-region] [data-reading-word-gloss]')) {
      const text = textTop(gloss)
      const group = gloss.closest('[data-reading-phrase-group]')
      let under
      let middle
      let arcBottom = -Infinity
      let line = 0
      if (group) {
        const boxes = [...group.querySelectorAll('[data-reading-phrase-word] [data-reading-word-underline]')].map((node) => node.getBoundingClientRect())
        under = Math.max(...boxes.map((box) => box.bottom))
        const last = boxes.filter((box) => Math.abs(box.bottom - under) < 4)
        middle = (Math.min(...last.map((box) => box.left)) + Math.max(...last.map((box) => box.right))) / 2
        const arc = group.querySelector('[data-reading-phrase-arc]')
        if (arc.getAttribute('d')) arcBottom = arc.getBoundingClientRect().bottom + Number(arc.getAttribute('stroke-width')) / 2
        line = group.querySelector('[data-reading-phrase-underline]').getBoundingClientRect().bottom - (under - 1.5)
      } else {
        const box = gloss.previousElementSibling.getBoundingClientRect()
        under = box.bottom
        middle = (box.left + box.right) / 2
      }
      glosses.push({
        text: gloss.textContent.trim(),
        phrase: Boolean(group),
        gap: text.top - under,
        center: (text.left + text.right) / 2 - middle,
        arc: text.top - arcBottom,
        line,
      })
    }
    const rows = new Map()
    for (const node of document.querySelectorAll('[data-reading-swipe-region] [data-reading-word-underline]')) {
      const box = node.getBoundingClientRect()
      const key = Math.round(box.top / 8)
      rows.set(key, [...(rows.get(key) ?? []), box.bottom])
    }
    const spread = Math.max(0, ...[...rows.values()].map((list) => Math.max(...list) - Math.min(...list)))
    return { glosses, spread }
  })
}

// 測った意味が、1語の意味と同じ距離・真ん中・曲線にかからない・同じ行の下線が同じ高さか。
function assertGlossGeometry({ glosses, spread }, gap, where) {
  assert.ok(glosses.length > 0, `${where}：開いた意味がない`)
  const off = glosses.filter((item) => Math.abs(item.gap - gap) >= 1 || Math.abs(item.center) >= 1 || item.arc < 0 || Math.abs(item.line) >= 0.6)
  assert.deepEqual(off.map((item) => `${item.text}（${item.phrase ? 'まとまり' : '1語'}）距離${item.gap.toFixed(1)} 真ん中${item.center.toFixed(1)} 曲線${item.arc.toFixed(1)} 線${item.line.toFixed(1)}`), [], `${where}：1語の距離 ${gap.toFixed(1)}`)
  assert.ok(spread < 1, `${where}：同じ行の下線の高さの差 ${spread}`)
}

test('4つの画面で、本文を指で払うと②→③→④→⑤→⑥と移り、逆へ払うと②へ戻る', { timeout: 240_000 }, async () => {
  const { vite, browser, base } = await openDevBrowser()
  try {
    const context = await browser.newContext({ viewport: { width: 375, height: 760 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
    await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
    // 読み上げは端末の声を使わず、読んだ文を記録する（押し直しでも読む・曲線のまとまりを全部読む。requests/2026-12-16-reading-words-retap-speech.json）。
    await context.addInitScript(() => {
      window.__spoken = []
      const synth = {
        getVoices: () => [],
        cancel: () => {},
        pause: () => {},
        resume: () => {},
        speaking: false,
        pending: false,
        paused: false,
        addEventListener: () => {},
        removeEventListener: () => {},
        speak: (utterance) => {
          window.__spoken.push(utterance.text)
          setTimeout(() => utterance.onend?.({}), 0)
        },
      }
      Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
    })
    const spoken = (page) => page.evaluate(() => [...window.__spoken])
    const page = await context.newPage()
    const cdp = await context.newCDPSession(page)
    await page.goto(base)
    await page.waitForSelector('.study-app-content', { timeout: 60_000 })
    await page.waitForTimeout(1500)

    const screenGeometry = []
    for (const [screenAt, { name, screen, params }] of SCREENS.entries()) {
      await page.evaluate(async ([to, args]) => {
        const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
          .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
        const { useStore } = await import(moduleUrl)
        useStore.getState().navigate(to, args)
      }, [screen, { ...params, readingView: 'words' }])
      await page.waitForSelector('[data-reading-swipe-region]', { timeout: 30_000 })
      await page.locator('[data-reading-swipe-region]').first().evaluate((element) => element.scrollIntoView({ block: 'start' }))
      await page.waitForTimeout(200)
      assert.equal(await currentView(page), 'words', `${name}：②語句から始める`)

      // ②：語を押すと、その語の真下に意味が出る（5語を含む英文の単語確認と同じ形。requests/2026-12-15-reading-words-inline-gloss.json）。
      // ほかの語を押しても前の語の意味は残り、もう一度押しても閉じない（requests/2026-12-16-reading-words-retap-speech.json）。
      // 下の意味のカード（詳しく・単語帳）も最後に押した語のぶん出る。
      const words = page.locator('[data-reading-sentence="1"] [data-reading-word]')
      const first = words.nth(0)
      const second = words.nth(2)
      await first.click()
      await page.waitForSelector('[data-reading-word-gloss]', { timeout: 5_000 })
      assert.equal(await first.getAttribute('aria-expanded'), 'true', `${name}：押した語が開く`)
      // 下線の下は文脈で決まる意味1つ（品詞名・別の意味の並びなし）。下の箱は今までどおり辞書の意味を全部出す
      // （requests/2026-12-15-reading-phrase-arc-gloss.json。全件は tests/reading-context-gloss.test.mjs）。
      const glossText = (await first.locator('[data-reading-word-gloss]').textContent()).trim()
      assert.ok(glossText, `${name}：語の下の意味`)
      assert.doesNotMatch(glossText, /[／;；・。]|詞[）)]/, `${name}：語の下の意味は1つ「${glossText}」`)
      const box = await first.evaluate((node) => {
        const [word, gloss] = node.children
        const a = word.getBoundingClientRect()
        const b = gloss.getBoundingClientRect()
        return { below: b.top >= a.bottom - 1, overlap: b.left < a.right && b.right > a.left }
      })
      assert.ok(box.below && box.overlap, `${name}：意味が語の真下にある ${JSON.stringify(box)}`)
      await page.waitForSelector('[data-reading-word-card]', { timeout: 5_000 })
      assert.ok((await page.locator('[data-reading-word-meaning]').first().textContent()).trim(), `${name}：カードの意味`)
      await second.click()
      assert.equal(await page.locator('[data-reading-word-gloss]').count(), 2, `${name}：前に開いた語の意味が残る`)
      await page.getByRole('button', { name: '意味を閉じる' }).click()
      const spokenBefore = (await spoken(page)).length
      await first.click()
      assert.equal(await page.locator('[data-reading-word-gloss]').count(), 2, `${name}：もう一度押しても意味は消えない`)
      // 画面ごとの下線と意味の位置は、1語の距離が分かったあと（受験長文の carry out）でまとめて比べる（requests/2026-12-17-reading-gloss-gap.json）。
      screenGeometry.push([name, await glossGeometry(page)])
      await page.waitForFunction((count) => window.__spoken.length > count, spokenBefore, { timeout: 5_000 })
      assert.equal(await first.getAttribute('aria-expanded'), 'true', `${name}：もう一度押しても開いたまま`)
      await page.waitForSelector('[data-reading-word-card]', { timeout: 5_000 })
      await page.getByRole('button', { name: '意味を閉じる' }).click()
      assert.equal(await page.locator('[data-reading-word-card]').count(), 0)
      // 払って段を移り、②へ戻っても、開いた語の下線と意味は残る（requests/2026-12-15-article-not-gloss-swipe.json。
      // 2026-12-15 利用者：画面をスワイプして戻ると下線の表示状態がリセットされてしまう）。
      assert.equal(await page.locator('[data-reading-word-gloss]').count(), 2, `${name}：カードを閉じても語の意味は残る`)
      const keptGloss = (await page.locator('[data-reading-word-gloss]').first().textContent()).trim()

      const seen = []
      for (let i = 0; i < 4; i += 1) {
        await swipe(page, cdp, -180)
        seen.push(await currentView(page))
      }
      // 2026-12-07 から段は6つ（①準備〜⑥問題）。②から右から左へ4回払うと⑥で止まる。
      assert.deepEqual(seen, ['literal', 'svoc', 'japanese', 'check'], `${name}：右から左へ払う`)
      // 段ごとの中身：⑤は日本語訳、③④は直訳、④は下線。
      await page.click('[data-reading-step-tab="japanese"]')
      assert.ok(await page.locator('[data-sentence-translation]').count() > 0, `${name}：⑤の訳`)
      await page.click('[data-reading-step-tab="check"]')
      const back = []
      for (let i = 0; i < 4; i += 1) {
        await swipe(page, cdp, 180)
        back.push(await currentView(page))
        if (back.at(-1) === 'literal') assert.ok(await page.locator('[data-reading-literal-phrase]').count() > 0, `${name}：③の直訳`)
        if (back.at(-1) === 'svoc') assert.ok(await page.locator('[data-reading-svoc]').count() > 0, `${name}：④の下線`)
      }
      assert.deepEqual(back, ['japanese', 'svoc', 'literal', 'words'], `${name}：左から右へ払う`)
      assert.equal(await page.locator('[data-reading-step-tab][aria-selected="true"]').first().getAttribute('data-reading-step-tab'), 'words')
      assert.equal(await page.locator('[data-reading-word-gloss]').count(), 2, `${name}：払って戻っても開いた語の意味が残る`)
      assert.equal((await page.locator('[data-reading-word-gloss]').first().textContent()).trim(), keptGloss)
      assert.equal(await first.getAttribute('aria-expanded'), 'true', `${name}：払って戻っても押した語は開いたまま`)
      // 払った直後の click は、払う部品が開閉を動かさないように止める（useHorizontalSwipe の CLICK_SUPPRESS_MS）。過ぎてから押す。
      await page.waitForTimeout(600)
      await first.click()
      assert.equal(await page.locator('[data-reading-word-gloss]').count(), 2, `${name}：もう一度押しても消えない（払ったあと）`)
      // 段の欄の「下線と意味」で、開いた語の組を覚えたまま下線と意味をまとめて隠す・出す。隠しているあいだに押した語だけ出る
      // （2026-12-18 利用者：②語句の下線の意味を表示しても、表示した語の状態を表示・非表示切り替えられるようにしなさい。
      // requests/2026-12-18-reading-gloss-visibility.json）。
      const glossToggle = page.locator('[data-reading-gloss-toggle]')
      assert.equal(await glossToggle.getAttribute('aria-pressed'), 'true', `${name}：始めは出している`)
      await glossToggle.click()
      assert.equal(await glossToggle.getAttribute('aria-pressed'), 'false')
      assert.equal(await page.locator('[data-reading-word-gloss]').count(), 0, `${name}：隠すと下線と意味が全部隠れる`)
      assert.equal(await first.getAttribute('aria-expanded'), 'false', `${name}：隠した語は開いていない見た目`)
      await second.click()
      assert.equal(await page.locator('[data-reading-word-gloss]').count(), 1, `${name}：隠しているあいだに押した語だけ出る`)
      if (await page.locator('[data-reading-word-card]').count()) await page.getByRole('button', { name: '意味を閉じる' }).click()
      await glossToggle.click()
      assert.equal(await page.locator('[data-reading-word-gloss]').count(), 2, `${name}：出すと開いた組が戻る`)
      assert.equal((await page.locator('[data-reading-word-gloss]').first().textContent()).trim(), keptGloss, `${name}：戻った意味は同じ`)
      await glossToggle.click()
      assert.equal(await page.locator('[data-reading-word-gloss]').count(), 0, `${name}：もう一度隠すと、押した語も隠れる`)
      await glossToggle.click()
      assert.equal(await page.locator('[data-reading-word-gloss]').count(), 2, `${name}：もう一度出しても同じ組`)
      // 段の欄の「下線を消す」で、今の長文で開いた下線と意味を全部消す（2026-12-18 利用者：下線を全部消すボタンを足しなさい。
      // requests/2026-12-18-reading-gloss-clear.json）。最初の受験長文は消さずに残し、あとの長文で消しても残ることを下で確かめる。
      if (screenAt > 0) {
        await page.locator('[data-reading-gloss-toggle]').click()
        await page.locator('[data-reading-gloss-clear]').click()
        assert.equal(await page.locator('[data-reading-word-gloss]').count(), 0, `${name}：消すと下線と意味が全部消える`)
        assert.equal(await page.locator('[data-reading-gloss-toggle]').getAttribute('aria-pressed'), 'true', `${name}：消すと出す状態に戻る`)
        assert.equal(await first.getAttribute('aria-expanded'), 'false')
        assert.equal(await page.locator('[data-reading-word-card]').count(), 0, `${name}：下の意味のカードも閉じる`)
        await page.click('[data-reading-step-tab="literal"]')
        await page.click('[data-reading-step-tab="words"]')
        assert.equal(await page.locator('[data-reading-word-gloss]').count(), 0, `${name}：段を移って戻っても消えたまま`)
        await first.click()
        assert.equal(await page.locator('[data-reading-word-gloss]').count(), 1, `${name}：消したあとも押せばまた出る`)
      }
    }

    // 熟語の中の語を押すと、熟語の意味だけを出す（受験長文の carry out）。
    await page.evaluate(async () => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      useStore.getState().navigate('reader', { passageId: 'p_1_choice_architecture', readingView: 'words' })
    })
    await page.waitForSelector('[data-reading-swipe-region]', { timeout: 30_000 })
    const out = page.locator('[data-reading-sentence] [data-reading-word]', { hasText: /^out$/ }).first()
    await out.scrollIntoViewIfNeeded()
    await out.click()
    await page.waitForSelector('[data-reading-phrase-card]', { timeout: 5_000 })
    assert.match(await page.locator('[data-reading-word-card]').first().textContent(), /carry out/)
    const phraseMeaning = (await page.locator('[data-reading-phrase-card]').locator('xpath=..').locator('[data-reading-word-meaning]').textContent()).trim()
    // 熟語の語の下線を曲線でつないだまとまりが1つ、熟語の意味はその下に1つだけ（requests/2026-12-15-reading-phrase-arc-gloss.json）。
    // 開いた語は熟語の語ぜんぶ（carry・out）。
    // 押し直しても閉じないので、前のループで開いた1文目の語も開いたまま。熟語の文の中だけを見る（requests/2026-12-16-reading-words-retap-speech.json）。
    // あとの長文で「下線を消す」を押しても、最初の受験長文でループの中に開いた1文目の2語は残る（requests/2026-12-18-reading-gloss-clear.json）。
    assert.equal(await page.locator('[data-reading-sentence="1"] [data-reading-word][aria-expanded="true"]').count(), 2, 'ほかの長文で消しても、この長文の下線は残る')
    const outSentence = out.locator('xpath=ancestor::*[@data-reading-sentence][1]')
    assert.equal(await outSentence.locator('[data-reading-word][aria-expanded="true"]').count(), 2)
    const group = outSentence.locator('[data-reading-phrase-group]')
    assert.equal(await group.count(), 1)
    assert.equal(await group.locator('[data-reading-word-gloss]').count(), 1)
    assert.equal((await group.locator('[data-reading-phrase-gloss]').textContent()).trim(), phraseMeaning)
    // 語の下の下線（太さ3）と、語と語をつなぐ曲線（太さ2。下線より少し細く、requests/2026-12-15-phrase-arc-thinner.json）は別の線。
    const underline = group.locator('[data-reading-phrase-underline]')
    const arc = group.locator('[data-reading-phrase-arc]')
    assert.match(await underline.getAttribute('d'), /^M[\d.]+,[\d.]+ L[\d.]+,[\d.]+ M[\d.]+,[\d.]+ L[\d.]+,[\d.]+$/)
    assert.match(await arc.getAttribute('d'), /^M[\d.]+,[\d.]+ Q[\d.]+,[\d.]+ [\d.]+,[\d.]+$/)
    assert.ok(Number(await arc.getAttribute('stroke-width')) < Number(await underline.getAttribute('stroke-width')), '曲線は下線より細い')
    // 下線から意味までの距離は、1語と熟語で同じ（requests/2026-12-17-reading-gloss-gap.json。前は熟語だけ 13px 遠かった）。
    const carryGeometry = await glossGeometry(page)
    const singles = carryGeometry.glosses.filter((item) => !item.phrase)
    assert.ok(singles.length > 0 && carryGeometry.glosses.some((item) => item.phrase), '1語と熟語の意味が両方ある')
    const singleGap = singles[0].gap
    assertGlossGeometry(carryGeometry, singleGap, '受験長文 carry out')
    for (const [name, geometry] of screenGeometry) assertGlossGeometry(geometry, singleGap, `${name}の1文目`)
    assert.equal(screenGeometry.length, SCREENS.length)
    // 熟語のほかの語（carry）を押しても、まとまりは閉じない（requests/2026-12-16-reading-words-retap-speech.json）。
    await group.locator('[data-reading-word]', { hasText: /^carry$/ }).click()
    assert.equal(await group.count(), 1)
    assert.equal(await outSentence.locator('[data-reading-word-gloss]').count(), 1)

    // 冠詞の入る熟語（have a cold の a）も、a を熟語の語として下線を引き、最初の語から最後の語までを1つのまとまりにし、意味は1つだけ
    // （a を熟語の語から外していたため a に下線がなかった。requests/2026-12-15-phrase-arc-article-gap.json）。
    await page.evaluate(async () => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      useStore.getState().navigate('basicReadingLesson', { passageId: 'br2_antibiotics', readingView: 'words' })
    })
    await page.waitForSelector('[data-reading-swipe-region]', { timeout: 30_000 })
    const cold = page.locator('[data-reading-sentence="8"] [data-reading-word]', { hasText: /^cold$/ }).first()
    await cold.scrollIntoViewIfNeeded()
    await cold.click()
    const gapGroup = page.locator('[data-reading-phrase-group]')
    assert.equal(await gapGroup.count(), 1)
    assert.deepEqual((await gapGroup.locator('[data-reading-word]').allTextContents()).map((text) => text.trim()), ['have', 'a', 'cold'])
    assert.equal(await gapGroup.locator('[data-reading-phrase-word]').count(), 3)
    assert.equal(await gapGroup.locator('[data-reading-word-gloss]').count(), 1)
    assert.equal((await gapGroup.locator('[data-reading-phrase-gloss]').textContent()).trim(), '風邪をひいている')
    assert.match(await gapGroup.locator('[data-reading-phrase-arc]').getAttribute('d'), /^M[\d.]+,[\d.]+ Q/)
    assert.ok(Number(await gapGroup.locator('[data-reading-phrase-arc]').getAttribute('stroke-width')) < Number(await gapGroup.locator('[data-reading-phrase-underline]').getAttribute('stroke-width')))
    assertGlossGeometry(await glossGeometry(page), singleGap, '基礎長文 have a cold（間に語が入る熟語）')

    // For a long time（br2_renewable_energy の1文目）は、For・a・long・time の4語に下線を引き、曲線で1つにつなぐ
    // （requests/2026-12-15-phrase-arc-article-gap.json。全件は tests/reading-phrase-arc-article-gap.test.mjs）。
    await page.evaluate(async () => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      useStore.getState().navigate('basicReadingLesson', { passageId: 'br2_renewable_energy', readingView: 'words' })
    })
    await page.waitForSelector('[data-reading-swipe-region]', { timeout: 30_000 })
    const forLongTimeA = page.locator('[data-reading-sentence="1"] [data-reading-word]', { hasText: /^a$/ }).first()
    await forLongTimeA.scrollIntoViewIfNeeded()
    await forLongTimeA.click()
    const forLongTimeGroup = page.locator('[data-reading-phrase-group]')
    assert.equal(await forLongTimeGroup.count(), 1)
    assert.deepEqual((await forLongTimeGroup.locator('[data-reading-phrase-word]').allTextContents()).map((text) => text.trim()), ['For', 'a', 'long', 'time'])
    assert.equal((await forLongTimeGroup.locator('[data-reading-phrase-gloss]').textContent()).trim(), '長い間')
    assert.equal((await forLongTimeGroup.locator('[data-reading-phrase-underline]').getAttribute('d')).split('M').length - 1, 4, '4語すべてに下線')
    assert.equal((await forLongTimeGroup.locator('[data-reading-phrase-arc]').getAttribute('d')).split('M').length - 1, 3, '語と語の間の曲線が3本')
    // 不定詞の To deal with（同じ長文の3文目）は、to から with までを曲線でつなぎ「不副 対応するために」、下のカードは用法の名前と
    // この文での訳（requests/2026-12-15-infinitive-usage-gloss.json。全件は tests/reading-infinitive-usage.test.mjs）。
    const infinitiveTo = page.locator('[data-reading-sentence="3"] [data-reading-word]').first()
    await infinitiveTo.scrollIntoViewIfNeeded()
    await infinitiveTo.click()
    // 押し直しても閉じないので、開いたまとまりは文ごとに見る（requests/2026-12-16-reading-words-retap-speech.json）。
    const infinitiveGroup = page.locator('[data-reading-sentence="3"] [data-reading-phrase-group]')
    assert.equal(await infinitiveGroup.count(), 1)
    assert.deepEqual((await infinitiveGroup.locator('[data-reading-phrase-word]').allTextContents()).map((text) => text.trim()), ['To', 'deal', 'with'])
    assert.equal((await infinitiveGroup.locator('[data-reading-phrase-gloss]').textContent()).trim(), '不副 対応するために')
    assert.equal((await page.locator('[data-reading-infinitive-name]').textContent()).trim(), '不定詞の副詞的用法（目的）')
    assert.match(await page.locator('[data-reading-infinitive-sentence]').textContent(), /この文では：この問題に対応するために/)
    assert.equal(await page.locator('[data-reading-word-meaning]').count(), 0)
    await page.waitForFunction(() => window.__spoken.at(-1) === 'To deal with', null, { timeout: 5_000 })
    assertGlossGeometry(await glossGeometry(page), singleGap, '基礎長文 For a long time・To deal with（不定詞のまとまり）')

    // 文法の働きの印（requests/2026-12-15-aux-role-labels.json）：完了の have は本動詞（shown）まで曲線でつなぎ「現完 示された」、
    // 関係代名詞は印だけ（関代）。全件は tests/reading-role-labels.test.mjs。
    await page.evaluate(async () => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      useStore.getState().navigate('reader', { passageId: 'p_1_choice_architecture', readingView: 'words' })
    })
    await page.waitForSelector('[data-reading-swipe-region]', { timeout: 30_000 })
    const have = page.locator('[data-reading-sentence="5"] [data-reading-word]').nth(2)
    await have.scrollIntoViewIfNeeded()
    await have.click()
    // 押し直しても閉じないので、開いたまとまりは文ごとに見る（requests/2026-12-16-reading-words-retap-speech.json）。
    const roleGroup = page.locator('[data-reading-sentence="5"] [data-reading-phrase-group]')
    assert.equal(await roleGroup.count(), 1)
    assert.deepEqual((await roleGroup.locator('[data-reading-phrase-word]').allTextContents()).map((text) => text.trim()), ['have', 'shown'])
    assert.match((await roleGroup.locator('[data-reading-word-gloss]').textContent()).trim(), /^現完 /)
    // 曲線でつながる語を本文の順に全部読む（押した have だけではない）。押し直しても同じに読む。
    await page.waitForFunction(() => window.__spoken.at(-1) === 'have shown', null, { timeout: 5_000 })
    await page.evaluate(() => { window.__spoken.length = 0 })
    await roleGroup.locator('[data-reading-phrase-word]', { hasText: /^shown$/ }).click()
    await page.waitForFunction(() => window.__spoken.at(-1) === 'have shown', null, { timeout: 5_000 })
    assert.equal(await roleGroup.count(), 1, '押し直してもまとまりは開いたまま')
    const relative = page.locator('[data-reading-sentence="3"] [data-reading-word]').nth(9)
    await relative.scrollIntoViewIfNeeded()
    await relative.click()
    assert.equal((await relative.locator('[data-reading-word-gloss]').textContent()).trim(), '関代')
    // 冠詞は名詞まで（形容詞も入れて）曲線でつなぎ「不冠・定冠 名詞のまとまりの訳」、be と not と本動詞もつなぐ
    // （requests/2026-12-15-article-not-gloss-swipe.json。全件は tests/reading-role-labels.test.mjs）。
    const article = page.locator('[data-reading-sentence="14"] [data-reading-word]').nth(0)
    await article.scrollIntoViewIfNeeded()
    await article.click()
    const articleGroup = page.locator('[data-reading-sentence="14"] [data-reading-phrase-group]')
    assert.equal(await articleGroup.count(), 1)
    assert.deepEqual((await articleGroup.locator('[data-reading-phrase-word]').allTextContents()).map((text) => text.trim()), ['The', 'ethical', 'difficulty'])
    assert.equal((await articleGroup.locator('[data-reading-word-gloss]').textContent()).trim(), '定冠 倫理的な困難')
    const are = page.locator('[data-reading-sentence="14"] [data-reading-word]').nth(11)
    await are.click()
    const notGroup = page.locator('[data-reading-sentence="14"] [data-reading-phrase-group]').filter({ has: page.locator('[data-reading-phrase-word]', { hasText: /^are$/ }) })
    assert.deepEqual((await notGroup.locator('[data-reading-phrase-word]').allTextContents()).map((text) => text.trim()), ['are', 'not', 'separated'])
    assert.match((await notGroup.locator('[data-reading-word-gloss]').textContent()).trim(), /^否受 /)
    await page.waitForFunction(() => window.__spoken.at(-1) === 'are not separated', null, { timeout: 5_000 })
    assertGlossGeometry(await glossGeometry(page), singleGap, '受験長文 働きの印のまとまり')

    // 間の語が多くて1行に収まらない熟語（not only … but also）は、まとまりの中で折り返し、段落の外へはみ出さない
    // （requests/2026-12-15-phrase-arc-thinner.json）。折り返しでは曲線を行の端へのばして次の行へ続ける。
    await page.evaluate(async () => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      useStore.getState().navigate('basicReadingLesson', { passageId: 'br2_food_waste', readingView: 'words' })
    })
    await page.waitForSelector('[data-reading-swipe-region]', { timeout: 30_000 })
    const only = page.locator('[data-reading-sentence="14"] [data-reading-word]', { hasText: /^only$/ }).first()
    await only.scrollIntoViewIfNeeded()
    await only.click()
    const longGroup = page.locator('[data-reading-sentence="14"] [data-reading-phrase-group]')
    assert.equal(await longGroup.count(), 1)
    const fit = await longGroup.evaluate((node) => {
      const group = node.getBoundingClientRect()
      const paragraph = node.closest('[data-reading-paragraph-first]').getBoundingClientRect()
      return { inside: group.left >= paragraph.left - 1 && group.right <= paragraph.right + 1, page: document.documentElement.scrollWidth <= window.innerWidth }
    })
    assert.deepEqual(fit, { inside: true, page: true })
    // 1行目から2行目へ続くので、曲線は行の端へのばす1本と次の行の1本を含む（3本以上）。
    assert.ok((await longGroup.locator('[data-reading-phrase-arc]').getAttribute('d')).split('M').length - 1 >= 3)
    assertGlossGeometry(await glossGeometry(page), singleGap, '基礎長文 not only … but also（行を折り返す熟語）')

    // was afraid of（br5_big_game の5文目）は、照合で当たった語句（afraid of）の外の be 動詞 was まで、3語を曲線で1つにつなぎ、
    // 意味は和訳（強いチームがこわくて）に合わせた「〜がこわい」を1つだけ出す（requests/2026-12-16-phrase-arc-be-and-gloss-translation.json。
    // 2026-12-16 利用者：be afraid ofと表示されるが、was afraid ofで曲線が繋がっておらず…。全件は tests/reading-phrase-heads-linked.test.mjs）。
    await page.evaluate(async () => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      useStore.getState().navigate('basicReadingLesson', { passageId: 'br5_big_game', readingView: 'words' })
    })
    await page.waitForSelector('[data-reading-swipe-region]', { timeout: 30_000 })
    const afraid = page.locator('[data-reading-sentence="5"] [data-reading-word]', { hasText: /^afraid$/ }).first()
    await afraid.scrollIntoViewIfNeeded()
    await afraid.click()
    const afraidGroup = page.locator('[data-reading-sentence="5"] [data-reading-phrase-group]')
    assert.equal(await afraidGroup.count(), 1)
    assert.deepEqual((await afraidGroup.locator('[data-reading-phrase-word]').allTextContents()).map((text) => text.trim()), ['was', 'afraid', 'of'])
    assert.equal((await afraidGroup.locator('[data-reading-phrase-gloss]').textContent()).trim(), '〜がこわい')
    assert.equal(await afraidGroup.locator('[data-reading-word-gloss]').count(), 1)
    assert.equal((await afraidGroup.locator('[data-reading-phrase-underline]').getAttribute('d')).split('M').length - 1, 3, 'was・afraid・of の3語すべてに下線')
    assert.equal((await afraidGroup.locator('[data-reading-phrase-arc]').getAttribute('d')).split('M').length - 1, 2, 'was と afraid、afraid と of の間の曲線が2本')
    // was を押しても同じまとまりが開き、was だけの意味（〜だった）は出ない。
    await afraidGroup.locator('[data-reading-phrase-word]', { hasText: /^was$/ }).click()
    assert.equal(await page.locator('[data-reading-sentence="5"] [data-reading-phrase-group]').count(), 1)
    assert.equal(await page.locator('[data-reading-sentence="5"] [data-reading-word-gloss]').count(), 1)
    assert.equal((await page.locator('[data-reading-phrase-card]').locator('xpath=..').locator('[data-reading-word-meaning]').textContent()).trim().length > 0, true)
    assertGlossGeometry(await glossGeometry(page), singleGap, '基礎長文 was afraid of（be 動詞までつなぐ熟語）')
  } finally {
    await browser.close()
    await vite.close()
  }
})
