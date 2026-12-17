// 英語の長文の①の段で、押した語を熟語の意味で出すための表を作る。
// 判断の台帳 scripts/data/reading-phrase-tap-review.tsv の keep の行について、本文の当たった語句の中で
// 熟語の見出しの語（変化形を含む）に当たる語の番号を求め、src/data/reading-phrase-taps.js に書く。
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

export function headWords(phrase) {
  const text = phrase.replace(/[~〜…—]|\.\.\./g, ' ')
  const items = literalWords(text)
  return items.flatMap((item, order) => {
    const raw = text.slice(item.start, item.end)
    if (/^[ABCSV]$/.test(raw)) return []
    if (item.word === "one's") return [{ word: item.word, forms: new Set(POSSESSIVES) }]
    if (item.word === 'oneself') return [{ word: item.word, forms: new Set(REFLEXIVES) }]
    if (SLOT_WORDS.has(item.word)) return order === items.length - 1 ? [] : [{ word: item.word, forms: new Set([item.word]) }]
    if (item.word === 'a') return [{ word: item.word, forms: new Set(['a', 'an']) }]
    if (item.word === 'the') return [{ word: item.word, forms: new Set(['the']) }]
    return [{ word: item.word, forms: formsOf(item.word) }]
  })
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

export function buildPhraseTaps() {
  const sentences = englishReadingSentences()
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
    const words = literalWords(sentence).map((item) => item.word)
    const span = literalWords(observed.split('|')[0]).map((item) => item.word)
    let start = -1
    for (let i = 0; i + span.length <= words.length && start < 0; i += 1) {
      if (span.every((word, k) => words[i + k] === word)) start = i
    }
    if (start < 0) {
      problems.push(`${id}#${number} ${phraseId}：「${observed}」が本文にない`)
      continue
    }
    // 見出しの語を前から順に、当たった語句の中で探す（なくてもよい語 be・a・the などは飛ばす）。
    const heads = headWords(phrase.phrase).map((head) => head.forms)
    const indices = []
    const matched = []
    let k = 0
    for (const [order, forms] of heads.entries()) {
      let found = -1
      // Clean-Up・grown-up・there's のように、ハイフンや短縮形で1語になった語は、部分で当てる。
      for (let j = k; j < span.length; j += 1) if (forms.has(span[j]) || span[j].split(/[-']/).some((part) => forms.has(part))) { found = j; break }
      if (found < 0) continue
      indices.push(start + found)
      matched.push({ forms, at: found, order })
      k = found + 1
    }
    // 照合の当たりの語句が見出しの最後の語の手前で切れたとき（something of a の a）は、見出しの前の語がそろっていれば、
    // 語句のすぐ後ろに続く語に当てる。
    if (matched.length && matched.every((item, order) => item.order === order)) {
      let next = span.length
      for (const forms of heads.slice(matched.length)) {
        if (!forms.has(words[start + next])) break
        indices.push(start + next)
        matched.push({ forms, at: next, order: matched.length })
        next += 1
      }
    }
    // 同じ語が2度ある語句（scores on scores of、as you are as handsome as any）は、前から当てると先の語に当たるので、
    // 後ろの語から順に、次の語の手前でいちばん近い同じ語へ寄せる（熟語の語どうしをいちばん近くにする）。
    for (let order = matched.length - 2; order >= 0; order -= 1) {
      const { forms, at } = matched[order]
      for (let j = Math.min(matched[order + 1].at, span.length) - 1; j > at; j -= 1) {
        if (forms.has(span[j]) || span[j].split(/[-']/).some((part) => forms.has(part))) { matched[order].at = j; break }
      }
    }
    indices.splice(0, indices.length, ...matched.map((item) => start + item.at))
    if (!indices.length) {
      problems.push(`${id}#${number} ${phraseId}：見出しの語が見つからない`)
      continue
    }
    ;((taps[id] ??= {})[number] ??= []).push([phraseId, phrase.phrase, phrase.meaning, indices])
  }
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
