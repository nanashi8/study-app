// 話題の会話（topics-*.js）の書き方の型（requests/2026-12-24-conversation-endless-routes.json）。
//
// 場所が変わらなくても、「By the way, ...」から始まる短い会話。同じ場所で、同じ人と話す。
//   topic(id, 題, [あなたが話題を変えるせりふ, 和訳], [問い5つ], { not: 出さない相手 })
//   問いは build-talk.js の talk で書き、相手は 'p'（いま話している人）にする。だれが相手でも読めるように、
//   相手の名前・年齢・家族・仕事・飼っている動物など、人によってちがうことは書かない。
// 和訳の口調は相手で変わるので、{ていねい|くだけた} と並べて書く。
//   相手のせりふ … people.js の plain の人は くだけた、ほかの人は ていねい
//   あなたのせりふ … 友だちと、カーター家の男の子・日本のお父さんには くだけた、ほかの人には ていねい
import { CONVERSATION_PEOPLE } from './people.js'

const quoted = (en) => en.replace(/(^|[\s(])"/g, '$1“').replaceAll('"', '”')

export const topic = (id, title, [en, ja], talks, { not = [] } = {}) => ({
  id, title, stage: id.startsWith('j') ? 'junior' : 'senior', not,
  open: { en: quoted(en), ja },
  talks: talks.map((talk, index) => ({ ...talk, id: `${id}:${index + 1}`, topic: id })),
})

/** 和訳の {ていねい|くだけた} を、どちらかにそろえる。 */
export const inTone = (ja, casual) => ja.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, casual ? '$2' : '$1')

/** その人が、くだけた言い方で話すか。 */
export const speaksCasually = (person) => CONVERSATION_PEOPLE[person].plain === true

/** あなたが、その人にくだけた言い方で話すか。 */
export const talkedToCasually = (person) => CONVERSATION_PEOPLE[person].kind === 'friend' || person === 'noah' || person === 'dad'
