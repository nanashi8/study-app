import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'katex/dist/katex.min.css'
import './index.css'
import App from './App.jsx'
import { startSafeAreaSync } from './lib/safeArea.js'
import { ErrorBoundary } from './components/ErrorBoundary.jsx'
import { StoreReady } from './components/StoreReady.jsx'
import { isChunkLoadError, reloadFresh } from './lib/appRecovery.js'
import { startSessionResume } from './lib/sessionResume.js'
import { startUpdateWatch } from './lib/appUpdate.js'
import { loadDeferredData } from './lib/deferredData.js'
import { warmCatalog } from './lib/catalogWarmup.js'
import { keepRecordsOnDevice } from './lib/progressFile.js'
import { IS_IOS_APP } from './lib/iosApp.js'
import { useStore } from './store/useStore.js'

// 上下のふち（時刻表示・ホームバー）に隠れないよう、実測して余白を合わせる。
startSafeAreaSync()

// 起動そのものに失敗したとき（古いキャッシュで JS が欠けている等）も真っ白にしない。
window.addEventListener('unhandledrejection', (event) => {
  if (isChunkLoadError(event.reason)) reloadFresh()
})

// 更新などで読み込み直したときは、離れる瞬間に開いていた画面の途中へ戻す（lib/sessionResume.js）。
try {
  startSessionResume({ store: useStore })
} catch {
  // 一時保存を使えない端末では、トップから始める。
}

// 新しい版が公開されていないかを自分から確かめ、入口・各アプリのホームにいるときに読み込み直す
// （ほかの教科を開かなくても最新の状態になる。lib/appUpdate.js）。iPhone アプリの更新は App Store が行うので、見張らない。
try {
  if (!IS_IOS_APP) startUpdateWatch({ store: useStore })
} catch {
  // 見張りを始められない端末（sessionStorage が使えないなど）でも、学習はそのまま続ける。
}

const root = document.getElementById('root')

try {
  createRoot(root).render(
    <StrictMode>
      {/* アプリ全体の最後の受け皿。ここまで来た例外も画面として出す。 */}
      <ErrorBoundary>
        {/* 端末に保存した学習の記録を読み戻してから画面を出す。 */}
        <StoreReady>
          <App />
        </StoreReady>
      </ErrorBoundary>
    </StrictMode>,
  )
  // 入口から外した重い処理（文法・社会理科・一覧の確認）を、トップページを出したあと裏で読み始める。
  // ポータル以外の画面はこれを待って開く（App.jsx の lazyScreen）。
  setTimeout(() => {
    keepRecordsOnDevice()
    // 続けて「一覧を確認」の部品とデータも、手のあいたときに小分けで読む（最初の一覧を待たせない）。
    // 画面テスト（開発サーバー）では先読みしない。どの画面テストも、開く画面に関係ない教材のデータ約410ファイル（社会・理科・会話・
    // 数学など）を読み、その1つが変わるたびに全部の画面テストが流れ直していた（2026-12-28、requests/2026-12-28-remaining-slowness.json）。
    // 公開版のビルドでは DEV が false なので、この枝は消えて必ず先読みする。
    const skipWarmup = import.meta.env.DEV && import.meta.env.VITE_SKIP_CATALOG_WARMUP === '1'
    loadDeferredData().catch(() => {}).then(() => (skipWarmup ? null : warmCatalog()))
  }, 0)
} catch (error) {
  console.error('アプリを起動できませんでした', error)
  if (!isChunkLoadError(error) || !reloadFresh()) {
    root.textContent = IS_IOS_APP
      ? 'アプリを起動できませんでした。アプリを閉じて、もう一度開いてください。'
      : 'アプリを起動できませんでした。ページを再読み込みしてください。'
  }
}
