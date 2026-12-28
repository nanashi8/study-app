// 英語の長文の②語句の段で、押した語・熟語の下線の下に出す「その文の中で決まる意味」を1つ決め、表に書く
// （requests/2026-12-15-reading-phrase-arc-gloss.json、2026-12-15 利用者：下線の下は文脈で決まる意味を、下の箱の表示は今まで通りで。
// 品詞名もいらない。コンテンツにある和訳を参考に一つ決められるのではないか。全件揃えて公開）。
//
// 対象：長文の全98本と英作文の問題文の、押せる語すべて（数字だけの語は発音だけなので除く）と、熟語の当たりすべて。
//   - 辞書の意味が1つの語・熟語：品詞名などの（ ）を外した意味（画面でも同じ規則で外すので、表には書かない）。
//   - 意味が2つ以上（・ ／ ; 区切り）：③直訳の語句の訳（熟語は熟語の語を含む語句の訳）に、意味の1つだけが出ていれば、その意味（auto）。
//   - それ以外：人が⑤和訳と③直訳を読んで決めた台帳 scripts/data/reading-context-gloss-decisions.tsv の意味。
//     台帳の行は、決めたときの辞書の意味と直訳の訳を持ち、どちらかが変わると「読み直し」として止める。
//     8列目が「そのまま」の行は、最後の「⑤和訳に合わせる」段で辞書の別の意味へ変えない（受け身「期待される」を「期待する」に戻さない）。
// 使い方：
//   node scripts/reading-context-glosses.mjs            表 src/data/reading-context-glosses.js を書き直す
//   node scripts/reading-context-glosses.mjs --check    表が今の本文・辞書・台帳と合うか、決まっていない語がないかだけを確かめる
//   node scripts/reading-context-glosses.mjs --left <ファイル>   まだ決まっていない語を TSV で書き出す（読む用）
import { readFileSync, writeFileSync } from 'node:fs'
import { ALL_PASSAGES } from '../src/data/passages.js'
import { BASIC_READING_PASSAGES } from '../src/data/basic-reading/index.js'
import { LITERATURE_SENTENCE_STRUCTURES } from '../src/data/literature-structures/index.js'
import { literatureSentences } from '../src/data/literature-sentences.js'
import { getLiteratureWork } from '../src/data/public-domain-literature.js'
import { resolvePassageWord } from '../src/data/passage-gloss.js'
import { basicReadingWordMeaning } from '../src/lib/basicReadingSentence.js'
import { resolveLiteratureSentenceWord } from '../src/data/literature-vocabulary.js'
import { readingWordExtra } from '../src/data/reading-word-extra.js'
import { readingPhraseAt } from '../src/data/reading-phrase-taps.js'
import { readingLiteralUnits } from '../src/data/reading-literal/index.js'
import { WRITING_THEME_EXAMS } from '../src/data/writing.js'
import { writingExamReading, writingExamWordMeaning } from '../src/lib/writingExamLayers.js'
import { tokenize } from '../src/lib/text.js'
import { glossSenses, isSingleGloss, isPlainSense, readingPhraseSlot } from '../src/data/reading-context-glosses.js'

const root = new URL('..', import.meta.url).pathname
export const DECISIONS_PATH = `${root}scripts/data/reading-context-gloss-decisions.tsv`
const OUT_PATH = `${root}src/data/reading-context-glosses.js`
const DISPLAY_MARK = /\[\[([^|\]]*)\|([^\]]+)\]\]/gu

// 画面（LayeredReadingText の tapWord）と同じ引き方で、語の辞書の意味を返す。
const screenMeaning = (resolved, key) => (resolved?.ja ? resolved : readingWordExtra(key) ?? resolved)?.ja ?? ''

/** 画面で②語句の段を描くすべての本文。{ id, sentences: [{ en, words(text), ja, units, meaningOf(key), phraseAt(wi) }] } */
export function contextGlossTexts() {
  const texts = []
  const reading = (id, sentences, meaningOf) => texts.push({
    id,
    sentences: sentences.map((sentence, index) => ({
      en: sentence.en,
      text: sentence.en,
      ja: sentence.ja ?? '',
      units: readingLiteralUnits(id, index, sentence.en),
      meaningOf: (key) => meaningOf(key, index),
      phraseAt: (wordIndex) => readingPhraseAt(id, index, wordIndex),
    })),
  })
  for (const passage of ALL_PASSAGES) {
    reading(passage.id, passage.sentences, (key, index) => screenMeaning(resolvePassageWord(key, passage.sentences[index]?.gloss), key))
  }
  for (const passage of BASIC_READING_PASSAGES) {
    reading(passage.id, passage.sentences, (key) => screenMeaning(basicReadingWordMeaning(passage, key), key))
  }
  for (const id of Object.keys(LITERATURE_SENTENCE_STRUCTURES)) {
    const work = getLiteratureWork(id)
    const sentences = literatureSentences(work)
    reading(id, sentences, (key, index) => screenMeaning(resolveLiteratureSentenceWord(work, sentences[index], key), key))
  }
  for (const id of Object.keys(WRITING_THEME_EXAMS)) {
    const units = writingExamReading(id)
    if (!units.length) continue
    texts.push({
      id: `writing:${id}`,
      sentences: units.map((unit, index) => ({
        en: unit.en,
        // 画面は印つきの英文（display）から語を数える。印の記号を外すと語の並びは同じ。
        text: (unit.display ?? unit.en).replace(DISPLAY_MARK, '$2'),
        ja: unit.ja ?? '',
        units: unit.literal ?? [],
        meaningOf: (key) => screenMeaning(writingExamWordMeaning(key), key),
        // 2語以上で1つの名詞になる語の並び（requests/2026-12-17-compound-noun-gloss.json）は、熟語の表に入っている。
        phraseAt: (wordIndex) => readingPhraseAt(`writing:${id}`, index, wordIndex),
      })),
    })
  }
  return texts
}

const KANJI_HEAD = /^[㐀-鿿々]+/u
const core = (sense) => {
  const bare = sense.replace(/〜/g, '')
  const cut = bare.replace(/(する|させる|される|だ|な|に|の|と|を|は|が|で)$/u, '')
  return cut.length >= 2 || (cut.length === 1 && /[㐀-鿿]/u.test(cut)) ? cut : bare
}
const KANJI_KANA_HEAD = /^[\u3400-\u9fff々]+[ぁ-ん]/u
/**
 * 意味の並びのうち、訳の文字列に出ているもの。そのままの形 → 頭の漢字と送り仮名の1字（始ま／始め）→ 頭の漢字の並び、
 * の順に見て、1つに決まった段で返す。どの段でも決まらなければ、最後に当たった段の候補を返す（2つ以上なら決まらない）。
 */
export function sensesInTranslation(senses, translation) {
  const tiers = [
    (sense) => core(sense),
    (sense) => core(sense).match(KANJI_KANA_HEAD)?.[0],
    (sense) => core(sense).match(KANJI_HEAD)?.[0],
  ]
  let last = []
  for (const part of tiers) {
    const hit = senses.filter((sense) => {
      const piece = part(sense)
      return piece && translation.includes(piece)
    })
    if (hit.length === 1) return hit
    if (hit.length > 1) return hit
    last = hit
  }
  return last
}

/** 語の番号 → その語を含む③直訳の語句。 */
function unitByWord(sentence) {
  const out = []
  for (const unit of sentence.units) {
    for (const token of tokenize(unit.en)) if (token.word) out.push(unit)
  }
  return out
}

/** 決める対象のすべて。{ key, id, n, slot, word, meaning, unitJa, sentenceJa, senses } */
export function contextGlossTargets() {
  const targets = []
  for (const text of contextGlossTexts()) {
    for (const [index, sentence] of text.sentences.entries()) {
      const words = tokenize(sentence.text).filter((token) => token.word)
      const units = unitByWord(sentence)
      const phrases = new Map()
      for (const [wordIndex, token] of words.entries()) {
        const phrase = sentence.phraseAt(wordIndex)
        if (phrase) {
          const slot = readingPhraseSlot(phrase)
          if (!phrases.has(slot)) {
            phrases.set(slot, true)
            const unitJa = [...new Set(phrase.indices.map((at) => units[at]).filter(Boolean))].map((unit) => unit.ja).join(' ')
            targets.push({ id: text.id, n: index + 1, slot, word: phrase.phrase, meaning: phrase.meaning, unitJa, unitEn: [...new Set(phrase.indices.map((at) => units[at]).filter(Boolean))].map((unit) => unit.en).join(' '), sentenceJa: sentence.ja, en: sentence.en })
          }
          continue
        }
        if (/^\d+$/.test(token.word)) continue
        if (/['’]$/.test(token.pre) && /^(?:s|ll|ve|re|m|d)$/i.test(token.word)) continue
        targets.push({ id: text.id, n: index + 1, slot: String(wordIndex), word: token.word, meaning: sentence.meaningOf(token.key), unitJa: units[wordIndex]?.ja ?? '', unitEn: units[wordIndex]?.en ?? '', sentenceJa: sentence.ja, en: sentence.en })
      }
    }
  }
  for (const target of targets) {
    target.key = `${target.id}\t${target.n}\t${target.slot}`
    target.senses = glossSenses(target.meaning)
  }
  return targets
}

export function readDecisions() {
  const decisions = new Map()
  let text = ''
  try { text = readFileSync(DECISIONS_PATH, 'utf8') } catch { return decisions }
  for (const line of text.split('\n')) {
    if (!line || line.startsWith('#')) continue
    const [id, n, slot, word, meaning, unitJa, gloss, keep] = line.split('\t')
    decisions.set(`${id}\t${n}\t${slot}`, { word, meaning, unitJa, gloss, keep: keep === 'そのまま' })
  }
  return decisions
}

/** すべての対象の、下線の下に出す意味。{ glosses: Map(key → { gloss, how }), left: [target], stale: [..], unused: [..] } */
const FUNCTION_WORDS = new Set(['a', 'an', 'the', 'to', 'too', 'that', 'and', 'or', 'but', 'of', 'in', 'on', 'at', 'for', 'with', 'by', 'from', 'as', 'it', 'its', 'they', 'them', 'their', 'this', 'these', 'those', 'so', 'such', 'more', 'most', 'some', 'any', 'all', 'one', 'no', 'not', 'very', 'than', 'if', 'when', 'while', 'who', 'which', 'what', 'where', 'how', 'why', 'there', 'here', 'he', 'she', 'him', 'her', 'his', 'we', 'us', 'our', 'you', 'your', 'i', 'me', 'my', 'be', 'is', 'are', 'was', 'were', 'been', 'being', 'am', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'can', 'could', 'may', 'might', 'must', 'should', 'shall', 'up', 'down', 'out', 'off', 'over', 'under', 'about', 'into', 'through', 'after', 'before', 'also', 'only', 'just', 'still', 'even', 'then', 'now', 'well', 'much', 'many', 'each', 'every', 'other', 'another', 'own', 'same'])

export function buildContextGlosses() {
  const decisions = readDecisions()
  const used = new Set()
  const glosses = new Map()
  const left = []
  const stale = []
  const targets = contextGlossTargets()
  for (const target of targets) {
    // 辞書の意味が1つでも、⑤和訳と照らして人が決めた行があればそれを使う（First, の「最初の」を「まず」に。
    // requests/2026-12-17-all-gloss-translation-check.json）。
    if (isSingleGloss(target.meaning) && !decisions.has(target.key)) {
      glosses.set(target.key, { gloss: target.senses[0], how: 'one', meaning: target.meaning })
      continue
    }
    const decision = decisions.get(target.key)
    if (decision) {
      used.add(target.key)
      if (decision.word !== target.word || decision.meaning !== target.meaning || decision.unitJa !== target.unitJa) {
        stale.push(`${target.key}（${target.word}）：決めたときの辞書の意味・直訳と今が違う`)
      }
      if (!decision.gloss || /[／;；・]/.test(decision.gloss) || /。/.test(decision.gloss)) stale.push(`${target.key}（${target.word}）：意味が空か2つ以上`)
      glosses.set(target.key, { gloss: decision.gloss, how: 'read', meaning: target.meaning, keep: decision.keep })
      continue
    }
    const hit = [...new Set(sensesInTranslation(target.senses, target.unitJa))]
    if (hit.length === 1 && isPlainSense(hit[0])) {
      glosses.set(target.key, { gloss: hit[0], how: 'auto', meaning: target.meaning })
      continue
    }
    left.push({ ...target, candidates: hit })
  }
  // ⑤和訳に合わせる（requests/2026-12-15-article-not-gloss-swipe.json。2026-12-15 利用者：improve は和訳で「改善する」なのに、
  // 下線の下は「よくする」）。内容語で、決めた意味が⑤和訳に出ず、辞書の意味のうち1つだけが⑤和訳にそのままの形で出ていて、
  // その言い方が同じ文の別の語の意味でないときは、⑤和訳の言い方にそろえる。
  const bySentence = new Map()
  for (const target of targets) {
    const key = `${target.id}\t${target.n}`
    if (!bySentence.has(key)) bySentence.set(key, [])
    bySentence.get(key).push(target)
  }
  const plainCore = (text) => String(text ?? '').replace(/〜/g, '').replace(/（[^）]*）/g, '')
  for (const list of bySentence.values()) {
    for (const target of list) {
      const decided = glosses.get(target.key)
      if (!decided || decided.keep || decided.how === 'one' || target.senses.length < 2 || FUNCTION_WORDS.has(target.word.toLowerCase())) continue
      const current = plainCore(decided.gloss)
      if (!current || /^（/.test(decided.gloss) || target.sentenceJa.includes(current)) continue
      const hit = target.senses.filter((sense) => core(sense).length >= 2 && target.sentenceJa.includes(core(sense)))
      if (hit.length !== 1 || hit[0] === decided.gloss) continue
      const wanted = core(hit[0])
      if (wanted.length < 2) continue
      // 動詞の意味を名詞の意味に（object の「物」を「反対する」に）変えない：今の意味と置きかえる意味の、動詞らしさがそろうときだけ。
      const verbLike = (text) => /(?:う|く|ぐ|す|つ|ぬ|ぶ|む|る|た|だ)$/u.test(plainCore(text))
      if (verbLike(decided.gloss) !== verbLike(hit[0])) continue
      const stem = target.word.toLowerCase().slice(0, 5)
      const takenByOther = list.some((other) => other !== target && other.word.toLowerCase().slice(0, 5) !== stem && plainCore(glosses.get(other.key)?.gloss).includes(wanted))
      if (takenByOther) continue
      glosses.set(target.key, { ...decided, gloss: hit[0], how: decided.how === 'read' ? 'read' : 'auto', fromSentence: true })
    }
  }
  const unused = [...decisions.keys()].filter((key) => !used.has(key))
  return { glosses, left, stale, unused }
}

/** 表の中身：意味が2つ以上の語・熟語だけ（1つの語は画面が同じ規則で出す）。id → 文の番号 → 語の番号（熟語は p:…）→ 意味。 */
function tableOf(glosses) {
  const table = {}
  for (const [key, { gloss, how }] of glosses) {
    if (how === 'one') continue
    const [id, n, slot] = key.split('\t')
    table[id] ??= {}
    table[id][n] ??= {}
    table[id][n][slot] = gloss
  }
  return table
}

function render(table) {
  const lines = Object.entries(table).map(([id, byNumber]) => `  ${JSON.stringify(id)}: ${JSON.stringify(byNumber)},`)
  return `${readFileSync(OUT_PATH, 'utf8').split('// ↓ ここから下は scripts/reading-context-glosses.mjs が書く')[0]}// ↓ ここから下は scripts/reading-context-glosses.mjs が書く\nexport const READING_CONTEXT_GLOSSES = Object.freeze({\n${lines.join('\n')}\n})\n`
}

/** 表と台帳の問題の一覧（なければ空）。tests/reading-context-gloss.test.mjs と --check が使う。 */
export function contextGlossProblems() {
  const { glosses, left, stale, unused } = buildContextGlosses()
  const problems = [...stale, ...unused.map((key) => `${key}：台帳の行が今の本文にない`)]
  if (left.length) problems.push(`まだ決まっていない語・熟語が ${left.length} 件ある`)
  if (readFileSync(OUT_PATH, 'utf8') !== render(tableOf(glosses))) problems.push('src/data/reading-context-glosses.js が今の決め方と合わない（node scripts/reading-context-glosses.mjs で書き直す）')
  return { glosses, problems }
}

function main() {
  const args = process.argv.slice(2)
  const { glosses, left, stale, unused } = buildContextGlosses()
  const counts = { one: 0, auto: 0, read: 0 }
  for (const { how } of glosses.values()) counts[how] += 1
  console.log(`対象 ${glosses.size + left.length}（意味が1つ ${counts.one}・直訳の訳で決まる ${counts.auto}・台帳 ${counts.read}・まだ ${left.length}）`)
  if (args[0] === '--left') {
    const rows = left.map((target) => [target.id, target.n, target.slot, target.word, target.meaning, target.unitJa, target.candidates.join('|'), target.sentenceJa, target.en].join('\t'))
    writeFileSync(args[1], `${rows.join('\n')}\n`)
    console.log(`まだ決まっていない ${left.length} 件を ${args[1]} に書いた`)
    return
  }
  const problems = [...stale, ...unused.map((key) => `${key}：台帳の行が今の本文にない`)]
  if (args[0] === '--check') {
    problems.splice(0, problems.length, ...contextGlossProblems().problems)
    for (const problem of problems.slice(0, 40)) console.log(`❌ ${problem}`)
    if (problems.length) {
      process.exitCode = 1
      return
    }
    console.log('✅ 下線の下の意味は全件決まっている')
    return
  }
  writeFileSync(OUT_PATH, render(tableOf(glosses)))
  for (const problem of problems.slice(0, 40)) console.log(`❌ ${problem}`)
  console.log(`src/data/reading-context-glosses.js を書いた（まだ ${left.length}）`)
}

if (import.meta.url === `file://${process.argv[1]}`) main()
