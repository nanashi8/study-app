// 英語の長文の直訳（②③の段）。1文を「英語の語句=その語句の直訳」の並びで書き、
// 前から順に読むと自然に意味が取れるようにする（例：Employees=働く人は / save=貯めます / more=より多く / for retirement=老後のために）。
// 台帳は src/data/reading-literal/ の長文ごとのファイル。1行が1文で、語句は「 / 」で区切る。
// 英語の語句は本文の語を前から順に並べたもので、つなぐと本文の語と一語も違わない（記号は本文から切り出して表示する）。

const WORD = /[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*(?:-[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*)*/g
const OPENERS = /[“‘"'(\[—–-]/

const norm = (word) => word.toLowerCase().replace(/’/g, "'")

export function literalWords(text = '') {
  return [...String(text).matchAll(WORD)].map((match) => ({
    word: norm(match[0]),
    start: match.index,
    end: match.index + match[0].length,
  }))
}

// 「en=ja / en=ja」を語句の並びにする。
export function parseLiteralLine(line = '') {
  return String(line).split(' / ').map((piece) => {
    const at = piece.indexOf('=')
    return at < 0
      ? { en: piece.trim(), ja: '' }
      : { en: piece.slice(0, at).trim(), ja: piece.slice(at + 1).trim() }
  })
}

/**
 * 1文の直訳を、本文から切り出した英語と直訳の並びにする。
 * 台帳の英語の語が本文の語と合わないときは error を返す（表示はしない）。
 */
export function literalUnits(sentence, line) {
  if (!line) return { units: [], error: '直訳がありません' }
  const pieces = parseLiteralLine(line)
  const words = literalWords(sentence)
  const starts = []
  let cursor = 0
  for (const [index, piece] of pieces.entries()) {
    const own = literalWords(piece.en)
    if (!own.length) return { units: [], error: `${index + 1}つ目の語句に英語がありません` }
    if (!piece.ja) return { units: [], error: `${index + 1}つ目の語句「${piece.en}」に直訳がありません` }
    starts.push(cursor)
    for (const item of own) {
      if (words[cursor]?.word !== item.word) {
        return { units: [], error: `「${piece.en}」の ${item.word} が本文の ${words[cursor]?.word ?? '（文の終わり）'} と合いません` }
      }
      cursor += 1
    }
  }
  if (cursor !== words.length) {
    return { units: [], error: `本文の ${words[cursor].word} 以降が直訳にありません` }
  }
  // 語句の始まりは、その語句の最初の語の前にある開きの記号（“ ( — など）から。
  const begin = (wordIndex) => {
    let at = words[wordIndex].start
    while (at > 0 && OPENERS.test(sentence[at - 1]) && !/\s/.test(sentence[at - 1])) at -= 1
    return at
  }
  const units = pieces.map((piece, index) => {
    const from = index === 0 ? 0 : begin(starts[index])
    const to = index === pieces.length - 1 ? sentence.length : begin(starts[index + 1])
    return { en: sentence.slice(from, to).trim(), ja: piece.ja }
  })
  return { units, error: '' }
}
