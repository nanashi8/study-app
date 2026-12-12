// テーマ別英作文の課題を組み立てる小さな道具。データのファイル（writing-themes-*.js）が使う。
//
// 1つの課題の流れ（2026-12-12、requests/2026-12-12-writing-compose-choices.json）：
//   1. お題の最初に構成（plan）を1つ選ぶ。構成は区切りの並び（slots。例 ['claim', 'reason', 'close']）。
//   2. 区切りごとに、書き出し・文法表現（expr）を選ぶ。表現の lead が先頭のカードになる。
//   3. 内容（option）を選ぶ。option.segs[表現の鍵] が、先頭のカードのあとに並べる語句。
//   4. 並べ終えると、構成の次の区切りの node（option.next）へ進む。構成の区切りが尽きたら答案の完成。

// 構成。label＝区切りの並びの名前（主張→理由→まとめ）、note＝どんな答案になるか、slots＝区切りの並び、
// models＝この構成の模範解答3本（2026-12-12 から。区切りごとの候補はこの模範解答の文だけで、つながる文なら乗り換えられる）。
export const plan = (label, note, slots, models = []) => ({ label, note, slots, models })

// 書き出し・文法表現。
//   key＝鍵（option.segs の鍵）、lead＝先頭のカード（'' なら内容の語句 key から書き出す）、
//   label＝候補に見せる形（'This is because ＋文'）、note＝この表現で何ができるか（候補の下に見せる）、
//   grammarId＝文法カード、join＝前の文につなぐときの区切り（'' は文を分ける。' ' はそのまま続け、', ' はコンマで続ける）、
//   after＝前の区切りの表現がこの鍵のどれかのときだけ出す（If ～, のあとに結果を続ける表現など。null ならいつでも出す）。
export const expr = (key, lead, label, note, grammarId, join = '', after = null) => ({ key, lead, label, note, grammarId, join, after })

// 内容の候補。key＝選ぶ語句（[ ] でくくって segs の中にある）、ja＝書く内容、tip＝この内容の語句のポイント、
// segs＝{ 表現の鍵: 先頭のカードのあとに並べる語句 }（同じカードでできる別の正しい並びがあれば [語句, 別の並び…]）、
// next＝次の node（文字なら次の区切りがどれでもその node、{ 区切り: node } なら構成で変わる、null で終わり）、
// only＝この構成（1から数えた番号）でだけ出す（語数の条件に収まらない構成で出さないため。null ならどの構成でも出す）、
// grammarId＝内容の語句の文法カード（表現の文法カードとは別に、答案の「使った文法」に入る。なくてもよい）。
export const option = (key, ja, tip, segs, next = null, only = null, grammarId = null) => ({ key, ja, tip, segs, next, only, grammarId })

// 選ぶところ。slot＝構成の中の区切りの種類、role＝画面に出す区切りの名前、
// exprPrompt＝書き出しを選ぶときの問い、prompt＝内容を選ぶときの問い、exprs＝表現、options＝内容。
export const node = (slot, role, exprPrompt, prompt, exprs, options) => ({ slot, role, exprPrompt, prompt, exprs, options })

export const theme = (data) => {
  const nodes = Object.fromEntries(
    Object.entries(data.nodes).map(([nodeId, item]) => [
      nodeId,
      {
        ...item,
        id: nodeId,
        exprs: item.exprs.map((choice) => ({ ...choice, id: `${nodeId}~${choice.key}` })),
        options: item.options.map((choice, index) => {
          const segs = {}
          const alts = {}
          for (const [exprKey, value] of Object.entries(choice.segs)) {
            const [seg, ...alt] = Array.isArray(value) ? value : [value]
            segs[exprKey] = seg
            alts[exprKey] = alt
          }
          return { ...choice, segs, alts, id: `${nodeId}.${String.fromCharCode(97 + index)}` }
        }),
      },
    ]),
  )
  const plans = data.plans.map((item, index) => ({ ...item, id: `p${index + 1}` }))
  // 課題の模範解答は、構成ごとの模範解答をまとめたもの（同じ文章は1つ）。
  const models = [...new Set(plans.flatMap((item) => item.models))]
  return { ...data, models, plans, nodes }
}
