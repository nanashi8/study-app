// 現代文・古文・漢文を国語アプリにまとめた依頼（requests/2026-12-08-kokugo-app.json）の
// portal-order・kokugo-home・navigation・menu を確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CONTENTS, DEFAULT_CONTENT_ORDER, PREVIOUS_DEFAULT_ORDERS, RETIRED_CONTENT_IDS } from '../src/data/contents.js'
import { normalizeOrder, normalizeHidden } from '../src/store/useStore.js'
import {
  APP_HOMES,
  appHomeForScreen,
  fallbackDestination,
  isAppHomeScreen,
  upperHomeForScreen,
} from '../src/lib/appHome.js'
import { APP_MENU_SECTIONS } from '../src/lib/appMenu.js'

// 2026-12-08 の2つ目の依頼（requests/2026-12-08-app-order.json）で 英語・国語・数学・理科・社会 の順にした。
const ORDER = ['英語アプリ', '国語アプリ', '数学アプリ', '理科アプリ', '社会アプリ', '名作に親しむ', '自作カード']
const titlesOf = (ids) => ids.map((id) => CONTENTS.find((content) => content.id === id).title)

test('ポータルの既定の並びは 英語・国語・数学・理科・社会・名作・自作カード の7つで、古典・漢文・現代文の単独のタイルはない', () => {
  assert.deepEqual(CONTENTS.map((content) => content.title), ORDER)
  assert.deepEqual(titlesOf(DEFAULT_CONTENT_ORDER), ORDER)
  for (const id of RETIRED_CONTENT_IDS) assert.equal(CONTENTS.some((content) => content.id === id), false, id)
  for (const title of ['古典アプリ', '漢文アプリ', '現代文アプリ']) {
    assert.equal(CONTENTS.some((content) => content.title === title), false, title)
  }
  const kokugo = CONTENTS.find((content) => content.title === '国語アプリ')
  assert.equal(kokugo.screen, 'kokugoHome')
  assert.equal(kokugo.status, 'available')
})

test('保存された並び：旧3タイルを含むものは新しい既定の並びへ移り、含まないものは並べ替えを保つ', () => {
  const legacy = [
    'eigo-quest', 'koten-quest', 'kanbun-quest', 'gendai-quest', 'literature-listening',
    'math-quest', 'social-quest', 'science-quest', 'custom-cards',
  ]
  assert.deepEqual(titlesOf(normalizeOrder(legacy)), ORDER)
  for (const id of RETIRED_CONTENT_IDS) {
    assert.deepEqual(titlesOf(normalizeOrder(['math-quest', id])), ORDER, id)
  }
  assert.deepEqual(titlesOf(normalizeOrder(undefined)), ORDER)
  assert.deepEqual(titlesOf(normalizeOrder([])), ORDER)
  // 前の既定の並び（英語・社会・理科・国語・数学・名作・自作カード）のまま保存した端末も、今の並びへ移す。
  const previous = ['eigo-quest', 'social-quest', 'science-quest', 'kokugo-quest', 'math-quest', 'literature-listening', 'custom-cards']
  assert.ok(PREVIOUS_DEFAULT_ORDERS.some((order) => order.join(',') === previous.join(',')))
  assert.deepEqual(titlesOf(normalizeOrder(previous)), ORDER)
  // 移したあとの並べ替えは保つ。
  const moved = ['kokugo-quest', ...DEFAULT_CONTENT_ORDER.filter((id) => id !== 'kokugo-quest')]
  assert.deepEqual(normalizeOrder(moved), moved)
  // 隠していた旧タイルは消える。
  assert.deepEqual(normalizeHidden(['koten-quest', 'math-quest']), ['math-quest'])
})

test('国語アプリのホームに 現代文・古文・漢文・語彙 の入口がこの順に並び、それぞれのホームへ進む', () => {
  const source = readFileSync(new URL('../src/screens/KokugoHome.jsx', import.meta.url), 'utf8')
  const entries = [...source.matchAll(/id: '(\w+)', label: '([^']+)', screen: '(\w+)'/g)].map((match) => match.slice(1))
  assert.deepEqual(entries, [
    ['gendai', '現代文', 'gendaiHome'],
    ['koten', '古文', 'kotenList'],
    ['kanbun', '漢文', 'kanbunHome'],
    // 2026-12-11、語彙（漢字・四字熟語・ことわざ・抽象語句）を足した（requests/2026-12-11-kokugo-vocab-quiz.json）。
    ['vocab', '語彙', 'kokugoVocabHome'],
  ])
  assert.match(source, /navigate\(section\.screen\)/)
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  assert.match(app, /kokugoHome: KokugoHomeScreen,/)
})

test('古文・漢文・現代文・語彙の全画面は自分のホームへ、そのホームは国語アプリへ、国語アプリはスタディアプリへ戻る', () => {
  const children = APP_HOMES.filter((home) => home.parent === 'kokugo')
  assert.deepEqual(children.map((home) => [home.id, home.label]), [['gendai', '現代文'], ['koten', '古文'], ['kanbun', '漢文'], ['kokugoVocab', '国語の語彙']])
  let screens = 0
  for (const home of children) {
    for (const screen of home.screens) {
      screens += 1
      assert.equal(appHomeForScreen(screen).screen, home.screen, screen)
      if (screen === home.screen) {
        assert.equal(isAppHomeScreen(screen), true, screen)
        assert.equal(upperHomeForScreen(screen).screen, 'kokugoHome', screen)
        assert.equal(upperHomeForScreen(screen).label, '国語アプリ', screen)
        assert.equal(fallbackDestination(screen), 'kokugoHome', screen)
      } else {
        assert.equal(upperHomeForScreen(screen), null, screen)
        assert.equal(fallbackDestination(screen), home.screen, screen)
      }
    }
  }
  assert.ok(screens >= 20, `画面が少なすぎます（${screens}）`)
  assert.equal(isAppHomeScreen('kokugoHome'), true)
  assert.equal(appHomeForScreen('kokugoHome').label, '国語アプリ')
  assert.equal(upperHomeForScreen('kokugoHome').screen, 'portal')
  assert.equal(fallbackDestination('kokugoHome'), 'portal')
  // ほかのアプリのホームは、今までどおり入口へ戻る。
  for (const screen of ['home', 'socialHome', 'scienceHome', 'mathMap', 'literatureLibrary']) {
    assert.equal(upperHomeForScreen(screen).screen, 'portal', screen)
    assert.equal(fallbackDestination(screen), 'portal', screen)
  }
})

test('メニューの「スタディアプリ」の行は 英語・国語（現代文・古文・漢文・語彙）・数学・理科・社会・名作 の順で、自作カードは次の節', () => {
  const apps = APP_MENU_SECTIONS.find((section) => section.id === 'apps')
  assert.deepEqual(apps.items.map((item) => item.label), [
    'スタディアプリ ホーム', '英語アプリ',
    '国語アプリ', '国語・現代文', '国語・古文', '国語・漢文', '国語・語彙',
    // 2026-12-12、国語辞書の行（requests/2026-12-12-kokugo-dictionary.json）。
    '国語辞書',
    '数学アプリ', '理科アプリ', '社会アプリ', '名作に親しむ',
  ])
  assert.equal(apps.items[0].description, '英語・国語・数学・理科・社会・名作・自作カードから選ぶ')
  const sectionIds = APP_MENU_SECTIONS.map((section) => section.id)
  assert.ok(sectionIds.indexOf('cards') > sectionIds.indexOf('apps'))
  const cards = APP_MENU_SECTIONS.find((section) => section.id === 'cards')
  assert.deepEqual(cards.items.map((item) => item.label), ['自作カード'])
})
