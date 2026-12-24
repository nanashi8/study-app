#!/usr/bin/env node
// 会話表現の教材（src/data/conversation）の検査と、全文を通しで読んだ記録（docs/audits/conversation-story-review.json）の道具。
// 依頼台帳 requests/2026-12-23-conversation-story.json の all-read。テストは tests/conversation-story-review.test.mjs。
//
//   読むこと：せりふが前後とつながっているか、ぴったりの答えが1つに決まるか（惜しい・ちがう答えも正解にならないか）、
//   英語が自然か、和訳がずれていないか、理由がその選択肢のことを言っているか、相手の返事が選んだ言い方を受けているか、
//   話す人の役どころと言葉遣いが合っているか、復習の別の会話が初めて読んでも分かるか、
//   相手の気持ちが、選んだ言い方を聞いた人の気持ちとして合っているか。
//   選び方ごとに会話をつなげて読む記録は、conversation-joints.mjs が別に持つ。
//
//   node scripts/checks/conversation-story.mjs                … 記録と今の中身の食いちがいを並べる
//   node scripts/checks/conversation-story.mjs --show j2-08 … … 問題の全文を読みやすく並べる（場面の id でもよい）
//   node scripts/checks/conversation-story.mjs --stamp j2-08 … … 読み直したものの指紋を押す（--stamp all で全部）
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { CONVERSATION_EPISODES, CONVERSATION_EXPRESSIONS, CONVERSATION_TOPICS, CONVERSATION_TURNS } from '../../src/data/conversation/index.js'
import { CONVERSATION_GREETINGS, CONVERSATION_PARTINGS, CONVERSATION_REMARKS, CONVERSATION_UNKNOWN_THOUGHTS } from '../../src/data/conversation/greetings.js'
import { CONVERSATION_PEOPLE, CONVERSATION_PLACES } from '../../src/data/conversation/people.js'
import { CONVERSATION_FUNCTION_GROUPS, CONVERSATION_SCENES } from '../../src/data/conversation/functions.js'
import { CONVERSATION_SIDES } from '../../src/data/conversation/sides.js'
import {
  CONVERSATION_ASKS,
  CONVERSATION_ENTERS,
  CONVERSATION_INVITED_ENTERS,
  CONVERSATION_PARTINGS as CONVERSATION_LINK_PARTINGS,
  CONVERSATION_QUESTIONS,
  CONVERSATION_SEND_OFFS,
  CONVERSATION_TOPIC_ASKS,
  CONVERSATION_TOPIC_LEADS,
  CONVERSATION_TRIP_ASKS,
} from '../../src/data/conversation/links.js'
import { CONVERSATION_NOT_VISITED, CONVERSATION_STAYS } from '../../src/data/conversation/stays.js'
import { CONVERSATION_PLANS } from '../../src/data/conversation/talks.js'

const REVIEW_PATH = new URL('../../docs/audits/conversation-story-review.json', import.meta.url)
const fingerprint = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16)

// 選択肢の key は程度と並びから決まるので、指紋に入れない。
const plainTurn = (turn) => ({ ...turn, choices: turn.choices.map(({ key, ...choice }) => choice), again: { ...turn.again, choices: turn.again.choices.map(({ key, ...choice }) => choice) } })

/** 読む単位の全件：問題（別の会話の復習・相手の気持ちも含む）・場面の始まりと終わりと気持ちの選択・場面ごとの進み（talk:。足した問いと分かれ道）・気持ちだけを選ぶ場面・話題の会話（topic:）・会話から会話へのつなぎ（link:）・表現の解説・範囲と人とあいさつの言葉。 */
export function conversationReviewUnits() {
  return new Map([
    ...CONVERSATION_TURNS.map((turn) => [turn.id, plainTurn(turn)]),
    ...CONVERSATION_EPISODES.map(({ turns, items, kind, ...episode }) => [episode.id, { ...episode, turns: turns.map((turn) => turn.id) }]),
    ...Object.values(CONVERSATION_PLANS).map((plan) => [`talk:${plan.episode}`, plan]),
    ...CONVERSATION_SIDES.map((side) => [side.id, side]),
    ...CONVERSATION_EXPRESSIONS.map((item) => [`x:${item.id}`, item]),
    ...Object.values(CONVERSATION_STAYS).map((stay) => [`stay:${stay.id}`, stay]),
    ...CONVERSATION_TOPICS.map((topic) => [`topic:${topic.id}`, topic]),
    ...Object.keys(CONVERSATION_ENTERS).map((id) => [`link:${id}`, [CONVERSATION_ENTERS[id], CONVERSATION_INVITED_ENTERS[id] ?? null, CONVERSATION_ASKS[id], CONVERSATION_TRIP_ASKS[id] ?? null]]),
    ['links', { CONVERSATION_QUESTIONS, CONVERSATION_TOPIC_ASKS, CONVERSATION_TOPIC_LEADS, CONVERSATION_SEND_OFFS, CONVERSATION_LINK_PARTINGS }],
    ['not-visited', CONVERSATION_NOT_VISITED],
    ['people', { CONVERSATION_PEOPLE, CONVERSATION_PLACES }],
    ['functions', { CONVERSATION_FUNCTION_GROUPS, CONVERSATION_SCENES }],
    ['greetings', { CONVERSATION_GREETINGS, CONVERSATION_REMARKS, CONVERSATION_PARTINGS, CONVERSATION_UNKNOWN_THOUGHTS }],
  ])
}

export const readConversationReview = () => (existsSync(REVIEW_PATH) ? JSON.parse(readFileSync(REVIEW_PATH, 'utf8')) : { read: {}, fixes: [] })

export function conversationReviewProblems(ledger = readConversationReview()) {
  const units = conversationReviewUnits()
  const problems = []
  for (const [id, value] of units) {
    const recorded = ledger.read?.[id]
    if (!recorded) problems.push(`${id}: 読んだ記録がない`)
    else if (recorded !== fingerprint(value)) problems.push(`${id}: 読んだあとに変わった（読み直して --stamp ${id}）`)
  }
  for (const id of Object.keys(ledger.read ?? {})) if (!units.has(id)) problems.push(`${id}: 記録にあるが、教材にない`)
  for (const [index, fix] of (ledger.fixes ?? []).entries()) {
    if (!fix.where?.length || !fix.what?.trim() || !fix.fix?.trim()) problems.push(`fixes[${index}]: where・what（見つけたこと）・fix（直し方）がそろっていない`)
    for (const id of fix.where ?? []) if (!units.has(id)) problems.push(`fixes[${index}]: ${id} は教材にない`)
  }
  return problems
}

const nameOf = (who) => CONVERSATION_PEOPLE[who].name || '（場面）'

function show(turn) {
  const line = ({ who, en, ja }) => `  ${nameOf(who)}: ${en ?? ''} ／ ${ja}`
  return [
    `■ ${turn.id}（${turn.episode}） ${turn.expressions.join('・')}`,
    ...turn.cue.map(line),
    `  ＞ ${turn.goal}`,
    ...turn.choices.map((choice) => `  [${choice.grade}] ${choice.en} ／ ${choice.ja}\n      返事: ${choice.reply.en} ／ ${choice.reply.ja}\n      理由: ${choice.why}\n      気持ち: ${choice.thought}`),
    `  復習：${turn.again.setup}`,
    ...turn.again.cue.map(line),
    `  ＞ ${turn.again.goal}`,
    ...turn.again.choices.map((choice) => `  [${choice.grade}] ${choice.en} ／ ${choice.ja} … ${choice.why}\n      気持ち: ${choice.thought}`),
  ].join('\n')
}

/** 場面の進み：足した問いと分かれ道を、出る順に並べる。 */
function showPlan(plan) {
  const line = ({ who, en, ja }) => `  ${nameOf(who)}: ${en ?? ''} ／ ${ja}`
  const talks = new Map(plan.talks.map((talk) => [talk.id, talk]))
  const showTalk = (id) => {
    const talk = talks.get(id)
    return [
      `・${id}`,
      ...talk.cue.map(line),
      `  ＞ ${talk.goal}`,
      ...talk.choices.map((choice) => `  [${choice.key}] ${choice.en} ／ ${choice.ja}\n      返事: ${choice.reply.en} ／ ${choice.reply.ja}${choice.why ? `\n      理由: ${choice.why}` : ''}${choice.thought ? `\n      気持ち: ${choice.thought}` : ''}${choice.invite ? `\n      さそい（${choice.invite.to}）: ${choice.invite.line.en} ／ ${choice.invite.line.ja}` : ''}`),
      ...Object.entries(talk.routes ?? {}).flatMap(([route, items]) => [`  ── 道 ${route}`, ...items.map((item) => showTalk(item.id))]),
    ].join('\n')
  }
  return [`■ talk:${plan.episode}（${plan.kind}）`, ...plan.items.map((item) => (item.type === 'turn' ? `・${item.id}（場面の問題）` : showTalk(item.id)))].join('\n')
}

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
  const [mode, ...ids] = process.argv.slice(2)
  const ledger = readConversationReview()
  if (mode === '--show') {
    console.log([
      ...CONVERSATION_TURNS.filter((turn) => ids.includes(turn.id) || ids.includes(turn.episode)).map(show),
      ...Object.values(CONVERSATION_PLANS).filter((plan) => ids.includes(plan.episode) || ids.includes(`talk:${plan.episode}`)).map(showPlan),
    ].join('\n\n'))
  } else if (mode === '--stamp') {
    const units = conversationReviewUnits()
    const targets = ids.includes('all') ? [...units.keys()] : ids
    for (const id of targets) if (!units.has(id)) throw new Error(`教材にない: ${id}`)
    const read = { ...ledger.read, ...Object.fromEntries(targets.map((id) => [id, fingerprint(units.get(id))])) }
    const next = {
      readMe: '会話表現の教材の全文を通しで読んだ記録。read は 問題（別の会話の復習も含む）・場面・話題・つなぎ・表現・範囲・人・あいさつ ごとの中身の指紋、fixes は読んで直したこと。中身を変えたら読み直して node scripts/checks/conversation-story.mjs --stamp <id>。',
      read: Object.fromEntries([...units.keys()].filter((id) => read[id]).map((id) => [id, read[id]])),
      fixes: ledger.fixes ?? [],
    }
    writeFileSync(REVIEW_PATH, `${JSON.stringify(next, null, 2)}\n`)
    console.log(`押した記録 ${Object.keys(next.read).length}件`)
  } else {
    const problems = conversationReviewProblems(ledger)
    if (problems.length) {
      console.error(`❌ 会話表現の読んだ記録と中身が合わない ${problems.length}件\n${problems.slice(0, 40).join('\n')}`)
      process.exitCode = 1
    } else {
      console.log(`✅ 会話表現：表現${CONVERSATION_EXPRESSIONS.length}・場面${CONVERSATION_EPISODES.length}・問題${CONVERSATION_TURNS.length}（別の会話の復習も同じ数）・気持ちだけを選ぶ場面${CONVERSATION_SIDES.length}・話題${CONVERSATION_TOPICS.length}・つなぎ${Object.keys(CONVERSATION_ENTERS).length}を読んだ記録が、今の中身と合っています`)
    }
  }
}
