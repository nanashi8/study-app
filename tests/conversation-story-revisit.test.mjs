// 会話表現の教材の、また会ったときのあいさつと復習（requests/2026-12-23-conversation-story.json の revisit-review）。
//   ・人に会いに行け、2回目・3回目はその回数に合う言葉で始まり、前の出来で一言が変わる
//   ・惜しい・ちがう・わからないだった問題の全件が、ぴったりで答え直すまで復習を待ち、別の会話で必ず出る
import test from 'node:test'
import assert from 'node:assert/strict'
import { CONVERSATION_EPISODES, CONVERSATION_TURNS, conversationEpisode, conversationStay, conversationTurn, conversationTurnsForStage } from '../src/data/conversation/index.js'
import { CONVERSATION_GREETINGS, CONVERSATION_PARTINGS, CONVERSATION_REMARKS, conversationGreeting } from '../src/data/conversation/greetings.js'
import { CONVERSATION_PEOPLE } from '../src/data/conversation/people.js'
import { CONVERSATION_NOT_VISITED, CONVERSATION_STAY_IDS } from '../src/data/conversation/stays.js'
import {
  KNOWN_TIMES,
  WALK_LIMIT,
  closingLine,
  finishSession,
  peopleMet,
  sessionBlocks,
  startScene,
  startVisit,
  startWalk,
  visitablePeople,
} from '../src/lib/conversationStory.js'
import { emptyConversationStay, emptyConversationStory } from '../src/lib/conversationStoryState.js'
import { keepTalking, play as run, random, storyWith } from './conversation-story-play.mjs'

const LEVELS = [['junior', 'first'], ['senior', 'second']]

/** その範囲の場面を、全部1回ずつ話した記録。 */
const liveThrough = (level, answer) => CONVERSATION_EPISODES.filter((episode) => episode.stage === level)
  .reduce((story, { id }) => finishSession(story, run(startScene(story, id), answer)), { ...emptyConversationStory(), level })
const queued = (story) => CONVERSATION_STAY_IDS.flatMap((id) => story.stays[id].queue)

// 高校受験の場面で会う人。大学受験の場面では、最初から知り合いとして話す。
const known = new Set(peopleMet(liveThrough('junior', 'best').stays.first))

test('会いに行くと、2回目・3回目は回数に合う言葉で始まり、4回目からは言葉が入れかわる', () => {
  assert.match(CONVERSATION_GREETINGS.shop.third[0].en, /third talk/)
  // 毎日会う友だち・家族・先生・会社の人は「会うのは3回目」のように数えない
  for (const kind of ['friend', 'family', 'teacher', 'work']) {
    for (const line of Object.values(CONVERSATION_GREETINGS[kind]).flat()) assert.doesNotMatch(line.en, /\b(second|twice|third|three)\b/i, line.en)
  }
  const visited = new Set()
  for (const [level, stayId] of LEVELS) {
    const base = liveThrough(level, 'best')
    const stay = base.stays[stayId]
    const at = (change) => ({ ...base, stays: { ...base.stays, [stayId]: { ...stay, ...change } } })
    for (const { person } of visitablePeople(base)) {
      visited.add(person)
      const { kind } = CONVERSATION_PEOPLE[person]
      const heard = []
      // 前からの知り合いには、大学受験の範囲で「3回目」と言わない（4回目からのあいさつで始まる）
      const again = level === 'senior' && known.has(person)
      for (const times of again ? [KNOWN_TIMES, KNOWN_TIMES + 1] : [1, 2, 3, 4]) {
        for (const grade of ['best', 'okay', 'miss']) {
          const story = at({ met: { ...stay.met, [person]: times }, last: { ...stay.last, [person]: grade } })
          const session = run(startVisit(story, person), 'best')
          const blocks = sessionBlocks(session, story)
          assert.equal(session.times, times + 1)
          assert.deepEqual([blocks[0].who, blocks[0].en], [person, conversationGreeting(kind, times + 1).en], `${person} ${times + 1}回目`)
          assert.equal(blocks[1].en, CONVERSATION_REMARKS[kind][grade][0], `${person} 前の出来 ${grade}`)
          assert.ok(CONVERSATION_PARTINGS[kind].some((line) => line.en === closingLine(session).en))
          assert.equal(finishSession(story, session).stays[stayId].met[person], times + 1)
          if (grade === 'best') heard.push(blocks[0].en)
        }
      }
      assert.equal(new Set(heard).size, heard.length, `${person}: 同じあいさつが続く`)
      if (again) assert.equal(startVisit(at({ met: { ...stay.met, [person]: 1 } }), person).times, KNOWN_TIMES + 1)
    }
    const missing = peopleMet(stay).filter((person) => !visited.has(person) && !CONVERSATION_NOT_VISITED[stayId].includes(person))
    assert.deepEqual(missing, [], level)
  }
  // 名前のある人のうち、会いに行けない人は、その場かぎりの係の人だけ
  const people = Object.keys(CONVERSATION_PEOPLE).filter((person) => !['scene', 'you', 'stranger'].includes(CONVERSATION_PEOPLE[person].kind))
  assert.deepEqual(people.filter((person) => !visited.has(person)), ['officer', 'dad', 'lane', 'guide', 'agent', 'driver', 'novak'])
})

test('同じ相手と別の場面で会うと、場面の始まりにもまた会ったあいさつが出る', () => {
  let greeted = 0
  for (const stayId of CONVERSATION_STAY_IDS) {
    for (const [id, greeter] of Object.entries(conversationStay(stayId).greets)) {
      const story = storyWith(stayId, { ...emptyConversationStay(), met: { [greeter]: 1 } })
      const blocks = sessionBlocks(run(startScene(story, id)), story)
      const at = blocks.findIndex((block) => block.key === 'hello')
      assert.equal(blocks[at]?.en, conversationGreeting(CONVERSATION_PEOPLE[greeter].kind, 2).en, id)
      // あいさつは、その人が初めて話すせりふのすぐ前に言う（ほかの人と話しているうちには言わない）
      assert.equal(blocks.findIndex((block) => block.type === 'line' && block.who === greeter), at, id)
      assert.equal(blocks[at + 1].who, greeter, id)
      assert.equal(sessionBlocks(run(startScene(emptyConversationStory(), id))).some((block) => block.key === 'hello'), false, `${id}: 初対面なのにまた会ったと言う`)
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
  for (const [level] of LEVELS) {
    const all = conversationTurnsForStage(level).map((turn) => turn.id).sort()
    for (const wrong of ['okay', 'miss', 'unknown']) {
      let story = liveThrough(level, wrong)
      assert.deepEqual(queued(story).sort(), all, `${level} ${wrong}: 復習を待たない問題がある`)
      // 復習でまたまちがえても、待つ問題は減らない
      story = finishSession(story, run(startWalk(story), wrong))
      assert.equal(queued(story).length, all.length)
      // ぴったりで答え直すと、歩くたびに減って、最後は全部なくなる
      const seen = new Set()
      for (let left = queued(story).length; left > 0; left = queued(story).length) {
        const session = startWalk(story)
        assert.ok(session.items.every((item) => item.type === 'again'))
        session.items.forEach((item) => seen.add(item.id))
        story = finishSession(story, run(session, 'best'))
        assert.equal(queued(story).length, Math.max(0, left - WALK_LIMIT))
      }
      assert.deepEqual([...seen].sort(), all)
    }
  }
})

test('まちがえた問題は、別の人に会いに行く途中と、その人に会いに行ったときにも先に出て、場所を移ってすぐの場面には出ない', () => {
  for (const level of ['junior', 'senior', 'both']) {
    let detours = 0
    keepTalking(level, 200, random(41), ({ session, before }) => {
      if (session.kind !== 'scene') return
      const waiting = new Set(queued(before))
      const again = session.items.filter((item) => item.type === 'again')
      detours += again.length
      if (session.by === 'move') assert.equal(again.length, 0, session.episode)
      assert.ok(again.every((item) => waiting.has(item.id)) || !again.some((item) => waiting.has(item.id)), session.episode)
      for (const { person, waiting: count } of visitablePeople(before).filter((item) => item.waiting)) {
        const { items } = startVisit(before, person)
        assert.ok(items.slice(0, Math.min(count, items.length)).every((item) => waiting.has(item.id) && conversationTurn(item.id).again.cue.at(-1).who === person))
      }
    }, ['miss'])
    assert.ok(detours >= 20, `${level}: 途中の復習 ${detours}`)
  }
})
