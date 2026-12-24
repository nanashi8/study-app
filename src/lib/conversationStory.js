// 会話表現の教材の進み方の決まり（データは src/data/conversation/、記録の形は conversationStoryState.js）。
//
// 場面を終えるたびに日がたち、行ける場所・会える人・会話の中でできることが広がる（stays.js）。
// 選んだ言い方の程度（ぴったり・惜しい・ちがう）で、相手の返事・場面の終わり方・次に開く場面・復習の順が変わる。
// どの選び方でも、相手が正しい言い方へ話をつないでくれるので、場面の表現を全部通る。
//
// 場面の終わりには、気持ちを選ぶひとこと（moment）がある。3つともこの場面で正しい英語で、選んだ気持ちで仲（bonds）が深まる。
// 仲が深まると、会話の続き（close）・日数を待たないさそい・仲で開く場面（side）が広がる。英語をまちがえても仲は変わらない。
// 仲の深さは画面に出さず、そう言われた相手がどう思ったか（thought）を見せる。
// 場面の途中には、選んだ答えで話が分かれる問い（fork。talks.js）がある。正しい答えが2〜3つあり、どれを選ぶかで、
// 続く会話・仲・さそわれる行き先が変わる。まちがえると相手がたずね直し、正しい答えから選び直す。
//
// 惜しい・ちがう・わからないだった問題は、次の場面へ行く途中や、人に会いに行ったときに、別の会話でもう一度出る。
import {
  CONVERSATION_EPISODES,
  CONVERSATION_TURNS,
  conversationEpisode,
  conversationExpression,
  conversationFork,
  conversationStay,
  conversationTalk,
  conversationTurn,
} from '../data/conversation/index.js'
import { CONVERSATION_PEOPLE } from '../data/conversation/people.js'
import { CONVERSATION_SIDES, conversationSide } from '../data/conversation/sides.js'
import { CONVERSATION_NOT_VISITED, CONVERSATION_SKILLS } from '../data/conversation/stays.js'
import { conversationGreeting, conversationParting, conversationRemark, conversationUnknownThought } from '../data/conversation/greetings.js'
import { CONVERSATION_PICKS, emptyConversationStay } from './conversationStoryState.js'

export const DETOUR_LIMIT = 2 // 次の場面へ行く途中にはさむ復習の数
export const VISIT_LIMIT = 4 // 1回会いに行ったときに話す数
export const WALK_LIMIT = 5 // 町を歩いて出会う数
export const VISIT_BOND_LIMIT = 3 // 会いに行って深まる仲は、1人につきここまで
export const KNOWN_TIMES = 3 // 2つ目の滞在で、1つ目の滞在からの知り合いを、もう何回会ったことにして話すか（回数を言うあいさつは出ない）
export const INVITE_BOND = 4 // さそう人との仲がここまで深まると、ぴったりで終えていなくてもさそってくれる

const GRADE_POINT = { best: 2, okay: 1, miss: 0, unknown: 0 }
const GRADE_RANK = { best: 2, okay: 1, miss: 0 }

/** 選んだ答えの程度。同じ程度の2つ目の選択肢（miss2）も同じ程度、分かれ道の正しい答え（a・c・d）はぴったり。 */
export const answerGrade = (answer) => (/^[acd]$/.test(answer) ? 'best' : answer.replace(/\d$/, ''))

const routesOf = (fork) => fork.choices.filter((choice) => choice.route)

const sceneOf = (stayId, id) => conversationStay(stayId).scenes.find((scene) => scene.id === id) ?? null
const isStranger = (person) => CONVERSATION_PEOPLE[person]?.kind === 'stranger'
const isPerson = (person) => person !== 'you' && person !== 'scene' && !isStranger(person)
const speakersOf = (episode) => [...new Set([
  ...episode.turns.flatMap((turn) => turn.cue.map((line) => line.who)),
  episode.end.best.who,
])].filter(isPerson)
const againSpeaker = (turn) => turn.again.cue.at(-1).who

// 1つ目の滞在で知り合う人。2つ目の滞在では、最初から知り合いとして話す。
const FIRST_STAY_PEOPLE = new Set(CONVERSATION_EPISODES.filter((episode) => episode.stage === 'junior').flatMap(speakersOf))

// ── 滞在の日数と段 ──────────────────────────────

export const stayDay = (stayId, stay) => conversationStay(stayId).scenes
  .reduce((day, scene) => day + (stay.done[scene.id] ? scene.days : 0), 1)

export const stayPeriod = (stayId, day) => conversationStay(stayId).periods.filter((period) => period.from <= day).at(-1)

export const stayFinished = (stayId, stay) => conversationStay(stayId).scenes.every((scene) => stay.done[scene.id])

// ── 仲と、相手の気持ち ───────────────────────────

/** 気持ちの選択1つ（場面の終わりのひとことか、仲で開く場面の1段）。 */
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

/** 滞在の全部のさそい。route があるものは、分かれ道でその答えを選ぶと、別れのときにさそわれる。 */
export const stayInvites = (stayId) => {
  const { invites, scenes } = conversationStay(stayId)
  return [
    ...invites,
    ...scenes.flatMap(({ id }) => {
      const fork = conversationFork(id)
      return fork ? routesOf(fork).flatMap(({ invite }, route) => (invite ? [{ from: id, to: invite.to, at: 'end', lead: null, line: invite.line, route }] : [])) : []
    }),
  ]
}

/** 相手がさそってくれた行き先（まだ終えていないもの）。ぴったりの言い方で終えたか、さそう人との仲が深いとさそわれる。 */
export function openInvites(stayId, stay) {
  const bonds = bondsOf(stay)
  return stayInvites(stayId).filter((invite) => !stay.done[invite.to] && (invite.route === undefined
    ? stay.done[invite.from] === 'best' || (stay.done[invite.from] && (bonds[invite.line.who] ?? 0) >= INVITE_BOND)
    : stay.hearts[`${invite.from}:f`]?.includes(invite.route)))
}

/** 相手がさそってくれて、日数を待たずに開いた行き先。 */
export const invitedScenes = (stayId, stay) => openInvites(stayId, stay).map((invite) => invite.to)

/** 旅の途中（旅先の場面が残っている）か。 */
const onTrip = (stayId, stay) => {
  const trip = conversationStay(stayId).scenes.filter((scene) => scene.trip)
  return trip.some((scene) => stay.done[scene.id]) && trip.some((scene) => !stay.done[scene.id])
}

/** いま行ける場面（終えたものを除く）。 */
export function openScenes(stayId, stay) {
  const { scenes } = conversationStay(stayId)
  const day = stayDay(stayId, stay)
  const invited = new Set(invitedScenes(stayId, stay))
  const away = onTrip(stayId, stay)
  return scenes.filter((scene) => {
    if (stay.done[scene.id]) return false
    if (scene.last) return scenes.every((other) => other.last || stay.done[other.id])
    if (away && !scene.trip) return false
    return scene.after.every((id) => stay.done[id]) && (day >= scene.from || invited.has(scene.id))
  })
}

/** 会う人・出来事がそろえば、日がたつと行ける場面（近い順）。 */
export function comingScenes(stayId, stay, limit = 3) {
  const open = new Set(openScenes(stayId, stay).map((scene) => scene.id))
  const day = stayDay(stayId, stay)
  return conversationStay(stayId).scenes
    .filter((scene) => !stay.done[scene.id] && !open.has(scene.id) && !scene.last && scene.from > day)
    .sort((a, b) => a.from - b.from)
    .slice(0, limit)
}

export const sideDone = (stay, id) => Boolean(stay.hearts[`${id}-${CONVERSATION_PICKS.side - 1}`])

const metSides = (stayId, stay) => CONVERSATION_SIDES.filter((side) => side.stay === stayId && !sideDone(stay, side.id) && side.after.every((id) => stay.done[id]))
const deepEnough = (bonds, needs) => Object.entries(needs).every(([bond, depth]) => (bonds[bond] ?? 0) >= depth)

/** 仲が深まって開いた場面（まだ終えていないもの）。日数は進まず、滞在を終える条件にも入らない。 */
export function openSides(stayId, stay) {
  if (onTrip(stayId, stay)) return []
  const bonds = bondsOf(stay)
  return metSides(stayId, stay).filter((side) => deepEnough(bonds, side.needs))
}

/** もう少し仲が深まると、開く場面がある人。 */
export function peopleWithMore(stayId, stay) {
  const bonds = bondsOf(stay)
  return [...new Set(metSides(stayId, stay).filter((side) => !deepEnough(bonds, side.needs)).map((side) => side.who))]
}

// ── 広がるもの：場所・人・会話の中でできること・表現 ─────────

export const learnedTurns = (stay) => CONVERSATION_TURNS.filter((turn) => stay.done[turn.episode])

export const learnedExpressionIds = (stay) => new Set(learnedTurns(stay).flatMap((turn) => turn.expressions))

/** 表現ごとの進み：言い直しを待つ問題のない表現は学んだ、待つ問題のある表現は復習中。 */
export function expressionProgress(stays) {
  const learned = new Set(stays.flatMap((stay) => [...learnedExpressionIds(stay)]))
  const waiting = new Set(stays.flatMap((stay) => stay.queue).flatMap((id) => conversationTurn(id)?.expressions ?? []))
  return { completedIds: [...learned].filter((id) => !waiting.has(id)), reviewingIds: [...learned].filter((id) => waiting.has(id)) }
}

/** 行ったことのある場所と、いま行ける場所。 */
export const placesInReach = (stayId, stay) => [...new Set(
  [...stay.order, ...openScenes(stayId, stay).map((scene) => scene.id)].map((id) => conversationEpisode(id)?.place).filter(Boolean),
)]

export const peopleMet = (stay) => Object.keys(stay.met).filter(isPerson)

const knows = (stayId, stay, person) => Boolean(stay.met[person]) || (stayId === 'second' && FIRST_STAY_PEOPLE.has(person))

/** 会話の中でできること。表現を学ぶと使える。2つ目の滞在では最初から全部使える。 */
export function conversationSkills(stayId, stay) {
  if (stayId === 'second') return CONVERSATION_SKILLS.map((skill) => skill.id)
  const learned = learnedExpressionIds(stay)
  return CONVERSATION_SKILLS.filter((skill) => skill.expressions.some((id) => learned.has(id))).map((skill) => skill.id)
}

// ── 復習 ─────────────────────────────────

/** その人・その場面で、いま復習に出せる問題（相手を知っているものだけ）。必要な順に並べる。 */
export function reviewTurns(stayId, stay, { person = null } = {}) {
  const waiting = new Map(stay.queue.map((id, index) => [id, index]))
  const rank = (turn) => (waiting.has(turn.id) ? waiting.get(turn.id) : 1000 + (stay.reviewed[turn.id] ?? 0) * 1000 + stay.order.indexOf(turn.episode))
  return learnedTurns(stay)
    .filter((turn) => {
      const speaker = againSpeaker(turn)
      return person ? speaker === person : isStranger(speaker) || knows(stayId, stay, speaker)
    })
    .sort((a, b) => rank(a) - rank(b))
}

/** 会いに行ける人。もう一度話したい問題を持つ人を先に出す。 */
export function visitablePeople(stayId, stay) {
  const excluded = new Set(CONVERSATION_NOT_VISITED[stayId])
  const waiting = new Set(stay.queue)
  return Object.keys(CONVERSATION_PEOPLE)
    .filter((person) => isPerson(person) && !excluded.has(person) && knows(stayId, stay, person))
    .map((person) => {
      const turns = reviewTurns(stayId, stay, { person })
      return { person, count: turns.length, waiting: turns.filter((turn) => waiting.has(turn.id)).length }
    })
    .filter((item) => item.count > 0)
    .sort((a, b) => b.waiting - a.waiting)
}

const again = (turn) => ({ type: 'again', id: turn.id })

/** 次の場面へ行く途中の復習。まちがいがあれば先に、なければ2場面ごとに1つ。 */
export function detourFor(stayId, stay) {
  const waiting = new Set(stay.queue)
  const ready = reviewTurns(stayId, stay)
  const missed = ready.filter((turn) => waiting.has(turn.id)).slice(0, DETOUR_LIMIT)
  if (missed.length) return missed.map(again)
  return stay.since >= 2 ? ready.slice(0, 1).map(again) : []
}

// ── 会話を始める ─────────────────────────────

const session = (kind, stayId, items, extra = {}) => ({
  kind, stay: stayId, episode: null, side: null, person: null, times: 0, before: null, seed: 1, items, answers: [], picks: [], cursor: 0, ...extra,
})

const timesMet = (stayId, stay, person) => Math.max(stay.met[person] ?? 0, stayId === 'second' && FIRST_STAY_PEOPLE.has(person) ? KNOWN_TIMES : 0)

/** 場面を始める。前に終えた場面をもう一度開くときは、寄り道の復習をはさまない。 */
export function startScene(stayId, stay, episodeId, { seed = 1 } = {}) {
  const episode = conversationEpisode(episodeId)
  const scene = sceneOf(stayId, episodeId)
  const detour = stay.done[episodeId] ? [] : detourFor(stayId, stay)
  return session('scene', stayId, [...detour, ...episode.items], {
    episode: episodeId,
    times: scene?.greet ? timesMet(stayId, stay, scene.greet) + 1 : 0,
    seed,
  })
}

/** 仲が深まって開いた場面を始める。気持ちの選択だけが続く。 */
export const startSide = (stayId, id, { seed = 1 } = {}) => session('side', stayId, [], { side: id, seed })

/** 人に会いに行く。回数に合うあいさつと、前に会ったときの出来に合う一言から始まる。 */
export function startVisit(stayId, stay, person, { seed = 1 } = {}) {
  const items = reviewTurns(stayId, stay, { person }).slice(0, VISIT_LIMIT).map(again)
  if (!items.length) return null
  return session('visit', stayId, items, { person, times: timesMet(stayId, stay, person) + 1, before: stay.last[person] ?? null, seed })
}

/** 町を歩く。だれと会うかは、復習が必要な順で決まる。 */
export function startWalk(stayId, stay, { seed = 1 } = {}) {
  const items = reviewTurns(stayId, stay).slice(0, WALK_LIMIT).map(again)
  return items.length ? session('walk', stayId, items, { seed }) : null
}

/** 一覧で選んだ問題だけを練習する。 */
export function startPractice(turnIds, { seed = 1 } = {}) {
  const items = [...new Set(turnIds)].flatMap((id) => (conversationTurn(id) ? [{ type: 'turn', id }] : conversationTalk(id) ? [{ type: 'talk', id }] : []))
  return items.length ? session('practice', items[0].id.startsWith('s') ? 'second' : 'first', items, { seed }) : null
}

// ── 答える ────────────────────────────────

/** 分かれ道でまちがえたあとの選び直しは、せりふをくり返さず、正しい答えだけを並べる。 */
const contentOf = (item) => {
  if (item.type === 'talk' || item.type === 'retry') {
    const turn = conversationTalk(item.id)
    return { turn, setup: null, cue: turn.cue, goal: turn.goal, choices: item.type === 'retry' ? routesOf(turn) : turn.choices }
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
  const choices = [...contentOf(item).choices]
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
    && (index >= current.answers.length || current.answers[index] === 'unknown' || contentOf(current.items[index]).choices.some((choice) => choice.key === current.answers[index]))
))
  && (current.kind !== 'scene' || Boolean(conversationEpisode(current.episode)))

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

/** 会話の段の数：問題のあとに、気持ちの選択が続く。 */
export const sessionLength = (current) => sessionQuestions(current) + CONVERSATION_PICKS[current.kind]

/** いま気持ちの選択を見ているときは、その何番目か。問題を見ているときは -1。 */
export const pickIndex = (current) => (current.cursor < current.items.length ? -1 : current.cursor - current.items.length)

/** 会話の中の気持ちの選択（index 番目）。 */
export const sessionStep = (current, index) => (
  current.kind === 'side' ? conversationSide(current.side).steps[index] : conversationEpisode(current.episode).moment
)

/**
 * いまの問題に答える（選択肢の key か unknown）。答えたあとは変えない。
 * 分かれ道では、選んだ道の問いをすぐあとに入れる。まちがい・わからないなら、選び直しを入れる。
 */
export function answerSession(current, answer) {
  if (pickIndex(current) >= 0 || current.answers.length > current.cursor) return current
  const item = current.items[current.cursor]
  const { turn, choices } = contentOf(item)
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

export const sessionAnswered = (current) => {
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

export const sessionGrade = (current) => gradeOf(answersOf(current, current.kind === 'scene' || current.kind === 'practice' ? ['turn', 'talk'] : ['again']))

// ── 会話の並び ───────────────────────────────

const speech = (key, who, line) => ({ key, type: who === 'you' ? 'mine' : 'line', who, en: line.en, ja: line.ja })
const narration = (key, ja) => ({ key, type: 'scene', ja })

const cueBlocks = (key, cue) => cue.map((line, index) => (
  line.who === 'scene' ? narration(`${key}-c${index}`, line.ja) : speech(`${key}-c${index}`, line.who, line)
))

/** 助け舟：「わからない」を選んだとき、相手が言い方を教えてくれる。 */
const helpLine = (best, partner) => {
  const en = `Take your time. You can say, “${best.en.replaceAll('“', '‘').replaceAll('”', '’')}”`
  return CONVERSATION_PEOPLE[partner].plain
    ? { en, ja: `ゆっくりでいいよ。「${best.ja}」って言えばいいよ。` }
    : { en, ja: `ゆっくりで大丈夫ですよ。「${best.ja}」と言えば伝わります。` }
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

/** 場面を終えたときに、新しくさそってくれた行き先。picks は、気持ちの選択を入れて数えるか。 */
function freshInvites(current, stay, picks) {
  const before = new Set(invitedScenes(current.stay, stay))
  const after = recordScene(stay, { ...current, picks })
  return openInvites(current.stay, after).filter((invite) => invite.from === current.episode && !before.has(invite.to))
}

const inviteBlocks = (invites, at) => invites.filter((invite) => invite.at === at).flatMap((invite) => [
  ...(invite.lead ? [narration(`lead-${invite.to}`, invite.lead)] : []),
  speech(`invite-${invite.to}`, invite.line.who, invite.line),
])

const stepBlocks = (current, index) => {
  const step = sessionStep(current, index)
  const said = step.says[current.picks[index]]
  return [
    ...cueBlocks(`m${index}`, step.cue),
    ...(said
      ? [speech(`m${index}-me`, 'you', said), speech(`m${index}-re`, step.partner, said.reply), { key: `p${index}`, type: 'picked', index }]
      : []),
  ]
}

/** 場面の終わり：出来ごとの別れのせりふ → 気持ちを選ぶひとこと → さそい → 仲が深いときだけの続き。 */
function endingBlocks(current, stay) {
  const { end, moment } = conversationEpisode(current.episode)
  const farewell = end[sessionGrade(current)]
  const picked = current.picks.length > 0
  const close = picked && moment.close && (bondsOf(recordScene(stay, current))[moment.close.bond] ?? 0) >= moment.close.need ? moment.close : null
  return [
    ...(end.lead ? [narration('lead', end.lead)] : []),
    speech('end', farewell.who, farewell),
    ...inviteBlocks(freshInvites(current, stay, []), 'end'),
    narration('after', moment.after),
    ...stepBlocks(current, 0),
    ...(picked ? inviteBlocks(freshInvites(current, stay, current.picks), 'last') : []),
    ...(close ? [narration('close', close.after), speech('close-line', close.line.who, close.line)] : []),
  ]
}

function sideBlocks(current) {
  const side = conversationSide(current.side)
  return [
    narration('call', side.call),
    ...side.steps.slice(0, current.cursor + 1).flatMap((_, index) => stepBlocks(current, index)),
    ...(sessionComplete(current) ? [narration('end', side.end)] : []),
  ]
}

// 復習の会話は、場面とは別の日のこと。日がかわったと分かるように、前置きを添える。
const REVIEW_LEAD = {
  scene: () => '少し前に、こんなことがあった。',
  visit: (person) => `それからも、${CONVERSATION_PEOPLE[person].name} と話すことがよくあった。`,
  walk: () => '町で過ごしていると、いろいろな人と話すことになる。',
}

/**
 * これまでの会話を、画面に出す並びにする。stay は、この会話を始める前の滞在の記録（仲で変わる続きに使う）。
 *   scene … 場面の説明、line … 相手のせりふ、mine … 自分のせりふ（fault があれば、まずい答え。押すと解説を開く）、
 *   answered … 答え終えた問題の区切り（画面には出さない）、picked … 気持ちを選び終えた所（相手の気持ちを見る所）
 */
export function sessionBlocks(current, stay = emptyConversationStay()) {
  if (current.kind === 'side') return sideBlocks(current)
  const blocks = []
  const episode = current.kind === 'scene' ? conversationEpisode(current.episode) : null
  const greeter = episode ? sceneOf(current.stay, episode.id)?.greet : null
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
  current.items.slice(0, current.cursor + 1).forEach((item, index) => {
    const content = contentOf(item)
    if (item.type !== 'again' && episode && !opened) {
      opened = true
      blocks.push(narration('call', reviews ? `そして、この日のこと。${episode.call}` : episode.call))
    }
    if (current.kind === 'practice') blocks.push(narration(`p${index}`, conversationEpisode(content.turn.episode).title))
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
      // まずい答え（惜しい・意味がちがう）は、自分の吹き出しに問題の番号を付ける。画面は色を変え、押すと解説を開く。
      const faulty = ['okay', 'miss'].includes(answerGrade(answer))
      blocks.push(...answerBlocks(`q${index}`, item, content, answer)
        .map((block) => (faulty && block.key === `q${index}-me` ? { ...block, fault: index } : block)))
      blocks.push({ key: `a${index}`, type: 'answered', index })
    }
  })
  if (pickIndex(current) >= 0) blocks.push(...endingBlocks(current, stay))
  if (current.kind === 'visit' && sessionComplete(current)) {
    const parting = closingLine(current)
    if (parting) blocks.push(speech('end', parting.who, parting))
  }
  return blocks
}

/** 答え合わせの中身。画面では、まずい答えの吹き出しを押したときに、理由・相手の気持ち・ぴったりの言い方を出す（表現は、考える時間の手がかりと結果に使う）。 */
export function reviewOf(current, index) {
  const item = current.items[index]
  const content = contentOf(item)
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

/** 場面の出来と気持ちの選択だけを、滞在の記録に入れる。 */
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

/** 終えた会話を滞在の記録に入れ、広がったものをまとめる。 */
export function finishSession(before, current) {
  const base = before ?? emptyConversationStay()
  const grade = current.kind === 'side' ? null : sessionGrade(current)
  if (current.kind === 'practice') return { stay: base, report: { grade, opened: [], calls: [], sides: [], people: [], places: [], skills: [] } }

  let queue = [...base.queue]
  const reviewed = { ...base.reviewed }
  // 会話を長くする問いは、表現を教えないので、復習の並びには入れない。
  current.items.forEach((item, index) => {
    if (item.type === 'talk' || item.type === 'retry') return
    const answer = current.answers[index]
    queue = queue.filter((id) => id !== item.id)
    if (answer !== 'best') queue.push(item.id)
    if (item.type === 'again') reviewed[item.id] = (reviewed[item.id] ?? 0) + 1
  })

  const met = { ...base.met }
  const last = { ...base.last }
  const meet = (person) => {
    met[person] = timesMet(current.stay, { met }, person) + 1
    if (grade) last[person] = grade
  }
  const next = { ...(current.kind === 'scene' ? recordScene(base, current) : base), queue, reviewed, met, last }
  if (current.kind === 'scene') {
    speakersOf(conversationEpisode(current.episode)).forEach(meet)
    next.since = current.items.some((item) => item.type === 'again') ? 0 : base.since + 1
  }
  if (current.kind === 'visit') {
    meet(current.person)
    next.visits = { ...base.visits, [current.person]: (base.visits[current.person] ?? 0) + 1 }
  }
  if (current.kind === 'side') {
    speakersOfSide(conversationSide(current.side)).forEach(meet)
    next.hearts = withPicks(base.hearts, current.picks.map((pick, index) => [`${current.side}-${index}`, pick]))
  }

  const was = (values) => new Set(values)
  const stayId = current.stay
  const openBefore = was(openScenes(stayId, base).map((scene) => scene.id))
  const invitedBefore = was(invitedScenes(stayId, base))
  const sidesBefore = was(openSides(stayId, base).map((side) => side.id))
  const placesBefore = was(placesInReach(stayId, base))
  const peopleBefore = was(Object.keys(CONVERSATION_PEOPLE).filter((person) => knows(stayId, base, person)))
  const skillsBefore = was(conversationSkills(stayId, base))
  // 会話の中でまだ聞いていないさそい（仲が深まって、前に終えた場面のさそいが開いたもの）は、結果で伝える。
  const heard = was(current.kind === 'scene' ? sessionBlocks(current, base).map((block) => block.key) : [])
  return {
    stay: next,
    report: {
      grade,
      dayBefore: stayDay(stayId, base),
      day: stayDay(stayId, next),
      opened: openScenes(stayId, next).map((scene) => scene.id).filter((id) => !openBefore.has(id) && id !== current.episode),
      calls: openInvites(stayId, next).filter((invite) => !invitedBefore.has(invite.to) && !heard.has(`invite-${invite.to}`)),
      sides: openSides(stayId, next).map((side) => side.id).filter((id) => !sidesBefore.has(id)),
      people: peopleMet(next).filter((person) => !peopleBefore.has(person)),
      places: placesInReach(stayId, next).filter((place) => !placesBefore.has(place)),
      skills: conversationSkills(stayId, next).filter((id) => !skillsBefore.has(id)),
      finished: stayFinished(stayId, next) && !stayFinished(stayId, base),
    },
  }
}
