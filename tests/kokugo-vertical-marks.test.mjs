// 国語の縦書きの本文に重ねる図形と線が、印を付けた字のすぐ横・字の始まりと終わりに合っていること
// （requests/2026-12-29-kokugo-marks-position.json。利用者「国語の図形や線が本文と少し離れていたり、ずれていたりしているのを直せ」）。
// 現代文の全本文の①〜④（④は答え合わせのあと）と、漢文の読解・返り点の全項目を、Chromium と WebKit（iPhone と同じ系統）で開いて全件を測る。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js'
import { openVerticalPage, startVerticalServer } from './kokugo-vertical-harness.mjs'
import { VERTICAL_ITEMS } from './kokugo-vertical-items.mjs'

const browsers = {}
let server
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

// ページの中で、いま開いている画面の図形と線を全件測る。
const measure = () => {
  const root = document.querySelector('.vt-text')
  const counts = {}
  const problems = []
  const count = (kind) => { counts[kind] = (counts[kind] ?? 0) + 1 }
  const range = document.createRange()
  // 字の形の箱（字の大きさの正方形）。
  const glyphs = (node, skip = '[data-gendai-logic-badge],[data-sentence-number],sup,rt') => {
    const found = []
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const text = walker.currentNode
      if (skip && text.parentElement.closest(skip) && !node.matches(skip)) continue
      const size = parseFloat(getComputedStyle(text.parentElement).fontSize)
      // 縦中横（20 など）は、2字で1つの升。
      const pair = text.parentElement.closest('.vt-tcy')
      if (pair) {
        const rect = pair.getBoundingClientRect()
        const middle = (rect.left + rect.right) / 2
        found.push({ char: text.data, middle, left: middle - size / 2, right: middle + size / 2, top: rect.top, bottom: rect.bottom, size, parent: text.parentElement })
        continue
      }
      for (let at = 0; at < text.length; at += 1) {
        if (!text.data[at].trim()) continue
        range.setStart(text, at)
        range.setEnd(text, at + 1)
        const rect = [...range.getClientRects()].filter((item) => item.width && item.height).at(-1)
        if (!rect) continue
        const middle = (rect.left + rect.right) / 2
        found.push({ char: text.data[at], middle, left: middle - size / 2, right: middle + size / 2, top: rect.top, bottom: rect.bottom, size, parent: text.parentElement })
      }
    }
    return found
  }
  const LINES = '.gd-logic, .gd-word, .gd-sideline, .gd-wavy'
  // 同じ語句が何個かの部品に分かれ、ほかの部品に線が重なるとき（線の段をそろえるので、字のすぐ横でなくてよい）。
  const joined = (node) => {
    // 答え合わせに引く本文の文は、文の番号を持たないので、段落で見る。
    const sentence = node.closest('[data-gendai-sentence]') ?? node.closest('p, li')
    return Boolean(sentence) && [...sentence.querySelectorAll(LINES)].some((item) => item !== node && item.querySelector(LINES))
  }
  // 重なる線（入れ子の線）の場所が、2つとも同じ所を通らないか。
  const spans = (node) => {
    const style = getComputedStyle(node)
    const at = /calc\(50% \+ ([\d.]+)px\)/.exec(style.backgroundPosition)
    const width = parseFloat(style.backgroundSize)
    return at ? [Number(at[1]) - width / 2, Number(at[1]) + width / 2] : null
  }
  for (const node of root.querySelectorAll(LINES)) {
    const inner = spans(node)
    for (let parent = node.parentElement.closest(LINES); parent; parent = parent.parentElement.closest(LINES)) {
      const outer = spans(parent)
      count('重なる線の組')
      if (!inner || !outer || (inner[0] < outer[1] && outer[0] < inner[1])) problems.push(`${node.className}と${parent.className}の線が重なる「${node.textContent.slice(0, 12)}」`)
    }
  }
  const near = (a, b, limit) => Math.abs(a - b) <= limit
  // 線：背景の場所（箱の中心からの距離）を読み、字のふちからのすき間と、始まり・終わりを測る。
  for (const [selector, high] of [['.gd-logic', 13], ['.gd-word', 2], ['.gd-sideline', 5], ['.gd-wavy', 7]]) {
    for (const node of root.querySelectorAll(selector)) {
      const chars = glyphs(node)
      const style = getComputedStyle(node)
      const width = parseFloat(style.backgroundSize)
      const at = /calc\(50% ([+-]) ([\d.]+)px\)/.exec(style.backgroundPosition)
      const label = `${selector}「${chars.map((item) => item.char).join('').slice(0, 14)}」`
      count(selector)
      if (style.backgroundImage === 'none' || !at) { problems.push(`${label}：線がない（${style.backgroundPosition}）`); continue }
      const offset = Number(at[2]) * (at[1] === '-' ? -1 : 1)
      const lines = [...node.getClientRects()].filter((rect) => rect.width && rect.height > 1)
      let covered = 0
      for (const rect of lines) {
        const middle = (rect.left + rect.right) / 2
        const inside = chars.filter((item) => near(item.middle, middle, 3) && item.top >= rect.top - 2 && item.bottom <= rect.bottom + 2)
        if (!inside.length) continue
        covered += inside.length
        for (const item of inside) {
          // 線は字の右。ほかの線と重ならないときは字のすぐ横（1px）、重なるときは外へ順に並ぶ。
          const gap = middle + offset - width / 2 - item.right
          const alone = ![...node.querySelectorAll(LINES)].length && !node.parentElement.closest(LINES) && !joined(node)
          if (gap < -0.7 || gap > (alone ? 1.8 : high)) { problems.push(`${label}：字「${item.char}」から${gap.toFixed(1)}px`); break }
        }
        const [first, last] = [Math.min(...inside.map((item) => item.top)), Math.max(...inside.map((item) => item.bottom))]
        // 図形の付く語は、図形の幅の分だけ上下に余白がある。
        const extra = inside[0].size * 0.3 + 4
        if (first - rect.top > extra || rect.bottom - last > extra) problems.push(`${label}：始まりか終わりがずれる（${(first - rect.top).toFixed(1)}・${(rect.bottom - last).toFixed(1)}px）`)
      }
      if (covered !== chars.length) problems.push(`${label}：線のない字がある（${covered}/${chars.length}）`)
    }
  }
  // 図形：語の中心にあり、語の始まりから終わりまでを囲む。
  const checkShape = (label, svg, chars) => {
    const rect = svg.getBoundingClientRect()
    const inside = chars.filter((item) => item.middle > rect.left && item.middle < rect.right)
    if (!inside.length) { problems.push(`${label}：語に重ならない`); return }
    const size = inside[0].size
    const [first, last] = [Math.min(...inside.map((item) => item.top)), Math.max(...inside.map((item) => item.bottom))]
    if (!near((rect.left + rect.right) / 2, inside[0].middle, 1.2)) problems.push(`${label}：中心が${((rect.left + rect.right) / 2 - inside[0].middle).toFixed(1)}pxずれる`)
    if (rect.top > first + 1 || rect.bottom < last - 1 || first - rect.top > size * 0.3 + 4 || rect.bottom - last > size * 0.3 + 4) problems.push(`${label}：始まりか終わりがずれる（${(first - rect.top).toFixed(1)}・${(rect.bottom - last).toFixed(1)}px）`)
  }
  const box = root.querySelector('[data-gendai-marked-text], [data-gendai-passage-text]')
  for (const overlay of root.querySelectorAll('[data-dm-overlay]')) {
    const chars = glyphs(overlay.parentElement).filter((item) => item.parent.closest('[data-dm-group]'))
    const groups = new Set(chars.map((item) => item.parent.closest('[data-dm-group]').dataset.dmGroup))
    const shapes = [...overlay.querySelectorAll('[data-dm-shape]')]
    if (shapes.length < groups.size) problems.push(`図形が足りない（${shapes.length}/${groups.size}）`)
    for (const svg of shapes) {
      const rect = svg.getBoundingClientRect()
      count('本文の図形')
      checkShape(`本文の図形 ${svg.dataset.dmShape}`, svg, chars.filter((item) => item.top > rect.top - 4 && item.bottom < rect.bottom + 4))
    }
  }
  for (const figure of root.querySelectorAll('[data-mark-figure]:has([data-dm-shape])')) {
    const chars = glyphs(figure)
    count('説明の図形')
    if (chars.length) checkShape(`説明の図形「${figure.textContent}」`, figure.querySelector('[data-dm-shape]'), chars)
  }
  // 文の番号：書き出しの字のすぐ左上。ほかの字・図形・傍線部の記号にかからない。
  const numbers = [...root.querySelectorAll('[data-sentence-number]')]
  if (numbers.length) {
    const all = glyphs(numbers[0].closest('[data-gendai-passage-text]') ?? box ?? root, '[data-gendai-logic-badge],[data-sentence-number]')
    const shapes = [...root.querySelectorAll('[data-dm-overlay] [data-dm-shape]')].map((svg) => svg.getBoundingClientRect())
    const badges = [...root.querySelectorAll('.gd-logic-badges')].map((node) => node.getBoundingClientRect())
    for (const node of numbers) {
      range.selectNodeContents(node)
      const rect = range.getBoundingClientRect()
      const head = glyphs(node.parentElement)[0]
      count('番号')
      const gap = head.left - rect.right
      if (gap < 1 || gap > 11) problems.push(`番号${node.textContent}：書き出しの字から${gap.toFixed(1)}px`)
      const pushed = badges.some((badge) => badge.left < rect.right && rect.left < badge.right && Math.abs(badge.bottom + 3 - rect.top) < 3)
      if (!pushed && !near(rect.top, head.top - 5, 4)) problems.push(`番号${node.textContent}：書き出しの高さから${(rect.top - head.top).toFixed(1)}px`)
      const hit = [...all, ...shapes].find((item) => item.left < rect.right - 1 && rect.left < item.right - 1 && item.top < rect.bottom - 2 && rect.top < item.bottom - 2)
      if (hit) problems.push(`番号${node.textContent}：${hit.char ? `字「${hit.char}」` : '図形'}にかかる`)
    }
  }
  // ローマ数字は1字分の升に組む（WebKit は字の幅だけ送り、次の字に重ねるため）。
  for (const item of glyphs(root)) {
    if (!/[\u2160-\u217f]/.test(item.char)) continue
    count('ローマ数字')
    if (!item.parent.closest('.vt-tcy') || item.bottom - item.top < item.size * 0.9) problems.push(`ローマ数字「${item.char}」が1字分の升にない`)
  }
  // 論理の札：語句の線のすぐ右。欄の外へ出ない。
  const passageGlyphs = root.querySelector('.gd-logic-badges') ? glyphs(root) : []
  for (const badge of root.querySelectorAll('.gd-logic-badges')) {
    const rect = badge.getBoundingClientRect()
    const phrase = badge.closest('.gd-logic')
    const head = glyphs(phrase)[0]
    const line = spans(phrase)[1] - head.size / 2
    count('札')
    const gap = rect.left - head.right - line
    if (gap < 1 || gap > 4) problems.push(`札${badge.textContent}：線から${gap.toFixed(1)}px`)
    const touched = passageGlyphs.find((item) => item.left < rect.right - 0.5 && rect.left < item.right - 0.5 && item.top < rect.bottom - 0.5 && rect.top < item.bottom - 0.5)
    if (touched) problems.push(`札${badge.textContent}：字「${touched.char}」にかかる`)
    const card = badge.closest('[data-gendai-passage-text]')?.parentElement.getBoundingClientRect()
    if (card && rect.right > card.right + 1) problems.push(`札${badge.textContent}：欄の右へ${(rect.right - card.right).toFixed(1)}px出る`)
  }
  // 傍線部の記号（A など）は、傍線の終わりのすぐ下の同じ列にあり、ほかの字にかからない。
  for (const part of root.querySelectorAll('[data-gendai-mark]')) {
    const letter = part.querySelector('sup').getBoundingClientRect()
    const last = glyphs(part.querySelector('.gd-sideline')).at(-1)
    const name = part.dataset.gendaiMark
    count('傍線部の記号')
    const apart = (letter.left + letter.right) / 2 - last.middle
    // 記号は字の列の少し右へ寄せてある。WebKit は寄せた分の向きを逆に返す（描く場所は Chromium と同じ右。拡大した画像で確かめた）ので、大きさで見る。
    if (Math.abs(apart) < 3 || Math.abs(apart) > last.size / 2) problems.push(`記号${name}：傍線部の列から${apart.toFixed(1)}pxずれる`)
    if (letter.top < last.bottom - 1 || letter.top > last.bottom + last.size * 0.3 + 6) problems.push(`記号${name}：傍線部の終わりから${(letter.top - last.bottom).toFixed(1)}px`)
    const hit = glyphs(part.closest('p') ?? root).find((item) => item.left < letter.right - 3 && letter.left < item.right - 3 && item.top < letter.bottom - 2 && letter.top < item.bottom - 2)
    if (hit) problems.push(`記号${name}：字「${hit.char}」にかかる`)
  }
  // 漢文：句読点は字の列の中心、傍線は1本につながり、送り仮名の外。
  for (const unit of root.querySelectorAll('.vt-kanbun-g')) {
    const letter = unit.querySelector('.vt-kanbun-c')?.getBoundingClientRect()
    for (const mark of unit.querySelectorAll('[data-kanbun-punctuation]')) {
      const rect = mark.getBoundingClientRect()
      count('漢文の句読点')
      if (letter && !near((letter.left + letter.right) / 2, (rect.left + rect.right) / 2, 1)) problems.push(`漢文「${unit.textContent}」：句読点が${((rect.left + rect.right) / 2 - (letter.left + letter.right) / 2).toFixed(1)}pxずれる`)
    }
  }
  for (const target of root.querySelectorAll('[data-kanbun-reading-target]')) {
    const units = [...target.querySelectorAll('.vt-kanbun-g')]
    count('漢文の傍線')
    if (!units.length) problems.push('漢文の傍線の字がない')
    units.forEach((unit, index) => {
      const rect = unit.getBoundingClientRect()
      const okurigana = unit.querySelector('.vt-kanbun-o')?.getBoundingClientRect()
      if (!getComputedStyle(unit).boxShadow.includes('2px 0px 0px 0px')) problems.push('漢文の傍線がない')
      if (okurigana?.width && okurigana.right > rect.right + 1) problems.push(`漢文の傍線が送り仮名にかかる：${unit.textContent}`)
      const next = units[index + 1]?.getBoundingClientRect()
      if (next && near(next.left, rect.left, 2) && !near(next.top, rect.bottom, 1)) problems.push(`漢文の傍線が切れる：${unit.textContent}`)
    })
  }
  return { counts, problems }
}

const STEPS = ['prep', 'words', 'svoc', 'check']
const KANBUN = VERTICAL_ITEMS.filter((item) => ['kanbunReadingQuiz', 'kanbunKundokuQuiz'].includes(item.screen))

for (const kind of ['chromium', 'webkit']) {
  test(`${kind}：現代文の全本文と漢文の、図形と線の全件が字に合っている`, { timeout: 600_000 }, async () => {
    const jobs = [320, 375, 768].flatMap((width) => [
      ...GENDAI_PASSAGES.map((passage) => ({ width, label: passage.id, opens: STEPS.map((readingView) => ['gendaiLesson', { passageId: passage.id, readingView }]) })),
      { width, label: '漢文', opens: KANBUN.map((item) => [item.screen, item.params]) },
    ])
    const counts = {}
    const problems = []
    await Promise.all([320, 375, 768].map(async (width, index) => {
      // 1枚目が開発サーバーの読み込みを済ませてから、残りのページを足す。
      if (index) await new Promise((done) => setTimeout(done, 2000 * index))
      const { page, errors, close } = await openVerticalPage(browsers[kind], server.base, { width })
      for (const job of jobs.filter((item) => item.width === width)) {
        const result = await page.evaluate(async ({ opens, tool }) => {
          const run = (0, eval)(`(${tool})`)
          const total = { counts: {}, problems: [] }
          for (const [screen, params] of opens) {
            await window.__vt.open(screen, params)
            if (params.readingView === 'check') await window.__vt.acts.all()
            await window.__vt.frame()
            const part = run()
            for (const [name, value] of Object.entries(part.counts)) total.counts[name] = (total.counts[name] ?? 0) + value
            total.problems.push(...part.problems.map((problem) => `${params.readingView ?? screen} ${problem}`))
          }
          return total
        }, { opens: job.opens, tool: measure.toString() })
        for (const [name, value] of Object.entries(result.counts)) counts[name] = (counts[name] ?? 0) + value
        problems.push(...result.problems.map((problem) => `${width} ${job.label} ${problem}`))
      }
      problems.push(...errors)
      await close()
    }))
    console.log(`${kind}：測った数 ${JSON.stringify(counts)}`)
    assert.deepEqual(problems.slice(0, 40), [], `${problems.length}件`)
    for (const name of ['.gd-logic', '.gd-word', '.gd-sideline', '.gd-wavy', '本文の図形', '説明の図形', '番号', '札', '重なる線の組', '傍線部の記号', '漢文の句読点', '漢文の傍線']) assert.ok(counts[name] > 50, `${name} ${counts[name]}`)
  })
}
