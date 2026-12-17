// 自作単語（英単語のカード）の引き当て表。記録の保存（store/useStore.js）が読み戻しのたびに作り直し、
// 辞書の getWord（vocab.js）が辞書にない ID をここで引く。辞書の本体を読まずに書き込めるよう分けた（2026-12-17）。

const CUSTOM_WORDS_BY_ID = new Map()

export function registerCustomWords(words = []) {
  CUSTOM_WORDS_BY_ID.clear()
  for (const word of Array.isArray(words) ? words : []) {
    if (word?.id) CUSTOM_WORDS_BY_ID.set(word.id, word)
  }
  return CUSTOM_WORDS_BY_ID.size
}

export const getCustomWord = (id) => CUSTOM_WORDS_BY_ID.get(id) ?? null

export const customWordList = () => [...CUSTOM_WORDS_BY_ID.values()]
