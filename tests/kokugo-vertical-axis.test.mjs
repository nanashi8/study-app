// 国語の縦書きで、数字・記号・英字・絵文字の軸が和文の字の軸とそろう（requests/2026-12-30-kokugo-vertical-axis.json）。
// 箱（getClientRects）ではなく、描かれた線を画素で測る。箱の中心が同じでも、線はずれることがある。
// 測る字は AXIS_CHARACTERS。画面にそのほかの字が出たら、全項目を開く検査（alignment）が「軸を測っていない字」として落とす。
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium, webkit } from 'playwright'
import { AXIS_CHARACTERS } from './kokugo-vertical-axis-characters.mjs'
import { openVerticalPage, startVerticalServer } from './kokugo-vertical-harness.mjs'

const SIZE = 40
const CELL = { width: 60, height: 245 }
const STYLES = [['font-sans', 400], ['font-sans', 800], ['font-serif', 400], ['font-serif', 700]]

const measure = async (page, [family, weight]) => {
  const cells = await page.evaluate(async ({ items, family, weight, size, cell }) => {
    document.querySelector('#axis')?.remove()
    const sheet = document.createElement('div')
    sheet.id = 'axis'
    sheet.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff'
    const perRow = Math.floor(innerWidth / cell.width)
    sheet.append(...items.map((item, index) => {
      const box = document.createElement('div')
      box.className = family
      box.style.cssText = `position:absolute;left:${(index % perRow) * cell.width}px;top:${Math.floor(index / perRow) * cell.height}px;width:${cell.width}px;height:${cell.height}px;font-size:${size}px;font-weight:${weight};line-height:${cell.width}px;color:#000;white-space:nowrap`
      box.textContent = `田\u3000${item}`
      return box
    }))
    window.__vt.text().append(sheet)
    await document.fonts.ready
    await window.__vt.frame()
    return [...sheet.children].map((box) => box.getBoundingClientRect().toJSON())
  }, { items: AXIS_CHARACTERS, family, weight, size: SIZE, cell: CELL })
  const png = (await page.screenshot()).toString('base64')
  return page.evaluate(async ({ png, cells, items, size }) => {
    const image = new Image()
    image.src = `data:image/png;base64,${png}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d', { willReadFrequently: true })
    context.drawImage(image, 0, 0)
    const scale = image.width / innerWidth
    const center = (cell, from, to, until = cell.width) => {
      const { data, width, height } = context.getImageData(cell.x * scale, (cell.y + from) * scale, until * scale, (to - from) * scale)
      let [first, last] = [Infinity, -1]
      for (let at = 0; at < width * height; at += 1) {
        if (Math.min(data[at * 4], data[at * 4 + 1], data[at * 4 + 2]) > 140) continue
        first = Math.min(first, at % width)
        last = Math.max(last, at % width)
      }
      return last < 0 ? null : (first + last + 1) / 2 / scale
    }
    return cells.map((cell, index) => {
      const kanji = center(cell, 0, size * 1.4)
      // 「2.」は、点より上の所で数字だけを測る。
      const mark = center(cell, size * 1.5, items[index].endsWith('.') ? size * 2.55 : cell.height)
      return mark === null ? null : ((mark - kanji) / size) * 100
    })
  }, { png, cells, items: AXIS_CHARACTERS, size: SIZE })
}

for (const [name, type] of [['webkit', webkit], ['chromium', chromium]]) {
  test(`縦書きの数字・記号・英字・絵文字の線の中心が、和文の字の列の中心とそろう（${name}）`, { timeout: 240_000 }, async () => {
    const server = await startVerticalServer()
    let browser
    try {
      browser = await type.launch()
      const { page, close } = await openVerticalPage(browser, server.base, { width: 1500, height: 1300, scale: 2 })
      await page.evaluate(() => window.__vt.open('kokugoVocabHome'))
      const wrong = []
      for (const style of STYLES) {
        const gaps = await measure(page, style)
        gaps.forEach((gap, index) => {
          const item = AXIS_CHARACTERS[index]
          // 「1」は、左上の払いの分だけ線の全体の中心が左になる（縦の棒は列の中心にある）。
          // 手紙の絵文字は、右下の影の分だけ片寄る。↩ は丸ゴシックの所にしか出ない。
          if (item === '↩' && style[0] === 'font-serif') return
          const limit = /[1１]/.test(item) ? 8 : item.startsWith('✉') ? 6 : 5
          if (gap === null || Math.abs(gap) > limit) wrong.push(`${style.join(' ')}「${item}」${gap?.toFixed(1) ?? '描かれない'}%`)
        })
      }
      if (process.env.AXIS_SHOT) await page.screenshot({ path: `${process.env.AXIS_SHOT}-${name}.png` })
      assert.deepEqual(wrong, [], `${wrong.length}件（字の大きさに対するずれ）`)
      await close()
    } finally {
      await browser?.close()
      await server.close()
    }
  })
}

test('縦書きの書体は、縦組みの寸法が横組みとちがう M PLUS Rounded 1c より、端末の和文の書体を先に使う', () => {
  const css = fs.readFileSync(new URL('../src/vertical.css', import.meta.url), 'utf8')
  const lists = [...css.matchAll(/font-family:\s*([^;]+);/g)].map(([, list]) => list).filter((list) => list.includes('M PLUS'))
  assert.ok(lists.length)
  for (const list of lists) assert.match(list, /^"Hiragino Maru Gothic ProN", "Hiragino Kaku Gothic ProN", "Hiragino Sans", "M PLUS Rounded 1c"/)
})
