// 会話表現の場面の長さと分かれ道（requests/2026-12-24-conversation-real-turns.json の real-turns・route-choices）。
//   ・用事の場面では6〜8回、友だちとの会話・相談・面接・討論などでは10〜15回、あなたが答えて話す（助けてもらった言い直しと、最後の気持ちの選択は数えない）
//   ・どの場面にも、選んだ答えで話の流れと、仲・さそいが変わる分かれ道が1つある。どの道でも、場面の問題は全部通る
// 場面ごとの種類と回数は docs/audits/conversation-story-turns.json の表で決める。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CONVERSATION_EPISODES, conversationEpisode, conversationFork, conversationStay, conversationTalk } from '../src/data/conversation/index.js'
import { CONVERSATION_STAY_IDS } from '../src/data/conversation/stays.js'
import { sessionQuestions, startScene } from '../src/lib/conversationStory.js'
import { emptyConversationStay } from '../src/lib/conversationStoryState.js'
import { play } from './conversation-story-play.mjs'

const TABLE = JSON.parse(readFileSync(new URL('../docs/audits/conversation-story-turns.json', import.meta.url), 'utf8'))
const RANGE = { errand: [6, 8], chat: [10, 15] }
const routesOf = (id) => conversationFork(id).choices.filter((choice) => choice.route)
const scenes = CONVERSATION_STAY_IDS.flatMap((stayId) => conversationStay(stayId).scenes.map(({ id }) => ({ stayId, id })))

test('表に91場面が全部あり、種類と回数が決めた範囲に入る', () => {
  assert.equal(CONVERSATION_EPISODES.length, 91)
  assert.deepEqual(Object.keys(TABLE).sort(), CONVERSATION_EPISODES.map((episode) => episode.id).sort())
  for (const [id, [kind, count]] of Object.entries(TABLE)) {
    assert.equal(kind, conversationEpisode(id).kind, id)
    assert.ok(count >= RANGE[kind][0] && count <= RANGE[kind][1], `${id}: ${kind} なのに${count}回`)
  }
})

test('全91場面の全部の道で、あなたが表の回数だけ話し、場面の問題を全部通る', () => {
  assert.equal(scenes.length, 91)
  for (const { stayId, id } of scenes) {
    const turns = conversationEpisode(id).turns.map((turn) => turn.id)
    for (let route = 0; route < routesOf(id).length; route += 1) {
      const session = play(startScene(stayId, emptyConversationStay(), id), 'best', 0, route)
      assert.equal(sessionQuestions(session), TABLE[id][1], `${id} 道${route}`)
      assert.deepEqual(session.items.filter((item) => item.type === 'turn').map((item) => item.id), turns, `${id} 道${route}`)
    }
  }
})

test('どの場面の分かれ道にも、道が2〜3本とまちがいがあり、道ごとに続く会話と、仲かさそいが変わる', () => {
  for (const { id } of scenes) {
    const routes = routesOf(id)
    const { choices, routes: after } = conversationFork(id)
    assert.ok(routes.length >= 2 && routes.length <= 3, `${id}: 道が${routes.length}本`)
    assert.ok(choices.length > routes.length && choices.length <= 5, `${id}: 選択肢が${choices.length}`)
    const talks = routes.map((choice) => JSON.stringify(after[choice.route].map(({ id: talk }) => [conversationTalk(talk).cue, conversationTalk(talk).choices])))
    assert.equal(new Set(talks).size, routes.length, `${id}: 続く会話が同じ道がある`)
    const ends = routes.map((choice) => JSON.stringify([choice.bonds, choice.invite?.to ?? null]))
    assert.ok(new Set(ends).size > 1, `${id}: どの道でも、仲もさそいも同じ`)
  }
})
