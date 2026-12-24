// 話題の会話の全部。高校受験20・大学受験20（requests/2026-12-24-conversation-endless-routes.json）。
import junior1 from './topics-j1.js'
import junior2 from './topics-j2.js'
import senior1 from './topics-s1.js'
import senior2 from './topics-s2.js'

export const CONVERSATION_TOPICS = Object.freeze([...junior1, ...junior2, ...senior1, ...senior2])
export const CONVERSATION_TOPIC_TALKS = Object.freeze(CONVERSATION_TOPICS.flatMap((topic) => topic.talks))

const topics = new Map(CONVERSATION_TOPICS.map((topic) => [topic.id, topic]))
const talks = new Map(CONVERSATION_TOPIC_TALKS.map((talk) => [talk.id, talk]))
export const conversationTopic = (id) => topics.get(id) ?? null
export const conversationTopicTalk = (id) => talks.get(id) ?? null
