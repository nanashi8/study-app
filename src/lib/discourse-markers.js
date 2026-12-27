// 長文の④文型の画面で、つなぎの語（ディスコースマーカー）・指示語・例の範囲を構造台帳から決める。
// 依頼: requests/2026-12-10-discourse-marker-prototype.json（2026-12-10〜11 利用者の依頼。試作を経て 12-11「本採用しなさい。」）
//   順接 ▷・逆接 ▷◁（主張や話の流れが変わる表現だけ）・理由 ◁・要約・説明 ⬜︎・並列・追加 ◯ の図形を語に重ねて描く。
//   例示の表現には図形を付けず括弧で括るだけ（for example・for instance・e.g. の文は文頭から文末まで大きい括弧、
//   such as は such as から例の終わりまで （ ））。指示語と並べる語（first・one・another など）は二重下線。
// 構造台帳の入れ子から語の役割を読み、副詞節の種類（副詞節:理由 など）と [接 …] の要素から機械で決める。
// 画面は src/components/NestedRoleSentence.jsx、試作の道具は scripts/prototype-discourse-markers.mjs（同じ判定を使う）。
// 強調表現・筆者の主張の波線は、人が1か所ずつ読んだ台帳から書き出した src/data/english-emphasis-wavy.js で決める
// （2026-12-13「英語の強調表現にも、国語のように波線を付しなさい。」requests/2026-12-13-english-emphasis-wavy.json）。
// 問題提起・問いかけの◇は、文末の「?」と、筆者が問いを立てている文の問いの語（whether・who など）に付ける。どこに付けるかは
// 人が1文ずつ読んだ台帳から書き出した src/data/english-question-marks.js で決める（2026-12-26 requests/2026-12-26-question-diamond-mark.json）。
import { READING_REFERENCE_SKIPS } from '../data/reading-references.js'
import { ENGLISH_QUESTION_MARKS } from '../data/english-question-marks.js'
import { ENGLISH_EMPHASIS_WAVY } from '../data/english-emphasis-wavy.js'
// 評論文のキーセンテンス（2026-12-13「キーセンテンスの背景を赤塗りつぶしにしてみなさい」requests/2026-12-13-key-sentence-red.json）
import { ENGLISH_KEY_SENTENCES } from '../data/key-sentences.js'

const ROLES = ['挿入文', '仮S', '真S', '仮O', '真O', 'O1', 'O2', 'S', 'V', 'O', 'C', 'M', '接', '独']
const ROLE_AT = new RegExp(`^\\[(${ROLES.join('|')})\\s`)

// ---- 構造台帳の記法を木に読む ----
export function parseMarkup(markup) {
  const root = { type: 'root', children: [] }
  const stack = [root]
  let buf = ''
  const flush = () => {
    if (buf) stack.at(-1).children.push({ type: 'text', text: buf })
    buf = ''
  }
  for (let i = 0; i < markup.length; i++) {
    const c = markup[i]
    const role = c === '[' ? markup.slice(i).match(ROLE_AT) : null
    const unit = c === '{' ? markup.slice(i).match(/^\{([^|{}[\]]*)\|/) : null
    if (role) {
      flush()
      const node = { type: 'role', role: role[1], children: [] }
      stack.at(-1).children.push(node)
      stack.push(node)
      i += role[0].length - 1
    } else if (unit) {
      flush()
      const node = { type: 'unit', label: unit[1].trim(), children: [] }
      stack.at(-1).children.push(node)
      stack.push(node)
      i += unit[0].length - 1
    } else if ((c === ']' || c === '}') && stack.length > 1) {
      flush()
      stack.pop()
    } else if (c === '|' && stack.at(-1).type === 'unit') {
      flush() // 並列の区切り（表示の改行だけに使う記号）
    } else {
      buf += c
    }
  }
  flush()
  return { root, balanced: stack.length === 1 }
}

const OPEN_ONLY = /^[“‘"'(（[]+$/
const PUNCT_ONLY = /^[,.;:!?”’"')）\]—–-]+$/

// 木を語の並びにする。語ごとに、外側からの節・句・要素の並び（path）を持つ。
export function flattenWords(root) {
  const words = []
  let space = true
  let pendingOpen = ''
  const visit = (node, path) => {
    node.first = words.length
    if (node.type === 'text') {
      for (const token of node.text.split(/(\s+)/)) {
        if (!token) continue
        if (/^\s+$/.test(token)) { space = true; continue }
        const last = words.at(-1)
        if (OPEN_ONLY.test(token)) { pendingOpen += token; space = false; continue }
        if (!space && !pendingOpen && last && (PUNCT_ONLY.test(token) || /^['’]/.test(token) || true)) {
          last.t += token
        } else {
          words.push({ t: pendingOpen + token, path })
          pendingOpen = ''
        }
        space = false
      }
    } else {
      const inner = node.type === 'root' ? [] : [...path, node]
      for (const child of node.children) visit(child, inner)
    }
    node.last = words.length - 1
  }
  visit(root, [])
  if (pendingOpen && words.length) words.at(-1).t += pendingOpen
  // 語のない節点（すき間だけ）の範囲を直す
  return words
}

const norm = (t) => t.toLowerCase().replace(/[^a-z.]/g, '').replace(/\.$/, '')
export const innermostRole = (w) => [...w.path].reverse().find((n) => n.type === 'role') ?? null
const parentOf = (w, node) => {
  const i = w.path.indexOf(node)
  return i > 0 ? w.path[i - 1] : null
}
const nodeWords = (node, words) => words.slice(node.first, node.last + 1)
const sentenceStart = (k, words) => k === 0 || /[.;:!?]["”’]?$/.test(words[k - 1].t) || /^[“‘"]/.test(words[k].t)

// 副詞節の種類 → 目印の種類
// 2026-12-11「逆説の図形は、主張や話の流れが変わる表現にのみ付けなさい」（requests/2026-12-11-example-paren-contrast-flow.json）：
//   対比の while・whereas は2つを並べて比べるだけで流れは変わらないので付けない。譲歩の節は although・though・even though
//   （前を認めてから主張へ向きを変える）だけに付け、even if・even when・whether・no matter（どちらでも変わらない条件）には付けない。
const CLAUSE_KIND = { 理由: 'reason', 原因: 'reason' }
const TURNING_CONCESSIONS = new Set(['although', 'though', 'even though'])
// 単語・言い回しの目印（長いものから当てる）。cond は語の置かれ方で当てるかを決める。
const PHRASES = [
  ['on the other hand', 'contrast'], ['in other words', 'summary'], ['to sum up', 'summary'], ['to put it simply', 'summary'],
  ['for this reason', 'forward'], ['that is why', 'forward'], ['as a result', 'forward'], ['what is more', 'add'],
  ['in addition', 'add'], ['as well', 'add'], ['in contrast', 'contrast'], ['by contrast', 'contrast'], ['even so', 'contrast'],
  ['on the contrary', 'contrast'], ['in short', 'summary'], ['in brief', 'summary'], ['in summary', 'summary'],
  ['in conclusion', 'summary'], ['for example', 'example'], ['for instance', 'example'], ['such as', 'example'],
  ['however', 'contrast'], ['nevertheless', 'contrast'], ['nonetheless', 'contrast'],
  ['therefore', 'forward'], ['thus', 'forward'], ['hence', 'forward'], ['consequently', 'forward'], ['accordingly', 'forward'],
  ['moreover', 'add'], ['furthermore', 'add'], ['additionally', 'add'], ['also', 'add'], ['namely', 'summary'],
  ['e.g', 'example'],
]
// 二重下線を引く語（2026-12-10 利用者の追加の指示「指示語やfirstやoneやanotherに二重下線を引く」）
//   ref … 指示語（前に出た語句・内容を指す語）と、並べる語（first・one・another など）。
//         2026-12-10 の追加の指示「oneと指示語は同じ扱いで」で、どちらも同じ二重下線の1種類にした
export const REF_WORDS = new Set(['this', 'that', 'these', 'those', 'such', 'it', 'its', 'they', 'them', 'their', 'former', 'latter'])
export const SEQ_WORDS = new Set(['first', 'firstly', 'second', 'secondly', 'third', 'thirdly', 'finally', 'lastly', 'one', 'another', 'others'])

const TIME_UNITS = /^(?:second|minute|hour|day|morning|afternoon|evening|night|week|month|year)$/
const WEEKDAYS = /^(?:mon|tues|wednes|thurs|fri|satur|sun)day$/
// 指示語と並べる語を探す。返すのは語の番号 → 'ref'
export function findReferenceWords(words) {
  const found = new Map()
  for (let k = 0; k < words.length; k++) {
    const n = norm(words[k].t)
    const prev = norm(words[k - 1]?.t ?? '')
    const next = norm(words[k + 1]?.t ?? '')
    const rn = innermostRole(words[k])
    const unit = [...words[k].path].reverse().find((x) => x.type === 'unit')
    if (REF_WORDS.has(n)) {
      if (n === 'that') {
        // 接続詞の that（[接 that]）と、関係詞の節の頭の that は指示語ではない
        if (rn?.role === '接') continue
        if (unit && /^関係/.test(unit.label) && unit.first === k) continue
        if (unit?.label === '挿入' && next === 'is') continue // that is（つまり）は言い換えの差し込み
      }
      if ((n === 'it' || n === 'its') && rn && /^仮/.test(rn.role)) continue // 形式主語・形式目的語の it
      if (n === 'such' && next === 'as') continue // such as は例のつなぎの語
      // it rained hard（天候の it）は、前の何かを指さない（2026-12-27）
      if (n === 'it' && /^(?:rain|snow)(?:s|ed)?$/.test(next)) continue
      if ((n === 'former' || n === 'latter') && prev !== 'the') continue
      found.set(k, 'ref')
    } else if (SEQ_WORDS.has(n)) {
      if (n === 'one' && (['no', 'any', 'every'].includes(prev) || next === 'another')) continue // no one・one another
      if (n === 'another' && prev === 'one') continue
      // 数・強め・決まった言い方の one・another・first は並べる語ではない（ライクロフトの私記 2026-12-15）：
      // one or two（一、二の）・one test, and one alone（ただ一つ）・quite another（まったく別の）・
      // from one … to another（次々に）・if one has（人が〜なら：一般の人の one）・the first freshness（いちばん初めの）
      if (n === 'one' && ['or', 'and'].includes(next) && /^(?:two|three)$/.test(norm(words[k + 2]?.t ?? ''))) continue
      if (n === 'one' && (next === 'alone' || words.slice(k + 1, k + 5).some((x) => norm(x.t) === 'alone'))) continue
      if (n === 'another' && prev === 'quite') continue
      if (n === 'one' && prev === 'from' && words.slice(k + 1, k + 6).some((x, i, list) => norm(x.t) === 'to' && /^another/.test(norm(list[i + 1]?.t ?? '')))) continue
      if (n === 'another' && prev === 'to' && words.slice(Math.max(0, k - 6), k).some((x, i, list) => norm(x.t) === 'from' && norm(list[i + 1]?.t ?? '') === 'one')) continue
      if (n === 'one' && ['if', 'when'].includes(prev)) continue
      // One evening（ある晩）・one hour earlier（1時間）・the third Sunday in May（第3日曜日）は時の数・日付で、並べる語ではない（2026-12-27）
      if (n === 'one' && TIME_UNITS.test(next)) continue
      if (/^(?:first|second|third)$/.test(n) && WEEKDAYS.test(next)) continue
      if (n === 'first' && prev === 'the' && next === 'freshness') continue
      // at first（最初は）・in the first place（そもそも）・for the first time（初めて）は熟語で、並べる語ではない（2026-12-17 講師の目の監査）
      if (n === 'first' && prev === 'at') continue
      if (n === 'first' && prev === 'the' && ['place', 'time'].includes(next) && ['in', 'for'].includes(norm(words[k - 2]?.t ?? ''))) continue
      if (/^(second|third)$/.test(n) && prev === 'a') continue // a third（3分の1）などの分数
      found.set(k, 'ref')
    } else if (n === 'other' && prev === 'the') {
      found.set(k, 'ref') // the other
    }
  }
  return found
}

const matchAt = (words, k, phrase) => {
  const parts = phrase.split(' ')
  for (let j = 0; j < parts.length; j++) {
    if (!words[k + j] || norm(words[k + j].t) !== parts[j]) return false
    if (j < parts.length - 1 && /[,.;:!?]$/.test(words[k + j].t)) return false
  }
  return true
}

// 語の並びにつなぎの語の目印を付ける。返すのは [{ a, b, kind, clause?, example? }]
export function findMarkers(words, root) {
  const marks = []
  const used = new Set()
  const take = (a, b, kind, extra = {}) => {
    for (let i = a; i <= b; i++) if (used.has(i)) return
    for (let i = a; i <= b; i++) used.add(i)
    marks.push({ a, b, kind, ...extra })
  }
  // ① [接 …] の要素と、副詞節の頭の接続詞
  for (let k = 0; k < words.length; k++) {
    const w = words[k]
    const rn = innermostRole(w)
    if (!rn || rn.role !== '接' || rn.first !== k) continue
    const b = rn.last
    const text = nodeWords(rn, words).map((x) => norm(x.t)).join(' ')
    const parent = parentOf(w, rn)
    const label = parent?.type === 'unit' ? parent.label : ''
    // 副詞節の頭の接続詞だけを節の種類で決める（節の中で2つ目の節をつなぐ and などは、ふつうの接続詞として扱う）
    if (label.startsWith('副詞節:') && parent.first === k) {
      const sort = label.slice(4).split(/[:>]/)[0]
      if (CLAUSE_KIND[sort] && text !== 'that') take(k, b, CLAUSE_KIND[sort])
      else if (sort === '譲歩' && TURNING_CONCESSIONS.has(text)) take(k, b, 'contrast')
      else if (sort === '結果' && text.startsWith('so')) take(k, b, 'forward')
      continue
    }
    const last = text.split(' ').at(-1)
    const clause = joinsClauses(rn, parent ?? null, words)
    if (text === 'but' && norm(words[b + 1]?.t ?? '') === 'also') take(k, b + 1, 'add', { clause })
    else if (text === 'and yet' || text === 'but' || text === 'yet') take(k, b, 'contrast')
    else if (text === 'and so' || text === 'so') take(k, b, 'forward')
    else if (text === 'for') take(k, b, 'reason')
    else if (['and', 'or', 'nor'].includes(last) && text.split(' ').length === 1) take(k, b, 'add', { andor: true, clause })
  }
  // ② 副詞・言い回し
  for (let k = 0; k < words.length; k++) {
    if (used.has(k)) continue
    const n = norm(words[k].t)
    for (const [phrase, kind] of PHRASES) {
      if (!matchAt(words, k, phrase)) continue
      const b = k + phrase.split(' ').length - 1
      if (phrase === 'also' && norm(words[k - 1]?.t ?? '') === 'but') continue
      // such as they（そういう人たち）のように、後ろが代名詞なら例ではない
      if (phrase === 'such as' && /^(i|you|he|she|it|we|they)$/.test(norm(words[b + 1]?.t ?? ''))) continue
      // all such as dwell …（〜するような人たちすべて）の as は関係詞で、例ではない
      if (phrase === 'such as' && norm(words[k - 1]?.t ?? '') === 'all') continue
      // even so long（それほど長くでも）は so が後ろの語を強めるだけで、逆接の even so（それでも）ではない
      if (phrase === 'even so' && !/[,;.!?]$/.test(words[b].t) && words[b + 1] && !/^[,;.!?]/.test(words[b + 1].t)) continue
      // as well as she could（できる限り）・just as well（同じくらい）は比べる言い方で、付け足しではない
      // （2026-12-17 講師の目の監査 requests/2026-12-17-prep-mark-guide-instructor-audit.json）
      if (phrase === 'as well' && norm(words[k - 1]?.t ?? '') === 'just') continue
      if (phrase === 'as well' && norm(words[b + 1]?.t ?? '') === 'as' && /^(i|you|he|she|it|we|they)$/.test(norm(words[b + 2]?.t ?? ''))) continue
      // however は文の副詞（コンマで区切る「しかし」）だけ。however reasonable …（どんなに…でも）は譲歩の条件で流れは変わらない
      if (phrase === 'however' && !/[,;.!?][\u0022\u201d\u2019]?$/.test(words[b].t)) continue
      take(k, b, kind)
      break
    }
    if (used.has(k)) continue
    const rn = innermostRole(words[k])
    const alone = rn && rn.first === k && rn.last === k
    // it amuses me then to see …（そのとき）のように、後ろに to が続く then は時を表し、順接ではない
    if (n === 'then' && alone && rn.role === 'M' && norm(words[k + 1]?.t ?? '') !== 'to') take(k, k, 'forward')
    else if (n === 'so' && sentenceStart(k, words) && /,$/.test(words[k].t)) take(k, k, 'forward')
    else if (n === 'yet' && sentenceStart(k, words)) take(k, k, 'contrast')
    else if (n === 'though' && alone && rn.role === 'M') take(k, k, 'contrast')
    else if (n === 'besides' && sentenceStart(k, words) && /,$/.test(words[k].t)) take(k, k, 'add')
    // a further problem（さらなる問題）は付け足し。shrink any further:（これ以上）のように後ろに名詞が続かないものは程度で、付け足しではない
    else if (n === 'further' && ['a', 'any'].includes(norm(words[k - 1]?.t ?? '')) && !/[,.;:!?]$/.test(words[k].t) && words[k + 1]) take(k, k, 'add')
    else if ((n === 'and' || n === 'or') && !/^whether$/.test(norm(words[k - 1]?.t ?? '')) &&
      !(n === 'and' && norm(words[k - 1]?.t ?? '') === norm(words[k + 1]?.t ?? ''))) {
      take(k, k, 'add', { andor: true, clause: false })
    }
  }
  // ③ 例の内容の範囲
  for (const m of marks) if (m.kind === 'example') m.example = exampleScope(m, words, root)
  return marks.sort((x, y) => x.a - y.a)
}

// [接 and] が節どうしをつなぐか：同じ入れ物の中で、後ろ（次の接続詞まで）に主語 S があるか。
function joinsClauses(conj, container, words) {
  const siblings = (container ?? { children: [] }).children.filter((c) => c.type !== 'text')
  const i = siblings.indexOf(conj)
  if (i < 0) return words.length && rootHasSubjectAfter(conj, words)
  for (const s of siblings.slice(i + 1)) {
    if (s.type === 'role' && s.role === '接') break
    if (s.type === 'role' && /S$/.test(s.role)) return true
  }
  return false
}
function rootHasSubjectAfter(conj, words) {
  for (let k = conj.last + 1; k < words.length; k++) {
    const rn = innermostRole(words[k])
    if (rn?.role === '接' && rn.first === k) return false
    if (rn && /S$/.test(rn.role) && rn.first === k) return true
  }
  return false
}

// 文ごと例になるつなぎの語（for example・for instance・e.g.）。such as は語句の例なので入らない
export const SENTENCE_EXAMPLES = Object.freeze(['for example', 'for instance', 'e.g'])
export function isSentenceExample(m, words) {
  if (m.kind !== 'example') return false
  const t = words.slice(m.a, m.b + 1).map((w) => norm(w.t)).join(' ').replace(/\.$/, '')
  return SENTENCE_EXAMPLES.includes(t)
}
// 例の内容の範囲。such as は後ろの語句（入れ物の終わりまで）、for example は入れ物の中の文（逆接・順接の接続詞で切る）。
function exampleScope(m, words, root) {
  const first = words[m.a]
  // 目印の語だけでできたいちばん外側の節点
  let mk = null
  for (const node of first.path) if (node.first >= m.a && node.last <= m.b) { mk = node; break }
  const container = mk ? (parentOf(first, mk) ?? root) : innermostContainer(first, m, root)
  const isSuch = norm(words[m.a].t) === 'such'
  if (isSuch) {
    const end = container.last
    // 2026-12-11「such asは例示で（）で括りなさい」：such as の語から例の終わりまでを （ ） で括る
    return end > m.b ? { from: m.a, to: end } : null
  }
  let from = container.first
  let to = container.last
  const cut = (k) => {
    const rn = innermostRole(words[k])
    return rn?.role === '接' && rn.first === k && parentOf(words[k], rn) === (container.type === 'root' ? null : container) &&
      ['but', 'yet', 'so', 'and', 'or'].includes(norm(words[k].t)) && joinsClauses(rn, container.type === 'root' ? null : container, words)
  }
  for (let k = m.a - 1; k > from; k--) {
    if (cut(k)) { from = k + 1; break }
    if (/[;:]$/.test(words[k].t)) { from = k + 1; break } // セミコロン・コロンの前の文は例に入れない
  }
  for (let k = m.b + 1; k <= to; k++) if (cut(k)) { to = k - 1; break }
  if (from === m.a) from = m.b + 1
  if (to === m.b) to = m.a - 1
  return to >= from ? { from, to } : null
}
function innermostContainer(w, m, root) {
  for (let i = w.path.length - 1; i >= 0; i--) if (w.path[i].last > m.b || w.path[i].first < m.a) return w.path[i]
  return root
}

// 目印の種類（図形）：順接 ▷・逆接 ▷◁・理由 ◁・要約説明 ⬜︎・並列追加 ◯・問題提起・問いかけ ◇。
// 例示（example）は判定の中だけの種類で、図形は描かない（2026-12-11「for exampleは例示の接続詞なので、⬜︎を付けないてください。
// 例示の表現は（）で括るだけにしなさい」requests/2026-12-11-example-paren-contrast-flow.json）。
export const DISCOURSE_MARK_KINDS = Object.freeze(['forward', 'contrast', 'reason', 'summary', 'add', 'question'])

/**
 * 1文の目印を、構造台帳の語の並び（空白で区切った語。句読点は前の語に付く）ごとに返す。
 *   words[i] … { text, kind, group, groupFirst, groupLast, ref, parenOpen, parenClose, sentenceOpen, sentenceClose }
 *     kind        … つなぎの語の種類（DISCOURSE_MARK_KINDS）。null は目印なし
 *     group       … 同じ図形で囲む語のまとまりの番号（for example・on the other hand は2語以上で1つ）
 *     ref         … 指示語・並べる語（二重下線）
 *     parenOpen / parenClose … such as の内容の ( ) をこの語の前・後ろに付ける数
 *     sentenceOpen / sentenceClose … for example などの文を囲む大きい括弧を、この語の前（文頭）・後ろ（文末）に付ける
 *     wavy / wavyFirst / wavyLast … 強調表現・筆者の主張の波線を引く語と、その始まり・終わりの語
 *     questionEnd … この語の後ろの「?」を◇で囲む（文末の「?」。語は囲まない）
 *   questions … [{ slot, word }]（◇を付けた語の番号と、'?' か問いの語）
 *   marks … [{ a, b, kind, sentence, example }]（a〜b は語の番号）
 *   wavy  … [始まり, 終わり] | null（波線の語の範囲）。options.wavy を false にすると台帳を読まない（台帳を書き出す道具が使う）
 *   key   … 評論文のキーセンテンスか（文の背景を薄い赤で塗る）
 */
export function discourseMarks(markup = '', options = {}) {
  const { root, balanced } = parseMarkup(`${markup}`)
  const words = flattenWords(root)
  const marks = findMarkers(words, root)
  const refs = findReferenceWords(words)
  // 人が1語ずつ読んで「何も指さない」と決めた語（関係詞の that・天気の it・this year の this・those who など）は
  // 二重下線を引かない（2026-12-17 講師の目の監査 requests/2026-12-17-prep-mark-guide-instructor-audit.json）
  for (const [slot, word] of READING_REFERENCE_SKIPS[letterKey(words.map((item) => item.t).join(''))] ?? []) {
    // 並べる語（one・first・another など）は利用者の指示（2026-12-10）で引くので、台帳の判断を当てるのは指示語だけ
    if (!REF_WORDS.has(word)) continue
    if (refs.has(slot) && letterKey(words[slot]?.t ?? '').replace(/[0-9]/g, '') === word) refs.delete(slot)
  }
  const out = words.map((word, index) => ({
    text: word.t,
    kind: null,
    group: -1,
    groupFirst: false,
    groupLast: false,
    ref: refs.has(index),
    parenOpen: 0,
    parenClose: 0,
    sentenceOpen: false,
    sentenceClose: false,
    wavy: false,
    wavyFirst: false,
    wavyLast: false,
    questionEnd: false,
  }))
  const wavy = options.wavy === false ? null : ENGLISH_EMPHASIS_WAVY[letterKey(words.map((word) => word.t).join(''))] ?? null
  if (wavy) {
    for (let i = wavy[0]; i <= wavy[1]; i++) {
      if (!out[i]) continue
      Object.assign(out[i], { wavy: true, wavyFirst: i === wavy[0], wavyLast: i === wavy[1] })
    }
  }
  marks.forEach((mark, group) => {
    // 例示の表現は語に図形を付けず、括弧で括るだけ（such as は 12-11 requests/2026-12-11-such-as-no-box.json、
    // for example などは 12-11 requests/2026-12-11-example-paren-contrast-flow.json）。
    if (mark.kind === 'example') {
      // 2026-12-11「for exampleは、節を囲む括弧より大きい図形の括弧で始めから終わりまで文頭と文末を囲い」
      if (isSentenceExample(mark, words)) {
        mark.sentence = true
        out[0].sentenceOpen = true
        out.at(-1).sentenceClose = true
      } else if (mark.example) {
        out[mark.example.from].parenOpen += 1
        out[mark.example.to].parenClose += 1
      }
      return
    }
    for (let i = mark.a; i <= mark.b; i++) {
      Object.assign(out[i], { kind: mark.kind, group, groupFirst: i === mark.a, groupLast: i === mark.b })
    }
  })
  const sentenceKey = letterKey(words.map((word) => word.t).join(''))
  const questions = (ENGLISH_QUESTION_MARKS[sentenceKey] ?? []).map(([slot, word]) => ({ slot, word }))
  questions.forEach(({ slot, word }, index) => {
    if (!out[slot]) return
    if (word === '?') out[slot].questionEnd = true
    else Object.assign(out[slot], { kind: 'question', group: marks.length + index, groupFirst: true, groupLast: true })
  })
  const key = ENGLISH_KEY_SENTENCES.has(sentenceKey)
  return { balanced, words: out, marks, questions, wavy, key }
}

const letterKey = (text) => `${text}`.toLowerCase().replace(/[^a-z0-9]/g, '')

/**
 * discourseMarks の目印を、画面の語の並び（wordTexts。④の入れ子の表示は 10:00 を 10 と 00、I'm を I と m に分ける）に移す。
 * 文字（英字と数字）の位置で対応させ、画面の語ごとに discourseMarks と同じ形の目印を返す。文字がそろわなければ null。
 * 1つの台帳の語が画面の2語以上に分かれたときは、二重下線と ( ) の開きは最初の語、( ) の閉じは最後の語に付ける。
 */
export function discourseMarksForWords(markup, wordTexts = []) {
  const { words } = discourseMarks(markup)
  const owner = []
  words.forEach((word, index) => {
    for (const _ of letterKey(word.text)) owner.push(index)
  })
  const shown = wordTexts.map(letterKey)
  if (shown.join('') !== words.map((word) => letterKey(word.text)).join('')) return null
  let offset = 0
  const from = shown.map((key) => {
    const index = owner[offset] ?? -1
    offset += key.length
    return index
  })
  if (from.some((index, k) => index < 0 || (k > 0 && index < from[k - 1]))) return null
  return from.map((index, k) => {
    const word = words[index]
    const first = k === 0 || from[k - 1] !== index
    const last = k === from.length - 1 || from[k + 1] !== index
    return {
      text: wordTexts[k],
      kind: word.kind,
      group: word.group,
      groupFirst: word.groupFirst && first,
      groupLast: word.groupLast && last,
      ref: word.ref && first,
      parenOpen: first ? word.parenOpen : 0,
      parenClose: last ? word.parenClose : 0,
      sentenceOpen: k === 0 && words[0].sentenceOpen,
      sentenceClose: k === from.length - 1 && words.at(-1).sentenceClose,
      wavy: word.wavy,
      wavyFirst: word.wavyFirst && first,
      wavyLast: word.wavyLast && last,
      questionEnd: word.questionEnd && last,
    }
  })
}
