// 気持ちの選択と、答えを聞いた相手の気持ちの書き方の型（requests/2026-12-23-conversation-flow-relations.json）。
//
// ひとこと（moment）… 場面の終わりに、相手のひとこと（cue）へどう返すか。3つの言い方はどれも正しい英語で、
//                    やさしい・率直・冗談などの気持ちがちがう。学んだ表現の使い直しだけで作る。
//   after … 最後の問題のあと、時間や場所がどう移ったか
//   says  … 言い方3つ。uses（使う表現）・英文・和訳・相手の返事・相手の気持ち（thought）・深まる仲（bonds）
//   close … その人との仲が need まで深まっているときだけ続く会話
// 気持ち（mind）… 問題と復習の選択肢ごとの、相手の気持ち。並びは、問題のぴったり・惜しい・ちがう、復習の同じ3つ。
// 仲で開く場面（side）… 仲が深まると開く、気持ちの選択だけが3回続く場面。問題（まちがいのある選択肢）は出ない。
//   needs … 開くのに必要な仲と深さ、after … 先に終えておく場面（使う表現を学び終えているように決める）
//   steps … 相手のせりふ（cue）と言い方3つ。どの言い方への返事からも、次のせりふへつながるように書く
//   end   … 3回目の返事のあとの、場面の説明
// 仲（bonds）  … 主人公との仲は人の id、人どうしの仲は 'emma-leo' のように id を - でつなぐ。減ることはない。
const quoted = (en) => en.replace(/(^|[\s(])"/g, '$1“').replaceAll('"', '”')

const line = ([who, en, ja]) => ({ who, en: quoted(en), ja })

/** 言い方1つ。 */
export const say = (uses, en, ja, replyEn, replyJa, thought, bonds) => ({
  uses, en: quoted(en), ja, reply: { en: quoted(replyEn), ja: replyJa }, thought, bonds,
})

const step = (cue, says) => {
  const lines = cue.map(line)
  return { cue: lines, partner: lines.findLast((item) => item.who !== 'you' && item.who !== 'scene').who, says }
}

/** ひとこと1つ。返事をするのは、cue で最後に話した人。 */
export const moment = ({ after, cue, says, close = null }) => ({
  after,
  ...step(cue, says),
  close: close ? { bond: close[0], need: close[1], after: close[2], line: line(close[3]) } : null,
})

/** 仲で開く場面1つ。 */
export const side = ({ steps, ...rest }) => Object.freeze({ ...rest, steps: steps.map(([cue, ...says]) => step(cue, says)) })

/** 問題1つと復習1つの、選択肢ごとの相手の気持ち。 */
export const mind = (best, okay, miss, againBest, againOkay, againMiss) => ({
  turn: { best, okay, miss },
  again: { best: againBest, okay: againOkay, miss: againMiss },
})

export const hearts = (value) => Object.freeze(value)
