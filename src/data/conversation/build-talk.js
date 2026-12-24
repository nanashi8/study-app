// 会話を長くする問い（talk）と、選んだ答えで話が分かれる問い（fork）の書き方の型（requests/2026-12-24-conversation-real-turns.json）。
//
// 場面の進み（plan）… 場面の中の問いの並び。文字列は、その場面の問題（junior-1.js などの t）の id。
//   kind … 'errand'（買い物・道案内などの用事：あなたが6〜8回話す）か 'chat'（友だちとの会話・相談・面接・討論：10〜15回話す）
// 問い（talk）… 相手のせりふ（cue）・したいこと（goal）・選択肢3〜5つ。新しい表現は教えないので、別の会話の復習はない。
//   選択肢は [種類, 英文, 和訳, 返事, 返事の和訳, 理由, 相手の気持ち]
//     b … ぴったり（理由だけを書き、気持ちはいらない）、o … 通じるが、この場面では惜しい、m … 伝わる意味がちがう
//   まちがいの選択肢は、入試の会話文の誤答と同じく、文としては正しいのに会話に合わないものにする
//   （聞かれたことの取りちがえ・同じ語の別の意味・立場の入れかわり・時のずれなど）。
//   まちがえたときの返事は、相手が言いたかったことをくみ取って、次のせりふへつながるように書く。
// 分かれ道（fork）… 正しい答え2〜3つ（a・c・d）と、まちがい（o・m）を並べる。選んだ答えで、続く問い（routes）が変わる。
//   正しい答えは [種類, 英文, 和訳, 返事, 返事の和訳, 相手の気持ち, 深まる仲, さそい]
//     さそい … { to: 場面, line: [だれ, 英文, 和訳] } その答えを選ぶと、日数を待たずに開く行き先と、別れのときの一言（なくてもよい）
//   まちがえたときの返事は、もう一度たずねる。残った正しい答えから選び直す。
//   どの道も問いの数は同じで、終わると同じ所へ戻る。
const quoted = (en) => en.replace(/(^|[\s(])"/g, '$1“').replaceAll('"', '”')
// 場面の説明は ['scene', '説明'] と書く。
const line = ([who, en, ja]) => (who === 'scene' ? { who, ja: ja ?? en } : { who, en: quoted(en), ja })

const GRADE = { b: 'best', o: 'okay', m: 'miss' }

function choices(rows) {
  const seen = {}
  return rows.map(([kind, en, ja, replyEn, replyJa, ...rest]) => {
    const base = { en: quoted(en), ja, reply: { en: quoted(replyEn), ja: replyJa } }
    const grade = GRADE[kind]
    if (!grade) {
      const [thought, bonds, invite = null] = rest
      return { key: kind, grade: 'best', route: kind, ...base, why: null, thought, bonds, invite: invite && { to: invite.to, line: line(invite.line) } }
    }
    seen[grade] = (seen[grade] ?? 0) + 1
    const [why, thought = null] = rest
    return { key: seen[grade] > 1 ? `${grade}${seen[grade]}` : grade, grade, ...base, why, thought }
  })
}

/** 問い1つ。 */
export const talk = (cue, goal, ...rows) => ({ cue: cue.map(line), goal, choices: choices(rows), expressions: [] })

/** 分かれ道1つ。routes は { a: [問い, …], c: […] }。 */
export const fork = (cue, goal, rows, routes) => ({ ...talk(cue, goal, ...rows), routes })

/** 場面の進み1つ。問いには、場面の id と順番から id を付ける（j1-lunch:1、分かれ道は j1-lunch:f、道の中は j1-lunch:a1）。 */
export function plan(episode, kind, steps) {
  const talks = []
  let count = 0
  const add = (id, item) => {
    talks.push({ ...item, id, episode })
    return { type: 'talk', id }
  }
  const items = steps.map((step) => {
    if (typeof step === 'string') return { type: 'turn', id: step }
    if (!step.routes) {
      count += 1
      return add(`${episode}:${count}`, step)
    }
    const routes = Object.fromEntries(Object.entries(step.routes).map(([route, rows]) => [route, rows.map((row, at) => add(`${episode}:${route}${at + 1}`, row))]))
    return add(`${episode}:f`, { ...step, routes })
  })
  return Object.freeze({ episode, kind, items, talks })
}

/** 1つのファイルの、場面ごとの進み。 */
export const plans = (rows) => Object.fromEntries(rows.map((row) => [row.episode, row]))
