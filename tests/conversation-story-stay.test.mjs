// 会話表現の教材の滞在の進み（requests/2026-12-23-conversation-story.json の stay-widens）。
//   ・章で区切らず、場面を終えるたびに滞在の日数が進む
//   ・日数が進むほど、行ける場所・会った人・会話の中でできることが増え、一度に選べる行き先も広がる
//   ・教材の画面・データの文言に「章」の言葉がない
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { CONVERSATION_EPISODES, conversationEpisode, conversationStay } from '../src/data/conversation/index.js'
import { CONVERSATION_PEOPLE, CONVERSATION_PLACES } from '../src/data/conversation/people.js'
import { CONVERSATION_SKILLS, CONVERSATION_STAY_IDS } from '../src/data/conversation/stays.js'
import {
  answerSession,
  advanceSession,
  comingScenes,
  conversationSkills,
  finishSession,
  openScenes,
  peopleMet,
  placesInReach,
  sessionComplete,
  startScene,
  stayDay,
  stayPeriod,
  visitablePeople,
} from '../src/lib/conversationStory.js'
import { emptyConversationStay } from '../src/lib/conversationStoryState.js'
import { exploreStay } from './conversation-story-states.mjs'

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length

/** 行き先を seed で選びながら滞在を最後まで過ごし、場面を選ぶ前ごとの広がりを返す。 */
function live(stayId, seed, answerOf = () => 'best') {
  let value = seed
  const next = () => {
    value = (value * 1103515245 + 12345) % 2147483648
    return value / 2147483648
  }
  let stay = emptyConversationStay()
  const steps = []
  for (;;) {
    const open = openScenes(stayId, stay)
    const day = stayDay(stayId, stay)
    steps.push({
      day,
      period: stayPeriod(stayId, day).title,
      open: open.length,
      places: placesInReach(stayId, stay).length,
      people: peopleMet(stay).length,
      visits: visitablePeople(stayId, stay).length,
      skills: conversationSkills(stayId, stay).length,
    })
    if (!open.length) return { steps, stay }
    let session = startScene(stayId, stay, open[Math.floor(next() * open.length)].id)
    for (;;) {
      session = answerSession(session, answerOf(next))
      if (sessionComplete(session)) break
      session = advanceSession(session)
    }
    stay = finishSession(stay, session).stay
  }
}

test('場面を終えるたびに日数・行ける場所・会った人・できることは減らずに増え、最後は全部に届く', () => {
  for (const stayId of CONVERSATION_STAY_IDS) {
    const plan = conversationStay(stayId)
    const places = new Set(plan.scenes.map((scene) => conversationEpisode(scene.id).place))
    for (let seed = 1; seed <= 40; seed += 1) {
      const { steps, stay } = live(stayId, seed * 31, (next) => ['best', 'okay', 'miss', 'unknown'][Math.floor(next() * 4)])
      for (const key of ['day', 'places', 'people', 'visits', 'skills']) {
        for (let at = 1; at < steps.length; at += 1) assert.ok(steps[at][key] >= steps[at - 1][key], `${stayId} ${seed}: ${key} が減った（${at}場面め）`)
      }
      assert.equal(steps[0].day, 1)
      assert.equal(steps.at(-1).day, 365)
      assert.equal(steps.at(-1).places, places.size)
      assert.deepEqual(conversationSkills(stayId, stay), CONVERSATION_SKILLS.map((skill) => skill.id))
      // 日数の段を全部通る
      assert.deepEqual([...new Set(steps.map((step) => step.period))], plan.periods.map((period) => period.title))
    }
  }
})

test('着いたばかりは行き先が1つで、慣れるほど一度に選べる行き先が増える', () => {
  for (const stayId of CONVERSATION_STAY_IDS) {
    const { periods } = conversationStay(stayId)
    assert.equal(openScenes(stayId, emptyConversationStay()).length, 1)
    const by = new Map(periods.map((period) => [period.title, []]))
    for (let seed = 1; seed <= 60; seed += 1) {
      for (const step of live(stayId, seed * 53).steps.slice(0, -1)) by.get(step.period).push(step)
    }
    const average = (at, key) => mean(by.get(periods[at].title).map((step) => step[key]))
    for (let at = 1; at < periods.length; at += 1) {
      for (const key of ['places', 'visits']) assert.ok(average(at, key) > average(at - 1, key), `${stayId}: ${periods[at].title} の ${key} が前の段より広くない`)
    }
    assert.ok(average(1, 'open') > average(0, 'open'), `${stayId}: 慣れてきた段の行き先が、着いたばかりより多くない`)
    // たどり着ける状態の全件で、いちばん広い所では10か所をこえる中から選べる
    let widest = 0
    exploreStay(stayId, (view) => { widest = Math.max(widest, view.max.length) })
    assert.ok(widest >= 10, `${stayId}: 最大 ${widest}`)
  }
})

test('全部の場所・全部の登場人物に会い、日数で開く所は前もって見える', () => {
  const usedPlaces = new Set(CONVERSATION_EPISODES.map((episode) => episode.place))
  assert.deepEqual(Object.keys(CONVERSATION_PLACES).filter((place) => !usedPlaces.has(place)), [])
  const speakers = new Set(CONVERSATION_EPISODES.flatMap((episode) => [
    episode.who,
    ...Object.values(episode.end).map((line) => line.who),
    ...episode.turns.flatMap((turn) => [...turn.cue, ...turn.again.cue].map((line) => line.who)),
  ]))
  assert.deepEqual(Object.keys(CONVERSATION_PEOPLE).filter((person) => !speakers.has(person)), [])
  assert.deepEqual([...speakers].filter((person) => !CONVERSATION_PEOPLE[person]), [])
  for (const stayId of CONVERSATION_STAY_IDS) {
    const coming = comingScenes(stayId, emptyConversationStay())
    assert.equal(coming.length, 3)
    assert.ok(coming.every((scene, at) => scene.from > 1 && (at === 0 || scene.from >= coming[at - 1].from)))
  }
})

test('教材の画面・滞在の進み・場面の題と始まりの文言に「章」がない', () => {
  // せりふの中の「教科書のこの章」は、章立てではないので見ない。
  const screens = readdirSync(new URL('../src/screens/', import.meta.url)).filter((name) => name.startsWith('Conversation'))
  assert.equal(screens.length, 3, screens.join(' '))
  const texts = [
    ...screens.map((name) => [name, readFileSync(new URL(`../src/screens/${name}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '')]),
    ...CONVERSATION_STAY_IDS.map((stayId) => [stayId, JSON.stringify(conversationStay(stayId))]),
    ...CONVERSATION_EPISODES.map((episode) => [episode.id, `${episode.title} ${episode.call}`]),
  ]
  assert.deepEqual(texts.filter(([, text]) => /章|チャプター|chapter/i.test(text)).map(([where]) => where), [])
})
