// 会話表現の場面と、調べた入試の会話文の場面の対応（requests/2026-12-24-conversation-real-turns.json の exam-scenes-covered）。
// 一覧は docs/audits/conversation-exam-scenes.json。当たる場面のない出題も、消さずに none として残す。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CONVERSATION_EPISODES } from '../src/data/conversation/index.js'

const { added, scenes } = JSON.parse(readFileSync(new URL('../docs/audits/conversation-exam-scenes.json', import.meta.url), 'utf8'))
const ids = new Set(CONVERSATION_EPISODES.map((episode) => episode.id))

test('調べた出題54件の全部に、同じ・近い・ないの判断と、当たる場面が書いてある', () => {
  assert.equal(scenes.length, 54)
  assert.equal(new Set(scenes.map(({ exam, topic }) => `${exam} ${topic}`)).size, 54)
  for (const { exam, topic, level, cover, scenes: found } of scenes) {
    const where = `${exam} ${topic}`
    assert.ok(['junior', 'senior'].includes(level), where)
    assert.ok(['same', 'near', 'none'].includes(cover), where)
    assert.equal(found.length > 0, cover !== 'none', where)
    assert.deepEqual(found.filter((id) => !ids.has(id)), [], where)
  }
  const count = (cover) => scenes.filter((scene) => scene.cover === cover).length
  assert.deepEqual([count('same'), count('near'), count('none')], [39, 8, 7])
})

test('足した24場面は、どれも同じ場面の出題を確かめてあり、もとの67場面と合わせて91場面になる', () => {
  assert.equal(new Set(added).size, 24)
  assert.equal(ids.size, 67 + 24)
  assert.deepEqual(added.filter((id) => !ids.has(id)), [])
  const asked = new Set(scenes.filter((scene) => scene.cover === 'same').flatMap((scene) => scene.scenes))
  assert.deepEqual(added.filter((id) => !asked.has(id)), [])
})
