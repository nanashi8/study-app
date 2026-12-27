// 更新などの読み込み直しで中断されても、開いていた画面の途中から続けられる（src/lib/sessionResume.js。2026-12-27）。
// 依頼 requests/2026-12-27-resume-after-update.json の place-all-reloads・session-progress-all。
// 画面を開いて答え、読み込み直して確かめるのは tests/resume-after-update-browser.test.mjs。
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { IN_PROGRESS_SCREENS } from '../src/lib/navigationPolicy.js'
import {
  clearItemLookup, decodeValue, discardResumedSession, encodeValue, isReloadedPage, keepSessionValue, packQuizSession, RESUME_KEY, recordsAtStart,
  recordsBefore, resumedSessionValue, reviveQuizSession, saveResume, setItemLookup, settleResumedSession, startSessionResume, writeSessionValue,
} from '../src/lib/sessionResume.js'

const read = (path) => readFileSync(path, 'utf8')
const sources = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (
  entry.isDirectory() ? sources(join(dir, entry.name)) : /\.jsx?$/.test(entry.name) ? [join(dir, entry.name)] : []
))
// App.jsx の画面の表（SCREENS）：画面の名前 → 部品のファイル。
const app = read('src/App.jsx')
const table = app.slice(app.indexOf('const SCREENS = {'), app.indexOf('\n}\n', app.indexOf('const SCREENS = {')))
const COMPONENTS = new Map([...table.matchAll(/^\s+([A-Za-z]+): ([A-Za-z]+)Screen,$/gm)].map(([, screen, name]) => [screen, name]))

const memoryStorage = ({ limit = Infinity } = {}) => {
  const map = new Map()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      if (String(value).length > limit) throw new Error('quota')
      map.set(key, String(value))
    },
    removeItem: (key) => map.delete(key),
  }
}
const makeStore = (state) => {
  const listeners = new Set()
  let current = { screen: 'portal', params: {}, stack: [], quizSession: null, ...state }
  return {
    getState: () => current,
    setState: (patch) => { current = { ...current, ...patch }; listeners.forEach((fn) => fn(current)) },
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn) },
  }
}
// 1つのページ。leave() で、離れるときの合図（pagehide）を出す。
const openPage = (store, sessionStorage, { search = '?r=1', type = 'navigate' } = {}) => {
  const handlers = {}
  const document = { visibilityState: 'visible', addEventListener: (name, fn) => { handlers[name] = fn }, removeEventListener: (name) => { delete handlers[name] } }
  const env = {
    document,
    sessionStorage,
    location: { search },
    performance: { getEntriesByType: () => [{ type }] },
    addEventListener: (name, fn) => { handlers[name] = fn },
    removeEventListener: (name) => { delete handlers[name] },
  }
  const stop = startSessionResume({ store, env })
  return {
    leave: () => { handlers.pagehide(); stop() },
    hide: () => { document.visibilityState = 'hidden'; handlers.visibilitychange() },
    stop,
  }
}

test('読み込み直しの経路は全部、続きから開けるページ（URL に r= がつく）を開く', () => {
  const found = [...sources('src'), 'index.html'].flatMap((file) => (
    [...read(file).matchAll(/location\.(?:replace|reload|assign)\(.*|location\.href\s*=[^=].*/g)].map(([text]) => ({ file, text }))
  )).filter(({ file, text }) => !/\/ocrPage(?:Bridge)?\.js$/.test(file)) // 写真の読み取りのページとの行き来は、自分で元の画面へ戻る
  // 新しい版の確認・消えた部品の取り直し（自動・ボタン）・起動しないときの取り直し。
  assert.deepEqual([...new Set(found.map(({ file }) => file))].sort(), ['index.html', 'src/lib/appRecovery.js', 'src/lib/appUpdate.js'])
  assert.equal(found.length, 4, JSON.stringify(found))
  for (const { file, text } of found) assert.match(text, /\?r=/, `${file}: ${text}`)
  assert.equal(isReloadedPage({ location: { search: '?r=1798364869640' } }), true)
  // 端末が捨てたページの開き直し・利用者の再読み込み。
  assert.equal(isReloadedPage({ location: { search: '' }, performance: { getEntriesByType: () => [{ type: 'reload' }] } }), true)
  assert.equal(isReloadedPage({ location: { search: '' }, performance: { getEntriesByType: () => [{ type: 'navigate' }] } }), false)
  // 本体の入口は、更新の見張りより先に続きを読み戻す。
  const main = read('src/main.jsx')
  assert.ok(main.indexOf('startSessionResume({ store: useStore })') > 0)
  assert.ok(main.indexOf('startSessionResume({ store: useStore })') < main.indexOf('startUpdateWatch({ store: useStore })'))
})

test('全画面：離れる瞬間に開いていた画面・範囲・戻る履歴へ戻る', () => {
  assert.ok(COMPONENTS.size >= 100, `画面の表を読めていない（${COMPONENTS.size}）`)
  for (const screen of COMPONENTS.keys()) {
    const place = {
      screen,
      params: { ids: ['a', 'b'], source: { type: 'level', levelId: '3' }, note: undefined, returnTo: { screen: 'home', params: {} } },
      stack: [{ screen: 'portal', params: {} }, { screen: 'home', params: { tab: 'x' } }],
    }
    const storage = memoryStorage()
    // 読み込み直しを頼んだときはホームにいて、届くまでの間にこの画面へ進んだ。
    const before = makeStore({ screen: 'home' })
    const page = openPage(before, storage, { search: '' })
    before.setState(place)
    page.leave()
    const after = makeStore()
    openPage(after, storage).stop()
    const { params, stack } = after.getState()
    assert.deepEqual({ screen: after.getState().screen, params, stack }, place, screen)
    assert.equal(storage.getItem(RESUME_KEY), null, '控えは1回で消える')
  }
  discardResumedSession()
})

test('ふつうに開いたときは入口から始まり、前の控えを使わない', () => {
  const storage = memoryStorage()
  openPage(makeStore({ screen: 'vocabStudy' }), storage).leave()
  const after = makeStore()
  openPage(after, storage, { search: '', type: 'navigate' }).stop()
  assert.equal(after.getState().screen, 'portal')
})

test('裏へ回ったとき（端末がページを捨てることがある）にも控え、壊れた控えでは入口から始まる', () => {
  const storage = memoryStorage()
  openPage(makeStore({ screen: 'grammarQuiz' }), storage).hide()
  assert.equal(JSON.parse(storage.getItem(RESUME_KEY)).screen, 'grammarQuiz')
  for (const broken of ['{', 'null', '{"format":0,"screen":"home"}', '{"format":1}', '{"format":1,"screen":3}']) {
    storage.setItem(RESUME_KEY, broken)
    const store = makeStore()
    openPage(store, storage).stop()
    assert.equal(store.getState().screen, 'portal', broken)
  }
})

test('途中の状態の書き方：JSON にない値も教材の項目も、同じ値で戻る', () => {
  const items = new Map([['w1', { id: 'w1', word: 'cat' }], ['w2', { id: 'w2', word: 'dog' }]])
  const lookup = (id) => items.get(id)
  const value = {
    deck: [items.get('w1'), items.get('w2')], none: undefined, empty: null, endless: Infinity,
    used: new Set(['a', 2]), map: new Map([[1, { x: undefined }]]), made: { id: 'w1', word: '別に作った項目' },
  }
  const written = JSON.parse(JSON.stringify(encodeValue(value, lookup)))
  assert.deepEqual(written.deck, [{ $: 'item', v: 'w1' }, { $: 'item', v: 'w2' }])
  const back = decodeValue(written, lookup)
  assert.deepEqual(back, value)
  assert.equal(back.deck[0], items.get('w1'), '教材の項目は、いまの教材から引く')
  assert.throws(() => encodeValue({ run: () => {} }))
  assert.throws(() => decodeValue(written, () => undefined), '新しい版で消えた項目')
})

test('途中の状態：1つでも読めなければ全部使わず、開き終えたら捨てる', () => {
  const items = new Map([['w1', { id: 'w1' }]])
  const lookup = (id) => items.get(id)
  const leaveWith = (storage) => {
    setItemLookup(lookup)
    const store = makeStore({ screen: 'vocabStudy' })
    const page = openPage(store, storage)
    const releases = [keepSessionValue('deck', () => writeSessionValue([items.get('w1')])), keepSessionValue('i', () => writeSessionValue(4))]
    page.leave()
    releases.forEach((release) => release())
    clearItemLookup(lookup)
  }
  const storage = memoryStorage()
  leaveWith(storage)
  let page = openPage(makeStore(), storage)
  setItemLookup(lookup)
  assert.equal(resumedSessionValue('i').value, 4)
  assert.equal(resumedSessionValue('deck').value[0], items.get('w1'))
  assert.equal(resumedSessionValue('ほか'), undefined)
  settleResumedSession()
  assert.equal(resumedSessionValue('i'), undefined)
  page.stop()

  leaveWith(storage)
  page = openPage(makeStore(), storage)
  setItemLookup(() => undefined)
  assert.equal(resumedSessionValue('i'), undefined, '並びが読めないのに、番号だけ使った')
  page.stop()

  // 開き終える前に別の画面へ移ったら、その画面では使わない。
  leaveWith(storage)
  const store = makeStore()
  page = openPage(store, storage)
  store.setState({ screen: 'vocabQuiz', stack: [] })
  assert.equal(discardResumedSession(), false)
  page.stop()
})

test('控えが入りきらないときは、途中の状態、戻る履歴の順にあきらめ、開いていた画面は残す', () => {
  const store = makeStore({ screen: 'vocabStudy', params: { size: 10 }, stack: [{ screen: 'home', params: { long: 'x'.repeat(1000) } }] })
  const release = keepSessionValue('deck', () => 'y'.repeat(5000))
  const saved = (limit) => {
    const storage = memoryStorage({ limit })
    saveResume(store, storage)
    return JSON.parse(storage.getItem(RESUME_KEY))
  }
  assert.equal(saved(Infinity).session.values.deck.length, 5000)
  assert.deepEqual([saved(3000).session, saved(3000).stack.length], [undefined, 1])
  assert.deepEqual([saved(500).screen, saved(500).params, saved(500).stack], ['vocabStudy', { size: 10 }, []])
  assert.equal(saved(10), null)
  release()
})

test('始めたときの記録は差分だけを書いて元に戻し、辞書を開く間の退避は項目を id で書く', () => {
  const start = { a: { box: 1 }, b: { box: 2 } }
  const now = { a: { box: 3 }, b: start.b, c: { box: 1 } }
  const before = recordsBefore(start, now)
  assert.deepEqual(before, { a: { box: 1 }, c: null })
  assert.deepEqual(recordsAtStart(now, before), start)
  const items = new Map([['w1', { id: 'w1' }]])
  const session = { key: 'k', deck: [items.get('w1')], i: 0 }
  const packed = packQuizSession(session)
  assert.deepEqual(packed, { key: 'k', i: 0, itemIds: { deck: ['w1'] } })
  assert.deepEqual(reviveQuizSession(packed, (id) => items.get(id)), session)
  assert.equal(reviveQuizSession(packed, () => undefined), null)
  assert.equal(reviveQuizSession(session, () => undefined), session)
})

// ── 途中の状態を持つ画面 ──────────────────────────────
// 預けない状態と、その理由。ここにない useState を足したら、useSessionState にするか、理由を書いて足す。
const NOT_KEPT = {
  poolSize: '教材の在庫の数。開くたびに数える',
  restore: '辞書から戻ったときの退避の読み取り。1回だけ使う',
  initialState: '始めの並び（同じ種から同じ並びになる）',
  initial: '始めの値の計算',
  rounds: '設定の値',
  autoAdvanceSignal: '正解後に自動で進む合図。読み込み直したら進まずに待つ',
  pending: '自動で進む合図の待ち・読み込むファイルの確認の窓',
  arrival: 'その問題へ来た時点で答えてあったか。開き直したときに決め直す',
  shake: '打ちまちがいの揺れ',
  open: '開閉だけ',
  more: '開閉だけ',
  shown: '開閉だけ（結果の一覧の件数）',
  glosses: '読み込んだ意味の表',
  meaning: '押して見る意味',
  thinking: '押して見るヒント',
  view: '問題文の見え方の切り替え',
  evidenceTarget: '根拠の文へ動かす合図',
  playbackStatus: '読み上げの状態',
  playing: '読み上げの状態',
  activeSegment: '読み上げの状態',
  playsUsed: '放送の回数。開くと自動でもう一度流すので数え直す',
  practicePlays: '放送の回数。開くと自動でもう一度流すので数え直す',
  normalPlays: '放送の回数。開くと自動でもう一度流すので数え直す',
  slowPlays: '放送の回数。開くと自動でもう一度流すので数え直す',
  showTranscript: '開閉だけ',
  sectionIndex: '章の番号は画面が自分で sessionStorage に持つ',
  sheet: '一覧の上に開く欄', editSheet: '一覧の上に開く欄', query: '一覧の検索', editing: '一覧の編集の選択', selectedKeys: '一覧の編集の選択',
  confirmDelete: '確認の窓', notice: '知らせの一行', fileNotice: '知らせの一行', error: '知らせの一行', saved: '知らせの一行',
}
const usesResume = (code) => /useSession(?:State|Ref|Memo)\(|useIndexedSessionState\(/.test(code)
const stateName = /const \[(\w+)[^\]]*\] = useState\(/g

test('途中の状態を持つ全画面が、続きから再開する部品を使う', () => {
  const missing = [...IN_PROGRESS_SCREENS].filter((screen) => {
    const file = COMPONENTS.get(screen)
    assert.ok(file, `${screen} が画面の表にない`)
    const path = [...app.matchAll(/(\w+)Screen = \w+\(\(\) => import\('\.\/screens\/(\w+)\.jsx'\)/g)].find(([, name]) => name === file)?.[2] ?? file
    return !usesResume(read(`src/screens/${path}.jsx`))
  })
  assert.deepEqual(missing, [])
})

test('その画面と部品で、預けていない状態は全部、預けない理由が決まっている', () => {
  const files = [...sources('src/screens'), ...sources('src/components')].filter((file) => usesResume(read(file)))
  assert.ok(files.length >= 45, String(files.length))
  const used = new Set()
  const unknown = files.flatMap((file) => [...read(file).matchAll(stateName)].flatMap(([, name]) => {
    used.add(name)
    return Object.hasOwn(NOT_KEPT, name) ? [] : [`${file}: ${name}`]
  }))
  assert.deepEqual(unknown, [])
  assert.deepEqual(Object.keys(NOT_KEPT).filter((name) => !used.has(name)), [], '使われていない理由')
})

test('預ける名前は、1つの画面の中で重ならない', () => {
  // 問題ごとの答え（useIndexedSessionState）は、名前を渡さなければ answers。
  const names = (file) => [
    ...[...read(file).matchAll(/useSession(?:State|Ref|Memo)\('([^']+)'/g)].map(([, name]) => name),
    ...[...read(file).matchAll(/= useIndexedSessionState\((.*)\)$/gm)].map(([, args]) => args.match(/, '(\w+)'$/)?.[1] ?? 'answers'),
  ]
  const repeated = [...sources('src/screens'), ...sources('src/components')].flatMap((file) => {
    const list = names(file)
    return list.filter((name, index) => list.indexOf(name) !== index).map((name) => `${file}: ${name}`)
  })
  assert.deepEqual(repeated, [])
})
