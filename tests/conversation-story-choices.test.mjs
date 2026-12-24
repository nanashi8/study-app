// 会話表現の教材の選択肢（requests/2026-12-23-conversation-story.json の three-graded-choices）。
// 全部の問題と、全部の別の会話の復習で、
//   ・三択が「ぴったり・惜しい・ちがう」の1つずつで、文・和訳・理由がそろい、どれも同じ文にならない
//   ・相手の返事が3つとも違い、惜しい・ちがう答えの返事では、相手が言いたかったことをくみ取って会話を続ける
//   ・正解だけが長い・並びの決まった場所にある、という目立ち方をしない
import test from 'node:test'
import assert from 'node:assert/strict'
import { CONVERSATION_TURNS, conversationEpisode } from '../src/data/conversation/index.js'
import { reviewOf, shownChoices, startPractice } from '../src/lib/conversationStory.js'

const GRADES = ['best', 'okay', 'miss']
/** 三択か、ちがう選択肢が2つの四択。 */
const KEYS = (choices) => (choices.length === 4 ? [...GRADES, 'miss2'] : GRADES)
const JAPANESE = /[ぁ-んァ-ヶ一-龠、。！]/
const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

test('全部の問題と復習が、3段階の三択か四択で、文・和訳・理由がそろっている', () => {
  assert.equal(CONVERSATION_TURNS.length, 269)
  for (const turn of CONVERSATION_TURNS) {
    for (const [name, content] of [['問題', turn], ['復習', turn.again]]) {
      const where = `${turn.id} ${name}`
      assert.deepEqual(content.choices.map((choice) => choice.key), KEYS(content.choices), where)
      assert.equal(new Set(content.choices.map((choice) => plain(choice.en))).size, content.choices.length, `${where}: 同じ文の選択肢がある`)
      assert.equal(new Set(content.choices.map((choice) => choice.why)).size, content.choices.length, `${where}: 同じ理由がある`)
      assert.match(content.goal, JAPANESE, where)
      for (const choice of content.choices) {
        assert.match(choice.en, /^[A-Z“].*[.?!…”,]$/, `${where} ${choice.grade}: ${choice.en}`)
        assert.doesNotMatch(choice.en, JAPANESE, where)
        assert.match(choice.ja, JAPANESE, where)
        assert.ok(choice.why.length >= 8 && JAPANESE.test(choice.why), `${where} ${choice.grade}: 理由が短い`)
      }
      for (const line of content.cue) {
        assert.match(line.ja, JAPANESE, where)
        assert.equal(Boolean(line.en), line.who !== 'scene', where)
      }
    }
    assert.match(turn.again.setup, JAPANESE, turn.id)
  }
})

test('相手の返事は全部違い、最後に話した人が返す', () => {
  for (const turn of CONVERSATION_TURNS) {
    const replies = turn.choices.map((choice) => choice.reply)
    assert.equal(new Set(replies.map((reply) => plain(reply.en))).size, replies.length, `${turn.id}: 返事が同じ`)
    for (const reply of replies) {
      assert.match(reply.ja, JAPANESE, turn.id)
      assert.doesNotMatch(reply.en, JAPANESE, turn.id)
    }
    assert.ok(turn.cue.some((line) => line.who !== 'you' && line.who !== 'scene'), `${turn.id}: 相手がいない`)
    assert.ok(conversationEpisode(turn.episode), turn.id)
  }
})

test('選択肢の並びは会話ごとに混ざり、正解がいちばん長い問題は半分をこえない', () => {
  // 幹の問題は、全部4択（ぴったり1・惜しい1・ちがう2）
  assert.deepEqual(CONVERSATION_TURNS.filter((turn) => turn.choices.length !== 4).map((turn) => turn.id), [])
  const places = { 4: [0, 0, 0, 0] }
  for (const turn of CONVERSATION_TURNS) {
    for (let seed = 1; seed <= 12; seed += 1) {
      const session = startPractice([turn.id], { seed })
      const shown = shownChoices(session, 0)
      assert.deepEqual(shown.map((choice) => choice.key).sort(), KEYS(turn.choices).toSorted())
      places[shown.length][shown.findIndex((choice) => choice.grade === 'best')] += 1
      // 答え合わせも同じ並び
      assert.deepEqual(reviewOf(session, 0).choices.map((choice) => choice.key), shown.map((choice) => choice.key))
    }
  }
  for (const row of Object.values(places)) {
    const total = row.reduce((sum, count) => sum + count, 0)
    for (const count of row) assert.ok(Math.abs(count / total - 1 / row.length) < 0.04, row.join(' '))
  }

  for (const pick of [(turn) => turn.choices, (turn) => turn.again.choices]) {
    const share = (compare) => CONVERSATION_TURNS.filter((turn) => {
      const [best, ...others] = pick(turn).map((choice) => choice.en.length)
      return compare(best, others)
    }).length / CONVERSATION_TURNS.length
    const longest = share((best, others) => others.every((length) => best > length))
    const shortest = share((best, others) => others.every((length) => best < length))
    assert.ok(longest <= 0.5, `正解がいちばん長い ${(longest * 100).toFixed(1)}%`)
    assert.ok(shortest <= 0.5, `正解がいちばん短い ${(shortest * 100).toFixed(1)}%`)
  }
})
