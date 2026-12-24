// 会話表現の教材の全文を通しで読んだ記録（requests/2026-12-23-conversation-story.json の all-read）。
// 問題・別の会話の復習・場面・表現の解説・話題・つなぎ・範囲・人・あいさつのどれかが変わると、読み直して印を押すまで止まる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { conversationReviewProblems, conversationReviewUnits, readConversationReview } from '../scripts/checks/conversation-story.mjs'
import { CONVERSATION_EPISODES, CONVERSATION_EXPRESSIONS, CONVERSATION_TOPICS, CONVERSATION_TURNS } from '../src/data/conversation/index.js'
import { CONVERSATION_ENTERS } from '../src/data/conversation/links.js'
import { CONVERSATION_SIDES } from '../src/data/conversation/sides.js'

// 会話を続ける問いと分かれ道は、場面ごとにまとめて読む
const CONVERSATION_TALK_SCENES = CONVERSATION_EPISODES.filter((episode) => episode.items.some((item) => item.type === 'talk')).length

test('全問・全場面・全話題・全部のつなぎ・全表現の言葉を読んだ記録が、今の中身と合っている', () => {
  const units = conversationReviewUnits()
  assert.equal(units.size, CONVERSATION_TURNS.length + CONVERSATION_EPISODES.length + CONVERSATION_EXPRESSIONS.length + CONVERSATION_SIDES.length + CONVERSATION_TALK_SCENES + CONVERSATION_TOPICS.length + Object.keys(CONVERSATION_ENTERS).length + 7)
  assert.deepEqual(conversationReviewProblems(), [])
  assert.ok(readConversationReview().fixes.length > 0)
})

test('中身が変わると、読んだ記録が合わなくなる', () => {
  const ledger = structuredClone(readConversationReview())
  ledger.read['j1-01'] = '0000000000000000'
  delete ledger.read['x:may-i']
  ledger.read['j9-99'] = '0000000000000000'
  const problems = conversationReviewProblems(ledger)
  assert.equal(problems.length, 3)
  assert.match(problems.join('\n'), /j1-01: 読んだあとに変わった/)
  assert.match(problems.join('\n'), /x:may-i: 読んだ記録がない/)
  assert.match(problems.join('\n'), /j9-99: 記録にあるが、教材にない/)
})
