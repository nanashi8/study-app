// 現代文の画面をサーバー描画で全件描くための道具（requests/2026-12-18-gendai-reading-structure.json）。
// ブラウザを開かずに、全23本×4段・読解の要点・一覧を描いて中身を確かめる（画面の崩れは代表だけをブラウザで見る。スキル screen-test）。
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let vite = null
let modules = null

export async function startGendaiSsr() {
  vite = await createServer({
    configFile: false,
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true },
  })
  modules = {
    lesson: await vite.ssrLoadModule('/src/screens/GendaiLesson.jsx'),
    keyPoints: await vite.ssrLoadModule('/src/screens/GendaiKeyPoints.jsx'),
    home: await vite.ssrLoadModule('/src/screens/GendaiHome.jsx'),
    store: await vite.ssrLoadModule('/src/store/useStore.js'),
  }
  return modules
}

export async function stopGendaiSsr() {
  await vite?.close()
}

// サーバー描画では、zustand はストアの今の値ではなく初期値（getInitialState）を読む。初期値を一時的に差し替えて描く。
function withInitialState(patch, run) {
  const initial = modules.store.useStore.getInitialState()
  const saved = Object.fromEntries(Object.keys(patch).map((key) => [key, initial[key]]))
  Object.assign(initial, patch)
  try {
    return run()
  } finally {
    Object.assign(initial, saved)
  }
}

const render = (component, params) => withInitialState({ params }, () => renderToStaticMarkup(React.createElement(component)))

/** 本文の画面の1段（prep・words・svoc・check）。 */
export const renderLesson = (passageId, readingView) => render(modules.lesson.GendaiLessonScreen, { passageId, readingView })
/** 読解の要点のページ。 */
export const renderKeyPoints = (passageId) => render(modules.keyPoints.GendaiKeyPointsScreen, { passageId })
/** 現代文のホーム（コースの一覧）。 */
export const renderHome = (course) => render(modules.home.GendaiHomeScreen, { course })

/** HTML から文字だけを取り出す（タグを消し、実体参照を戻す）。 */
export const textOf = (html) => html
  .replace(/<[^>]+>/gu, '')
  .replace(/&amp;/gu, '&')
  .replace(/&lt;/gu, '<')
  .replace(/&gt;/gu, '>')
  .replace(/&quot;/gu, '"')
  .replace(/&#x27;/gu, "'")

/** 属性の数を数える（例 count(html, 'data-gendai-question=')）。 */
export const count = (html, needle) => html.split(needle).length - 1
