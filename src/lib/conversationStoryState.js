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
//
//   途中の会話（session）
//     kind … 'scene'（場面）| 'visit'（会いに行く）| 'walk'（町を歩く）| 'practice'（一覧から選んだ表現）
//     items … [{ type: 'turn'|'again', id }]、answers … 選んだ答え（best・okay・miss・unknown）、cursor … いま見ている問題
export const CONVERSATION_QUIZ_DOMAIN = 'conversation'
export const CONVERSATION_GRADES = Object.freeze(['best', 'okay', 'miss'])

const GRADES = new Set(CONVERSATION_GRADES)
const ANSWERS = new Set([...CONVERSATION_GRADES, 'unknown'])
const KINDS = new Set(['scene', 'visit', 'walk', 'practice'])
const STAYS = ['first', 'second']
const EPISODE = /^[js]\d-[a-z]+$/
const TURN = /^[js]\d-\d{2}$/
const PERSON = /^[a-z]+$/
const MAX_ITEMS = 60

const record = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {})
const list = (value) => (Array.isArray(value) ? value : [])
const count = (value) => (Number.isSafeInteger(value) && value > 0 ? Math.min(value, 9999) : 0)
const entries = (value, key, keep) => Object.fromEntries(Object.entries(record(value)).filter(([id, item]) => key.test(id) && keep(item)))

export const emptyConversationStay = () => ({ done: {}, order: [], queue: [], met: {}, last: {}, reviewed: {}, since: 0 })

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
  }
}

function normalizeSession(value) {
  const session = record(value)
  if (!KINDS.has(session.kind) || !STAYS.includes(session.stay)) return null
  const items = list(session.items)
    .filter((item) => (item?.type === 'turn' || item?.type === 'again') && typeof item.id === 'string' && TURN.test(item.id))
    .map(({ type, id }) => ({ type, id }))
  if (!items.length || items.length !== list(session.items).length || items.length > MAX_ITEMS) return null
  if (session.kind === 'scene' && !EPISODE.test(session.episode ?? '')) return null
  if (session.kind === 'visit' && !PERSON.test(session.person ?? '')) return null
  const answers = []
  for (const answer of list(session.answers).slice(0, items.length)) {
    if (!ANSWERS.has(answer)) break
    answers.push(answer)
  }
  return {
    kind: session.kind,
    stay: session.stay,
    episode: session.kind === 'scene' ? session.episode : null,
    person: session.kind === 'visit' ? session.person : null,
    times: count(session.times),
    before: GRADES.has(session.before) ? session.before : null,
    seed: count(session.seed),
    items,
    answers,
    cursor: Math.min(count(session.cursor), answers.length, items.length - 1),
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
