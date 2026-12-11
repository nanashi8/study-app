import { phraseSpeechText } from './phrase-speech.js'

// 英単語・熟語のテストの答え合わせで、選択肢の行の発音ボタンが読む英語。
// 英単語は語、熟語・表現は見出し、構文は完成した例文（見出しの横のボタンと同じ）。
// 見出しに当てはめの記号（~・...・…）や日本語の当てはめ（比較級など）がある熟語は、
// 構文と同じく自然な完成した例文を読む（記号を抜くと "a amount of" のような英語になるため）。
export const wordChoiceSpeechText = (word) => String(word?.word ?? '').trim()

const PLACEHOLDER = /\.{3}|…|~|〜|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u

export function phraseChoiceSpeechText(phrase) {
  const text = phraseSpeechText(phrase)
  if (!PLACEHOLDER.test(text)) return text
  const example = phrase?.example?.en?.trim() ?? ''
  if (example && !PLACEHOLDER.test(example)) return example
  return text
    .replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+/gu, ' ')
    .replace(/\.{3}|…|~|〜/gu, ' ')
    .replace(/(^|\s)[,，]+/gu, '$1')
    .replace(/\s+/gu, ' ')
    .trim()
}
