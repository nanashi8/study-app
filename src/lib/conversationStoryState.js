// 会話表現の教材の記録の形（端末の保存と進捗コードで共通）。教材のデータは読まない。
//
//   { level: 'junior'|'senior'|'both'|null（つなぐ会話の範囲。null は、まだ選んでいない）,
//     stays: { first: 高校受験の記録, second: 大学受験の記録 }, session: 途中の会話 または null,
//     recent: 近ごろした会話の id（新しい順。つなぎの選択肢に続けて出さない）, trail: 「ここで終わる」までに続けた会話 }
//
//   範囲ごとの記録（stays。入れ物の名前は、前の版の記録をそのまま読むために残している）
//     done    … { 場面: 'best'|'okay'|'miss' }  終えた場面と、いちばんよかった出来
//     order   … 終えた順の場面の並び
//     seen    … { 場面・人と親しくなる場面・話題: した回数 }  少ないものから次の会話に出す
//     queue   … 惜しい・ちがう・わからないだった問題（ぴったりで答え直すまで残る）
//     met     … { 人: 会った回数 }
//     last    … { 人: 前に会ったときの出来 }
//     reviewed … { 問題: 復習した回数 }
//     since   … 寄り道の復習をはさまずに終えた場面の数
//     hearts  … { 気持ちの選択: [選んだ言い方の番号] }  重なりなしで、最後が今の選び方。いちばん新しい選択が最後に並ぶ
//                鍵は場面の id（j1-airport）か、場面の分かれ道（j1-airport:f。番号は正しい答えの並び）か、
//                気持ちだけを選ぶ場面の id と段（j-hill-0〜2）
//     visits  … { 人: 会いに行った回数 }
//     仲の深さは保存せず、hearts と visits から計算する（conversationStory.js の bondsOf）
//
//   途中の会話（session）
//     kind … 'scene'（場面）| 'side'（気持ちだけを選ぶ場面）| 'topic'（同じ場所で話題だけが変わる会話）
//            | 'visit'（会いに行く）| 'walk'（町を歩く）| 'practice'（一覧から選んだ表現・言い直し）
//     items … [{ type, id }]。type は 'turn'（場面の問題）| 'again'（別の会話の復習）| 'talk'（会話を長くする問い・分かれ道・話題の問い）
//             | 'retry'（分かれ道でまちがえたあとの選び直し）
//     answers … 選んだ答え（best・okay・miss・unknown。同じ程度の2つ目は miss2 など、分かれ道の正しい答えは a・c・d）
//     picks … 気持ちの選択で選んだ言い方の番号（場面は最後の問題のあとに1回、side は3回）
//     link … 会話の終わりのつなぎの答え（0 場所を移る・1 話題を変える・2 別れる。まだなら null）
//     by … どのつなぎから始まったか（'move'・'topic'・'part'。入口の画面から始めたら null）
//     taken … 前に選んだ分かれ道。くり返すときは、選択肢から外して別の道へ進む
//     cursor … いま見ている所。問題の番号で、問題のあとは気持ちの選択、つなぎの順に続く
//
//   続けた会話（trail）は、「ここで終わる」を押したときの結果に使う
//     { kind, id, person, said: 答えた問い [[種類, 問い, 選んだ答え]]（2026-12-28 より前の記録では空）, used: 答えた場面の問題, best・okay・miss: 数, again: 言い直しを待つ問い, picks: [[鍵, 番号]] }
export const CONVERSATION_QUIZ_DOMAIN = 'conversation'
export const CONVERSATION_GRADES = Object.freeze(['best', 'okay', 'miss'])

const GRADES = new Set(CONVERSATION_GRADES)
const ANSWER = /^(?:best|(?:okay|miss)[2-4]?|unknown|[acd])$/
const KINDS = new Set(['scene', 'side', 'topic', 'visit', 'walk', 'practice'])
/** 気持ちの選択の回数。 */
export const CONVERSATION_PICKS = Object.freeze({ scene: 1, side: 3, topic: 0, visit: 0, walk: 0, practice: 0 })
/** 会話の終わりに、次の会話へのつなぎを選ぶもの。 */
export const CONVERSATION_LINKED = Object.freeze(new Set(['scene', 'side', 'topic']))
export const CONVERSATION_LEVELS = Object.freeze(['junior', 'senior', 'both'])
export const CONVERSATION_RECENT = 12
export const CONVERSATION_TRAIL = 300
const STAYS = ['first', 'second']
const EPISODE = /^[js]\d-[a-z]+$/
const SIDE = /^[js]-[a-z]+$/
const HEART = /^[js](?:\d-[a-z]+(?::f)?|-[a-z]+-[0-2])$/
const TURN = /^[js]\d-\d{2}$/
const TOPIC = /^[js]t(?:-[a-z]+)+$/
const TALK = /^(?:[js]\d-[a-z]+:(?:f|[acd]?\d{1,2})|[js]t(?:-[a-z]+)+:\d)$/
const SEEN = /^[js](?:\d|t)?(?:-[a-z]+)+$/
const ITEM_ID = { turn: TURN, again: TURN, talk: TALK, retry: TALK }
const PERSON = /^[a-z]+$/
const MAX_ITEMS = 60

const record = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {})
const list = (value) => (Array.isArray(value) ? value : [])
const count = (value) => (Number.isSafeInteger(value) && value > 0 ? Math.min(value, 9999) : 0)
const isPick = (value) => value === 0 || value === 1 || value === 2
const entries = (value, key, keep) => Object.fromEntries(Object.entries(record(value)).filter(([id, item]) => key.test(id) && keep(item)))

export const emptyConversationStay = () => ({ done: {}, order: [], seen: {}, queue: [], met: {}, last: {}, reviewed: {}, since: 0, hearts: {}, visits: {} })

export const emptyConversationStory = () => ({
  level: null,
  stays: { first: emptyConversationStay(), second: emptyConversationStay() },
  session: null,
  recent: [],
  trail: [],
})

function normalizeStay(value) {
  const stay = record(value)
  const done = entries(stay.done, EPISODE, (grade) => GRADES.has(grade))
  const order = [...new Set(list(stay.order).filter((id) => done[id]))]
  const hearts = Object.fromEntries(Object.entries(record(stay.hearts))
    .map(([key, picks]) => [key, [...new Set(list(picks).filter(isPick))]])
    .filter(([key, picks]) => HEART.test(key) && picks.length))
  // 回数を数えていなかった版の記録は、終えたものを1回と数える。
  const once = [...Object.keys(done), ...Object.keys(hearts).filter((key) => key.endsWith('-2')).map((key) => key.slice(0, -2))]
  return {
    done,
    order: [...order, ...Object.keys(done).filter((id) => !order.includes(id))],
    seen: { ...Object.fromEntries(once.map((id) => [id, 1])), ...entries(stay.seen, SEEN, (times) => count(times) > 0) },
    queue: [...new Set(list(stay.queue).filter((id) => typeof id === 'string' && TURN.test(id)))],
    met: entries(stay.met, PERSON, (times) => count(times) > 0),
    last: entries(stay.last, PERSON, (grade) => GRADES.has(grade)),
    reviewed: entries(stay.reviewed, TURN, (times) => count(times) > 0),
    since: count(stay.since),
    hearts,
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
  if (session.kind === 'topic' && !TOPIC.test(session.topic ?? '')) return null
  if ((session.kind === 'visit' || session.kind === 'topic') && !PERSON.test(session.person ?? '')) return null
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
  // つなぎは、気持ちの選択のあとに続く。
  const asked = CONVERSATION_LINKED.has(session.kind) && answers.length === items.length && picks.length === CONVERSATION_PICKS[session.kind]
  const link = asked && isPick(session.link) ? session.link : null
  const steps = items.length + CONVERSATION_PICKS[session.kind] + (CONVERSATION_LINKED.has(session.kind) ? 1 : 0)
  return {
    kind: session.kind,
    stay: session.stay,
    episode: session.kind === 'scene' ? session.episode : null,
    side: session.kind === 'side' ? session.side : null,
    topic: session.kind === 'topic' ? session.topic : null,
    person: session.kind === 'visit' || session.kind === 'topic' ? session.person : null,
    times: count(session.times),
    before: GRADES.has(session.before) ? session.before : null,
    by: ['move', 'topic', 'part'].includes(session.by) ? session.by : null,
    taken: list(session.taken).filter((key) => ['a', 'c', 'd'].includes(key)),
    seed: count(session.seed),
    items,
    answers,
    picks,
    link,
    cursor: Math.min(count(session.cursor), answers.length + picks.length, steps - 1),
  }
}

const TRAIL_ID = { scene: EPISODE, side: SIDE, topic: TOPIC, visit: PERSON, walk: /^$/ }

function normalizeTrail(value) {
  return list(value).flatMap((item) => {
    const row = record(item)
    if (!Object.hasOwn(TRAIL_ID, row.kind ?? '') || !TRAIL_ID[row.kind].test(row.id ?? '')) return []
    const ids = (rows, ...shapes) => [...new Set(list(rows).filter((id) => typeof id === 'string' && shapes.some((shape) => shape.test(id))))]
    return [{
      kind: row.kind,
      id: row.id ?? '',
      person: PERSON.test(row.person ?? '') ? row.person : null,
      said: list(row.said)
        .filter((said) => Array.isArray(said) && said.every((part) => typeof part === 'string')
          && Object.hasOwn(ITEM_ID, said[0] ?? '') && ITEM_ID[said[0]].test(said[1] ?? '') && ANSWER.test(said[2] ?? ''))
        .map(([type, id, answer]) => [type, id, answer]),
      used: ids(row.used, TURN),
      best: count(row.best),
      okay: count(row.okay),
      miss: count(row.miss),
      again: ids(row.again, TURN, TALK),
      picks: list(row.picks).filter((pick) => Array.isArray(pick) && HEART.test(pick[0]) && isPick(pick[1])).map(([key, pick]) => [key, pick]),
    }]
  }).slice(-CONVERSATION_TRAIL)
}

/** 前の版（滞在を選んでいた）の記録は、会話をしたことのある範囲を選んだことにする。 */
function normalizeLevel(value, stays) {
  if (CONVERSATION_LEVELS.includes(value)) return value
  const used = STAYS.filter((id) => stays[id].order.length || Object.keys(stays[id].seen).length)
  return used.length === 2 ? 'both' : used.length ? { first: 'junior', second: 'senior' }[used[0]] : null
}

/** 端末の保存・進捗コード・クラウドから読んだ記録を、形の正しいものだけにそろえる。 */
export function normalizeConversationStory(value) {
  const story = record(value)
  const stays = { first: normalizeStay(story.stays?.first), second: normalizeStay(story.stays?.second) }
  return {
    level: normalizeLevel(story.level, stays),
    stays,
    session: normalizeSession(story.session),
    recent: [...new Set(list(story.recent).filter((id) => typeof id === 'string' && SEEN.test(id)))].slice(0, CONVERSATION_RECENT),
    trail: normalizeTrail(story.trail),
  }
}
