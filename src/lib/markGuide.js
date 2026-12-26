// 英語の長文の①準備に出す「④文型の記号の見方」の中身を、その長文の文から集める（2026-12-17 requests/2026-12-17-prep-mark-guide.json）。
// 記号は④文型と同じ判定（discourseMarks）で付けるので、①の実例と④の記号は必ず同じになる。
// 2026-12-17 講師の目の監査（requests/2026-12-17-prep-mark-guide-instructor-audit.json）で、実例を「最初に出る文」から
// 「判断のしかたが分かる文」へ選び直し、構造から確かに言えるときだけ読み方の一言（note）と前の文（prev）を添える。
import { discourseMarks, flattenWords, parseMarkup } from './discourse-markers.js'
import { MARK_GUIDE_KINDS, WHOLE_TEXT_ADVICE } from '../data/mark-guide.js'
import { ENGLISH_KEY_PARAGRAPHS, KEY_SKIP_REASONS, KEY_SKIP_WHOLE } from '../data/key-sentences.js'
import { READING_REFERENCES } from '../data/reading-references.js'

const SHAPE_KINDS = new Set(['contrast', 'forward', 'reason', 'summary', 'add', 'question'])
const norm = (text) => `${text}`.toLowerCase().replace(/[^a-z.]/g, '').replace(/\.$/, '')
const letters = (text) => `${text}`.toLowerCase().replace(/[^a-z0-9]/g, '')
// 英文の断片：語をつなぎ、両端のコンマ・ダッシュを外す（文末の . ? ! は残す）
function fragment(words) {
  let text = words.map((word) => word.text).join(' ').replace(/^[\s,;:—–-]+/, '').replace(/[\s,;:—–-]+$/, '')
  // 引用の途中から切り出したときの、閉じるだけの引用符を外す
  if (/["”]$/.test(text) && !/["“]/.test(text.slice(0, -1))) text = text.slice(0, -1)
  return text
}

// 一言に入れてよい英文の切り出しか：会話（引用符）を含まず、25語以内
const quotable = (text) => Boolean(text) && !/["“”]/.test(text) && text.split(/\s+/).length <= 25

// 実例の選び方（大きいほど先に選ぶ）。判断のしかたが一目で分かる言い方を優先する。
const CONTRAST_TURN = new Set(['however', 'but', 'yet', 'nevertheless', 'nonetheless', 'on the other hand', 'in contrast', 'by contrast', 'even so', 'on the contrary', 'and yet'])
const CONCESSION = new Set(['although', 'though', 'even though'])
const CONTRAST_ADVERB = new Set(['however', 'nevertheless', 'nonetheless', 'on the other hand', 'in contrast', 'by contrast', 'even so', 'on the contrary'])
const FORWARD_STRONG = new Set(['therefore', 'thus', 'consequently', 'as a result', 'for this reason', 'that is why', 'hence', 'accordingly'])
const FORWARD_ADVERB = new Set(['therefore', 'thus', 'consequently', 'hence', 'accordingly'])
const ADD_POINT = new Set(['in addition', 'moreover', 'furthermore', 'besides', 'what is more', 'additionally'])
const POINTING = new Set(['this', 'these', 'those', 'such', 'that'])

// 副詞節の頭の語なら、その節の語の範囲を返す（理由・譲歩・結果の節）
// 関係詞節・名詞節など、ほかの節の中に入った副詞節は、主節との関係で読めないので nested にする
function adverbClause(tree, at) {
  const path = tree[at]?.path ?? []
  const index = path.findIndex((item) => item.type === 'unit' && /^副詞節:/.test(item.label) && item.first === at)
  if (index < 0) return null
  const node = path[index]
  // 外側に節・句・並列などのまとまりがあれば入れ子（関係詞節の札は「関係>名詞」で「節」の字を持たない）
  const nested = path.slice(0, index).some((item) => item.type === 'unit')
  return { first: node.first, last: node.last, nested }
}

const sentenceStartAt = (words, at) => at === 0 || /[.;:!?]["”’]?$/.test(words[at - 1].text)

// 図形の記号1つの実例の候補：{ score, a, b, note }
function shapeCandidate(kind, mark, row, tree, story = false) {
  const { words } = row.marks
  const text = norm(words.slice(mark.a, mark.b + 1).map((word) => word.text).join(' ')).replace(/\s+/g, ' ')
  const phrase = words.slice(mark.a, mark.b + 1).map((word) => word.text.toLowerCase().replace(/[^a-z ]/g, '')).join(' ')
  const tail = fragment(words.slice(mark.b + 1))
  const startsSentence = sentenceStartAt(words, mark.a)
  const afterComma = mark.a > 0 && /,$/.test(words[mark.a - 1].text)
  if (kind === 'contrast') {
    if (CONCESSION.has(phrase)) {
      const clause = adverbClause(tree, mark.a)
      if (!clause || clause.nested) return { score: 1, note: '' }
      const inside = fragment(words.slice(clause.first + (clause.last > mark.b ? mark.b - mark.a + 1 : 0), clause.last + 1))
      const main = fragment([...words.slice(0, clause.first), ...words.slice(clause.last + 1)])
      if (!quotable(inside) || !quotable(main)) return { score: 1, note: '' }
      if (story) return { score: 4, note: `「${inside}」は M副詞節（譲歩）。主節「${main}」と食い違う出来事・気持ちを並べている。` }
      return { score: 4 + (row.marks.key ? 1 : 0), note: `「${inside}」は認める内容（M副詞節（譲歩））。主節「${main}」が伝えたいこと。` }
    }
    // however などの副詞が文の途中に挟まるときは、文全体が向きの変わった先（後ろだけを切り出すと主語が抜ける）
    if (CONTRAST_ADVERB.has(phrase) && !startsSentence) {
      const turned = story ? 'この文全体で、話の流れが変わる。前の文と比べて読む。' : 'この文全体が、向きの変わった先。前の文と比べて読む。'
      return { score: 5 + (row.marks.key || row.marks.wavy ? 1 : 0), note: quotable(row.en) ? `${words[mark.a].text.replace(/[^A-Za-z ]/g, '')} が挟まった${turned}` : '' }
    }
    if (CONTRAST_TURN.has(phrase) && (startsSentence || afterComma) && quotable(tail)) {
      if (story) return { score: startsSentence ? 6 : 5, note: `▷◁の後ろ「${tail}」で、話の流れや気持ちが変わる。` }
      return { score: (startsSentence ? 6 : 5) + (row.marks.key || row.marks.wavy ? 1 : 0), note: `▷◁の後ろ「${tail}」が、向きの変わった先。ここを重く読む。` }
    }
    return { score: 1, note: '' }
  }
  if (kind === 'forward') {
    if (FORWARD_ADVERB.has(phrase) && !startsSentence) {
      // therefore などの副詞が文の中に挟まるときは、文全体が前を受けた結論（後ろだけを切り出すと主語が抜ける）
      const follows = story ? 'この文全体が、前の内容を受けて続くこと。' : 'この文全体が、前の内容を受けた結論。'
      return { score: 5, note: quotable(row.en) ? `${words[mark.a].text.replace(/[^A-Za-z ]/g, '')} が挟まった${follows}` : '' }
    }
    if (FORWARD_STRONG.has(phrase) || (phrase === 'so' && (startsSentence || afterComma))) {
      if ((startsSentence || afterComma) && quotable(tail)) {
        return { score: FORWARD_STRONG.has(phrase) ? 6 : 5, note: story ? `▷の後ろ「${tail}」が、前の出来事を受けて起きたこと。` : `▷の後ろ「${tail}」が、前の内容を受けた結果・結論。` }
      }
      return { score: 3, note: '' }
    }
    if (phrase === 'then') {
      const order = /それから|次に|そのあと|続いて/.test(row.ja ?? '')
      return { score: 2, note: order ? 'then は「それから」の意味で、出来事の順を表す。' : 'then は「そうなると・その上で」の意味で、前の内容を受けた結果を表す。' }
    }
    return { score: 3, note: '' }
  }
  if (kind === 'reason') {
    const clause = adverbClause(tree, mark.a)
    if (clause && !clause.nested) {
      const inside = fragment(words.slice(clause.first, clause.last + 1))
      const main = fragment([...words.slice(0, clause.first), ...words.slice(clause.last + 1)])
      // This is because 〜（前の内容の理由は〜だ）の型：because の節は補語で、M副詞節ではない
      if (/^(this|that|it)\s+(is|was|may be|might be|could be|seems to be|must be)$/i.test(main) && quotable(inside)) {
        return { score: 7, note: `This is because 〜 の型。This（前の文の内容）の理由が「${inside}」。前の文が結果、この文が理由。` }
      }
      if (quotable(inside) && quotable(main)) {
        const result = story ? 'その理由で起きたこと・した気持ち' : 'その理由から言える結論・出来事'
        return { score: phrase === 'because' ? 6 : 5, note: `「${inside}」が理由（M副詞節）。主節「${main}」が、${result}。` }
      }
    }
    if (phrase === 'for' && quotable(tail)) return { score: 3, note: `for の後ろ「${tail}」が、前の節の理由。` }
    return { score: 2, note: '' }
  }
  if (kind === 'add') {
    if (ADD_POINT.has(phrase) && startsSentence && quotable(tail)) return { score: 6, note: `「${tail}」は、前に続けて足された新しい論点。` }
    if (ADD_POINT.has(phrase) || phrase === 'also' || phrase === 'but also' || phrase === 'as well') return { score: 4, note: '' }
    return { score: mark.clause ? 2 : 1, note: '' }
  }
  if (kind === 'summary') {
    return { score: 3, note: quotable(tail) ? `⬜︎の後ろ「${tail}」が、前の内容のまとめ・言い換え。` : '' }
  }
  return { score: 1, note: '' }
}

// ◇（問題提起・問いかけ）の実例の候補。「?」は文全体、文の中の問いは問いの語を示す。問いの語のほうが見分けにくいので先に選ぶ。
function questionCandidates(row) {
  const { words, questions } = row.marks
  return questions.map(({ slot, word }) => (word === '?'
    ? { score: 2, words: highlight(words, slot, slot), note: '' }
    : { score: 3, words: highlight(words, slot, slot), note: '' }))
}

// 指示語の指す中身（人が1語ずつ決めた台帳 READING_REFERENCES）。本文の空白で区切った語の番号で引く。
function referentAt(id, row, at) {
  const table = READING_REFERENCES[id]?.[row.index + 1]
  if (!table) return ''
  const plain = `${row.en}`.split(/\s+/).filter(Boolean)
  if (plain.length !== row.marks.words.length) return ''
  if (letters(plain[at]) !== letters(row.marks.words[at].text)) return ''
  return table[at] ?? ''
}

function highlight(words, from, to) {
  return words.map((word, index) => ({ text: word.text, on: index >= from && index <= to, open: 0, close: 0 }))
}

// 記号の種類ごとの、1文の中の実例の候補 [{ score, words, note }]
function candidatesIn(kind, row, id, story = false) {
  const marks = row.marks
  const { words } = marks
  if (kind === 'key') return marks.key ? [{ score: 1, words: highlight(words, 0, words.length - 1), note: '' }] : []
  if (kind === 'wavy') {
    if (!marks.wavy) return []
    const strong = /\b(should|must|need to|important|essential|necessary)\b/i.test(row.en)
    return [{ score: (marks.key ? 1 : 3) + (strong ? 1 : 0), words: words.map((word) => ({ text: word.text, on: word.wavy, open: 0, close: 0 })), note: '' }]
  }
  if (kind === 'example') {
    if (!words.some((word) => word.parenOpen || word.sentenceOpen)) return []
    return [{
      score: 1,
      words: words.map((word) => ({
        text: word.text,
        on: false,
        open: word.parenOpen + (word.sentenceOpen ? 1 : 0),
        close: word.parenClose + (word.sentenceClose ? 1 : 0),
      })),
      note: '',
    }]
  }
  if (kind === 'ref') {
    const out = []
    words.forEach((word, at) => {
      if (!word.ref) return
      const referent = referentAt(id, row, at)
      const pointing = POINTING.has(norm(word.text))
      const score = referent ? (pointing ? 6 : 4) + (sentenceStartAt(words, at) ? 1 : 0) : 1
      out.push({ score, words: highlight(words, at, at), note: referent ? `${word.text.replace(/[^A-Za-z']/g, '')} ＝ ${referent}` : '' })
    })
    return out
  }
  if (kind === 'question') return questionCandidates(row)
  if (!SHAPE_KINDS.has(kind)) return []
  const tree = flattenWords(parseMarkup(row.markup).root).map((word) => ({ path: word.path }))
  return marks.marks.filter((mark) => mark.kind === kind).map((mark) => {
    const { score, note } = shapeCandidate(kind, mark, row, tree, story)
    return { score, words: highlight(words, mark.a, mark.b), note }
  })
}

// 1文の中の、その種類の記号の数（図形はまとまりごと、二重下線は語ごと、括弧は組ごと、波線・赤は文ごと）。
function countIn(kind, marks) {
  if (kind === 'key') return marks.key ? 1 : 0
  if (kind === 'wavy') return marks.wavy ? 1 : 0
  if (kind === 'ref') return marks.words.filter((word) => word.ref).length
  if (kind === 'example') return marks.marks.filter((mark) => mark.kind === 'example' && (mark.sentence || mark.example)).length
  if (kind === 'question') return marks.questions.length
  return marks.marks.filter((mark) => mark.kind === kind).length
}

// 前の文（実例の前後のつながりを見るため。長文の最初の文なら null）
const PREV_KINDS = new Set(['contrast', 'forward', 'summary', 'add', 'example', 'ref'])

/**
 * id        … 長文・作品の id（トピックセンテンスの段落の判断・指示語の台帳を引く）
 * sentences … 本文の順の [{ en, ja, markup, paragraphStart }]（markup は④文型の構造台帳。ない文は記号なし）
 * 返すもの：
 *   kinds      … MARK_GUIDE_KINDS の順に [{ ...kind, count, example }]。example は判断のしかたが分かる文を選ぶ
 *                { index, paragraph, en, ja, words, note, prev }（この長文に出なければ count 0・example null）
 *                note … 構造か人の台帳から確かに言える読み方の一言（言えなければ空）
 *                prev … 前の文 { en, ja }（つながりを見る種類だけ）
 *   paragraphs … 段落ごとのトピックセンテンス [{ paragraph, sentence: { index, en, ja, words } | null, reason }]
 *   whole      … 長文ごと評論でないときの理由（そのときは paragraphs は空）
 *   wholeAdvice … そのとき代わりに追う点
 */
export function markGuideForText(id, sentences = []) {
  let paragraph = 0
  const rows = sentences.map((sentence, index) => {
    if (index === 0 || sentence.paragraphStart) paragraph += 1
    return {
      index,
      paragraph,
      en: sentence.en,
      ja: sentence.ja,
      markup: sentence.markup,
      marks: sentence.markup ? discourseMarks(sentence.markup) : null,
    }
  })
  // 物語の長文（トピックセンテンスの台帳で長文ごと物語とした長文）は、一言を物語の読み方で書く
  const story = ENGLISH_KEY_PARAGRAPHS[id] === 'story'
  const kinds = MARK_GUIDE_KINDS.map((kind) => {
    let count = 0
    let best = null
    for (const row of rows) {
      if (!row.marks) continue
      const found = countIn(kind.id, row.marks)
      if (!found) continue
      count += found
      for (const candidate of candidatesIn(kind.id, row, id, story)) {
        if (!best || candidate.score > best.candidate.score) best = { row, candidate }
      }
    }
    if (!best) return { ...kind, count, example: null }
    const { row, candidate } = best
    const before = rows[row.index - 1]
    return {
      ...kind,
      count,
      example: {
        index: row.index,
        paragraph: row.paragraph,
        en: row.en,
        ja: row.ja,
        words: candidate.words,
        note: candidate.note,
        prev: PREV_KINDS.has(kind.id) && before ? { en: before.en, ja: before.ja } : null,
      },
    }
  })
  const decision = ENGLISH_KEY_PARAGRAPHS[id]
  const whole = typeof decision === 'string' ? KEY_SKIP_WHOLE[decision] ?? null : null
  const paragraphs = Array.isArray(decision)
    ? decision.map((item, p) => {
      if (typeof item === 'string') return { paragraph: p + 1, sentence: null, reason: KEY_SKIP_REASONS[item] ?? '' }
      const row = rows[item]
      const words = row?.marks ? row.marks.words.map((word) => ({ text: word.text, on: true, open: 0, close: 0 })) : null
      return { paragraph: p + 1, sentence: row ? { index: row.index, en: row.en, ja: row.ja, words } : null, reason: '' }
    })
    : []
  // 文ごとの記号の種類（④文型の段落の解説が、トピックセンテンスと読める手がかりを決めるのに使う。
  // requests/2026-12-18-reading-key-points-no-spoiler.json）
  const sentenceMarks = rows.map((row) => ({
    index: row.index,
    paragraph: row.paragraph,
    kinds: row.marks
      ? [...new Set([
        ...row.marks.marks.map((mark) => mark.kind),
        ...(row.marks.questions.length ? ['question'] : []),
        ...(row.marks.key ? ['key'] : []),
        ...(row.marks.wavy ? ['wavy'] : []),
      ])]
      : [],
  }))
  return { kinds, paragraphs, whole, wholeAdvice: whole ? WHOLE_TEXT_ADVICE[decision] ?? '' : '', sentenceMarks }
}
