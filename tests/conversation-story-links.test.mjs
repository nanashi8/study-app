// 会話表現の会話どうしのつなぎ（requests/2026-12-24-conversation-endless-routes.json の no-stay-days・choice-moves-scene・never-ends）。
//   ・滞在の日数・行く順番・行けない場面がなく、最初からどの会話でも始められる
//   ・どの会話の終わりにも、英語のせりふ3つがあり、選んだせりふで、場所・話題・相手のちがう会話へ続く
//   ・どの範囲・どの答え方・どの選び方でも、終わらずに続き、範囲の全部の会話に届き、近ごろした会話はくり返さない
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { CONVERSATION_EPISODES, CONVERSATION_TOPICS, conversationEpisode, conversationFork, conversationTopic } from '../src/data/conversation/index.js'
import { CONVERSATION_ENTERS } from '../src/data/conversation/links.js'
import { CONVERSATION_PEOPLE } from '../src/data/conversation/people.js'
import { CONVERSATION_SIDES, conversationSide } from '../src/data/conversation/sides.js'
import {
  finishSession,
  levelScenes,
  levelTopics,
  linkOf,
  linkSession,
  sessionBlocks,
  sessionLength,
  sessionLinking,
  startNext,
  startTalk,
  startTopic,
  topicPeople,
  trailReport,
} from '../src/lib/conversationStory.js'
import { CONVERSATION_LEVELS, CONVERSATION_RECENT, CONVERSATION_TRAIL, emptyConversationStory, normalizeConversationStory } from '../src/lib/conversationStoryState.js'
import { keepTalking, play, random } from './conversation-story-play.mjs'

const ALL = [
  ...CONVERSATION_EPISODES.map(({ id }) => ({ kind: 'scene', id })),
  ...CONVERSATION_SIDES.map(({ id }) => ({ kind: 'side', id })),
  ...CONVERSATION_TOPICS.map(({ id }) => ({ kind: 'topic', id })),
]
const idOf = (session) => session.episode ?? session.side ?? session.topic
const placeOf = (id) => (conversationEpisode(id) ?? conversationSide(id)).place
const inRange = (level, id) => level === 'both' || id.startsWith(level === 'junior' ? 'j' : 's')
const storyAt = (level, extra = {}) => ({ ...emptyConversationStory(), level, ...extra })

test('滞在の日数・行く順番・開く条件が、教材にも画面にも残っていない', () => {
  for (const item of [...CONVERSATION_EPISODES, ...CONVERSATION_SIDES]) {
    for (const key of ['day', 'after', 'needs', 'last']) assert.equal(item[key], undefined, `${item.id}: ${key}`)
  }
  const files = [
    ...readdirSync(new URL('../src/screens/', import.meta.url)).filter((name) => /^Conversation/.test(name)).map((name) => `../src/screens/${name}`),
    '../src/lib/conversationStory.js', '../src/data/conversation/stays.js', '../src/data/conversation/links.js',
  ]
  for (const file of files) {
    const code = readFileSync(new URL(file, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
    assert.doesNotMatch(code, /日目|365|stayDay|openScenes|openSides|stayFinished|滞在/u, file)
  }
})

test('何もしていない記録から、143の会話のどれでも始められる', () => {
  assert.deepEqual([CONVERSATION_EPISODES.length, CONVERSATION_SIDES.length, CONVERSATION_TOPICS.length], [91, 12, 40])
  assert.deepEqual(CONVERSATION_LEVELS.map((level) => levelScenes(level).length + levelTopics(level).length), [69, 74, 143])
  for (const level of CONVERSATION_LEVELS) {
    for (const talk of ALL.filter(({ id }) => inRange(level, id))) {
      const session = startTalk(storyAt(level), talk)
      assert.equal(idOf(session), talk.id)
      assert.ok(session.items.every((item) => item.type !== 'again'), `${talk.id}: 学んでいない復習が出る`)
      assert.ok(sessionLinking(play(session)), `${talk.id}: 終わりに、次の会話へのつなぎが出ない`)
    }
  }
})

test('143の会話の全部の終わりに、場所・話題・相手が変わる3つの英語のせりふがあり、選ぶとその会話が始まる', () => {
  let checked = 0
  for (const talk of ALL) {
    // 話題の会話は、話せる人の全員と
    const people = talk.kind === 'topic' ? topicPeople(conversationTopic(talk.id)) : [null]
    for (const level of CONVERSATION_LEVELS.filter((item) => inRange(item, talk.id))) for (const person of people) for (const seed of [1, 2, 3]) {
      const story = storyAt(level)
      const roads = conversationFork(talk.id)?.choices.filter((choice) => choice.route).length ?? 1
      for (let road = 0; road < roads; road += 1) for (const grade of ['best', 'okay']) {
        const ended = play(startTalk(story, { ...talk, person }, { seed }), grade, seed % 3, road)
        const where = `${level} ${talk.id} ${person ?? ''} ${grade} 道${road}`
        assert.equal(ended.cursor, sessionLength(ended) - 1, where)
        const { asker, question, answers } = linkOf(ended, story)
        assert.match(question.en, /\?$/, where)
        assert.equal(CONVERSATION_PEOPLE[asker].name.length > 0, true)
        assert.deepEqual(answers.map((answer) => answer.by), ['move', 'topic', 'part'], where)
        assert.equal(new Set(answers.map((answer) => answer.en)).size, 3, where)
        for (const answer of answers) {
          assert.match(answer.en, /^[A-Z][^ぁ-んァ-ヶ一-龠]*[.?!]$/u, `${where} ${answer.en}`)
          assert.match(answer.ja, /[ぁ-ん]/u, where)
          assert.ok(inRange(level, answer.next.id), `${where}: 範囲の外の ${answer.next.id}`)
          assert.notEqual(answer.next.id, talk.id, where)
        }
        const [move, topic, part] = answers
        assert.ok(CONVERSATION_ENTERS[move.next.id] && CONVERSATION_ENTERS[part.next.id], where)
        assert.notEqual(move.next.id, part.next.id, where)
        assert.deepEqual([topic.next.kind, topic.next.person], ['topic', asker], `${where}: 話題を変えたのに、相手まで変わる`)
        assert.ok(!conversationTopic(topic.next.id).not.includes(asker), where)
        answers.forEach((answer, index) => {
          const chosen = linkSession(ended, index)
          const said = sessionBlocks(chosen, story).filter((block) => /^l-/.test(block.key)).map((block) => block.en ?? '')
          assert.ok(said.includes(answer.en), where)
          const next = startNext(finishSession(story, chosen), answer, { seed })
          assert.deepEqual([idOf(next), next.by], [answer.next.id, answer.by], where)
          checked += 1
        })
      }
    }
  }
  assert.ok(checked > 9_000, `調べたつなぎ ${checked}`)
})

test('選ぶせりふによって、続く場所・話題・相手が変わる。前と同じ所にいつも行くことはない', () => {
  for (const level of CONVERSATION_LEVELS) {
    const next = random(77)
    const tos = new Map()
    let moved = 0
    let left = 0
    let total = 0
    keepTalking(level, 1200, next, ({ session, link }) => {
      const here = idOf(session)
      if (session.kind === 'topic') return
      total += 1
      const [move, , part] = link.answers
      if (placeOf(move.next.id) !== placeOf(here)) moved += 1
      if (placeOf(part.next.id) !== placeOf(here)) left += 1
      tos.set(here, new Set([...(tos.get(here) ?? []), move.next.id, part.next.id]))
    })
    // 同じ場所の別の場面（別の日）へ行くこともある
    assert.ok(moved / total > 0.8 && left / total > 0.8, `${level}: 場所が変わる割合 ${moved}・${left}／${total}`)
    for (const [here, set] of tos) assert.ok(set.size >= 3, `${level} ${here}: 行き先が ${set.size}つだけ`)
  }
})

const WAYS = { best: ['best'], okay: ['okay'], miss: ['miss'], unknown: ['unknown'], mixed: ['best', 'best', 'okay', 'miss', 'unknown'] }

test('どの範囲・どの答え方でも、1,000回続けて話しても終わらず、範囲の全部の会話に届き、近ごろした会話はくり返さない', () => {
  for (const [at, level] of CONVERSATION_LEVELS.entries()) {
    const wanted = [...levelScenes(level), ...levelTopics(level)].map(({ id }) => id).sort()
    for (const [name, answers] of Object.entries(WAYS)) {
      const seen = new Map()
      let steps = 0
      const story = keepTalking(level, 1000, random(at * 31 + name.length * 7 + 5), ({ step, session, ended, link, story: now }) => {
        const id = idOf(session)
        // さそいも、近ごろ行った所へはさそわない
        if (seen.has(id)) assert.ok(step - seen.get(id) > CONVERSATION_RECENT, `${level} ${name}: ${id} を ${step - seen.get(id)}回でくり返す`)
        seen.set(id, step)
        assert.equal(link.answers.length, 3)
        assert.equal(now.session, null)
        assert.ok(ended.link >= 0)
        steps += 1
        if (step % 100 === 0) assert.deepEqual(normalizeConversationStory(JSON.parse(JSON.stringify(now))), now, `${level} ${name}: 読み戻すと記録が変わる`)
      }, answers)
      assert.equal(steps, 1000)
      assert.deepEqual([...seen.keys()].sort(), wanted, `${level} ${name}: 届かない会話がある`)
      assert.equal(story.recent.length, CONVERSATION_RECENT)
      assert.equal(story.trail.length, CONVERSATION_TRAIL)
    }
  }
})

test('同じ会話をもう一度するときは、分かれ道で、まだ選んでいない道が出る', () => {
  let forks = 0
  for (const { id } of CONVERSATION_EPISODES) {
    const fork = conversationFork(id)
    if (!fork) continue
    forks += 1
    let story = storyAt('both')
    const roads = fork.choices.filter((choice) => choice.route).map((choice) => choice.key).sort()
    const taken = []
    for (let times = 0; times < roads.length; times += 1) {
      const start = startTalk(story, { kind: 'scene', id })
      if (roads.length - taken.length >= 2) assert.ok(!taken.some((key) => !start.taken.includes(key)), id)
      const ended = play(start, 'best', 0, 0)
      const chosen = ended.answers[ended.items.findIndex((item) => item.id === fork.id)]
      taken.push(chosen)
      story = finishSession(story, linkSession(ended, 0))
    }
    assert.ok(new Set(taken).size >= 2, `${id}: いつも同じ道 ${taken}`)
  }
  assert.equal(forks, 91)
})

test('途中で終わっても続けた分が結果に出て、結果は、場所・話題・答え・気持ち・表現をまとめる', () => {
  const story = keepTalking('both', 12, random(5), () => {}, ['best', 'okay', 'miss'])
  const stopped = finishSession(story, { ...startTopic('jt-pets', 'leo'), answers: ['best', 'miss'], cursor: 1 }, { stopped: true })
  assert.deepEqual(stopped.recent, story.recent, '途中でやめた会話が、した会話に数えられている')
  const report = trailReport(stopped.trail)
  assert.equal(report.talks, 13)
  const all = stopped.trail.reduce((sum, entry) => sum + entry.best + entry.okay + entry.miss, 0)
  assert.equal(report.best + report.okay + report.miss, all)
  assert.ok(report.places.length > 0 && report.feelings.length > 0 && report.expressions.length > 0)
  assert.equal(report.missed.length, new Set(report.missed).size)
  assert.ok(report.missed.includes('jt-pets:2'))
})
