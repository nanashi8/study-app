// 会話表現の教材の、また会ったときのあいさつと復習（requests/2026-12-23-conversation-story.json の revisit-review）。
//   ・全部の人に会いに行け、2回目・3回目はその回数に合う言葉で始まり、前の出来で一言が変わる
//   ・惜しい・ちがう・わからないだった問題の全件が、ぴったりで答え直すまで復習を待ち、別の会話で必ず出る
import test from 'node:test'
import assert from 'node:assert/strict'
import { CONVERSATION_TURNS, conversationEpisode, conversationStay, conversationTurn, conversationTurnsForStage } from '../src/data/conversation/index.js'
import { CONVERSATION_GREETINGS, CONVERSATION_PARTINGS, CONVERSATION_REMARKS, conversationGreeting } from '../src/data/conversation/greetings.js'
import { CONVERSATION_PEOPLE } from '../src/data/conversation/people.js'
import { CONVERSATION_NOT_VISITED, CONVERSATION_STAY_IDS } from '../src/data/conversation/stays.js'
import {
  WALK_LIMIT,
  advanceSession,
  answerSession,
  closingLine,
  finishSession,
  openScenes,
  peopleMet,
  sessionBlocks,
  sessionComplete,
  startScene,
  startVisit,
  startWalk,
  visitablePeople,
} from '../src/lib/conversationStory.js'
import { emptyConversationStay } from '../src/lib/conversationStoryState.js'

const run = (start, answer) => {
  let session = start
  for (;;) {
    session = answerSession(session, typeof answer === 'function' ? answer(session) : answer)
    if (sessionComplete(session)) return session
    session = advanceSession(session)
  }
}

const liveThrough = (stayId, answer) => {
  let stay = emptyConversationStay()
  for (;;) {
    const [scene] = openScenes(stayId, stay)
    if (!scene) return stay
    stay = finishSession(stay, run(startScene(stayId, stay, scene.id), answer)).stay
  }
}

test('会いに行くと、2回目・3回目は回数に合う言葉で始まり、4回目からは言葉が入れかわる', () => {
  assert.match(CONVERSATION_GREETINGS.friend.third[0].en, /three times/)
  const visited = new Set()
  for (const stayId of CONVERSATION_STAY_IDS) {
    const base = liveThrough(stayId, 'best')
    for (const { person } of visitablePeople(stayId, base)) {
      visited.add(person)
      const { kind } = CONVERSATION_PEOPLE[person]
      const heard = []
      for (const times of [1, 2, 3, 4]) {
        for (const grade of ['best', 'okay', 'miss']) {
          const stay = { ...base, met: { ...base.met, [person]: times }, last: { ...base.last, [person]: grade } }
          const session = run(startVisit(stayId, stay, person), 'best')
          const blocks = sessionBlocks(session)
          assert.equal(session.times, times + 1)
          assert.deepEqual([blocks[0].who, blocks[0].en], [person, conversationGreeting(kind, times + 1).en], `${person} ${times + 1}回目`)
          assert.equal(blocks[1].en, CONVERSATION_REMARKS[kind][grade][0], `${person} 前の出来 ${grade}`)
          assert.ok(CONVERSATION_PARTINGS[kind].some((line) => line.en === closingLine(session).en))
          assert.equal(finishSession(stay, session).stay.met[person], times + 1)
          if (grade === 'best') heard.push(blocks[0].en)
        }
      }
      assert.equal(new Set(heard).size, heard.length, `${person}: 同じあいさつが続く`)
    }
    // 会いに行けないのは、その滞在でもう会う場のない人だけ
    const missing = peopleMet(base).filter((person) => !visited.has(person) && !CONVERSATION_NOT_VISITED[stayId].includes(person))
    assert.deepEqual(missing, [], stayId)
  }
  // 名前のある人のうち、会いに行けない人は、その場かぎりの係の人だけ
  const people = Object.keys(CONVERSATION_PEOPLE).filter((person) => !['scene', 'you', 'stranger'].includes(CONVERSATION_PEOPLE[person].kind))
  assert.deepEqual(people.filter((person) => !visited.has(person)), ['officer', 'lane', 'guide', 'agent', 'driver', 'novak'])
})

test('同じ相手と別の場面で会うと、場面の始まりにもまた会ったあいさつが出る', () => {
  let greeted = 0
  for (const stayId of CONVERSATION_STAY_IDS) {
    for (const scene of conversationStay(stayId).scenes.filter((item) => item.greet)) {
      const met = { ...emptyConversationStay(), met: { [scene.greet]: 1 } }
      const hello = sessionBlocks(startScene(stayId, met, scene.id)).find((block) => block.key === 'hello')
      assert.equal(hello?.en, conversationGreeting(CONVERSATION_PEOPLE[scene.greet].kind, 2).en, scene.id)
      assert.equal(sessionBlocks(startScene(stayId, emptyConversationStay(), scene.id)).some((block) => block.key === 'hello'), false, `${scene.id}: 初対面なのにまた会ったと言う`)
      greeted += 1
    }
  }
  assert.ok(greeted >= 6)
})

test('全問の復習が、場面とは別の会話で、同じ表現を確かめる', () => {
  for (const turn of CONVERSATION_TURNS) {
    const main = new Set(turn.cue.filter((line) => line.en).map((line) => line.en))
    assert.ok(turn.again.cue.every((line) => !main.has(line.en)), `${turn.id}: 場面と同じせりふ`)
    assert.equal(turn.again.cue.length, 1)
    assert.notEqual(turn.again.setup, conversationEpisode(turn.episode).call)
  }
})

test('惜しい・ちがう・わからないだった問題は全件、ぴったりで答え直すまで復習を待ち、町を歩くと必ず出る', () => {
  for (const stayId of CONVERSATION_STAY_IDS) {
    const all = conversationTurnsForStage(conversationStay(stayId).stage).map((turn) => turn.id).sort()
    for (const wrong of ['okay', 'miss', 'unknown']) {
      let stay = liveThrough(stayId, wrong)
      assert.deepEqual([...stay.queue].sort(), all, `${stayId} ${wrong}: 復習を待たない問題がある`)
      // 復習でまたまちがえても、待つ問題は減らない
      stay = finishSession(stay, run(startWalk(stayId, stay), wrong)).stay
      assert.equal(stay.queue.length, all.length)
      // ぴったりで答え直すと、歩くたびに減って、最後は全部なくなる
      const seen = new Set()
      for (let left = stay.queue.length; left > 0; left = stay.queue.length) {
        const session = startWalk(stayId, stay)
        assert.ok(session.items.every((item) => item.type === 'again'))
        session.items.forEach((item) => seen.add(item.id))
        stay = finishSession(stay, run(session, 'best')).stay
        assert.equal(stay.queue.length, Math.max(0, left - WALK_LIMIT))
      }
      assert.deepEqual([...seen].sort(), all)
    }
  }
})

test('まちがえた問題は、次の場面へ行く途中と、その人に会いに行ったときにも先に出る', () => {
  for (const stayId of CONVERSATION_STAY_IDS) {
    let stay = emptyConversationStay()
    let detours = 0
    for (;;) {
      const [scene] = openScenes(stayId, stay)
      if (!scene) break
      const session = startScene(stayId, stay, scene.id)
      const again = session.items.filter((item) => item.type === 'again')
      detours += again.length
      assert.ok(again.every((item) => stay.queue.includes(item.id)), scene.id)
      for (const { person, waiting } of visitablePeople(stayId, stay).filter((item) => item.waiting)) {
        const items = startVisit(stayId, stay, person).items
        assert.ok(items.slice(0, Math.min(waiting, items.length)).every((item) => stay.queue.includes(item.id) && conversationTurn(item.id).again.cue.at(-1).who === person))
      }
      stay = finishSession(stay, run(session, 'miss')).stay
    }
    assert.ok(detours >= 50, `${stayId}: 途中の復習 ${detours}`)
  }
})
