// 国語の縦書き（requests/2026-12-28-kokugo-vertical-app.json）：どの画面が縦書きか・枠の並び・操作を、Chromium と WebKit
// （iPhone と同じ系統）で確かめる。全項目の字の切れ・重なりは tests/kokugo-vertical-fit-*.test.mjs。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { chromium, webkit } from 'playwright'
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js'
import { openVerticalPage, startVerticalServer } from './kokugo-vertical-harness.mjs'
import { VERTICAL_ITEMS, VERTICAL_SCREENS } from './kokugo-vertical-items.mjs'
import { VOCAB_MIX_STEPS } from '../src/lib/vocabMix.js'
import { wordBookSlotNotice } from '../src/lib/wordBookSlot.js'
import { turnProp, turnUtilities } from '../scripts/vertical-utilities.mjs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
// App.jsx に登録された全画面（名前 → ファイル）。
const APP = read('src/App.jsx')
const FILES = Object.fromEntries([...APP.matchAll(/const (\w+Screen) = (?:lazy|deferred)Screen\(\s*\(\) => import\('\.\/screens\/([\w-]+)\.jsx'\)/g)].map((match) => [match[1], match[2]]))
const SCREENS = [...APP.slice(APP.indexOf('const SCREENS')).matchAll(/^ {2}(\w+): (\w+Screen),$/gm)].map((match) => ({ name: match[1], file: FILES[match[2]] }))
const first = (screen) => VERTICAL_ITEMS.find((item) => item.screen === screen)

let server
const browsers = {}
before(async () => {
  server = await startVerticalServer()
  browsers.chromium = await chromium.launch()
  browsers.webkit = await webkit.launch()
})
after(async () => {
  await browsers.chromium?.close()
  await browsers.webkit?.close()
  await server?.close()
})

test('国語アプリ以下の全31画面が縦書きで、ほかの教科の画面は縦書きの部品を使わない', () => {
  assert.ok(SCREENS.length > 90, `${SCREENS.length}画面`)
  assert.equal(VERTICAL_SCREENS.length, 31)
  const pages = [...APP.match(/const VERTICAL_PAGES = new Set\(\[([\s\S]*?)\]\)/)[1].matchAll(/'(\w+)'/g)].map((match) => match[1])
  const using = readdirSync(new URL('../src/screens', import.meta.url)).filter((file) => /VerticalScroll|<RailSlot>|^\s+vertical$/m.test(read(`src/screens/${file}`)))
  const own = SCREENS.filter((screen) => using.includes(`${screen.file}.jsx`)).map((screen) => screen.name)
  // 画面を丸ごと包むか、画面の中で縦書きにするか、どちらか一方。
  assert.deepEqual([...pages, ...own].sort(), [...VERTICAL_SCREENS].sort())
  assert.equal(new Set(VERTICAL_ITEMS.map((item) => item.screen)).size, 31)
})

test('向きを決め打ちしたクラスは、縦書きの中だけ90度回る', () => {
  assert.equal(turnProp('margin-top'), 'margin-right')
  assert.equal(turnProp('min-width'), 'min-height')
  const css = turnUtilities('.mt-3 { margin-top: 3px } .text-sm { font-size: 1px } .vt-text { color: red }')
  assert.match(css, /\.vt-text \.mt-3[^{]*\{\s*margin-right:\s*3px/)
  assert.doesNotMatch(css, /text-sm/)
  assert.match(css, /\.vt-text \{ color: red \}/)
})

for (const kind of ['chromium', 'webkit']) {
  test(`${kind}：ほかの教科の全画面では上部メニューが上にあり、国語の結果の画面は縦書きのまま`, { timeout: 300_000 }, async () => {
    const { page, errors, close } = await openVerticalPage(browsers[kind], server.base)
    const others = SCREENS.map((screen) => screen.name).filter((name) => !VERTICAL_SCREENS.includes(name))
    const problems = await page.evaluate(async (names) => {
      const { layout, store } = window.__vt
      const found = []
      for (const name of names) {
        store.getState().navigate(name, {})
        await window.__vt.until(() => !document.querySelector('[data-screen-loading]') && document.querySelector('.study-app-content').innerText.trim(), name)
        await window.__vt.frame()
        const bar = document.querySelector('[data-global-menu-bar]')
        if (document.querySelector('.study-app-surface').hasAttribute('data-vertical') || document.querySelector('[data-vertical-scroll]')) found.push(`${name}：縦書きになった`)
        // 上部メニューのない入口（まなびポータル）は、縦書きでないことだけを見る。
        if (bar) found.push(...layout().problems.map((problem) => `${name}：${problem}`))
      }
      return found
    }, others)
    assert.deepEqual(problems, [])
    // 暗記・テストの全13画面：1問の回を終えると、結果の画面も左へ続く縦書きで、字が切れない。
    const sessions = VERTICAL_SCREENS.filter((name) => /(?:Study|Quiz)$/.test(name))
    assert.equal(sessions.length, 13)
    for (const [width, height] of [[375, 740], [320, 568]]) {
      await page.setViewportSize({ width, height })
      for (const screen of sessions) {
        const { params, act } = first(screen)
        const state = await page.evaluate(async ([name, screenParams, action]) => {
          const { open, acts, until, frame, layout, inspect, text } = window.__vt
          await open(name, { ...screenParams, size: 1 })
          // 文法・常識は、1項目に問題がいくつかあることがある。
          for (let step = 0; step < 12 && !document.querySelector('[data-vertical-screen]'); step += 1) {
            if (action === 'order' ? text().querySelector('.grid button.border-2') : action === 'answer' && text().querySelector('button.border-2:not(:disabled)')) await acts[action]()
            await frame()
            ;[...document.querySelectorAll('.study-app-foot-slot button')].at(-1).click()
            await frame()
          }
          await until(() => document.querySelector('[data-vertical-screen]') && !document.querySelector('[data-record-list-loading]'), '結果の画面')
          await frame()
          const { outside, overlap, chars } = inspect()
          return { ...layout(), outside, overlap, read: chars > 10 }
        }, [screen, params, act])
        assert.deepEqual(state, { vertical: true, problems: [], outside: [], overlap: [], read: true }, `${width} ${screen}`)
      }
    }
    assert.deepEqual(errors, [])
    await close()
  })

  test(`${kind}：31画面とも、右の列・本文・幅いっぱいの下部メニューが、低い画面・細い画面・広い画面で収まる`, { timeout: 300_000 }, async () => {
    for (const [width, height] of [[375, 740], [375, 600], [320, 568], [768, 1024]]) {
      const { page, errors, close } = await openVerticalPage(browsers[kind], server.base, { width, height })
      const { problems } = await page.evaluate((items) => window.__vt.sweep(items), VERTICAL_SCREENS.map(first).map(({ label, screen, params, act, entry }) => ({ label: `${width}×${height} ${label}`, screen, params, act, entry })))
      assert.deepEqual([...problems, ...errors], [])
      await close()
    }
  })

  test(`${kind}：下部メニューは、切り替え・押した直後・一覧から開いたときも同じ低さで、操作が全部押せる`, { timeout: 300_000 }, async () => {
    const ids = VERTICAL_ITEMS.filter((item) => item.screen === 'kotenStudy').slice(0, 12).map((item) => item.item.id)
    const passage = { passageId: first('gendaiLesson').params.passageId, readingView: 'svoc' }
    for (const [width, height] of [[375, 740], [320, 568]]) {
      const { page, errors, close } = await openVerticalPage(browsers[kind], server.base, { width, height })
      const problems = []
      for (const [screen, params, clicks, tabs] of [
        ['gendaiLesson', passage, [], ['steps', 'marks']],
        ['kotenStudy', { ids }, ['.study-app-foot-slot button', '[data-card-save-toggle]', '[data-reveal-answers-toggle]'], ['mix', 'book']],
        ['kotenStudy', { ids, preserveOrder: true, catalogStudy: { listKey: 'x' } }, [], ['list', 'mix', 'book']],
        ['kotenQuiz', { ids }, ['[data-correct-auto-advance-toggle]'], ['mix', 'book']],
      ]) {
        await page.evaluate(([name, value]) => window.__vt.open(name, value), [screen, params])
        for (const selector of clicks) await page.locator(selector).first().click()
        for (const tab of tabs) {
          await page.click(`[data-study-dock-tab="${tab}"]`)
          problems.push(...(await page.evaluate(() => window.__vt.layout())).problems.map((problem) => `${width} ${screen} ${tab}：${problem}`))
          // 欄の操作は、どれも画面の中に出る（幅の足りないマークのボタンは横に送れば出る）。
          for (const button of await page.locator(`[data-study-dock-panel="${tab}"] :is(button, input)`).all()) {
            await button.scrollIntoViewIfNeeded()
            const box = await button.boundingBox()
            if (box.x < 0 || box.x + box.width > width + 0.5 || box.y + box.height > height + 0.5) problems.push(`${width} ${screen} ${tab}：画面の外 ${await button.textContent()}`)
          }
        }
      }
      assert.deepEqual([...problems, ...errors], [])
      await close()
    }
  })

  test(`${kind}：下部メニューの説明文は、出しうる全種類が切れずに全部見える`, { timeout: 300_000 }, async () => {
    const words = VERTICAL_ITEMS.filter((item) => item.screen === 'kotenStudy').slice(0, 12).map((item) => item.item.id)
    // 単語帳へ入れた知らせに出る項目の名前のうち、いちばん長いもの。
    const names = VERTICAL_ITEMS.map(({ item }) => item?.title ?? item?.word ?? item?.kanji ?? '').sort((a, b) => b.length - a.length).slice(0, 2)
    const actions = ['add', 'remove', 'absent', 'full', 'present', 'over', 'noBook']
    const notices = (bookTitle) => actions.flatMap((action) => names.map((label) => wordBookSlotNotice({ action, bookTitle, added: 1, requested: 1, removed: 1, room: 0 }, { label, refs: ['koten:x'] })))
    const longTitle = '中間テストの範囲'.repeat(8).slice(0, 60)
    for (const width of [320, 375, 768]) {
      const { page, errors, close } = await openVerticalPage(browsers[kind], server.base, { width, height: 740 })
      const found = await page.evaluate(async ({ ids, passageId, steps, short, long, longTitle: title }) => {
        const { announceWordBook, clearWordBookNotice } = await import('/src/lib/studyDock.js')
        const vt = window.__vt
        const problems = []
        const check = async (label, limit = 50) => {
          await vt.frame()
          for (const text of vt.cutText()) problems.push(`${label}：${text}`)
          const { height } = document.querySelector('[data-study-dock]').getBoundingClientRect()
          if (height > limit) problems.push(`${label}：下部メニューが高い（${height}px）`)
        }
        await vt.open('gendaiLesson', { passageId, readingView: 'svoc' })
        await check('マーク')
        // 切り替えが2つの回・3つの回・選んだ順の回で、配分の6段と、単語帳の知らせを全部出す。
        for (const [name, params] of [['2つ', { ids }], ['一覧から', { ids, catalogStudy: { listKey: 'x' } }], ['選んだ順', { ids, preserveOrder: true, catalogStudy: { listKey: 'x' } }]]) {
          await vt.open('kotenStudy', params)
          for (const step of steps) {
            vt.store.getState().setContentSetting(null, 'vocabMix', step)
            await vt.frame()
            if (name !== '選んだ順' && step !== 'auto' && !document.querySelector('[data-vocab-mix-summary]').textContent.includes('10問中')) problems.push(`${name} ${step}：配分が変わらない`)
            await check(`${name} ${step}`)
          }
          vt.store.getState().setContentSetting(null, 'vocabMix', 'auto')
          // 幅320で切り替えが3つの回に、いちばん長い項目名の知らせが出る4秒だけ、3行になって枠が伸びる。
          for (const text of short) { announceWordBook(text); await check(`${name} 知らせ`, innerWidth === 320 ? 61 : 50) }
          clearWordBookNotice()
        }
        // 名前を上限の60字にした単語帳でも、枠が伸びて全部見える。
        const book = vt.store.getState().learningNotebook.sets[0].id
        vt.store.getState().updateNotebookSet(book, { title })
        await check('60字の単語帳', Infinity)
        for (const text of long) { announceWordBook(text); await check('60字の知らせ', Infinity) }
        clearWordBookNotice()
        await vt.open('kotenWordDetail', { id: ids[0] })
        await check('60字の単語帳・単語の詳細', Infinity)
        if (!document.querySelector('.study-app-foot-slot').textContent.includes(title)) problems.push('60字の名前が出ていない')
        return problems
      }, { ids: words, passageId: first('gendaiLesson').params.passageId, steps: VOCAB_MIX_STEPS.map((step) => step.id), short: notices('マイ単語'), long: notices(longTitle), longTitle })
      assert.deepEqual([...new Set(found), ...errors], [], `幅${width}`)
      await close()
    }
  })

  test(`${kind}：横に送る・払って前後へ・段の切り替え・抜き出し・戻った位置`, { timeout: 300_000 }, async () => {
    const { page, errors, close } = await openVerticalPage(browsers[kind], server.base)
    const place = () => page.evaluate(() => { const area = window.__vt.area(); return Math.round(area.scrollWidth - area.clientWidth - area.scrollLeft) })
    const go = (left) => page.evaluate(async (value) => { const area = window.__vt.area(); area.scrollLeft = value === 'end' ? 0 : area.scrollWidth - area.clientWidth - value; await window.__vt.frame() }, left)
    const drag = async (distance) => {
      await page.mouse.move(160, 420)
      await page.mouse.down()
      for (let step = 1; step <= 5; step += 1) await page.mouse.move(160 + (distance * step) / 5, 420)
      await page.mouse.up()
      await page.waitForTimeout(350)
    }
    const card = () => page.getAttribute('[data-card-swipe-region]', 'data-card-swipe-index')

    // 暗記カード：読み終わり（左はし）で右へ払うと次、読み始め（右はし）で左へ払うと前。途中では払ってもめくれない。
    const ids = VERTICAL_ITEMS.filter((item) => item.screen === 'kotenStudy').slice(0, 3).map((item) => item.item.id)
    await page.evaluate(([list]) => window.__vt.open('kotenStudy', { ids: list, preserveOrder: true }), [ids])
    await page.evaluate(() => window.__vt.acts.flip())
    await page.waitForTimeout(100)
    assert.equal(await place(), 0, '開いたカードは先頭から')
    await drag(90)
    assert.equal(await card(), '1', '続きが残っているうちは、右へ払っても次へ行かない')
    await go('end')
    await drag(90)
    assert.equal(await card(), '2', '読み終わりで右へ払うと次')
    assert.equal(await place(), 0, '次のカードは先頭から')
    await drag(-90)
    assert.equal(await card(), '1', '読み始めで左へ払うと前')
    // ボタンでも同じ向きに進む。
    await page.click('[data-question-next]')
    assert.equal(await card(), '2')

    // 答え合わせで中身が左へ伸びても、読んでいた所は動かない。
    const quiz = first('kotenInterpretationQuiz')
    await page.evaluate(([params]) => window.__vt.open('kotenInterpretationQuiz', params), [quiz.params])
    await go(60)
    const before = await place()
    await page.evaluate(() => window.__vt.acts.answer())
    await page.waitForTimeout(100)
    assert.ok(Math.abs(await place() - before) <= 1, `答えると ${before} → ${await place()}`)

    // 現代文：段を替えると先頭から。払っても、ボタンでも段が替わる。
    const lesson = GENDAI_PASSAGES.flatMap((passage) => passage.lessons.map((item) => ({ passage, item }))).find(({ item }) => item.type === 'extract')
    const stage = () => page.getAttribute('[data-reading-steps]', 'data-reading-steps')
    await page.evaluate(([id]) => window.__vt.open('gendaiLesson', { passageId: id, readingView: 'words' }), [lesson.passage.id])
    await go('end')
    await drag(90)
    assert.equal(await stage(), 'svoc', '本文の終わりで右へ払うと次の段')
    // 抜き出し：縦の欄を押すと下から欄が開き、打って決めると縦の欄に映る。本文は動かない。
    await page.evaluate(([id]) => window.__vt.open('gendaiLesson', { passageId: id, readingView: 'check' }), [lesson.passage.id])
    const writer = page.locator('[data-gendai-extract-open]').first()
    await writer.scrollIntoViewIfNeeded()
    await page.waitForTimeout(100)
    const typing = await place()
    await writer.click()
    await page.locator('[data-gendai-extract-input]').fill(lesson.item.answerText)
    assert.equal(await place(), typing, '打っている間に本文が動いた')
    await page.click('[data-gendai-extract-done]')
    assert.equal((await writer.textContent()).trim(), lesson.item.answerText)
    await page.locator('[data-gendai-extract-submit]').first().click()
    await page.waitForSelector('[data-gendai-result]')
    assert.match(await page.locator('[data-gendai-result]').first().innerText(), /^正解/)

    // 戻ったとき：単語の詳細を途中まで読んで仲間の語を開き、戻ると同じ所から。
    const word = VERTICAL_ITEMS.find((item) => item.screen === 'kotenWordDetail')
    await page.evaluate(([params]) => window.__vt.open('kotenWordDetail', params), [word.params])
    await go(400)
    await page.waitForTimeout(200)
    const left = await place()
    await page.evaluate(() => window.__vt.store.getState().navigate('portal', {}))
    await page.waitForFunction(() => !document.querySelector('[data-vertical-scroll]'))
    await page.waitForTimeout(200)
    await page.click('[data-global-back-button]')
    await page.waitForSelector('[data-vertical-scroll]')
    await page.waitForTimeout(400)
    assert.ok(Math.abs(await place() - left) <= 2, `戻ると ${left} → ${await place()}`)
    assert.deepEqual(errors, [])
    await close()
  })

  test(`${kind}：一覧を上下に払って記録・続きの表示・検索・しぼり込み・詳しい欄・戻った位置`, { timeout: 300_000 }, async () => {
    const { page, errors, close } = await openVerticalPage(browsers[kind], server.base)
    const place = () => page.evaluate(() => { const area = window.__vt.area(); return Math.round(area.scrollWidth - area.clientWidth - area.scrollLeft) })
    const rows = () => page.locator('.vt-text [data-learning-record-item]')
    const go = (left) => page.evaluate(async (value) => { const area = window.__vt.area(); area.scrollLeft = value === 'end' ? 0 : area.scrollWidth - area.clientWidth - value; await window.__vt.frame() }, left)
    const drag = async (row, distance) => {
      const box = await row.boundingBox()
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
      await page.mouse.move(x, y)
      await page.mouse.down()
      for (let step = 1; step <= 5; step += 1) await page.mouse.move(x, y + (distance * step) / 5)
      await page.mouse.up()
      await page.waitForTimeout(300)
    }
    // 行を上へ払うと「覚えた」、下へ払うと「まだ」。下部の案内も同じ向き。
    await page.evaluate(() => window.__vt.open('kotenList', { view: 'list' }))
    assert.equal(await page.locator('[data-normal-learning-record-swipe-guide]').innerText(), '↑ 覚えた\nまだ ↓')
    const [remember, again] = await rows().evaluateAll((nodes) => nodes.slice(0, 2).map((node) => node.dataset.learningRecordItem))
    await drag(rows().first(), -120)
    await drag(rows().first(), 120)
    const results = await page.evaluate(([a, b]) => ['remembered', 'forgot'].map((_, index) => document.querySelector(`[data-learning-record-item="${[a, b][index]}"]`)?.dataset.learningRecordStatus ?? '隠れた'), [remember, again])
    assert.deepEqual(results, ['隠れた', '隠れた'])
    assert.match(await page.locator('[data-catalog-record-counts]').innerText(), /覚えた 1[\s\S]*まだ 1/)
    // 左の終わりまで送ると、続きの行が足される。
    const before = await rows().count()
    await go('end')
    await page.waitForFunction((count) => document.querySelectorAll('.vt-text [data-learning-record-item]').length > count, before)
    // 読んでいる所（右はしからの距離）は動かず、見えていない続きまでは足さない。
    await page.evaluate(() => window.__vt.settled())
    await go(1500)
    await page.waitForTimeout(300)
    const settled = await rows().count()
    await page.waitForTimeout(600)
    assert.equal(await rows().count(), settled, '見ていない続きを足し続ける')
    assert.ok(Math.abs(await place() - 1500) <= 2)
    // 途中の行を押して暗記へ進み、戻ると、その行が見えている。
    await go(1500)
    await page.waitForTimeout(300)
    const middle = await page.evaluate(() => {
      const area = window.__vt.area().getBoundingClientRect()
      return [...document.querySelectorAll('.vt-text [data-learning-record-item]')].find((node) => { const rect = node.getBoundingClientRect(); return rect.left > area.left && rect.right < area.right }).dataset.learningRecordItem
    })
    await page.click(`[data-learning-record-item="${middle}"]`)
    await page.waitForSelector('[data-card-swipe-region]')
    await page.click('[data-global-back-button]')
    await page.waitForSelector(`[data-learning-record-item="${middle}"]`)
    await page.waitForTimeout(700)
    assert.ok(await page.evaluate((id) => {
      const area = window.__vt.area().getBoundingClientRect()
      const rect = document.querySelector(`[data-learning-record-item="${id}"]`).getBoundingClientRect()
      return rect.right > area.left && rect.left < area.right
    }, middle), '戻ると、押した行が見えている')
    // 学ぶへ切り替えると、先頭から。
    await go(800)
    await page.evaluate(() => [...document.querySelectorAll('.vt-text [role="tab"]')].find((tab) => tab.textContent === '学ぶ').click())
    await page.waitForTimeout(300)
    assert.equal(await place(), 0, '切り替えた画面は先頭から')

    // しぼり込み：下の枠から欄が開き、打つと行が減り、右の列に隠れない閉じるボタンで閉じる。
    await page.evaluate(() => window.__vt.open('kotenGrammar', { view: 'list' }))
    const all = await page.locator('[data-catalog-record-counts-total]').innerText()
    await page.click('.learning-catalog-tools-toggle')
    await page.locator('[data-catalog-sheet] input').first().fill('完了')
    await page.waitForFunction((text) => document.querySelector('[data-catalog-record-counts-total]').innerText !== text, all)
    await page.click('[data-catalog-sheet-close]')
    await page.waitForFunction(() => !document.querySelector('[data-catalog-sheet]')?.getClientRects().length)

    // 国語辞書：打って引き、見出しを押すと、詳しい欄も縦書きの窓で開く。閉じると、同じ所に戻る。
    await page.evaluate(() => window.__vt.open('kokugoDictionary'))
    await page.fill('[data-kokugo-dictionary-input]', '月')
    await page.waitForSelector('[data-kokugo-dictionary-entry]')
    await page.evaluate(() => window.__vt.settled())
    await go(300)
    const reading = await place()
    // 見えている見出しを押す（見えていないものを押すと、道具が先に欄を送る）。
    const entry = await page.evaluate(() => {
      const area = window.__vt.area().getBoundingClientRect()
      return [...document.querySelectorAll('[data-kokugo-dictionary-entry]')].find((node) => { const rect = node.getBoundingClientRect(); return rect.left > area.left && rect.right < area.right }).dataset.kokugoDictionaryEntry
    })
    await page.click(`[data-kokugo-dictionary-entry="${entry}"]`)
    await page.waitForSelector('[data-vertical-sheet] .vt-text')
    assert.deepEqual((await page.evaluate(() => window.__vt.inspect())).outside, [])
    await page.click('[data-vertical-sheet] [aria-label="閉じる"]')
    await page.waitForFunction(() => !document.querySelector('[data-sheet-layer]'))
    await page.evaluate(() => window.__vt.settled())
    assert.ok(Math.abs(await place() - reading) <= 2, `閉じると ${reading} → ${await place()}`)

    // ホームから入って戻ると、離れたときの位置から。
    await page.evaluate(() => window.__vt.open('gendaiHome'))
    await go(700)
    await page.waitForTimeout(200)
    const home = await place()
    await page.evaluate(() => window.__vt.store.getState().navigate('gendaiRules', {}))
    await page.waitForFunction(() => window.__vt.store.getState().screen === 'gendaiRules' && document.querySelector('.vt-text')?.innerText.includes('段階'))
    assert.equal(await place(), 0, '新しく開いた画面は先頭から')
    await page.click('[data-global-back-button]')
    await page.waitForSelector('[data-gendai-open-rules]')
    await page.waitForTimeout(500)
    assert.ok(Math.abs(await place() - home) <= 2, `戻ると ${home} → ${await place()}`)

    // 単語帳の窓も縦書き。
    await page.evaluate(() => {
      const state = window.__vt.store.getState()
      state.setNotebookSetItem(state.learningNotebook.sets[0].id, 'kotenVocab', 'k001', true)
      return window.__vt.open('kotenList', { view: 'vocab' })
    })
    await page.evaluate(() => [...document.querySelectorAll('.vt-text button')].find((button) => button.textContent.includes('単語帳')).click())
    await page.waitForSelector('[data-vertical-sheet] [data-word-book-study-sheet]')
    const sheet = await page.evaluate(() => window.__vt.inspect())
    assert.deepEqual([sheet.outside, sheet.overlap], [[], []])
    assert.deepEqual(errors, [])
    await close()
  })
}

// 列の折り返しの場所は画面の高さで変わる。WebKit が、折り返しの所で「、」を前の列の終わりにも描いた（高さ 664・700・740 で4・13・6件）。
test('webkit：漢文の返り点と読解は、画面の高さを変えても字が重ならない', { timeout: 300_000 }, async () => {
  const items = VERTICAL_ITEMS.filter((item) => ['kanbunKundokuQuiz', 'kanbunReadingQuiz'].includes(item.screen)).map(({ label, screen, params }) => ({ label, screen, params }))
  assert.ok(items.length > 50, `${items.length}件`)
  const heights = [600, 664, 700, 740, 780, 844]
  const found = []
  await Promise.all([0, 1].map(async () => {
    for (let height = heights.shift(); height; height = heights.shift()) {
      const { page, errors, close } = await openVerticalPage(browsers.webkit, server.base, { width: 375, height })
      const { problems } = await page.evaluate((list) => window.__vt.sweep(list), items)
      found.push(...problems.map((problem) => `${height}：${problem}`), ...errors)
      await close()
    }
  }))
  assert.deepEqual(found, [])
})

test('指（タッチ）で：途中では本文が横に送られ、読み終わりから右へ払うと次のカードへ移る', { timeout: 120_000 }, async () => {
  const { page, errors, close } = await openVerticalPage(browsers.chromium, server.base, { touch: true })
  const ids = VERTICAL_ITEMS.filter((item) => item.screen === 'kotenStudy').slice(0, 2).map((item) => item.item.id)
  await page.evaluate(([list]) => window.__vt.open('kotenStudy', { ids: list, preserveOrder: true }), [ids])
  await page.evaluate(() => window.__vt.acts.flip())
  await page.waitForTimeout(100)
  const cdp = await page.context().newCDPSession(page)
  const swipe = async (from, to) => {
    const at = (x) => [{ x, y: 420, id: 1 }]
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(from) })
    for (let step = 1; step <= 8; step += 1) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(from + ((to - from) * step) / 8) })
      await page.waitForTimeout(16)
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await page.waitForTimeout(700)
  }
  const state = () => page.evaluate(() => {
    const area = window.__vt.area()
    return { card: document.querySelector('[data-card-swipe-region]').getAttribute('data-card-swipe-index'), place: area.scrollWidth - area.clientWidth - area.scrollLeft }
  })
  await swipe(60, 260)
  const middle = await state()
  assert.equal(middle.card, '1')
  assert.ok(middle.place > 100, `右へ払うと本文が送られる（${middle.place}px）`)
  await page.evaluate(async () => { window.__vt.area().scrollLeft = 0; await window.__vt.frame() })
  await swipe(60, 260)
  assert.deepEqual(await state(), { card: '2', place: 0 })
  assert.deepEqual(errors, [])
  await close()
})
