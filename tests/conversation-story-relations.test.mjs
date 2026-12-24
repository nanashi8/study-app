// 会話表現の教材の、登場人物とのやり取りで変わる仲（requests/2026-12-23-conversation-flow-relations.json の relations・widening と、
// 2026-12-24-conversation-endless-routes.json の screens-and-records）。
//   ・気持ちを選ぶ選択が、全部の場面の終わりと、気持ちだけを選ぶ12場面にあり、3つの言い方は同じ範囲で学ぶ表現だけで作る
//   ・主人公と各人・人どうしの仲は、選んだ気持ちと会いに行った回数だけで深まる。減らず、英語をまちがえても変わらない
//   ・仲が深まると、会話の続きとさそいが出る。仲で行けなくなる場面はなく、仲の数値は画面に出さない
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { CONVERSATION_EPISODES, conversationEpisode, conversationExpression, conversationFork, conversationStay } from '../src/data/conversation/index.js'
import { CONVERSATION_PEOPLE, CONVERSATION_PLACES } from '../src/data/conversation/people.js'
import { CONVERSATION_SIDES } from '../src/data/conversation/sides.js'
import { CONVERSATION_STAY_IDS } from '../src/data/conversation/stays.js'
import {
  INVITE_BOND,
  VISIT_BOND_LIMIT,
  bondsOf,
  finishSession,
  sessionBlocks,
  sessionPlayable,
  spokenInvite,
  startScene,
  startSide,
  startVisit,
  visitablePeople,
} from '../src/lib/conversationStory.js'
import { emptyConversationStay, emptyConversationStory, normalizeConversationStory } from '../src/lib/conversationStoryState.js'
import { mergePersistedState, useStore } from '../src/store/useStore.js'
import { keepTalking, play, random, storyWith } from './conversation-story-play.mjs'

const JAPANESE = /[ぁ-んァ-ヶ一-龠]/
const PICKS = [0, 1, 2]
const stayIdOf = (id) => (id.startsWith('s') ? 'second' : 'first')
const EMPTY = emptyConversationStory()
/** 分かれ道の、正しい答えの並び。 */
const roadsOf = (id) => (conversationFork(id)?.choices ?? []).filter((choice) => choice.route).sort((a, b) => a.key.localeCompare(b.key))
const learned = Object.fromEntries(CONVERSATION_STAY_IDS.map((stayId) => [stayId, new Set(CONVERSATION_EPISODES.filter(({ id }) => stayIdOf(id) === stayId).flatMap((episode) => episode.turns.flatMap((turn) => turn.expressions)))]))

/** 気持ちの選択の全部：[場所の名前, 選択, 同じ範囲で学ぶ表現]。 */
const STEPS = [
  ...CONVERSATION_EPISODES.map((episode) => [episode.id, episode.moment, learned[stayIdOf(episode.id)]]),
  ...CONVERSATION_SIDES.flatMap((side) => side.steps.map((step, at) => [`${side.id}-${at}`, step, learned[stayIdOf(side.id)]])),
]

const wordsOf = (text) => text.toLowerCase().replaceAll('’', "'").replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean)
/** 表現の語が、その並びで文に出る割合。 */
function shown(expression, text) {
  const body = wordsOf(text)
  const wanted = wordsOf(expression)
  const row = Array(body.length + 1).fill(0)
  for (const word of wanted) {
    let left = 0
    for (let at = 1; at <= body.length; at += 1) {
      const up = row[at]
      row[at] = word === body[at - 1] ? left + 1 : Math.max(row[at], row[at - 1])
      left = up
    }
  }
  return row[body.length] / wanted.length
}
// 主語・時制・数で形が変わる表現の、変わらない部分
const CORE = {
  'worth-ing': /it’s worth \w+ing/,
  'good-at': /good at/, 'say-hello': /says? hello to/, 'see-you': /see you/, 'what-can-i-do': /what can i do/, 'good-time': /ha(d|ve) a good time/,
  'how-much': /how much (is|are)/, 'take-pictures': /take (a )?pictures?/, 'what-kind': /what kind of/, 'have-you-ever': /have you ever/,
  neither: /^neither (have|did|do|could|can)/, 'let-me-think': /let me think/, 'could-use': /could use/, 'by-any-chance': /by any chance/,
  'cant-help-ing': /can’t help \w+ing/, 'paid-off': /paid off/, 'if-i-were-you': /if i were you, i’d/,
}

test('気持ちの選択は全部の場面の終わりと12場面の3段にあり、3つとも同じ範囲で学ぶ表現を使った、ちがう言い方になっている', () => {
  assert.equal(CONVERSATION_SIDES.length, 12)
  assert.equal(STEPS.length, CONVERSATION_EPISODES.length + 36)
  const wrong = []
  for (const [where, step, taught] of STEPS) {
    assert.equal(step?.says.length, 3, where)
    assert.equal(new Set(step.says.map((row) => row.en)).size, 3, where)
    assert.equal(new Set(step.says.map((row) => row.reply.en)).size, 3, `${where}: 返事が同じ`)
    for (const [at, row] of step.says.entries()) {
      for (const [en, ja] of [[row.en, row.ja], [row.reply.en, row.reply.ja]]) {
        assert.match(en, /^[A-Z“.].*[.?!…”]$/, `${where} ${at}: ${en}`)
        assert.doesNotMatch(en, JAPANESE, where)
        assert.match(ja, JAPANESE, where)
      }
      assert.ok(wordsOf(row.en).length <= 22, `${where} ${at}: 長い`)
      if (!row.uses.length) wrong.push(`${where} ${at}: 表現を使っていない`)
      for (const id of row.uses) {
        const expression = conversationExpression(id)
        if (!expression) wrong.push(`${where} ${at}: 表現 ${id} がない`)
        else if (!taught.has(id)) wrong.push(`${where} ${at}: 範囲の外の ${id}`)
        else if (shown(expression.en, row.en) < 0.75 && !CORE[id]?.test(row.en.toLowerCase())) wrong.push(`${where} ${at}: ${id} が文に出ていない「${row.en}」`)
      }
    }
  }
  assert.deepEqual(wrong, [])
})

/** 全部の場面を終えた記録。 */
const everything = CONVERSATION_EPISODES.reduce((story, { id }) => finishSession(story, play(startScene(story, id), 'okay')), { ...EMPTY, level: 'both' })

test('仲は、主人公と名前のある相手の全員、それに人どうしの組にあり、どの言い方を選んでも深まる', () => {
  const people = new Set()
  const pairs = new Set()
  for (const [where, step] of STEPS) {
    for (const row of step.says) {
      const bonds = Object.entries(row.bonds)
      assert.ok(bonds.length > 0, where)
      for (const [bond, depth] of bonds) {
        assert.ok(Number.isInteger(depth) && depth >= 1 && depth <= 3, `${where}: ${bond} ${depth}`)
        const members = bond.split('-')
        for (const person of members) assert.ok(CONVERSATION_PEOPLE[person] && !['you', 'scene', 'stranger'].includes(CONVERSATION_PEOPLE[person].kind), `${where}: ${bond}`)
        if (members.length === 1) people.add(bond)
        else {
          assert.equal(members.length, 2, bond)
          assert.ok(!pairs.has(members.toReversed().join('-')), `${bond}: 同じ組が2通りの書き方になっている`)
          pairs.add(bond)
        }
      }
    }
  }
  // 気持ちの選択がない相手（レストランの店員・医者）も、会いに行くと仲が深まる
  for (const level of ['junior', 'senior', 'both']) for (const { person } of visitablePeople({ ...everything, level })) people.add(person)
  // その場かぎりの係の人（入国審査・案内・運転手など）は、もう会わないので仲を持たない
  const once = ['officer', 'guide', 'agent', 'driver', 'lane']
  const named = Object.keys(CONVERSATION_PEOPLE).filter((person) => !['you', 'scene', 'stranger'].includes(CONVERSATION_PEOPLE[person].kind))
  assert.deepEqual(named.filter((person) => !people.has(person) && !once.includes(person)), [])
  // 人どうしの主な組。家族・友だち・先生どうし・町の人どうし・会社の人どうし
  assert.deepEqual([...pairs].sort(), ['ben-grant', 'emma-grace', 'emma-leo', 'helen-noah', 'hill-olsen', 'leo-grace', 'moore-bell', 'reed-bell', 'tom-noah'])
})

test('英語のまちがいでは仲が変わらず、仲は過ごすほど深まって減らない', () => {
  for (const { id, moment } of CONVERSATION_EPISODES) {
    const stayId = stayIdOf(id)
    for (const pick of PICKS) {
      const bonds = ['best', 'okay', 'miss', 'unknown'].map((answer) => bondsOf(finishSession(EMPTY, play(startScene(EMPTY, id), answer, pick)).stays[stayId]))
      // 分かれ道があれば、選んだ道の仲も深まる（ここではどの答え方でも1つ目の道）
      const expected = { ...moment.says[pick].bonds }
      for (const [bond, depth] of Object.entries(roadsOf(id)[0]?.bonds ?? {})) expected[bond] = (expected[bond] ?? 0) + depth
      assert.deepEqual(bonds[0], expected, id)
      for (const other of bonds.slice(1)) assert.deepEqual(other, bonds[0], id)
    }
  }
  for (let seed = 1; seed <= 20; seed += 1) {
    keepTalking('both', 80, random(seed * 419), ({ before, story }) => {
      for (const stayId of CONVERSATION_STAY_IDS) {
        const now = bondsOf(story.stays[stayId])
        for (const [bond, depth] of Object.entries(bondsOf(before.stays[stayId]))) assert.ok(now[bond] >= depth, `${stayId} ${seed}: ${bond} が減った`)
      }
    })
  }
})

test('同じ場面をくり返しても同じ気持ちでは深まらず、会いに行って深まる仲にも上限がある', () => {
  const total = (story) => Object.values(bondsOf(story.stays.first)).reduce((a, b) => a + b, 0)
  // 分かれ道は、前に選んだ道が外れるので、同じ道を選べるように全部の道から選ばせる
  const again = (story, pick) => finishSession(story, play({ ...startScene(story, 'j1-club'), taken: [] }, 'best', pick))
  const first = again(EMPTY, 0)
  const same = again(first, 0)
  assert.deepEqual(bondsOf(same.stays.first), bondsOf(first.stays.first))
  assert.ok(total(again(same, 1)) > total(first))
  assert.deepEqual(bondsOf({ ...emptyConversationStay(), visits: { helen: 99 } }), { helen: VISIT_BOND_LIMIT })
  // 会いに行くと、その人との仲が深まる
  const { person } = visitablePeople(everything)[0]
  const depth = (story) => CONVERSATION_STAY_IDS.reduce((sum, id) => sum + (bondsOf(story.stays[id])[person] ?? 0), 0)
  assert.equal(depth(finishSession(everything, play(startVisit(everything, person)))), depth(everything) + 1)
})

test('気持ちだけを選ぶ12場面は、仲に関わらず最初から開き、どの言い方でも最後まで進み、出来や復習には入らない', () => {
  for (const side of CONVERSATION_SIDES) {
    assert.ok(CONVERSATION_PLACES[side.place] && CONVERSATION_PEOPLE[side.who], side.id)
    for (const pick of PICKS) {
      const ended = play(startSide(side.id), 'best', pick)
      assert.deepEqual(ended.picks, [pick, pick, pick], side.id)
      const { done, queue, hearts, seen } = finishSession(EMPTY, ended).stays[stayIdOf(side.id)]
      assert.deepEqual([done, queue, Object.keys(hearts), seen], [{}, [], [0, 1, 2].map((at) => `${side.id}-${at}`), { [side.id]: 1 }])
    }
  }
})

test('会話の続きは、全部、仲を深めると出て、深めないと出ない', () => {
  const closes = CONVERSATION_EPISODES.filter((episode) => episode.moment.close)
  assert.ok(closes.length >= 25, `会話の続き ${closes.length}`)
  for (const { id, stage, moment: { close, says } } of closes) {
    const { bond, need } = close
    const hearts = Object.fromEntries(CONVERSATION_EPISODES.filter((other) => other.stage === stage && other.id !== id)
      .map((other) => [other.id, PICKS.filter((pick) => other.moment.says[pick].bonds[bond])]).filter(([, picks]) => picks.length))
    const depths = says.map((row) => row.bonds[bond] ?? 0)
    const heard = (depth, stay, road = 0) => sessionBlocks(play(startScene(EMPTY, id), 'best', depths.indexOf(depth), road), storyWith(stayIdOf(id), stay)).some((block) => block.key === 'close-line')
    // 初めての場面でも、その場の言い方だけで深まる仲があるので、いちばん深まらない言い方で見る
    assert.ok((roadsOf(id).length ? roadsOf(id) : [0]).some((_, road) => !heard(Math.min(...depths), emptyConversationStay(), road)), `${id}: 初めてなのに続きが出る（${bond} ${need}）`)
    assert.equal(heard(Math.max(...depths), { ...emptyConversationStay(), hearts, visits: { [bond]: VISIT_BOND_LIMIT } }), true, `${id}: ${bond} を深めても、続きが出ない`)
  }
})

test('さそいは、ぴったりで終えるか仲を深めると出て、近ごろ行った所へはさそわれない', () => {
  let invites = 0
  for (const stayId of CONVERSATION_STAY_IDS) {
    for (const invite of conversationStay(stayId).invites) {
      const { who } = invite.line
      // 分かれ道のさそいがあるときはそちらを先に言うので、道のさそいの行き先を近ごろ行った所にして外す
      const routes = roadsOf(invite.from).map((road) => road.invite?.to).filter((to) => to && to !== invite.to)
      const same = roadsOf(invite.from).some((road) => road.invite?.to === invite.to)
      const said = (answer, stay, recent = []) => {
        const story = storyWith(stayId, stay, { recent: [...routes, ...recent] })
        const found = spokenInvite(play(startScene(EMPTY, invite.from), answer, 0), story)
        return found?.line.en ?? null
      }
      if (!same) {
        assert.equal(said('okay', emptyConversationStay()), null, `${invite.from}: 惜しいで終え、仲も浅いのにさそわれる`)
        assert.equal(said('best', emptyConversationStay()), invite.line.en, invite.from)
        // さそう人との仲が深まる気持ちを選んでいれば、惜しいで終えてもさそってくれる
        const hearts = Object.fromEntries(CONVERSATION_EPISODES.filter((episode) => stayIdOf(episode.id) === stayId)
          .map((episode) => [episode.id, PICKS.filter((pick) => episode.moment.says[pick].bonds[who])]).filter(([, picks]) => picks.length))
        const close = { ...emptyConversationStay(), hearts, visits: { [who]: VISIT_BOND_LIMIT } }
        if (CONVERSATION_PEOPLE[who].kind !== 'stranger') {
          assert.ok(bondsOf(close)[who] >= INVITE_BOND, `${invite.from}: ${who} との仲が、さそわれる深さまで届かない`)
          assert.equal(said('okay', close), invite.line.en, invite.from)
        }
      }
      assert.equal(said('best', emptyConversationStay(), [invite.to]), null, `${invite.from}: 行ったばかりの所へさそわれる`)
      invites += 1
    }
  }
  assert.equal(invites, 17)
})

test('仲の数値は画面に出さず、相手の気持ちだけを見せる', () => {
  const screens = readdirSync(new URL('../src/screens/', import.meta.url)).filter((name) => name.startsWith('Conversation'))
  for (const name of screens) {
    const code = readFileSync(new URL(`../src/screens/${name}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '')
    assert.doesNotMatch(code, /bondsOf|\.bonds\b|\.needs?\b|好感度|親密度|仲よし度|<progress|<meter/, name)
  }
})

test('前の版で保存した記録（滞在の日数で進んでいたもの・気持ちも会った回数もないもの）は、そのまま続きから使える', () => {
  // 前の版の会話は、場面の問題だけが続いていた
  const session = { ...startScene(EMPTY, 'j1-home'), items: conversationEpisode('j1-home').turns.map(({ id }) => ({ type: 'turn', id })) }
  const { side, topic, by, taken, link, picks, ...oldSession } = { ...session, answers: ['best'], cursor: 1 }
  const old = {
    stay: 'first',
    showJa: true,
    stays: { first: { done: { 'j1-airport': 'okay' }, order: ['j1-airport'], queue: ['j1-02'], met: { helen: 1 }, last: { helen: 'okay' }, reviewed: {}, since: 1 } },
    session: oldSession,
  }
  // 端末の読み戻し（保存の版が同じ記録は migrate を通らず、merge だけを通る）
  const now = mergePersistedState(JSON.parse(JSON.stringify({ conversationStory: old })), useStore.getState()).conversationStory
  assert.deepEqual(now, normalizeConversationStory(JSON.parse(JSON.stringify(old))))
  assert.deepEqual(now.stays.first, { ...old.stays.first, hearts: {}, visits: {}, seen: { 'j1-airport': 1 } })
  assert.deepEqual([now.level, now.recent, now.trail], ['junior', [], []])
  assert.deepEqual([now.session.items, now.session.answers, now.session.cursor, now.session.picks, now.session.link], [session.items, ['best'], 1, [], null])
  assert.equal(sessionPlayable(now.session), true)
  assert.equal(sessionPlayable({ ...now.session, answers: ['miss4'] }), false, '教材から消えた選択肢を選んでいる')
  assert.equal(sessionPlayable({ ...now.session, items: [{ type: 'talk', id: 'j1-home:99' }], answers: [] }), false, '教材から消えた問い')
  // 全部の問題に答え終えていた会話も、気持ちの選択と、次の会話へのつなぎへ続けられる
  const answered = normalizeConversationStory({ ...old, session: { ...oldSession, answers: session.items.map(() => 'best'), cursor: session.items.length - 1 } }).session
  assert.equal(answered.cursor, session.items.length - 1)
  assert.equal(sessionBlocks(answered, now).filter((block) => block.type === 'answered').length, session.items.length)
})
