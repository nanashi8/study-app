// ④文型の飛び飛びの V を曲線でつなぐ（requests/2026-12-16-svoc-split-verb-arc.json）。
// 2026-12-16 利用者「文型画面で飛び飛びのVを曲線で繋げないか？」
// → 構造台帳が [V will] [M also] [V talk]・[V Do] [S you] [V know] のように2つに分けて書く V を、前の V の線の終わりから
//   後ろの V の線の始まりまで、語の間で下へたわむ曲線でつなぐ（src/components/NestedRoleSentence.jsx の drawVerbArcs）。
//   つなぐ組は src/lib/nested-role-layout.js の verbPairDecisions が決め、全組を docs/audits/svoc-split-verb-arcs.json に残す。
// 中身（どの組をつなぐか）はデータで全件、画面は代表（同じ行・行をまたぐ倒置・閉じた節と開いた節・つながない組）で確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { LEDGER_PATH, ledgerFromSurvey, splitVerbSurvey } from '../scripts/svoc-split-verb-arcs.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('pairs-all-decided: 構造台帳の全文の、同じ節で続く V の組を全件分けた台帳が、今の構造台帳と合う', () => {
  const survey = splitVerbSurvey()
  const ledger = JSON.parse(readFileSync(LEDGER_PATH, 'utf8'))
  assert.deepEqual(ledger, JSON.parse(JSON.stringify(ledgerFromSurvey(survey))),
    '構造台帳か決め方が変わった。変わった組を読んで node scripts/svoc-split-verb-arcs.mjs で書き直す')
  // 2026-12-16 着手時：3,201文・1,588組・つなぐ399組。
  // 2026-12-26、英作文の問題文を自分の文に書き直して数が動いた（requests/2026-12-26-copyright-and-exam-credit.json）。
  // 2026-12-27、is most likely to wash away を is unlikely to ～ と同じ C の形にそろえ、V の組が1つ減った（requests/2026-12-27-rest-of-content-read.json）。
  assert.equal(survey.sentences, 3201 - 5 + 109) // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）
  assert.equal(survey.pairs.length, 1588 + 8 - 1 + 38)
  assert.equal(survey.pairs.filter((pair) => pair.link).length, 399 + 3 - 1 + 2)
  for (const pair of survey.pairs) assert.ok(ledger.reasons[pair.reason], `${pair.sentence}：理由 ${pair.reason} の説明がない`)
})

test('pairs-all-decided: 分かれた V はつなぎ、別の動詞・別の節はつながない（読んで決めた代表）', () => {
  const { pairs } = splitVerbSurvey()
  const find = (sentence, from, to) => {
    const pair = pairs.find((item) => item.sentence === sentence && item.from === from && item.to === to)
    assert.ok(pair, `${sentence} ${from} … ${to} がない`)
    return pair
  }
  // つなぐ：副詞がはさまる・否定と副詞・倒置（疑問文）・長い主語の倒置・形式主語の倒置・節の中・do you think
  for (const [sentence, from, to] of [
    ['p_4_library_event#5', 'will', 'talk'],
    ['p_pre2plus_clothing_second_life#10', 'were not', 'counted'],
    ['p_1_choice_architecture#14', 'are not', 'separated'],
    ['lit_en_moby_dick_water_gazers#45', 'did', 'deliberate'],
    ['lit_en_ryecroft_spring#79', 'will', 'serve'],
    ['lit_en_ryecroft_spring#66', 'did', 'say'],
    ['wt_4_festival_ad#19', 'do', 'like'],
  ]) assert.equal(find(sentence, from, to).link, true, `${sentence} ${from} … ${to}`)
  // つながない：and でつないだ別の動詞・意味の終わった V・別の節
  for (const [sentence, from, to, reason] of [
    ['p_5_lost_notebook#8', 'says', 'writes', 'between'],
    ['p_4_library_event#2', 'can listen', 'make', 'main-verb'],
    ['lit_en_alice_rabbit_hole#63', 'was', 'was', 'two-subjects'],
    ['lit_en_tale_two_cities_times#3', 'were', 'were', 'two-subjects'],
    ['p_1_collective_memory#20', 'to collect', 'to describe', 'main-verb'],
  ]) {
    const pair = find(sentence, from, to)
    assert.equal(pair.link, false, `${sentence} ${from} … ${to}`)
    assert.equal(pair.reason, reason, `${sentence} ${from} … ${to}`)
  }
})

test('screen-draws-arcs: ④の部品が V の線に段の id を付け、つなぐ組だけ曲線を描く', () => {
  const source = read('src/components/NestedRoleSentence.jsx')
  assert.match(source, /splitVerbLinks\(nestedWordLevels\(structure\)\)/)
  assert.match(source, /data-nested-shown-id=\{role\.role === 'V' \? role\.id : undefined\}/)
  assert.match(source, /drawVerbArcs\(box, verbLinks\)/)
  assert.match(source, /data-nested-verb-arc-overlay=""/)
})

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

// 代表：text は文を探す手がかり、open は押して開く語、arcs は描く曲線の数、pieces は曲線の切れ目（行をまたぐと2）。
const CASES = [
  { name: '受験長文・同じ行（will also talk）', screen: 'reader', params: { passageId: 'p_4_library_event' }, text: 'also talk', arcs: 1, pieces: 1 },
  { name: '受験長文・つながない組（says … and writes）', screen: 'reader', params: { passageId: 'p_5_lost_notebook' }, text: 'and writes', arcs: 0 },
  { name: '受験長文・閉じた節の中の V は描かない', screen: 'reader', params: { passageId: 'p_1_choice_architecture' }, text: 'easily separated', arcs: 0 },
  { name: '受験長文・開いた節の中の V（are not easily separated）', screen: 'reader', params: { passageId: 'p_1_choice_architecture' }, text: 'easily separated', open: 'influence', arcs: 1, pieces: 1 },
  { name: '基礎長文（is now played）', screen: 'basicReadingLesson', params: { passageId: 'br3_basketball' }, text: 'now played', arcs: 1, pieces: 1 },
  { name: '名作の英語・行をまたぐ倒置（did the poor poet … deliberate）', screen: 'literatureReader', params: { workId: 'lit_en_moby_dick_water_gazers' }, text: 'Tennessee', arcs: 1, pieces: 2 },
]

test('screen-draws-arcs: 375px の画面で、代表の文の V を曲線でつなぎ、つながない組・閉じた節には描かない', { timeout: 300_000 }, async () => {
  const { chromium } = await import('playwright')
  const port = await freePort()
  const server = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir: 'node_modules/.vite-svoc-split-verb-test',
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await server.listen()
  const base = `http://127.0.0.1:${port}/`
  const browser = await chromium.launch()
  try {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    // 外への通信（Firebase・フォント）は止める。開発版の Firebase は本番のデータベースにつながっている。
    await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
    const page = await context.newPage()
    await page.goto(base)
    await page.waitForSelector('.study-app-content', { timeout: 60_000 })
    await page.waitForTimeout(1500)
    const navigate = (screen, params) => page.evaluate(async ([to, args]) => {
      const moduleUrl = performance.getEntriesByType('resource').map((entry) => entry.name)
        .find((entryName) => new URL(entryName).pathname === '/src/store/useStore.js')
      const { useStore } = await import(moduleUrl)
      useStore.getState().navigate(to, args)
    }, [screen, params])
    const problems = []
    for (const item of CASES) {
      await navigate('portal', {})
      await page.waitForTimeout(300)
      await navigate(item.screen, { ...item.params, readingView: 'svoc' })
      await page.waitForSelector('[data-reading-layered="svoc"] [data-nested-role-sentence]', { timeout: 30_000 })
      await page.waitForTimeout(600)
      // 文は描き終わるまで少し待つ（長い作品は下へ送ると続きを描く）。英文は札（S・V）をはさまない英語の部分だけで探す。
      let index = -1
      for (let tries = 0; tries < 30 && index < 0; tries++) {
        index = await page.evaluate((text) => [...document.querySelectorAll('[data-nested-role-sentence]')]
          .findIndex((box) => [...box.querySelectorAll('[lang="en"]')].map((node) => node.textContent.trim()).join(' ').includes(text)), item.text)
        if (index >= 0) break
        await page.evaluate(() => {
          for (const node of document.querySelectorAll('*')) {
            if (node.scrollHeight > node.clientHeight + 50 && getComputedStyle(node).overflowY !== 'visible') node.scrollTop += 3000
          }
        })
        await page.waitForTimeout(400)
      }
      if (index < 0) {
        problems.push(`${item.name}：文が見つからない`)
        continue
      }
      const box = page.locator('[data-nested-role-sentence]').nth(index)
      await box.scrollIntoViewIfNeeded()
      if (item.open) {
        await box.locator(`[data-reading-word="${item.open}"][data-nested-word-tap="open"]`).first().click()
        await page.waitForTimeout(300)
      }
      await page.waitForTimeout(300)
      const drawn = await box.evaluate((node) => {
        const lines = [...node.querySelectorAll('[data-nested-shown-id]')]
        return [...node.querySelectorAll('[data-nested-verb-arc]')].map((path) => {
          const [from, to] = path.getAttribute('data-nested-verb-arc').split('-')
          const origin = node.getBoundingClientRect()
          const fromLines = lines.filter((line) => line.getAttribute('data-nested-shown-id') === from)
          const toLines = lines.filter((line) => line.getAttribute('data-nested-shown-id') === to)
          const d = path.getAttribute('d')
          const starts = [...d.matchAll(/M(-?[\d.]+),(-?[\d.]+)/g)].map((match) => [Number(match[1]), Number(match[2])])
          const ends = [...d.matchAll(/ (-?[\d.]+),(-?[\d.]+)(?= M|$)/g)].map((match) => [Number(match[1]), Number(match[2])])
          const last = fromLines.at(-1)?.getBoundingClientRect()
          const first = toLines[0]?.getBoundingClientRect()
          return {
            pieces: starts.length,
            // 曲線は前の V の線の右の端から始まり、後ろの V の線の左の端で終わる（1px までのずれ）。
            fromOk: Boolean(last) && Math.abs(starts[0][0] - (last.right - origin.left)) < 1.5 && Math.abs(starts[0][1] - (last.bottom - origin.top - 1)) < 1.5,
            toOk: Boolean(first) && Math.abs(ends.at(-1)[0] - (first.left - origin.left)) < 1.5 && Math.abs(ends.at(-1)[1] - (first.bottom - origin.top - 1)) < 1.5,
          }
        })
      })
      if (drawn.length !== item.arcs) problems.push(`${item.name}：曲線 ${drawn.length}本（${item.arcs}本のはず）`)
      for (const arc of drawn) {
        if (item.pieces && arc.pieces !== item.pieces) problems.push(`${item.name}：曲線の切れ目 ${arc.pieces}（${item.pieces}のはず）`)
        if (!arc.fromOk || !arc.toOk) problems.push(`${item.name}：曲線が V の線の端から端までになっていない`)
      }
    }
    assert.deepEqual(problems, [])
  } finally {
    await browser.close()
    await server.close()
  }
})
