#!/usr/bin/env node
// 長文の④文型の画面に、つなぎの語（ディスコースマーカー）の目印を重ねた試作画面を作る道具。
// 依頼: requests/2026-12-10-discourse-marker-prototype.json（2026-12-10 利用者の依頼）
//   順接 ▷・逆接 ▷◁・理由 ◁・要約・説明 ⬜︎・並列・追加 ◯（角のない楕円）で語を囲み、例はその内容を（ ）で囲む。
// 対象は ④文型の画面を使う英語の長文すべて（長文・基礎長文・名作の英語）。構造台帳の入れ子から語の役割を読み、
// 副詞節の種類（副詞節:理由 など）と [接 …] の要素から、つなぎの語の種類を機械で決める（人が1つずつ決めた台帳ではない）。
// アプリ本体には組み込まない。試作は書き出した HTML を開いて見る。
//
// 使い方:
//   node scripts/prototype-discourse-markers.mjs --out <書き出すフォルダ>   試作画面（index.html と data/*.json）を書き出す
//   node scripts/prototype-discourse-markers.mjs --check [--passage <長文id>] 全長文（または1本）を確かめる
//     確かめること：構造台帳と本文の語が一字一句そろう・台帳の括弧が閉じる・例のつなぎの語すべてに（ ）の範囲がある・
//     and・or の3通りの見せ方と例の2通りの見せ方が画面にある
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join, resolve } from 'node:path'

const DATA = new URL('../src/data/', import.meta.url)
const load = (path) => import(new URL(path, DATA).href)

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
const innermostRole = (w) => [...w.path].reverse().find((n) => n.type === 'role') ?? null
const parentOf = (w, node) => {
  const i = w.path.indexOf(node)
  return i > 0 ? w.path[i - 1] : null
}
const nodeWords = (node, words) => words.slice(node.first, node.last + 1)
const sentenceStart = (k, words) => k === 0 || /[.;:!?]["”’]?$/.test(words[k - 1].t) || /^[“‘"]/.test(words[k].t)

// 副詞節の種類 → 目印の種類
const CLAUSE_KIND = { 理由: 'reason', 原因: 'reason', 対比: 'contrast', 譲歩: 'contrast' }
// 単語・言い回しの目印（長いものから当てる）。cond は語の置かれ方で当てるかを決める。
const PHRASES = [
  ['on the other hand', 'contrast'], ['in other words', 'summary'], ['to sum up', 'summary'], ['to put it simply', 'summary'],
  ['for this reason', 'forward'], ['that is why', 'forward'], ['as a result', 'forward'], ['what is more', 'add'],
  ['in addition', 'add'], ['as well', 'add'], ['in contrast', 'contrast'], ['by contrast', 'contrast'], ['even so', 'contrast'],
  ['on the contrary', 'contrast'], ['in short', 'summary'], ['in brief', 'summary'], ['in summary', 'summary'],
  ['in conclusion', 'summary'], ['for example', 'example'], ['for instance', 'example'], ['such as', 'example'],
  ['however', 'contrast'], ['nevertheless', 'contrast'], ['nonetheless', 'contrast'], ['instead', 'contrast'],
  ['therefore', 'forward'], ['thus', 'forward'], ['hence', 'forward'], ['consequently', 'forward'], ['accordingly', 'forward'],
  ['moreover', 'add'], ['furthermore', 'add'], ['additionally', 'add'], ['also', 'add'], ['namely', 'summary'],
  ['e.g', 'example'],
]
// 二重下線を引く語（2026-12-10 利用者の追加の指示「指示語やfirstやoneやanotherに二重下線を引く」）
//   ref … 指示語（前に出た語句・内容を指す語）と、並べる語（first・one・another など）。
//         2026-12-10 の追加の指示「oneと指示語は同じ扱いで」で、どちらも同じ二重下線の1種類にした
const REF_WORDS = new Set(['this', 'that', 'these', 'those', 'such', 'it', 'its', 'they', 'them', 'their', 'former', 'latter'])
const SEQ_WORDS = new Set(['first', 'firstly', 'second', 'secondly', 'third', 'thirdly', 'finally', 'lastly', 'one', 'another', 'others'])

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
      }
      if ((n === 'it' || n === 'its') && rn && /^仮/.test(rn.role)) continue // 形式主語・形式目的語の it
      if (n === 'such' && next === 'as') continue // such as は例のつなぎの語
      if ((n === 'former' || n === 'latter') && prev !== 'the') continue
      found.set(k, 'ref')
    } else if (SEQ_WORDS.has(n)) {
      if (n === 'one' && (['no', 'any', 'every'].includes(prev) || next === 'another')) continue // no one・one another
      if (n === 'another' && prev === 'one') continue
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
export function findMarkers(words) {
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
      take(k, b, kind)
      break
    }
    if (used.has(k)) continue
    const rn = innermostRole(words[k])
    const alone = rn && rn.first === k && rn.last === k
    if (n === 'then' && alone && rn.role === 'M') take(k, k, 'forward')
    else if (n === 'so' && sentenceStart(k, words) && /,$/.test(words[k].t)) take(k, k, 'forward')
    else if (n === 'yet' && sentenceStart(k, words)) take(k, k, 'contrast')
    else if (n === 'though' && alone && rn.role === 'M') take(k, k, 'contrast')
    else if (n === 'besides' && sentenceStart(k, words) && /,$/.test(words[k].t)) take(k, k, 'add')
    else if (n === 'further' && ['a', 'any'].includes(norm(words[k - 1]?.t ?? ''))) take(k, k, 'add')
    else if ((n === 'and' || n === 'or') && !/^whether$/.test(norm(words[k - 1]?.t ?? '')) &&
      !(n === 'and' && norm(words[k - 1]?.t ?? '') === norm(words[k + 1]?.t ?? ''))) {
      take(k, k, 'add', { andor: true, clause: false })
    }
  }
  // ③ 例の内容の範囲
  for (const m of marks) if (m.kind === 'example') m.example = exampleScope(m, words)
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
function exampleScope(m, words) {
  const first = words[m.a]
  // 目印の語だけでできたいちばん外側の節点
  let mk = null
  for (const node of first.path) if (node.first >= m.a && node.last <= m.b) { mk = node; break }
  const container = mk ? (parentOf(first, mk) ?? ROOT_OF(words)) : innermostContainer(first, m, words)
  const isSuch = norm(words[m.a].t) === 'such'
  if (isSuch) {
    const end = container.last
    return end > m.b ? { from: m.b + 1, to: end } : null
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
let currentRoot = null
const ROOT_OF = () => currentRoot
function innermostContainer(w, m) {
  for (let i = w.path.length - 1; i >= 0; i--) if (w.path[i].last > m.b || w.path[i].first < m.a) return w.path[i]
  return currentRoot
}

// ---- 1文を画面用の形にする ----
const LABEL = { 前: '前置詞句', to: 'to不定詞', 引用: '引用' }
function elementLabel(node) {
  const units = node.children.filter((c) => c.type !== 'text' || c.text.trim())
  if (units.length !== 1 || units[0].type !== 'unit') return ''
  const key = units[0].label.split(/[:>]/)[0]
  return LABEL[key] ?? key
}
const splitPunct = (t) => {
  const m = t.match(/^([“‘"'(（[]*)(.*?)([,.;:!?”’"')）\]—–-]*)$/s)
  return m ? { pre: m[1], core: m[2], post: m[3] } : { pre: '', core: t, post: '' }
}

export function buildSentence(markup) {
  const { root, balanced } = parseMarkup(markup)
  currentRoot = root
  const words = flattenWords(root)
  const marks = findMarkers(words)
  const refs = findReferenceWords(words)
  const out = words.map((w, i) => ({ ...splitPunct(w.t), ...(refs.has(i) ? { u: refs.get(i) } : {}) }))
  marks.forEach((m, g) => {
    for (let i = m.a; i <= m.b; i++) {
      Object.assign(out[i], { k: m.kind, g, ...(m.andor ? { ao: m.clause ? 'c' : 'p' } : {}) })
    }
    // 2026-12-11 の追加の指示「for exampleは、節を囲む括弧より大きい図形の括弧で始めから終わりまで文頭と文末を囲い」
    if (isSentenceExample(m, words)) {
      m.sentence = true
      out[0].so = 1
      out[out.length - 1].sc = 1
      return
    }
    if (m.example) {
      out[m.example.from].po = (out[m.example.from].po ?? 0) + 1
      out[m.example.to].pc = (out[m.example.to].pc ?? 0) + 1
    }
  })
  // 主節の要素ごとにまとめる（文の外に置かれた語は前の要素へ）
  const els = []
  let current = null
  words.forEach((w, i) => {
    const top = w.path[0] ?? null
    if (!current || (top && current.node !== top)) {
      current = { node: top, role: top?.type === 'role' ? top.role : '', label: top?.type === 'role' ? elementLabel(top) : '', w: [] }
      els.push(current)
    }
    current.w.push(out[i])
  })
  return {
    balanced,
    words,
    marks,
    refs,
    els: els.map(({ role, label, w }) => ({ r: role, l: label, w })),
  }
}

// ---- 長文の一覧 ----
export async function loadPassages() {
  const { ALL_PASSAGES } = await load('passages.js')
  const { READING_SENTENCE_STRUCTURES } = await load('reading-structures/index.js')
  const { BASIC_READING_PASSAGES } = await load('basic-reading/index.js')
  const { BASIC_READING_STRUCTURES } = await load('basic-reading/structures/index.js')
  const { LITERATURE_SENTENCE_STRUCTURES } = await load('literature-structures/index.js')
  const { getLiteratureWork } = await load('public-domain-literature.js')
  const list = []
  for (const p of ALL_PASSAGES) {
    list.push({ id: p.id, group: '長文', level: p.level, title: p.title, titleJa: p.titleJa ?? '',
      sentences: p.sentences.map((s, i) => ({ en: s.en, ja: s.ja, para: Boolean(s.paragraphStart), entry: READING_SENTENCE_STRUCTURES[p.id]?.[i] })) })
  }
  for (const p of BASIC_READING_PASSAGES) {
    list.push({ id: p.id, group: '基礎長文', level: p.level, title: p.title, titleJa: p.titleJa ?? '',
      sentences: p.sentences.map((s, i) => ({ en: s.en, ja: s.ja, para: Boolean(s.paragraphStart), entry: BASIC_READING_STRUCTURES[p.id]?.[i] })) })
  }
  for (const [id, entries] of Object.entries(LITERATURE_SENTENCE_STRUCTURES)) {
    const work = getLiteratureWork(id)
    list.push({ id, group: '名作', level: work?.level ?? '', title: work?.title ?? id, titleJa: work?.titleJa ?? '',
      sentences: entries.map((e) => ({ en: null, ja: e.ja, para: e.p, entry: e })) })
  }
  return list
}

const letters = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

export function buildPassage(p) {
  const problems = []
  const sentences = p.sentences.map((s, i) => {
    if (!s.entry) { problems.push(`${p.id} ${i + 1}文目：構造台帳がない`); return null }
    const built = buildSentence(s.entry.markup)
    if (!built.balanced) problems.push(`${p.id} ${i + 1}文目：台帳の括弧が閉じない`)
    const text = built.words.map((w) => w.t).join(' ')
    if (s.en != null && letters(text) !== letters(s.en)) problems.push(`${p.id} ${i + 1}文目：本文と台帳の語がそろわない\n  本文 ${s.en}\n  台帳 ${text}`)
    for (const m of built.marks) {
      if (m.kind === 'example' && !m.example) problems.push(`${p.id} ${i + 1}文目：例「${built.words.slice(m.a, m.b + 1).map((w) => w.t).join(' ')}」の内容の範囲が決まらない`)
    }
    return { ja: s.ja, para: s.para, els: built.els, marks: built.marks, refs: built.refs, words: built.words }
  })
  return { problems, sentences }
}

// ---- 試作画面 ----
const KINDS = ['forward', 'contrast', 'reason', 'summary', 'example', 'add']
export const VARIANTS = Object.freeze({
  // 図形：重ね描き＝当初の指示の形（▷ ▷◁ ◁ ⬜︎ ◯）そのものを文字の上に重ねて描く（2026-12-11 の追加の指示）／枠＝前の試作の枠の形
  shape: [['draw', '重ね描き'], ['frame', '枠']],
  andor: [['all', '全部'], ['clause', '節どうし'], ['none', '囲まない']],
  example: [['box', '⬜︎＋（ ）'], ['paren', '（ ）だけ']],
})
// 表示の欄のオンオフ（2026-12-10 の追加の指示「表示のオンオフは、記号、二重下線、（）と全てで切り替える」）
export const VIEW_TOGGLES = Object.freeze([
  ['bMk', '記号', 'nomk'], ['bDu', '二重下線', 'nodu'], ['bPa', '（ ）', 'nopa'],
])
// 試作で見せる長文（2026-12-10 の追加の指示「長文の切り替えは不要」で1本だけ）
export const PROTOTYPE_PASSAGE = 'p_pre2plus_rural_bus_future'
function countMarks(sentences) {
  const c = Object.fromEntries(KINDS.map((k) => [k, 0]))
  c.andClause = 0
  for (const s of sentences) for (const m of s.marks) {
    c[m.kind]++
    if (m.andor && m.clause) c.andClause++
  }
  return c
}

// 画面下部の枠の切り替え（アプリの下部の枠と同じく、左に縦に並べる）
export const DOCK_PANELS = Object.freeze([
  ['steps', '段'], ['marks', '目印'], ['view', '表示'],
])

const HTML = String.raw`<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>つなぎの語の目印の試作</title>
<meta name="claude:search" content="英語長文の文型（S・V・O・C・M）の画面に、つなぎの語（ディスコースマーカー）を種類ごとの形の枠で囲み、指示語や first・one・another に二重下線を引いた試作画面。順接・逆接・理由・要約説明・並列追加を、矢印・向かい合う矢印・逆向きの矢印・四角・楕円で囲み、例はその内容をかっこで囲む。学習アプリと同じ画面下部の枠で、記号・二重下線・かっこの表示や囲み方を切り替える。">
<style>
/* VOICE  落ち着いた学習アプリの1画面。参考書に鉛筆で記号を書き込んだ気分
   IDEA   英文に記号を書き込んだ参考書のページ。形と二重下線だけで働きが分かる
   PICTURE 本文そのもの。枠の形（▷ ▷◁ ◁ ⬜︎ ◯）・例の（ ）・指示語の二重下線が主役
   COLOUR and TYPE アプリと同じ白地・藍の操作色・役割の色（S緑 V赤 O青 C黄 M紫）。枠と二重下線は墨色、切り替えで色分け
   LAYOUT  幅448pxの外枠（アプリと同じ）。上に題と凡例、下に本文、操作はすべて画面下部の枠（左の縦の切り替え＋操作） */
:root{color-scheme:light dark;--bg:light-dark(#f1f5f9,#0b1220);--card:light-dark(#fff,#111a2e);--ink:light-dark(#0f172a,#e2e8f0);--sub:light-dark(#64748b,#94a3b8);--line:light-dark(#e2e8f0,#1e293b);--mk:light-dark(#1e293b,#e2e8f0);
--b50:light-dark(#eef2ff,#1e1b4b);--b100:light-dark(#e0e7ff,#312e81);--b500:#6366f1;--b600:#4f46e5;--b700:light-dark(#4338ca,#c7d2fe);--chip:light-dark(#f1f5f9,#1e293b);
--S:light-dark(#10b981,#34d399);--V:light-dark(#f43f5e,#fb7185);--O:light-dark(#0ea5e9,#38bdf8);--C:light-dark(#f59e0b,#fbbf24);--M:light-dark(#8b5cf6,#a78bfa);--K:light-dark(#94a3b8,#64748b);
--forward:light-dark(#0f766e,#2dd4bf);--contrast:light-dark(#be123c,#fb7185);--reason:light-dark(#c2410c,#fb923c);--summary:light-dark(#4338ca,#818cf8);--add:light-dark(#475569,#cbd5e1);--ref:light-dark(#0f172a,#f8fafc);--seq:light-dark(#0f172a,#f8fafc)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Hiragino Sans","Noto Sans JP",system-ui,sans-serif;overflow:hidden}
.shell{max-width:448px;height:100%;margin:0 auto;background:var(--card);border-inline:1px solid var(--line);display:flex;flex-direction:column}
.scroll{flex:1;overflow-y:auto;overscroll-behavior:contain}
header{padding:14px 16px 10px;border-bottom:1px solid var(--line)}
header .crumb{font-size:13px;color:var(--sub)}
header h1{font-size:20px;line-height:1.25;margin:2px 0 0;text-wrap:balance}
.legend{display:grid;gap:16px;padding:12px 16px;border-bottom:1px solid var(--line);font-size:13px}
.legend div{display:grid;grid-template-columns:7.4em 1fr auto;align-items:center;gap:10px}
.legend .ex{font-size:14px;white-space:nowrap}
.legend small{color:var(--sub);font-size:13px}
.count{font-size:13px;color:var(--sub);white-space:nowrap}
.note{font-size:13px;color:var(--sub);padding:10px 16px 0;margin:0}
main{padding:4px 16px 28px}
.para{margin-top:14px;padding-top:10px;border-top:1px dashed var(--line)}
.sent{margin:12px 0 4px}
.no{font-size:12px;color:var(--sub);margin-right:4px}
.en{font-size:17px;line-height:2.9}
.el{display:inline-block;position:relative;line-height:1.6;margin-right:5px;padding-bottom:16px;vertical-align:top}
.el::after{content:"";position:absolute;left:0;right:0;bottom:13px;border-bottom:2px solid var(--c,var(--K))}
.el .lb{position:absolute;left:0;bottom:-3px;font-size:11px;font-weight:700;color:var(--c,var(--K));white-space:nowrap}
/* 表示の切り替えは見えなくするだけで場所を残す（2026-12-10「文字を動かさずに」） */
.plain .el::after,.plain .el .lb{visibility:hidden}
.r-S,.r-仮S,.r-真S{--c:var(--S)}.r-V{--c:var(--V)}.r-O,.r-O1,.r-O2,.r-仮O,.r-真O{--c:var(--O)}.r-C{--c:var(--C)}.r-M{--c:var(--M)}
.mk{position:relative;display:inline-block;padding:0 .5em;margin:0 4px}
.mk svg{position:absolute;inset:-3px 0;width:100%;height:calc(100% + 6px);overflow:visible;pointer-events:none}
.mk polygon,.mk rect,.mk ellipse{fill:none;stroke:var(--k,var(--mk));stroke-width:1.6;stroke-linejoin:round}
.colored .mk{--k:var(--kc)}.colored .pa{color:var(--summary)}
.mk.forward{--kc:var(--forward)}.mk.contrast{--kc:var(--contrast)}.mk.reason{--kc:var(--reason)}.mk.summary,.mk.example{--kc:var(--summary)}.mk.add{--kc:var(--add)}
.mk.add{padding:0 .75em}.mk.add svg{inset:-5px 0;width:100%;height:calc(100% + 10px)}
/* 重ね描き：三角は文字の上下に大きくはみ出し、四角は◯と同じだけはみ出す */
/* 2026-12-11「図形をもう少し小さく」「隣の語や . , に干渉しないように少し小さく」：
   図形は語の場所（左右の余白まで）の中だけに描き、横へはみ出さない。上下は三角5px・四角と◯3pxまで */
.mk svg.dr{inset:-3px 0;width:100%;height:calc(100% + 6px)}
.mk.forward svg.dr,.mk.reason svg.dr,.mk.contrast svg.dr{inset:-5px 0;width:100%;height:calc(100% + 10px)}
/* for example の文の大きい括弧：( ) より高く、文頭と文末に描く */
.pb{display:inline-block;position:relative;width:.55em;height:1em;margin:0 2px;vertical-align:-.15em}
.pb svg{position:absolute;left:0;top:-.5em;width:100%;height:calc(100% + 1em);overflow:visible}
.pb path{fill:none;stroke:var(--mk);stroke-width:2;stroke-linecap:round}
.colored .pb path{stroke:var(--summary)}

.mk polygon{stroke-linejoin:round}
.mk.forward,.mk.contrast{padding-right:.85em}.mk.contrast,.mk.reason{padding-left:.85em}
.mk.off svg{visibility:hidden}
.pa{font-weight:800;color:var(--mk);margin:0 1px}
.du{text-decoration-line:underline;text-decoration-style:double;text-decoration-thickness:1.5px;text-underline-offset:4px;text-decoration-color:var(--mk);text-decoration-skip-ink:none}
.colored .du{text-decoration-color:#0284c7}
.nomk .mk svg{visibility:hidden}
.nodu .du{text-decoration:none}
.nopa .pa{visibility:hidden}
.ja{font-size:14px;color:var(--sub);margin:0 0 6px}
.nja .ja{visibility:hidden}
.loading{color:var(--sub);padding:20px 0}
/* 画面下部の枠（アプリの下部の枠と同じ作り：左に縦の切り替え、右に見出し1行＋操作1行） */
.dock{display:flex;flex:none;border-top:1px solid var(--b100);background:var(--card);box-shadow:0 -10px 30px -22px rgba(15,23,42,.6);padding-bottom:env(safe-area-inset-bottom)}
.tabs{display:flex;flex-direction:column;gap:2px;width:44px;flex:none;padding:4px 0 4px 4px}
.tabs button{flex:1;min-height:0;border:0;border-radius:6px;background:var(--chip);color:var(--sub);font:800 10px/1 inherit;cursor:pointer}
.tabs button[aria-pressed=true]{background:var(--b600);color:#fff}
.panels{display:grid;flex:1;min-width:0}
.panel{grid-area:1/1;padding:6px 8px 8px;display:flex;flex-direction:column;gap:5px}
.panel[aria-hidden=true]{visibility:hidden}
.head{font-size:12px;font-weight:800;color:var(--b700);display:flex;gap:8px;align-items:center;min-height:18px}
.head small{font-weight:600;color:var(--sub)}
.line{display:grid;grid-template-columns:auto 1fr;white-space:nowrap;gap:6px;align-items:center;font-size:12px;color:var(--sub);font-weight:700}
.seg{display:flex;gap:3px;background:var(--chip);border-radius:12px;padding:3px}
.seg button,.tg button,.nav button{flex:1;min-height:38px;border-radius:9px;border:0;background:transparent;color:var(--b700);font:800 13px/1.1 inherit;padding:0 4px;cursor:pointer}
.seg button[aria-pressed=true]{background:var(--b500);color:#fff;box-shadow:0 1px 2px rgba(0,0,0,.15)}
.tg{display:flex;gap:5px}
.tg button{background:var(--b50);border-radius:999px;min-height:36px}
.tg button.all{flex:.8;border:1.5px solid var(--b500)}
.tg button[aria-pressed=true]{background:#10b981;color:#fff}
.steps{display:grid;grid-template-columns:repeat(6,1fr);gap:2px}
.steps button{min-height:44px;border:0;border-radius:12px;background:transparent;color:var(--b700);display:flex;flex-direction:column;align-items:center;justify-content:center;font:inherit;cursor:pointer;line-height:1.15}
.steps button b{font-size:11px;font-weight:900}.steps button span{font-size:10px;font-weight:800;letter-spacing:-.06em;white-space:nowrap}
.steps button[aria-selected=true]{background:var(--b500);color:#fff}
button:focus-visible{outline:3px solid var(--O);outline-offset:2px}
</style>
</head>
<body>
<div class="shell" id="shell">
  <div class="scroll" id="scroller">
    <header>
      <div class="crumb" id="crumb">長文 ／ 試作</div>
      <h1 id="title">読み込み中…</h1>
    </header>
    <div class="legend" id="legend"></div>
    <p class="note">つなぎの語の種類と二重下線の語は、構造台帳の節の種類と要素から機械で決めた試作です。S・V・O・C・M の下線は主節の要素だけです。操作は画面下部の枠でします（段・目印・表示）。</p>
    <main id="main"><p class="loading">読み込み中…</p></main>
  </div>
  <div class="dock" data-study-dock>
    <div class="tabs" role="group" aria-label="下部パネルの切り替え" id="tabs"></div>
    <div class="panels">
      <div class="panel" data-panel="steps">
        <div class="head" id="stepsHead">段 <small>試作は ④文型 だけ</small></div>
        <div class="steps" role="tablist" aria-label="長文の段を選ぶ" id="steps"></div>
      </div>
      <div class="panel" data-panel="marks">
        <div class="line"><span>図形</span><div class="seg" id="shape"></div></div>
        <div class="line"><span>and・or</span><div class="seg" id="andor"></div></div>
        <div class="line"><span>例</span><div class="seg" id="example"></div></div>
      </div>
      <div class="panel" data-panel="view">
        <div class="tg" id="marksView">
          <button id="bMk" aria-pressed="true">記号</button>
          <button id="bDu" aria-pressed="true">二重下線</button>
          <button id="bPa" aria-pressed="true">（ ）</button>
          <button id="bAll" class="all" aria-pressed="true">全て</button>
        </div>
        <div class="tg">
          <button id="bSvoc" aria-pressed="true">文型の下線</button>
          <button id="bJa" aria-pressed="true">和訳</button>
          <button id="bColor" aria-pressed="false">色分け</button>
        </div>
      </div>
    </div>
  </div>
</div>
<script>
{
const VARIANTS = __VARIANTS__;
const VIEW_TOGGLES = __VIEW_TOGGLES__;
const PASSAGE = __PASSAGE__;
const DOCK_PANELS = __DOCK_PANELS__;
const KINDS = [
  ['forward','順接','therefore・so・as a result'],
  ['contrast','逆接','but・however・although'],
  ['reason','理由','because・since・for'],
  ['summary','要約・説明','in short・in other words'],
  ['example','例','for example の文・such as（ ）'],
  ['add','並列・追加','and・or・also・moreover'],
];
const UNDER = [['ref','指示語','this・it・they・one・first・another']];
const STEPS = [['①','準備'],['②','語句'],['③','直訳'],['④','文型'],['⑤','和訳'],['⑥','問題']];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SHAPE = {
  forward: '<polygon points="0,0 86,0 100,50 86,100 0,100"/>',
  contrast: '<polygon points="0,0 100,0 86,50 100,100 0,100 14,50"/>',
  reason: '<polygon points="14,0 100,0 100,100 14,100 0,50"/>',
  summary: '<rect x="0" y="0" width="100" height="100"/>',
  example: '<rect x="0" y="0" width="100" height="100"/>',
  add: '<ellipse cx="50" cy="50" rx="50" ry="50"/>',
};
// 重ね描き：◯と同じく、文字より大きく、文字の上に重ねて描く（場所は枠と同じなので、切り替えても文字は動かない）
const DRAW = {
  forward: '<polygon points="0,0 100,50 0,100"/>',
  contrast: '<polygon points="0,0 50,50 0,100"/><polygon points="100,0 50,50 100,100"/>',
  reason: '<polygon points="100,0 0,50 100,100"/>',
  summary: '<rect x="0" y="0" width="100" height="100"/>',
  example: '<rect x="0" y="0" width="100" height="100"/>',
  add: '<ellipse cx="50" cy="50" rx="50" ry="50"/>',
};
// for example の文を囲む大きい括弧（( ) より大きく、上下にはみ出して描く）
const bigParen = d => '<span class="pa pb" aria-hidden="true"><svg viewBox="0 0 10 100" preserveAspectRatio="none"><path d="' + d + '" vector-effect="non-scaling-stroke"/></svg></span>';
const BIG_OPEN = bigParen('M9,1 C1,25 1,75 9,99');
const BIG_CLOSE = bigParen('M1,1 C9,25 9,75 1,99');
const frame = (k, how) => {
  const draw = (how || state.shape) === 'draw';
  const body = (draw ? DRAW : SHAPE)[k].replace(/\/>/g, ' vector-effect="non-scaling-stroke"/>');
  return '<svg class="' + (draw ? 'dr' : 'fr') + '" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + body + '</svg>';
};
const state = { shape: 'draw', andor: 'all', example: 'box', panel: 'view' };
try { Object.assign(state, JSON.parse(localStorage.getItem('dm-proto') || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem('dm-proto', JSON.stringify(state)); } catch (e) {} };
const shell = document.getElementById('shell');
const main = document.getElementById('main');
const scroller = document.getElementById('scroller');
let passage = null;
let index = [];

const shown = w => {
  if (!w.k) return false;
  if (w.ao && state.andor === 'none') return false;
  if (w.ao === 'p' && state.andor === 'clause') return false;
  if (w.k === 'example' && state.example === 'paren') return false;
  return true;
};
const underOn = w => !!w.u;
const core = w => underOn(w) ? '<span class="du ' + w.u + '">' + esc(w.core) + '</span>' : esc(w.core);
function renderWords(ws) {
  let html = '';
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i];
    const open = '<span class="pa">（</span>'.repeat(w.po || 0);
    const close = '<span class="pa">）</span>'.repeat(w.pc || 0);
    if (i) html += ' ';
    if (w.so) html += BIG_OPEN;
    if (w.k != null && (i === 0 || ws[i - 1].g !== w.g)) {
      let j = i; const parts = [];
      while (j < ws.length && ws[j].g === w.g) { parts.push(ws[j]); j++; }
      const inner = parts.map((p, n) => (n ? esc(p.pre) : '') + core(p) + (n < parts.length - 1 ? esc(p.post) : '')).join(' ');
      const last = parts[parts.length - 1];
      const on = shown(w);
      html += open + esc(w.pre) + '<span class="mk ' + w.k + (on ? '' : ' off') + '">' + frame(w.k) + inner + '</span>' + ((last.pc || 0) ? '<span class="pa">）</span>'.repeat(last.pc) : '') + esc(last.post) + (last.sc ? BIG_CLOSE : '');
      i = j - 1;
      continue;
    }
    html += esc(w.pre) + open + core(w) + close + esc(w.post) + (w.sc ? BIG_CLOSE : '');
  }
  return html;
}
function render() {
  if (!passage) return;
  const counts = {};
  const unders = {};
  let html = '';
  passage.sentences.forEach((s, i) => {
    for (const el of s.els) for (const w of el.w) {
      if (w.k != null && shown(w)) counts[w.g + ':' + i] = w.k;
      if (underOn(w)) unders[w.u] = (unders[w.u] || 0) + 1;
    }
    const parts = s.els.map(el => '<span class="el r-' + esc(el.r) + '">' + renderWords(el.w) + (el.r ? '<span class="lb">' + esc(el.r + (el.l ? ' ' + el.l : '')) + '</span>' : '') + '</span>').join('');
    html += '<div class="sent' + (s.para && i ? ' para' : '') + '"><div class="en"><span class="no">' + (i + 1) + '</span>' + parts + '</div>' + (s.ja ? '<p class="ja">' + esc(s.ja) + '</p>' : '') + '</div>';
  });
  main.innerHTML = html;
  const byKind = {};
  for (const k of Object.values(counts)) byKind[k] = (byKind[k] || 0) + 1;
  document.getElementById('legend').innerHTML = KINDS.map(([k, n, ex]) =>
    '<div><span class="ex"><span class="mk ' + k + '">' + frame(k) + n + '</span></span><small>' + esc(ex) + '</small><span class="count">' + (byKind[k] || 0) + 'か所</span></div>'
  ).join('') + UNDER.map(([k, n, ex]) =>
    '<div><span class="ex"><span class="du ' + k + '" style="font-weight:700">' + n + '</span></span><small>' + esc(ex) + '</small><span class="count">' + (unders[k] || 0) + 'か所</span></div>'
  ).join('');
}
function seg(id, key) {
  const box = document.getElementById(id);
  box.innerHTML = VARIANTS[key].map(([v, n]) => '<button data-v="' + v + '" aria-pressed="' + (state[key] === v) + '">' + esc(n) + '</button>').join('');
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    state[key] = b.dataset.v; save();
    for (const x of box.children) x.setAttribute('aria-pressed', x === b);
    render();
  });
}
seg('shape', 'shape');
seg('andor', 'andor');
seg('example', 'example');
const toggle = (id, cls, invert) => {
  const b = document.getElementById(id);
  b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on);
    shell.classList.toggle(cls, invert ? !on : on);
  });
};
toggle('bSvoc', 'plain', true);
toggle('bColor', 'colored', false);
toggle('bJa', 'nja', true);
// 記号・二重下線・（ ）をそれぞれ、また「全て」でまとめてオンオフする
const allBtn = document.getElementById('bAll');
const syncAll = () => allBtn.setAttribute('aria-pressed', VIEW_TOGGLES.every(([id]) => document.getElementById(id).getAttribute('aria-pressed') === 'true'));
const setMark = (id, cls, on) => {
  document.getElementById(id).setAttribute('aria-pressed', on);
  shell.classList.toggle(cls, !on);
};
for (const [id, , cls] of VIEW_TOGGLES) {
  document.getElementById(id).addEventListener('click', () => {
    setMark(id, cls, document.getElementById(id).getAttribute('aria-pressed') !== 'true');
    syncAll();
  });
}
allBtn.addEventListener('click', () => {
  const on = allBtn.getAttribute('aria-pressed') !== 'true';
  for (const [id, , cls] of VIEW_TOGGLES) setMark(id, cls, on);
  syncAll();
});

// 下部の枠の左の縦の切り替え
const tabs = document.getElementById('tabs');
const panels = [...document.querySelectorAll('.panel')];
function showPanel(id) {
  state.panel = id; save();
  for (const b of tabs.children) b.setAttribute('aria-pressed', b.dataset.p === id);
  for (const p of panels) p.setAttribute('aria-hidden', p.dataset.panel !== id);
}
tabs.innerHTML = DOCK_PANELS.map(([id, n]) => '<button data-p="' + id + '" aria-pressed="false">' + esc(n) + '</button>').join('');
tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showPanel(b.dataset.p); });
showPanel(DOCK_PANELS.some(p => p[0] === state.panel) ? state.panel : 'view');

// 段（試作は④文型だけ。ほかを押したら見出しで知らせる）
const steps = document.getElementById('steps');
const stepsHead = document.getElementById('stepsHead');
steps.innerHTML = STEPS.map(([n, l], i) => '<button role="tab" aria-selected="' + (i === 3) + '" data-i="' + i + '"><b>' + n + '</b><span>' + l + '</span></button>').join('');
steps.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  stepsHead.innerHTML = b.dataset.i === '3' ? '段 <small>④文型を表示中</small>' : '段 <small>' + esc(STEPS[b.dataset.i].join('')) + 'は試作にありません（④文型だけ）</small>';
});

fetch('data/' + PASSAGE + '.json').then(r => r.json()).then(data => {
  passage = data;
  document.getElementById('crumb').textContent = '長文 ／ 準2級プラス ／ 試作';
  document.getElementById('title').textContent = passage.title + (passage.titleJa ? '（' + passage.titleJa + '）' : '');
  render();
});
}
</script>
</body>
</html>
`

function writeOut(dir, built) {
  // 画面に出すのは1本だけ（長文の切り替えはしない）
  const one = built.find((b) => b.p.id === PROTOTYPE_PASSAGE)
  mkdirSync(join(dir, 'data'), { recursive: true })
  const data = {
    id: one.p.id, title: one.p.title, titleJa: one.p.titleJa,
    sentences: one.sentences.map((s) => ({ ja: s.ja, para: s.para, els: s.els })),
  }
  writeFileSync(join(dir, 'data', `${one.p.id}.json`), JSON.stringify(data))
  writeFileSync(join(dir, 'index.html'), pageHtml())
}
const pageHtml = () => HTML.replace('__VARIANTS__', JSON.stringify(VARIANTS)).replace('__DOCK_PANELS__', JSON.stringify(DOCK_PANELS))
  .replace('__VIEW_TOGGLES__', JSON.stringify(VIEW_TOGGLES)).replace('__PASSAGE__', JSON.stringify(PROTOTYPE_PASSAGE))

// 表示の切り替えで本文の文字が動かないことを、ブラウザで全部の組み合わせを開いて確かめる
// （2026-12-10 の追加の指示「文字を動かさずに、表示非表示の切り替えができるように」）
export const LAYOUT_TOGGLES = Object.freeze(['bMk', 'bDu', 'bPa', 'bSvoc', 'bJa', 'bColor'])
async function checkLayout(built) {
  const dir = mkdtempSync(join(tmpdir(), 'dm-layout-'))
  const problems = []
  let server
  let browser
  try {
    writeOut(dir, built)
    const types = { '.html': 'text/html; charset=utf-8', '.json': 'application/json' }
    server = createServer((req, res) => {
      const name = decodeURIComponent(new URL(req.url, 'http://x').pathname)
      const path = join(dir, name === '/' ? 'index.html' : name)
      try {
        const body = readFileSync(path)
        res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' })
        res.end(body)
      } catch {
        res.writeHead(404)
        res.end()
      }
    })
    await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
    const { chromium } = await import('playwright')
    browser = await chromium.launch()
    for (const width of [375, 448]) {
      const page = await browser.newPage({ viewport: { width, height: 800 } })
      await page.goto(`http://127.0.0.1:${server.address().port}/`)
      await page.waitForSelector('#main .sent')
      await page.evaluate(() => document.fonts.ready)
      const r = await page.evaluate(({ toggles, variants }) => {
        const main = document.getElementById('main')
        const snap = () => {
          const out = []
          const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const range = document.createRange()
            for (let i = 0; i < n.data.length; i++) {
              if (!n.data[i].trim()) continue
              range.setStart(n, i)
              range.setEnd(n, i + 1)
              const b = range.getBoundingClientRect()
              out.push(n.data[i] + '@' + Math.round(b.left * 10) / 10 + ',' + Math.round(b.top * 10) / 10)
            }
          }
          return out
        }
        const pressed = (id) => document.getElementById(id).getAttribute('aria-pressed') === 'true'
        const set = (id, on) => { if (pressed(id) !== on) document.getElementById(id).click() }
        const pick = (box, v) => document.querySelector('#' + box + ' button[data-v="' + v + '"]').click()
        pick('shape', variants.shape[0][0])
        pick('andor', variants.andor[0][0])
        pick('example', variants.example[0][0])
        for (const id of toggles) set(id, id !== 'bColor')
        const base = snap()
        const bad = []
        let states = 0
        const compare = (label) => {
          const now = snap()
          states++
          if (now.length !== base.length) { bad.push(label + '：文字の数が ' + base.length + ' → ' + now.length); return }
          const at = now.findIndex((v, i) => v !== base[i])
          if (at >= 0) bad.push(label + '：' + (at + 1) + '文字目「' + base[at] + '」→「' + now[at] + '」')
        }
        for (const [h] of variants.shape) for (const [a] of variants.andor) for (const [e] of variants.example) {
          pick('shape', h)
          pick('andor', a)
          pick('example', e)
          for (let mask = 0; mask < 1 << toggles.length; mask++) {
            toggles.forEach((id, i) => set(id, !!(mask & (1 << i))))
            compare('図形 ' + h + '・and・or ' + a + '・例 ' + e + '・' + toggles.map((id, i) => id + (mask & (1 << i) ? '入' : '切')).join(' '))
          }
          // 「全て」でまとめて切る・入れる
          document.getElementById('bAll').click()
          compare('全て ' + (pressed('bAll') ? '入' : '切'))
          document.getElementById('bAll').click()
          compare('全て ' + (pressed('bAll') ? '入' : '切'))
        }
        // 図形が隣の語や句読点に重ならない（2026-12-11 の追加の指示）。2px 以上あける。重ね描きと枠の両方で、図形の四角と、その語の外の文字を比べる
        const overlaps = []
        for (const [h] of variants.shape) {
          pick('shape', h)
          pick('andor', variants.andor[0][0])
          pick('example', variants.example[0][0])
          const chars = []
          const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            if (n.parentElement.closest('.lb')) continue
            const range = document.createRange()
            for (let i = 0; i < n.data.length; i++) {
              if (!n.data[i].trim()) continue
              range.setStart(n, i)
              range.setEnd(n, i + 1)
              const r = range.getBoundingClientRect()
              // 文字の見える部分（行の高さの上下の空きを除いた字面）
              chars.push({ node: n, ch: n.data[i], l: r.left, r: r.right, t: r.top + r.height * 0.18, b: r.bottom - r.height * 0.12 })
            }
          }
          for (const svg of main.querySelectorAll('.mk svg')) {
            const mk = svg.parentElement
            const box = svg.getBoundingClientRect()
            for (const c of chars) {
              if (mk.contains(c.node)) continue
              if (c.r > box.left - 2 && c.l < box.right + 2 && c.b > box.top - 2 && c.t < box.bottom + 2) {
                overlaps.push(h + '：「' + mk.textContent + '」の図形が「' + c.ch + '」に重なる')
                break
              }
            }
          }
        }
        return { bad, overlaps, states, chars: base.length, sentences: main.querySelectorAll('.sent').length }
      }, { toggles: LAYOUT_TOGGLES, variants: VARIANTS })
      console.log(`幅 ${width}px：${r.sentences}文・${r.chars}文字を ${r.states}通りで比べた`)
      if (r.sentences !== 25) problems.push(`幅 ${width}px：文の数が25ではなく ${r.sentences}`)
      const combos = VARIANTS.shape.length * VARIANTS.andor.length * VARIANTS.example.length
      if (r.states !== combos * (2 ** LAYOUT_TOGGLES.length + 2)) problems.push(`幅 ${width}px：比べた通りが足りない（${r.states}）`)
      problems.push(...r.bad.slice(0, 20).map((b) => `幅 ${width}px ${b}`))
      problems.push(...r.overlaps.map((b) => `幅 ${width}px ${b}`))
      console.log(`幅 ${width}px：図形と、その外の文字の重なり ${r.overlaps.length}件`)
      await page.close()
    }
  } finally {
    await browser?.close()
    server?.close()
    rmSync(dir, { recursive: true, force: true })
  }
  return problems
}

async function main() {
  const args = process.argv.slice(2)
  const out = args.includes('--out') ? resolve(args[args.indexOf('--out') + 1]) : null
  const only = args.includes('--passage') ? args[args.indexOf('--passage') + 1] : null
  const check = args.includes('--check')
  const layout = args.includes('--check-layout')
  let passages = await loadPassages()
  if (only) passages = passages.filter((p) => p.id === only)
  const problems = []
  if (!passages.length) problems.push(`長文が見つからない：${only}`)
  if (!only && passages.length !== 98) problems.push(`④文型の画面を使う長文は98本のはずが ${passages.length} 本`)
  const built = []
  for (const p of passages) {
    const r = buildPassage(p)
    problems.push(...r.problems)
    built.push({ p, sentences: r.sentences.filter(Boolean) })
  }
  const all = built.flatMap((b) => b.sentences)
  const c = countMarks(all)
  const exampleCount = all.reduce((n, s) => n + s.marks.filter((m) => m.kind === 'example').length, 0)
  const parens = all.reduce((n, s) => n + s.marks.filter((m) => m.kind === 'example' && !m.sentence && m.example).length, 0)
  const phraseExamples = all.reduce((n, s) => n + s.marks.filter((m) => m.kind === 'example' && !m.sentence).length, 0)
  // for example・for instance・e.g. のある文は、文頭から文末まで大きい括弧で囲む
  let sentenceExamples = 0
  for (const { p, sentences } of built) sentences.forEach((s, i) => {
    const has = s.marks.some((m) => m.sentence)
    const flat = s.els.flatMap((el) => el.w)
    const opens = flat.filter((w) => w.so).length
    const closes = flat.filter((w) => w.sc).length
    if (has) sentenceExamples++
    if (has && !(flat[0].so && flat[flat.length - 1].sc && opens === 1 && closes === 1)) problems.push(`${p.id} ${i + 1}文目：for example の文が文頭から文末まで大きい括弧で囲まれていない`)
    if (!has && (opens || closes)) problems.push(`${p.id} ${i + 1}文目：for example のない文に大きい括弧`)
    for (const m of s.marks) {
      const t = s.words.slice(m.a, m.b + 1).map((w) => norm(w.t)).join(' ').replace(/\.$/, '')
      if (SENTENCE_EXAMPLES.includes(t) && !m.sentence) problems.push(`${p.id} ${i + 1}文目：「${t}」が文ごとの括弧になっていない`)
      if (m.sentence && flat.some((w) => w.po || w.pc) && s.marks.every((x) => !x.example || x.sentence)) problems.push(`${p.id} ${i + 1}文目：for example の文に小さい ( ) が残っている`)
    }
  })
  // 重ね描きは前の試作より小さく（2026-12-11 の2回の指示。横へはみ出さず、上下は三角5px・四角と◯3pxまで）
  const insets = [...HTML.matchAll(/svg\.dr\{inset:([^;]+);/g)].map((m) => m[1].split(' ').map((v) => Math.abs(parseFloat(v))))
  if (insets.length !== 2 || insets.some((v) => v[0] > 5 || v[1] !== 0) || insets[0][0] > 3) problems.push('重ね描きの図形が小さくなっていない（横へはみ出さない・上下は三角5px・ほか3pxまで）')
  if (!/\.pb svg\{[^}]*top:-\.5em/.test(HTML)) problems.push('for example の大きい括弧が ( ) より大きくない')
  for (const key of ['shape', 'andor', 'example']) if (!HTML.includes(`seg('${key}', '${key}')`)) problems.push(`切り替え ${key} が画面にない`)
  if (VARIANTS.andor.length !== 3 || VARIANTS.example.length !== 2 || 'under' in VARIANTS) problems.push('and・or の3通り・例の2通りの切り替えがそろっていない（二重下線の出し分けは置かない）')
  // 重ね描き（2026-12-11 の追加の指示）：当初の指示の図形そのもの。▷ と ◁ は三角、▷◁ は向かい合う2つの三角、⬜︎ は四角、◯ は楕円
  if (VARIANTS.shape?.map(([v]) => v).join() !== 'draw,frame') problems.push('図形の切り替え（重ね描き・枠）がない')
  const draw = HTML.slice(HTML.indexOf('const DRAW = {'), HTML.indexOf('};', HTML.indexOf('const DRAW = {')))
  const want = {
    forward: ['0,0 100,50 0,100'], reason: ['100,0 0,50 100,100'],
    contrast: ['0,0 50,50 0,100', '100,0 50,50 100,100'],
  }
  for (const [k, pts] of Object.entries(want)) {
    const line = draw.split('\n').find((l) => l.trim().startsWith(k + ':')) ?? ''
    const got = [...line.matchAll(/points="([^"]+)"/g)].map((m) => m[1])
    if (got.join('|') !== pts.join('|')) problems.push(`重ね描きの ${k} が当初の図形（三角）になっていない：${got.join('|')}`)
  }
  for (const k of ['summary', 'example']) if (!new RegExp(k + ": '<rect").test(draw)) problems.push(`重ね描きの ${k} が四角でない`)
  if (!/add: '<ellipse/.test(draw)) problems.push('重ね描きの並列・追加が楕円でない')
  if (!/svg\.dr\{inset:-3px 0;/.test(HTML)) problems.push('重ね描きが文字の外へはみ出して描かれていない')
  if (/rx="11"/.test(HTML) || !/add: '<ellipse/.test(HTML)) problems.push('並列・追加の枠が楕円になっていない')
  // 操作はすべて画面下部の枠に置く（本文の上に操作を置かない）。長文の切り替えは置かない
  const page = pageHtml()
  const body = page.slice(page.indexOf('<body>'), page.indexOf('<div class="dock"'))
  if (/<(button|select)\b/.test(body)) problems.push('画面下部の枠の外に操作（ボタン・選択）がある')
  if (/<select\b|id="(pick|prev|next)"|data-panel="pick"/.test(page)) problems.push('長文の切り替えが残っている')
  if (DOCK_PANELS.map(([id]) => id).join() !== 'steps,marks,view') problems.push('下部の枠の欄は 段・目印・表示 の3つ')
  for (const [id] of DOCK_PANELS) if (!page.includes(`data-panel="${id}"`)) problems.push(`下部の枠に「${id}」の欄がない`)
  for (const id of ['andor', 'example', 'bMk', 'bDu', 'bPa', 'bAll', 'bSvoc', 'bColor', 'bJa', 'steps']) {
    const at = page.indexOf(`id="${id}"`)
    if (at < page.indexOf('<div class="dock"')) problems.push(`操作 ${id} が画面下部の枠にない`)
  }
  if (VIEW_TOGGLES.map(([, n]) => n).join('・') !== '記号・二重下線・（ ）') problems.push('表示のオンオフは 記号・二重下線・（ ） と 全て')
  for (const [, , cls] of VIEW_TOGGLES) if (!new RegExp(`\\.${cls} `).test(page)) problems.push(`表示のオンオフ ${cls} の見た目がない`)
  if (!built.some((b) => b.p.id === PROTOTYPE_PASSAGE)) problems.push(`試作の長文 ${PROTOTYPE_PASSAGE} がない`)
  // 二重下線：指示語・並べる語が1つもない長文は、全98本の中にあるはずがない（判定が働いているか）
  const refCount = all.reduce((n, s) => n + [...s.refs.values()].filter((v) => v === 'ref').length, 0)
  for (const { p, sentences } of built) {
    sentences.forEach((s, i) => {
      // 対象の語の全件が、二重下線か、外す理由（接続詞・関係詞の that、形式主語の it など）のどれかに当たる
      s.words.forEach((w, k) => {
        const n = norm(w.t)
        if (!REF_WORDS.has(n) && !SEQ_WORDS.has(n)) return
        if (s.refs.has(k)) return
        const rn = innermostRole(w)
        const unit = [...w.path].reverse().find((x) => x.type === 'unit')
        const prev = norm(s.words[k - 1]?.t ?? '')
        const next = norm(s.words[k + 1]?.t ?? '')
        const reason =
          (n === 'that' && (rn?.role === '接' || (unit && /^関係/.test(unit.label) && unit.first === k))) ||
          ((n === 'it' || n === 'its') && /^仮/.test(rn?.role ?? '')) ||
          (n === 'such' && next === 'as') ||
          ((n === 'former' || n === 'latter') && prev !== 'the') ||
          (n === 'one' && (['no', 'any', 'every'].includes(prev) || next === 'another')) ||
          (n === 'another' && prev === 'one') ||
          (/^(second|third)$/.test(n) && prev === 'a')
        if (!reason) problems.push(`${p.id} ${i + 1}文目：「${w.t}」に二重下線がなく、外す理由もない`)
      })
      for (const [k, kind] of s.refs) {
        const w = s.words[k]
        const n = norm(w.t)
        const rn = innermostRole(w)
        if (n === 'that' && rn?.role === '接') problems.push(`${p.id} ${i + 1}文目：接続詞の that に二重下線`)
        if (n === 'it' && /^仮/.test(rn?.role ?? '')) problems.push(`${p.id} ${i + 1}文目：形式主語の it に二重下線`)
        if (kind !== 'ref') problems.push(`${p.id} ${i + 1}文目：二重下線の種類が1つにそろっていない（${kind}）`)
      }
      if (s.marks.some((m) => ['first', 'one', 'another'].includes(norm(s.words[m.a].t)))) problems.push(`${p.id} ${i + 1}文目：first・one・another が枠のまま`)
    })
  }
  console.log(`長文 ${built.length}本・${all.length}文`)
  console.log(`目印：順接 ${c.forward}・逆接 ${c.contrast}・理由 ${c.reason}・要約説明 ${c.summary}・例 ${c.example}・並列追加 ${c.add}（うち節どうしの and・or ${c.andClause}）`)
  console.log(`例の内容の（ ）（such as など）：${parens}/${phraseExamples}・for example などの文の大きい括弧：${sentenceExamples}文（例の目印は全部で ${exampleCount}）`)
  console.log(`二重下線（指示語・one・first・another など、1種類）：${refCount}`)
  if (out) {
    writeOut(out, built)
    console.log(`書き出し：${out}`)
  }
  if (layout) problems.push(...(await checkLayout(built)))
  if (problems.length) {
    console.error(`❌ ${problems.length}件\n${problems.slice(0, 40).join('\n')}`)
    process.exitCode = 1
  } else if (layout) {
    console.log('✅ 表示の切り替えと目印の選び方のすべての組み合わせで、本文の文字が1文字も動かない')
  } else if (check) {
    console.log('✅ 全長文の全文で、台帳と本文がそろい、例の（ ）・二重下線と、画面下部の枠の操作（段・目印・表示）がそろっている')
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await main()
