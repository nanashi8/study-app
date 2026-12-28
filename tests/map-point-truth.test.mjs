// 社会の地図の座標が、名前の場所と合っていること（requests/2026-12-28-reread-leftovers.json）。
import assert from 'node:assert/strict'
import test from 'node:test'
import { mapCoordinates, mapPointProblems, readMapPointLedger, realPlaceOf } from '../scripts/checks/map-point-truth.mjs'

test('地図の座標は全件読んだ記録があり、地名の表から離れていない', () => {
  assert.deepEqual(mapPointProblems(), [])
  assert.ok(new Set(mapCoordinates().map((item) => item.key)).size >= 1600)
})

test('検査は、ずれた地名と、読んでいない座標を見つける', () => {
  const ledger = readMapPointLedger()
  const items = mapCoordinates()
  const hakodate = items.find((item) => item.name === '函館' && item.kind === 'points')
  const moved = mapPointProblems([...items, { ...hakodate, lon: 142.5 }], ledger)
  assert.equal(moved.length, 1)
  assert.match(moved[0], /函館/)
  assert.match(mapPointProblems([...items, { ...hakodate, key: 'x' }], ledger)[0], /読んだ記録がない/)
  assert.equal(realPlaceOf('広島（8月6日）'), '広島')
})
