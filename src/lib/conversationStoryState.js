// 会話表現の教材の記録の形（端末の保存と進捗コードで共通）。教材のデータは読まない。
//
//   { stay: 'first'|'second'（いま開いている滞在）, showJa: 会話の和訳を出すか,
//     stays: { first: 滞在の記録, second: 滞在の記録 }, session: 途中の会話 または null }
//
//   滞在の記録
//     done    … { 場面: 'best'|'okay'|'miss' }  終えた場面と、いちばんよかった出来
//     order   … 終えた順の場面の並び
//     queue   … 惜しい・ちがう・わからないだった問題（ぴったりで答え直すまで残る）
//     met     … { 人: 会った回数 }
//     last    … { 人: 前に会ったときの出来 }
//     reviewed … { 問題: 復習した回数 }
//     since   … 寄り道の復習をはさまずに終えた場面の数
//     hearts  … { 気持ちの選択: [選んだ言い方の番号] }  重なりなしで、最後が今の選び方。いちばん新しい選択が最後に並ぶ
//                鍵は場面の id（j1-airport）か、場面の分かれ道（j1-airport:f。番号は正しい答えの並び）か、
//                仲が深まると開く場面の id と段（j-hill-0〜2）
//     visits  … { 人: 会いに行った回数 }
//     仲の深さは保存せず、hearts と visits から計算する（conversationStory.js の bondsOf）
//
//   途中の会話（session）
//     kind … 'scene'（場面）| 'side'（仲が深まると開く場面）| 'visit'（会いに行く）| 'walk'（町を歩く）| 'practice'（一覧から選んだ表現）
//     items … [{ type, id }]。type は 'turn'（場面の問題）| 'again'（別の会話の復習）| 'talk'（会話を長くする問い・分かれ道）
//             | 'retry'（分かれ道でまちがえたあとの選び直し）
//     answers … 選んだ答え（best・okay・miss・unknown。同じ程度の2つ目は miss2 など、分かれ道の正しい答えは a・c・d）
//     picks … 気持ちの選択で選んだ言い方の番号（場面は最後の問題のあとに1回、side は3回）
//     cursor … いま見ている所。問題の番号で、問題のあとは気持ちの選択が続く
export const CONVERSATION_QUIZ_DOMAIN = 'conversation'
export const CONVERSATION_GRADES = Object.freeze(['best', 'okay', 'miss'])

const GRADES = new Set(CONVERSATION_GRADES)
const ANSWER = /^(?:best|(?:okay|miss)[2-4]?|unknown|[acd])$/
const KINDS = new Set(['scene', 'side', 'visit', 'walk', 'practice'])
/** 気持ちの選択の回数。 */
export const CONVERSATION_PICKS = Object.freeze({ scene: 1, side: 3, visit: 0, walk: 0, practice: 0 })
const STAYS = ['first', 'second']
const EPISODE = /^[js]\d-[a-z]+$/
const SIDE = /^[js]-[a-z]+$/
const HEART = /^[js](?:\d-[a-z]+(?::f)?|-[a-z]+-[0-2])$/
const TURN = /^[js]\d-\d{2}$/
const TALK = /^[js]\d-[a-z]+:(?:f|[acd]?\d{1,2})$/
const ITEM_ID = { turn: TURN, again: TURN, talk: TALK, retry: TALK }
const PERSON = /^[a-z]+$/
const MAX_ITEMS = 60

const record = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {})
const list = (value) => (Array.isArray(value) ? value : [])
const count = (value) => (Number.isSafeInteger(value) && value > 0 ? Math.min(value, 9999) : 0)
const isPick = (value) => value === 0 || value === 1 || value === 2
const entries = (value, key, keep) => Object.fromEntries(Object.entries(record(value)).filter(([id, item]) => key.test(id) && keep(item)))

export const emptyConversationStay = () => ({ done: {}, order: [], queue: [], met: {}, last: {}, reviewed: {}, since: 0, hearts: {}, visits: {} })

export const emptyConversationStory = () => ({
  stay: 'first',
  showJa: true,
  stays: { first: emptyConversationStay(), second: emptyConversationStay() },
  session: null,
})

function normalizeStay(value) {
  const stay = record(value)
  const done = entries(stay.done, EPISODE, (grade) => GRADES.has(grade))
  const order = [...new Set(list(stay.order).filter((id) => done[id]))]
  return {
    done,
    order: [...order, ...Object.keys(done).filter((id) => !order.includes(id))],
    queue: [...new Set(list(stay.queue).filter((id) => typeof id === 'string' && TURN.test(id)))],
    met: entries(stay.met, PERSON, (times) => count(times) > 0),
    last: entries(stay.last, PERSON, (grade) => GRADES.has(grade)),
    reviewed: entries(stay.reviewed, TURN, (times) => count(times) > 0),
    since: count(stay.since),
    hearts: Object.fromEntries(Object.entries(record(stay.hearts))
      .map(([key, picks]) => [key, [...new Set(list(picks).filter(isPick))]])
      .filter(([key, picks]) => HEART.test(key) && picks.length)),
    visits: entries(stay.visits, PERSON, (times) => count(times) > 0),
  }
}

function normalizeSession(value) {
  const session = record(value)
  if (!KINDS.has(session.kind) || !STAYS.includes(session.stay)) return null
  const items = list(session.items)
    .filter((item) => Object.hasOwn(ITEM_ID, item?.type ?? '') && typeof item.id === 'string' && ITEM_ID[item.type].test(item.id))
    .map(({ type, id }) => ({ type, id }))
  if (Boolean(items.length) === (session.kind === 'side') || items.length !== list(session.items).length || items.length > MAX_ITEMS) return null
  if (session.kind === 'side' && !SIDE.test(session.side ?? '')) return null
  if (session.kind === 'scene' && !EPISODE.test(session.episode ?? '')) return null
  if (session.kind === 'visit' && !PERSON.test(session.person ?? '')) return null
  const answers = []
  for (const answer of list(session.answers).slice(0, items.length)) {
    if (typeof answer !== 'string' || !ANSWER.test(answer)) break
    answers.push(answer)
  }
  // 気持ちの選択は、全部の問題に答えたあとに続く。
  const picks = []
  for (const pick of answers.length === items.length ? list(session.picks).slice(0, CONVERSATION_PICKS[session.kind]) : []) {
    if (!isPick(pick)) break
    picks.push(pick)
  }
  return {
    kind: session.kind,
    stay: session.stay,
    episode: session.kind === 'scene' ? session.episode : null,
    side: session.kind === 'side' ? session.side : null,
    person: session.kind === 'visit' ? session.person : null,
    times: count(session.times),
    before: GRADES.has(session.before) ? session.before : null,
    seed: count(session.seed),
    items,
    answers,
    picks,
    cursor: Math.min(count(session.cursor), answers.length + picks.length, items.length + CONVERSATION_PICKS[session.kind] - 1),
  }
}

/** 端末の保存・進捗コード・クラウドから読んだ記録を、形の正しいものだけにそろえる。 */
export function normalizeConversationStory(value) {
  const story = record(value)
  return {
    stay: STAYS.includes(story.stay) ? story.stay : 'first',
    showJa: story.showJa !== false,
    stays: { first: normalizeStay(story.stays?.first), second: normalizeStay(story.stays?.second) },
    session: normalizeSession(story.session),
  }
}
