// 会話表現の滞在で、たどり着ける状態（終えた場面の組み合わせ）を全部調べる部品。
// tests/conversation-story-routes.test.mjs と conversation-story-stay.test.mjs が使う。
//
// 状態は「終えた場面の集まり」。場面の出来と仲の深さは、相手のさそい（invites）が開くかどうかだけで行き先を変えるので、
// さそいが1つもない最も狭い状態（min）と、終えた場面を全部ぴったりで終え、分かれ道の全部の道を選んだことのある最も広い状態（max）の両方を見る。
// 間の出来・仲の組み合わせは、必ずこの2つの間に入る（さそいは行き先を足すだけで、減らさない）。
// 80万をこえる状態を数秒で調べるため、集合は数のビットで持つ。仕組み（src/lib/conversationStory.js）と同じ答えに
// なることは、crossCheck でたくさんの状態を抜き出して確かめる。
import { CONVERSATION_STAYS } from '../src/data/conversation/stays.js'
import { stayInvites } from '../src/lib/conversationStory.js'

export function exploreStay(stayId, visit = () => {}) {
  const { scenes } = CONVERSATION_STAYS[stayId]
  const invites = stayInvites(stayId)
  const count = scenes.length
  const index = new Map(scenes.map((scene, at) => [scene.id, at]))
  const bit = scenes.map((_, at) => 2 ** at)
  const after = scenes.map((scene) => scene.after.map((id) => index.get(id)))
  const invitedBy = scenes.map((scene) => invites.filter((invite) => invite.to === scene.id).map((invite) => index.get(invite.from)))
  const has = (state, at) => Math.floor(state / bit[at]) % 2 === 1

  function look(state) {
    let day = 1
    let done = 0
    let away = false
    let tripLeft = false
    for (let at = 0; at < count; at += 1) {
      if (has(state, at)) {
        day += scenes[at].days
        done += 1
        if (scenes[at].trip) away = true
      } else if (scenes[at].trip) tripLeft = true
    }
    const min = []
    const max = []
    for (let at = 0; at < count; at += 1) {
      const scene = scenes[at]
      if (has(state, at)) continue
      if (scene.last) {
        if (done === count - 1) { min.push(at); max.push(at) }
        continue
      }
      if (away && tripLeft && !scene.trip) continue
      if (!after[at].every((from) => has(state, from))) continue
      if (day >= scene.from) { min.push(at); max.push(at) } else if (invitedBy[at].some((from) => has(state, from))) max.push(at)
    }
    return { day, done, min, max }
  }

  const levels = [[0]]
  const seen = new Set([0])
  // ways … その状態へ行き着く順番の数（いちばん広い状態で数える）
  const ways = new Map([[0, 1]])
  let last = null
  for (let level = levels[0]; level.length;) {
    const next = []
    for (const state of level) {
      const view = look(state)
      visit({ state, ...view, ids: () => scenes.filter((_, at) => has(state, at)).map((scene) => scene.id) })
      if (view.done === count) last = { day: view.day, ways: ways.get(state) }
      for (const at of view.max) {
        const reached = state + bit[at]
        ways.set(reached, (ways.get(reached) ?? 0) + ways.get(state))
        if (!seen.has(reached)) { seen.add(reached); next.push(reached) }
      }
    }
    level = next
  }
  return { states: seen.size, last, sceneIds: scenes.map((scene) => scene.id) }
}
