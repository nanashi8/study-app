// 会話表現の教材の進み方の決まり（データは src/data/conversation/、記録の形は conversationStoryState.js）。
//
// 場面を終えるたびに日がたち、行ける場所・会える人・会話の中でできることが広がる（stays.js）。
// 選んだ言い方の程度（ぴったり・惜しい・ちがう）で、相手の返事・場面の終わり方・次に開く場面・復習の順が変わる。
// どの選び方でも、相手が正しい言い方へ話をつないでくれるので、場面の表現を全部通る。
// 惜しい・ちがう・わからないだった問題は、次の場面へ行く途中や、人に会いに行ったときに、別の会話でもう一度出る。
import {
  CONVERSATION_EPISODES,
  CONVERSATION_TURNS,
  conversationEpisode,
  conversationExpression,
  conversationStay,
  conversationTurn,
} from '../data/conversation/index.js'
import { CONVERSATION_PEOPLE } from '../data/conversation/people.js'
import { CONVERSATION_NOT_VISITED, CONVERSATION_SKILLS } from '../data/conversation/stays.js'
import { conversationGreeting, conversationParting, conversationRemark } from '../data/conversation/greetings.js'
import { emptyConversationStay } from './conversationStoryState.js'

export const DETOUR_LIMIT = 2 // 次の場面へ行く途中にはさむ復習の数
export const VISIT_LIMIT = 4 // 1回会いに行ったときに話す数
export const WALK_LIMIT = 5 // 町を歩いて出会う数

const GRADE_POINT = { best: 2, okay: 1, miss: 0, unknown: 0 }
const GRADE_RANK = { best: 2, okay: 1, miss: 0 }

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

/** 相手がさそってくれて、日数を待たずに開いた行き先（まだ終えていないもの）。 */
export const invitedScenes = (stayId, stay) => conversationStay(stayId).invites
  .filter((invite) => stay.done[invite.from] === 'best' && !stay.done[invite.to])
  .map((invite) => invite.to)

/** いま行ける場面（終えたものを除く）。 */
export function openScenes(stayId, stay) {
  const { scenes } = conversationStay(stayId)
  const day = stayDay(stayId, stay)
  const invited = new Set(invitedScenes(stayId, stay))
  const away = scenes.some((scene) => scene.trip && stay.done[scene.id])
    && scenes.some((scene) => scene.trip && !stay.done[scene.id])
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
  kind, stay: stayId, episode: null, person: null, times: 0, before: null, seed: 1, items, answers: [], cursor: 0, ...extra,
})

const timesMet = (stayId, stay, person) => stay.met[person] ?? (stayId === 'second' && FIRST_STAY_PEOPLE.has(person) ? 1 : 0)

/** 場面を始める。前に終えた場面をもう一度開くときは、寄り道の復習をはさまない。 */
export function startScene(stayId, stay, episodeId, { seed = 1 } = {}) {
  const episode = conversationEpisode(episodeId)
  const scene = sceneOf(stayId, episodeId)
  const detour = stay.done[episodeId] ? [] : detourFor(stayId, stay)
  return session('scene', stayId, [...detour, ...episode.turns.map((turn) => ({ type: 'turn', id: turn.id }))], {
    episode: episodeId,
    times: scene?.greet ? timesMet(stayId, stay, scene.greet) + 1 : 0,
    seed,
  })
}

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
  const items = [...new Set(turnIds)].filter(conversationTurn).map((id) => ({ type: 'turn', id }))
  return items.length ? session('practice', conversationTurn(items[0].id).stage === 'senior' ? 'second' : 'first', items, { seed }) : null
}

// ── 答える ────────────────────────────────

const contentOf = (item) => {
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

/** いまの問題に答える（best・okay・miss・unknown）。答えたあとは変えない。 */
export function answerSession(current, answer) {
  if (current.answers.length > current.cursor || !(answer in GRADE_POINT)) return current
  return { ...current, answers: [...current.answers, answer] }
}

/** 次の問題へ。最後まで終えていれば、そのまま返す。 */
export const advanceSession = (current) => (
  current.answers.length > current.cursor && current.cursor + 1 < current.items.length
    ? { ...current, cursor: current.cursor + 1 }
    : current
)

export const sessionAnswered = (current) => current.answers.length > current.cursor
export const sessionComplete = (current) => current.answers.length === current.items.length && current.cursor === current.items.length - 1

/** 場面や会話の出来。答えの点の割合で、ぴったり・惜しい・ちがう の3段に分ける。 */
export function gradeOf(answers) {
  if (!answers.length) return 'okay'
  const share = answers.reduce((sum, answer) => sum + GRADE_POINT[answer], 0) / (answers.length * 2)
  return share >= 0.85 ? 'best' : share >= 0.5 ? 'okay' : 'miss'
}

const answersOf = (current, type) => current.answers.filter((_, index) => current.items[index].type === type)

export const sessionGrade = (current) => gradeOf(answersOf(current, current.kind === 'scene' || current.kind === 'practice' ? 'turn' : 'again'))

// ── 会話の並び ───────────────────────────────

const speech = (key, who, line) => ({ key, type: who === 'you' ? 'mine' : 'line', who, en: line.en, ja: line.ja })
const narration = (key, ja) => ({ key, type: 'scene', ja })

const cueBlocks = (key, cue) => cue.map((line, index) => (
  line.who === 'scene' ? narration(`${key}-c${index}`, line.ja) : speech(`${key}-c${index}`, line.who, line)
))

/** 助け舟：「わからない」を選んだとき、相手が言い方を教えてくれる。 */
const helpLine = (best, partner) => {
  const en = `Take your time. You can say, “${best.en.replaceAll('“', '‘').replaceAll('”', '’')}”`
  return ['friend', 'family'].includes(CONVERSATION_PEOPLE[partner].kind)
    ? { en, ja: `ゆっくりでいいよ。「${best.ja}」って言えばいいよ。` }
    : { en, ja: `ゆっくりで大丈夫ですよ。「${best.ja}」と言えば伝わります。` }
}

function answerBlocks(key, item, content, answer) {
  const choice = Object.fromEntries(content.choices.map((row) => [row.grade, row]))
  const partner = [...content.cue].reverse().find((line) => line.who !== 'you' && line.who !== 'scene').who
  if (item.type === 'again') return answer === 'unknown' ? [] : [speech(`${key}-me`, 'you', choice[answer])]
  if (answer === 'best' || answer === 'okay') {
    return [speech(`${key}-me`, 'you', choice[answer]), speech(`${key}-re`, partner, choice[answer].reply)]
  }
  return [
    ...(answer === 'miss'
      ? [speech(`${key}-me`, 'you', choice.miss), speech(`${key}-re`, partner, choice.miss.reply)]
      : [speech(`${key}-help`, partner, helpLine(choice.best, partner))]),
    speech(`${key}-me2`, 'you', choice.best),
    speech(`${key}-re2`, partner, choice.best.reply),
  ]
}

/**
 * これまでの会話を、画面に出す並びにする。
 *   scene … 場面の説明、line … 相手のせりふ、mine … 自分のせりふ、answered … 答え終えた問題（解説を開く所）
 */
export function sessionBlocks(current) {
  const blocks = []
  const episode = current.kind === 'scene' ? conversationEpisode(current.episode) : null
  const scene = episode ? sceneOf(current.stay, episode.id) : null
  let opened = false
  if (current.kind === 'visit') {
    const { kind } = CONVERSATION_PEOPLE[current.person]
    const greeting = conversationGreeting(kind, current.times)
    if (greeting) blocks.push(speech('hello', current.person, greeting))
    const remark = current.before ? conversationRemark(kind, current.before) : null
    if (remark) blocks.push(speech('remark', current.person, remark))
  }
  current.items.slice(0, current.cursor + 1).forEach((item, index) => {
    const content = contentOf(item)
    if (item.type === 'turn' && episode && !opened) {
      opened = true
      blocks.push(narration('call', episode.call))
      const greeting = scene?.greet ? conversationGreeting(CONVERSATION_PEOPLE[scene.greet].kind, current.times) : null
      if (greeting) blocks.push(speech('hello', scene.greet, greeting))
    }
    if (item.type === 'turn' && current.kind === 'practice') blocks.push(narration(`p${index}`, conversationEpisode(content.turn.episode).title))
    if (content.setup) blocks.push(narration(`s${index}`, content.setup))
    blocks.push(...cueBlocks(`q${index}`, content.cue))
    const answer = current.answers[index]
    if (answer) {
      blocks.push(...answerBlocks(`q${index}`, item, content, answer))
      blocks.push({ key: `a${index}`, type: 'answered', index })
    }
  })
  return blocks
}

/** 答え合わせに出す中身：選択肢ごとの理由と、使った表現の解説。 */
export function reviewOf(current, index) {
  const item = current.items[index]
  const content = contentOf(item)
  return {
    id: item.id,
    type: item.type,
    answer: current.answers[index] ?? null,
    goal: content.goal,
    choices: shownChoices(current, index),
    expressions: content.turn.expressions.map(conversationExpression),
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

/** 終えた会話を滞在の記録に入れ、広がったものをまとめる。 */
export function finishSession(before, current) {
  const base = before ?? emptyConversationStay()
  const grade = sessionGrade(current)
  if (current.kind === 'practice') return { stay: base, report: { grade, opened: [], invited: [], people: [], places: [], skills: [] } }

  let queue = [...base.queue]
  const reviewed = { ...base.reviewed }
  current.items.forEach((item, index) => {
    const answer = current.answers[index]
    queue = queue.filter((id) => id !== item.id)
    if (answer !== 'best') queue.push(item.id)
    if (item.type === 'again') reviewed[item.id] = (reviewed[item.id] ?? 0) + 1
  })

  const met = { ...base.met }
  const last = { ...base.last }
  const meet = (person) => {
    met[person] = timesMet(current.stay, { met }, person) + 1
    last[person] = grade
  }
  const next = { ...base, queue, reviewed, met, last }
  if (current.kind === 'scene') {
    const episode = conversationEpisode(current.episode)
    speakersOf(episode).forEach(meet)
    next.order = base.done[episode.id] ? base.order : [...base.order, episode.id]
    next.done = { ...base.done, [episode.id]: better(base.done[episode.id], grade) }
    next.since = current.items.some((item) => item.type === 'again') ? 0 : base.since + 1
  }
  if (current.kind === 'visit') meet(current.person)

  const was = (values) => new Set(values)
  const stayId = current.stay
  const openBefore = was(openScenes(stayId, base).map((scene) => scene.id))
  const placesBefore = was(placesInReach(stayId, base))
  const peopleBefore = was(Object.keys(CONVERSATION_PEOPLE).filter((person) => knows(stayId, base, person)))
  const skillsBefore = was(conversationSkills(stayId, base))
  return {
    stay: next,
    report: {
      grade,
      dayBefore: stayDay(stayId, base),
      day: stayDay(stayId, next),
      opened: openScenes(stayId, next).map((scene) => scene.id).filter((id) => !openBefore.has(id) && id !== current.episode),
      invited: conversationStay(stayId).invites.filter((invite) => (
        invite.from === current.episode && next.done[invite.from] === 'best' && base.done[invite.from] !== 'best' && !next.done[invite.to]
      )),
      people: peopleMet(next).filter((person) => !peopleBefore.has(person)),
      places: placesInReach(stayId, next).filter((place) => !placesBefore.has(place)),
      skills: conversationSkills(stayId, next).filter((id) => !skillsBefore.has(id)),
      finished: stayFinished(stayId, next) && !stayFinished(stayId, base),
    },
  }
}
