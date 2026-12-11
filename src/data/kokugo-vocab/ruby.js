// 国語の語彙の見出しのふりがな（一覧で確認の行に出す。requests/2026-12-11-kokugo-vocab-high-expand.json の catalog-furigana）。
// 見出しを漢字のまとまりとかなに分け、かなの部分を読みの中の目印にして、漢字のまとまりごとに読みを当てる。
// 当て方が2通り以上になる語（「鬼に金棒」の「に」が読みの中に2回あるなど）は、下の表で人が決める。
// 表にない語で当て方が2通り以上になったら、tests/kokugo-vocab-furigana.test.mjs が止める。

const KANJI = /[\p{Script=Han}々〆ヶ]/u

export const katakanaToHiraganaText = (text) => String(text ?? '').replace(/[ァ-ヶ]/gu, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))

// 項目の id → 漢字のまとまりごとの読み（「|」区切り、見出しの前から順に）。
export const KOKUGO_RUBY_CHOICES = Object.freeze({
  'kt-好きこそ物の上手なれ': 'す|もの|じょうず',
  'kt-鬼に金棒': 'おに|かなぼう',
  'kt-泣く子と地頭には勝てぬ': 'な|こ|じとう|か',
  'kt-少年老い易く学成り難し': 'しょうねんお|やす|がくな|がた',
  'kt-良薬は口に苦し': 'りょうやく|くち|にが',
  'kt-飼い犬に手をかまれる': 'か|いぬ|て',
  'kt-弱い犬ほどよくほえる': 'よわ|いぬ',
  'kt-己の欲せざる所は人に施すことなかれ': 'おのれ|ほっ|ところ|ひと|ほどこ',
  'kt-いずれ菖蒲か杜若': 'あやめ|かきつばた',
  'kt-腐れ縁は離れず': 'くさ|えん|はな',
  'kt-遼東の豕': 'りょうとう|いのこ',
  'kt-武士に二言はない': 'ぶし|にごん',
  'kt-我が物顔': 'わ|ものがお',
  'kt-暑さ寒さも彼岸まで': 'あつ|さむ|ひがん',
})

function splitRuns(title) {
  const runs = []
  for (const char of String(title ?? '')) {
    const kanji = KANJI.test(char)
    const last = runs.at(-1)
    if (last && last.kanji === kanji) last.text += char
    else runs.push({ kanji, text: char })
  }
  return runs
}

// 読みに合う当て方をすべて返す（[{ text, reading? }] の並び）。
export function kokugoRubyCandidates(title, yomi) {
  const runs = splitRuns(title)
  const reading = katakanaToHiraganaText(yomi)
  const results = []
  const walk = (index, position, segments) => {
    if (results.length > 8) return
    if (index === runs.length) {
      if (position === reading.length) results.push(segments)
      return
    }
    const run = runs[index]
    if (!run.kanji) {
      const literal = katakanaToHiraganaText(run.text)
      if (reading.startsWith(literal, position)) walk(index + 1, position + literal.length, [...segments, { text: run.text }])
      return
    }
    for (let end = position + 1; end <= reading.length; end += 1) {
      walk(index + 1, end, [...segments, { text: run.text, reading: reading.slice(position, end) }])
    }
  }
  walk(0, 0, [])
  return results
}

/**
 * 見出しのふりがな。漢字をふくまない語（カタカナ語）と読みのない語は null。
 * 当て方が1つに決まらず表にもない語は、語全体に読みを付ける（{ text: 見出し, reading: 読み } の1つ）。
 */
export function kokugoRubySegments(item) {
  if (!item?.yomi || !KANJI.test(item.title)) return null
  const candidates = kokugoRubyCandidates(item.title, item.yomi)
  const chosen = KOKUGO_RUBY_CHOICES[item.id]
  if (chosen) {
    const match = candidates.find((segments) => segments.filter((segment) => segment.reading).map((segment) => segment.reading).join('|') === chosen)
    if (match) return match
  }
  if (candidates.length === 1) return candidates[0]
  return [{ text: item.title, reading: katakanaToHiraganaText(item.yomi) }]
}
