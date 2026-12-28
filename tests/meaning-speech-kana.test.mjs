import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { ALL_WORDS, getWord } from '../src/data/vocab.js'
import { MEANING_SPEECH_KANA } from '../src/data/meaning-speech-kana.js'
import {
  applyMeaningSpeechKana, cardJapaneseSpeechTexts, cardSpeechItems, meaningSpeechTextBeforeKana,
} from '../src/lib/cardSpeech.js'
import { WAEI_ENTRIES } from '../src/lib/waeiDictionary.js'
import { meaningSpeechKanaProblems, reviewProblems } from '../scripts/checks/meaning-speech-kana.mjs'
import { ADDED_HEADWORDS } from '../scripts/checks/basic-word-coverage.mjs'

const review = JSON.parse(readFileSync(new URL('../docs/audits/meaning-speech-kana-review.json', import.meta.url), 'utf8'))
const spokenMeaning = (id) => {
  const word = getWord(id)
  return cardJapaneseSpeechTexts({ id: word.id, meanings: word.meanings, meaningReadings: true }).meaning
}

test('英単語の全見出し語で、意味の漢字はすべて台帳のかなで読み、声に漢字の読みを決めさせない', () => {
  const { problems, wordsWithKanji, runs } = meaningSpeechKanaProblems()
  assert.deepEqual(problems, [])
  // 2026-12-18、英和辞書で引けなかった簡単な英単語を見出し語にした（ADDED_HEADWORDS 語、requests/2026-12-18-dictionary-basic-word-gaps.json）。
  assert.equal(ALL_WORDS.length, 8929 + ADDED_HEADWORDS)
  // 意味を足したり書き直したりして数が変わったら、その語の読みを文の中で読んで台帳へ足し、--stamp で押し直す。
  // 2026-12-15、分かりにくい漢語の書き直しで、意味がかなだけになった5語（revere・longing・omnipresent・frumpy・languid）と
  // 漢字の訳語を消してカタカナだけになった2語（ruby・nozzle）が外れ、前は読み違えの台帳でかなになっていた意味に漢字の説明が
  // 入った4語（feud・consecrate・appeasement・licentious）が入って 8,325 → 8,322 語。
  // 説明の言葉にしたので、かたまりは 16,322 → 16,380（requests/2026-12-15-hard-meaning-words.json）。
  // 2026-12-18、英和辞書の抜けの見出し語で、漢字のある意味の語が +272（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-19、同じ依頼の d〜h で、漢字のある意味の語が +251。
  // 2026-12-28、同じ依頼の i〜l で、漢字のある意味の語が +119。
  // 2026-12-28、同じ依頼の m〜o で 8,964 → 9,098。
  // 2026-12-28、同じ依頼の p で 9,098 → 9,217。
  // 2026-12-28、同じ依頼の q〜r で 9,217 → 9,292。
  // 2026-12-28、同じ依頼の i〜z で 9,292 → 9,611。
  assert.equal(wordsWithKanji, 8322 + 272 + 251 + 119 + 134 + 119 + 75 + 319)
  // 2026-12-28、同じ依頼の i〜l で、かたまりが +296。
  // 2026-12-28、同じ依頼の m〜o で 17,750 → 18,047。
  // 2026-12-28、同じ依頼の p で 18,047 → 18,305。
  // 2026-12-28、同じ依頼の q〜r で 18,305 → 18,530。
  // 2026-12-28、同じ依頼の i〜z で 18,530 → 19,232。
  assert.equal(runs, 16380 + 574 + 500 + 296 + 297 + 258 + 225 + 702)
  // 2026-12-28、同じ依頼の m〜o で 8,964 → 9,098。
  // 2026-12-28、同じ依頼の p で 9,098 → 9,217。
  // 2026-12-28、同じ依頼の q〜r で 9,217 → 9,292。
  // 2026-12-28、同じ依頼の i〜z で 9,292 → 9,611。
  assert.equal(Object.keys(MEANING_SPEECH_KANA).length, 8322 + 272 + 251 + 119 + 134 + 119 + 75 + 319)
  const withKanji = ALL_WORDS.filter((word) => /\p{Script=Han}/u.test(spokenMeaning(word.id)))
  assert.deepEqual(withKanji.map((word) => word.id), [])
})

test('台帳は人が全件読んだ版のままで、読んで直した読みが入っている', () => {
  assert.deepEqual(reviewProblems(review), [])
  assert.equal(review.population.reviewedGroups, 9702)
  // 2026-12-25、全部の組を読み直して44語・34組を直した（requests/2026-12-25-meaning-speech-kana-review.json）。
  assert.equal(review.corrections.length, 154 + 34)
  const rechecked = review.corrections.filter((correction) => correction.before)
  assert.equal(rechecked.length, 34)
  assert.equal(rechecked.flatMap((correction) => correction.ids).length, 44)
})

// 和英辞書の読みと同じ文にならなくてよい訳語。声の文は数字をそのまま渡し、辞書の見出しはかなで書くだけで、読みは同じ。
const SAME_READING_WITH_DIGITS = [
  'binary|2つから成る|2つからなる|ふたつからなる',
  'penny|1セント硬貨|1セントこうか|いちセントこうか',
  'quarter|4分の1|よんぶんの1|よんぶんのいち',
  'third|3分の1の|さんぶんの1の|さんぶんのいちの',
]

test('和英辞書の見出しと同じ訳語は、声の読みが辞書の読みと全件で合う', () => {
  const hiragana = (text) => text
    .replace(/[ァ-ヶ]/gu, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))
    .replace(/[〜…\s]/gu, '')
  // 語によって読みがちがう見出し（種・額・角）があるので、見出しと英語の組で引く。
  const readings = new Map()
  for (const entry of WAEI_ENTRIES) {
    for (const item of entry.items) if (item.kind === 'word') readings.set(`${item.id}|${entry.head}`, entry.reading || entry.head)
  }
  let compared = 0
  const different = []
  for (const word of ALL_WORDS) {
    const before = meaningSpeechTextBeforeKana({ id: word.id, meanings: word.meanings }).split('、')
    const spoken = spokenMeaning(word.id).split('、')
    assert.equal(spoken.length, before.length, word.id)
    before.forEach((piece, i) => {
      const reading = readings.get(`${word.id}|${piece}`)
      if (!reading || !/\p{Script=Han}/u.test(piece)) return
      compared += 1
      if (hiragana(reading) !== hiragana(spoken[i])) different.push([word.id, piece, spoken[i], reading].join('|'))
    })
  }
  assert.deepEqual(different, SAME_READING_WITH_DIGITS)
  assert.ok(compared > 14000, `照らした訳語が少なすぎる: ${compared}`)
})

test('読み直して直した語は、意味に合う読みで読む', () => {
  assert.equal(spokenMeaning('hot'), 'あつい、あつい、からい')
  assert.equal(spokenMeaning('forehead'), 'ひたい、ひたい')
  assert.equal(spokenMeaning('species'), 'せいぶつのしゅ')
  assert.equal(spokenMeaning('vintage'), 'ねんだいものの、ゆいしょある、ねんしき')
  assert.equal(spokenMeaning('coward'), 'おくびょうもの')
  assert.equal(spokenMeaning('tenant'), 'しゃくやにん、テナント')
  assert.equal(spokenMeaning('tractor'), 'トラクター、けんいんしゃ')
  assert.equal(spokenMeaning('minute').split('、')[0], 'ふん')
})

test('辞書も端末の声も読み違える語を、文の中の読みで読む（画面の文字は変えない）', () => {
  assert.equal(spokenMeaning('step'), 'かいだん、いっぽ、だんかい')
  assert.equal(spokenMeaning('treasure'), 'たからもの、ざいほう')
  assert.equal(spokenMeaning('pair'), 'ひとくみ、いっつい')
  assert.equal(spokenMeaning('edge'), 'はし、ふち、は')
  assert.equal(spokenMeaning('sphere'), 'きゅう、りょういき、ぶんや')
  assert.equal(spokenMeaning('japanese'), 'にほんご、にほんじん、にほんの')
  assert.equal(spokenMeaning('monday'), 'げつようび')
  assert.deepEqual(getWord('step').meanings, ['階段', '一歩', '段階'])
  // 暗記カード・辞書ページの読み上げ列（cardSpeechItems）にも、かなの意味が入る。
  const word = getWord('treasure')
  const items = cardSpeechItems({
    id: word.id, head: word.word, meanings: word.meanings, meaningReadings: true, example: word.example, range: 'meaning', answerOpen: true,
  })
  assert.deepEqual(items[0].segments.filter((segment) => segment.lang === 'ja-JP').map((segment) => segment.text), ['たからもの、ざいほう'])
})

test('意味を書き直して台帳と合わなくなった文は、読みを当てずにそのまま返す（テストが止める）', () => {
  assert.equal(applyMeaningSpeechKana('一歩、段階', '一歩=いっぽ,段階=だんかい'), 'いっぽ、だんかい')
  assert.equal(applyMeaningSpeechKana('一歩、前進', '一歩=いっぽ,段階=だんかい'), '一歩、前進')
  assert.equal(applyMeaningSpeechKana('一歩', '一歩=いっぽ,段階=だんかい'), '一歩')
  // 熟語・構文や自作単語（meaningReadings なし・台帳なし）は、これまでどおりの文。
  assert.equal(cardJapaneseSpeechTexts({ id: 'custom-1', meanings: ['一歩'], meaningReadings: true }).meaning, '一歩')
})

test('英単語の意味を読む画面は、すべて英単語の読み（meaningReadings）で読み上げ列を作る', () => {
  for (const file of ['src/screens/VocabStudy.jsx', 'src/screens/WordDetail.jsx']) {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
    const calls = source.split('cardSpeechItems({').slice(1)
    assert.ok(calls.length >= 1, file)
    for (const call of calls) assert.match(call.slice(0, 400), /meaningReadings: true/, file)
  }
  // ほかに英単語の意味を cardSpeechItems で読む画面ができたら、ここに足す。
  const users = ['src/screens/PhraseStudy.jsx', 'src/components/PhraseDetailSheet.jsx', 'src/screens/VocabStudy.jsx', 'src/screens/WordDetail.jsx']
  for (const file of users) assert.match(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), /cardSpeechItems/)
})
