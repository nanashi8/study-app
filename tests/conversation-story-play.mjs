// 会話表現の会話を最後まで進める部品。tests/conversation-story-*.test.mjs が使う。
import { playThrough } from '../scripts/checks/conversation-joints.mjs'
import { pickIndex } from '../src/lib/conversationStory.js'

const valueOf = (choice, session) => (typeof choice === 'function' ? choice(session) : choice)

/** answer … 問題の答え（best など）、pick … 気持ちの選択の番号（0〜2）。どちらも、いまの会話から決める関数でもよい。 */
export const play = (start, answer = 'best', pick = 0) => playThrough(start, (session) => valueOf(pickIndex(session) < 0 ? answer : pick, session))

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
  play(start, () => answers[Math.floor(next() * answers.length)], () => Math.floor(next() * 3))
)
