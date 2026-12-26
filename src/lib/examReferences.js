// 〔参考：◯◯〕の引き方。表は src/data/exam-references（台帳から scripts/exam-references.mjs が作る）。
// 表は教材ごとに分け、その教材の画面だけが読む（入口には入れない）。

/** 「単元:10-14,17」の並び（名前 → 範囲）を、「単元 + 区切り + 2桁の番号 → 名前」の表に開く。 */
export function expandReferenceRanges(ranges, separator) {
  const names = new Map()
  for (const [name, text] of Object.entries(ranges)) {
    for (const part of text.split(' ')) {
      const at = part.lastIndexOf(':')
      const unit = part.slice(0, at)
      for (const run of part.slice(at + 1).split(',')) {
        const [from, to = from] = run.split('-').map(Number)
        for (let number = from; number <= to; number += 1) names.set(`${unit}${separator}${String(number).padStart(2, '0')}`, name)
      }
    }
  }
  return names
}

/** 名前 → ID の並びの表を、ID → 名前 の表に開く。 */
export function expandReferenceIds(table) {
  return new Map(Object.entries(table).flatMap(([name, ids]) => ids.split(' ').map((id) => [id, name])))
}
