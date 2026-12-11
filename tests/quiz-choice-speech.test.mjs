// 英単語・熟語のテストの答え合わせで、選択肢の行の発音ボタンが読む英語（依頼 requests/2026-12-11-quiz-choice-speech.json の speech-text-all-items）。
// 選択肢になりうる全件（英単語の全見出し語・熟語と構文の全件）で、読む文が空でない英語に決まることを確かめる。
// 使い方で発音が変わる語は、見出しの横と同じくボタンを出さない（heteronyms.js に載っていること）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ALL_WORDS } from '../src/data/vocab.js'
import { PHRASES } from '../src/data/phrases.js'
import { phraseChoiceSpeechText, wordChoiceSpeechText } from '../src/lib/quizChoiceSpeech.js'
import { heteronymFor, isAmbiguousSpeechText } from '../src/lib/speechGuard.js'

const ENGLISH = /^[A-Za-z0-9à-ÿ"“][\sA-Za-z0-9à-ÿ'’.,!?;:()\-—–"“”/&%$]*$/u
const PLACEHOLDER = /\.{3}|…|~|〜|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u

function checkAll(items, speechOf, label) {
  const bad = []
  let speakable = 0
  let ambiguous = 0
  for (const item of items) {
    const text = speechOf(item)
    if (!text || !ENGLISH.test(text) || PLACEHOLDER.test(text)) bad.push(`${item.id}: ${JSON.stringify(text)}`)
    else if (isAmbiguousSpeechText(text)) {
      ambiguous += 1
      if (!heteronymFor(text)) bad.push(`${item.id}: 読まない理由が heteronyms にない`)
    } else speakable += 1
  }
  assert.deepEqual(bad.slice(0, 20), [], `${label}で読む文が決まらない ${bad.length}件`)
  assert.equal(speakable + ambiguous, items.length)
  return { speakable, ambiguous }
}

test('英単語の全見出し語で、答え合わせの行が読む英語が決まる', () => {
  const { speakable } = checkAll(ALL_WORDS, wordChoiceSpeechText, '英単語')
  assert.ok(speakable > ALL_WORDS.length * 0.95)
})

test('熟語・構文の全件で、答え合わせの行が読む英語が決まる（構文は完成した例文）', () => {
  checkAll(PHRASES, phraseChoiceSpeechText, '熟語・構文')
  // 見出しに当てはめの記号・日本語がある熟語は、完成した例文を読む。
  const withPlaceholder = PHRASES.filter((phrase) => phrase.kind !== 'syntax' && PLACEHOLDER.test(phrase.phrase))
  assert.ok(withPlaceholder.length > 0)
  for (const phrase of withPlaceholder) assert.equal(phraseChoiceSpeechText(phrase), phrase.example.en.trim(), phrase.id)
  for (const phrase of PHRASES.filter((item) => item.kind === 'syntax' && item.example?.en)) {
    assert.equal(phraseChoiceSpeechText(phrase), phrase.example.en.trim())
  }
})

test('英単語・熟語のテストは答え合わせの選択肢の全行に読む文を渡し、答える前の選択肢には発音ボタンを置かない', () => {
  for (const [file, fn] of [['src/screens/VocabQuiz.jsx', 'wordChoiceSpeechText'], ['src/screens/PhraseQuiz.jsx', 'phraseChoiceSpeechText']]) {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
    assert.match(source, new RegExp(`speech: ${fn}\\(option\\)`), file)
    const choiceButtons = source.slice(source.indexOf('{options.map((option, optionIndex)'), source.indexOf('<UnknownChoiceButton'))
    assert.ok(choiceButtons.length > 0, file)
    assert.doesNotMatch(choiceButtons, /SpeakButton/, `${file}：答える前の選択肢に発音ボタンを置かない`)
  }
})
