// 社会・理科の画面を 375px の Chromium で開く道具（文で書く問題・語句を書くテストの画面テストで使う）。
// 開発サーバーを空いた口で立て、外への通信（本番の Firebase・フォント）は止める。
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.on('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

export async function startSubjectScreens({ width = 375, height = 740, cacheDir = 'node_modules/.vite-subject-write-test' } = {}) {
  const port = await freePort()
  const vite = await createServer({
    root: ROOT,
    logLevel: 'silent',
    cacheDir,
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port, host: '127.0.0.1', strictPort: true, hmr: false, watch: null },
  })
  await vite.listen()
  const base = `http://127.0.0.1:${port}/`
  const browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort())
  const page = await context.newPage()
  await page.goto(base)
  await page.waitForSelector('.study-app-content', { timeout: 60_000 })
  await page.evaluate(async () => {
    const moduleUrl = (path) => performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .find((name) => new URL(name).pathname === path)
    const { useStore } = await import(moduleUrl('/src/store/useStore.js'))
    // 正解で自動で次へ進むと答え合わせの中身を読めないので、確かめる間は止める。
    useStore.getState().setContentSetting(null, 'autoAdvanceCorrect', false)
    window.__subjectTest = { store: useStore }
  })

  const settle = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const open = async (screen, params = {}) => {
    await page.evaluate(([name, screenParams]) => {
      const state = window.__subjectTest.store.getState()
      state.closeSpeechSettings()
      state.navigate(name, screenParams)
    }, [screen, params])
    await page.waitForFunction((name) => {
      const main = document.querySelector('.study-app-content')
      return window.__subjectTest?.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中') && !main.querySelector('[data-record-list-loading]')
    }, screen, { timeout: 30_000 })
    await settle()
  }
  // 横にはみ出す要素（横に送る欄の中は除く）。
  const overflow = (label) => page.evaluate((where) => {
    const limit = window.innerWidth
    const found = []
    if (document.documentElement.scrollWidth > limit + 1) found.push(`${where}: ページが横にはみ出す`)
    const main = document.querySelector('.study-app-content')
    const inScroller = (element) => {
      for (let node = element.parentElement; node && node !== main; node = node.parentElement) {
        if (['auto', 'scroll', 'hidden', 'clip'].includes(getComputedStyle(node).overflowX)) return true
      }
      return false
    }
    for (const element of main.querySelectorAll('*')) {
      const rect = element.getBoundingClientRect()
      if (!rect.width || !rect.height) continue
      if ((rect.right > limit + 1 || rect.left < -1) && !inScroller(element)) found.push(`${where}: <${element.tagName.toLowerCase()}> が横にはみ出す`)
    }
    return found.slice(0, 3)
  }, label)
  const close = async () => {
    await browser.close()
    await vite.close()
  }
  return { page, open, settle, overflow, close }
}
