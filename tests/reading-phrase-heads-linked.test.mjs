// 長文の②語句の段で、熟語の見出しの語が全部、熟語の語として曲線でつながる（requests/2026-12-16-phrase-arc-be-and-gloss-translation.json）。
// 2026-12-16 利用者：be afraid ofと表示されるが、was afraid ofで曲線が繋がっておらず、意味も和訳のを尊重せず、恐ると誤った訳が
// 表示される不具合がある。この種類の誤りがないか監査修正しなさい。
// 原因は、熟語の表を作る道具（scripts/reading-phrase-taps.mjs）が、照合で当たった語句（afraid of）の中だけで見出しの語を探し、
// 語句の外の be 動詞（was）・there was の was・do not・didn't の not を熟語の語にしていなかったこと。
// 熟語の表（READING_PHRASE_TAPS。長文・基礎長文・名作・英作文の問題文）の全件で、見出しの語が1つずつ熟語の語に入っていることを、
// 道具の当て方とは別の数え方で確かめる。入っていない見出しの語は、1件ずつ読んで理由を書いた台帳
// scripts/data/reading-phrase-head-review.tsv の行だけ（本文にその語がない・ほかの働きのまとまりの語）。
// 画面で曲線が was までつながることは、tests/reading-layered-views-swipe.test.mjs が代表（br5_big_game の5文目）を開いて確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { READING_PHRASE_TAPS } from '../src/data/reading-phrase-taps.js'
import { readingRoleAt } from '../src/data/reading-role-labels.js'
import { buildPhraseTaps, headWords, partHit, readHeadReview, wordParts } from '../scripts/reading-phrase-taps.mjs'
import { englishReadingSentences } from '../scripts/lib/english-reading-sentences.mjs'
import { writingExamReading } from '../src/lib/writingExamLayers.js'
import { literalWords } from '../src/lib/reading-literal.js'

const sentences = englishReadingSentences()
const BE = new Set(['be', 'am', 'is', 'are', 'was', 'were', 'been', 'being'])
// 英作文の問題文（writing:<課題>）は、画面と同じく印つきの英文から印の記号を外した文。
const textOf = (id, number) => {
  if (!id.startsWith('writing:')) return sentences[id]?.[number - 1] ?? ''
  const unit = writingExamReading(id.slice('writing:'.length))[number - 1]
  return unit ? (unit.display ?? unit.en).replace(/\[\[([^|\]]*)\|([^\]]+)\]\]/gu, '$2') : ''
}

const entries = []
for (const [id, byNumber] of Object.entries(READING_PHRASE_TAPS)) {
  for (const [number, list] of Object.entries(byNumber)) {
    const words = literalWords(textOf(id, Number(number))).map((item) => item.word)
    for (const [phraseId, phrase, , indices] of list) entries.push({ id, number, phraseId, phrase, indices, words })
  }
}
const review = readHeadReview()

/**
 * 熟語の語（indices の語）に入っていない見出しの語。道具とは別に、熟語の語だけを前から順に見て数える
 * （1語に見出しの語が2つ入る there's・Clean-Up・don't は、その語の部分ごとに数える）。
 */
function uncoveredHeads(entry) {
  const heads = headWords(entry.phrase)
  const chosen = [...entry.indices].sort((a, b) => a - b).map((at) => entry.words[at])
  const tryFrom = (headIndex, wordIndex, part) => {
    if (headIndex === heads.length) return []
    let best = null
    // この見出しの語を、いま見ている語の残りの部分か、後ろの語に当てる。当てない場合とも比べ、抜けがいちばん少ない当て方を採る。
    for (let at = wordIndex; at < chosen.length; at += 1) {
      const hit = partHit(chosen[at], heads[headIndex].forms, at === wordIndex ? part : 0)
      if (hit < 0) continue
      const rest = tryFrom(headIndex + 1, at, hit + 1)
      if (!best || rest.length < best.length) best = rest
      break
    }
    const skipped = [heads[headIndex], ...tryFrom(headIndex + 1, wordIndex, part)]
    return best && best.length <= skipped.length ? best : skipped
  }
  return tryFrom(0, 0, 0)
}

test('熟語の表は、判断の台帳・見出しの語の台帳と道具の決め方に合っている（理由のない抜け・使われない行がない）', () => {
  const { taps, problems } = buildPhraseTaps()
  assert.deepEqual(problems, [])
  assert.deepEqual(JSON.parse(JSON.stringify(taps)), JSON.parse(JSON.stringify(READING_PHRASE_TAPS)))
})

test('熟語の当たりの全件で、見出しの語は1つずつ熟語の語に入っている。入っていないのは、理由を書いた台帳の行だけ', () => {
  const problems = []
  const exceptions = []
  let withHeading = 0
  let compound = 0
  let heads = 0
  for (const entry of entries) {
    const where = `${entry.id}#${entry.number} ${entry.phrase}`
    if (entry.indices.some((at) => entry.words[at] === undefined)) problems.push(`${where}：熟語の語の番号が文の外`)
    if (!entry.phraseId) {
      // 2語以上で1つの名詞になる並び・a.m. などは、見出しがそのまま本文の語の並び。
      compound += 1
      const own = literalWords(entry.phrase).map((item) => item.word.toLowerCase())
      const hit = entry.indices.map((at) => String(entry.words[at]).toLowerCase())
      if (own.join(' ') !== hit.join(' ')) problems.push(`${where}：見出しの語と本文の語（${hit.join(' ')}）が違う`)
      continue
    }
    withHeading += 1
    heads += headWords(entry.phrase).length
    for (const head of uncoveredHeads(entry)) {
      const decided = review.get(`${entry.id}\t${entry.number}\t${entry.phraseId}\t${head.word}`)
      if (decided?.decision === 'none' && decided.reason.trim()) exceptions.push({ entry, head, reason: decided.reason })
      else problems.push(`${where}：見出しの語 ${head.word} が熟語の語（${entry.indices.map((at) => entry.words[at]).join(' ')}）に入っていない`)
    }
  }
  assert.deepEqual(problems, [])
  // 母集団：熟語の当たり 2,781件（見出しのある熟語 1,986件・2語以上で1つの名詞など 795件）。
  // 2026-12-28：取り違えの当たり6件を外した（「そこの」の there を there is に・kinds of を kind of に・Thank you for を Thanks for に・
  // what will compare with it を compared with に・am going to Egypt の2件を be going to do に当てていた）。
  // 2026-12-28、1文に2回ある熟語の2つ目22か所を熟語の当たりに足した（requests/2026-12-28-phrase-second-occurrence.json）。
  assert.equal(entries.length, 2781 + 22)
  // 2026-12-28、同じ22か所（requests/2026-12-28-phrase-second-occurrence.json）。
  assert.equal(withHeading, 1986 + 22)
  assert.equal(compound, 795)
  // 見出しの語 4,348個のうち、熟語の語に入っているもの 4,301個、入っていないもの 47個（全部に理由）。
  // 2026-12-28、同じ22か所の見出しの語。全部つながる（requests/2026-12-28-phrase-second-occurrence.json）。
  assert.equal(heads, 4348 + 46)
  const kinds = {}
  for (const { reason } of exceptions) kinds[reason.split('：')[0]] = (kinds[reason.split('：')[0]] ?? 0) + 1
  assert.deepEqual(kinds, { 'a なし': 22, 'be なし': 23, ほかのまとまり: 2 })
  assert.equal(exceptions.length, 47)
})

test('例外の理由は本文と合っている：be なしの行のすぐ前に be 動詞がなく、a なしの行に a がなく、ほかのまとまりの語は働きの印のまとまりに入っている', () => {
  const problems = []
  const between = (word) => ['not', 'never', 'also', 'very', 'so', 'quite', 'too', 'more', 'most', 'less', 'least', 'ever', 'even', 'still', 'just', 'only', 'always', 'often', 'really', 'actually', 'probably'].includes(word) || /ly$/.test(word)
  const byKey = new Map(entries.filter((entry) => entry.phraseId).map((entry) => [`${entry.id}\t${entry.number}\t${entry.phraseId}`, entry]))
  let links = 0
  for (const [key, { decision, reason }] of review) {
    const [id, number, phraseId, head] = key.split('\t')
    const entry = byKey.get(`${id}\t${number}\t${phraseId}`)
    const where = `${id}#${number} ${phraseId} ${head}`
    if (!entry) { problems.push(`${where}：熟語の当たりがない`); continue }
    const lo = Math.min(...entry.indices)
    const hi = Math.max(...entry.indices)
    const link = decision.match(/^link:(\d+)$/)
    if (link) {
      links += 1
      if (!entry.indices.includes(Number(link[1]))) problems.push(`${where}：link の語が熟語の語に入っていない`)
      continue
    }
    if (decision !== 'none') { problems.push(`${where}：判断が none でも link でもない`); continue }
    const kind = reason.split('：')[0]
    if (!reason.split('：')[1]?.trim()) problems.push(`${where}：理由に本文の形が書いていない`)
    if (kind === 'be なし') {
      // 熟語の語のすぐ前（副詞・not をはさんでもよい）に be 動詞があるなら、本文に be があるので例外にできない。
      let at = lo - 1
      while (at >= 0 && between(entry.words[at])) at -= 1
      if (at >= 0 && wordParts(entry.words[at]).some((part) => BE.has(part))) problems.push(`${where}：すぐ前に be 動詞 ${entry.words[at]} がある`)
      if (entry.indices.some((index) => BE.has(entry.words[index]))) problems.push(`${where}：熟語の語に be 動詞がある`)
    } else if (kind === 'a なし') {
      const inside = entry.words.slice(lo, hi + 1)
      if (inside.includes('a') || inside.includes('an')) problems.push(`${where}：熟語の語の間に a がある`)
    } else if (kind === 'ほかのまとまり') {
      // その語は、熟語のすぐ後ろで、進行形・受け身などの働きの印のまとまり（熟語とは別）に入っている。
      const role = readingRoleAt(id, Number(number) - 1, hi + 1)
      if (!BE.has(entry.words[hi + 1])) problems.push(`${where}：すぐ後ろの語 ${entry.words[hi + 1]} が be 動詞でない`)
      if (!role || !/^(?:否)?(?:進|受)/.test(role.gloss) || role.indices.includes(hi)) problems.push(`${where}：すぐ後ろの語が進行形・受け身のまとまりに入っていない`)
    } else problems.push(`${where}：理由の種類「${kind}」は be なし・a なし・ほかのまとまり のどれでもない`)
  }
  assert.deepEqual(problems, [])
  // 規則で見つからない離れた be 動詞につないだ行は1つ（was probably not angry but worried about）。
  assert.equal(links, 1)
})

test('見出しが be で始まる熟語は、本文の be 動詞の変化形が熟語の最初の語になる（105件のうち、理由つきの例外 23件を除く 82件）', () => {
  const beHeaded = entries.filter((entry) => entry.phraseId && headWords(entry.phrase)[0]?.word === 'be')
  const linked = beHeaded.filter((entry) => wordParts(entry.words[Math.min(...entry.indices)]).some((part) => BE.has(part)))
  const excepted = beHeaded.filter((entry) => review.get(`${entry.id}\t${entry.number}\t${entry.phraseId}\tbe`)?.decision === 'none')
  // 2026-12-28、are not good at と are to be の2か所（requests/2026-12-28-phrase-second-occurrence.json）。
  assert.equal(beHeaded.length, 105 + 2)
  // 2026-12-28、同じ2か所（requests/2026-12-28-phrase-second-occurrence.json）。
  assert.equal(linked.length, 82 + 2)
  assert.equal(excepted.length, 23)
  assert.equal(linked.length + excepted.length, beHeaded.length)
  for (const entry of linked) assert.ok(!excepted.includes(entry), `${entry.id}#${entry.number} ${entry.phrase}：つながっているのに例外の行がある`)
})

test('依頼の例と、同じ種類の代表：was afraid of・there was・do not have to・didn’t … at all・is going to', () => {
  const tap = (id, number, phrase) => {
    const hits = entries.filter((entry) => entry.id === id && entry.number === String(number) && entry.phrase === phrase)
    assert.equal(hits.length, 1, `${id}#${number} ${phrase}`)
    return hits[0].indices.map((at) => hits[0].words[at])
  }
  // In the first half, Mika was afraid of the strong team, so she could not run well.
  assert.deepEqual(tap('br5_big_game', 5, 'be afraid of'), ['was', 'afraid', 'of'])
  // 間に副詞・not が入る be 動詞
  assert.deepEqual(tap('br4_my_uncle', 4, 'be good at'), ['was', 'good', 'at'])
  assert.deepEqual(tap('lit_en_alice_rabbit_hole', 77, 'be surprised to do'), ['was', 'surprised', 'to'])
  assert.deepEqual(tap('p_ext_4000_generational_city', 46, 'be able to'), ['been', 'able', 'to'])
  assert.deepEqual(tap('p_pre2_green_umbrella', 13, 'be worried about'), ['was', 'worried', 'about'])
  // there is / are ~ の be 動詞（was・were・there's）
  assert.deepEqual(tap('lit_en_alice_rabbit_hole', 3, 'there is / are ~'), ['there', 'was'])
  assert.deepEqual(tap('lit_en_happy_prince_statue', 70, 'there is / are ~'), ['there', 'were'])
  assert.deepEqual(tap('lit_en_alice_rabbit_hole', 71, 'there is / are ~'), ["there's"])
  // do not・didn't の not
  assert.deepEqual(tap('br4_my_uncle', 6, "don't have to"), ['do', 'not', 'have', 'to'])
  assert.deepEqual(tap('lit_en_alice_rabbit_hole', 27, 'not ... at all'), ["didn't", 'at', 'all'])
  // is going to be absorbed は、be absorbed の be でなく is・going・to
  assert.deepEqual(tap('p_ext_4000_generational_city', 68, 'be going to do'), ['is', 'going', 'to'])
  assert.deepEqual(tap('lit_en_alice_rabbit_hole', 23, 'what ... is'), ['what', 'was'])
  // 本文に be 動詞のない形は、be をつながない（become の補語・名詞を後ろから説明する形）
  assert.deepEqual(tap('br2_antibiotics', 9, 'be resistant to'), ['resistant', 'to'])
  assert.deepEqual(tap('brp2_plastic', 12, 'be made from'), ['made', 'from'])
})

test('見出しの語の読み方：/ は言いかえ、don’t は do＋not、主語の置き場所の one は当てない、短縮形・ハイフンの語は部分ごと', () => {
  assert.deepEqual(headWords('there is / are ~').map((head) => head.word), ['there', 'is / are'])
  for (const form of ['is', 'are', 'was', 'were', 'been']) assert.ok(headWords('there is / are ~')[1].forms.has(form), form)
  assert.deepEqual(headWords('sort of / kind of').map((head) => head.word), ['sort / kind', 'of / of'])
  assert.deepEqual(headWords("don't have to").map((head) => head.word), ['do', 'not', 'have', 'to'])
  assert.deepEqual(headWords('as ... as one can').map((head) => head.word), ['as', 'as', 'can'])
  assert.deepEqual(headWords('one of').map((head) => head.word), ['one', 'of'])
  assert.equal(headWords('not ... at all')[0].gapAfter, true)
  assert.ok(headWords('be afraid of')[0].forms.has('was'))
  assert.deepEqual(wordParts("there's"), ['there', 'is'])
  assert.deepEqual(wordParts("alice's"), ['alice'])
  assert.deepEqual(wordParts("didn't"), ['did', 'not'])
  assert.deepEqual(wordParts("can't"), ['can', 'not'])
  assert.deepEqual(wordParts('clean-up'), ['clean', 'up'])
  assert.deepEqual(wordParts("i'm"), ['i', 'am'])
})
