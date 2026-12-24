// 会話表現の教材の会話が、どの選び方でもつながっていること（requests/2026-12-23-conversation-flow-relations.json の joints-read）。
//   ・実際の会話で隣り合う文の組を、選び方の全件から集め、会話の単位ごとに読んだ記録が今の中身と合っている
//   ・相手の質問で終わったまま次へ移る所は、全部、どう受けているかの記録がある
//   ・でたらめに過ごした滞在で出た文の組が、全部、集めた組の中にある（集めもれがない）
import test from 'node:test'
import assert from 'node:assert/strict'
import { conversationJointProblems, conversationJoints, jointsOf, openQuestions, readJointReview } from '../scripts/checks/conversation-joints.mjs'
import { CONVERSATION_EPISODES, CONVERSATION_TOPICS, CONVERSATION_TURNS, conversationEpisode } from '../src/data/conversation/index.js'
import { CONVERSATION_ENTERS } from '../src/data/conversation/links.js'
import { CONVERSATION_GREETINGS } from '../src/data/conversation/greetings.js'
import { CONVERSATION_PEOPLE } from '../src/data/conversation/people.js'
import { CONVERSATION_SIDES } from '../src/data/conversation/sides.js'
import { finishSession, sessionBlocks, startVisit, startWalk, visitablePeople } from '../src/lib/conversationStory.js'
import { keepTalking, playRandomly, random } from './conversation-story-play.mjs'

test('全部の場面・気持ちだけを選ぶ場面・話題・つなぎ・別の会話の復習・会いに行く会話の、つなげて読んだ記録が今の中身と合っている', () => {
  const units = conversationJoints()
  assert.equal(units.size, CONVERSATION_EPISODES.length + CONVERSATION_SIDES.length + CONVERSATION_TOPICS.length + Object.keys(CONVERSATION_ENTERS).length + CONVERSATION_TURNS.length + Object.keys(CONVERSATION_GREETINGS).length)
  for (const [id, joints] of units) assert.ok(joints.length >= 3, id)
  assert.deepEqual(conversationJointProblems(), [])
  assert.ok(readJointReview().fixes.length > 0)
})

test('文が変わったり、質問のまま次へ移る所が増えたりすると、記録が合わなくなる', () => {
  const ledger = structuredClone(readJointReview())
  ledger.read['j1-airport'] = '0000000000000000'
  delete ledger.read['j-hill']
  const [[id, [line]]] = openQuestions()
  delete ledger.questions[id][line]
  const problems = conversationJointProblems(ledger)
  assert.equal(problems.length, 3)
  assert.match(problems.join('\n'), /j1-airport: 読んだあとに、つなぎ目が変わった/)
  assert.match(problems.join('\n'), /j-hill: つなげて読んだ記録がない/)
  assert.match(problems.join('\n'), /質問に答えないまま次へ移る/)
})

test('でたらめに続けた会話に出た文の組が、全部、読んだ組の中にある', () => {
  const read = new Set([...conversationJoints().values()].flat())
  const missing = new Set()
  let checked = 0
  const check = (session, story) => {
    for (const { key, text } of jointsOf(sessionBlocks(session, story))) {
      // 復習は、どの会話のあとにも前置き（少し前に・別の日・そして、この日のこと）をはさんで始まるので、組に数えない
      if (/^(?:reviews|s\d+|call)$/.test(key)) continue
      if (session.kind === 'visit' && key === 'end') continue
      // 話題の会話は、話す人ごとの口調のちがいだけなので、名前を外してデータのテスト（topics）が全員で確かめる
      if (session.kind === 'topic') continue
      // つなぎの答えとその返事は、to: の単位で読む
      if (/^l-(?:me|re)$/.test(key)) continue
      checked += 1
      if (!read.has(text.replace(/^（(?:別の日。|そして、この日のこと。)+/, '（'))) missing.add(`${session.kind} ${session.episode ?? session.side ?? session.person ?? ''} ${text}`)
    }
  }
  for (const level of ['junior', 'senior', 'both']) {
    for (let seed = 1; seed <= 12; seed += 1) {
      const next = random(seed * 613)
      keepTalking(level, 150, next, ({ ended, before, story }) => {
        check(ended, before)
        const people = visitablePeople(story)
        const extra = [
          ...(people.length && next() < 0.3 ? [startVisit(story, people[Math.floor(next() * people.length)].person)] : []),
          ...(next() < 0.1 ? [startWalk(story)] : []),
        ].filter(Boolean)
        for (const start of extra) {
          const session = playRandomly(start, next)
          check(session, story)
          assert.ok(finishSession(story, session))
        }
      }, ['best', 'best', 'okay', 'miss', 'unknown'])
    }
  }
  assert.ok(checked > 30_000, `調べた組 ${checked}`)
  assert.deepEqual([...missing].slice(0, 5), [], `集めもれ ${missing.size}組`)
})

test('復習の会話で、もう知っている人が初対面のあいさつをしない', () => {
  const first = /nice to meet you|what’s your name|my name is/i
  const wrong = CONVERSATION_TURNS.filter((turn) => turn.again.cue.some((line) => first.test(line.en ?? '') && CONVERSATION_PEOPLE[line.who].kind !== 'stranger'))
  assert.deepEqual(wrong.map((turn) => turn.id), [])
})

test('利用者が見つけた、車で帰る話のあとの別れのせりふが、話を受けている', () => {
  const { turns, end } = conversationEpisode('j1-airport')
  assert.match(turns.at(-1).choices[0].reply.en, /sleep in the car/)
  for (const grade of ['best', 'okay', 'miss']) assert.match(end[grade].en, /^And /, grade)
})

test('話し手が2人以上いる問題で、返事をするのは、その返事の中身を言う人になっている', () => {
  // 返事は、問題のせりふで最後に話した人が言う。ベル先生の返事を Emma が、店員の返事を Emma が言っていた（2026-12-24）。
  // 話し手が2人以上いる問題を足したら、返事と気持ちを読んで、言う人をここに書く。
  const partner = { 'j1-09': 'emma', 'j1-26': 'helen', 'j2-13': 'bell', 'j4-01': 'reed', 'j4-03': 'reed', 'j4-34': 'emma', 'j6-10': 'noah', 'j6-12': 'noah', 's2-10': 'marco', 's2-11': 'marco', 's4-01': 'reed', 's6-24': 'leo' }
  const speakers = (cue) => cue.map((line) => line.who).filter((who) => who !== 'you' && who !== 'scene')
  const found = CONVERSATION_TURNS.flatMap((turn) => [[turn.id, turn.cue], [`${turn.id} again`, turn.again.cue]])
    .filter(([, cue]) => new Set(speakers(cue)).size > 1).map(([id, cue]) => [id, speakers(cue).at(-1)])
  assert.deepEqual(Object.fromEntries(found), partner)
})
