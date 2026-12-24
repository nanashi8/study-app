// 会話表現の教材の書き方の型（requests/2026-12-23-conversation-story.json）。
// 場面のファイル（junior-1.js など）が、この関数で表現・問題・場面を並べる。
//
// 表現（x）  … 学ぶ会話表現1つ。en・ja・fn（言語の働き。functions.js）・note（いつ使うか・似た言い方との違い）。
// 問題（t）  … 三択か四択1問。会話の流れ（cue）を読み、したいこと（goal）に合う言い方を選ぶ。
//              選択肢は3段階：best＝ぴったり、okay＝通じるがこの場面では惜しい、miss＝ちがう。
//              ちがう選択肢を2つ並べて四択にするときは、miss に [[…], […]] と書き、2つ目には6番目に相手の気持ちを書く。
//              まちがいの選択肢は、入試の会話文の誤答と同じく、文としては正しいのに会話に合わないものにする。
//              どれを選んでも相手の返事（reply）が違い、miss では相手が言いたかったことをくみ取って助ける。
// 復習（again）… 同じ表現を、別の相手・別の場面で確かめる三択。惜しい・ちがうを選んだ問題は、あとで必ずここに出る。
// 場面（ep）  … 1つの場所での会話のまとまり。問題を順に解き、終わり方（end）が出来で変わる。
//              そのあとに、気持ちを選ぶひとこと（hearts-*.js）が1つ続く。

// 英文の引用符を、始まりと終わりで向きのちがう形にそろえる。
const quoted = (en) => en?.replace(/(^|[\s(])"/g, '$1“').replaceAll('"', '”')

const line = ([who, en, ja]) => ({ who, en: quoted(en), ja })

const choice = (key, [en, ja, replyEn, replyJa, why, thought = null]) => ({
  key, grade: key.replace(/\d$/, ''), en: quoted(en), ja, reply: { en: quoted(replyEn), ja: replyJa }, why, ...(thought && { thought }),
})

const againChoice = (grade, [en, ja, why]) => ({ key: grade, grade, en: quoted(en), ja, why })

/** 表現1つ。 */
export const x = (id, en, ja, fn, note) => ({ id, en, ja, fn, note })

/** 問題1つ。cue は [だれ, 英文, 和訳] の並び。最後に話した人が返事をする。 */
export const t = (id, expressions, cue, goal, best, okay, miss, again) => ({
  id,
  expressions,
  cue: cue.map(line),
  goal,
  choices: [choice('best', best), choice('okay', okay), ...(Array.isArray(miss[0]) ? miss : [miss]).map((row, at) => choice(at ? `miss${at + 1}` : 'miss', row))],
  again: {
    setup: again.s,
    cue: [line(again.q)],
    goal: again.g ?? goal,
    choices: [againChoice('best', again.b), againChoice('okay', again.o), againChoice('miss', again.m)],
  },
})

/** 場面1つ。call は場面の始まり（どうしてここへ来たか）、end は出来ごとの終わりのせりふ（lead は、その前に時間や場所が移るときの説明）。 */
export const ep = ({ id, place, who, title, tags, call, turns, end }) => ({
  id,
  place,
  who,
  title,
  tags,
  call,
  turns,
  end: { lead: end.lead ?? null, best: line(end.best), okay: line(end.okay), miss: line(end.miss) },
})

/** 1つのファイルにまとめた表現と場面。どの場面にいつ行けるかは stays.js（滞在の進み方）が決める。 */
export const scenes = ({ stage, expressions, episodes }) => ({
  stage,
  expressions: expressions.map((item) => ({ ...item, stage })),
  episodes: episodes.map((episode) => ({
    ...episode,
    stage,
    turns: episode.turns.map((turn) => ({ ...turn, episode: episode.id, place: episode.place, stage })),
  })),
})
