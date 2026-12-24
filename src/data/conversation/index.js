// 会話表現の教材の全データ。会話の画面と、一覧・台帳だけが読む（入口やホーム、保存の処理からは読まない）。
import junior1 from './junior-1.js'
import junior2 from './junior-2.js'
import junior3 from './junior-3.js'
import junior4 from './junior-4.js'
import junior5 from './junior-5.js'
import junior6 from './junior-6.js'
import senior1 from './senior-1.js'
import senior2 from './senior-2.js'
import senior3 from './senior-3.js'
import senior4 from './senior-4.js'
import senior5 from './senior-5.js'
import senior6 from './senior-6.js'
import senior7 from './senior-7.js'
import heartsJ1 from './hearts-j1.js'
import heartsJ2 from './hearts-j2.js'
import heartsJ3 from './hearts-j3.js'
import heartsJ4 from './hearts-j4.js'
import heartsJ5 from './hearts-j5.js'
import heartsJ6 from './hearts-j6.js'
import heartsS1 from './hearts-s1.js'
import heartsS2 from './hearts-s2.js'
import heartsS3 from './hearts-s3.js'
import heartsS4 from './hearts-s4.js'
import heartsS5 from './hearts-s5.js'
import heartsS6 from './hearts-s6.js'
import heartsS7 from './hearts-s7.js'
import { CONVERSATION_STAYS } from './stays.js'
import { CONVERSATION_PLANS } from './talks.js'
import { conversationTopicTalk } from './topics.js'

export { CONVERSATION_TOPICS, CONVERSATION_TOPIC_TALKS, conversationTopic } from './topics.js'

const FILES = [junior1, junior2, junior3, junior4, junior5, junior6, senior1, senior2, senior3, senior4, senior5, senior6, senior7]
const HEARTS = [heartsJ1, heartsJ2, heartsJ3, heartsJ4, heartsJ5, heartsJ6, heartsS1, heartsS2, heartsS3, heartsS4, heartsS5, heartsS6, heartsS7]
const minds = Object.assign({}, ...HEARTS.map((file) => file.minds))
const moments = Object.assign({}, ...HEARTS.map((file) => file.moments))

// 選択肢ごとに、そう言われた相手の気持ち（thought）を付け、場面の終わりに気持ちを選ぶひとこと（moment）を付ける。
const feel = (choices, thoughts) => choices.map((choice) => ({ ...choice, thought: choice.thought ?? thoughts[choice.key] }))
const withHearts = (episode) => ({
  ...episode,
  moment: moments[episode.id],
  // 場面の中の問いの並び（足した問いと分かれ道を入れたもの）。進みのない場面は、問題だけが続く。
  kind: CONVERSATION_PLANS[episode.id]?.kind ?? null,
  items: CONVERSATION_PLANS[episode.id]?.items ?? episode.turns.map((turn) => ({ type: 'turn', id: turn.id })),
  turns: episode.turns.map((turn) => ({
    ...turn,
    choices: feel(turn.choices, minds[turn.id].turn),
    again: { ...turn.again, choices: feel(turn.again.choices, minds[turn.id].again) },
  })),
})

export const CONVERSATION_EXPRESSIONS = Object.freeze(FILES.flatMap((file) => file.expressions))
export const CONVERSATION_EPISODES = Object.freeze(FILES.flatMap((file) => file.episodes.map(withHearts)))
/** 会話を長くする問いと、話が分かれる問い。 */
export const CONVERSATION_TALKS = Object.freeze(Object.values(CONVERSATION_PLANS).flatMap((plan) => plan.talks))
export const CONVERSATION_TURNS = Object.freeze(CONVERSATION_EPISODES.flatMap((episode) => episode.turns))

const byId = (items) => new Map(items.map((item) => [item.id, item]))
const expressions = byId(CONVERSATION_EXPRESSIONS)
const episodes = byId(CONVERSATION_EPISODES)
const turns = byId(CONVERSATION_TURNS)
const talks = byId(CONVERSATION_TALKS)

export const conversationExpression = (id) => expressions.get(id) ?? null
export const conversationEpisode = (id) => episodes.get(id) ?? null
export const conversationTurn = (id) => turns.get(id) ?? null
/** 会話を長くする問い・分かれ道・話題の会話の問い。 */
export const conversationTalk = (id) => talks.get(id) ?? conversationTopicTalk(id)
/** その場面の、話が分かれる問い。 */
export const conversationFork = (episode) => conversationTalk(`${episode}:f`)
export const conversationTurnsForStage = (stage) => CONVERSATION_TURNS.filter((turn) => turn.stage === stage)
export const conversationExpressionsForStage = (stage) => CONVERSATION_EXPRESSIONS.filter((item) => item.stage === stage)
export const conversationStay = (id) => CONVERSATION_STAYS[id] ?? CONVERSATION_STAYS.first
/** その表現を選ぶ問題（1つの表現がいくつかの問題に出ることもある）。 */
export const conversationTurnsForExpression = (id) => CONVERSATION_TURNS.filter((turn) => turn.expressions.includes(id))
