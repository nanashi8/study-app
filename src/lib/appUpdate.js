// 新しい版を自分から確かめて、区切りのよい画面で読み込み直す（2026-12-11）。
//
// 背景：前は、新しい版に気づくのは「まだ読み込んでいない画面のファイルが消えていて、読み込みに失敗したとき」だけだった
// （lib/appRecovery.js）。英語だけを学習している端末は、英語の画面をもう読み込んでいるので失敗せず、ほかの教科を
// 開くまで古い版のままだった。ここでは、ビルドごとの版の番号（version.json。vite.config.js が公開物に入れる）を
// 起動したとき・アプリに戻ってきたとき・通信が戻ったとき・開いたままの一定時間ごとに確かめる。
// 新しい版があっても、学習の途中では読み込み直さない。入口か各アプリのホームにいるとき（来たとき）に、学習の記録の
// 書き込みを待ってから読み込み直し、同じホームへ戻る。
import { APP_HOMES } from './appHome.js'

// このアプリ本体の版の番号（ビルドで埋める。開発サーバー・テストでは 'dev' で、確かめない）。
export const APP_VERSION = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : 'dev'
export const VERSION_FILE = 'version.json'
// 開いたままのとき、確かめる間隔。
export const CHECK_EVERY_MS = 15 * 60 * 1000
// 続けて確かめない間隔（戻ってきた合図が続いても、1分に1回まで）。
export const CHECK_MIN_GAP_MS = 60 * 1000
// 同じ版へ読み込み直したのに古いままだったとき（配る側の反映待ち）、次に読み込み直すまでの間隔。
export const RETRY_SAME_VERSION_MS = 10 * 60 * 1000
// 読み込み直す前に、学習の記録の書き込みを待つ上限。
export const SETTLE_TIMEOUT_MS = 3000
const RESUME_KEY = 'sa-update-resume'
const TRIED_KEY = 'sa-update-tried'

// 区切りのよい画面：入口と、各アプリのホーム。学習の途中の状態を持たず、画面の名前だけで開き直せる。
export const SAFE_SCREENS = Object.freeze(['portal', 'home', ...APP_HOMES.map((home) => home.screen)].filter((screen, index, all) => all.indexOf(screen) === index))
export const isSafeScreen = (screen) => SAFE_SCREENS.includes(screen)

/** 公開されている版の番号を読む。読めなければ null（通信なし・404・中身が壊れている。学習は止めない）。 */
export async function fetchPublishedVersion({ fetchImpl = globalThis.fetch, base = './', now = Date.now() } = {}) {
  try {
    const response = await fetchImpl(`${base}${VERSION_FILE}?t=${now}`, { cache: 'no-store' })
    if (!response?.ok) return null
    const data = await response.json()
    return typeof data?.version === 'string' && data.version ? data.version : null
  } catch {
    return null
  }
}

const readJson = (storage, key) => {
  try {
    return JSON.parse(storage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

/**
 * 版の見張りを作る。
 *   current        このアプリ本体の版
 *   fetchVersion   公開されている版を返す関数（読めなければ null）
 *   getScreen      いまの画面の名前
 *   settle         学習の記録の書き込みが終わるのを待つ関数
 *   reload         読み込み直す関数
 *   storage        sessionStorage（読み込み直しの控え）
 */
export function createUpdateWatch({ current = APP_VERSION, fetchVersion = fetchPublishedVersion, getScreen, settle = async () => {}, reload, storage, now = () => Date.now() }) {
  let latest = null
  let lastCheckedAt = -Infinity
  let checking = null
  let applying = false

  const pending = () => Boolean(latest) && latest !== current

  // 同じ版へ読み込み直したばかりなら、くり返さない（配る側がまだ古い版を返している）。
  const triedRecently = () => {
    const tried = readJson(storage, TRIED_KEY)
    return tried?.version === latest && now() - tried.at < RETRY_SAME_VERSION_MS
  }

  async function applyIfSafe() {
    if (applying || !pending() || current === 'dev') return false
    const screen = getScreen()
    if (!isSafeScreen(screen) || triedRecently()) return false
    applying = true
    try {
      // 記録の書き込みを待つ（終わらなくても、上限で進む。書き込みはページを離れるときにも流れる）。
      await Promise.race([Promise.resolve(settle()).catch(() => {}), new Promise((resolve) => setTimeout(resolve, SETTLE_TIMEOUT_MS))])
      // 待つ間に学習へ進んでいたら、読み込み直さない。
      if (getScreen() !== screen) return false
      try {
        storage.setItem(TRIED_KEY, JSON.stringify({ version: latest, at: now() }))
        storage.setItem(RESUME_KEY, screen)
      } catch {
        // 控えを書けない端末（プライベートモードなど）は、くり返しを止められないので読み込み直さない。
        return false
      }
      reload()
      return true
    } finally {
      applying = false
    }
  }

  async function check({ force = false } = {}) {
    if (current === 'dev') return false
    if (!force && now() - lastCheckedAt < CHECK_MIN_GAP_MS) return applyIfSafe()
    if (checking) return checking
    lastCheckedAt = now()
    checking = (async () => {
      try {
        const published = await fetchVersion()
        if (published) latest = published
        return await applyIfSafe()
      } finally {
        checking = null
      }
    })()
    return checking
  }

  return { check, applyIfSafe, pending, latest: () => latest }
}

/** 読み込み直す前にいたホーム（なければ null）。読んだら消す。 */
export function takeResumeScreen(storage) {
  try {
    const screen = storage.getItem(RESUME_KEY)
    storage.removeItem(RESUME_KEY)
    return isSafeScreen(screen) ? screen : null
  } catch {
    return null
  }
}

/**
 * アプリにつなぐ：起動したとき・戻ってきたとき・通信が戻ったとき・一定時間ごとに確かめ、画面が変わるたびに
 * 「区切りのよい画面に来たか」を見る。返り値は止める関数。
 */
export function startUpdateWatch({ store, env = globalThis, ...options }) {
  const { document, location, sessionStorage: storage } = env
  // 読み込み直す前にいたホームへ戻す。
  const resume = takeResumeScreen(storage)
  if (resume && resume !== 'portal') store.getState().goHomeScreen(resume)
  const watch = createUpdateWatch({
    getScreen: () => store.getState().screen,
    settle: () => store.persist?.getOptions?.().storage?.settled?.(),
    reload: () => location.replace(`${location.pathname}?r=${Date.now()}${location.hash}`),
    storage,
    ...options,
  })
  const visible = () => document.visibilityState !== 'hidden'
  const onVisible = () => {
    if (visible()) watch.check()
  }
  const onOnline = () => watch.check()
  let screen = store.getState().screen
  const unsubscribe = store.subscribe((state) => {
    if (state.screen === screen) return
    screen = state.screen
    // 画面を変えた処理（途中でやめたテストの記録など）が済んでから見る。
    setTimeout(() => watch.applyIfSafe(), 0)
  })
  document.addEventListener('visibilitychange', onVisible)
  env.addEventListener('pageshow', onVisible)
  env.addEventListener('online', onOnline)
  const timer = env.setInterval(() => {
    if (visible()) watch.check()
  }, CHECK_EVERY_MS)
  watch.check({ force: true })
  return () => {
    unsubscribe()
    document.removeEventListener('visibilitychange', onVisible)
    env.removeEventListener('pageshow', onVisible)
    env.removeEventListener('online', onOnline)
    env.clearInterval(timer)
  }
}
