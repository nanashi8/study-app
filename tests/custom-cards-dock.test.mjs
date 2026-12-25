// 自作カードの作成・編集・削除などの操作を、画面下部の枠の「編集」の欄にまとめた（requests/2026-12-17-custom-cards-dock.json）。
// 2026-12-17 利用者:「自作カードの作成、編集、削除等のコントロールを、他と同じように画面下部のコントロールにまとめるようにしなさい。」
//   操作の全11種（カードを作る・写真から作る・カテゴリーを作る・ファイルで編集・カテゴリーの設定・選んで編集・全部選ぶ・
//   書き換える・別の分類へ移す・1枚に統合する・削除）が下部の枠の中だけにあり、本文（分類のまとまり・カードの行）に残らないことを、
//   自作カードの一覧の2つの見え方（分類の一覧・分類1つのカード。分類は教科6つ＋作ったカテゴリー）の全部で確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { CUSTOM_SUBJECTS, subjectCategoryId } from '../src/lib/customCards.js'
import { STUDY_DOCK_PANELS, studyDockPanels } from '../src/lib/studyDock.js'
import { entryValues, startCustomCardBrowser } from './custom-cards-browser.mjs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

// 操作の11種：見え方ごとの、下部の枠に出るもの。
const HOME_CONTROLS = ['data-custom-word-add', 'data-custom-photo-open', 'data-custom-category-add', 'data-custom-words-file-open']
const CATEGORY_CONTROLS = ['data-custom-category-create', 'data-custom-category-photo', 'data-custom-edit-toggle', 'data-custom-category-settings']
const EDITING_CONTROLS = ['data-custom-edit-all', 'data-custom-edit-toggle', 'data-custom-edit-action="edit"', 'data-custom-edit-action="move"', 'data-custom-edit-action="merge"', 'data-custom-edit-action="delete"']
// 本文に残してはいけない、もとの操作（カードの行の 書き換える・削除、分類のまとまりの 作る・写真・歯車、本文の上のボタン）。
const OLD_BODY_CONTROLS = [...new Set([...HOME_CONTROLS, ...CATEGORY_CONTROLS, ...EDITING_CONTROLS, 'data-custom-entry-edit', 'data-custom-word-delete', 'data-custom-edit-bar'])]

test('下部の枠の並びに「編集」（custom）があり、自作カードの一覧が開いているときだけ出る', () => {
  // 2026-12-19 に「確認」（confirm）を出題と単語帳の間に足した（requests/2026-12-19-card-confirm-drill.json）。
  assert.deepEqual(STUDY_DOCK_PANELS, ['steps', 'list', 'mask', 'marks', 'custom', 'talk', 'speech', 'mix', 'confirm', 'book'])
  assert.deepEqual(studyDockPanels({ customEdit: 1 }), ['custom'])
  assert.deepEqual(studyDockPanels({ customEdit: 1, wordBookButtons: 2 }), ['custom', 'book'])
  assert.deepEqual(studyDockPanels({ customEdit: 0 }), [])
  const dock = read('src/components/SpeechConsole.jsx')
  assert.match(dock, /custom: Object\.freeze\(\{ label: '編集', name: '自作カードの作成・編集' \}\)/)
  assert.match(dock, /if \(id === 'custom'\) return <div ref=\{setCustomEditSlot\} data-custom-edit-slot \/>/)
  const edit = read('src/components/CustomCardEdit.jsx')
  assert.match(edit, /useLayoutEffect\(\(\) => registerCustomEdit\(\), \[\]\)/)
  assert.match(edit, /createPortal\(children, dock\.customEditSlot\)/)
  // 本文の部品（分類のまとまり・カードの行）は、作成・編集・削除の操作を持たない。
  const items = read('src/components/CustomCardItems.jsx')
  for (const attr of ['data-custom-entry-edit', 'data-custom-word-delete', 'data-custom-category-create', 'data-custom-category-photo', 'data-custom-category-settings']) {
    assert.ok(!items.includes(attr), `CustomCardItems.jsx に ${attr} が残っている`)
  }
  assert.ok(!read('src/screens/CustomWords.jsx').includes('CustomEditBar'))
})

let ui
const categories = []

before(async () => {
  ui = await startCustomCardBrowser({ cacheDir: 'node_modules/.vite-custom-dock-test' })
  const custom = (await ui.act('saveCustomCategory', { title: '下部の枠の確かめ' })).id
  categories.push(...CUSTOM_SUBJECTS.map((subject) => subjectCategoryId(subject.id)), custom)
  for (const [index, category] of categories.entries()) {
    await ui.act('saveCustomEntry', { template: 'english', category, values: entryValues({ front: `dockword${index}x`, back: `枠の英単語${index}` }) })
    await ui.act('saveCustomEntry', { template: 'kanbun', category, values: entryValues({ front: `枠の漢語${index}`, back: `枠の漢語の意味${index}` }) })
  }
})

after(async () => {
  await ui?.close()
})

// 操作がどこにあるか：下部の枠の中の数と、本文（.study-app-content）の中の数。
const where = (attrs) => ui.page.evaluate((list) => Object.fromEntries(list.map((attr) => {
  const selector = `[${attr}]`
  const docked = [...document.querySelectorAll(`[data-study-dock] ${selector}`)]
  return [attr, {
    dock: docked.length,
    visible: docked.filter((element) => !element.closest('.invisible')).length,
    body: document.querySelectorAll(`.study-app-content ${selector}`).length,
  }]
})), attrs)

const assertOnlyInDock = async (expected, label) => {
  const found = await where(OLD_BODY_CONTROLS)
  for (const attr of OLD_BODY_CONTROLS) assert.equal(found[attr].body, 0, `${label}：本文に ${attr} が残っている`)
  for (const attr of expected) {
    assert.ok(found[attr].dock >= 1, `${label}：下部の枠に ${attr} がない`)
    assert.ok(found[attr].visible >= 1, `${label}：下部の枠の ${attr} が隠れている`)
  }
  for (const attr of OLD_BODY_CONTROLS.filter((item) => !expected.includes(item))) {
    assert.equal(found[attr].dock, 0, `${label}：この見え方に出さない ${attr} が下部の枠にある`)
  }
  const tab = ui.page.locator('[data-study-dock-tab="custom"]')
  if (await tab.count()) assert.equal(await tab.getAttribute('aria-pressed'), 'true', `${label}：「編集」を前に出す`)
}

test('分類の一覧（メニューから・6教科のアプリから）：作る・写真・カテゴリーを作る・ファイルは下部の枠だけにある', async () => {
  for (const subject of [null, ...CUSTOM_SUBJECTS.map((item) => item.id)]) {
    await ui.open('portal', {})
    await ui.open('customWords', subject ? { subject } : {})
    await ui.page.waitForSelector('[data-custom-words-home]')
    await ui.page.waitForSelector('[data-study-dock] [data-custom-dock]')
    await assertOnlyInDock(HOME_CONTROLS, subject ?? '全体')
  }
  await ui.checkWidth('自作カードのホームの下部の枠')
})

test('分類1つのカード（教科6つ・作ったカテゴリー）：作る・写真・選んで編集・設定、選んだあとの操作は下部の枠だけにある', async () => {
  for (const category of categories) {
    await ui.open('portal', {})
    await ui.open('customWords', { category })
    await ui.page.waitForSelector('[data-custom-entry-list]')
    await assertOnlyInDock(CATEGORY_CONTROLS, category)
    // 教科の分類は設定を変えられない（押せないボタンとして残す）。
    const settings = ui.page.locator(`[data-study-dock] [data-custom-category-settings="${category}"]`)
    assert.equal(await settings.isDisabled(), category.startsWith('subject:'), `${category}：設定`)
    await ui.page.click('[data-study-dock] [data-custom-edit-toggle]')
    await ui.page.waitForSelector('[data-study-dock] [data-custom-edit-count]')
    await assertOnlyInDock(EDITING_CONTROLS, `${category}の編集`)
    await ui.checkWidth(`${category}の下部の枠（編集）`)
    await ui.page.click('[data-study-dock] [data-custom-edit-toggle]')
    await ui.page.waitForSelector('[data-study-dock] [data-custom-category-create]')
  }
})
