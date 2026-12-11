// 新しい版を自分から確かめて、区切りのよい画面で読み込み直す（src/lib/appUpdate.js。2026-12-11）。
// 前は、まだ読み込んでいない画面（ほかの教科）を開いて読み込みに失敗するまで、古い版のままだった。
// 本番ビルドの版の番号と、ビルドした画面での読み込み直しは tests/vocab-ocr-build.test.mjs が確かめる。
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { APP_HOMES } from '../src/lib/appHome.js'
import {
  APP_VERSION, CHECK_EVERY_MS, CHECK_MIN_GAP_MS, createUpdateWatch, fetchPublishedVersion, isSafeScreen, RETRY_SAME_VERSION_MS,
  SAFE_SCREENS, startUpdateWatch, takeResumeScreen, VERSION_FILE,
} from '../src/lib/appUpdate.js'

const memoryStorage = () => {
  const map = new Map()
  return { getItem: (key) => (map.has(key) ? map.get(key) : null), setItem: (key, value) => map.set(key, String(value)), removeItem: (key) => map.delete(key), map }
}
// App.jsx の画面の表（SCREENS）の名前の全部。
const appSource = readFileSync('src/App.jsx', 'utf8')
const SCREEN_NAMES = [...appSource.slice(appSource.indexOf('const SCREENS = {'), appSource.indexOf('\n}\n', appSource.indexOf('const SCREENS = {'))).matchAll(/^\s+([A-Za-z]+): [A-Za-z]+Screen,$/gm)].map((match) => match[1])

function makeWatch({ current = 'v1', published = 'v2', screen = 'vocabStudy' } = {}) {
  const state = { screen, published, reloads: 0, fetches: 0, settled: 0, time: 1_000_000 }
  const storage = memoryStorage()
  const watch = createUpdateWatch({
    current,
    fetchVersion: async () => {
      state.fetches += 1
      return state.published
    },
    getScreen: () => state.screen,
    settle: async () => { state.settled += 1 },
    reload: () => { state.reloads += 1 },
    storage,
    now: () => state.time,
  })
  return { watch, state, storage }
}

test('区切りのよい画面は、入口と全アプリのホームだけ。学習の画面では読み込み直さない', () => {
  assert.ok(SCREEN_NAMES.length >= 100, `画面の表を読めていない（${SCREEN_NAMES.length}）`)
  assert.deepEqual([...SAFE_SCREENS].sort(), ['portal', ...new Set(APP_HOMES.map((home) => home.screen))].sort())
  assert.ok(isSafeScreen('home'), '英語アプリのホーム')
  // ホームはどれも画面の表にある（名前の打ちまちがいがない）。
  for (const screen of SAFE_SCREENS) assert.ok(SCREEN_NAMES.includes(screen), screen)
  // ホームでない全画面（暗記・テスト・一覧・読解など）は対象外。
  const others = SCREEN_NAMES.filter((screen) => !SAFE_SCREENS.includes(screen))
  assert.equal(others.length, SCREEN_NAMES.length - SAFE_SCREENS.length)
  for (const screen of others) assert.equal(isSafeScreen(screen), false, screen)
  for (const screen of ['vocabStudy', 'vocabQuiz', 'reader', 'mathSolve', 'socialPractice', 'sessionResult']) assert.ok(others.includes(screen), screen)
})

test('英語を学習している途中に新しい版が出たら：その場では読み込み直さず、英語のホームへ戻ったときに読み込み直して同じホームへ戻る', async () => {
  const { watch, state, storage } = makeWatch({ screen: 'vocabStudy' })
  assert.equal(await watch.check({ force: true }), false)
  assert.equal(watch.pending(), true, 'ほかの教科を開かなくても、新しい版に気づく')
  assert.equal(state.reloads, 0, '学習の途中で読み込み直した')
  // 学習を終えて英語のホームへ。
  state.screen = 'home'
  assert.equal(await watch.applyIfSafe(), true)
  assert.equal(state.reloads, 1)
  assert.equal(state.settled, 1, '学習の記録の書き込みを待たずに読み込み直した')
  assert.equal(takeResumeScreen(storage), 'home')
  assert.equal(takeResumeScreen(storage), null, '戻る先の控えは1回で消える')
})

test('ホームにいるときに新しい版が出たら、確かめたその場で読み込み直す。同じ版なら何もしない', async () => {
  const same = makeWatch({ current: 'v1', published: 'v1', screen: 'portal' })
  assert.equal(await same.watch.check({ force: true }), false)
  assert.equal(same.state.reloads, 0)
  const newer = makeWatch({ screen: 'socialHome' })
  assert.equal(await newer.watch.check({ force: true }), true)
  assert.equal(newer.state.reloads, 1)
})

test('記録の書き込みを待つ間に学習へ進んだら、読み込み直さない', async () => {
  const { watch, state } = makeWatch({ screen: 'home' })
  let release
  const slow = createUpdateWatch({
    current: 'v1',
    fetchVersion: async () => 'v2',
    getScreen: () => state.screen,
    settle: () => new Promise((resolve) => { release = resolve }),
    reload: () => { state.reloads += 1 },
    storage: memoryStorage(),
    now: () => state.time,
  })
  const applying = slow.check({ force: true })
  await new Promise((resolve) => setTimeout(resolve, 10))
  state.screen = 'vocabStudy'
  release()
  assert.equal(await applying, false)
  assert.equal(state.reloads, 0)
  assert.ok(watch)
})

test('同じ版への読み込み直しをくり返さない（配る側がまだ古い版を返しているとき）。時間をおくか、さらに新しい版なら読み込み直す', async () => {
  const { watch, state, storage } = makeWatch({ screen: 'portal' })
  assert.equal(await watch.check({ force: true }), true)
  // 読み込み直したのに、アプリ本体は古いまま（同じ控えを持つ新しいページ）。
  const again = createUpdateWatch({ current: 'v1', fetchVersion: async () => state.published, getScreen: () => 'portal', reload: () => { state.reloads += 1 }, storage, now: () => state.time })
  assert.equal(await again.check({ force: true }), false)
  assert.equal(state.reloads, 1, '同じ版へ続けて読み込み直した')
  state.time += RETRY_SAME_VERSION_MS + 1
  assert.equal(await again.check({ force: true }), true)
  assert.equal(state.reloads, 2)
  // さらに新しい版は、すぐ読み込み直す。
  state.published = 'v3'
  assert.equal(await again.check({ force: true }), true)
  assert.equal(state.reloads, 3)
})

test('控えを書けない端末では読み込み直さない（くり返しを止められない）。開発版（dev）は確かめない', async () => {
  const state = { reloads: 0, fetches: 0 }
  const broken = { getItem: () => null, setItem: () => { throw new Error('quota') }, removeItem: () => {} }
  const watch = createUpdateWatch({ current: 'v1', fetchVersion: async () => 'v2', getScreen: () => 'portal', reload: () => { state.reloads += 1 }, storage: broken })
  assert.equal(await watch.check({ force: true }), false)
  assert.equal(state.reloads, 0)
  const dev = createUpdateWatch({ current: 'dev', fetchVersion: async () => { state.fetches += 1; return 'v2' }, getScreen: () => 'portal', reload: () => { state.reloads += 1 }, storage: memoryStorage() })
  assert.equal(await dev.check({ force: true }), false)
  assert.equal(state.fetches, 0)
  assert.equal(APP_VERSION, 'dev', 'テスト・開発サーバーでは版は dev')
})

test('公開されている版の読み方：読めないとき（通信の失敗・404・壊れた中身・番号なし）は null で、例外を出さない', async () => {
  const calls = []
  const ok = await fetchPublishedVersion({ fetchImpl: async (url, options) => { calls.push([url, options]); return { ok: true, json: async () => ({ version: 'abc' }) } }, now: 42 })
  assert.equal(ok, 'abc')
  // 端末や途中の控えを使わない。
  assert.deepEqual(calls[0], [`./${VERSION_FILE}?t=42`, { cache: 'no-store' }])
  const failures = [
    async () => { throw new TypeError('Failed to fetch') },
    async () => ({ ok: false, status: 404, json: async () => ({}) }),
    async () => ({ ok: true, json: async () => { throw new SyntaxError('Unexpected token <') } }),
    async () => ({ ok: true, json: async () => ({}) }),
    async () => ({ ok: true, json: async () => ({ version: 7 }) }),
    async () => ({ ok: true, json: async () => null }),
  ]
  for (const fetchImpl of failures) assert.equal(await fetchPublishedVersion({ fetchImpl }), null)
  // 読めなかったときは、前に知った版のまま（学習は止めない）。
  const { watch, state } = makeWatch({ screen: 'vocabStudy' })
  state.published = null
  assert.equal(await watch.check({ force: true }), false)
  assert.equal(watch.pending(), false)
})

function fakeEnv(screen = 'vocabStudy') {
  const listeners = { document: {}, window: {} }
  const state = { screen, subscribers: [], replaced: [], homes: [], interval: null }
  const env = {
    document: {
      visibilityState: 'visible',
      addEventListener: (name, fn) => { listeners.document[name] = fn },
      removeEventListener: (name) => { delete listeners.document[name] },
    },
    location: { pathname: '/study-app/', hash: '', replace: (url) => state.replaced.push(url) },
    sessionStorage: memoryStorage(),
    addEventListener: (name, fn) => { listeners.window[name] = fn },
    removeEventListener: (name) => { delete listeners.window[name] },
    setInterval: (fn, ms) => { state.interval = { fn, ms }; return 1 },
    clearInterval: () => { state.interval = null },
  }
  const store = {
    getState: () => ({ screen: state.screen, goHomeScreen: (next) => { state.homes.push(next); state.screen = next } }),
    subscribe: (fn) => { state.subscribers.push(fn); return () => { state.subscribers = [] } },
    persist: { getOptions: () => ({ storage: { settled: async () => {} } }) },
  }
  const go = (next) => {
    state.screen = next
    state.subscribers.forEach((fn) => fn({ screen: next }))
  }
  return { env, store, state, listeners, go }
}
const tick = () => new Promise((resolve) => setTimeout(resolve, 20))

test('確かめるきっかけは4つ：起動したとき・アプリに戻ってきたとき・通信が戻ったとき・開いたままの一定時間ごと（続けては確かめない）', async () => {
  const { env, store, state, listeners } = fakeEnv('vocabStudy')
  let fetches = 0
  let time = 5_000_000
  const stop = startUpdateWatch({ store, env, current: 'v1', fetchVersion: async () => { fetches += 1; return 'v1' }, now: () => time })
  await tick()
  assert.equal(fetches, 1, '起動したとき')
  // 続けて来た合図では確かめない。
  listeners.document.visibilitychange()
  await tick()
  assert.equal(fetches, 1)
  time += CHECK_MIN_GAP_MS + 1
  listeners.document.visibilitychange()
  await tick()
  assert.equal(fetches, 2, 'アプリに戻ってきたとき')
  time += CHECK_MIN_GAP_MS + 1
  listeners.window.pageshow()
  await tick()
  assert.equal(fetches, 3, '前のページから戻って表示されたとき')
  time += CHECK_MIN_GAP_MS + 1
  listeners.window.online()
  await tick()
  assert.equal(fetches, 4, '通信が戻ったとき')
  assert.equal(state.interval.ms, CHECK_EVERY_MS)
  time += CHECK_EVERY_MS
  state.interval.fn()
  await tick()
  assert.equal(fetches, 5, '開いたままの一定時間ごと')
  // 裏にいる間は確かめない。
  env.document.visibilityState = 'hidden'
  time += CHECK_EVERY_MS
  state.interval.fn()
  listeners.document.visibilitychange()
  await tick()
  assert.equal(fetches, 5)
  stop()
  assert.deepEqual([Object.keys(listeners.document), Object.keys(listeners.window), state.interval], [[], [], null], '止めたあとに合図が残った')
})

test('アプリにつなぐと：学習の途中で見つけた新しい版は、ホームへ来たときに読み込み直し、読み込み直したあとは同じホームを開く', async () => {
  const { env, store, state, go } = fakeEnv('vocabStudy')
  startUpdateWatch({ store, env, current: 'v1', fetchVersion: async () => 'v2' })
  await tick()
  assert.deepEqual(state.replaced, [], '学習の途中で読み込み直した')
  go('vocabDecks')
  await tick()
  assert.deepEqual(state.replaced, [])
  go('home')
  await tick()
  assert.equal(state.replaced.length, 1)
  assert.match(state.replaced[0], /^\/study-app\/\?r=\d+$/)
  // 読み込み直したあとのページ（同じ sessionStorage）は、英語のホームから始まる。
  const next = fakeEnv('portal')
  next.env.sessionStorage = env.sessionStorage
  startUpdateWatch({ store: next.store, env: next.env, current: 'v2', fetchVersion: async () => 'v2' })
  await tick()
  assert.deepEqual(next.state.homes, ['home'])
  assert.deepEqual(next.state.replaced, [])
})

test('起動の入口が見張りを始め、ビルドが版の番号を公開物とアプリ本体の両方に入れる', () => {
  const main = readFileSync('src/main.jsx', 'utf8')
  assert.match(main, /startUpdateWatch\(\{ store: useStore \}\)/)
  const config = readFileSync('vite.config.js', 'utf8')
  assert.match(config, /this\.emitFile\(\{ type: 'asset', fileName: 'version\.json', source: `\$\{JSON\.stringify\(\{ version: APP_VERSION \}\)\}\\n` \}\)/)
  assert.match(config, /define: \{ __APP_VERSION__: JSON\.stringify\(command === 'build' \? APP_VERSION : 'dev'\) \}/)
  assert.match(config, /plugins: \[[^\]]*appVersion\(\)\]/)
})
