// 会話表現の教材の進み方の決まり（データは src/data/conversation/、記録の形は conversationStoryState.js）。
//
// 筋も滞在日もなく、選んだ範囲（高校受験・大学受験・両方）のどの場面へも、最初から行ける。
// 会話が終わると、そこにいる人が「このあと、どうするの？」とたずねる。英語のせりふ3つから選んだ答えで、次の会話へつながる
//（場所を移る・同じ人と話題を変える・別れて別の人に会う。つなぎの言葉は links.js、話題の会話は topics-*.js）。
// 次に出すのは、近ごろしていない、した回数の少ない会話なので、「ここで終わる」を押すまで、いくらでも続く。
//
// 選んだ言い方の程度（ぴったり・惜しい・ちがう）で、相手の返事・場面の終わり方・さそい・復習の順が変わる。
// どの選び方でも、相手が正しい言い方へ話をつないでくれるので、場面の表現を全部通る。
//
// 場面の終わりには、気持ちを選ぶひとこと（moment）がある。3つともこの場面で正しい英語で、選んだ気持ちで仲（bonds）が深まる。
// 仲が深まると、会話の続き（close）とさそいが増える。仲の深さで、行ける場面を閉じることはない。
// 仲の深さは画面に出さず、そう言われた相手がどう思ったか（thought）を見せる。
// 場面の途中には、選んだ答えで話が分かれる問い（fork。talks.js）がある。正しい答えが2〜3つあり、どれを選ぶかで、
// 続く会話・仲・さそわれる行き先が変わる。まちがえると相手がたずね直し、正しい答えから選び直す。
// 同じ場面をくり返すときは、前に選んだ道を外して、別の道へ進む。
//
// 惜しい・ちがう・わからないだった問題は、別の人に会いに行く途中や、人に会いに行ったときに、別の会話でもう一度出る。
import {
  CONVERSATION_EPISODES,
  CONVERSATION_TOPICS,
  CONVERSATION_TURNS,
  conversationEpisode,
  conversationExpression,
  conversationFork,
  conversationStay,
  conversationTalk,
  conversationTopic,
  conversationTurn,
} from '../data/conversation/index.js'
import { CONVERSATION_PEOPLE } from '../data/conversation/people.js'
import { CONVERSATION_FUNCTIONS } from '../data/conversation/functions.js'
import { CONVERSATION_SIDES, conversationSide } from '../data/conversation/sides.js'
import { CONVERSATION_NOT_VISITED } from '../data/conversation/stays.js'
import { inTone, speaksCasually, talkedToCasually } from '../data/conversation/build-topic.js'
import {
  CONVERSATION_ASKS,
  CONVERSATION_ENTERS,
  CONVERSATION_INVITED_ENTERS,
  CONVERSATION_PARTINGS,
  CONVERSATION_QUESTIONS,
  CONVERSATION_SEND_OFFS,
  CONVERSATION_TOPIC_ASKS,
  CONVERSATION_TOPIC_LEADS,
  CONVERSATION_TRIP_ASKS,
} from '../data/conversation/links.js'
import { conversationGreeting, conversationParting, conversationRemark, conversationUnknownThought } from '../data/conversation/greetings.js'
import { CONVERSATION_LINKED, CONVERSATION_PICKS, CONVERSATION_RECENT, CONVERSATION_TRAIL, emptyConversationStay, emptyConversationStory } from './conversationStoryState.js'

export const DETOUR_LIMIT = 2 // 次の場面へ行く途中にはさむ復習の数
export const VISIT_LIMIT = 4 // 1回会いに行ったときに話す数
export const WALK_LIMIT = 5 // 町を歩いて出会う数
export const VISIT_BOND_LIMIT = 3 // 会いに行って深まる仲は、1人につきここまで
export const KNOWN_TIMES = 3 // 大学受験の場面で、高校受験の場面からの知り合いを、もう何回会ったことにして話すか（回数を言うあいさつは出ない）
export const INVITE_BOND = 4 // さそう人との仲がここまで深まると、ぴったりで終えていなくてもさそってくれる

const GRADE_POINT = { best: 2, okay: 1, miss: 0, unknown: 0 }
const GRADE_RANK = { best: 2, okay: 1, miss: 0 }

/** 選んだ答えの程度。同じ程度の2つ目の選択肢（miss2）も同じ程度、分かれ道の正しい答え（a・c・d）はぴったり。 */
export const answerGrade = (answer) => (/^[acd]$/.test(answer) ? 'best' : answer.replace(/\d$/, ''))

const routesOf = (fork) => fork.choices.filter((choice) => choice.route)

const isStranger = (person) => CONVERSATION_PEOPLE[person]?.kind === 'stranger'
const isPerson = (person) => person !== 'you' && person !== 'scene' && !isStranger(person)
const speakersOf = (episode) => [...new Set([
  ...episode.turns.flatMap((turn) => turn.cue.map((line) => line.who)),
  episode.end.best.who,
])].filter(isPerson)
const againSpeaker = (turn) => turn.again.cue.at(-1).who

// 高校受験の場面で知り合う人。大学受験の場面では、最初から知り合いとして話す。
const FIRST_STAY_PEOPLE = new Set(CONVERSATION_EPISODES.filter((episode) => episode.stage === 'junior').flatMap(speakersOf))

// ── 範囲（高校受験・大学受験・両方） ─────────────────────

const LEVEL_STAYS = { junior: ['first'], senior: ['second'], both: ['first', 'second'] }
export const levelOf = (story) => story.level ?? 'both'
export const levelStays = (level) => LEVEL_STAYS[level]
const stayOf = (id) => (id.startsWith('s') ? 'second' : 'first')
const inLevel = (level, id) => LEVEL_STAYS[level].includes(stayOf(id))

/** つなぐ会話の全部。場面と、気持ちだけを選ぶ場面。 */
export const levelScenes = (level) => [
  ...CONVERSATION_EPISODES.map((episode) => ({ kind: 'scene', id: episode.id })),
  ...CONVERSATION_SIDES.map((side) => ({ kind: 'side', id: side.id })),
].filter(({ id }) => inLevel(level, id))
export const levelTopics = (level) => CONVERSATION_TOPICS.filter((topic) => inLevel(level, topic.id))

const larger = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((key) => [key, Math.max(a[key] ?? 0, b[key] ?? 0)]))

/** 選んだ範囲の記録を、1つにまとめて見る。 */
export function levelRecord(story, level = levelOf(story)) {
  const [one, two] = LEVEL_STAYS[level].map((id) => story.stays[id])
  if (!two) return one
  return {
    done: { ...one.done, ...two.done },
    order: [...one.order, ...two.order],
    seen: { ...one.seen, ...two.seen },
    queue: [...one.queue, ...two.queue],
    met: larger(one.met, two.met),
    last: { ...one.last, ...two.last },
    reviewed: { ...one.reviewed, ...two.reviewed },
    since: Math.min(one.since, two.since),
    hearts: { ...one.hearts, ...two.hearts },
    visits: larger(one.visits, two.visits),
  }
}

// ── 仲と、相手の気持ち ───────────────────────────

/** 気持ちの選択1つ（場面の終わりのひとことか、気持ちだけを選ぶ場面の1段）。 */
function heartStep(key) {
  if (key.endsWith(':f')) {
    const fork = conversationTalk(key)
    return fork && { partner: partnerOf(fork.cue), says: routesOf(fork) }
  }
  const [stage, name, at] = key.split('-')
  return at === undefined ? conversationEpisode(key)?.moment ?? null : conversationSide(`${stage}-${name}`)?.steps[at] ?? null
}

/** 仲の深さ。初めて選んだ言い方ごとに深まり、会いに行っても深まる。減ることはない。 */
export function bondsOf(stay) {
  const bonds = Object.fromEntries(Object.entries(stay.visits).map(([person, times]) => [person, Math.min(times, VISIT_BOND_LIMIT)]))
  for (const [key, picks] of Object.entries(stay.hearts)) {
    const step = heartStep(key)
    for (const pick of step ? picks : []) {
      for (const [bond, depth] of Object.entries(step.says[pick]?.bonds ?? {})) bonds[bond] = (bonds[bond] ?? 0) + depth
    }
  }
  return bonds
}

/** その人が、いちばん最近の気持ちの選択をどう思ったか。 */
export function latestThought(stay, person) {
  for (const [key, picks] of Object.entries(stay.hearts).reverse()) {
    const step = heartStep(key)
    if (step?.partner === person && step.says[picks.at(-1)]) return step.says[picks.at(-1)].thought
  }
  return null
}

/** 全部のさそい。route があるものは、分かれ道でその答えを選ぶと、別れのときにさそわれる。 */
export const stayInvites = (stayId) => {
  const { invites, stage } = conversationStay(stayId)
  return [
    ...CONVERSATION_EPISODES.filter((episode) => episode.stage === stage).flatMap(({ id }) => {
      const fork = conversationFork(id)
      return fork ? routesOf(fork).flatMap(({ invite }, route) => (invite ? [{ from: id, to: invite.to, at: 'end', lead: null, line: invite.line, route }] : [])) : []
    }),
    ...invites,
  ]
}

/**
 * 場面の終わりに相手が言うさそい（1つまで）。選んだ道のさそいを先に、なければ、
 * ぴったりの言い方で終えたか、さそう人との仲が深いときのさそい。近ごろ行った所へはさそわない。
 */
export function spokenInvite(current, story) {
  if (current.kind !== 'scene' || current.answers.length < current.items.length) return null
  const invites = stayInvites(stayOf(current.episode)).filter((invite) => invite.from === current.episode && !story.recent.includes(invite.to))
  const routes = new Map(chosenRoutes(current))
  const pleased = (invite, picks) => sessionGrade(current) === 'best'
    || (bondsOf(recordScene(levelRecord(story, 'both'), { ...current, picks }))[invite.line.who] ?? 0) >= INVITE_BOND
  return invites.find((invite) => invite.route !== undefined && routes.get(`${current.episode}:f`) === invite.route)
    ?? invites.find((invite) => invite.route === undefined && invite.at === 'end' && pleased(invite, []))
    ?? (current.picks.length ? invites.find((invite) => invite.route === undefined && invite.at === 'last' && pleased(invite, current.picks)) : null)
    ?? null
}

// ── 会った人・表現 ───────────────────────────

export const learnedTurns = (stay) => CONVERSATION_TURNS.filter((turn) => stay.done[turn.episode])

export const learnedExpressionIds = (stay) => new Set(learnedTurns(stay).flatMap((turn) => turn.expressions))

/** 表現ごとの進み：言い直しを待つ問題のない表現は学んだ、待つ問題のある表現は復習中。 */
export function expressionProgress(stays) {
  const learned = new Set(stays.flatMap((stay) => [...learnedExpressionIds(stay)]))
  const waiting = new Set(stays.flatMap((stay) => stay.queue).flatMap((id) => conversationTurn(id)?.expressions ?? []))
  return { completedIds: [...learned].filter((id) => !waiting.has(id)), reviewingIds: [...learned].filter((id) => waiting.has(id)) }
}

export const peopleMet = (stay) => Object.keys(stay.met).filter(isPerson)

const knows = (level, record, person) => Boolean(record.met[person]) || (level !== 'junior' && FIRST_STAY_PEOPLE.has(person))

// ── 復習 ─────────────────────────────────

/** その人・その場面で、いま復習に出せる問題（相手を知っているものだけ）。必要な順に並べる。 */
export function reviewTurns(story, { person = null } = {}) {
  const level = levelOf(story)
  const stay = levelRecord(story)
  const waiting = new Map(stay.queue.map((id, index) => [id, index]))
  const order = new Map(stay.order.map((id, index) => [id, index]))
  const rank = (turn) => (waiting.has(turn.id) ? waiting.get(turn.id) : 1000 + (stay.reviewed[turn.id] ?? 0) * 1000 + order.get(turn.episode))
  return learnedTurns(stay)
    .filter((turn) => {
      const speaker = againSpeaker(turn)
      return person ? speaker === person : isStranger(speaker) || knows(level, stay, speaker)
    })
    .sort((a, b) => rank(a) - rank(b))
}

/** 会いに行ける人。もう一度話したい問題を持つ人を先に出す。 */
export function visitablePeople(story) {
  const level = levelOf(story)
  const stay = levelRecord(story)
  const excluded = new Set(LEVEL_STAYS[level].flatMap((id) => CONVERSATION_NOT_VISITED[id]))
  const waiting = new Set(stay.queue)
  const ready = reviewTurns(story)
  return Object.keys(CONVERSATION_PEOPLE)
    .filter((person) => isPerson(person) && !excluded.has(person) && knows(level, stay, person))
    .map((person) => {
      const turns = ready.filter((turn) => againSpeaker(turn) === person)
      return { person, count: turns.length, waiting: turns.filter((turn) => waiting.has(turn.id)).length }
    })
    .filter((item) => item.count > 0)
    .sort((a, b) => b.waiting - a.waiting)
}

const again = (turn) => ({ type: 'again', id: turn.id })

/** 別の人に会いに行く途中の復習。まちがいがあれば先に、なければ2場面ごとに1つ。 */
export function detourFor(story) {
  const stay = levelRecord(story)
  const waiting = new Set(stay.queue)
  const ready = reviewTurns(story)
  const missed = ready.filter((turn) => waiting.has(turn.id)).slice(0, DETOUR_LIMIT)
  if (missed.length) return missed.map(again)
  return stay.since >= 2 ? ready.slice(0, 1).map(again) : []
}

// ── 会話を始める ─────────────────────────────

const session = (kind, stayId, items, extra = {}) => ({
  kind, stay: stayId, episode: null, side: null, topic: null, person: null, times: 0, before: null, by: null, taken: [], seed: 1, items, answers: [], picks: [], link: null, cursor: 0, ...extra,
})

const timesMet = (level, record, person) => Math.max(record.met[person] ?? 0, level !== 'junior' && FIRST_STAY_PEOPLE.has(person) ? KNOWN_TIMES : 0)

/**
 * 場面を始める。by は、どのつなぎから来たか。場所を移ってすぐの場面には、途中の復習をはさまない。
 * 前に終えた場面をもう一度するときも復習をはさまず、分かれ道は、前に選んだ道を外す。
 */
export function startScene(story, id, { seed = 1, by = null } = {}) {
  const stayId = stayOf(id)
  const stay = story.stays[stayId]
  const greeter = conversationStay(stayId).greets[id]
  const fork = conversationFork(id)
  const taken = fork ? (stay.hearts[fork.id] ?? []).map((route) => routesOf(fork)[route]?.key).filter(Boolean) : []
  return session('scene', stayId, [...(stay.done[id] || by === 'move' ? [] : detourFor(story)), ...conversationEpisode(id).items], {
    episode: id,
    times: greeter ? timesMet(stayId === 'second' ? 'senior' : 'junior', levelRecord(story, 'both'), greeter) + 1 : 0,
    // 全部の道を通ったら、また全部から選ぶ。
    taken: fork && taken.length < routesOf(fork).length ? taken : [],
    by,
    seed,
  })
}

/** 人と親しくなる場面を始める。気持ちの選択だけが続く。 */
export const startSide = (id, { seed = 1, by = null } = {}) => session('side', stayOf(id), [], { side: id, by, seed })

/** その話題を話せる人。名前のある人のうち、話題の中身と合わない人を除く。 */
export const topicPeople = (topic) => TOPIC_PEOPLE.filter((person) => !topic.not.includes(person))
const TOPIC_PEOPLE = ['leo', 'emma', 'grace', 'olsen', 'hill', 'reed']

/** 同じ場所で、話題を変える。 */
export function startTopic(id, person, { seed = 1, by = null } = {}) {
  const topic = conversationTopic(id)
  return session('topic', stayOf(id), topic.talks.map((talk) => ({ type: 'talk', id: talk.id })), { topic: id, person, by, seed })
}

/** 人に会いに行く。回数に合うあいさつと、前に会ったときの出来に合う一言から始まる。 */
export function startVisit(story, person, { seed = 1 } = {}) {
  const items = reviewTurns(story, { person }).slice(0, VISIT_LIMIT).map(again)
  if (!items.length) return null
  const record = levelRecord(story)
  return session('visit', stayOf(items[0].id), items, { person, times: timesMet(levelOf(story), record, person) + 1, before: record.last[person] ?? null, seed })
}

/** 町を歩く。だれと会うかは、復習が必要な順で決まる。 */
export function startWalk(story, { seed = 1 } = {}) {
  const items = reviewTurns(story).slice(0, WALK_LIMIT).map(again)
  return items.length ? session('walk', stayOf(items[0].id), items, { seed }) : null
}

/** 会話を1つ始める（場面・気持ちだけを選ぶ場面・話題）。 */
export function startTalk(story, { kind, id, person = null }, options = {}) {
  if (kind === 'side') return startSide(id, options)
  if (kind === 'topic') return startTopic(id, person ?? topicPeople(conversationTopic(id))[(options.seed ?? 1) % topicPeople(conversationTopic(id)).length], options)
  return startScene(story, id, options)
}

const seenOf = (record, id) => record.seen[id] ?? 0

/** 次に出す順。近ごろしたものを除き、した回数の少ないもの、言い直しを待つ場面、の順。同じなら seed で混ぜる。 */
function nextFirst(story, items, seed) {
  const record = levelRecord(story, 'both')
  const waiting = new Set(record.queue.map((id) => conversationTurn(id)?.episode))
  const random = seeded(`next:${seed}`)
  const fresh = items.filter(({ id }) => !story.recent.includes(id))
  return (fresh.length ? fresh : items)
    .map((item) => ({ item, rank: seenOf(record, item.id) * 2 - (waiting.has(item.id) ? 1 : 0) + random() * 0.9 }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item)
}

/** 最初の会話。まだしていない、すぐに出かけられる場面から始める。 */
export function startAnywhere(story, { seed = 1 } = {}) {
  const [first] = nextFirst(story, levelScenes(levelOf(story)).filter(({ id }) => CONVERSATION_ENTERS[id][0] === 'go'), seed)
  return startTalk(story, first, { seed })
}

/** 一覧で選んだ問題だけを練習する。 */
export function startPractice(turnIds, { seed = 1 } = {}) {
  const items = [...new Set(turnIds)].flatMap((id) => (conversationTurn(id) ? [{ type: 'turn', id }] : conversationTalk(id) ? [{ type: 'talk', id }] : []))
  return items.length ? session('practice', stayOf(items[0].id), items, { seed }) : null
}

// ── 答える ────────────────────────────────

/** 話題の会話の問いを、話す相手に合わせる（だれのせりふか、和訳の口調）。 */
function topicTurn(talk, person) {
  const topic = conversationTopic(talk.topic)
  const partner = person && !topic.not.includes(person) ? person : topicPeople(topic)[0]
  const [theirs, mine] = [speaksCasually(partner), talkedToCasually(partner)]
  return {
    ...talk,
    cue: talk.cue.map((line) => ({ ...line, who: line.who === 'p' ? partner : line.who, ja: inTone(line.ja, line.who === 'you' ? mine : theirs) })),
    choices: talk.choices.map((choice) => ({ ...choice, ja: inTone(choice.ja, mine), reply: { ...choice.reply, ja: inTone(choice.reply.ja, theirs) } })),
  }
}

/** 分かれ道でまちがえたあとの選び直しは、せりふをくり返さず、正しい答えだけを並べる。 */
const contentOf = (item, current) => {
  if (item.type === 'talk' || item.type === 'retry') {
    const talk = conversationTalk(item.id)
    const turn = talk.topic ? topicTurn(talk, current.person) : talk
    // くり返すときは、前に選んだ道を外す。選択肢が3つ（選び直しは2つ）に足りなくなるなら、外さない。
    const all = item.type === 'retry' ? routesOf(turn) : turn.choices
    const left = turn.routes && current.kind === 'scene' ? all.filter((choice) => !current.taken.includes(choice.key)) : all
    return { turn, setup: null, cue: turn.cue, goal: turn.goal, choices: left.length >= (item.type === 'retry' ? 2 : 3) && left.some((choice) => choice.grade === 'best') ? left : all }
  }
  const turn = conversationTurn(item.id)
  return item.type === 'again' ? { turn, ...turn.again } : { turn, setup: null, cue: turn.cue, goal: turn.goal, choices: turn.choices }
}

function seeded(text) {
  let h = 2166136261
  for (const ch of String(text)) {
    h ^= ch.codePointAt(0)
    h = Math.imul(h, 16777619)
  }
  return () => {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5
    return ((h >>> 0) % 100000) / 100000
  }
}

/** 選択肢の並び。会話ごとに混ぜ、同じ会話の中では変わらない。 */
export function shownChoices(current, index) {
  const item = current.items[index]
  const choices = [...contentOf(item, current).choices]
  const random = seeded(`${current.seed}:${item.type}:${item.id}`)
  for (let i = choices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[choices[i], choices[j]] = [choices[j], choices[i]]
  }
  return choices
}

/** 保存していた会話の問いと、選んだ答えが、今の教材に全部あるか（教材が変わって消えたものがあれば、続きからは始められない）。 */
export const sessionPlayable = (current) => current.items.every(({ type, id }, index) => (
  (type === 'talk' || type === 'retry' ? conversationTalk(id) : conversationTurn(id))
    && (index >= current.answers.length || current.answers[index] === 'unknown' || contentOf(current.items[index], current).choices.some((choice) => choice.key === current.answers[index]))
))
  && (current.kind !== 'scene' || Boolean(conversationEpisode(current.episode)))
  && (current.kind !== 'side' || Boolean(conversationSide(current.side)))
  && (current.kind !== 'topic' || (Boolean(conversationTopic(current.topic)) && Boolean(CONVERSATION_PEOPLE[current.person])))

/** 場面で答える問いの数（どの道を選んでも同じ）。 */
export function episodeQuestions(episode) {
  const fork = conversationFork(episode.id)
  return episode.items.length + (fork ? Object.values(fork.routes)[0].length : 0)
}

/** 問いの数。分かれ道を選ぶ前は、これから続く道の数も入れる。 */
export function sessionQuestions(current) {
  const last = current.items.findLastIndex((item) => (item.type === 'talk' || item.type === 'retry') && conversationTalk(item.id).routes)
  const chosen = last < 0 || current.kind === 'practice' || routesOf(conversationTalk(current.items[last].id)).some((choice) => choice.key === current.answers[last])
  return current.items.length + (chosen ? 0 : Object.values(conversationTalk(current.items[last].id).routes)[0].length)
}

/** 会話の段の数：問題のあとに、気持ちの選択、次の会話へのつなぎが続く。 */
export const sessionLength = (current) => sessionQuestions(current) + CONVERSATION_PICKS[current.kind] + (CONVERSATION_LINKED.has(current.kind) ? 1 : 0)

/** いま、次の会話へのつなぎを見ているか。 */
export const sessionLinking = (current) => CONVERSATION_LINKED.has(current.kind) && current.cursor === current.items.length + CONVERSATION_PICKS[current.kind]

/** いま気持ちの選択を見ているときは、その何番目か。問題を見ているときは -1。 */
export const pickIndex = (current) => (current.cursor < current.items.length || sessionLinking(current) ? -1 : current.cursor - current.items.length)

/** 会話の中の気持ちの選択（index 番目）。 */
export const sessionStep = (current, index) => (
  current.kind === 'side' ? conversationSide(current.side).steps[index] : conversationEpisode(current.episode).moment
)

/**
 * いまの問題に答える（選択肢の key か unknown）。答えたあとは変えない。
 * 分かれ道では、選んだ道の問いをすぐあとに入れる。まちがい・わからないなら、選び直しを入れる。
 */
export function answerSession(current, answer) {
  if (current.cursor >= current.items.length || current.answers.length > current.cursor) return current
  const item = current.items[current.cursor]
  const { turn, choices } = contentOf(item, current)
  if (answer === 'unknown' ? item.type === 'retry' : !choices.some((choice) => choice.key === answer)) return current
  const next = { ...current, answers: [...current.answers, answer] }
  if (!turn.routes || current.kind === 'practice') return next
  return { ...next, items: current.items.toSpliced(current.cursor + 1, 0, ...(turn.routes[answer] ?? [{ type: 'retry', id: item.id }])) }
}

/** いまの気持ちの選択で、言い方を選ぶ（0〜2）。選んだあとは変えない。 */
export function pickSession(current, pick) {
  const index = pickIndex(current)
  if (index < 0 || current.picks.length > index || !sessionStep(current, index).says[pick]) return current
  return { ...current, picks: [...current.picks, pick] }
}

/** 次の会話へのつなぎを選ぶ（0〜2）。選んだあとは変えない。 */
export const linkSession = (current, link) => (sessionLinking(current) && current.link === null && [0, 1, 2].includes(link) ? { ...current, link } : current)

export const sessionAnswered = (current) => {
  if (sessionLinking(current)) return current.link !== null
  const index = pickIndex(current)
  return index < 0 ? current.answers.length > current.cursor : current.picks.length > index
}

/** 次へ。最後まで終えていれば、そのまま返す。 */
export const advanceSession = (current) => (
  sessionAnswered(current) && current.cursor + 1 < sessionLength(current)
    ? { ...current, cursor: current.cursor + 1 }
    : current
)

export const sessionComplete = (current) => sessionAnswered(current) && current.cursor === sessionLength(current) - 1

/** 場面や会話の出来。答えの点の割合で、ぴったり・惜しい・ちがう の3段に分ける。 */
export function gradeOf(answers) {
  if (!answers.length) return 'okay'
  const share = answers.reduce((sum, answer) => sum + GRADE_POINT[answerGrade(answer)], 0) / (answers.length * 2)
  return share >= 0.85 ? 'best' : share >= 0.5 ? 'okay' : 'miss'
}

const answersOf = (current, types) => current.answers.filter((_, index) => types.includes(current.items[index].type))

export const sessionGrade = (current) => gradeOf(answersOf(current, current.kind === 'visit' || current.kind === 'walk' ? ['again'] : ['turn', 'talk']))

// ── 会話の並び ───────────────────────────────

const speech = (key, who, line) => ({ key, type: who === 'you' ? 'mine' : 'line', who, en: line.en, ja: line.ja })
const narration = (key, ja) => ({ key, type: 'scene', ja })

const cueBlocks = (key, cue) => cue.map((line, index) => (
  line.who === 'scene' ? narration(`${key}-c${index}`, line.ja) : speech(`${key}-c${index}`, line.who, line)
))

/** 助け舟：「わからない」を選んだとき、相手が言い方を教えてくれる。 */
const helpLine = (best, partner) => {
  const en = `Take your time. You can say, “${best.en.replaceAll('“', '‘').replaceAll('”', '’')}”`
  const ja = best.ja.replaceAll('「', '『').replaceAll('」', '』')
  return CONVERSATION_PEOPLE[partner].plain
    ? { en, ja: `ゆっくりでいいよ。「${ja}」って言えばいいよ。` }
    : { en, ja: `ゆっくりで大丈夫ですよ。「${ja}」と言えば伝わります。` }
}

const partnerOf = (cue) => cue.findLast((line) => line.who !== 'you' && line.who !== 'scene').who

function answerBlocks(key, item, content, answer) {
  const choice = Object.fromEntries(content.choices.map((row) => [row.key, row]))
  const partner = partnerOf(content.cue)
  if (item.type === 'talk' || item.type === 'retry') {
    if (answer !== 'unknown') return [speech(`${key}-me`, 'you', choice[answer]), speech(`${key}-re`, partner, choice[answer].reply)]
    const best = content.choices.find((row) => row.grade === 'best')
    const help = speech(`${key}-help`, partner, helpLine(best, partner))
    return best.route ? [help] : [help, speech(`${key}-me2`, 'you', best), speech(`${key}-re2`, partner, best.reply)]
  }
  if (item.type === 'again') {
    if (answer !== 'unknown') return [speech(`${key}-me`, 'you', choice[answer])]
    return [speech(`${key}-help`, partner, helpLine(choice.best, partner)), speech(`${key}-me2`, 'you', choice.best)]
  }
  if (answer === 'best' || answer === 'okay') {
    return [speech(`${key}-me`, 'you', choice[answer]), speech(`${key}-re`, partner, choice[answer].reply)]
  }
  return [
    ...(answer !== 'unknown'
      ? [speech(`${key}-me`, 'you', choice[answer]), speech(`${key}-re`, partner, choice[answer].reply)]
      : [speech(`${key}-help`, partner, helpLine(choice.best, partner))]),
    speech(`${key}-me2`, 'you', choice.best),
    speech(`${key}-re2`, partner, choice.best.reply),
  ]
}

const inviteBlocks = (invite, at) => (invite?.at === at ? [
  ...(invite.lead ? [narration(`lead-${invite.to}`, invite.lead)] : []),
  speech(`invite-${invite.to}`, invite.line.who, invite.line),
] : [])

const stepBlocks = (current, index) => {
  const step = sessionStep(current, index)
  const said = step.says[current.picks[index]]
  return [
    ...cueBlocks(`m${index}`, step.cue),
    ...(said
      ? [{ ...speech(`m${index}-me`, 'you', said), tone: 'best', pick: index }, speech(`m${index}-re`, step.partner, said.reply), { key: `p${index}`, type: 'picked', index }]
      : []),
  ]
}

// ── 次の会話へのつなぎ ─────────────────────────

const castOf = ({ kind, id }) => (kind === 'side' ? speakersOfSide(conversationSide(id)) : speakersOf(conversationEpisode(id)))
const spoken = ([en, polite, casual], mine) => ({ en, ja: mine ? casual : polite })

/**
 * 会話の終わりに、だれが何とたずね、どの3つから答えるか。会話を始める前の記録（story）と、この会話の答えから決まるので、
 * 読み直しても変わらない。
 *   0 … 場所を移る（さそわれた所があれば、そこへ）、1 … 同じ人と話題を変える、2 … 別れて、別の人に会う
 */
export function linkOf(current, story) {
  const level = levelOf(story)
  const here = current.episode ?? current.side ?? current.topic
  const seed = `${current.seed}:${here}:${current.answers.join()}:${current.picks.join()}`
  const random = seeded(seed)
  random()
  const one = (rows) => rows[Math.floor(random() * rows.length)]
  const invite = spokenInvite(current, story)
  const trips = conversationStay(current.stay).trips
  const onTrip = invite && trips.includes(here) && trips.includes(invite.to)
  const [asker, question, scene] = current.kind === 'topic'
    ? [current.person, CONVERSATION_TOPIC_ASKS[current.seed % CONVERSATION_TOPIC_ASKS.length], '話が一段落した。']
    : (onTrip ? CONVERSATION_TRIP_ASKS[here] : null) ?? CONVERSATION_ASKS[here]
  const [theirs, mine] = [speaksCasually(asker), talkedToCasually(asker)]
  const replyOf = (row) => ({ en: row.en, ja: theirs ? row.casual : row.polite })

  // いまの相手が出る場面へは、「行ってくる」と言って移れないので、さそわれたときだけ行く。
  const away = levelScenes(level).filter((item) => item.id !== here && !castOf(item).includes(asker))
  const places = nextFirst(story, away, seed)
  const move = invite ? { kind: 'scene', id: invite.to } : places[0]
  const [how, ...enter] = CONVERSATION_ENTERS[move.id]
  const going = invite || how === 'go'
  const together = invite && castOf(move).includes(asker)
  const topics = levelTopics(level).filter((topic) => topic.id !== here && !topic.not.includes(asker)).map((topic) => ({ kind: 'topic', id: topic.id }))
  const topic = nextFirst(story, topics, seed)[0]
  const part = places.find((item) => item.id !== move.id && CONVERSATION_ENTERS[item.id][0] === 'go')
  const lead = spoken(CONVERSATION_TOPIC_LEADS[question], mine)
  const opening = conversationTopic(topic.id).open
  const bye = one(CONVERSATION_PARTINGS[mine ? 'friend' : 'adult'])
  return {
    asker,
    scene,
    question: { en: CONVERSATION_QUESTIONS[question][0], ja: CONVERSATION_QUESTIONS[question][theirs ? 2 : 1] },
    answers: [
      {
        by: 'move', next: move, how: going ? 'go' : 'tell',
        ...spoken((invite && CONVERSATION_INVITED_ENTERS[move.id]) || enter, mine),
        reply: replyOf(one(CONVERSATION_SEND_OFFS[together ? 'with' : going ? 'go' : 'tell'])),
      },
      { by: 'topic', next: { ...topic, person: asker }, how: 'topic', en: `${lead.en} ${opening.en}`, ja: `${lead.ja}${inTone(opening.ja, mine)}`, reply: null },
      { by: 'part', next: part, how: 'part', en: bye.en, ja: bye.ja, reply: replyOf(bye.reply) },
    ],
  }
}

/** 選んだつなぎの先の会話を始める。story は、いまの会話を記録に入れたあとのもの。 */
export function startNext(story, answer, { seed = 1 } = {}) {
  return startTalk(story, answer.next, { seed, by: answer.by })
}

/**
 * 答え終えた会話を、続きの所まで進める。問いの間なら次の問いへ、つなぎを選んだら次の会話へ、別れたら（会いに行った・町を歩いた）別の会話へ。
 * 会話が終わったときは、終えた会話（ended）を返し、記録（story）に入れる。
 */
export function flowSession(story, current, { seed = 1 } = {}) {
  if (!sessionAnswered(current)) return { story: { ...story, session: current }, ended: null }
  if (!sessionComplete(current)) return { story: { ...story, session: advanceSession(current) }, ended: null }
  const after = finishSession(story, current)
  const session = sessionLinking(current)
    ? startNext(after, linkOf(current, story).answers[current.link], { seed })
    : startAnywhere(after, { seed })
  return { story: { ...after, session }, ended: current }
}

function linkBlocks(current, story) {
  if (!sessionLinking(current)) return []
  const { asker, scene, question, answers } = linkOf(current, story)
  const said = answers[current.link]
  return [
    narration('l-scene', scene),
    speech('l-ask', asker, question),
    ...(said ? [{ ...speech('l-me', 'you', said), tone: 'best', link: { said, others: answers.filter((row) => row !== said) } }, ...(said.reply ? [speech('l-re', asker, said.reply)] : [])] : []),
  ]
}

/** 場面の終わり：出来ごとの別れのせりふ → 気持ちを選ぶひとこと → さそい → 仲が深いときだけの続き。 */
function endingBlocks(current, story) {
  const { end, moment } = conversationEpisode(current.episode)
  const farewell = end[sessionGrade(current)]
  const picked = current.picks.length > 0
  const invite = spokenInvite(current, story)
  const close = picked && moment.close && (bondsOf(recordScene(levelRecord(story, 'both'), current))[moment.close.bond] ?? 0) >= moment.close.need ? moment.close : null
  return [
    ...(end.lead ? [narration('lead', end.lead)] : []),
    speech('end', farewell.who, farewell),
    ...inviteBlocks(invite, 'end'),
    narration('after', moment.after),
    ...stepBlocks(current, 0),
    ...(picked ? inviteBlocks(invite, 'last') : []),
    ...(close ? [narration('close', close.after), speech('close-line', close.line.who, close.line)] : []),
  ]
}

const callOf = (current, call) => (current.by === 'part' ? `別の日。${call}` : call)

function sideBlocks(current) {
  const side = conversationSide(current.side)
  return [
    narration('call', callOf(current, side.call)),
    ...side.steps.slice(0, current.cursor + 1).flatMap((_, index) => stepBlocks(current, index)),
    ...(current.picks.length === side.steps.length ? [narration('end', side.end)] : []),
  ]
}

/** 話題の会話の始まり。入口の画面から選んだときは、だれと話しているかを先に言う。 */
function topicOpening(current) {
  const { open } = conversationTopic(current.topic)
  return [
    ...(current.by ? [] : [narration('call', `${CONVERSATION_PEOPLE[current.person].name} と、おしゃべりをしている。`)]),
    speech('open', 'you', { en: open.en, ja: inTone(open.ja, talkedToCasually(current.person)) }),
  ]
}

// 復習の会話は、場面とは別の日のこと。日がかわったと分かるように、前置きを添える。
const REVIEW_LEAD = {
  scene: () => '少し前に、こんなことがあった。',
  visit: (person) => `それからも、${CONVERSATION_PEOPLE[person].name} と話すことがよくあった。`,
  walk: () => '町で過ごしていると、いろいろな人と話すことになる。',
}

/**
 * これまでの会話を、画面に出す並びにする。story は、この会話を始める前の記録（仲で変わる続きと、次の会話へのつなぎに使う）。
 *   scene … 場面の説明、line … 相手のせりふ、mine … 自分のせりふ（tone があれば、選んだ応答。出来で色を変え、押すと解説を開く）、
 *   answered … 答え終えた問題の区切り（画面には出さない）、picked … 気持ちを選び終えた所（相手の気持ちを見る所）
 */
export function sessionBlocks(current, story = emptyConversationStory()) {
  if (current.kind === 'side') return [...sideBlocks(current), ...linkBlocks(current, story)]
  const blocks = []
  const episode = current.kind === 'scene' ? conversationEpisode(current.episode) : null
  const greeter = episode ? conversationStay(current.stay).greets[episode.id] : null
  let greeting = greeter ? conversationGreeting(CONVERSATION_PEOPLE[greeter].kind, current.times) : null
  let opened = false
  let reviews = 0
  if (current.kind === 'visit') {
    const { kind } = CONVERSATION_PEOPLE[current.person]
    const hello = conversationGreeting(kind, current.times)
    if (hello) blocks.push(speech('hello', current.person, hello))
    const remark = current.before ? conversationRemark(kind, current.before) : null
    if (remark) blocks.push(speech('remark', current.person, remark))
  }
  if (current.kind === 'topic') blocks.push(...topicOpening(current))
  current.items.slice(0, current.cursor + 1).forEach((item, index) => {
    const content = contentOf(item, current)
    if (item.type !== 'again' && episode && !opened) {
      opened = true
      blocks.push(narration('call', reviews ? `そして、この日のこと。${episode.call}` : callOf(current, episode.call)))
    }
    if (current.kind === 'practice') blocks.push(narration(`p${index}`, (conversationEpisode(content.turn.episode) ?? conversationTopic(content.turn.topic)).title))
    if (content.setup) {
      if (!reviews) blocks.push(narration('reviews', REVIEW_LEAD[current.kind](current.person)))
      blocks.push(narration(`s${index}`, reviews ? `別の日。${content.setup}` : content.setup))
      reviews += 1
    }
    for (const block of item.type === 'retry' ? [] : cueBlocks(`q${index}`, content.cue)) {
      // また会ったあいさつは、その人が初めて話すせりふのすぐ前に言う。
      if (greeting && item.type !== 'again' && block.who === greeter) {
        blocks.push(speech('hello', greeter, greeting))
        greeting = null
      }
      blocks.push(block)
    }
    const answer = current.answers[index]
    if (answer) {
      // 自分の応答には、出来（tone）・問題の番号・言った言い方を付ける。画面は出来で色を変え、押すと解説を開く。言い直した文は、ぴったりの言い方。
      blocks.push(...answerBlocks(`q${index}`, item, content, answer).map((block) => {
        if (block.type !== 'mine') return block
        const said = block.key === `q${index}-me` ? answer : 'best'
        return { ...block, tone: answerGrade(said), review: index, said }
      }))
      blocks.push({ key: `a${index}`, type: 'answered', index })
    }
  })
  if (current.kind === 'scene' && current.cursor >= current.items.length) blocks.push(...endingBlocks(current, story))
  blocks.push(...linkBlocks(current, story))
  if (current.kind === 'visit' && sessionComplete(current)) {
    const parting = closingLine(current)
    if (parting) blocks.push(speech('end', parting.who, parting))
  }
  return blocks
}

/** 答え合わせの中身。画面では、まずい答えの吹き出しを押したときに、理由・相手の気持ち・ぴったりの言い方を出す（表現は、考える時間の手がかりと結果に使う）。 */
export function reviewOf(current, index) {
  const item = current.items[index]
  const content = contentOf(item, current)
  const answer = current.answers[index] ?? null
  const partner = partnerOf(content.cue)
  return {
    id: item.id,
    type: item.type,
    answer,
    grade: answer && answerGrade(answer),
    goal: content.goal,
    partner,
    thought: answer === 'unknown'
      ? conversationUnknownThought(CONVERSATION_PEOPLE[partner].kind, index)
      : content.choices.find((choice) => choice.key === answer)?.thought ?? null,
    choices: shownChoices(current, index),
    expressions: content.turn.expressions.map(conversationExpression),
  }
}

/** 気持ちの選択のあとに出す中身：選んだ言い方と相手の気持ち、ほかの言い方だったときの気持ち、使った表現。 */
export function pickReviewOf(current, index) {
  const step = sessionStep(current, index)
  const said = step.says[current.picks[index]]
  return {
    partner: step.partner,
    said,
    others: step.says.filter((row) => row !== said),
    expressions: said.uses.map(conversationExpression),
  }
}

/** 場面の終わりのせりふ。人に会いに行ったときは別れの一言。 */
export function closingLine(current) {
  if (current.kind === 'scene') return conversationEpisode(current.episode).end[sessionGrade(current)]
  if (current.kind === 'visit') {
    const line = conversationParting(CONVERSATION_PEOPLE[current.person].kind, current.times)
    return line ? { who: current.person, ...line } : null
  }
  return null
}

// ── 会話を終える ─────────────────────────────

const better = (a, b) => (!a || GRADE_RANK[b] > GRADE_RANK[a] ? b : a)

/** 気持ちの選択を記録に足す。選び直したときは、最後に並べ直す（いちばん新しい気持ちとして見せる）。 */
function withPicks(hearts, picks) {
  const next = { ...hearts }
  for (const [key, pick] of picks) {
    const chosen = (next[key] ?? []).filter((value) => value !== pick)
    delete next[key]
    next[key] = [...chosen, pick]
  }
  return next
}

/** 場面の出来と気持ちの選択だけを、記録に入れる。 */
function recordScene(base, current) {
  const id = current.episode
  return {
    ...base,
    order: base.done[id] ? base.order : [...base.order, id],
    done: { ...base.done, [id]: better(base.done[id], sessionGrade(current)) },
    hearts: withPicks(base.hearts, [...chosenRoutes(current), ...current.picks.map((pick) => [id, pick])]),
  }
}

/** 分かれ道で選んだ道。 */
const chosenRoutes = (current) => current.items.flatMap((item, index) => {
  const fork = item.type === 'talk' || item.type === 'retry' ? conversationTalk(item.id) : null
  const route = fork?.routes ? routesOf(fork).findIndex((choice) => choice.key === current.answers[index]) : -1
  return route < 0 ? [] : [[item.id, route]]
})

const speakersOfSide = (side) => [...new Set(side.steps.flatMap((step) => step.cue.map((line) => line.who)))].filter(isPerson)

/** 会話1つ分の出来：答えた問題・程度ごとの数・言い直しを待つ問い・気持ちの選択。 */
export function sessionEntry(current) {
  const entry = {
    kind: current.kind, id: current.episode ?? current.side ?? current.topic ?? current.person ?? '', person: current.person,
    said: [], used: [], best: 0, okay: 0, miss: 0, again: [], picks: [],
  }
  current.answers.forEach((answer, index) => {
    const item = current.items[index]
    // 分かれ道の選び直しは数えない。分かれ道そのものは、1問だけの言い直しでは話が続かないので、言い直しに出さない。
    if (item.type === 'retry') return
    const grade = answer === 'unknown' ? 'miss' : answerGrade(answer)
    entry[grade] += 1
    entry.said.push([item.type, item.id, answer])
    if (grade !== 'best' && !item.id.endsWith(':f')) entry.again.push(item.id)
    if (item.type !== 'talk') entry.used.push(item.id)
  })
  if (current.kind === 'side') entry.picks = current.picks.map((pick, index) => [`${current.side}-${index}`, pick])
  if (current.kind === 'scene') entry.picks = [...chosenRoutes(current), ...current.picks.map((pick) => [current.episode, pick])]
  return entry
}

/**
 * 会話を記録に入れる。stopped は、途中で「終わる」を押したとき（答えた分だけを記録し、場面は終えたことにしない）。
 * 一覧で選んだ表現の練習と言い直しは、記録に入れない。
 */
export function finishSession(story, current, { stopped = false } = {}) {
  if (current.kind === 'practice') return story
  const stays = { ...story.stays }
  const put = (stayId, change) => { stays[stayId] = { ...stays[stayId], ...change(stays[stayId]) } }
  const entry = sessionEntry(current)
  const { id } = entry

  current.answers.forEach((answer, index) => {
    const item = current.items[index]
    // 会話を長くする問いは、表現を教えないので、復習の並びには入れない。
    if (item.type === 'talk' || item.type === 'retry') return
    put(stayOf(item.id), ({ queue, reviewed }) => ({
      queue: [...queue.filter((waiting) => waiting !== item.id), ...(answer === 'best' ? [] : [item.id])],
      reviewed: item.type === 'again' ? { ...reviewed, [item.id]: (reviewed[item.id] ?? 0) + 1 } : reviewed,
    }))
  })

  if (!stopped) {
    const grade = current.kind === 'side' ? null : sessionGrade(current)
    if (current.kind === 'scene') put(current.stay, (stay) => ({ ...recordScene(stay, current), since: current.items.some((item) => item.type === 'again') ? 0 : stay.since + 1 }))
    if (current.kind === 'side') put(current.stay, ({ hearts }) => ({ hearts: withPicks(hearts, entry.picks) }))
    if (current.kind === 'visit') put(current.stay, ({ visits }) => ({ visits: { ...visits, [id]: (visits[id] ?? 0) + 1 } }))
    if (CONVERSATION_LINKED.has(current.kind)) put(current.stay, ({ seen }) => ({ seen: { ...seen, [id]: (seen[id] ?? 0) + 1 } }))
    // 話題の会話は、前からの相手との続きなので、会った回数には数えない。
    const cast = current.kind === 'visit' ? [current.person] : current.kind === 'scene' || current.kind === 'side' ? castOf({ kind: current.kind, id }) : []
    put(current.stay, (stay) => ({
      met: { ...stay.met, ...Object.fromEntries(cast.map((person) => [person, timesMet(current.stay === 'second' ? 'senior' : 'junior', stay, person) + 1])) },
      last: grade ? { ...stay.last, ...Object.fromEntries(cast.map((person) => [person, grade])) } : stay.last,
    }))
  }
  const answered = current.answers.length + current.picks.length > 0
  return {
    ...story,
    stays,
    session: null,
    recent: !stopped && CONVERSATION_LINKED.has(current.kind) ? [id, ...story.recent.filter((other) => other !== id)].slice(0, CONVERSATION_RECENT) : story.recent,
    trail: answered ? [...story.trail, entry].slice(-CONVERSATION_TRAIL) : story.trail,
  }
}

/** まだ終えていない会話も入れた、ここまでの会話。「終わる」を押さずに離れたときのまとめに使う。 */
export function trailSoFar(story) {
  const { session: current, trail } = story
  const going = current && sessionPlayable(current) && current.answers.length + current.picks.length > 0
  return going ? [...trail, sessionEntry(current)] : trail
}

// 表現の型（~ing など）の語尾は、語として数えない。
const wordsOf = (text) => text.toLowerCase().replaceAll('’', "'").replace(/~(?:ing|ed)?/g, ' ').match(/[a-z']+/g) ?? []
/** その表現がいちばん形どおりに出ている文。表現の語が半分より多く出ていない文は選ばない。同じなら先の文。 */
function exampleOf(expression, lines) {
  const words = wordsOf(expression.en)
  let found = null
  let most = 0.5
  for (const line of lines) {
    const has = new Set(wordsOf(line.en))
    const share = words.filter((word) => has.has(word)).length / words.length
    if (share > most) [found, most] = [line, share]
  }
  return found
}

/** 答えた問いを、まとめに出す形にする。前の版の記録は選んだ答えを持たないので、言い直しを待つ問いは said が null になる。 */
function lessonsOf(entry) {
  const rows = entry.said?.length ? entry.said : entry.used.map((id) => ['turn', id, entry.again.includes(id) ? null : 'best'])
  return rows.flatMap(([type, id, answer]) => {
    if (!(type === 'talk' ? conversationTalk(id) : conversationTurn(id))) return []
    const { turn, cue, goal, choices } = contentOf({ type, id }, { kind: entry.kind, person: entry.person, taken: [] })
    const said = choices.find((choice) => choice.key === answer) ?? null
    if (answer && answer !== 'unknown' && !said) return []
    return [{
      id, goal, said,
      grade: answer === null ? 'miss' : answer === 'unknown' ? 'unknown' : answerGrade(answer),
      cue: cue.findLast((line) => line.who !== 'you' && line.who !== 'scene'),
      lines: cue.filter((line) => line.en),
      best: choices.filter((choice) => choice.grade === 'best'),
      expressions: turn.expressions.map(conversationExpression).filter(Boolean),
    }]
  })
}

const FUNCTION_ORDER = Object.keys(CONVERSATION_FUNCTIONS)

/** 学んだ表現を働きの順に並べ、会話に出てきた文（example）と、言い直しを待つか（waiting）を付ける。 */
function learnedIn(lessons, feelings) {
  const found = new Map()
  const add = (expression, lines, waiting) => {
    const example = exampleOf(expression, lines)
    const before = found.get(expression.id)
    found.set(expression.id, { ...expression, example: example ? { en: example.en, ja: example.ja } : before?.example ?? null, waiting: waiting || Boolean(before?.waiting) })
  }
  for (const { said } of feelings) for (const id of said.uses ?? []) if (conversationExpression(id)) add(conversationExpression(id), [said], false)
  for (const lesson of lessons) {
    const lines = [...lesson.best, ...lesson.lines, ...lesson.best.flatMap(({ reply }) => (reply ? [reply] : []))]
    for (const expression of lesson.expressions) add(expression, lines, lesson.grade !== 'best')
  }
  return [...found.values()].sort((a, b) => FUNCTION_ORDER.indexOf(a.fn) - FUNCTION_ORDER.indexOf(b.fn))
}

/** 「終わる」までに続けた会話の全部を、結果にまとめる。 */
export function trailReport(trail) {
  const sum = (key) => trail.reduce((total, entry) => total + entry[key], 0)
  const unique = (rows) => [...new Set(rows)]
  const scenes = trail.filter((entry) => entry.kind === 'scene' || entry.kind === 'side')
  const placeOf = (entry) => (entry.kind === 'side' ? conversationSide(entry.id) : conversationEpisode(entry.id))?.place
  const steps = trail.flatMap((entry) => entry.picks).map(([key, pick]) => ({ key, step: heartStep(key), pick })).filter(({ step, pick }) => step?.says[pick])
  const said = steps.map(({ key, step, pick }) => ({ key, partner: step.partner, said: step.says[pick] }))
  // 同じ問いにもう一度答えたら、最後の答えだけを見る。
  const lessons = new Map()
  for (const lesson of trail.flatMap(lessonsOf)) {
    lessons.delete(lesson.id)
    lessons.set(lesson.id, lesson)
  }
  const answered = [...lessons.values()]
  const last = new Map()
  // 同じ問いは、最後に答えた結果だけを言い直しに出す。
  trail.forEach((entry) => {
    entry.used.forEach((id) => last.delete(id))
    entry.again.forEach((id) => { last.delete(id); last.set(id, true) })
  })
  return {
    talks: trail.length,
    topics: trail.filter((entry) => entry.kind === 'topic').length,
    places: unique(scenes.map(placeOf).filter(Boolean)),
    best: sum('best'),
    okay: sum('okay'),
    miss: sum('miss'),
    feelings: said,
    expressions: learnedIn(answered, said),
    // ぴったりでなかった問い（自分の言い方と、ぴったりの言い方）と、ぴったりに答えた、表現を教えない問い
    corrections: answered.filter((lesson) => lesson.grade !== 'best').map(({ id, goal, grade, cue, said: mine, best }) => ({ id, goal, grade, cue, said: mine, best })),
    replies: answered.filter((lesson) => lesson.grade === 'best' && !lesson.expressions.length).map(({ id, cue, said: mine }) => ({ id, cue, said: mine })),
    missed: [...last.keys()].filter((id) => conversationTurn(id) || conversationTalk(id)),
  }
}
