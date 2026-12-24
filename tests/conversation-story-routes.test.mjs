// 会話表現の場面のルート（requests/2026-12-23-conversation-story.json の every-route-teaches-all と、
// 2026-12-24-conversation-endless-routes.json の no-stay-days）。つなぎと、続けて話す仕組みは conversation-story-links が確かめる。
//   ・高校受験・大学受験のどちらの範囲でも、場面を全部すると、その範囲の全部の表現と問題を通る
//   ・どの答え方（ぴったり・惜しい・ちがう・わからない）でも、場面の全問を通り、全問の表現の解説が出る
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CONVERSATION_EPISODES,
  conversationExpressionsForStage,
  conversationTurnsForStage,
} from '../src/data/conversation/index.js'
import {
  answerSession,
  closingLine,
  expressionProgress,
  learnedExpressionIds,
  levelScenes,
  reviewOf,
  sessionBlocks,
  startPractice,
  startScene,
} from '../src/lib/conversationStory.js'
import { emptyConversationStory } from '../src/lib/conversationStoryState.js'
import { keepTalking, play, random } from './conversation-story-play.mjs'

const ANSWERS = ['best', 'okay', 'miss', 'unknown']
const EMPTY = emptyConversationStory()

test('範囲の場面を全部すると、その範囲の全部の表現と問題を通る。続けて話すだけで、全部を学び終える', () => {
  for (const [level, stayId] of [['junior', 'first'], ['senior', 'second']]) {
    const episodes = levelScenes(level).filter(({ kind }) => kind === 'scene').map(({ id }) => CONVERSATION_EPISODES.find((episode) => episode.id === id))
    const turns = episodes.flatMap((episode) => episode.turns)
    assert.deepEqual(turns.map((turn) => turn.id).sort(), conversationTurnsForStage(level).map((turn) => turn.id).sort())
    const all = conversationExpressionsForStage(level).map((item) => item.id).sort()
    assert.deepEqual([...new Set(turns.flatMap((turn) => turn.expressions))].sort(), all)
    for (let seed = 1; seed <= 5; seed += 1) {
      const story = keepTalking(level, 600, random(seed * 977))
      assert.deepEqual([...learnedExpressionIds(story.stays[stayId])].sort(), all, `${level} ${seed}回め`)
      const { completedIds, reviewingIds } = expressionProgress([story.stays[stayId]])
      assert.equal(completedIds.length + reviewingIds.length, all.length)
    }
  }
})

test('全部の場面で、どの答え方でも全問を通り、相手の返事が変わり、最後のせりふも出来で変わる', () => {
  for (const episode of CONVERSATION_EPISODES) {
    const endings = new Set()
    const chats = new Set()
    for (const answer of ANSWERS) {
      const session = play(startScene(EMPTY, episode.id, { seed: 3 }), answer)
      // 場面の問題は、どの道でも全部、同じ順に出る
      assert.deepEqual(session.items.filter((item) => item.type === 'turn').map((item) => item.id), episode.turns.map((turn) => turn.id), episode.id)
      const blocks = sessionBlocks(session)
      assert.equal(blocks.filter((block) => block.type === 'answered').length, session.items.length)
      const shown = session.items.flatMap((_, index) => reviewOf(session, index).expressions.map((item) => item.id))
      assert.deepEqual([...new Set(shown)].sort(), [...new Set(episode.turns.flatMap((turn) => turn.expressions))].sort())
      // 助けてもらった問題では、自分でぴったりの言い方を言い直してから先へ進む
      if (answer === 'miss' || answer === 'unknown') {
        for (const turn of episode.turns) {
          const index = session.items.findIndex((item) => item.id === turn.id)
          assert.equal(blocks.find((block) => block.key === `q${index}-me2`)?.en, turn.choices.find((choice) => choice.grade === 'best').en, turn.id)
        }
      }
      endings.add(JSON.stringify(closingLine(session)))
      chats.add(blocks.map((block) => block.en ?? '').join('|'))
    }
    assert.equal(endings.size, 3, `${episode.id}: 終わりのせりふが3通りにならない`)
    assert.equal(chats.size, 4, `${episode.id}: 会話が答え方で変わらない`)
  }
})

test('場面の問題で、2つ目のちがう言い方を選んでも、その言い方と返事が出てから、ぴったりの言い方で言い直す', () => {
  const four = CONVERSATION_EPISODES.flatMap((episode) => episode.turns).filter((turn) => turn.choices.length === 4)
  assert.ok(four.length > 0)
  for (const turn of four) {
    const second = turn.choices.find((choice) => choice.key === 'miss2')
    const session = answerSession(startPractice([turn.id]), 'miss2')
    const said = sessionBlocks(session).map((block) => block.en)
    const at = said.indexOf(second.en)
    const best = turn.choices.find((choice) => choice.grade === 'best')
    assert.deepEqual(said.slice(at, at + 4), [second.en, second.reply.en, best.en, best.reply.en], turn.id)
  }
})
