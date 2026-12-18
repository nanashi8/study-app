// 社会・理科の図で、表現が乏しく分かりにくかったものの書き直し（requests/2026-12-18-subject-figure-clarity.json）。
// 2026-12-18 利用者「中学高校社会理科の図の表現度が低く分かりづらいものについて改善しなさい。」
// 全5,036枚を描いて1枚ずつ見た判定は docs/audits/subject-figure-clarity.json（理由つき）。ここで直した図を描いて見直し、
// scripts/checks/subject-figure-clarity.mjs --stamp で「分かりやすい」に押す。
//
// 形：場所（要点 'phy-04-p1'・図の組の中 'geo-12-p4.1'・問題 'phy-17-q19'）→ { from: 元の図の指紋, fix: (元の図) => 新しい図 }。
// index.js が単元を組み立てるときに当てる。元の図の指紋（figureClarityHash）が from と合わなければ止める
// （ほかの作業で元の図が変わったのに、古い直しを黙って重ねない）。
import { CLARITY_FIX_TABLE } from './figureClarityFixTable.js'

// 小数は10けたに丸めてから指紋にする。データの中で Math.sin などで作った座標は、Node とブラウザで最後の桁がちがうことがあり
// （2026-12-18、等速円運動の図 phy-16-p1 でブラウザだけ指紋が合わず、アプリが開かなかった）、丸めないと同じ図でも指紋がずれる。
const roundForHash = (_key, value) => (typeof value === 'number' && !Number.isInteger(value) ? Number(value.toPrecision(10)) : value)

/** 図の中身の指紋（cyrb53。小数を丸めるので、Node とブラウザで同じ値になる）。 */
export function figureClarityHash(figure) {
  const text = JSON.stringify(figure, roundForHash)
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index)
    h1 = Math.imul(h1 ^ code, 2654435761)
    h2 = Math.imul(h2 ^ code, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16)
}

/** 場所 where の図に直しを当てる（図の組・並べた図の中も、where.1 のように番号で）。 */
export function clarityFixedFigure(where, figure, table = CLARITY_FIX_TABLE) {
  if (!figure) return figure ?? null
  const parts = figure.figures ? 'figures' : figure.type === 'set' && figure.items ? 'items' : null
  if (parts) {
    const next = figure[parts].map((part, index) => clarityFixedFigure(`${where}.${index + 1}`, part, table))
    return next.every((part, index) => part === figure[parts][index]) ? figure : { ...figure, [parts]: next }
  }
  const entry = table[where]
  if (!entry) return figure
  const hash = figureClarityHash(figure)
  if (hash !== entry.from) throw new Error(`${where}: 直す元の図の指紋 ${entry.from} が今の図 ${hash} と合わない（figureClarityFixTable.js。元の図が変わったら、描いて見直して直しを作り直す）`)
  return entry.fix(figure)
}
