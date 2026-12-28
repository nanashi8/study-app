// 長文の②語句の段で、開いた下線の語をもう一度押しても意味を消さず、曲線でつながる語のまとまりを全部読み上げる
// （requests/2026-12-16-reading-words-retap-speech.json）。
// 2026-12-16 利用者：語句でタップして表示した下線部の語句をもう一度タップすると、非表示する必要はないが非表示にされ、
// タップした下線部が曲線でつながる語の発音もされない不具合がある。
// ここでは、働きの印の台帳と熟語の照合の2語以上のまとまり全件について、まとまりのどの語を押しても、開くまとまりの語を本文の順に
// 全部読むこと、部品が押し直しで閉じず、開くまとまりと読み上げを同じ関数で決めることを確かめる。画面で押して読む動きは
// tests/reading-layered-views-swipe.test.mjs が代表（have shown・are not separated・押し直し）で確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { READING_ROLE_LABELS } from '../src/data/reading-role-labels.js'
import { READING_PHRASE_TAPS, readingPhraseAt } from '../src/data/reading-phrase-taps.js'
import { readingTapGroup, readingGroupSpeech } from '../src/lib/readingTapGroup.js'
import { contextGlossTexts } from '../scripts/reading-context-glosses.mjs'
import { tokenize } from '../src/lib/text.js'

// 熟語の中の形式主語の it は、押すと「形主」の1語の印が開き曲線は出ない（熟語のほかの語を押すと熟語の曲線が開く）。
// 表示どおり it だけを読むので、この3語は1語だけ開くことを名前で認める。
const SINGLE_ROLE_IN_PHRASE = new Set([
  'br2_four_day_week 9 10',
  'br3_koalas 6 3',
  'p_ext_3000_shared_watershed 45 0',
])
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const sentenceWords = new Map()
for (const text of contextGlossTexts()) {
  for (const [i, sentence] of text.sentences.entries()) {
    sentenceWords.set(`${text.id}\t${i + 1}`, tokenize(sentence.text).filter((token) => token.word).map((token) => token.word))
  }
}

test('曲線でつながる2語以上のまとまりは全件、どの語を押しても開いたまとまりの語を本文の順に全部読む', () => {
  const groups = []
  for (const [id, sentences] of Object.entries(READING_ROLE_LABELS)) {
    for (const [s, items] of Object.entries(sentences)) {
      for (const [indices] of items) {
        const list = indices.split(',').map(Number)
        if (list.length > 1) groups.push({ kind: 'role', id, s: Number(s), list })
      }
    }
  }
  for (const [id, sentences] of Object.entries(READING_PHRASE_TAPS)) {
    for (const [s, items] of Object.entries(sentences)) {
      for (const [, , , list] of items) if (list.length > 1) groups.push({ kind: 'phrase', id, s: Number(s), list })
    }
  }
  const problems = []
  let taps = 0
  const singles = []
  for (const { kind, id, s, list } of groups) {
    const words = sentenceWords.get(`${id}\t${s}`)
    if (!words) { problems.push(`${kind} ${id} ${s}：本文がない`); continue }
    for (const wordIndex of list) {
      taps += 1
      const opened = readingTapGroup(id, s - 1, wordIndex, readingPhraseAt(id, s - 1, wordIndex))
      assert.ok(opened.includes(wordIndex))
      const text = readingGroupSpeech(words, opened)
      const expected = [...opened].sort((a, b) => a - b).map((at) => words[at])
      if (expected.some((word) => !word) || text !== expected.join(' ')) problems.push(`${kind} ${id} ${s} ${wordIndex}：「${text}」`)
      // 押した語が2語以上のまとまりに入るなら、開くまとまりも2語以上（1語だけ読むことはない）。
      if (opened.length < 2 && !SINGLE_ROLE_IN_PHRASE.has(`${id} ${s} ${wordIndex}`)) problems.push(`${kind} ${id} ${s} ${wordIndex}：1語だけ開く`)
      if (opened.length < 2) singles.push(`${id} ${s} ${wordIndex}`)
    }
  }
  assert.deepEqual(problems, [])
  assert.deepEqual(singles.sort(), [...SINGLE_ROLE_IN_PHRASE].sort(), '1語だけ開く例外の表が今と合う')
  // 2026-12-16 の数（台帳・照合を変えたら数え直して理由を書く）。
  // 2026-12-17、働きのまとまりの訳を全件読み直し（requests/2026-12-17-role-gloss-grammar.json）、There were の were・there is not の not・
  // 所有格の名詞まで下線を広げて 17 増え、a.m. などの誤った10件を外して、7,447 → 7,454・押せる語 17,168 → 17,363。
  // 2026-12-17、junior high school（中学校）のように2語以上で1つの名詞になる語の並び749件を熟語の表に入れ、熟語の当たりの取り違え2件
  // （at a high school・Each region of）を外し、the early summer の冠詞のまとまりが1件増えて 8,202・押せる語 18,920
  // （requests/2026-12-17-compound-noun-gloss.json）。
  // 2026-12-26、英作文の問題文を自分の文に書き直して数が動いた（requests/2026-12-26-copyright-and-exam-credit.json）。
  // 2026-12-28、熟語の見出しの語（be 動詞・there was の was・do not・didn't の not）を熟語の語に入れた
  // （requests/2026-12-16-phrase-arc-be-and-gloss-translation.json）。1語だけだった熟語の当たり19件（there 17・what … was・is going to）が
  // 2語以上になり、取り違えの当たり2件（am going to Egypt）を外して、まとまり +17。
  // 2026-12-28、1文に2回ある熟語の2つ目22か所を熟語の当たりに足した。熟語に入った to・a のまとまり4つが外れ、there の印だけだった2か所が2語になって、2語以上のまとまり +20（requests/2026-12-28-phrase-second-occurrence.json）。
  assert.equal(groups.length, 7447 + 7 + 749 - 2 + 1 - 32 + 262 + 17 + 20, '働きの印と熟語の2語以上のまとまり')
  // 同じ変更で、熟語の語になった be 動詞・do not など（92件の当たり）と、2語以上になった当たりの語の分、押せる語 +111。
  assert.equal(taps, 17168 + 195 + 1557 - 79 + 584 + 111 + 40, 'まとまりに入る押せる語')
})

test('②の部品は押し直しで閉じず、開くまとまりと読み上げを同じ関数で決める', () => {
  const source = read('src/components/LayeredReadingText.jsx')
  assert.doesNotMatch(source, /openedEntry/, '開いた語を押すと閉じる分かれ道はない')
  assert.match(source, /const group = currentView === 'words' && wordIndex != null \? readingTapGroup\(contextId, index, wordIndex, phrase\) : null/)
  assert.match(source, /readingGroupSpeech\(sentenceWords\(index\), group\)/)
  assert.match(source, /\{ indices: group, gloss: role\.gloss/)
  // 3つの分かれ道（不定詞・熟語・1語）とも、まとまりの読み上げ（groupText）を先に使う。
  assert.equal((source.match(/const spoken = groupText \|\| /g) ?? []).length, 3)
  assert.equal((source.match(/playSpeechItems\(\[\{ text: spoken, label: spoken, style: 'word' \}\]/g) ?? []).length, 3)
})
