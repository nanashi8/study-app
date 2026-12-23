// 使用メモリを測る部品（tests/page-memory.mjs）が、自分のブラウザのページだけを測ること。
// 測り始めたあとに、別のブラウザで大きなページを起こして重ねる（前の測り方は、この別のページを拾った）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { hasFootprint, launchMeasured } from './page-memory.mjs'

const BIG_MB = 400
for (const engine of [webkit, chromium]) {
  test(`${engine.name()}：あとから起きた別のブラウザの大きなページを数えない`, { skip: engine === webkit && !hasFootprint && 'footprint がない', timeout: 120_000 }, async (t) => {
    const mine = await launchMeasured(engine)
    let other
    try {
      await (await mine.browser.newPage()).goto('data:text/html,mine')
      const alone = mine.pageMB()
      assert.ok(alone > 5, `自分のページを測れていない ${alone}MB`)
      other = await launchMeasured(engine)
      const page = await other.browser.newPage()
      await page.goto('data:text/html,other')
      await page.evaluate((size) => {
        // 圧縮や共有で減らないように、でたらめな値で埋める
        window.kept = new Uint32Array(size * 256 * 1024)
        let value = 1
        for (let index = 0; index < window.kept.length; index += 1) { value = Math.imul(value, 1664525) + 1013904223; window.kept[index] = value }
      }, BIG_MB)
      const big = other.pageMB()
      const still = mine.pageMB()
      t.diagnostic(`自分だけ ${Math.round(alone)}MB・重ねたとき ${Math.round(still)}MB・別のページ ${Math.round(big)}MB`)
      assert.ok(big > BIG_MB * 0.9, `別のページを測れていない ${big}MB`)
      assert.ok(still > 5 && still < BIG_MB / 2, `別のページを数えている ${still}MB`)
    } finally {
      await other?.close()
      await mine.close()
    }
  })
}
