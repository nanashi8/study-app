// 会話表現の教材の、登場人物とのやり取りで変わる仲（requests/2026-12-23-conversation-flow-relations.json の relations・widening）。
//   ・気持ちを選ぶ選択が、全部の場面の終わりと、仲が深まると開く12場面にあり、3つの言い方はその時までに学んだ表現だけで作る
//   ・主人公と各人・人どうしの仲は、選んだ気持ちと会いに行った回数だけで深まる。減らず、英語をまちがえても変わらない
//   ・仲が深まると、会話の続き・さそい・場面の全部が実際に開き、選び方によって開かないこともある
//   ・仲の数値は画面に出さず、広がりがなくても全部の表現を学べる
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { CONVERSATION_EPISODES, conversationEpisode, conversationFork, conversationExpression, conversationExpressionsForStage, conversationStay } from '../src/data/conversation/index.js'
import { CONVERSATION_PEOPLE, CONVERSATION_PLACES } from '../src/data/conversation/people.js'
import { CONVERSATION_SIDES, conversationSide } from '../src/data/conversation/sides.js'
import { CONVERSATION_NOT_VISITED, CONVERSATION_STAY_IDS } from '../src/data/conversation/stays.js'
import {
  INVITE_BOND,
  VISIT_BOND_LIMIT,
  bondsOf,
  finishSession,
  learnedExpressionIds,
  openInvites,
  openScenes,
  openSides,
  sessionBlocks,
  sessionPlayable,
  sideDone,
  startScene,
  startSide,
  startVisit,
  startWalk,
  stayDay,
  stayFinished,
  visitablePeople,
} from '../src/lib/conversationStory.js'
import { emptyConversationStay, normalizeConversationStory } from '../src/lib/conversationStoryState.js'
import { mergePersistedState, useStore } from '../src/store/useStore.js'
import { play, playRandomly, random } from './conversation-story-play.mjs'

const JAPANESE = /[ぁ-んァ-ヶ一-龠]/
const PICKS = [0, 1, 2]
/** 分かれ道の、正しい答えの並び。 */
const roadsOf = (id) => (conversationFork(id)?.choices ?? []).filter((choice) => choice.route).sort((a, b) => a.key.localeCompare(b.key))
const sceneRows = new Map(CONVERSATION_STAY_IDS.flatMap((stayId) => conversationStay(stayId).scenes.map((scene) => [scene.id, { ...scene, stayId }])))

/** その場面を終えるまでに必ず終えている場面（自分も含む）。 */
const before = (id) => {
  const scene = sceneRows.get(id)
  if (scene.last) return conversationStay(scene.stayId).scenes.map((row) => row.id)
  return [...new Set([id, ...scene.after.flatMap(before)])]
}
const learnedBy = (scenes) => new Set(scenes.flatMap(before).flatMap((id) => conversationEpisode(id).turns.flatMap((turn) => turn.expressions)))

/** 気持ちの選択の全部：[場所の名前, 選択, その時までに必ず学んでいる表現]。2つ目の滞在も、1つ目の表現にはたよらない。 */
const STEPS = [
  ...CONVERSATION_EPISODES.map((episode) => [episode.id, episode.moment, learnedBy([episode.id])]),
  ...CONVERSATION_SIDES.flatMap((side) => side.steps.map((step, at) => [`${side.id}-${at}`, step, learnedBy(side.after)])),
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

test('気持ちの選択は全部の場面の終わりと12場面の3段にあり、3つともその時までに学んだ表現を使った、ちがう言い方になっている', () => {
  assert.equal(CONVERSATION_SIDES.length, 12)
  assert.equal(STEPS.length, CONVERSATION_EPISODES.length + 36)
  const wrong = []
  for (const [where, step, learned] of STEPS) {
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
      if (!row.uses.length) wrong.push(`${where} ${at}: 学んだ表現を使っていない`)
      for (const id of row.uses) {
        const expression = conversationExpression(id)
        if (!expression) wrong.push(`${where} ${at}: 表現 ${id} がない`)
        else if (!learned.has(id)) wrong.push(`${where} ${at}: まだ学んでいない ${id}`)
        else if (shown(expression.en, row.en) < 0.75 && !CORE[id]?.test(row.en.toLowerCase())) wrong.push(`${where} ${at}: ${id} が文に出ていない「${row.en}」`)
      }
    }
  }
  assert.deepEqual(wrong, [])
})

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
  for (const stayId of CONVERSATION_STAY_IDS) {
    for (const { person } of visitablePeople(stayId, live(stayId, {}))) people.add(person)
  }
  // その場かぎりの係の人（入国審査・案内・運転手など）は、もう会わないので仲を持たない
  const once = ['officer', 'guide', 'agent', 'driver', 'lane']
  const named = Object.keys(CONVERSATION_PEOPLE).filter((person) => !['you', 'scene', 'stranger'].includes(CONVERSATION_PEOPLE[person].kind))
  assert.deepEqual(named.filter((person) => !people.has(person) && !once.includes(person)), [])
  // 人どうしの主な組。家族・友だち・先生どうし・町の人どうし・会社の人どうし
  assert.deepEqual([...pairs].sort(), ['ben-grant', 'emma-grace', 'emma-leo', 'helen-noah', 'hill-olsen', 'leo-grace', 'moore-bell', 'reed-bell', 'tom-noah'])
})

test('英語のまちがいでは仲が変わらず、仲は過ごすほど深まって減らない', () => {
  for (const episode of CONVERSATION_EPISODES) {
    const { stayId } = sceneRows.get(episode.id)
    for (const pick of PICKS) {
      const bonds = ['best', 'okay', 'miss', 'unknown'].map((answer) => (
        bondsOf(finishSession(emptyConversationStay(), play(startScene(stayId, emptyConversationStay(), episode.id), answer, pick)).stay)
      ))
      // 分かれ道があれば、選んだ道の仲も深まる（ここではどの答え方でも1つ目の道）
      const expected = { ...episode.moment.says[pick].bonds }
      for (const [bond, depth] of Object.entries(roadsOf(episode.id)[0]?.bonds ?? {})) expected[bond] = (expected[bond] ?? 0) + depth
      assert.deepEqual(bonds[0], expected, episode.id)
      for (const other of bonds.slice(1)) assert.deepEqual(other, bonds[0], episode.id)
    }
  }
  for (const stayId of CONVERSATION_STAY_IDS) {
    for (let seed = 1; seed <= 20; seed += 1) {
      const next = random(seed * 419)
      let stay = emptyConversationStay()
      for (let step = 0; step < 60; step += 1) {
        const starts = [
          ...openScenes(stayId, stay).map((scene) => () => startScene(stayId, stay, scene.id)),
          ...openSides(stayId, stay).map((side) => () => startSide(stayId, side.id)),
          ...visitablePeople(stayId, stay).slice(0, 2).map(({ person }) => () => startVisit(stayId, stay, person)),
          ...(stay.order.length ? [() => startWalk(stayId, stay), () => startScene(stayId, stay, stay.order[0])] : []),
        ]
        const session = starts[Math.floor(next() * starts.length)]()
        if (!session) continue
        const was = bondsOf(stay)
        const day = stayDay(stayId, stay)
        stay = finishSession(stay, playRandomly(session, next)).stay
        const now = bondsOf(stay)
        for (const [bond, depth] of Object.entries(was)) assert.ok(now[bond] >= depth, `${stayId} ${seed}: ${bond} が減った`)
        if (session.kind !== 'scene') assert.equal(stayDay(stayId, stay), day, '場面のほかで日がたつ')
      }
    }
  }
})

test('同じ場面をくり返しても同じ気持ちでは深まらず、会いに行って深まる仲にも上限がある', () => {
  const first = finishSession(emptyConversationStay(), play(startScene('first', emptyConversationStay(), 'j1-club'), 'best', 0)).stay
  const same = finishSession(first, play(startScene('first', first, 'j1-club'), 'best', 0)).stay
  assert.deepEqual(bondsOf(same), bondsOf(first))
  const other = finishSession(same, play(startScene('first', same, 'j1-club'), 'best', 1)).stay
  assert.ok(Object.values(bondsOf(other)).reduce((a, b) => a + b, 0) > Object.values(bondsOf(first)).reduce((a, b) => a + b, 0))
  assert.deepEqual(bondsOf({ ...emptyConversationStay(), visits: { helen: 99 } }), { helen: VISIT_BOND_LIMIT })
})

/**
 * 滞在を最後まで過ごす。towards の仲がいちばん深まる（min なら、いちばん深まらない）気持ちを選び、visit の人には会いに行く。
 * 英語は全部「惜しい」で答えるので、ぴったりで開くさそいは出ない。
 */
function live(stayId, { towards = [], min = false, visit = null, seed = 1, watch = () => {} }) {
  const next = random(seed * 101)
  const pickOf = (step) => {
    const depth = (row) => towards.reduce((sum, bond) => sum + (row.bonds[bond] ?? 0), 0)
    const depths = step.says.map(depth)
    return depths.indexOf(min ? Math.min(...depths) : Math.max(...depths))
  }
  let stay = emptyConversationStay()
  const run = (session) => {
    const step = (current) => (current.kind === 'side' ? conversationSide(current.side).steps[current.picks.length] : conversationEpisode(current.episode).moment)
    const ended = play(session, 'okay', (current) => pickOf(step(current)), (current) => pickOf({ says: roadsOf(current.episode) }))
    const keys = new Set(sessionBlocks(ended, stay).map((block) => block.key))
    stay = finishSession(stay, ended).stay
    watch(stay, ended, keys)
  }
  for (let open = openScenes(stayId, stay); open.length; open = openScenes(stayId, stay)) {
    run(startScene(stayId, stay, open[Math.floor(next() * open.length)].id))
    if (visit && (stay.visits[visit] ?? 0) < VISIT_BOND_LIMIT && visitablePeople(stayId, stay).some((row) => row.person === visit)) run(startVisit(stayId, stay, visit))
  }
  assert.ok(stayFinished(stayId, stay))
  return stay
}

test('仲が深まると開く12場面は、全部、仲を深めると開き、深めないと開かない。開いた場面は最後まで進めて、もう開かなくなる', () => {
  for (const side of CONVERSATION_SIDES) {
    assert.ok(CONVERSATION_PLACES[side.place] && CONVERSATION_PEOPLE[side.who], side.id)
    assert.ok(side.after.every((id) => sceneRows.get(id).stayId === side.stay), side.id)
    const towards = Object.keys(side.needs)
    const visit = towards.find((bond) => !bond.includes('-') && !CONVERSATION_NOT_VISITED[side.stay].includes(bond)) ?? null
    let opened = null
    live(side.stay, { towards, visit, watch: (stay) => { if (!opened && openSides(side.stay, stay).some((row) => row.id === side.id)) opened = stay } })
    assert.ok(opened, `${side.id}: 仲を深めても開かない`)
    let shallow = false
    live(side.stay, { towards, min: true, watch: (stay) => { if (openSides(side.stay, stay).some((row) => row.id === side.id)) shallow = true } })
    assert.equal(shallow, false, `${side.id}: 仲を深めなくても開く`)

    for (const pick of PICKS) {
      const { stay, report } = finishSession(opened, play(startSide(side.stay, side.id), 'best', pick))
      assert.equal(report.day, report.dayBefore, side.id)
      assert.ok(sideDone(stay, side.id), side.id)
      assert.ok(!openSides(side.stay, stay).some((row) => row.id === side.id), side.id)
      assert.deepEqual(stay.done, opened.done)
      assert.deepEqual(stay.queue, opened.queue)
    }
  }
})

test('会話の続きとさそいは、全部、仲を深めると出て、深めないと出ない', () => {
  const closes = CONVERSATION_EPISODES.filter((episode) => episode.moment.close)
  assert.ok(closes.length >= 25, `会話の続き ${closes.length}`)
  for (const episode of closes) {
    const { stayId } = sceneRows.get(episode.id)
    const { bond } = episode.moment.close
    const visit = bond.includes('-') || CONVERSATION_NOT_VISITED[stayId].includes(bond) ? null : bond
    const heard = (options) => {
      let found = false
      live(stayId, { towards: [bond], ...options, watch: (_, session, keys) => { if (session.episode === episode.id && keys.has('close-line')) found = true } })
      return found
    }
    // 行く順番でも変わるので、いくつかの順番のどれかで出て、どれかで出ないことを見る
    const seeds = Array.from({ length: 12 }, (_, at) => at + 1)
    assert.ok(seeds.some((seed) => heard({ visit, seed })), `${episode.id}: ${bond} を深めても、続きが出ない`)
    assert.ok(seeds.some((seed) => !heard({ min: true, seed })), `${episode.id}: いつも続きが出る`)
  }

  let invites = 0
  for (const stayId of CONVERSATION_STAY_IDS) {
    for (const invite of conversationStay(stayId).invites) {
      const base = { ...emptyConversationStay(), done: { [invite.from]: 'okay' }, order: [invite.from] }
      const open = (stay) => openInvites(stayId, stay).some((row) => row.to === invite.to && row.from === invite.from)
      assert.equal(open(base), false, `${invite.from}: 惜しいで終え、仲も浅いのにさそわれる`)
      assert.equal(open({ ...base, done: { [invite.from]: 'best' } }), true, invite.from)
      // 全部の場面の気持ちを、さそう人との仲が深まる方で選ぶと、さそってくれる
      const { who } = invite.line
      const hearts = Object.fromEntries(CONVERSATION_EPISODES.filter((episode) => sceneRows.get(episode.id).stayId === stayId)
        .map((episode) => [episode.id, PICKS.filter((pick) => episode.moment.says[pick].bonds[who])])
        .filter(([, picks]) => picks.length))
      assert.ok(bondsOf({ ...base, hearts })[who] >= INVITE_BOND || CONVERSATION_PEOPLE[who].kind === 'stranger', `${invite.from}: ${who} との仲が、さそわれる深さまで届かない`)
      if (CONVERSATION_PEOPLE[who].kind !== 'stranger') assert.equal(open({ ...base, hearts }), true, invite.from)
      invites += 1
    }
  }
  assert.equal(invites, 17)
})

test('仲の数値は画面に出さず、相手の気持ちと、広がった行き先だけを見せる', () => {
  const screens = readdirSync(new URL('../src/screens/', import.meta.url)).filter((name) => name.startsWith('Conversation'))
  for (const name of screens) {
    const code = readFileSync(new URL(`../src/screens/${name}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '')
    assert.doesNotMatch(code, /bondsOf|\.bonds\b|\.needs?\b|好感度|親密度|仲よし度|<progress|<meter/, name)
  }
})

test('仲で開く場面をはさんでも、はさまなくても、365日目に全部の表現を学び終える', () => {
  for (const stayId of CONVERSATION_STAY_IDS) {
    const all = conversationExpressionsForStage(conversationStay(stayId).stage).length
    const visited = new Set()
    for (let seed = 1; seed <= 30; seed += 1) {
      const next = random(seed * 271)
      let stay = emptyConversationStay()
      for (let open = openScenes(stayId, stay); open.length; open = openScenes(stayId, stay)) {
        stay = finishSession(stay, playRandomly(startScene(stayId, stay, open[Math.floor(next() * open.length)].id), next)).stay
        for (const side of seed % 3 ? openSides(stayId, stay) : []) {
          stay = finishSession(stay, playRandomly(startSide(stayId, side.id), next)).stay
          visited.add(side.id)
        }
      }
      assert.equal(stayDay(stayId, stay), 365)
      assert.ok(stayFinished(stayId, stay))
      assert.equal(learnedExpressionIds(stay).size, all)
      const saved = JSON.parse(JSON.stringify({ stays: { [stayId]: stay } }))
      assert.deepEqual(normalizeConversationStory(saved).stays[stayId], stay)
    }
    assert.ok(visited.size >= 5, `${stayId}: ${[...visited].join(' ')}`)
  }
})

test('前の版で保存した記録（気持ちも会いに行った回数もない）は、そのまま続きから使える', () => {
  // 前の版の会話は、場面の問題だけが続いていた
  const session = { ...startScene('first', emptyConversationStay(), 'j1-home'), items: conversationEpisode('j1-home').turns.map(({ id }) => ({ type: 'turn', id })) }
  const { side, picks, ...oldSession } = { ...session, answers: ['best'], cursor: 1 }
  const old = {
    stay: 'first',
    showJa: true,
    stays: { first: { done: { 'j1-airport': 'okay' }, order: ['j1-airport'], queue: ['j1-02'], met: { helen: 1 }, last: { helen: 'okay' }, reviewed: {}, since: 1 } },
    session: oldSession,
  }
  // 端末の読み戻し（保存の版が同じ記録は migrate を通らず、merge だけを通る）
  const now = mergePersistedState(JSON.parse(JSON.stringify({ conversationStory: old })), useStore.getState()).conversationStory
  assert.deepEqual(now, normalizeConversationStory(JSON.parse(JSON.stringify(old))))
  assert.deepEqual(now.stays.first, { ...old.stays.first, hearts: {}, visits: {} })
  assert.deepEqual([now.session.items, now.session.answers, now.session.cursor, now.session.picks], [session.items, ['best'], 1, []])
  assert.equal(sessionPlayable(now.session), true)
  assert.equal(sessionPlayable({ ...now.session, answers: ['miss4'] }), false, '教材から消えた選択肢を選んでいる')
  assert.equal(sessionPlayable({ ...now.session, items: [{ type: 'talk', id: 'j1-home:99' }], answers: [] }), false, '教材から消えた問い')
  // 全部の問題に答え終えていた会話も、気持ちの選択から続けられる
  const answered = normalizeConversationStory({ ...old, session: { ...oldSession, answers: session.items.map(() => 'best'), cursor: session.items.length - 1 } }).session
  assert.equal(answered.cursor, session.items.length - 1)
  assert.equal(sessionBlocks(answered, now.stays.first).filter((block) => block.type === 'answered').length, session.items.length)
})
