// 会話表現の教材のルート（requests/2026-12-23-conversation-story.json の every-route-teaches-all）。
//   ・章で区切らない1つの滞在で、行く順番と場面の出来で決まる、たどり着ける状態を全部調べる（2つの滞在）
//   ・どの状態からも次に行ける場面があり、終わりは「全部の場面を終えた」1つだけ＝どのルートでも全部の表現を学ぶ
//   ・どの答え方（ぴったり・惜しい・ちがう・わからない）でも、場面の全問を通り、全問の表現の解説が出る
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CONVERSATION_EPISODES,
  conversationEpisode,
  conversationFork,
  conversationExpressionsForStage,
  conversationStay,
  conversationTurnsForStage,
} from '../src/data/conversation/index.js'
import { CONVERSATION_STAY_IDS } from '../src/data/conversation/stays.js'
import {
  answerSession,
  closingLine,
  finishSession,
  learnedExpressionIds,
  openScenes,
  reviewOf,
  sessionBlocks,
  startPractice,
  startScene,
  stayDay,
  stayFinished,
} from '../src/lib/conversationStory.js'
import { emptyConversationStay, normalizeConversationStory } from '../src/lib/conversationStoryState.js'
import { play, playRandomly, random } from './conversation-story-play.mjs'
import { exploreStay } from './conversation-story-states.mjs'

const ANSWERS = ['best', 'okay', 'miss', 'unknown']

/** 分かれ道の、全部の道を選んだことのある記録。 */
const everyRoute = (ids) => Object.fromEntries(ids.filter(conversationFork).map((id) => [`${id}:f`, conversationFork(id).choices.filter((choice) => choice.route).map((_, at) => at)]))

/** 仲がいちばん深い記録：全部の場面の、全部の気持ちを選んである。 */
const deepest = (stayId) => Object.fromEntries(conversationStay(stayId).scenes.map((scene) => [scene.id, [0, 1, 2]]))

test('たどり着ける状態の全件で行き止まりがなく、終わりはすべての場面を終えた1つだけになる', () => {
  for (const stayId of CONVERSATION_STAY_IDS) {
    const plan = conversationStay(stayId)
    const samples = []
    const dead = []
    let ends = 0
    const pick = random(11)
    const result = exploreStay(stayId, (view) => {
      if (view.done === plan.scenes.length) ends += 1
      else if (!view.min.length) dead.push(view.ids().join(' '))
      if (view.done < 4 || pick() < 0.0008) samples.push(view)
    })
    assert.deepEqual(dead, [], `${stayId}: 次に行ける場面がない状態`)
    assert.equal(ends, 1, stayId)
    assert.equal(result.last.day, 365, `${stayId}: 滞在は365日目で終わる`)
    assert.ok(result.states > 100_000, `${stayId}: 状態 ${result.states}`)
    // 行く順番だけで数えたルートの数（答え方のちがいは入れない）
    assert.ok(result.last.ways > 1e12, `${stayId}: ルート ${result.last.ways}`)

    // 画面が使う仕組みと同じ行き先になることを、抜き出した状態で確かめる
    assert.ok(samples.length > 80)
    for (const view of samples) {
      const ids = view.ids()
      const done = (grade) => ({ ...emptyConversationStay(), order: ids, done: Object.fromEntries(ids.map((id) => [id, grade])) })
      for (const [grade, expected] of [['okay', view.min], ['best', view.max]]) {
        const stay = { ...done(grade), hearts: grade === 'best' ? everyRoute(ids) : {} }
        assert.equal(stayDay(stayId, stay), view.day)
        assert.deepEqual(openScenes(stayId, stay).map((scene) => scene.id), expected.map((at) => plan.scenes[at].id), `${stayId} ${grade}: ${ids.join(' ')}`)
      }
      // 仲が深まって開くさそいも、行き先を足すだけで、いちばん狭い状態といちばん広い状態の間に入る
      const close = new Set(openScenes(stayId, { ...done('okay'), hearts: deepest(stayId) }).map((scene) => scene.id))
      assert.ok(view.min.every((at) => close.has(plan.scenes[at].id)), `${stayId}: ${ids.join(' ')}`)
      assert.ok([...close].every((id) => view.max.some((at) => plan.scenes[at].id === id)), `${stayId}: ${ids.join(' ')}`)
    }
  }
})

test('全部の場面が、どちらかの滞在にちょうど1回ずつ入り、滞在の場面を全部終えると、その学年の全部の表現と問題を通る', () => {
  const planned = CONVERSATION_STAY_IDS.flatMap((stayId) => conversationStay(stayId).scenes.map((scene) => scene.id))
  assert.equal(new Set(planned).size, planned.length)
  assert.deepEqual([...planned].sort(), CONVERSATION_EPISODES.map((episode) => episode.id).sort())
  for (const stayId of CONVERSATION_STAY_IDS) {
    const { scenes, stage } = conversationStay(stayId)
    const turns = scenes.flatMap((scene) => conversationEpisode(scene.id).turns)
    assert.deepEqual(turns.map((turn) => turn.id).sort(), conversationTurnsForStage(stage).map((turn) => turn.id).sort())
    const learned = new Set(turns.flatMap((turn) => turn.expressions))
    assert.deepEqual(conversationExpressionsForStage(stage).filter((item) => !learned.has(item.id)).map((item) => item.id), [])
  }
})

test('全部の場面で、どの答え方でも全問を通り、相手の返事が変わり、最後のせりふも出来で変わる', () => {
  for (const stayId of CONVERSATION_STAY_IDS) {
    for (const scene of conversationStay(stayId).scenes) {
      const episode = conversationEpisode(scene.id)
      const endings = new Set()
      const chats = new Set()
      for (const answer of ANSWERS) {
        const session = play(startScene(stayId, emptyConversationStay(), scene.id, { seed: 3 }), answer)
        // 場面の問題は、どの道でも全部、同じ順に出る
        assert.deepEqual(session.items.filter((item) => item.type === 'turn').map((item) => item.id), episode.turns.map((turn) => turn.id), scene.id)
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
      assert.equal(endings.size, 3, `${scene.id}: 終わりのせりふが3通りにならない`)
      assert.equal(chats.size, 4, `${scene.id}: 会話が答え方で変わらない`)
    }
  }
})

test('行く順番・答え方・選ぶ気持ちをでたらめに変えて100回過ごしても、毎回その滞在の表現を全部学んで365日目で終わる', () => {
  for (const stayId of CONVERSATION_STAY_IDS) {
    const { stage, scenes } = conversationStay(stayId)
    const all = conversationExpressionsForStage(stage).length
    const orders = new Set()
    for (let seed = 1; seed <= 100; seed += 1) {
      const next = random(seed * 977)
      let stay = emptyConversationStay()
      for (let step = 0; step < scenes.length; step += 1) {
        const open = openScenes(stayId, stay)
        assert.ok(open.length, `${stayId} ${seed}回め: 行き先がない`)
        const scene = open[Math.floor(next() * open.length)]
        const session = playRandomly(startScene(stayId, stay, scene.id, { seed: 3 }), next)
        stay = finishSession(stay, session).stay
      }
      // 端末の保存から読み戻しても、記録は変わらない
      const saved = JSON.parse(JSON.stringify({ stay: stayId, showJa: true, stays: { [stayId]: stay }, session: null }))
      assert.deepEqual(normalizeConversationStory(saved).stays[stayId], stay)
      assert.ok(stayFinished(stayId, stay))
      assert.equal(stayDay(stayId, stay), 365)
      assert.equal(learnedExpressionIds(stay).size, all)
      orders.add(stay.order.join(' '))
    }
    assert.equal(orders.size, 100, `${stayId}: 同じ順番のルートがある`)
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
