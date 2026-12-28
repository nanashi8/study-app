// 英語の長文の①の段で、押した語を熟語の意味で出すための表を作る。
// 判断の台帳 scripts/data/reading-phrase-tap-review.tsv の keep の行について、本文の当たった語句の中で
// 熟語の見出しの語（変化形を含む）に当たる語の番号を求め、src/data/reading-phrase-taps.js に書く。
// 見出しの語は全部、本文の語に当てる（requests/2026-12-16-phrase-arc-be-and-gloss-translation.json。2026-12-16 利用者：
// be afraid of と表示されるが、was afraid of で曲線が繋がっておらず…この種類の誤りがないか監査修正しなさい）。
// 当たった語句の外にある be 動詞（was afraid of の was）・do not・didn't の not も当て、本文にない見出しの語
// （become resistant to の be、have any questions の a）は、1件ずつ読んだ台帳 scripts/data/reading-phrase-head-review.tsv に
// 理由を書く。理由のない抜けがあれば止まる。
// 使い方：node scripts/reading-phrase-taps.mjs（--check で、書き出しと台帳が合っているかだけを確かめる）
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { PHRASES_BY_ID } from '../src/data/phrases.js'
import { literalWords } from '../src/lib/reading-literal.js'
import { verbForms, nounForms, OCR_IRREGULAR_FORMS } from '../src/lib/ocrWordForms.js'
import { IRREGULAR_WORD_FORMS } from '../src/data/phrase-irregular-links.js'
import { englishReadingSentences } from './lib/english-reading-sentences.mjs'
import { READING_SPAN_EXTRA } from '../src/data/reading-word-extra.js'

import { writingExamReading } from '../src/lib/writingExamLayers.js'

const root = new URL('..', import.meta.url).pathname
const reviewPath = `${root}scripts/data/reading-phrase-tap-review.tsv`
const compoundPath = `${root}scripts/data/reading-compound-nouns.tsv`
export const HEAD_REVIEW_PATH = `${root}scripts/data/reading-phrase-head-review.tsv`
export const REPEAT_REVIEW_PATH = `${root}scripts/data/reading-phrase-repeat-review.tsv`

// 英作文の問題文の文（画面と同じく、印つきの英文から印の記号を外したもの）。
const DISPLAY_MARK = /\[\[([^|\]]*)\|([^\]]+)\]\]/gu
const writingText = (exerciseId, index) => {
  const unit = writingExamReading(exerciseId)[index]
  return unit ? (unit.display ?? unit.en).replace(DISPLAY_MARK, '$2') : ''
}

/** 2語以上で1つの名詞になる語の並びの台帳。[{ id, number, indices, phrase, meaning }] */
export function readCompoundNouns() {
  return readFileSync(compoundPath, 'utf8').split('\n').filter((line) => line && !line.startsWith('#')).map((line) => {
    const [id, number, indices, phrase, meaning] = line.split('\t')
    return { id, number: Number(number), indices: indices.split(',').map(Number), phrase, meaning }
  })
}
const outPath = `${root}src/data/reading-phrase-taps.js`

// 見出しの中の置き場所の語。大文字の A・B・S・V は中身が入る置き場所なので本文の語に当てない。
// 小文字の a（冠詞）・one（数）は熟語の語として当てる（for a long time の a、one of の one。
// requests/2026-12-15-phrase-arc-article-gap.json：a を外していたため、a に下線も曲線も付かなかった）。
// one's・oneself は本文の所有の語（their・his など）・-self の語に当てる（on their own、by himself）。
// do・doing・someone・something などは、見出しの最後なら中身の置き場所（going to do の do は本文の動詞）なので当てず、
// あとに熟語の語が続くなら熟語の語として当てる（have A to do with B の do、something of a の something）。
const SLOT_WORDS = new Set(['do', 'doing', 'done', 'someone', 'something', 'sb', 'sth', '比較級'])
const POSSESSIVES = ['my', 'your', 'his', 'her', 'its', 'our', 'their', "one's"]
const REFLEXIVES = ['myself', 'yourself', 'himself', 'herself', 'itself', 'ourselves', 'yourselves', 'themselves', 'oneself']
// 見出しの be・is・are は、本文の be 動詞のどの形にも当てる（was afraid of、there were、what Latitude was）。
const BE_FORMS = ['be', 'am', 'is', 'are', 'was', 'were', 'been', 'being']
const BE_HEADS = new Set(['be', 'is', 'are'])
// 見出しの one のあとに動詞が続くとき（as ... as one can、All one has to do is）、one は主語の置き場所（A・B と同じ）なので
// 本文の語に当てない（as well as she could の she は、熟語の語にせず「彼女は（＝アリス）」と出す語のまま）。
const VERB_AFTER_ONE = new Set(['can', 'could', 'has', 'have', 'had', 'is', 'was', 'does', 'did', 'will', 'would', 'may', 'might'])
// 短縮形の 's を be 動詞と読むのは、前が代名詞などのときだけ（there's・it's。Alice's の 's は所有）。
const BE_CONTRACTION_BASES = new Set(['it', 'he', 'she', 'that', 'what', 'there', 'here', 'who', 'where', 'how', 'this', 'everyone', 'everything', 'nobody', 'nothing', 'someone', 'something'])
// 熟語の語と語の間に入ってもよい語（be 動詞と形容詞の間の副詞・not）。-ly で終わる語も同じ。
const BETWEEN = new Set(['not', 'never', 'also', 'very', 'so', 'quite', 'too', 'more', 'most', 'less', 'least', 'ever', 'even', 'still', 'just', 'only', 'always', 'often', 'now', 'all', 'both', 'rather', 'much', 'far', 'well', 'already', 'no', 'longer'])
const between = (word) => BETWEEN.has(word) || /^[a-z]{3,}ly$/.test(word)

/**
 * 語を、熟語の語として当てる部分に分ける。短縮形・ハイフンの語は1語の中に見出しの語が2つ入る
 * （there's＝there＋is、don't＝do＋not、Clean-Up＝clean＋up、grown-up＝grown＋up）。
 */
export function wordParts(word) {
  const parts = []
  for (const piece of word.split('-')) {
    const negative = piece.match(/^(.+)n't$/)
    if (piece === "can't" || piece === 'cannot') parts.push('can', 'not')
    else if (piece === "won't") parts.push('will', 'not')
    else if (negative) parts.push(negative[1], 'not')
    else if (/^[a-z]+'s$/.test(piece)) parts.push(piece.slice(0, -2), ...(BE_CONTRACTION_BASES.has(piece.slice(0, -2)) ? ['is'] : []))
    else if (/^[a-z]+'m$/.test(piece)) parts.push(piece.slice(0, -2), 'am')
    else if (/^[a-z]+'re$/.test(piece)) parts.push(piece.slice(0, -3), 'are')
    else parts.push(...piece.split("'"))
  }
  return parts
}

/** 語が見出しの語に当たるか。当たった部分の番号（語の全体なら最後の部分）、当たらなければ -1。from はその語の何番目の部分から見るか。 */
export function partHit(word, forms, from = 0) {
  if (word === undefined) return -1
  const parts = wordParts(word)
  if (from === 0 && forms.has(word)) return parts.length - 1
  for (let at = from; at < parts.length; at += 1) if (forms.has(parts[at])) return at
  return -1
}

/**
 * 見出しの語の並び。[{ word, forms, gapAfter }]
 * 「there is / are ~」「sort of / kind of」の / は言いかえで、どちらかが本文にあればよいので、1つの語にまとめる
 * （/ の右が左より短いときは、左の最後の語の言いかえ）。don't は do＋not の2語にする（do not have to）。
 * gapAfter は、見出しでその語のあとに中身の置き場所（...・~・A など）があるか（not ... at all の not）。
 */
export function headWords(phrase) {
  const [main, ...others] = phrase.split(' / ').map((side) => sideHeads(side))
  for (const other of others) {
    const offset = main.length - other.length
    for (const [order, head] of other.entries()) {
      const target = main[offset + order]
      if (!target) continue
      for (const form of head.forms) target.forms.add(form)
      target.word = `${target.word} / ${head.word}`
    }
  }
  return main
}

function sideHeads(side) {
  // 置き場所の記号は同じ長さの空白にする（語の位置を見出しの文字の位置のまま使う）。
  const text = side.replace(/[~〜…—]/g, ' ').replace(/\.\.\./g, '   ')
  const items = literalWords(text)
  const heads = []
  for (const [order, item] of items.entries()) {
    const raw = text.slice(item.start, item.end)
    const gapBefore = /[~〜…]|\.\.\./.test(side.slice(order ? items[order - 1].end : 0, item.start))
    if (gapBefore && heads.length) heads.at(-1).gapAfter = true
    const slot = /^[ABCSV]$/.test(raw) || (SLOT_WORDS.has(item.word) && order === items.length - 1) || (item.word === 'one' && VERB_AFTER_ONE.has(items[order + 1]?.word))
    if (slot) {
      if (heads.length) heads.at(-1).gapAfter = true
      continue
    }
    if (item.word === "don't") heads.push({ word: 'do', forms: new Set(['do', 'does', 'did']) }, { word: 'not', forms: formsOf('not') })
    else if (item.word === "one's") heads.push({ word: item.word, forms: new Set(POSSESSIVES) })
    else if (item.word === 'oneself') heads.push({ word: item.word, forms: new Set(REFLEXIVES) })
    else if (SLOT_WORDS.has(item.word)) heads.push({ word: item.word, forms: new Set([item.word]) })
    else if (item.word === 'a') heads.push({ word: item.word, forms: new Set(['a', 'an']) })
    else if (item.word === 'the') heads.push({ word: item.word, forms: new Set(['the']) })
    else if (BE_HEADS.has(item.word)) heads.push({ word: item.word, forms: new Set(BE_FORMS) })
    else heads.push({ word: item.word, forms: formsOf(item.word) })
  }
  return heads
}

function formsOf(word) {
  const forms = new Set([word])
  for (const form of [...(verbForms(word) ?? []), ...(nounForms(word) ?? [])]) forms.add(String(form).toLowerCase())
  for (const form of [...(OCR_IRREGULAR_FORMS[word] ?? []), ...(IRREGULAR_WORD_FORMS[word] ?? [])]) forms.add(String(form).toLowerCase())
  if (word === 'can') forms.add('could')
  if (word === 'will') forms.add('would')
  if (word === 'not') { forms.add("n't"); forms.add('cannot') }
  return forms
}

/**
 * 本文にない・つながない見出しの語を、1件ずつ読んで決めた台帳。
 * 行：長文・作品の id ⇥ 文の番号 ⇥ 熟語の id ⇥ 見出しの語 ⇥ 判断 ⇥ 理由
 * 判断は none（本文にその語がない・その熟語の語でない。理由が要る）か link:語の番号（規則で見つからない離れた語に当てる）。
 */
export function readHeadReview(path = HEAD_REVIEW_PATH) {
  const review = new Map()
  let text = ''
  try { text = readFileSync(path, 'utf8') } catch { return review }
  for (const line of text.split('\n')) {
    if (!line || line.startsWith('#')) continue
    const [id, number, phraseId, head, decision, reason] = line.split('\t')
    review.set(`${id}\t${number}\t${phraseId}\t${head}`, { decision, reason: reason ?? '' })
  }
  return review
}

/** 見出しの語を、当たった語句（span）の中で前から順に当てる。[{ order, at, part }]（at は語句の中の語の番号） */
function matchInSpan(heads, span) {
  const greedy = () => {
    const matched = []
    let k = 0
    for (const [order, { forms }] of heads.entries()) {
      let found = -1
      let part = -1
      // 直前に当たった語が短縮形・ハイフンの語なら、その語の残りの部分を先に見る（there's の 's、Clean-Up の up、don't の not）。
      const last = matched.at(-1)
      if (last) {
        const hit = partHit(span[last.at], forms, last.part + 1)
        if (hit >= 0) { found = last.at; part = hit }
      }
      for (let j = k; j < span.length && found < 0; j += 1) {
        const hit = partHit(span[j], forms)
        if (hit >= 0) { found = j; part = hit }
      }
      if (found < 0) continue
      matched.push({ order, at: found, part })
      k = found + 1
    }
    return matched
  }
  const first = greedy()
  if (first.length === heads.length) return first
  // 前から当てると、先の語が後ろの語に当たって残りが当たらなくなることがある（be going to do の be が、going to be absorbed の
  // be に当たる）。当たる見出しの語がいちばん多くなる当て方を探し、多ければそちらを使う。
  const best = Array.from({ length: heads.length + 1 }, () => Array(span.length + 1).fill(0))
  for (let i = heads.length - 1; i >= 0; i -= 1) {
    for (let j = span.length - 1; j >= 0; j -= 1) {
      best[i][j] = Math.max(best[i + 1][j], best[i][j + 1], partHit(span[j], heads[i].forms) >= 0 ? best[i + 1][j + 1] + 1 : 0)
    }
  }
  if (best[0][0] <= first.length) return first
  const matched = []
  let i = 0
  let j = 0
  while (i < heads.length && j < span.length) {
    const hit = partHit(span[j], heads[i].forms)
    if (hit >= 0 && best[i][j] === best[i + 1][j + 1] + 1) { matched.push({ order: i, at: j, part: hit }); i += 1; j += 1 }
    else if (best[i][j] === best[i + 1][j]) i += 1
    else j += 1
  }
  return matched
}

/**
 * 同じ熟語が1文にもう1回出る所の台帳（requests/2026-12-28-phrase-second-occurrence.json）。
 * 行：id ⇥ 文の番号 ⇥ 熟語の id ⇥ 語の番号の並び（候補） ⇥ 判断 ⇥ 理由。判断は keep（つなぐ）・keep:語の番号の並び（be 動詞などを足してつなぐ）・drop（理由が要る）。
 */
export function readRepeatReview(path = REPEAT_REVIEW_PATH) {
  const review = new Map()
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (!line || line.startsWith('#')) continue
    const [id, number, phraseId, indices, decision, reason] = line.split('\t')
    review.set(`${id}\t${number}\t${phraseId}\t${indices}`, { decision, reason: reason ?? '' })
  }
  return review
}

/** 1つ目の当たり（taken）のほかに、見出しの語が順にそろう所。頭の be は、離れていたりなかったりするので除いて探す。語の間は7語まで。 */
export function repeatCandidates(phrase, words, taken) {
  const all = headWords(phrase)
  const heads = all[0]?.word === 'be' ? all.slice(1) : all
  const used = new Set(taken)
  const out = []
  for (let start = 0; heads.length && start < words.length; start += 1) {
    if (used.has(start) || partHit(words[start], heads[0].forms) < 0) continue
    const hit = [start]
    for (const { forms } of heads.slice(1)) {
      let found = -1
      for (let at = hit.at(-1) + 1; at < words.length && at <= hit.at(-1) + 7 && found < 0; at += 1) if (!used.has(at) && partHit(words[at], forms) >= 0) found = at
      if (found < 0) break
      hit.push(found)
    }
    if (hit.length === heads.length) out.push(hit)
  }
  return out
}

export function buildPhraseTaps() {
  const sentences = englishReadingSentences()
  const review = readHeadReview()
  const reviewUsed = new Set()
  const repeats = readRepeatReview()
  const repeatsUsed = new Set()
  const taps = {}
  const problems = []
  for (const line of readFileSync(reviewPath, 'utf8').split('\n')) {
    if (!line || line.startsWith('#')) continue
    const [id, number, phraseId, observed, decision] = line.split('\t')
    if (decision !== 'keep') continue
    const sentence = sentences[id]?.[Number(number) - 1]
    const phrase = PHRASES_BY_ID[phraseId]
    if (!sentence || !phrase) {
      problems.push(`${id}#${number} ${phraseId}：文か熟語がない`)
      continue
    }
    const items = literalWords(sentence)
    const words = items.map((item) => item.word)
    const span = literalWords(observed.split('|')[0]).map((item) => item.word)
    let start = -1
    for (let i = 0; i + span.length <= words.length && start < 0; i += 1) {
      if (span.every((word, k) => words[i + k] === word)) start = i
    }
    if (start < 0) {
      problems.push(`${id}#${number} ${phraseId}：「${observed}」が本文にない`)
      continue
    }
    // 見出しの語を前から順に、当たった語句の中で探す。
    const heads = headWords(phrase.phrase)
    const matched = matchInSpan(heads, span)
    // 照合の当たりの語句が見出しの最後の語の手前で切れたとき（something of a の a）は、見出しの前の語がそろっていれば、
    // 語句のすぐ後ろに続く語に当てる。
    if (matched.length && matched.every((item, order) => item.order === order)) {
      let next = span.length
      for (const { forms } of heads.slice(matched.length)) {
        const hit = partHit(words[start + next], forms)
        if (hit < 0) break
        matched.push({ order: matched.length, at: next, part: hit })
        next += 1
      }
    }
    // 同じ語が2度ある語句（scores on scores of、as you are as handsome as any）は、前から当てると先の語に当たるので、
    // 後ろの語から順に、次の語の手前でいちばん近い同じ語へ寄せる（熟語の語どうしをいちばん近くにする）。
    for (let order = matched.length - 2; order >= 0; order -= 1) {
      const { forms } = heads[matched[order].order]
      const { at } = matched[order]
      for (let j = Math.min(matched[order + 1].at, span.length) - 1; j > at; j -= 1) {
        const hit = partHit(span[j], forms)
        if (hit >= 0) { matched[order].at = j; matched[order].part = hit; break }
      }
    }
    if (!matched.length) {
      problems.push(`${id}#${number} ${phraseId}：見出しの語が見つからない`)
      continue
    }
    const linked = new Map(matched.map((item) => [item.order, start + item.at]))
    // 語句の外：見出しの頭の語（be afraid of の be、don't have to の do・not、not ... at all の not）が語句にないときは、
    // 語句の前へさかのぼって当てる。間に入ってよいのは副詞と not だけ（was quite surprised to、are also sensitive to）。
    // 見出しでその語のあとに中身の置き場所があれば（not ... at all）、同じ節の中で6語前まで探す。
    const gapText = (from, to) => sentence.slice(items[from].end, items[to].start)
    let left = Math.min(...linked.values())
    for (let order = Math.min(...linked.keys()) - 1; order >= 0; order -= 1) {
      const { forms, gapAfter } = heads[order]
      let found = -1
      for (let j = left - 1; j >= 0 && j >= left - 7; j -= 1) {
        if (/[.;:!?()“”"—]/.test(gapText(j, j + 1))) break
        if (partHit(words[j], forms) >= 0) { found = j; break }
        if (!gapAfter && !between(words[j])) break
      }
      if (found < 0) break
      linked.set(order, found)
      left = found
    }
    // 人が読んで決めた台帳：規則で見つからない離れた語（was probably not angry but worried about の was）は link:語の番号、
    // 本文にない見出しの語は none と理由。理由のない抜けは止める。
    for (const [order, head] of heads.entries()) {
      const key = `${id}\t${number}\t${phraseId}\t${head.word}`
      const decided = review.get(key)
      // 規則で当たった語でも、台帳が「ほかのまとまり」の語と決めていれば外す（there were growing trees の were は
      // 進行形 were growing の語）。ほかの理由の none の行が残っていれば、つながったので行を消す。
      if (linked.has(order) && decided?.decision === 'none' && /^ほかのまとまり：/.test(decided.reason)) linked.delete(order)
      if (linked.has(order)) continue
      if (!decided) {
        problems.push(`${id}#${number} ${phraseId}：見出しの語 ${head.word} が本文の語につながっていない（scripts/data/reading-phrase-head-review.tsv に、つなぐ語の番号か、本文にない理由を書く）｜${sentence}`)
        continue
      }
      reviewUsed.add(key)
      const link = decided.decision.match(/^link:(\d+)$/)
      if (link) {
        if (partHit(words[Number(link[1])], head.forms) < 0) problems.push(`${id}#${number} ${phraseId}：台帳の link:${link[1]} の語 ${words[Number(link[1])]} は見出しの語 ${head.word} の形でない`)
        else linked.set(order, Number(link[1]))
      } else if (decided.decision !== 'none' || !decided.reason.trim()) {
        problems.push(`${id}#${number} ${phraseId}：台帳の ${head.word} の判断は none と理由か、link:語の番号`)
      }
    }
    const indices = [...new Set(linked.values())].sort((a, b) => a - b)
    ;((taps[id] ??= {})[number] ??= []).push([phraseId, phrase.phrase, phrase.meaning, indices])
    // 同じ熟語が同じ文にもう1回出る所も、1件ずつ読んだ台帳の判断でつなぐ。
    for (const candidate of repeatCandidates(phrase.phrase, words, indices)) {
      const key = `${id}\t${number}\t${phraseId}\t${candidate.join(',')}`
      const decided = repeats.get(key)
      if (!decided) {
        problems.push(`${key.replace(/\t/g, ' ')}：同じ熟語の語がもう1回そろう（scripts/data/reading-phrase-repeat-review.tsv に keep か drop と理由を書く）｜${sentence}`)
        continue
      }
      repeatsUsed.add(key)
      const keep = decided.decision.match(/^keep(?::([\d,]+))?$/)
      if (keep) {
        const own = keep[1] ? keep[1].split(',').map(Number) : candidate
        if (!candidate.every((at) => own.includes(at)) || own.some((at) => indices.includes(at) || !words[at])) problems.push(`${key.replace(/\t/g, ' ')}：keep の語の番号が候補と合わない`)
        taps[id][number].push([phraseId, phrase.phrase, phrase.meaning, own])
      } else if (decided.decision !== 'drop' || !decided.reason.trim()) problems.push(`${key.replace(/\t/g, ' ')}：判断は keep か、drop と理由`)
    }
  }
  for (const key of repeats.keys()) if (!repeatsUsed.has(key)) problems.push(`${key.replace(/\t/g, ' ')}：もう1回出る熟語の台帳の行が、今の候補にない`)
  for (const key of review.keys()) if (!reviewUsed.has(key)) problems.push(`${key.replace(/\t/g, ' ')}：見出しの語の台帳の行が、今の熟語の当たりの抜けにない（つながったか、当たりがなくなった。行を消す）`)
  // a.m.・p.m. のように、2語で1つの略語になるもの（熟語の id はないので、熟語の印は出ない）。
  for (const [id, number, indices, phrase, meaning] of READING_SPAN_EXTRA) {
    const words = literalWords(sentences[id]?.[number - 1] ?? '').map((item) => item.word)
    if (literalWords(phrase).map((item) => item.word).join(' ') !== indices.map((index) => words[index]).join(' ')) {
      problems.push(`${id}#${number}：「${phrase}」が語の番号 ${indices} に当たらない`)
      continue
    }
    ;((taps[id] ??= {})[number] ??= []).push([null, phrase, meaning, indices])
  }
  // junior high school（中学校）のように、2語以上で1つの名詞になる語の並び（requests/2026-12-17-compound-noun-gloss.json）。
  // 台帳 scripts/data/reading-compound-nouns.tsv。英作文の問題文（writing:<課題>）も同じ表に入れ、画面が同じ引き方で使う。
  for (const { id, number, indices, phrase, meaning } of readCompoundNouns()) {
    const text = id.startsWith('writing:') ? writingText(id.slice(8), number - 1) : sentences[id]?.[number - 1]
    const words = literalWords(text ?? '').map((item) => item.word.toLowerCase().replace(/’/g, "'"))
    if (literalWords(phrase).map((item) => item.word.toLowerCase()).join(' ') !== indices.map((index) => words[index]).join(' ')) {
      problems.push(`${id}#${number}：「${phrase}」が語の番号 ${indices} に当たらない`)
      continue
    }
    const list = ((taps[id] ??= {})[number] ??= [])
    const clash = list.find(([, , , other]) => other.some((index) => indices.includes(index)))
    if (clash) {
      problems.push(`${id}#${number}：「${phrase}」が熟語「${clash[1]}」と語が重なる`)
      continue
    }
    list.push([null, phrase, meaning, indices])
  }
  return { taps, problems }
}

function render(taps) {
  const lines = ['// 英語の長文の①の段で、押した語を熟語の意味で出すための表（scripts/reading-phrase-taps.mjs が作る。手で直さない）。',
    '// 長文・作品の id → 文の番号（1から）→ [熟語の id（a.m. などの略語は null）, 見出し, 意味, 熟語に当たる語の番号（文の頭から0で数える）]',
    'export const READING_PHRASE_TAPS = Object.freeze({']
  for (const id of Object.keys(taps).sort()) {
    lines.push(`  ${JSON.stringify(id)}: {`)
    for (const number of Object.keys(taps[id]).sort((a, b) => a - b)) {
      lines.push(`    ${number}: ${JSON.stringify(taps[id][number])},`)
    }
    lines.push('  },')
  }
  lines.push('})', '',
    '// その文の wordIndex 番目の語を含む熟語のうち、語の数がいちばん多いもの。',
    'export function readingPhraseAt(id, sentenceIndex, wordIndex) {',
    '  const list = READING_PHRASE_TAPS[id]?.[sentenceIndex + 1] ?? []',
    '  let best = null',
    '  for (const [phraseId, phrase, meaning, indices] of list) {',
    '    if (!indices.includes(wordIndex)) continue',
    '    if (!best || indices.length > best.indices.length) best = { id: phraseId, phrase, meaning, indices }',
    '  }',
    '  return best',
    '}', '')
  return lines.join('\n')
}

// 道具として流したときだけ書く（テストは buildPhraseTaps・headWords を読むだけ）。
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { taps, problems } = buildPhraseTaps()
  if (problems.length) {
    console.error(problems.join('\n'))
    process.exitCode = 1
  } else if (process.argv.includes('--check')) {
    const same = readFileSync(outPath, 'utf8') === render(taps)
    console.log(same ? '熟語の表は台帳と合っています' : '熟語の表が台帳と合いません（node scripts/reading-phrase-taps.mjs で作り直す）')
    if (!same) process.exitCode = 1
  } else {
    writeFileSync(outPath, render(taps))
    console.log(`${Object.values(taps).reduce((sum, item) => sum + Object.values(item).reduce((s, list) => s + list.length, 0), 0)}件を書きました`)
  }
}
