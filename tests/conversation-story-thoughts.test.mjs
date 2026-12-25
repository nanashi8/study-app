// 会話表現の教材で、答えを聞いた相手がどう思ったかを確かめられること
// （requests/2026-12-23-conversation-flow-relations.json の partner-thoughts）。
//   ・全問と、別の会話の復習の全問の、3つの言い方と「わからない」の全部に、相手の気持ちがある
//   ・気持ちの選択（場面の終わりと、気持ちだけを選ぶ場面の3段）の3つの言い方の全部に、相手の気持ちがある
//   ・自分の応答の吹き出しは全部、出来の色と解説を持つ（requests/2026-12-25-conversation-answer-colors.json の tones-data）
import test from 'node:test'
import assert from 'node:assert/strict'
import { CONVERSATION_EPISODES, CONVERSATION_TALKS, CONVERSATION_TOPIC_TALKS, CONVERSATION_TURNS } from '../src/data/conversation/index.js'
import { CONVERSATION_UNKNOWN_THOUGHTS } from '../src/data/conversation/greetings.js'
import { CONVERSATION_PEOPLE } from '../src/data/conversation/people.js'
import { CONVERSATION_SIDES } from '../src/data/conversation/sides.js'
import { answerSession, finishSession, latestThought, pickReviewOf, reviewOf, sessionBlocks, startPractice, startScene, startSide } from '../src/lib/conversationStory.js'
import { emptyConversationStory } from '../src/lib/conversationStoryState.js'
import { play } from './conversation-story-play.mjs'

const JAPANESE = /[ぁ-んァ-ヶ一-龠]/
/** 気持ちは相手の心の中の言葉。採点の言葉・数値・英文だけの文は書かない。 */
function checkThought(thought, where) {
  assert.equal(typeof thought, 'string', where)
  assert.ok(thought.length >= 6 && thought.length <= 60, `${where}: 長さ ${thought.length} ${thought}`)
  assert.match(thought, JAPANESE, where)
  assert.match(thought, /[。！？…]$/, `${where}: ${thought}`)
  assert.doesNotMatch(thought, /不正解|採点|満点|ポイント|好感度|親密度|レベル/, `${where}: ${thought}`)
}

test('全問と全部の復習で、どの言い方にも「わからない」にも、相手の気持ちが出る', () => {
  assert.equal(CONVERSATION_TURNS.length, 365)
  let count = 0
  for (const turn of CONVERSATION_TURNS) {
    for (const type of ['turn', 'again']) {
      const start = { ...startPractice([turn.id]), kind: type === 'turn' ? 'practice' : 'walk', items: [{ type, id: turn.id }] }
      const cue = type === 'turn' ? turn.cue : turn.again.cue
      const partner = cue.findLast((line) => line.who !== 'you' && line.who !== 'scene').who
      const thoughts = ['best', 'okay', 'miss', 'unknown'].map((answer) => {
        const review = reviewOf(answerSession(start, answer), 0)
        assert.equal(review.partner, partner, turn.id)
        checkThought(review.thought, `${turn.id} ${type} ${answer}`)
        // ほかの言い方だったらどう思ったかも、答え合わせに出せる
        for (const choice of review.choices) checkThought(choice.thought, `${turn.id} ${type} ${choice.grade}`)
        count += 1
        return review.thought
      })
      assert.equal(new Set(thoughts).size, 4, `${turn.id} ${type}: 同じ気持ちがある`)
      assert.equal(reviewOf(start, 0).thought, null, '答える前に気持ちが見える')
    }
  }
  assert.equal(count, 365 * 2 * 4)
})

test('話題の会話の全問で、どの言い方にも「わからない」にも、相手の気持ちが出る', () => {
  for (const talk of CONVERSATION_TOPIC_TALKS) {
    for (const answer of [...talk.choices.map((choice) => choice.key), 'unknown']) {
      const { thought, partner } = reviewOf(answerSession(startPractice([talk.id]), answer), 0)
      assert.ok(CONVERSATION_PEOPLE[partner].name, talk.id)
      if (answer !== 'best') checkThought(thought, `${talk.id} ${answer}`)
    }
  }
})

test('自分の応答の吹き出しは全部、出来（正しい・どちらとも言えない・誤り）と解説を持つ：全問の、どの言い方にも「わからない」にも', () => {
  const contents = [
    ...CONVERSATION_TURNS.flatMap((turn) => [['turn', turn, turn.choices], ['again', turn, turn.again.choices]]),
    ...CONVERSATION_TALKS.map((talk) => ['talk', talk, talk.choices]),
  ]
  const count = { best: 0, okay: 0, miss: 0 }
  for (const [type, { id }, choices] of contents) {
    const start = { ...startPractice([id]), kind: type === 'again' ? 'walk' : 'practice', items: [{ type, id }] }
    for (const answer of [...choices.map(({ key }) => key), 'unknown']) {
      const where = `${id} ${type} ${answer}`
      const session = answerSession(start, answer)
      const cues = new Set(sessionBlocks(start).map(({ key }) => key))
      const mine = sessionBlocks(session).filter((block) => block.type === 'mine' && block.key.startsWith('q0-') && !cues.has(block.key))
      if (answer !== 'unknown') assert.equal(mine[0]?.said, answer, where)
      for (const block of mine) {
        const said = reviewOf(session, block.review).choices.find((choice) => choice.key === block.said)
        assert.deepEqual([block.en, block.tone], [said.en, said.grade], where)
        assert.ok(said.ja.trim() && (said.why ?? said.thought)?.trim(), `${where}: 解説がない`)
        if (block.tone !== 'best') assert.ok(said.why.trim() && said.thought.trim(), where)
        count[block.tone] += 1
      }
    }
  }
  console.log(`応答の吹き出し：正しい ${count.best}・どちらとも言えない ${count.okay}・誤り ${count.miss}`)
  assert.ok(count.okay >= 365 * 2 + 563 && count.best > count.okay && count.miss > count.okay)
})

test('「わからない」と言われた気持ちが、会話の相手になる役どころの全部にある', () => {
  const kinds = new Set(CONVERSATION_TURNS.flatMap((turn) => [...turn.cue, ...turn.again.cue]).map((line) => CONVERSATION_PEOPLE[line.who].kind).filter((kind) => kind !== 'you' && kind !== 'scene'))
  assert.deepEqual(Object.keys(CONVERSATION_UNKNOWN_THOUGHTS).sort(), [...kinds].sort())
  for (const [kind, rows] of Object.entries(CONVERSATION_UNKNOWN_THOUGHTS)) {
    assert.equal(new Set(rows).size, 3, kind)
    for (const row of rows) checkThought(row, kind)
  }
})

test('気持ちの選択の全部で、選んだ言い方と、ほかの2つの言い方だったときの相手の気持ちが出る', () => {
  const starts = [
    ...CONVERSATION_EPISODES.map((episode) => [episode.id, 1, startScene(emptyConversationStory(), episode.id)]),
    ...CONVERSATION_SIDES.map((side) => [side.id, 3, startSide(side.id)]),
  ]
  let count = 0
  for (const [id, steps, start] of starts) {
    for (const pick of [0, 1, 2]) {
      const session = play(start, 'best', pick)
      assert.equal(session.picks.length, steps, id)
      for (let index = 0; index < steps; index += 1) {
        const { partner, said, others, expressions } = pickReviewOf(session, index)
        const rows = [said, ...others]
        for (const row of rows) checkThought(row.thought, `${id} ${index} ${row.en}`)
        assert.equal(new Set(rows.map((row) => row.thought)).size, 3, `${id} ${index}: 同じ気持ちがある`)
        assert.ok(partner !== 'you' && partner !== 'scene', id)
        assert.ok(expressions.length > 0 && expressions.every(Boolean), `${id} ${index}: 使った表現がない`)
        count += 1
      }
      // 会話を終えたあとも、その人のいちばん新しい気持ちとして残る
      const { stays } = finishSession(emptyConversationStory(), session)
      const last = pickReviewOf(session, steps - 1)
      assert.equal(latestThought(stays[session.stay], last.partner), last.said.thought, id)
    }
  }
  assert.equal(count, (CONVERSATION_EPISODES.length + CONVERSATION_SIDES.length * 3) * 3)
})
