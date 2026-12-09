// 社会・理科の単元のページの要点の黒塗り（依頼台帳 requests/2026-12-03-subject-point-blackout.json の blackout-tap-reveal）。
// 2026-12-03 利用者「出題箇所や重要語句、黒塗りにして、タッチすれば見て、すぐ確認できる機能」。
// 母集団：中学の社会・理科の全102単元の要点のページ。375px の Chromium で全単元を開き、
//   ・黒塗りに切り替えると、要点の重要語句と出題箇所がすべて黒い帯で隠れる（文字は透明）
//   ・1か所を押すとそこだけ見え、もう一度押すと隠れる
//   ・全部見る・全部隠すが全部の箇所に効く
//   ・読みがな（ruby）と図の数が、黒塗りの前後で変わらない
//   ・黒塗りの間も、全部見たときも、横にはみ出さない
// を確かめる。
// 2026-12-03 利用者「高校の社会も同じように黒塗りの品質を監査しなさい。」（requests/2026-12-03-high-social-mask-quality.json の hs-mask-screen）
// から、高校の社会（地理総合・歴史総合・地理探究・日本史探究）の全139単元のページも同じように確かめる（あわせて241単元）。
// 2026-12-04 利用者「全教科の、黒塗りする部分の黒塗り前を赤塗りで統一してしなさい。」（requests/2026-12-04-high-school-common-test-expand.json の red-unified）
// から、黒塗りの前の隠す箇所と、押して見えた箇所が、どれも同じ赤い字（下線・下地なし）であることも確かめる。2026-12-04 の利用者「赤字ではなく黒字で背景を赤色にできないか？赤色でマーカーしているみたいに。」で、黒い字に赤いマーカー（下線なし）に変えた（requests/2026-12-04-subject-mask-red-marker.json）。
// 2026-12-04、高校の物理の全32単元も同じように確かめる（あわせて273単元）。同じ日、化学の全32単元も足した（あわせて305単元。requests/2026-12-04-high-school-common-test-100.json の blackout-quality）。
// 2026-12-09 利用者「黒塗りで確かめるを、画面下部のコントロールに入れて、画面をスクロールしても切り替えられるようにしなさい。」
// （requests/2026-12-09-subject-mask-in-dock.json の mask-all-units-via-dock）から、黒塗りの切り替え・全部見る・全部隠すは
// 下部の枠の「黒塗り」にあり、本文をいちばん下までスクロールしたあとも見えていて、ほかの物に覆われずに押せることも確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { startSubjectScreens } from './subject-screen-harness.mjs'
import { maskUnits } from '../scripts/checks/subject-point-mask-quality.mjs'

let screens

before(async () => {
  screens = await startSubjectScreens({ cacheDir: 'node_modules/.vite-subject-blackout-test' })
})

after(async () => {
  await screens?.close()
})

const screenOf = (unit) => (unit.subject === 'science' ? 'scienceUnit' : 'socialUnit')

// 本文をいちばん下までスクロールし、下部の枠の黒塗りの操作が画面の中に見えていて、真ん中を押すとその操作に当たるか。
const scrollToEndAndFindDockControls = () => screens.page.evaluate(() => {
  const section = document.querySelector('[data-subject-unit-points]')
  for (let node = section.parentElement; node; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight + 1 && ['auto', 'scroll'].includes(getComputedStyle(node).overflowY)) node.scrollTop = node.scrollHeight
  }
  const problems = []
  for (const name of ['data-subject-mask-toggle', 'data-subject-mask-show-all', 'data-subject-mask-hide-all']) {
    const found = document.querySelectorAll(`[${name}]`)
    if (found.length !== 1) { problems.push(`${name} が ${found.length} 個`); continue }
    const button = found[0]
    if (!button.closest('[data-study-dock-panel="mask"]')) problems.push(`${name} が下部の枠の「黒塗り」にない`)
    const rect = button.getBoundingClientRect()
    if (rect.top < 0 || rect.bottom > window.innerHeight || rect.left < 0 || rect.right > window.innerWidth) problems.push(`${name} が画面の外`)
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
    if (!hit || !button.contains(hit)) problems.push(`${name} がほかの物に覆われている`)
  }
  const scrolled = [...document.querySelectorAll('*')].some((node) => node.contains(section) && node.scrollTop > 0)
  return { problems, scrolled }
})

const pointsState = () => screens.page.evaluate(() => {
  const section = document.querySelector('[data-subject-unit-points]')
  const masks = [...section.querySelectorAll('button.subject-mask')]
  return {
    masks: masks.length,
    shown: masks.filter((button) => button.getAttribute('aria-pressed') === 'true').length,
    hiddenVisible: masks.filter((button) => button.getAttribute('aria-pressed') !== 'true')
      .filter((button) => getComputedStyle(button).color !== 'rgba(0, 0, 0, 0)').length,
    open: section.querySelectorAll('.subject-mask-open').length,
    // 黒塗りする箇所の色：黒塗りの前（.subject-mask-open）と押して見えた箇所が、黒い字に赤いマーカーで、下線がない
    // （requests/2026-12-04-subject-mask-red-marker.json）。
    notMarker: [...section.querySelectorAll('.subject-mask-open, button.subject-mask[aria-pressed="true"]')]
      .filter((element) => {
        const style = getComputedStyle(element)
        return style.color !== 'rgb(17, 24, 39)' || style.textDecorationLine !== 'none'
          || style.backgroundColor !== 'rgb(252, 165, 165)'
      }).length,
    ruby: section.querySelectorAll('ruby').length,
    figures: section.querySelectorAll('svg').length,
    text: section.innerText.length,
  }
})

test('中学102単元と高校の社会139単元・物理32単元・化学32単元の要点で、いちばん下までスクロールしても下部の枠の「黒塗り」の操作が見えて押せ、黒塗りする箇所は黒塗りの前も見えたときも黒い字に赤いマーカーで、黒塗り・押して見る・もう一度押して隠す・全部見る・全部隠すが働き、375pxではみ出さない', { timeout: 30 * 60_000 }, async () => {
  const units = maskUnits()
  assert.equal(units.length, 305)
  const { page, open, settle, overflow } = screens
  const problems = []
  let scrolledUnits = 0
  for (const unit of units) {
    await open(screenOf(unit), { unitId: unit.id })
    const plain = await pointsState()
    if (!plain.open) problems.push(`${unit.id}: 黒塗りの前に、隠す箇所が1つもない`)
    if (plain.notMarker) problems.push(`${unit.id}: 黒塗りの前の隠す箇所 ${plain.notMarker} か所が黒い字に赤いマーカーでない`)
    if (plain.masks) problems.push(`${unit.id}: 黒塗りの前から隠れている`)

    // 本文をいちばん下までスクロールしてから、下部の枠で黒塗りにする。
    const dock = await scrollToEndAndFindDockControls()
    problems.push(...dock.problems.map((problem) => `${unit.id}: いちばん下までスクロールしたとき、${problem}`))
    if (dock.scrolled) scrolledUnits += 1
    await page.click('[data-subject-mask-toggle]')
    await settle()
    const masked = await pointsState()
    if (masked.masks !== plain.open) problems.push(`${unit.id}: 隠す箇所 ${plain.open} のうち黒塗りは ${masked.masks}`)
    if (masked.shown) problems.push(`${unit.id}: 黒塗りにした直後から ${masked.shown} か所見えている`)
    if (masked.hiddenVisible) problems.push(`${unit.id}: 黒塗りの文字が ${masked.hiddenVisible} か所透けている`)
    if (masked.ruby !== plain.ruby) problems.push(`${unit.id}: 読みがなが ${plain.ruby}→${masked.ruby}`)
    if (masked.figures !== plain.figures) problems.push(`${unit.id}: 図が ${plain.figures}→${masked.figures}`)
    problems.push(...await overflow(`${unit.id} 黒塗り`))

    const first = page.locator('[data-subject-unit-points] button.subject-mask').first()
    await first.click()
    await settle()
    const one = await pointsState()
    if (one.shown !== 1 || (await first.getAttribute('aria-pressed')) !== 'true') problems.push(`${unit.id}: 1か所押して見えたのが ${one.shown} か所`)
    await first.click()
    await settle()
    if ((await pointsState()).shown !== 0) problems.push(`${unit.id}: もう一度押しても隠れない`)

    await page.click('[data-subject-mask-show-all]')
    await settle()
    const all = await pointsState()
    if (all.shown !== all.masks) problems.push(`${unit.id}: 全部見るで ${all.masks} か所のうち ${all.shown} か所`)
    if (all.notMarker) problems.push(`${unit.id}: 見えた箇所 ${all.notMarker} か所が黒い字に赤いマーカーでない`)
    problems.push(...await overflow(`${unit.id} 全部見る`))
    await page.click('[data-subject-mask-hide-all]')
    await settle()
    if ((await pointsState()).shown !== 0) problems.push(`${unit.id}: 全部隠すのあとも見えている`)

    await page.click('[data-subject-mask-toggle]')
    await settle()
    const back = await pointsState()
    if (back.masks || back.open !== plain.open) problems.push(`${unit.id}: 黒塗りを切ってももとにもどらない`)
  }
  assert.deepEqual(problems, [])
  // スクロールして確かめたこと（要点が画面より長い単元が、実際に下まで送られた）。
  assert.ok(scrolledUnits >= units.length * 0.9, `スクロールできた単元が ${scrolledUnits}/${units.length}`)
})
