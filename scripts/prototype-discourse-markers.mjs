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
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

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
const LIST_WORDS = new Set(['first', 'firstly', 'second', 'secondly', 'third', 'thirdly', 'finally', 'lastly'])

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
    else if (LIST_WORDS.has(n) && sentenceStart(k, words) && /,$/.test(words[k].t)) take(k, k, 'add')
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
  const out = words.map((w) => ({ ...splitPunct(w.t) }))
  marks.forEach((m, g) => {
    for (let i = m.a; i <= m.b; i++) {
      Object.assign(out[i], { k: m.kind, g, ...(m.andor ? { ao: m.clause ? 'c' : 'p' } : {}) })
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
    return { ja: s.ja, para: s.para, els: built.els, marks: built.marks, words: built.words }
  })
  return { problems, sentences }
}

// ---- 試作画面 ----
const KINDS = ['forward', 'contrast', 'reason', 'summary', 'example', 'add']
export const VARIANTS = Object.freeze({
  andor: [['all', '全部囲む'], ['clause', '節どうしだけ'], ['none', '囲まない']],
  example: [['box', '語を⬜︎＋（内容）'], ['paren', '（内容）だけ']],
})

function countMarks(sentences) {
  const c = Object.fromEntries(KINDS.map((k) => [k, 0]))
  c.andClause = 0
  for (const s of sentences) for (const m of s.marks) {
    c[m.kind]++
    if (m.andor && m.clause) c.andClause++
  }
  return c
}

const HTML = String.raw`<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>つなぎの語の目印の試作</title>
<meta name="claude:search" content="英語長文の文型（S・V・O・C・M）の画面に、つなぎの語（ディスコースマーカー）を種類ごとの形の枠で囲んで目印にした試作画面。順接・逆接・理由・要約説明・並列追加を、矢印・向かい合う矢印・逆向きの矢印・四角・楕円で囲み、例はその内容をかっこで囲む。長文98本から選び、and・or の囲み方や例の見せ方を切り替えて見比べられる。">
<style>
/* VOICE  落ち着いた学習アプリの1画面。参考書に鉛筆で記号を書き込んだ気分
   IDEA   英文に記号を書き込んだ参考書のページ。形だけで種類が分かる
   PICTURE 本文そのもの。枠の形（▷ ▷◁ ◁ ⬜︎ ◯）と例の（ ）が主役
   COLOUR and TYPE アプリと同じ白地・役割の色（S緑 V赤 O青 C黄 M紫）。枠は墨色、切り替えで色分け
   LAYOUT  幅448pxの外枠（アプリと同じ）。上に長文の選択と凡例、下に本文、画面下部に切り替え */
:root{color-scheme:light dark;--bg:light-dark(#f1f5f9,#0b1220);--card:light-dark(#fff,#111a2e);--ink:light-dark(#0f172a,#e2e8f0);--sub:light-dark(#64748b,#94a3b8);--line:light-dark(#e2e8f0,#1e293b);--mk:light-dark(#1e293b,#e2e8f0);
--S:light-dark(#10b981,#34d399);--V:light-dark(#f43f5e,#fb7185);--O:light-dark(#0ea5e9,#38bdf8);--C:light-dark(#f59e0b,#fbbf24);--M:light-dark(#8b5cf6,#a78bfa);--K:light-dark(#94a3b8,#64748b);
--forward:light-dark(#0f766e,#2dd4bf);--contrast:light-dark(#be123c,#fb7185);--reason:light-dark(#c2410c,#fb923c);--summary:light-dark(#4338ca,#818cf8);--add:light-dark(#475569,#cbd5e1)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Hiragino Sans","Noto Sans JP",system-ui,sans-serif;overflow-x:clip}
.shell{max-width:448px;margin:0 auto;min-height:100vh;background:var(--card);border-inline:1px solid var(--line)}
header{padding:14px 16px 10px;border-bottom:1px solid var(--line)}
select{width:100%;font:inherit;font-size:16px;min-height:44px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:0 8px}
header h1{font-size:20px;line-height:1.25;margin:10px 0 0}
.steps{display:flex;gap:4px;margin-top:10px}
.steps span{flex:1;text-align:center;font-size:13px;padding:5px 0;border-radius:8px;background:light-dark(#f1f5f9,#1e293b);color:var(--sub)}
.steps span.on{background:var(--ink);color:var(--card);font-weight:700}
.legend{display:grid;gap:8px;padding:12px 16px;border-bottom:1px solid var(--line);font-size:13px}
.legend div{display:grid;grid-template-columns:7.4em 1fr auto;align-items:center;gap:10px}
.legend .ex{font-size:14px;white-space:nowrap}
.legend small{color:var(--sub);font-size:13px}
.count{font-size:13px;color:var(--sub);white-space:nowrap}
.note{font-size:13px;color:var(--sub);padding:10px 16px 0;margin:0}
main{padding:4px 16px 200px}
.para{margin-top:14px;padding-top:10px;border-top:1px dashed var(--line)}
.sent{margin:12px 0 4px}
.no{font-size:12px;color:var(--sub);margin-right:4px}
.en{font-size:17px;line-height:2.9}
.el{display:inline-block;position:relative;line-height:1.6;margin-right:5px;padding-bottom:16px;vertical-align:top}
.el::after{content:"";position:absolute;left:0;right:0;bottom:13px;border-bottom:2px solid var(--c,var(--K))}
.el .lb{position:absolute;left:0;bottom:-3px;font-size:11px;font-weight:700;color:var(--c,var(--K));white-space:nowrap}
.plain .el{padding-bottom:0;margin-right:4px}.plain .el::after,.plain .el .lb{display:none}
.r-S,.r-仮S,.r-真S{--c:var(--S)}.r-V{--c:var(--V)}.r-O,.r-O1,.r-O2,.r-仮O,.r-真O{--c:var(--O)}.r-C{--c:var(--C)}.r-M{--c:var(--M)}
.mk{position:relative;display:inline-block;padding:0 .5em;margin:0 1px;font-weight:700}
.mk svg{position:absolute;inset:-3px 0;width:100%;height:calc(100% + 6px);overflow:visible;pointer-events:none}
.mk polygon,.mk rect,.mk ellipse{fill:none;stroke:var(--k,var(--mk));stroke-width:1.6;stroke-linejoin:round}
.colored .mk{--k:var(--kc)}.colored .pa{color:var(--summary)}
.mk.forward{--kc:var(--forward)}.mk.contrast{--kc:var(--contrast)}.mk.reason{--kc:var(--reason)}.mk.summary,.mk.example{--kc:var(--summary)}.mk.add{--kc:var(--add)}
.mk.add{padding:0 .75em}.mk.add svg{inset:-6px -1px;width:calc(100% + 2px);height:calc(100% + 12px)}
.mk.forward,.mk.contrast{padding-right:.85em}.mk.contrast,.mk.reason{padding-left:.85em}
.off{font-weight:inherit!important;padding:0!important;margin:0!important}.off svg{display:none}
.pa{font-weight:800;color:var(--mk);margin:0 1px}
.ja{font-size:14px;color:var(--sub);margin:0 0 6px}
.nja .ja{display:none}
.dock{position:fixed;left:50%;bottom:0;transform:translateX(-50%);width:min(448px,100%);background:var(--card);border-top:1px solid var(--line);padding:8px 12px calc(8px + env(safe-area-inset-bottom));display:grid;gap:6px}
.row{display:grid;grid-template-columns:4.6em 1fr;gap:6px;align-items:center;font-size:13px;color:var(--sub)}
.seg{display:flex;gap:4px}
.seg button,.tg button{flex:1;min-height:40px;border-radius:10px;border:1px solid var(--line);background:light-dark(#f8fafc,#1e293b);color:var(--ink);font:inherit;font-size:13px;padding:0 4px}
.seg button[aria-pressed=true],.tg button[aria-pressed=true]{background:var(--ink);color:var(--card);border-color:var(--ink);font-weight:700}
.tg{display:flex;gap:4px}
button:focus-visible,select:focus-visible{outline:3px solid var(--O);outline-offset:2px}
.loading{color:var(--sub);padding:20px 0}
</style>
</head>
<body>
<div class="shell" id="shell">
  <header>
    <label for="pick" style="font-size:13px;color:var(--sub)">長文を選ぶ（全98本）</label>
    <select id="pick"></select>
    <h1 id="title">読み込み中…</h1>
    <div class="steps"><span>①準備</span><span>②語句</span><span>③直訳</span><span class="on">④文型</span><span>⑤和訳</span><span>⑥問題</span></div>
  </header>
  <div class="legend" id="legend"></div>
  <p class="note">つなぎの語の種類は、構造台帳の節の種類と接続詞の要素から機械で決めた試作です。S・V・O・C・M の下線は主節の要素だけです。</p>
  <main id="main"><p class="loading">読み込み中…</p></main>
  <nav class="dock" aria-label="表示の切り替え">
    <div class="row"><span>and・or</span><div class="seg" id="andor"></div></div>
    <div class="row"><span>例</span><div class="seg" id="example"></div></div>
    <div class="tg">
      <button id="bSvoc" aria-pressed="true">文型の下線</button>
      <button id="bColor" aria-pressed="false">色分け</button>
      <button id="bJa" aria-pressed="true">和訳</button>
    </div>
  </nav>
</div>
<script>
{
const VARIANTS = __VARIANTS__;
const KINDS = [
  ['forward','順接','therefore・so・as a result'],
  ['contrast','逆接','but・however・although'],
  ['reason','理由','because・since・for'],
  ['summary','要約・説明','in short・in other words'],
  ['example','例（ ）','for example・such as'],
  ['add','並列・追加','and・or・also・moreover'],
];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SHAPE = {
  forward: '<polygon points="0,0 86,0 100,50 86,100 0,100"/>',
  contrast: '<polygon points="0,0 100,0 86,50 100,100 0,100 14,50"/>',
  reason: '<polygon points="14,0 100,0 100,100 14,100 0,50"/>',
  summary: '<rect x="0" y="0" width="100" height="100"/>',
  example: '<rect x="0" y="0" width="100" height="100"/>',
  add: '<ellipse cx="50" cy="50" rx="50" ry="50"/>',
};
const frame = k => '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + SHAPE[k].replace('/>', ' vector-effect="non-scaling-stroke"/>') + '</svg>';
const state = { andor: 'all', example: 'box' };
try { Object.assign(state, JSON.parse(localStorage.getItem('dm-proto') || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem('dm-proto', JSON.stringify(state)); } catch (e) {} };
const shell = document.getElementById('shell');
const main = document.getElementById('main');
let passage = null;
let index = [];

const shown = w => {
  if (!w.k) return false;
  if (w.ao && state.andor === 'none') return false;
  if (w.ao === 'p' && state.andor === 'clause') return false;
  if (w.k === 'example' && state.example === 'paren') return false;
  return true;
};
function renderWords(ws) {
  let html = '';
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i];
    const open = '<span class="pa">（</span>'.repeat(w.po || 0);
    const close = '<span class="pa">）</span>'.repeat(w.pc || 0);
    if (i) html += ' ';
    if (w.k != null && (i === 0 || ws[i - 1].g !== w.g)) {
      let j = i; const parts = [];
      while (j < ws.length && ws[j].g === w.g) { parts.push(ws[j]); j++; }
      const inner = parts.map((p, n) => (n ? esc(p.pre) : '') + esc(p.core) + (n < parts.length - 1 ? esc(p.post) : '')).join(' ');
      const last = parts[parts.length - 1];
      const on = shown(w);
      html += open + esc(w.pre) + '<span class="mk ' + w.k + (on ? '' : ' off') + '">' + (on ? frame(w.k) : '') + inner + '</span>' + ((last.pc || 0) ? '<span class="pa">）</span>'.repeat(last.pc) : '') + esc(last.post);
      i = j - 1;
      continue;
    }
    html += esc(w.pre) + open + esc(w.core) + close + esc(w.post);
  }
  return html;
}
function render() {
  if (!passage) return;
  const counts = {};
  let html = '';
  passage.sentences.forEach((s, i) => {
    for (const el of s.els) for (const w of el.w) if (w.k != null && shown(w)) counts[w.g + ':' + i] = w.k;
    const parts = s.els.map(el => '<span class="el r-' + esc(el.r) + '">' + renderWords(el.w) + (el.r ? '<span class="lb">' + esc(el.r + (el.l ? ' ' + el.l : '')) + '</span>' : '') + '</span>').join('');
    html += '<div class="sent' + (s.para && i ? ' para' : '') + '"><div class="en"><span class="no">' + (i + 1) + '</span>' + parts + '</div>' + (s.ja ? '<p class="ja">' + esc(s.ja) + '</p>' : '') + '</div>';
  });
  main.innerHTML = html;
  const byKind = {};
  for (const k of Object.values(counts)) byKind[k] = (byKind[k] || 0) + 1;
  document.getElementById('legend').innerHTML = KINDS.map(([k, n, ex]) =>
    '<div><span class="ex"><span class="mk ' + k + '">' + frame(k) + n + '</span></span><small>' + esc(ex) + '</small><span class="count">' + (byKind[k] || 0) + 'か所</span></div>'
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

async function open(id) {
  main.innerHTML = '<p class="loading">読み込み中…</p>';
  const res = await fetch('data/' + encodeURIComponent(id) + '.json');
  passage = await res.json();
  document.getElementById('title').textContent = passage.title + (passage.titleJa ? '（' + passage.titleJa + '）' : '');
  render();
  window.scrollTo(0, 0);
}
const pick = document.getElementById('pick');
pick.addEventListener('change', () => { location.hash = pick.value.replace(/[^A-Za-z0-9-]/g, '-'); });
function fromHash() {
  const h = location.hash.slice(1);
  const hit = index.find(p => p.id.replace(/[^A-Za-z0-9-]/g, '-') === h) || index.find(p => p.id === 'p_pre2plus_rural_bus_future') || index[0];
  pick.value = hit.id;
  open(hit.id);
}
fetch('data/index.json').then(r => r.json()).then(list => {
  index = list;
  const groups = {};
  for (const p of list) (groups[p.group] = groups[p.group] || []).push(p);
  pick.innerHTML = Object.entries(groups).map(([g, ps]) => '<optgroup label="' + esc(g + '（' + ps.length + '本）') + '">' +
    ps.map(p => '<option value="' + esc(p.id) + '">' + esc((p.level ? p.level + '｜' : '') + p.title + '（目印' + p.marks + '）') + '</option>').join('') + '</optgroup>').join('');
  window.addEventListener('hashchange', fromHash);
  fromHash();
});
}
</script>
</body>
</html>
`

function writeOut(dir, built) {
  mkdirSync(join(dir, 'data'), { recursive: true })
  const index = []
  for (const { p, sentences } of built) {
    const data = {
      id: p.id, title: p.title, titleJa: p.titleJa,
      sentences: sentences.map((s) => ({ ja: s.ja, para: s.para, els: s.els })),
    }
    writeFileSync(join(dir, 'data', `${p.id}.json`), JSON.stringify(data))
    index.push({ id: p.id, group: p.group, level: levelName(p), title: p.title, marks: sentences.reduce((n, s) => n + s.marks.length, 0) })
  }
  writeFileSync(join(dir, 'data', 'index.json'), `[\n${index.map((x) => JSON.stringify(x)).join(',\n')}\n]\n`)
  writeFileSync(join(dir, 'index.html'), HTML.replace('__VARIANTS__', JSON.stringify(VARIANTS)))
}
const LEVEL_NAMES = { 5: '5級', 4: '4級', 3: '3級', pre2: '準2級', pre2plus: '準2級プラス', 2: '2級', pre1: '準1級', 1: '1級' }
const levelName = (p) => p.group === '名作' ? p.level : (LEVEL_NAMES[p.level] ?? p.level)

async function main() {
  const args = process.argv.slice(2)
  const out = args.includes('--out') ? resolve(args[args.indexOf('--out') + 1]) : null
  const only = args.includes('--passage') ? args[args.indexOf('--passage') + 1] : null
  const check = args.includes('--check')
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
  const parens = all.reduce((n, s) => n + s.marks.filter((m) => m.kind === 'example' && m.example).length, 0)
  for (const key of ['andor', 'example']) if (!HTML.includes(`seg('${key}', '${key}')`)) problems.push(`切り替え ${key} が画面にない`)
  if (VARIANTS.andor.length !== 3 || VARIANTS.example.length !== 2) problems.push('and・or の3通り・例の2通りの切り替えがそろっていない')
  if (/rx="11"/.test(HTML) || !/add: '<ellipse/.test(HTML)) problems.push('並列・追加の枠が楕円になっていない')
  console.log(`長文 ${built.length}本・${all.length}文`)
  console.log(`目印：順接 ${c.forward}・逆接 ${c.contrast}・理由 ${c.reason}・要約説明 ${c.summary}・例 ${c.example}・並列追加 ${c.add}（うち節どうしの and・or ${c.andClause}）`)
  console.log(`例の内容の（ ）：${parens}/${exampleCount}`)
  if (out) {
    writeOut(out, built)
    console.log(`書き出し：${out}`)
  }
  if (problems.length) {
    console.error(`❌ ${problems.length}件\n${problems.slice(0, 40).join('\n')}`)
    process.exitCode = 1
  } else if (check) {
    console.log('✅ 全長文の全文で、台帳と本文がそろい、例の（ ）と切り替えがそろっている')
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await main()
