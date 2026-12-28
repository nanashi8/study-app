// 英単語・熟語のテストの答え合わせで、選択肢の行に発音ボタンがあることを画面で確かめる
// （依頼 requests/2026-12-11-quiz-choice-speech.json の screen-buttons）。
// 読む文が全件で決まることは tests/quiz-choice-speech.test.mjs が確かめる。ここでは画面でしか分からないこと
// （答える前の選択肢には出ない・答え合わせの全行に出る・押すとその行だけを読む・375px ではみ出さない）を代表で開く。
// 代表：ふつうの英単語、使い方で発音が変わる語（行にボタンを出さない）、当てはめの記号がある熟語（例文を読む）、構文（例文を読む）。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { ALL_WORDS } from '../src/data/vocab.js'
import { PHRASES } from '../src/data/phrases.js'
import { phraseChoiceSpeechText, wordChoiceSpeechText } from '../src/lib/quizChoiceSpeech.js'
import { isAmbiguousSpeechText } from '../src/lib/speechGuard.js'
import { startCustomCardBrowser } from './custom-cards-browser.mjs'

const WORDS = new Map(ALL_WORDS.map((word) => [word.id, word]))
const PHRASE_BY_ID = new Map(PHRASES.map((phrase) => [phrase.id, phrase]))
const HETERONYM = ALL_WORDS.find((word) => isAmbiguousSpeechText(wordChoiceSpeechText(word)))
const PLACEHOLDER_IDIOM = PHRASE_BY_ID.get('jr_idm_blank_years_old')
const SYNTAX = PHRASES.find((phrase) => phrase.kind === 'syntax' && phrase.example?.en)

let ui

before(async () => {
  ui = await startCustomCardBrowser({ cacheDir: 'node_modules/.vite-quiz-choice-speech-test' })
  // 端末の声の代わりに、読んだ文を記録する。
  await ui.page.evaluate(() => {
    window.__spoken = []
    window.speechSynthesis.speak = (utterance) => {
      window.__spoken.push(utterance.text)
      setTimeout(() => utterance.onend?.({}), 0)
    }
  })
})

after(async () => {
  await ui?.close()
})

const speechButtons = () => ui.page.evaluate(() => [...document.querySelectorAll('.study-app-content button[data-speech-text]')].map((button) => ({
  text: button.dataset.speechText,
  row: button.closest('[data-choice-explanation]')?.getAttribute('data-choice-explanation') ?? null,
})))

async function checkReview(label, expectedText) {
  // 答える前：発音ボタンは問題の見出しの横だけ（選択肢には出さない）。
  const before = await speechButtons()
  assert.ok(before.every((button) => button.row === null), `${label}: 答える前の選択肢に発音ボタンがある`)
  await ui.page.getByRole('button', { name: /わからない/u }).click()
  await ui.page.waitForSelector('[data-choice-explanations] [data-choice-explanation]')
  await ui.settle()
  const rows = await ui.page.locator('[data-choice-explanations] [data-choice-explanation]').evaluateAll((elements) => elements.map((element) => element.getAttribute('data-choice-explanation')))
  assert.ok(rows.length >= 3, `${label}: 選択肢の行 ${rows.length}`)
  const buttons = (await speechButtons()).filter((button) => button.row !== null)
  for (const id of rows) {
    const expected = expectedText(id)
    const inRow = buttons.filter((button) => button.row === id)
    if (isAmbiguousSpeechText(expected)) assert.equal(inRow.length, 0, `${label} ${id}: 発音が変わる語はボタンを出さない`)
    else assert.deepEqual(inRow.map((button) => button.text), [expected], `${label} ${id}`)
  }
  // 押すと、その行の英語だけを読む（ほかの選択肢を続けて読まない）。
  const target = buttons.at(-1)
  // 誤答は毎回変わるので、まれに全部の選択肢が「発音が変わる語」になる。上の確認でどの行もボタンがないのが正しいと分かっているので、
  // 押す確認はしない（2026-12-28、押すボタンがある前提で落ちていた）。ふつうの語の問題では、正解の行に必ずボタンがある。
  if (!target) {
    assert.ok(rows.every((id) => isAmbiguousSpeechText(expectedText(id))), `${label}: 押す発音ボタンがない`)
    await ui.checkWidth(`${label}の答え合わせ`)
    return
  }
  await ui.page.evaluate(() => { window.__spoken = [] })
  await ui.page.locator(`[data-choice-explanation="${target.row}"] button[data-speech-text]`).click()
  await ui.page.waitForFunction(() => window.__spoken.length > 0)
  await ui.page.waitForTimeout(300)
  const spoken = await ui.page.evaluate(() => window.__spoken.join(' '))
  // 語句・単語として読むとき、冠詞の a は弱いアで読ませるため声には uh と渡す（src/lib/tts.js の weakArticleSpeechText）。
  // 押した行の文と比べるときは a に戻す（2026-12-12、選択肢に a のある熟語が出ると落ちていた）。
  const heard = spoken.replace(/(^|[^\p{L}\p{N}.'’-])uh(?=$|[^\p{L}\p{N}.'’-])/gu, '$1a')
  assert.equal(heard.replace(/\s+/gu, ' ').trim(), target.text.replace(/\s+/gu, ' ').trim(), `${label}: 押した行だけを読む`)
  await ui.checkWidth(`${label}の答え合わせ`)
}

test('英単語のテストの答え合わせで、選択肢の全行にその語の発音ボタンがある（発音が変わる語は出さない）', async () => {
  for (const word of [WORDS.get('export'), HETERONYM]) {
    await ui.open('wordDetail', { id: word.id })
    await ui.open('vocabQuiz', { source: { type: 'mylist', ids: [word.id] }, title: '発音', mode: 'quiz' })
    await checkReview(`英単語 ${word.word}`, (id) => wordChoiceSpeechText(WORDS.get(id)))
  }
})

test('熟語・構文のテストの答え合わせで、選択肢の全行に発音ボタンがあり、記号のある熟語と構文は例文を読む', async () => {
  for (const phrase of [PLACEHOLDER_IDIOM, SYNTAX]) {
    await ui.open('wordDetail', { id: 'export' })
    await ui.open('phraseQuiz', { source: { type: 'phraseList', ids: [phrase.id] }, title: '発音', mode: 'quiz' })
    await checkReview(`熟語 ${phrase.phrase}`, (id) => phraseChoiceSpeechText(PHRASE_BY_ID.get(id)))
  }
  assert.equal(phraseChoiceSpeechText(PLACEHOLDER_IDIOM), PLACEHOLDER_IDIOM.example.en.trim())
})

test('答え合わせの欄が 375px で横にはみ出さない', () => {
  assert.deepEqual(ui.overflow, [])
})
