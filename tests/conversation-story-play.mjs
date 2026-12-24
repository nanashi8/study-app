// 会話表現の会話を最後まで進める部品。tests/conversation-story-*.test.mjs が使う。
import { playThrough, storyWith } from '../scripts/checks/conversation-joints.mjs'
import { finishSession, linkOf, linkSession, pickIndex, reviewOf, startAnywhere, startNext } from '../src/lib/conversationStory.js'
import { emptyConversationStory } from '../src/lib/conversationStoryState.js'

export { storyWith }

const valueOf = (choice, session) => (typeof choice === 'function' ? choice(session) : choice)

/**
 * その程度の答えの key。分かれ道の「ぴったり」と、まちがえたあとの選び直しでは、route 番目の道を選ぶ。
 * 惜しい選択肢のない分かれ道で「惜しい」と答えるときも、道を選ぶ。
 */
export function answerFor(session, grade, route = 0) {
  const { choices } = reviewOf(session, session.cursor)
  const routes = choices.filter((choice) => choice.route).map((choice) => choice.key).sort()
  if (session.items[session.cursor].type === 'retry') return routes[route % routes.length]
  if (grade === 'unknown' || choices.some((choice) => choice.key === grade)) return grade
  return grade === 'miss' ? 'miss' : routes[route % routes.length]
}

/** route … 分かれ道で選ぶ道の番号、answer … 問題の答え（best など）、pick … 気持ちの選択の番号（0〜2）。どちらも、いまの会話から決める関数でもよい。 */
export const play = (start, answer = 'best', pick = 0, route = 0) => playThrough(start, (session) => (
  pickIndex(session) < 0 ? answerFor(session, valueOf(answer, session), valueOf(route, session)) : valueOf(pick, session)
))

/** 決まった種から、毎回同じ並びの数を返す。 */
export function random(seed) {
  let value = seed
  const next = () => {
    value = (value * 1103515245 + 12345) % 2147483648
    return value / 2147483648
  }
  for (let warm = 0; warm < 4; warm += 1) next()
  return next
}

/** でたらめな答えと気持ちを選びながら、会話を最後まで進める。 */
export const playRandomly = (start, next, answers = ['best', 'okay', 'miss', 'unknown']) => (
  play(start, () => answers[Math.floor(next() * answers.length)], () => Math.floor(next() * 3), () => Math.floor(next() * 6))
)

/** 会話を次々に続ける。答え・気持ち・つなぎは next（random の数）で決まる。visit は、会話が終わるごとに記録とつなぎを受け取る。 */
export function keepTalking(level, steps, next, visit = () => {}, answers = ['best', 'okay', 'miss', 'unknown']) {
  let story = { ...emptyConversationStory(), level }
  let session = startAnywhere(story, { seed: 1 + Math.floor(next() * 9000) })
  for (let step = 0; step < steps; step += 1) {
    const ended = playRandomly(session, next, answers)
    const link = linkOf(ended, story)
    const chosen = linkSession(ended, Math.floor(next() * 3))
    const before = story
    story = finishSession(before, chosen)
    visit({ step, session, ended: chosen, link, before, story })
    session = startNext(story, link.answers[chosen.link], { seed: 1 + Math.floor(next() * 9000) })
  }
  return story
}
