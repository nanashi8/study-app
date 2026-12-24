// 話題だけが変わる短い会話（requests/2026-12-24-conversation-endless-routes.json の topic-talks）。
//   ・高校受験20・大学受験20の40題。あなたが5回話し、どれも3〜5択で、ぴったり1つ・惜しい1つ・意味がちがう2つ
//   ・相手の返事はどの答えでも次の問いへつながる。調べた入試の話題のうち、場面に当たるものがなかった7つが全部ある
//   ・話せる人の全員で、せりふの人と和訳の口調がそろう
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CONVERSATION_TOPICS, CONVERSATION_TOPIC_TALKS, conversationTalk } from '../src/data/conversation/index.js'
import { CONVERSATION_PEOPLE } from '../src/data/conversation/people.js'
import { emptyConversationStory } from '../src/lib/conversationStoryState.js'
import { sessionBlocks, startTopic, topicPeople } from '../src/lib/conversationStory.js'
import { play } from './conversation-story-play.mjs'

const JAPANESE = /[ぁ-んァ-ヶ一-龠]/

test('話題は高校受験20・大学受験20で、題も始まりの言葉も全部ちがい、どれも5回話す', () => {
  assert.deepEqual(['jt-', 'st-'].map((head) => CONVERSATION_TOPICS.filter(({ id }) => id.startsWith(head)).length), [20, 20])
  for (const read of [(topic) => topic.id, (topic) => topic.title, (topic) => topic.open.en]) assert.equal(new Set(CONVERSATION_TOPICS.map(read)).size, 40)
  for (const topic of CONVERSATION_TOPICS) assert.ok(topic.talks.length >= 4 && topic.talks.length <= 5, topic.id)
  assert.equal(CONVERSATION_TOPIC_TALKS.length, CONVERSATION_TOPICS.reduce((sum, topic) => sum + topic.talks.length, 0))
  assert.equal(CONVERSATION_TOPIC_TALKS.length, 200)
})

test('全200問が3〜5択で、ぴったりが1つ、誤答に理由と相手の気持ちがあり、文と返事が全部ちがう', () => {
  let longest = 0
  for (const talk of CONVERSATION_TOPIC_TALKS) {
    const { id, choices, cue, goal } = talk
    assert.equal(conversationTalk(id).id, id)
    assert.ok(choices.length >= 3 && choices.length <= 5, id)
    assert.equal(choices.filter((choice) => choice.grade === 'best').length, 1, id)
    assert.ok(choices.some((choice) => choice.grade === 'okay') && choices.some((choice) => choice.grade === 'miss'), id)
    assert.match(goal, JAPANESE, id)
    assert.ok(cue.length >= 1, id)
    for (const read of [(choice) => choice.en, (choice) => choice.reply.en]) assert.equal(new Set(choices.map(read)).size, choices.length, id)
    for (const choice of choices) {
      for (const { en, ja } of [choice, choice.reply]) {
        assert.doesNotMatch(en, JAPANESE, id)
        assert.match(en, /[.?!”]$/, `${id} ${en}`)
        assert.match(ja, JAPANESE, id)
      }
      assert.match(choice.why, JAPANESE, `${id} ${choice.key}: 理由がない`)
      if (choice.grade !== 'best') assert.match(choice.thought, JAPANESE, `${id} ${choice.key}: 気持ちがない`)
    }
    if (choices.every((choice) => choice.grade === 'best' || choice.en.length < choices.find((row) => row.grade === 'best').en.length)) longest += 1
  }
  assert.ok(longest / CONVERSATION_TOPIC_TALKS.length < 0.5, `正解がいちばん長い問い ${longest}`)
})

test('話せる人の全員で、どの答え方でも最後まで続き、その人のせりふになり、くだけた言い方と丁寧な言い方がまじらない', () => {
  // 「わからない」の助け舟の「…」は、あなたの言い方の引用なので、相手の口調には数えない
  let checked = 0
  for (const topic of CONVERSATION_TOPICS) {
    const people = topicPeople(topic)
    assert.ok(people.length >= 1, topic.id)
    for (const person of people) for (const answer of ['best', 'okay', 'miss', 'unknown']) {
      const ended = play(startTopic(topic.id, person, { seed: 2 }), answer)
      assert.equal(ended.answers.length, topic.talks.length)
      const lines = sessionBlocks(ended, emptyConversationStory()).filter((block) => block.en)
      assert.deepEqual([...new Set(lines.map((line) => line.who))].sort(), [person, 'you'].sort(), `${topic.id} ${person}`)
      for (const line of lines) assert.doesNotMatch(line.ja, /[{}｜|]/, `${topic.id} ${person}: 口調の印が残っている`)
      if (CONVERSATION_PEOPLE[person].plain) for (const line of lines.filter((row) => row.who === person)) assert.doesNotMatch(line.ja.replace(/「[^」]*」/gu, ''), /(?:です|ます|ました|ません)[。？！]/u, `${topic.id} ${person}: ${line.ja}`)
      checked += 1
    }
  }
  assert.ok(checked >= 160 * 2, `調べた会話 ${checked}`)
})

test('調べた入試の出題のうち、当たる場面がなかった7つの話題が、全部、話題の会話にある', () => {
  const { scenes } = JSON.parse(readFileSync(new URL('../docs/audits/conversation-exam-scenes.json', import.meta.url), 'utf8'))
  const none = scenes.filter((scene) => scene.cover === 'none')
  const ids = new Set(CONVERSATION_TOPICS.map((topic) => topic.id))
  assert.equal(none.length, 7)
  assert.equal(new Set(none.flatMap((scene) => scene.topics ?? [])).size, 7)
  for (const scene of none) assert.ok(scene.topics?.length && scene.topics.every((id) => ids.has(id)), scene.topic)
})
