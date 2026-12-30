// 社会・理科の実力診断を、375px の Chromium で動かす（依頼台帳 requests/2026-12-27-junior-subject-diagnostic.json）。
// 画面では代表だけを開く：入口から始めて1区切りを解く・結果から要点と演習へ進んで戻る・受け直しと前の回・全単元を解き終えた結果。
// 高校の社会の2つの範囲（requests/2026-12-30-high-school-social-diagnostic.json）も同じ流れで動かす。
// 全241単元の出題・出来・並び順は tests/subject-diagnostic.test.mjs で確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { startSubjectScreens } from './subject-screen-harness.mjs'
import { getSubjectQuestion } from '../src/data/subjects/index.js'
import { emptySubjectDiagnostics, recordSubjectDiagnosticAnswer, startSubjectDiagnostic } from '../src/lib/subjectDiagnosticRecord.js'
import { nextSubjectDiagnosticRound, summarizeSubjectDiagnostic, summarizeSubjectDiagnosticRound } from '../src/lib/subjectDiagnostic.js'

let screens

before(async () => {
  screens = await startSubjectScreens({ cacheDir: 'node_modules/.vite-subject-diagnostic-test' })
})

after(async () => {
  await screens?.close()
})

const state = (field) => screens.page.evaluate((name) => window.__subjectTest.store.getState()[name], field)
const waitScreen = async (screen) => {
  await screens.page.waitForFunction((name) => {
    const main = document.querySelector('.study-app-content')
    return window.__subjectTest.store.getState().screen === name && main && !main.innerText.includes('画面を読み込み中')
  }, screen, { timeout: 30_000 })
  await screens.settle()
}
const back = () => screens.page.evaluate(() => window.__subjectTest.store.getState().back())
const cells = () => screens.page.$$eval('[data-subject-diagnostic-cell]', (buttons) => Object.fromEntries(buttons.map((button) => [button.dataset.subjectDiagnosticCell, button.dataset.verdict])))

// 出ている問題に答える。選ぶ問題の正解は押し、それ以外は「わからない」。正解したかを返す。
async function solve(id, wantCorrect) {
  const { page } = screens
  await page.waitForSelector(`[data-subject-practice-question="${id}"]`)
  const question = getSubjectQuestion(id)
  const right = wantCorrect && question.kind === 'choice'
  if (right) {
    const index = await page.$$eval('[data-subject-choice]', (buttons, answer) => buttons.findIndex((button) => {
      const clone = button.cloneNode(true)
      clone.querySelectorAll('rt, rp').forEach((node) => node.remove())
      return clone.textContent.replace(/\s/g, '').slice(1) === answer.replace(/\s/g, '')
    }), String(question.answer))
    assert.ok(index >= 0, `${id} の正解の選択肢が見つからない`)
    await page.click(`[data-subject-choice="${index}"]`)
  } else {
    await page.locator('.study-app-content button', { hasText: 'わからない' }).click()
  }
  await page.waitForSelector('[data-subject-practice-review]')
  await page.locator('button', { hasText: /^(次の問題へ|結果を見る)/ }).last().click()
  return right
}

// 範囲・画面の名前の頭（アプリの教科）・名前・単元の数・トップで選ぶ冊。
const SCOPES = [
  ['social', 'social', '中学社会', 58, 'geography'],
  ['science', 'science', '中学理科', 44, 'science1'],
  ['highGeography', 'social', '高校地理', 49, 'geoTankyu'],
  ['highHistory', 'social', '高校歴史', 90, 'hisSogo'],
]

for (const [subject, app, label, total, book] of SCOPES) {
  test(`${label}：トップの入口から始めて1区切り解くと、解いた単元の結果が出て、要点と演習へ進んで戻れる`, async () => {
    const { page } = screens
    await screens.open(`${app}Home`, { book })
    assert.deepEqual(await screens.overflow('トップ'), [])
    assert.match(await page.locator('[data-subject-diagnostic-entry]').innerText(), new RegExp(`${label}・${total}単元`))
    await page.click('[data-subject-diagnostic-entry]')
    await waitScreen(`${app}Diagnostic`)
    assert.deepEqual(await screens.overflow('始める画面'), [])
    assert.equal(await page.locator('[data-subject-diagnostic-start]').getAttribute('data-subject-diagnostic-start'), subject)
    if (process.env.SHOT_DIR) await page.screenshot({ path: `${process.env.SHOT_DIR}/${subject}-start.png` })
    await page.click('[data-subject-diagnostic-begin]')
    await waitScreen(`${app}Practice`)
    const { ids } = await state('params')
    assert.equal(ids.length, 10)
    for (const [index, id] of ids.entries()) await solve(id, index % 5 !== 1)
    await page.waitForSelector('[data-subject-practice-result]')
    await page.locator('button', { hasText: '診断の結果へ' }).click()
    await waitScreen(`${app}Diagnostic`)
    assert.deepEqual(await screens.overflow('結果の画面'), [])

    const record = await state('subjectDiagnostics')
    const summary = summarizeSubjectDiagnostic(record, subject)
    assert.deepEqual(await cells(), Object.fromEntries(summary.units.map((unit) => [unit.id, summary.verdictOf(unit)])))
    assert.equal(summary.counts.todo, total - 5)
    const missed = summary.units.find((unit) => summary.answersOf(unit).length === 2 && summary.answersOf(unit).every((answer) => !answer.ok))
    assert.ok(missed, '2問ともまちがえた単元')

    // 続きは確かめの問題から。まちがえると弱点になる。
    await page.click('[data-subject-diagnostic-next]')
    await waitScreen(`${app}Practice`)
    const next = (await state('params')).ids
    const checks = next.filter((id) => summary.answersOf({ id: getSubjectQuestion(id).unitId }).length === 2)
    assert.deepEqual(next.slice(0, checks.length), checks)
    for (const id of checks) await solve(id, false)
    // 途中でやめて戻っても、そこまでの結果が出る。
    await back()
    await waitScreen(`${app}Diagnostic`)
    const weakRow = `[data-subject-diagnostic-unit="${missed.id}"]`
    assert.equal(await page.locator(weakRow).count(), 1)
    await page.click(`[data-subject-diagnostic-cell="${missed.id}"]`)
    assert.equal(await page.locator('[data-subject-diagnostic-answer]').count(), 3)
    assert.deepEqual(await screens.overflow('単元を開いた結果'), [])

    // 要点へ進んで戻ると、開いた単元のまま。
    await page.click(`${weakRow} [data-subject-diagnostic-read]`)
    await waitScreen(`${app}Unit`)
    assert.equal((await state('params')).unitId, missed.id)
    await back()
    await waitScreen(`${app}Diagnostic`)
    assert.equal(await page.locator(`[data-subject-diagnostic-sheet="${missed.id}"]`).count(), 1)
    // 単元の演習は、診断の記録を変えない。
    const before = JSON.stringify(await state('subjectDiagnostics'))
    await page.click(`${weakRow} [data-subject-diagnostic-practice]`)
    await waitScreen(`${app}Practice`)
    const shown = await page.locator('[data-subject-practice-question]').getAttribute('data-subject-practice-question')
    assert.equal(getSubjectQuestion(shown).unitId, missed.id)
    await page.locator('.study-app-content button', { hasText: 'わからない' }).click()
    assert.equal(JSON.stringify(await state('subjectDiagnostics')), before)
  })

  test(`${label}：解き終えた回の結果に全${total}単元が出て、受け直しても前の回を開ける`, async () => {
    const { page } = screens
    let record = startSubjectDiagnostic(emptySubjectDiagnostics(), subject, 20_000, 3)
    let count = 0
    for (let ids = nextSubjectDiagnosticRound(record, subject); ids.length; ids = nextSubjectDiagnosticRound(record, subject)) {
      for (const id of ids) record = recordSubjectDiagnosticAnswer(record, subject, getSubjectQuestion(id).unitId, id, count++ % 3 === 0)
    }
    const summary = summarizeSubjectDiagnostic(record, subject)
    assert.ok(summary.finished && summary.weak.length > 5)
    await page.evaluate((value) => window.__subjectTest.store.setState({ subjectDiagnostics: value }), record)
    await screens.open(`${app}Diagnostic`, { scope: subject })
    assert.match(await page.locator('[data-subject-diagnostic-summary] h2').innerText(), new RegExp(`^弱点は ${summary.weak.length}単元$`))
    assert.equal(await page.locator('[data-subject-diagnostic-next]').count(), 0)
    await page.click('[data-subject-diagnostic-more]')
    assert.deepEqual(await page.$$eval('[data-subject-diagnostic-unit]', (rows) => rows.map((row) => row.dataset.subjectDiagnosticUnit)), summary.weak.map((unit) => unit.id))
    assert.deepEqual(await cells(), Object.fromEntries(summary.units.map((unit) => [unit.id, summary.verdictOf(unit)])))
    assert.deepEqual(await screens.overflow('解き終えた結果'), [])
    if (process.env.SHOT_DIR) await page.screenshot({ path: `${process.env.SHOT_DIR}/${subject}-result.png` })

    await page.click('[data-subject-diagnostic-weak-practice]')
    await waitScreen(`${app}Practice`)
    const weakIds = new Set(summary.weak.map((unit) => unit.id))
    assert.ok((await state('params')).ids.every((id) => weakIds.has(getSubjectQuestion(id).unitId)))
    await back()
    await waitScreen(`${app}Diagnostic`)

    await page.click('[data-subject-diagnostic-restart]')
    assert.match(await page.locator('[data-subject-diagnostic-begin]').innerText(), /第2回/)
    await page.click('[data-subject-diagnostic-begin]')
    await waitScreen(`${app}Practice`)
    const old = new Set(Object.values(record[subject].current.units).flat().map((answer) => answer.id))
    const { ids } = await state('params')
    assert.deepEqual(ids.filter((id) => old.has(id)), [])
    await solve(ids[0], false)
    await back()
    await waitScreen(`${app}Diagnostic`)
    await page.click('[data-subject-diagnostic-attempt="0"]')
    await screens.settle()
    assert.equal(await page.locator('[data-subject-diagnostic-past]').count(), 1)
    assert.deepEqual(await cells(), Object.fromEntries(summary.units.map((unit) => [unit.id, summary.verdictOf(unit)])))
    if (process.env.SHOT_DIR) await page.screenshot({ path: `${process.env.SHOT_DIR}/${subject}-past.png` })
  })

  test(`${label}：区切りの終わりは、判定の弱点・あやふやと次に確かめる単元を分けて出し、ふだんの演習は今までどおり`, async () => {
    const { page } = screens
    const listed = () => page.$$eval('[data-subject-review-unit]', (rows) => rows.map((row) => [row.dataset.verdict ?? null, row.dataset.subjectReviewUnit]))
    const pendingUnits = () => page.$$eval('[data-subject-pending-unit]', (rows) => rows.map((row) => row.dataset.subjectPendingUnit))
    // 1区切り目を、全単元で2問ともまちがい・1問だけまちがいがまざるように解いた記録から、2区切り目を始める。
    // 確かめに選ぶ問題（画面で正解を押せる）が2つ以上出る種を使う。
    let record
    let ids
    let choiceChecks = []
    let half
    for (let seed = 1; choiceChecks.length < 2 || !half.has(getSubjectQuestion(choiceChecks[0]).unitId); seed += 1) {
      assert.ok(seed < 500, '確かめの問題の形がそろう種がない')
      record = startSubjectDiagnostic(emptySubjectDiagnostics(), subject, 20_000, seed)
      half = new Set()
      nextSubjectDiagnosticRound(record, subject).forEach((id, index) => {
        const ok = index < 5 && index % 2 === 0
        if (ok) half.add(getSubjectQuestion(id).unitId)
        record = recordSubjectDiagnosticAnswer(record, subject, getSubjectQuestion(id).unitId, id, ok)
      })
      ids = nextSubjectDiagnosticRound(record, subject)
      choiceChecks = ids.slice(0, 5).filter((id) => getSubjectQuestion(id).kind === 'choice')
    }
    await page.evaluate((value) => window.__subjectTest.store.setState({ subjectDiagnostics: value }), record)
    await screens.open(`${app}Diagnostic`, { scope: subject })
    await page.click('[data-subject-diagnostic-next]')
    await waitScreen(`${app}Practice`)
    assert.deepEqual((await state('params')).ids, ids)
    // 確かめの選ぶ問題は正解し（1問だけまちがえた単元はあやふや、2問ともまちがえた単元は弱点）、ほかは全部まちがえる。
    for (const id of ids) await solve(id, choiceChecks.includes(id))
    await page.waitForSelector('[data-subject-practice-result]')
    const round = summarizeSubjectDiagnosticRound(await state('subjectDiagnostics'), subject, ids)
    assert.ok(round.weak.length && round.unsure.length && round.pending.length === 5)
    const expected = ['weak', 'unsure'].flatMap((verdict) => round[verdict].map((unit) => [verdict, unit.id]))
    assert.deepEqual(await listed(), expected)
    assert.deepEqual(await pendingUnits(), round.pending.map((unit) => unit.id))
    assert.equal(await page.locator('[data-subject-missed-units]').count(), 0)
    assert.deepEqual(await screens.overflow('区切りの終わり'), [])
    if (process.env.SHOT_DIR) await page.screenshot({ path: `${process.env.SHOT_DIR}/${subject}-round.png` })

    // まちがえた問題を解き直しても、診断の判定とすすめる単元は変わらない。
    await page.locator('button', { hasText: /^\s*解き直す/ }).click()
    for (const id of ids.filter((item) => !choiceChecks.includes(item))) await solve(id, true)
    await page.waitForSelector('[data-subject-practice-result]')
    assert.deepEqual(await listed(), expected)

    // すすめた単元は、結果の画面の弱点の一覧にも同じ順で出る。
    await page.locator('button', { hasText: '診断の結果へ' }).click()
    await waitScreen(`${app}Diagnostic`)
    assert.deepEqual(await page.$$eval('[data-subject-diagnostic-unit]', (rows) => rows.map((row) => row.dataset.subjectDiagnosticUnit)), round.weak.map((unit) => unit.id).slice(0, 5))

    // ふだんの演習の終わりは、まちがえた単元をすすめる。
    await screens.open(`${app}Practice`, { ids: [ids[0]], preserveOrder: true })
    await solve(ids[0], false)
    await page.waitForSelector('[data-subject-missed-units]')
    assert.deepEqual(await listed(), [[null, getSubjectQuestion(ids[0]).unitId]])
    assert.equal(await page.locator('[data-subject-round-review], [data-subject-round-pending]').count(), 0)
  })
}

test('社会：上の切り替えで範囲を替えると、その範囲の記録だけが出る。理科には切り替えがない', async () => {
  const { page } = screens
  let record = startSubjectDiagnostic(emptySubjectDiagnostics(), 'highGeography', 20_000, 3)
  for (const id of nextSubjectDiagnosticRound(record, 'highGeography')) {
    record = recordSubjectDiagnosticAnswer(record, 'highGeography', getSubjectQuestion(id).unitId, id, true)
  }
  await page.evaluate((value) => window.__subjectTest.store.setState({ subjectDiagnostics: value }), record)
  await screens.open('socialDiagnostic')
  assert.equal(await page.locator('[data-subject-diagnostic-start="social"]').count(), 1)
  assert.deepEqual(await page.$$eval('[data-subject-diagnostic-scope]', (rows) => rows.map((row) => row.innerText)), ['中学社会', '高校地理', '高校歴史'])
  await page.click('[data-subject-diagnostic-scope="highGeography"]')
  await page.waitForSelector('[data-subject-diagnostic-result="highGeography"]')
  assert.equal(Object.values(await cells()).filter((verdict) => verdict === 'ok').length, 5)
  await page.click('[data-subject-diagnostic-cell="gso-01"]')
  await page.click('[data-subject-diagnostic-scope="highHistory"]')
  await page.waitForSelector('[data-subject-diagnostic-start="highHistory"]')
  assert.deepEqual(await screens.overflow('範囲の切り替え'), [])
  // トップの入口は、選んでいる冊の範囲の進み具合を出す。
  await screens.open('socialHome', { book: 'geoSogo' })
  assert.match(await page.locator('[data-subject-diagnostic-entry]').innerText(), /高校地理・5\/49単元/)
  await screens.open('scienceDiagnostic')
  assert.equal(await page.locator('[data-subject-diagnostic-scope]').count(), 0)
})
