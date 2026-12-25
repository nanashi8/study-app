// 社会・理科の単元の要点の黒塗りの操作を、画面下部の枠の「黒塗り」に置く（requests/2026-12-09-subject-mask-in-dock.json の mask-dock-panel）。
// 2026-12-09 利用者「黒塗りで確かめるを、画面下部のコントロールに入れて、画面をスクロールしても切り替えられるようにしなさい。」
// ここではサーバー描画とソースで、枠の欄・単元のページの描き先を確かめる。全305単元を開いて押すのは tests/subject-point-blackout-screen.test.mjs。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { maskUnits } from '../scripts/checks/subject-point-mask-quality.mjs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

let vite
let modules

before(async () => {
  vite = await createServer({ configFile: false, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true } })
  modules = {
    console: await vite.ssrLoadModule('/src/components/SpeechConsole.jsx'),
    dock: await vite.ssrLoadModule('/src/lib/studyDock.js'),
    store: await vite.ssrLoadModule('/src/store/useStore.js'),
    unit: await vite.ssrLoadModule('/src/screens/SubjectUnit.jsx'),
  }
})

after(async () => {
  await vite?.close()
})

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
const renderDock = () => withInitialState({ screen: 'socialUnit', params: {} }, () => renderToStaticMarkup(React.createElement(modules.console.GlobalSpeechConsole)))

test('下部の枠：単元の要点が開いている間だけ「黒塗り」の欄を出し、ほかの欄と並ぶときは左の切り替えに「黒塗り」がある', () => {
  assert.doesNotMatch(renderDock(), /data-study-dock-panel="mask"/)
  const unregister = modules.dock.registerSubjectMask()
  try {
    const alone = renderDock()
    assert.match(alone, /data-study-dock-panel="mask"/)
    assert.match(alone, /data-subject-mask-slot/)
    assert.doesNotMatch(alone, /data-study-dock-tabs/)
    const unregisterBook = modules.dock.registerWordBookButton()
    try {
      const both = renderDock()
      assert.match(both, /aria-label="要点の黒塗り"[^>]*data-study-dock-tab="mask"[^>]*>黒塗り</)
      // 黒塗りが先頭（単語帳より前）なので、開いたときは黒塗りが前に出る。
      assert.match(both, /class="col-start-1 row-start-1 min-w-0"[^>]*data-study-dock-panel="mask"/)
      assert.match(both, /class="col-start-1 row-start-1 min-w-0 invisible"[^>]*data-study-dock-panel="book"/)
    } finally {
      unregisterBook()
    }
  } finally {
    unregister()
  }
  assert.doesNotMatch(renderDock(), /data-study-dock-panel="mask"/)
})

test('単元のページ：黒塗りの切り替え・全部見る・全部隠すは下部の枠へ描き、要点の見出しの横には置かない。欄は見出し1行＋操作1行', () => {
  const source = read('src/screens/SubjectUnit.jsx')
  assert.match(source, /useLayoutEffect\(\(\) => registerSubjectMask\(\), \[\]\)/)
  assert.match(source, /createPortal\(controls, dock\.subjectMaskSlot\)/)
  // 枠のないサーバー描画のときだけ、その場に描く（ブラウザでは上下に2つ描かない）。
  assert.match(source, /: \(typeof window === 'undefined' \? controls : null\)/)
  assert.match(source, /<h2 className="px-1 font-display text-base font-extrabold text-ink\/80">要点<\/h2>\n {6}\{dockedControls\}/)
  assert.match(source, /className="mb-1 flex min-h-8 items-center truncate/)
  assert.match(source, /className="flex min-h-11 items-center gap-1\.5" data-subject-mask-tools/)

  // サーバー描画：要点のある単元で、操作が1組だけあり、黒塗りの前は全部見る・全部隠すを押せない（隠れていないので）。
  const anyUnit = maskUnits()[0]
  const html = withInitialState({ screen: anyUnit.subject === 'science' ? 'scienceUnit' : 'socialUnit', params: { unitId: anyUnit.id } }, () => renderToStaticMarkup(
    React.createElement(anyUnit.subject === 'science' ? modules.unit.ScienceUnitScreen : modules.unit.SocialUnitScreen),
  ))
  assert.equal((html.match(/data-subject-mask-toggle/g) ?? []).length, 1)
  assert.match(html, /黒塗りで確かめる/)
  assert.match(html, /disabled=""[^>]*data-subject-mask-show-all/)
  assert.match(html, /disabled=""[^>]*data-subject-mask-hide-all/)
})

