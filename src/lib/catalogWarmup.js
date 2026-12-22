// 「一覧を確認」を最初に開くときの待ちをなくす（2026-12-22、requests/2026-12-22-catalog-response-regression.json）。
// 一覧の部品は教材の登録表（learningContentCore.js）を使う。起動を軽くするために入口から外した（2026-12-17）ので、
// 最初に一覧を開いたとき、押してから全教材のデータ（社会・理科だけで14.5MB）を読んでいた。
// 社会・理科のデータは社会・理科の一覧だけが読むように分けた（learningContentSubjects.js）。
// さらに、トップページを出したあとの空き時間に小分けで読んでおく。1つずつ間をあけ、途中の操作を長く止めない。
// 読み終える前に一覧を開いたときは、今までどおり画面が自分で読む（同じファイルなので二重には読まない）。
import { loadDeferredData } from './deferredData.js'

// よく使う順。重い社会・理科は最後。
const STEPS = [
  loadDeferredData,
  () => import('../data/vocab.js'),
  () => import('../data/phrases.js'),
  () => import('../screens/VocabDecks.jsx'),
  () => import('../components/NormalLearningRecordList.jsx'),
  // 英単語の暗記・テストに差し込む文章（gzip で約0.8MB。2026-12-22 に準2級〜1級を長い文章にした）。
  () => import('./wordSentences.js'),
  () => import('./wordSentenceGlosses.js'),
  () => import('./learningContentSubjects.js'),
]

// 手のあいたとき。Safari には requestIdleCallback がないので、少し間をあける。
const idle = (env) => new Promise((resolve) => {
  if (typeof env.requestIdleCallback === 'function') env.requestIdleCallback(() => resolve(), { timeout: 3000 })
  else env.setTimeout(resolve, 200)
})

let started = null

/** 一覧の部品とデータを裏で読む。通信量を抑える設定の端末では読まない。失敗しても外へ出さない（開くときに読み直す）。 */
export function warmCatalog(env = globalThis, steps = STEPS) {
  if (env.navigator?.connection?.saveData) return Promise.resolve(false)
  started ??= (async () => {
    try {
      for (const step of steps) {
        await idle(env)
        await step()
      }
      return true
    } catch {
      return false
    }
  })()
  return started
}
