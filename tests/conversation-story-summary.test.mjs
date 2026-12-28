// 会話表現を中断したときのまとめ（requests/2026-12-28-conversation-stop-summary.json の summary-content）。
// 全会話143（場面・気持ちだけの場面・話題）を、答え4種類と分かれ道の全部の道で進め、1問ごとに「止めたとき」のまとめを作り、
// 教えた表現・ぴったりでなかった問い・ぴったりに答えた会話が、1つも抜けずに入ることを確かめる。画面は conversation-story-screen.test.mjs。
import test from 'node:test'
import assert from 'node:assert/strict'
import { CONVERSATION_TURNS, conversationExpression, conversationFork, conversationTalk, conversationTurn } from '../src/data/conversation/index.js'
import { CONVERSATION_FUNCTIONS } from '../src/data/conversation/functions.js'
import {
  answerGrade, finishSession, levelScenes, levelTopics, reviewOf, sessionEntry, startPractice, startTalk, startVisit, startWalk, topicPeople, trailReport, trailSoFar, visitablePeople,
} from '../src/lib/conversationStory.js'
import { emptyConversationStory, normalizeConversationStory } from '../src/lib/conversationStoryState.js'
import { keepTalking, play, random } from './conversation-story-play.mjs'

const ANSWERS = ['best', 'okay', 'miss', 'unknown']
const FUNCTIONS = Object.keys(CONVERSATION_FUNCTIONS)
const empty = () => ({ ...emptyConversationStory(), level: 'both' })
const talks = [...levelScenes('both'), ...levelTopics('both').map(({ id }) => ({ kind: 'topic', id }))]

/** 会話の途中（問い count 個に答えた所）で止めた形。 */
const stopAt = (ended, count) => ({ ...ended, answers: ended.answers.slice(0, count), picks: [], link: null, cursor: count })

/** まとめが、答えた問いの全部と合っているか。画面で言った言い方（reviewOf）と比べる。 */
function check(session, report, label) {
  const last = new Map()
  session.answers.forEach((answer, index) => {
    const { type, id } = session.items[index]
    if (type !== 'retry') last.set(id, { answer, review: reviewOf(session, index) })
  })
  const rows = [...last.entries()]
  const taught = new Set(rows.flatMap(([, { review }]) => review.expressions.map(({ id }) => id)))
  const shown = new Map(report.expressions.map((item) => [item.id, item]))
  for (const id of taught) assert.ok(shown.has(id), `${label}: 学んだ表現 ${id} がまとめにない`)
  const wrong = rows.filter(([, { answer }]) => answerGrade(answer) !== 'best')
  assert.deepEqual(report.corrections.map(({ id }) => id).sort(), wrong.map(([id]) => id).sort(), `${label}: 言い直したい言い方`)
  for (const item of report.corrections) {
    const { answer, review } = last.get(item.id)
    const said = review.choices.find((choice) => choice.key === answer) ?? null
    assert.deepEqual([item.said?.en, item.said?.ja, item.goal], [said?.en, said?.ja, review.goal], `${label}: ${item.id}`)
    assert.equal(item.grade, answer === 'unknown' ? 'unknown' : answerGrade(answer), `${label}: ${item.id}`)
    assert.ok(item.best.length && item.best.every((row) => row.en && row.ja && review.choices.some(({ en }) => en === row.en)), `${label}: ${item.id} のぴったりの言い方`)
    assert.ok(item.cue.en && item.cue.ja, `${label}: ${item.id} の相手のせりふ`)
  }
  const right = rows.filter(([, { answer, review }]) => answerGrade(answer) === 'best' && !review.expressions.length)
  assert.deepEqual(report.replies.map(({ id, said }) => [id, said.en, said.ja]).sort(), right.map(([id, { answer, review }]) => {
    const { en, ja } = review.choices.find((choice) => choice.key === answer)
    return [id, en, ja]
  }).sort(), `${label}: ぴったりに答えた会話`)
  assert.doesNotMatch(JSON.stringify([report.corrections, report.replies]), /\{[^{}"]*\|[^{}"]*\}/u, `${label}: 和訳の口調がそろっていない`)
  for (const item of report.expressions) assert.ok(item.en && item.ja && item.note && CONVERSATION_FUNCTIONS[item.fn], `${label}: ${item.id}`)
  const order = report.expressions.map(({ fn }) => FUNCTIONS.indexOf(fn))
  assert.deepEqual(order, [...order].sort((a, b) => a - b), `${label}: 働きの順に並んでいない`)
}

test('全部の会話を、どの答え方・どの道・どの問いで中断しても、学んだことが全部まとめに入る', () => {
  assert.equal(talks.length, 143)
  let stops = 0
  for (const talk of talks) {
    const roads = conversationFork(talk.id)?.choices.filter((choice) => choice.route).length ?? 1
    for (const person of talk.kind === 'topic' ? topicPeople(levelTopics('both').find(({ id }) => id === talk.id)) : [null]) {
      for (const answer of ANSWERS) {
        for (let road = 0; road < roads; road += 1) {
          const ended = play(startTalk(empty(), { ...talk, person }), answer, 0, road)
          for (let count = 1; count <= ended.answers.length; count += 1) {
            const session = stopAt(ended, count)
            check(session, trailReport([sessionEntry(session)]), `${talk.id} ${answer} 道${road} ${count}問`)
            stops += 1
          }
          const all = trailReport([sessionEntry(ended)])
          check(ended, all, `${talk.id} ${answer} 道${road}`)
          assert.ok(all.expressions.length + all.corrections.length + all.replies.length > 0, `${talk.id}: まとめが空`)
        }
      }
    }
  }
  assert.ok(stops > 3000, `止めた所 ${stops}`)
})

test('会いに行く・町を歩く・表現の練習も、中断すると全部まとめに入る', () => {
  const story = keepTalking('both', 40, random(3))
  const starts = [startWalk(story), startPractice(CONVERSATION_TURNS.slice(0, 20).map(({ id }) => id)), ...visitablePeople(story).map(({ person }) => startVisit(story, person))]
  assert.ok(starts.length >= 8)
  for (const start of starts) for (const answer of ANSWERS) {
    const session = { ...start, answers: start.items.map(() => answer), cursor: start.items.length - 1 }
    check(session, trailReport([sessionEntry(session)]), `${start.kind} ${start.person} ${answer}`)
  }
})

test('全部の表現がまとめに出て、使い方と、その表現の語が入った文が付く', () => {
  const seen = new Set()
  let shown = 0
  let without = 0
  for (const type of ['turn', 'again']) for (const turn of CONVERSATION_TURNS) {
    const entry = { ...sessionEntry(startPractice([turn.id])), said: [[type, turn.id, 'best']] }
    for (const { id, example } of trailReport([entry]).expressions) {
      seen.add(id)
      shown += 1
      if (!example) without += 1
      else assert.ok(example.en && example.ja, id)
      if (type === 'turn' && !example) assert.ok(['i-see', 'gotcha', 'call-back'].includes(id), `${turn.id}: ${id} の出てくる文がない`)
    }
  }
  assert.equal(seen.size, 445)
  assert.ok(without / shown < 0.06, `文のない表現 ${without}/${shown}`)
})

test('同じ問いをあとでぴったりに言えたら、言い直したい言い方から外れる', () => {
  const [turn] = CONVERSATION_TURNS
  const entry = (type, answer) => ({ ...sessionEntry(startPractice([turn.id])), said: [[type, turn.id, answer]] })
  assert.equal(trailReport([entry('turn', 'miss')]).corrections.length, 1)
  const after = trailReport([entry('turn', 'miss'), entry('again', 'best')])
  assert.deepEqual([after.corrections.length, after.expressions.every(({ waiting }) => !waiting)], [0, true])
  assert.equal(trailReport([entry('turn', 'best'), entry('again', 'okay')]).corrections.length, 1)
})

test('「終わる」を押さずに離れた会話も、ここまでのまとめに入り、記録は変わらない', () => {
  const story = keepTalking('junior', 3, random(2))
  const start = startTalk(story, { kind: 'scene', id: 'j1-airport' })
  assert.equal(trailSoFar({ ...story, session: start }).length, 3, 'まだ答えていない会話が数えられている')
  const going = { ...story, session: stopAt(play(start, 'miss'), 2) }
  const before = JSON.stringify(going)
  assert.deepEqual(trailSoFar(going), finishSession(going, going.session, { stopped: true }).trail, '「終わる」のまとめとちがう')
  assert.equal(JSON.stringify(going), before)
  assert.deepEqual(trailSoFar(empty()), [])
})

test('保存して読み直しても同じまとめになり、前の版の記録（選んだ答えがない）でも、表現と言い直しが出る', () => {
  const story = keepTalking('both', 30, random(7))
  const read = normalizeConversationStory(JSON.parse(JSON.stringify(story)))
  assert.deepEqual(read.trail, story.trail)
  assert.deepEqual(trailReport(read.trail), trailReport(story.trail))
  const old = normalizeConversationStory({ ...story, trail: story.trail.map(({ said: _said, ...entry }) => entry) }).trail
  const [now, past] = [trailReport(story.trail), trailReport(old)]
  assert.deepEqual(past.expressions.map(({ id }) => id).sort(), now.expressions.map(({ id }) => id).sort())
  assert.ok(past.corrections.length > 0 && past.corrections.every((item) => item.said === null && item.best.length && conversationTurn(item.id)))
  // 教材から消えた問いや、形の合わない答えは、落とさずに読み飛ばす
  const broken = normalizeConversationStory({ trail: [{ kind: 'scene', id: 'j1-airport', said: [['turn', 'j9-99', 'best'], ['turn', 'j1-01', 'x9'], ['bad', 'j1-01', 'best'], 3, ['talk', 'j1-gone:1', 'best'], ['turn', 'j1-01', 'miss']] }] }).trail
  assert.deepEqual(trailReport(broken).corrections.map(({ id }) => id), ['j1-01'])
  assert.equal(conversationTalk('j1-gone:1'), null)
  assert.equal(conversationExpression('none'), null)
})
