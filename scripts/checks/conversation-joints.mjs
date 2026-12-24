#!/usr/bin/env node
// 会話表現の教材の、会話のつなぎ目の検査と、つなげて読んだ記録（docs/audits/conversation-story-joints.json）の道具。
// 依頼台帳 requests/2026-12-23-conversation-flow-relations.json の joints-read。テストは tests/conversation-story-joints.test.mjs。
//
//   一文ずつは正しくても、選んだ答えによって前後がつながらないことがある（例：「車で寝ていいわよ」の次が「少しずつ身につくわ。帰りましょう」）。
//   そこで、実際の会話で隣り合う2つの文の組（つなぎ目）を、選び方の全件から集め、会話の単位ごとに指紋を押す。
//
//   読むこと：前の返事が質問で終わったのに答えないまま次へ移らないか、場所・時間・人が説明なしに変わらないか、
//   英語をほめる・はげます言葉が前の話と関係なく始まらないか、別れのせりふのあとに話が続いておかしくないか。
//
//   相手のせりふが質問で終わったのに、あなたが答えないまま次へ移る所は、機械で全部集める（openQuestions）。
//   どう受けているかを記録の questions に書く。書けないものは、返事か前置きを直す。
//
//   node scripts/checks/conversation-joints.mjs                  … 記録と今の中身の食いちがいを並べる
//   node scripts/checks/conversation-joints.mjs --show j1-airport … つなぎ目を、選び方ごとに並べる（すべては all）
//   node scripts/checks/conversation-joints.mjs --seams j1-airport … つなぎ目を、あとの文ごとにまとめ、前に来る文を全部並べる（問いと選択肢、
//                                                                 選択肢とその返事の組は conversation-story.mjs --show で読む）
//   node scripts/checks/conversation-joints.mjs --stamp j1-airport … 読んだ単位の指紋を押す（すべては all）
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { CONVERSATION_EPISODES, CONVERSATION_TURNS, conversationFork } from '../../src/data/conversation/index.js'
import { CONVERSATION_GREETINGS } from '../../src/data/conversation/greetings.js'
import { CONVERSATION_PEOPLE } from '../../src/data/conversation/people.js'
import { CONVERSATION_SIDES } from '../../src/data/conversation/sides.js'
import { CONVERSATION_STAYS, CONVERSATION_STAY_IDS } from '../../src/data/conversation/stays.js'
import {
  advanceSession,
  answerSession,
  pickIndex,
  pickSession,
  reviewOf,
  sessionBlocks,
  sessionComplete,
  startScene,
  startSide,
  startVisit,
  startWalk,
  stayInvites,
} from '../../src/lib/conversationStory.js'
import { emptyConversationStay } from '../../src/lib/conversationStoryState.js'

const REVIEW_PATH = new URL('../../docs/audits/conversation-story-joints.json', import.meta.url)
const fingerprint = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16)
const ANSWERS = ['best', 'okay', 'miss', 'unknown']
const PICKS = [0, 1, 2]

const nameOf = (who) => CONVERSATION_PEOPLE[who].name
const textOf = (block) => (block.type === 'scene' ? `（${block.ja}）` : `${nameOf(block.who)}: ${block.en} ／ ${block.ja}`)

/** 会話を最後まで進める。choose は、いまの会話から答え（best など）か、気持ちの選択の番号を返す。 */
export function playThrough(start, choose) {
  let session = start
  for (;;) {
    const choice = choose(session)
    session = pickIndex(session) < 0 ? answerSession(session, choice) : pickSession(session, choice)
    if (sessionComplete(session)) return session
    const next = advanceSession(session)
    if (next === session) throw new Error(`会話が進まない: ${session.kind} ${session.episode ?? session.side ?? session.person} ${choice}`)
    session = next
  }
}

/** その会話で、いま見ている問いの選択肢の key（わからないも入れる）。 */
const keysOf = (session) => [...reviewOf(session, session.cursor).choices.map((choice) => choice.key), ...(session.items[session.cursor].type === 'retry' ? [] : ['unknown'])]

/** ふだんの答え方。wanted の程度の選択肢がなければ、ぴったり。分かれ道では route を選ぶ。 */
function usual(session, wanted, route) {
  const keys = keysOf(session)
  const grade = wanted === 'mixed' ? ['best', 'okay'][session.cursor % 2] : wanted
  if (keys.includes(route)) return route
  return keys.includes(grade) ? grade : keys.find((key) => /^[acd]$/.test(key)) ?? 'best'
}

/**
 * 場面の選び方。隣り合う2つの文は、1つの問いの答え方と、そのあとの問い（道で決まる）だけで決まるので、
 * 道ごとに、1か所ずつ全部の答え方を試し、終わりは最後の答え方 × 場面の出来 × 気持ちの選択3つを試せば、全部の組が出る。
 */
function scenePlays(stayId, stay, episode) {
  const plays = []
  const forkId = conversationFork(episode.id)?.id
  for (const route of forkId ? Object.keys(conversationFork(episode.id).routes) : ['none']) {
    const seen = new Map() // 問い → 選べる答え
    const start = () => startScene(stayId, stay, episode.id)
    const run = (answerOf, pick) => playThrough(start(), (session) => {
      if (pickIndex(session) >= 0) return pick
      const item = session.items[session.cursor]
      if (item.type !== 'retry') seen.set(item.id, keysOf(session))
      return answerOf(session, item)
    })
    plays.push(run((session) => usual(session, 'best', route), 0))
    // 別れの前の最後の問い（分かれ道で終わる場面では、道の最後の問い）
    const last = [...seen.keys()].at(-1)
    for (const [id, keys] of [...seen]) for (const key of keys) {
      if (/^[acd]$/.test(key)) continue
      plays.push(run((session, item) => (item.id === id && item.type !== 'retry' ? key : usual(session, 'best', route)), 0))
    }
    for (const key of seen.get(last)) for (const wanted of ['best', 'mixed', 'okay', 'miss']) for (const pick of PICKS) {
      plays.push(run((session, item) => (item.id === last && item.type !== 'retry' && keysOf(session).includes(key) ? key : usual(session, wanted, route)), pick))
    }
  }
  return plays
}

/** 会話の並びの、実際に隣り合う文の組（説明と答え合わせの欄は、文ではないので飛ばす）。 */
export function jointsOf(blocks) {
  const lines = blocks.filter((block) => block.type !== 'answered' && block.type !== 'picked')
  return lines.slice(1).map((block, index) => ({ key: block.key, text: `${textOf(lines[index])}\n    → ${textOf(block)}` }))
}

const collect = (joints, blocks) => { for (const { text } of jointsOf(blocks)) joints.add(text) }

const stayOf = (episode) => CONVERSATION_STAY_IDS.find((id) => CONVERSATION_STAYS[id].scenes.some((scene) => scene.id === episode.id))

const invitesFrom = (episode) => CONVERSATION_STAY_IDS.flatMap(stayInvites).filter((invite) => invite.from === episode.id)

/** さそいの行き先のうち、もう終えている場面の、全部の組み合わせ。2人がさそう場面では、1人だけがさそうこともある。 */
function doneTargets(episode) {
  const targets = [...new Set(invitesFrom(episode).map((invite) => invite.to))]
  return Array.from({ length: 2 ** targets.length }, (_, bits) => Object.fromEntries(targets.filter((_id, index) => bits & (1 << index)).map((id) => [id, 'best'])))
}

function sceneJoints(episode) {
  const stayId = stayOf(episode)
  const scene = CONVERSATION_STAYS[stayId].scenes.find((item) => item.id === episode.id)
  const joints = new Set()
  // 会った回数：初めて・2回目・3回目・4回目から（あいさつが入れかわる分）
  const times = scene.greet ? [0, 1, 2, 3, 4, 5, 6] : [0]
  for (const met of times) {
    const stay = { ...emptyConversationStay(), met: met ? { [scene.greet]: met } : {} }
    const plays = met
      ? ANSWERS.map((answer) => playThrough(startScene(stayId, stay, episode.id), (session) => (pickIndex(session) >= 0 ? 0 : keysOf(session).includes(answer) ? answer : usual(session, 'best'))))
      : scenePlays(stayId, stay, episode)
    for (const session of plays) {
      const close = friendly(stay, episode)
      // 仲が浅いとき・仲が深くてさそわれるとき・さそいの行き先のどれか（全部の組み合わせ）を、もう終えているとき
      for (const before of [stay, ...doneTargets(episode).map((done) => ({ ...close, done }))]) collect(joints, sessionBlocks(session, before))
    }
  }
  return [...joints]
}

/** その場面の続き・さそいが出るだけ仲が深い記録（会いに行った回数と、組の仲は前の場面の選択で作る）。 */
function friendly(stay, episode) {
  const wanted = new Set([episode.moment.close?.bond, ...invitesFrom(episode).map((invite) => invite.line.who)])
  const hearts = {}
  for (const other of CONVERSATION_EPISODES) {
    if (other.stage !== episode.stage || other.id === episode.id) continue
    const picks = PICKS.filter((pick) => Object.keys(other.moment.says[pick].bonds).some((bond) => wanted.has(bond)))
    if (picks.length) hearts[other.id] = picks
  }
  return { ...stay, hearts }
}

function sideJoints(side) {
  const joints = new Set()
  for (const a of PICKS) for (const b of PICKS) for (const c of PICKS) {
    const picks = [a, b, c]
    collect(joints, sessionBlocks(playThrough(startSide(side.stay, side.id), (session) => picks[pickIndex(session)])))
  }
  return [...joints]
}

/** 別の会話の復習1つ：前置き → 場面の説明 → せりふ → 選んだ言い方（わからないのときは助け舟）。 */
function reviewJoints(turn) {
  const joints = new Set()
  const stay = { ...emptyConversationStay(), done: { [turn.episode]: 'okay' }, order: [turn.episode], queue: [turn.id] }
  const base = startWalk(stayOf({ id: turn.episode }), { ...stay, met: Object.fromEntries(Object.keys(CONVERSATION_PEOPLE).map((id) => [id, 1])) })
  const alone = { ...base, items: [{ type: 'again', id: turn.id }] }
  for (const answer of ANSWERS) collect(joints, sessionBlocks(playThrough(alone, () => answer)))
  return [...joints]
}

/** 会いに行く会話の、あいさつ・一言・前置き・別れ。役どころごとに、回数と前の出来の全部。 */
function visitJoints(kind) {
  const joints = new Set()
  for (const stayId of CONVERSATION_STAY_IDS) {
    const { scenes } = CONVERSATION_STAYS[stayId]
    const done = Object.fromEntries(scenes.map((scene) => [scene.id, 'best']))
    for (const person of Object.keys(CONVERSATION_PEOPLE).filter((id) => CONVERSATION_PEOPLE[id].kind === kind)) {
      for (let met = 1; met <= 7; met += 1) for (const grade of ['best', 'okay', 'miss']) {
        const stay = { ...emptyConversationStay(), done, order: scenes.map((scene) => scene.id), met: { [person]: met }, last: { [person]: grade } }
        const session = startVisit(stayId, stay, person)
        if (!session) continue
        const blocks = sessionBlocks(playThrough(session, () => 'best'), stay)
        const head = blocks.findIndex((block) => block.key === 'reviews')
        collect(joints, blocks.slice(0, head + 1))
        joints.add(`（復習の会話の終わり）\n    → ${textOf(blocks.at(-1))}`)
      }
    }
  }
  return [...joints]
}

let cache = null
/** 読む単位ごとの、つなぎ目の全件。 */
export function conversationJoints() {
  cache ??= new Map([
    ...CONVERSATION_EPISODES.map((episode) => [episode.id, sceneJoints(episode)]),
    ...CONVERSATION_SIDES.map((side) => [side.id, sideJoints(side)]),
    ...CONVERSATION_TURNS.map((turn) => [`again:${turn.id}`, reviewJoints(turn)]),
    ...Object.keys(CONVERSATION_GREETINGS).map((kind) => [`visit:${kind}`, visitJoints(kind)]),
  ])
  return cache
}

const HELP = 'Take your time. You can say, '

/** 相手のせりふが質問で終わり、次があなたの答えではない所（「わからない」の助け舟は除く）。単位ごとに、せりふを並べる。 */
export function openQuestions() {
  const found = []
  for (const [id, joints] of conversationJoints()) {
    const asked = new Set()
    for (const joint of joints) {
      const [before, after] = joint.split('\n    → ').map((line) => line.split(' ／ ')[0])
      if (/^（|^Sora: /.test(before) || !/\?”?$/.test(before) || after.startsWith('Sora: ') || after.includes(HELP)) continue
      asked.add(before)
    }
    if (asked.size) found.push([id, [...asked].sort()])
  }
  return new Map(found)
}

export const readJointReview = () => (existsSync(REVIEW_PATH) ? JSON.parse(readFileSync(REVIEW_PATH, 'utf8')) : { read: {}, fixes: [] })

export function conversationJointProblems(ledger = readJointReview()) {
  const units = conversationJoints()
  const problems = []
  for (const [id, joints] of units) {
    const recorded = ledger.read?.[id]
    if (!recorded) problems.push(`${id}: つなげて読んだ記録がない`)
    else if (recorded !== fingerprint([...joints].sort())) problems.push(`${id}: 読んだあとに、つなぎ目が変わった（--show ${id} で読み直して --stamp ${id}）`)
  }
  for (const id of Object.keys(ledger.read ?? {})) if (!units.has(id)) problems.push(`${id}: 記録にあるが、教材にない`)
  const questions = openQuestions()
  for (const [id, asked] of questions) for (const line of asked) {
    if ((ledger.questions?.[id]?.[line] ?? '').length < 6) problems.push(`${id}: 質問に答えないまま次へ移る（どう受けているかを questions に書くか、直す）「${line}」`)
  }
  for (const [id, rows] of Object.entries(ledger.questions ?? {})) for (const line of Object.keys(rows)) {
    if (!questions.get(id)?.includes(line)) problems.push(`${id}: questions にあるが、今の会話にない「${line}」`)
  }
  for (const [index, fix] of (ledger.fixes ?? []).entries()) {
    if (!fix.where?.length || !fix.what?.trim() || !fix.fix?.trim()) problems.push(`fixes[${index}]: where・what・fix がそろっていない`)
    for (const id of fix.where ?? []) if (!units.has(id)) problems.push(`fixes[${index}]: ${id} は教材にない`)
  }
  return problems
}

/** あとの文ごとに、前に来る文を全部まとめる。あなたの言い方と、その返事の組は除く。 */
function seams(joints) {
  const groups = new Map()
  for (const joint of joints) {
    const [before, after] = joint.split('\n    → ')
    if (/^Sora: /.test(before) || /^Sora: /.test(after)) continue
    groups.set(after, [...(groups.get(after) ?? []), before])
  }
  return [...groups].map(([after, befores]) => `  ▼ ${after}\n${befores.map((before) => `      ${before.split(' ／ ')[0]}`).join('\n')}`).join('\n')
}

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
  const [mode, ...ids] = process.argv.slice(2)
  const units = conversationJoints()
  const targets = ids.includes('all') ? [...units.keys()] : ids
  for (const id of targets) if (!units.has(id)) throw new Error(`教材にない: ${id}`)
  const total = [...units.values()].reduce((sum, joints) => sum + joints.length, 0)
  if (mode === '--show') {
    console.log(targets.map((id) => `■ ${id}\n${units.get(id).map((joint) => `  ${joint}`).join('\n')}`).join('\n\n'))
  } else if (mode === '--seams') {
    console.log(targets.map((id) => `■ ${id}\n${seams(units.get(id))}`).join('\n\n'))
  } else if (mode === '--stamp') {
    const ledger = readJointReview()
    const read = { ...ledger.read, ...Object.fromEntries(targets.map((id) => [id, fingerprint([...units.get(id)].sort())])) }
    const next = {
      readMe: '会話表現の教材の会話を、選び方ごとにつなげて読んだ記録。read は 場面・仲で開く場面・別の会話の復習（again:）・会いに行く会話のあいさつ（visit:）ごとの、隣り合う文の組の指紋、questions は 相手の質問で終わって次へ移る所を、どう受けているか、fixes は読んで直したこと。文を変えたら node scripts/checks/conversation-joints.mjs --show <id> で読み直して --stamp <id>。',
      read: Object.fromEntries([...units.keys()].filter((id) => read[id]).map((id) => [id, read[id]])),
      questions: ledger.questions ?? {},
      fixes: ledger.fixes ?? [],
    }
    writeFileSync(REVIEW_PATH, `${JSON.stringify(next, null, 2)}\n`)
    console.log(`押した記録 ${Object.keys(next.read).length}件（つなぎ目 ${total}）`)
  } else {
    const problems = conversationJointProblems()
    if (problems.length) {
      console.error(`❌ 会話表現のつなげて読んだ記録と中身が合わない ${problems.length}件\n${problems.slice(0, 40).join('\n')}`)
      process.exitCode = 1
    } else console.log(`✅ 会話表現：${units.size}の会話のつなぎ目 ${total}組を、つなげて読んだ記録が今の中身と合っています`)
  }
}
