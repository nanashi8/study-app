// 中学理科の「文で書く」問題を、文の札を並べて答える形にするためのデータの書き方。
//   arrange(札, 使わない札, 順の考え方, 境目, 別の並べ方)
//   札           … 「|」で区切る。つなぐと模範解答と一字も違わない
//   使わない札   … [[札, 使わない理由], …]
//   順の考え方   … まちがえたときに出す、並べる順の考え方
//   境目         … 観点が2つの問題で、2つ目の観点が始まる札の番号（0から数える）。観点が1つなら 0
//   別の並べ方   … 同じ意味で正しい別の並べ方を、札の番号の並びで書く（空白で区切る）。[ ] で囲んだかたまりどうしは入れかえてよい
const permute = (list) => (list.length < 2 ? [list] : list.flatMap((item, at) => permute(list.filter((_, index) => index !== at)).map((rest) => [item, ...rest])))
const digits = (text) => [...text].map((digit) => Number.parseInt(digit, 36))

/** 別の並べ方の書き方（'0213 [01][23]4'）を、札の番号の並びの一覧にする。 */
export function expandOrders(text) {
  return text.split(' ').filter(Boolean).flatMap((entry) => {
    const groups = [...entry.matchAll(/\[(\w+)\]/g)].map((match) => match[1])
    return permute(groups).map((order) => {
      let at = 0
      return digits(entry.replace(/\[\w+\]/g, () => order[at++]))
    })
  })
}

export function arrange(tiles, extras, hint, cut = 0, others = '') {
  const parts = tiles.split('|')
  const first = parts.map((_, index) => index)
  const orders = [first, ...expandOrders(others)]
  const unique = [...new Map(orders.map((order) => [order.join(), Object.freeze(order)])).values()]
  return Object.freeze({
    tiles: Object.freeze(parts),
    extras: Object.freeze(extras.map((row) => Object.freeze(row))),
    hint,
    orders: Object.freeze(unique),
    // 観点ごとの札の番号
    points: Object.freeze((cut ? [first.slice(0, cut), first.slice(cut)] : [first]).map((row) => Object.freeze(row))),
  })
}
