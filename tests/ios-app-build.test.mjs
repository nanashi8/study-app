// iPhone アプリのビルド（vite build --mode ios）を Web 版のビルドと比べ、外とつながずに動くことを確かめる。
// 依頼 requests/2027-01-02-iphone-app.json。画面の中身は Web 版と同じ部品なので、ほかの画面テストが確かめている。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import net from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build, preview } from 'vite'
import { chromium } from 'playwright'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
let temp
let server
let base
let browser
const files = {}
const external = []
const errors = []

const freePort = () => new Promise((resolve, reject) => {
  const probe = net.createServer()
  probe.on('error', reject)
  probe.listen(0, '127.0.0.1', () => {
    const { port } = probe.address()
    probe.close(() => resolve(port))
  })
})
const listFiles = (dir, under = '') => readdirSync(join(dir, under), { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? listFiles(dir, `${under}${entry.name}/`) : [`${under}${entry.name}`]))
// ビルドのファイル名から、中身で変わる8文字を外す。
const plainName = (file) => file.replace(/^(assets\/.+)-[\w-]{8}(\.\w+)$/, '$1$2')
// 同じ名前が何個あるかまで比べる。left にあって right に足りないもの。
function lacking(left, right) {
  const rest = [...right]
  return left.filter((name) => {
    const at = rest.indexOf(name)
    if (at >= 0) rest.splice(at, 1)
    return at < 0
  })
}

before(async () => {
  temp = mkdtempSync(join(tmpdir(), 'study-app-ios-build-'))
  const builds = { web: 'production', ios: 'ios' }
  await Promise.all(Object.entries(builds).map(([name, mode]) => build({ root: ROOT, mode, logLevel: 'silent', build: { outDir: join(temp, name), emptyOutDir: true } })))
  for (const name of Object.keys(builds)) files[name] = listFiles(join(temp, name))

  const port = await freePort()
  server = await preview({ root: ROOT, mode: 'ios', logLevel: 'silent', build: { outDir: join(temp, 'ios') }, preview: { port, host: '127.0.0.1', strictPort: true } })
  base = `http://127.0.0.1:${port}/`
  browser = await chromium.launch()
}, { timeout: 300_000 })

after(async () => {
  await browser?.close()
  await new Promise((resolve) => (server ? server.httpServer.close(resolve) : resolve()))
  if (temp) rmSync(temp, { recursive: true, force: true })
})

// アプリの枠（Capacitor の iPhone 側）の代わり。呼ばれた部品を window.nativeCalls に残す。
function nativeShell() {
  window.nativeCalls = []
  const native = {
    Filesystem: { writeFile: async (options) => ({ uri: `file:///cache/${encodeURIComponent(options.path)}` }) },
    Share: { share: async () => ({ activityType: '' }) },
  }
  window.webkit = { messageHandlers: { bridge: { postMessage() {} } } }
  window.Capacitor = {
    PluginHeaders: Object.entries(native).map(([name, methods]) => ({ name, methods: Object.keys(methods).map((method) => ({ name: method, rtype: 'promise' })) })),
    nativePromise(plugin, method, options) {
      window.nativeCalls.push([`${plugin}.${method}`, options])
      return native[plugin][method](options)
    },
  }
}
async function openApp() {
  const context = await browser.newContext({ viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base) && !/^(?:blob|data):/.test(url.href), (route) => {
    external.push(route.request().url())
    return route.abort()
  })
  await context.addInitScript(nativeShell)
  const page = await context.newPage()
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(base)
  await page.locator('[data-global-menu-button]').waitFor({ timeout: 60_000 })
  return page
}

test('iPhone 版に、Web 版の全ファイル（画面・教材・画像・読み取りのモデル）が入っている', (t) => {
  const web = files.web.map(plainName)
  const ios = files.ios.map(plainName)
  t.diagnostic(`Web 版 ${web.length} ファイル・iPhone 版 ${ios.length} ファイル`)
  assert.ok(web.length > 800)
  assert.deepEqual(lacking(web, ios), [], 'iPhone 版にないファイル')
  const added = lacking(ios, web).filter((name) => !/^assets\/m-plus-rounded-1c-/.test(name))
  assert.ok(added.length > 0 && added.length <= 8 && added.every((name) => /^assets\/(?:dist|esm|web|definitions)\.js$/.test(name)), `書体と iPhone 用の部品のほかに増えたファイル：${added.join(' ')}`)
  // 画像・モデルなど、そのまま配るものは中身も同じ（版の番号だけはビルドごとに違う）。
  for (const file of files.web.filter((name) => !/\.(?:js|css|html)$/.test(name) && name !== 'version.json')) {
    assert.ok(readFileSync(join(temp, 'web', file)).equals(readFileSync(join(temp, 'ios', file))), file)
  }
  assert.equal(files.ios.filter((name) => name.startsWith('ocr-models/')).length, 3)
})

test('Web 版のビルドには、iPhone 用の部品・書体が入らない', () => {
  for (const file of files.web.filter((name) => /\.(?:js|css|html)$/.test(name))) {
    const text = readFileSync(join(temp, 'web', file), 'utf8')
    assert.doesNotMatch(text, /registerPlugin|nativePromise|m-plus-rounded-1c|data-ios-app-links/, file)
  }
  assert.match(readFileSync(join(temp, 'web', 'index.html'), 'utf8'), /fonts\.googleapis\.com/)
})

test('iPhone 版のページは、外の書体・スクリプトを読み込まない', () => {
  for (const page of ['index.html', 'ocr.html']) {
    const html = readFileSync(join(temp, 'ios', page), 'utf8')
    for (const [tag] of html.matchAll(/<(?:link|script)\b[^>]*>/g)) {
      if (!/rel="canonical"/.test(tag)) assert.doesNotMatch(tag, /https?:/, tag)
    }
  }
  for (const file of files.ios.filter((name) => name.endsWith('.css'))) {
    assert.doesNotMatch(readFileSync(join(temp, 'ios', file), 'utf8'), /url\(["']?https?:/, file)
  }
  assert.ok(files.ios.reduce((total, file) => total + statSync(join(temp, 'ios', file)).size, 0) < 400e6)
})

test('通信なしで起動し、記録の保存は共有画面へ渡り、QR とリンクは Web 版の住所になる', async () => {
  const page = await openApp()
  await page.locator('[data-global-menu-button]').click()
  await page.locator('[data-ios-app-links]').waitFor()
  assert.deepEqual(await page.locator('[data-ios-app-links] a').evaluateAll((links) => links.map((link) => [link.textContent, link.href, link.target])), [
    ['プライバシーポリシー', 'https://nanashi8.github.io/study-app/privacy.html', '_blank'],
    ['サポート', 'https://nanashi8.github.io/study-app/support.html', '_blank'],
  ])
  await page.locator('[data-menu-destination="progress"]').first().click()
  await page.locator('[data-progress-code-file-save]').click()
  await page.getByText('保存しました').waitFor()
  const [[write, file], [share, shared]] = await page.evaluate(() => window.nativeCalls)
  assert.deepEqual([write, file.directory, share], ['Filesystem.writeFile', 'CACHE', 'Share.share'])
  assert.match(file.data, /^EQ1-\S+\n$/)
  assert.deepEqual(shared.files, [`file:///cache/${encodeURIComponent(file.path)}`])
  await page.locator('[data-progress-save-others] summary').click()
  assert.equal(await page.getByText('この端末にダウンロード').count(), 0)
  const fonts = await page.evaluate(() => [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family.replaceAll('"', '')))
  assert.ok(fonts.includes('M PLUS Rounded 1c'), 'アプリの中の書体を使っていない')
  await page.context().close()
})

test('自作カードのファイルの書き出し3つも、共有画面へ渡る', async () => {
  const page = await openApp()
  await page.locator('[data-global-menu-button]').click()
  await page.locator('[data-menu-destination="customWords"]').click()
  await page.locator('[data-custom-words-file-open]').click()
  // 書き出せるよう、カードを1枚作る。
  await page.locator('[data-custom-cards-paste-open]').click()
  await page.locator('[data-custom-cards-paste-input]').fill('photosynthesis\t光合成')
  await page.locator('[data-custom-cards-paste-read]').click()
  await page.locator('[data-custom-cards-import-merge]').click()
  const exports = [
    [page.locator('[data-custom-cards-csv-export]'), /CSVで書き出しました/, /\.csv$/],
    [page.locator('[data-custom-cards-csv-sample]'), /見本のCSVを保存しました/, /\.csv$/],
    [page.getByRole('button', { name: 'JSONファイルで保存' }), /個を書き出しました/, /\.json$/],
  ]
  for (const [button, notice, name] of exports) {
    await button.click()
    await page.getByText(notice).waitFor()
    const calls = await page.evaluate(() => window.nativeCalls.splice(0))
    assert.deepEqual(calls.map(([method]) => method), ['Filesystem.writeFile', 'Share.share'])
    assert.match(calls[0][1].path, name)
    assert.ok(calls[0][1].data.length > 20)
  }
  await page.context().close()
})

test('写真の読み取りも、アプリの中だけで動いて元の画面へ戻る', async (t) => {
  const started = Date.now()
  const page = await openApp()
  await page.locator('[data-global-menu-button]').click()
  await page.locator('[data-menu-destination="vocabCamera"]').click()
  await page.locator('input[type=file]:not([capture])').setInputFiles(join(ROOT, 'tests/fixtures/vocab-ocr/word-list.png'))
  await page.getByRole('button', { name: '英単語を読み取る' }).click()
  await page.locator('#ocr-text').waitFor({ timeout: 120_000 })
  assert.match(await page.locator('#ocr-text').inputValue(), /library/)
  t.diagnostic(`${((Date.now() - started) / 1000).toFixed(1)}秒`)
  await page.context().close()
})

test('どの操作でも、外へつながず、画面のエラーも出なかった', () => {
  assert.deepEqual(external, [])
  assert.deepEqual(errors, [])
})
