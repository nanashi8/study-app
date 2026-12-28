// 現代文の本文のつなぎの語の記号と波線を画面で確かめる（依頼台帳 requests/2026-12-11-gendai-discourse-marks.json の marks-on-screen）。
// 中身（どの語に何を付けるか）は tests/gendai-discourse-marks.test.mjs が全1419文をデータで確かめる。画面は同じ部品で全28本を描くので、
// 崩れやすい代表3本（傍線部と波線が重なる・空欄がある・長い本文）を 375px で開き、次を確かめる。
//   描く   … 台帳の記号の語がすべて図形の語になり、図形（英語の長文と同じ svg）が語の場所に重なる。図形どうしは重ならず、本文の欄からはみ出さない。
//   波線   … 台帳の波線の文の部品に波線の絵があり、波線は字の箱のすぐ下で、次の行の字にかからない。
//   括弧   … 例示（たとえば）の文は、文頭と文末に大きい括弧がある。
//   出し入れ … 記号・括弧・波線・全て を押すと、見えなくする／見せるだけで、本文の字の位置は動かない。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { getGendaiPassage } from '../src/data/gendai/index.js'
import { gendaiDiscourseMarks } from '../src/data/gendai/discourse-marks.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const REPRESENTATIVES = ['gd_failure', 'gd_ib_naosu', 'gd_pv_jikan']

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
    cacheDir: 'node_modules/.vite-gendai-dm-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1 })
  // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === '/src/store/useStore.js')
    const { useStore } = await import(moduleUrl)
    window.__dmTest = useStore
    // 現代文は左へ続く縦書き（requests/2026-12-28-kokugo-vertical-app.json）。測った箱を「行の向き＝左右、傍線を引く字の右＝下」に
    // 置きかえて、横書きと同じ基準で確かめる。
    window.__turn = (r) => ({ left: r.top, right: r.bottom, top: r.left, bottom: r.right, width: r.height, height: r.width })
  })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

async function openPassage(passageId) {
  await page.evaluate((id) => {
    const state = window.__dmTest.getState()
    state.closeSpeechSettings?.()
    state.navigate('gendaiLesson', { passageId: id, readingView: 'svoc' })
  }, passageId)
  await page.waitForSelector(`[data-gendai-lesson="${passageId}"] [data-gendai-passage-text]`, { timeout: 30_000 })
  // 下部の枠は「段」が前に出るので、記号の出し入れは左の切り替えで「記号」を選んでから押す（requests/2026-12-18-gendai-reading-structure.json）。
  await page.click('[data-study-dock-tab="marks"]')
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
}

// 本文の欄の中の、図形・記号の語・波線・字の位置を測る。
const measure = () => {
  const box = document.querySelector('[data-gendai-passage-text]')
  const origin = __turn(box.getBoundingClientRect())
  const rect = (r) => ({ left: r.left - origin.left, right: r.right - origin.left, top: r.top - origin.top, bottom: r.bottom - origin.top })
  const shapes = [...box.querySelectorAll('[data-dm-overlay] .dm-shape')].map((svg) => ({
    kind: svg.getAttribute('data-dm-shape'),
    ...rect(__turn(svg.getBoundingClientRect())),
    hidden: getComputedStyle(svg).visibility === 'hidden',
  }))
  const groups = [...box.querySelectorAll('[data-gendai-dm]')].map((node) => ({
    kind: node.getAttribute('data-gendai-dm'),
    text: node.textContent,
    rects: [...node.getClientRects()].map(__turn).map(rect),
  }))
  const lineHeight = parseFloat(getComputedStyle(box.querySelector('[data-reading-paragraph]')).lineHeight)
  const fontSize = parseFloat(getComputedStyle(box.querySelector('[data-reading-paragraph]')).fontSize)
  const wavy = [...box.querySelectorAll('.gd-wavy')].map((node) => ({
    image: getComputedStyle(node).backgroundImage,
    heights: [...node.getClientRects()].map(__turn).map((r) => r.height),
  }))
  const parens = [...box.querySelectorAll('[data-gendai-example-paren]')].map((node) => ({
    side: node.getAttribute('data-gendai-example-paren'),
    hidden: getComputedStyle(node).visibility === 'hidden',
  }))
  const chars = []
  for (const sentence of box.querySelectorAll('[data-gendai-sentence]')) {
    const walker = document.createTreeWalker(sentence, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement.closest('[data-sentence-number]')) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const r of [...range.getClientRects()].map(__turn)) chars.push([Math.round(r.left - origin.left), Math.round(r.top - origin.top)])
    }
  }
  return { width: origin.width, height: origin.height, shapes, groups, wavy, parens, lineHeight, fontSize, chars, scrollWidth: document.documentElement.scrollWidth }
}

for (const passageId of REPRESENTATIVES) {
  test(`gendai-dm-screen: ${passageId} の記号・波線を描き、出し入れで字が動かない`, async () => {
    await openPassage(passageId)
    const passage = getGendaiPassage(passageId)
    const data = gendaiDiscourseMarks(passage)
    const expectedMarks = data.flatMap((sentence, index) => sentence.marks.map((mark) => ({ kind: mark.kind, text: passage.sentences[index].text.slice(mark.start, mark.end) })))
    const shown = await page.evaluate(measure)

    // 記号の語：台帳の記号の語がすべて、同じ種類の図形の語として並ぶ（傍線部の中では部品が分かれることがあるので、字をつないで比べる）
    assert.equal(shown.groups.map((group) => group.text).join('|'), expectedMarks.map((mark) => mark.text).join('|'))
    assert.deepEqual(shown.groups.map((group) => group.kind), expectedMarks.map((mark) => mark.kind))
    // 図形：記号の語の行ごとに1つ以上あり、形は語の種類と同じ。本文の欄からはみ出さず、図形どうしは重ならない
    assert.ok(shown.shapes.length >= expectedMarks.length, `${shown.shapes.length} >= ${expectedMarks.length}`)
    assert.deepEqual([...new Set(shown.shapes.map((shape) => shape.kind))].sort(), [...new Set(expectedMarks.map((mark) => mark.kind))].sort())
    for (const shape of shown.shapes) {
      assert.ok(shape.left >= -1 && shape.right <= shown.width + 1, `図形が欄の外：${JSON.stringify(shape)}`)
      // 図形の高さは字の1.5倍（英語の長文と同じ）
      assert.ok(Math.abs(shape.bottom - shape.top - shown.fontSize * 1.5) < 1, `図形の高さ：${shape.bottom - shape.top}`)
    }
    shown.shapes.forEach((a, i) => shown.shapes.slice(i + 1).forEach((b) => {
      const overlap = Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
      assert.ok(!overlap, `図形が重なる：${JSON.stringify(a)} ${JSON.stringify(b)}`)
    }))
    // 図形は記号の語の場所に重なる（語の箱の中心が、どれかの図形の中にある）
    for (const group of shown.groups) {
      for (const r of group.rects) {
        const x = (r.left + r.right) / 2
        const y = (r.top + r.bottom) / 2
        assert.ok(shown.shapes.some((shape) => shape.left <= x && x <= shape.right && shape.top <= y && y <= shape.bottom), `「${group.text}」に図形がない`)
      }
    }

    // 波線：波線の文があれば絵があり、字の箱のすぐ下（下の余白3px）に描く。行の間は字の箱どうしが約2pxしか離れないので、
    // 波の下端が次の行の字の箱の上の余白（字の大きさの0.15倍。字の形はここより下から始まる）を越えないことを確かめる
    const wavySentences = data.filter((sentence) => sentence.wavy).length
    if (wavySentences) assert.ok(shown.wavy.length >= wavySentences)
    for (const item of shown.wavy) {
      assert.match(item.image, /^url\("data:image\/svg\+xml/)
      for (const height of item.heights) assert.ok(height <= shown.lineHeight + shown.fontSize * 0.15, `波線が次の行の字にかかる：${height} / ${shown.lineHeight}`)
    }
    // 括弧：例示の文ごとに開きと閉じ
    const examples = data.filter((sentence) => sentence.example).length
    assert.equal(shown.parens.filter((item) => item.side === 'open').length, examples)
    assert.equal(shown.parens.filter((item) => item.side === 'close').length, examples)
    // 375px の幅で横にはみ出さない
    assert.ok(shown.scrollWidth <= 375, `横にはみ出す：${shown.scrollWidth}`)

    // 出し入れ：記号 → 波線 → 括弧 → 全て（全部を戻す）→ 全て（全部を消す）。字の位置はいつも同じ
    const click = (key) => page.click(`[data-gendai-dm-toggle="${key}"]`)
    await click('mark')
    const noMark = await page.evaluate(measure)
    assert.ok(noMark.shapes.every((shape) => shape.hidden), '記号を消しても図形が見える')
    assert.deepEqual(noMark.chars, shown.chars, '記号を消すと字が動いた')
    await click('wavy')
    const none = await page.evaluate(measure)
    assert.ok(none.wavy.every((item) => item.image === 'none'), '波線を消しても絵がある')
    assert.deepEqual(none.chars, shown.chars, '波線を消すと字が動いた')
    await click('paren')
    const noParen = await page.evaluate(measure)
    assert.ok(noParen.parens.every((item) => item.hidden), '括弧を消しても見える')
    assert.deepEqual(noParen.chars, shown.chars, '括弧を消すと字が動いた')
    assert.equal(await page.getAttribute('[data-gendai-dm-toggle="all"]', 'aria-pressed'), 'false')
    await click('all')
    const back = await page.evaluate(measure)
    assert.ok(back.shapes.every((shape) => !shape.hidden) && back.wavy.every((item) => item.image !== 'none') && back.parens.every((item) => !item.hidden), '全てで全部が戻らない')
    assert.deepEqual(back.chars, shown.chars)
    await click('all')
    const off = await page.evaluate(measure)
    assert.ok(off.shapes.every((shape) => shape.hidden) && off.wavy.every((item) => item.image === 'none') && off.parens.every((item) => item.hidden), '全てで全部が消えない')
    assert.deepEqual(off.chars, shown.chars)
    await click('all')
  })
}
