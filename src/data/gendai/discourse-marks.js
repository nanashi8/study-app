// 現代文の本文のつなぎの語の記号と、強調・筆者の主張の波線。
// 依頼: requests/2026-12-11-gendai-discourse-marks.json（2026-12-11 利用者「現代文も英語長文に倣って、接続詞等に記号を付けます」）
//   逆接 ▷◁・順接 ▷・理由（〜だからです）◁・説明・要約 ⬜︎・並列・追加 ◯、強調表現と筆者の主張は波線。
//   英語の長文の決まり（同じ日の利用者の指示「例示の表現は（）で括るだけにしなさい」「逆説の図形は、主張や話の流れが変わる表現にのみ」、
//   requests/2026-12-11-example-paren-contrast-flow.json）に合わせ、「たとえば」の例示は図形を付けずに文を大きい括弧で括り、
//   逆接の図形は話の流れが変わる語（しかし・だが・ところが・一方 など）だけに付ける（むしろ・かえって・ただし には付けない）。
// 図形は英語の長文の④文型と同じ形・1色（src/lib/discourseMarkDraw.js）。
//
// どこに付けるかは人が1か所ずつ読んで決めた台帳（discourse-marks-ledger.js）だけで決める。
// ここの候補の辞書（GENDAI_MARK_CANDIDATES）は、台帳の書き漏れを見つけるためのもの：
// 本文で辞書に当たった語は、すべて台帳で記号・波線か、付けない理由（外）のどれかになっていなければならない
// （tests/gendai-discourse-marks.test.mjs）。
import { GENDAI_DISCOURSE_LEDGER } from './discourse-marks-ledger.js'
// 評論文のキーセンテンス（2026-12-13「評論文でキーセンテンスならば、キーセンテンスの背景を赤塗りつぶしにしてみなさい」
// requests/2026-12-13-key-sentence-red.json）。キーセンテンスは文の背景を薄い赤で塗り、文全体に波線も引く。
import { GENDAI_KEY_SENTENCES } from '../key-sentences.js'
// 問いの「か」の◇（2026-12-26 requests/2026-12-26-question-diamond-mark.json）。どの「か」に付けるかは人が読んだ台帳で決める。
import { GENDAI_QUESTION_MARKS, gendaiQuestionAt } from './question-marks.js'

// 台帳の記号 → 図形の種類（英語の長文と同じ名前）。波は波線。
export const GENDAI_MARK_SYMBOLS = Object.freeze({
  '▷◁': 'contrast',
  '▷': 'forward',
  '◁': 'reason',
  '⬜︎': 'summary',
  '◯': 'add',
  '（）': 'example',
  '波': 'claim',
})

// 候補の辞書。長いものから当てる（しかしながら は しかし より先）。
//   head … 文頭（かぎかっこの直後をふくむ）か読点の直後だけで当てる語（では・ただ・でも などは語の途中や別の意味で出やすい）
const PLAIN = [
  // 逆接
  'しかしながら', 'しかし', 'だが', 'ところが', 'けれども', 'けれど', 'それでも', 'それなのに', 'なのに', 'にもかかわらず',
  'とはいえ', 'ただし', 'もっとも', '一方', '他方', 'これに対し', 'それに対し', '反対に', '逆に', 'むしろ', 'かえって',
  // 順接
  'だから', 'したがって', 'そのため', 'それで', 'そこで', 'すると', 'ゆえに', 'よって', 'その結果', 'こうして', 'それゆえ',
  'そうして', 'そうすると', 'それなら',
  // 理由
  'なぜなら', 'なぜかというと', 'というのも', 'からだ', 'からである', 'からです', 'からであろう', 'ためだ', 'ためである', 'ためです',
  // 説明・要約・例
  'つまり', 'すなわち', '要するに', '言い換えれば', '言いかえれば', 'いわば', '言わば', 'このように', 'こうした', 'たとえば', '例えば',
  'まとめると', '結局',
  // 並列・追加
  'また', 'そして', 'さらに', 'しかも', 'そのうえ', 'その上', '加えて', 'および', 'ならびに', 'あるいは', 'または', 'もしくは',
  'それから', '同時に', '第一に', '最後に',
  // 強調・筆者の主張
  'なければならない', 'ねばならない', 'なくてはならない', 'なければならず', 'に違いない', 'にちがいない', 'べき', '必要がある', '必要である', '必要だ',
  'のである', 'である。', 'のだ。', 'のです。', 'のだろう', 'ではないか', 'ではないだろうか', 'ではなかろうか', 'こそ', 'ほかならない',
  '決して', '何より', 'なのは', 'と言える', 'といえる', 'と考える', 'と思う',
  // 譲歩の前置きか強調か（2026-12-11 利用者「強調されていれば波線」）。文の中の「たしかに〜なのである」も読むので文頭に限らない
  'もちろん', 'たしかに', '確かに',
]
const HEAD = ['では', 'ただ', 'でも', 'それに', 'まず', '次に', '実際', 'それでは', 'じゃあ', 'だって', '以上のことから', 'その意味で', 'そうすれば', '一つ目は', '二つ目は', '三つ目は']

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const byLength = (a, b) => b.length - a.length
const CANDIDATE_RE = new RegExp(
  [
    ...[...HEAD].sort(byLength).map((word) => `(?:^|(?<=[、「『（]))${escape(word)}(?=[、，])`),
    ...[...PLAIN].sort(byLength).map(escape),
  ].join('|'),
  'gu',
)
export const GENDAI_MARK_CANDIDATES = Object.freeze([...PLAIN, ...HEAD])

// 1文の中の候補（重ならない。左から、長いものを先に）。[{ text, start, nth }]（nth は同じ語の文の中での何個目か。1から）
export function gendaiMarkCandidates(text) {
  const found = []
  for (const match of `${text}`.matchAll(CANDIDATE_RE)) {
    found.push({ text: match[0], start: match.index, nth: nthOf(text, match[0], match.index) })
  }
  return found
}

function nthOf(text, word, start) {
  let nth = 0
  let at = -1
  do {
    at = text.indexOf(word, at + 1)
    nth += 1
  } while (at >= 0 && at < start)
  return nth
}

function nthIndex(text, word, nth) {
  let at = -1
  for (let k = 0; k < nth; k += 1) {
    at = text.indexOf(word, at + 1)
    if (at < 0) return -1
  }
  return at
}

// 台帳の1行「文番号:語:記号」「文番号:語#2:記号」「文番号:語:外:理由」「文番号:語:波:波線の始まりの語」を読む。
export function parseLedgerRow(row) {
  const [sentence, wordPart, symbol, ...rest] = `${row}`.split(':')
  const [word, nth] = wordPart.split('#')
  return {
    sentence: Number(sentence) - 1,
    word,
    nth: nth ? Number(nth) : 1,
    symbol,
    kind: GENDAI_MARK_SYMBOLS[symbol] ?? (symbol === '外' ? 'skip' : null),
    note: rest.join(':'),
  }
}

// 本文1本の台帳を、文ごとの目印にする。
//   marks … [{ start, end, kind }]（図形を付ける文字の範囲）
//   example … 例示の文（文頭から文末まで大きい括弧で括る）
//   wavy  … { start, end } | null（波線の範囲。波の行の「始まりの語」から文末の句点の前まで。始まりの語がなければ、
//            文頭の記号の語・読点の後から）
//   rows  … 台帳の行（読んだ位置つき。確かめに使う）
//   key   … 評論文のキーセンテンスか（文の背景を薄い赤で塗り、文頭の記号の語の後ろから文末まで波線を引く）
const cache = new Map()
export function gendaiDiscourseMarks(passage) {
  if (cache.has(passage.id)) return cache.get(passage.id)
  const keys = new Set(GENDAI_KEY_SENTENCES[passage.id] ?? [])
  const sentences = passage.sentences.map((_, index) => ({ marks: [], wavy: null, example: false, rows: [], key: keys.has(index) }))
  for (const raw of GENDAI_DISCOURSE_LEDGER[passage.id] ?? []) {
    const row = parseLedgerRow(raw)
    const text = passage.sentences[row.sentence]?.text ?? ''
    const start = nthIndex(text, row.word, row.nth)
    const item = { ...row, raw, start }
    const target = sentences[row.sentence]
    if (!target) continue
    target.rows.push(item)
    if (start < 0 || row.kind === 'skip' || !row.kind) continue
    if (row.kind === 'example') {
      target.example = true
    } else if (row.kind === 'claim') {
      const from = row.note ? text.indexOf(row.note) : -1
      const end = text.replace(/[。！？」]+$/u, '').length
      const wavy = { start: from >= 0 ? from : -1, end }
      target.wavy = target.wavy
        ? { start: Math.min(target.wavy.start, wavy.start), end: Math.max(target.wavy.end, wavy.end) }
        : wavy
    } else {
      target.marks.push({ start, end: start + row.word.length, kind: row.kind })
    }
  }
  for (const [number, phrase] of GENDAI_QUESTION_MARKS[passage.id] ?? []) {
    const at = gendaiQuestionAt(passage.sentences[number - 1]?.text ?? '', phrase)
    if (at >= 0) sentences[number - 1].marks.push({ start: at, end: at + 1, kind: 'question' })
  }
  for (const [index, target] of sentences.entries()) {
    target.marks.sort((a, b) => a.start - b.start)
    if (target.key) target.wavy = { start: -1, end: passage.sentences[index].text.replace(/[。！？」]+$/u, '').length }
    if (target.wavy && target.wavy.start < 0) {
      // 始まりの語を書いていない波線は、文頭の記号の語とその後の読点の後から引く
      const text = passage.sentences[index].text
      const head = target.marks.find((mark) => mark.start <= 1)
      let start = head ? head.end : 0
      if (text[start] === '、') start += 1
      if (text[start] === '「' && !text.slice(start).includes('」')) start += 1
      target.wavy.start = start
    }
  }
  cache.set(passage.id, sentences)
  return sentences
}

// 1文の文字列を、図形の語・波線の範囲・ほかの印（傍線部・空欄）で切った部品にする。
//   parts … gendaiSentenceParts の部品（{ text, mark?, blank? }）
//   戻り値は部品ごとに [{ text, kind?, wavy, group }]（group は図形のまとまりの番号）
// layers … 記号のほかに、文の中の位置で区切る層（{ 名前: [{ start, end }] }）。③構造の本文の論理の印（logic）と、押すと意味が出る語（word）
// （requests/2026-12-18-gendai-reading-structure.json）。区切った部品には、層ごとにその範囲の番号（なければ -1）を入れる。
export function splitWithDiscourseMarks(parts, sentenceMarks, layers = {}) {
  const cuts = new Set()
  for (const mark of sentenceMarks.marks) cuts.add(mark.start).add(mark.end)
  if (sentenceMarks.wavy) cuts.add(sentenceMarks.wavy.start).add(sentenceMarks.wavy.end)
  for (const ranges of Object.values(layers)) for (const range of ranges) cuts.add(range.start).add(range.end)
  let offset = 0
  return parts.map((part) => {
    const from = offset
    offset += part.text.length
    if (part.blank) return [{ text: part.text, wavy: false, kind: null, group: -1 }]
    const points = [...cuts].filter((cut) => cut > from && cut < offset).sort((a, b) => a - b)
    const edges = [from, ...points, offset]
    const pieces = []
    for (let k = 0; k < edges.length - 1; k += 1) {
      const a = edges[k]
      const b = edges[k + 1]
      if (a === b) continue
      const markIndex = sentenceMarks.marks.findIndex((mark) => mark.start <= a && b <= mark.end)
      const wavy = Boolean(sentenceMarks.wavy && sentenceMarks.wavy.start <= a && b <= sentenceMarks.wavy.end)
      const layered = Object.fromEntries(Object.entries(layers).map(([name, ranges]) => [
        name,
        ranges.findIndex((range) => range.start <= a && b <= range.end),
      ]))
      pieces.push({
        text: part.text.slice(a - from, b - from),
        kind: markIndex >= 0 ? sentenceMarks.marks[markIndex].kind : null,
        group: markIndex,
        wavy,
        ...layered,
      })
    }
    return pieces
  })
}

// 画面の凡例（記号と種類の名前）。
export const GENDAI_MARK_LEGEND = Object.freeze([
  ['▷◁', '逆接'],
  ['▷', '順接'],
  ['◁', '理由'],
  ['⬜︎', '説明・要約'],
  ['◯', '並列・追加'],
  ['◇', '問題提起・問いかけ'],
  ['（ ）', '例示'],
  ['〰', '強調・筆者の主張'],
])
