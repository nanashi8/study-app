// 解説の文を短い印にする（同じ解説を使う問題が、同じ「なぜ」の説明を引けるように）。
// 画面でも道具でも同じ値になる、同期で動く53ビットの混ぜ合わせ。重なりは道具が確かめる。
export function grammarWhyTextKey(text) {
  const source = String(text ?? '')
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let index = 0; index < source.length; index += 1) {
    const code = source.charCodeAt(index)
    h1 = Math.imul(h1 ^ code, 2654435761)
    h2 = Math.imul(h2 ^ code, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}
