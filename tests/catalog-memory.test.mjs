// 一覧を確認の見え方を端末に保存する部品の確認（依頼台帳 requests/2026-12-09-catalog-state-persist.json の memory-saved-to-device）。
// 保存先へ書き・読み戻すこと、隠した行（Set）が往復すること、開く画面へ補うときは開く操作の値が優先されること、
// 一覧の表示のときだけ中断した場所を保つこと、崩れた保存を捨てることを確かめる。
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import {
  CATALOG_MEMORY_LIMIT,
  CATALOG_MEMORY_NAME,
  CATALOG_SCREENS,
  catalogParamsOf,
  catalogScreenKey,
  decodeCatalogValue,
  encodeCatalogValue,
  flushCatalogMemory,
  flushCatalogScroll,
  loadCatalogMemory,
  noteCatalogScroll,
  recallCatalog,
  recallCatalogScroll,
  rememberCatalog,
  rememberCatalogScroll,
  rememberScreenCatalog,
  resetCatalogMemory,
  withRememberedCatalog,
} from '../src/lib/catalogMemory.js'

// 保存先の代わり（appStorage と同じ getItem・setItem）。
const fakeStorage = (initial = null) => {
  const saved = { [CATALOG_MEMORY_NAME]: initial }
  return {
    saved,
    getItem: async (name) => saved[name] ?? null,
    setItem: (name, value) => {
      saved[name] = JSON.parse(JSON.stringify(value))
    },
  }
}

beforeEach(() => resetCatalogMemory())

test('隠した行の Set は保存できる形にして、読み戻すと Set に戻る', () => {
  const value = { 'recordList:a': { dismissed: { memory: new Set(['x', 'y']), test: new Set() } } }
  const encoded = encodeCatalogValue(value)
  assert.deepEqual(JSON.parse(JSON.stringify(encoded)), encoded)
  const decoded = decodeCatalogValue(encoded)
  assert.ok(decoded['recordList:a'].dismissed.memory instanceof Set)
  assert.deepEqual([...decoded['recordList:a'].dismissed.memory], ['x', 'y'])
})

test('保存した見え方は端末の保存先へ書かれ、次の起動で読み戻される', async () => {
  const storage = fakeStorage()
  await loadCatalogMemory(storage)
  rememberScreenCatalog('phrases', { view: 'list', query: 'take', filtersOpen: true, other: 1 })
  rememberCatalogScroll('phrases', { view: 'list' }, 640)
  // 保存先へは少しまとめてから書く（閉じるときはすぐ書く）
  flushCatalogMemory()
  assert.ok(storage.saved[CATALOG_MEMORY_NAME].entries['screen:phrases?'])

  resetCatalogMemory()
  await loadCatalogMemory(fakeStorage(storage.saved[CATALOG_MEMORY_NAME]))
  const saved = recallCatalog('screen:phrases?')
  assert.deepEqual(saved.params, { query: 'take', filtersOpen: true })
  assert.deepEqual(saved.place, { top: 640 })
})

test('読み戻す前に保存した見え方は、読み戻した古い値で消えない', async () => {
  const storage = fakeStorage({ entries: { 'screen:roots?': { params: { query: 'old' } } }, order: ['screen:roots?'] })
  let resolve
  storage.getItem = () => new Promise((done) => { resolve = () => done({ entries: { 'screen:roots?': { params: { query: 'old' } } }, order: ['screen:roots?'] }) })
  const loading = loadCatalogMemory(storage)
  rememberScreenCatalog('roots', { query: 'new' })
  await Promise.resolve()
  resolve()
  await loading
  assert.equal(recallCatalog('screen:roots?').params.query, 'new')
})

test('崩れた保存は捨てる', async () => {
  await loadCatalogMemory(fakeStorage({ entries: 'broken', order: 3 }))
  assert.equal(recallCatalog('screen:roots?'), null)
  resetCatalogMemory()
  await loadCatalogMemory(fakeStorage('broken'))
  assert.equal(recallCatalog('screen:roots?'), null)
})

test('一覧ごとに別に保つ（漢文の種類・長文ごと）', () => {
  assert.notEqual(catalogScreenKey('kanbunCatalog', { domain: 'vocab' }), catalogScreenKey('kanbunCatalog', { domain: 'grammar' }))
  assert.notEqual(catalogScreenKey('readingPrep', { passageId: 'a' }), catalogScreenKey('readingPrep', { passageId: 'b' }))
  assert.equal(catalogScreenKey('vocabStudy', {}), null)
})

test('保存するのは見え方の値と共通の一覧の値だけ。学ぶ／一覧の切替は保存しない', () => {
  for (const [screen, config] of Object.entries(CATALOG_SCREENS)) {
    assert.ok(!config.keys.includes('view'), `${screen} が view を保存している`)
  }
  assert.deepEqual(
    catalogParamsOf('kotenGrammar', { view: 'list', category: 'x', returnTo: { screen: 'home' }, 'recordList:k': { activity: 'test' } }),
    { category: 'x', 'recordList:k': { activity: 'test' } },
  )
})

test('開く画面へ補うとき、開く操作が渡した値が優先される', () => {
  rememberScreenCatalog('phrases', { query: 'take', kind: 'idiom' })
  const destination = withRememberedCatalog({ screen: 'phrases', params: { view: 'list', kind: 'construction' } })
  assert.deepEqual(destination.params, { query: 'take', kind: 'construction', view: 'list' })
  // 保存のない一覧・一覧のない画面はそのまま
  const other = { screen: 'vocabStudy', params: { a: 1 } }
  assert.equal(withRememberedCatalog(other), other)
})

test('中断した場所は一覧の表示のときだけ保ち、学ぶ画面の位置では上書きしない', () => {
  rememberCatalogScroll('roots', { view: 'list' }, 900)
  rememberCatalogScroll('roots', { view: 'home' }, 10)
  assert.deepEqual(recallCatalogScroll('roots', { view: 'list' }), { top: 900 })
  assert.equal(recallCatalogScroll('roots', { view: 'home' }), null)
  // 画面の中で動く欄（長文の準備など）の位置も一緒に保つ
  noteCatalogScroll('roots', { view: 'list' }, { top: 0, areas: { reader: 1200.4 } })
  flushCatalogScroll()
  assert.deepEqual(recallCatalogScroll('roots', { view: 'list' }), { top: 0, areas: { reader: 1200 } })
})

test('保存する一覧の数には上限があり、古く使ったものから捨てる', () => {
  for (let index = 0; index < CATALOG_MEMORY_LIMIT + 5; index++) rememberCatalog(`k${index}`, { n: index })
  assert.equal(recallCatalog('k0'), null)
  assert.deepEqual(recallCatalog(`k${CATALOG_MEMORY_LIMIT + 4}`), { n: CATALOG_MEMORY_LIMIT + 4 })
})
