// 言語の働き。学習指導要領（中学校・高等学校の外国語）の「言語の働きの例」の全項目に、
// 会話で欠かせない あいさつ・別れ・励まし・祝い を足した。表現の一覧はこの並びで分ける。
export const CONVERSATION_FUNCTION_GROUPS = Object.freeze([
  {
    id: 'smooth',
    label: '会話を始める・続ける',
    functions: [
      ['greet', 'あいさつをする'], ['call', '話しかける'], ['aizuchi', '相づちを打つ'], ['askback', '聞き直す'],
      ['repeat', '繰り返して確かめる'], ['rephrase', '言い換える'], ['develop', '話題を広げる'], ['shift', '話題を変える'],
      ['close', '話を終える・別れる'],
    ],
  },
  {
    id: 'feeling',
    label: '気持ちを伝える',
    functions: [
      ['thank', 'お礼を言う'], ['apologize', '謝る'], ['praise', 'ほめる'], ['complain', '苦情を言う'], ['welcome', '歓迎する'],
      ['empathize', '共感する'], ['hope', '望む'], ['surprise', '驚く'], ['worry', '心配する'], ['encourage', '励ます'],
      ['congratulate', '祝う'],
    ],
  },
  {
    id: 'fact',
    label: '事実を伝える',
    functions: [
      ['explain', '説明する'], ['report', '報告する'], ['present', '発表する'], ['describe', '様子を伝える'],
      ['reason', '理由を述べる'], ['summarize', '要約する'], ['correct', '訂正する'],
    ],
  },
  {
    id: 'thought',
    label: '考えを伝える',
    functions: [
      ['propose', '提案する'], ['offer', '申し出る'], ['promise', '約束する'], ['opinion', '意見を言う'], ['agree', '賛成する'],
      ['disagree', '反対する'], ['accept', '引き受ける'], ['decline', '断る'], ['assert', '主張する'], ['infer', '推し量る'],
      ['suppose', '仮定する'],
    ],
  },
  {
    id: 'move',
    label: '相手に働きかける',
    functions: [
      ['ask', '質問する'], ['request', '頼む'], ['invite', '誘う'], ['permit', '許可を求める・与える'], ['advise', '助言する'],
      ['order', '指示する'], ['attention', '注意をひく'], ['persuade', '説得する'],
    ],
  },
])

export const CONVERSATION_FUNCTIONS = Object.freeze(Object.fromEntries(
  CONVERSATION_FUNCTION_GROUPS.flatMap((group) => group.functions.map(([id, label]) => [id, { id, label, group: group.id }])),
))

// 場面。学習指導要領の「言語の使用場面の例」と、依頼の8つの場面。1つの会話の場面（episode）が、いくつかの場面に当たる。
export const CONVERSATION_SCENES = Object.freeze({
  home: '家庭',
  school: '学校',
  community: '地域',
  workplace: '職場',
  intro: '自己紹介',
  shopping: '買い物',
  meal: '食事',
  directions: '道案内',
  travel: '旅行',
  phone: '電話',
  mail: '手紙・メール',
  smalltalk: '世間話',
  daily: '日常会話',
  casual: '若者の表現',
  business: 'ビジネス',
  teacher: '先生との会話',
  manners: '言葉遣い',
  health: '病気・けが',
})
