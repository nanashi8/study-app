// 長文の②語句の段で、不定詞の to を押したときに下のボックスに出す用法の名前と訳し方
// （requests/2026-12-15-infinitive-usage-gloss.json）。鍵は src/data/reading-role-labels.js の不定詞のまとまりの4つ目の値。
// 下線の下の印は、noun・wh＝不名、adjective＝不形、purpose など副詞的用法と idiom＝不副、complement・beTo＝不補（INFINITIVE_LABELS）。
export const INFINITIVE_LABELS = Object.freeze({
  noun: '不名',
  wh: '不名',
  adjective: '不形',
  purpose: '不副',
  adverbAdjective: '不副',
  degree: '不副',
  cause: '不副',
  result: '不副',
  idiom: '不副',
  complement: '不補',
  beTo: '不補',
})

export const INFINITIVE_USAGES = Object.freeze({
  noun: Object.freeze({ name: '不定詞の名詞的用法', hint: '〜すること' }),
  adjective: Object.freeze({ name: '不定詞の形容詞的用法', hint: '〜する（ための）・〜すべき（前の名詞を説明する）' }),
  purpose: Object.freeze({ name: '不定詞の副詞的用法（目的）', hint: '〜するために' }),
  adverbAdjective: Object.freeze({ name: '不定詞の副詞的用法（形容詞を説明）', hint: '〜するのに・〜して（前の形容詞を説明する）' }),
  degree: Object.freeze({ name: '不定詞の副詞的用法（程度）', hint: '〜するほど・〜するには（too・enough と使う）' }),
  cause: Object.freeze({ name: '不定詞の副詞的用法（感情の原因）', hint: '〜して（うれしい・悲しいなど）' }),
  result: Object.freeze({ name: '不定詞の副詞的用法（結果）', hint: '（その結果）〜する' }),
  wh: Object.freeze({ name: '疑問詞＋不定詞（名詞のはたらき）', hint: 'how to〜＝〜のしかた・what to〜＝何を〜すべきか・where to〜＝どこへ〜すべきか' }),
  idiom: Object.freeze({ name: '独立不定詞（決まった言い方）', hint: 'to be sure＝たしかに・strange to relate＝奇妙な話だが・not to say＝〜とは言わないまでも' }),
  beTo: Object.freeze({ name: 'be to 不定詞（予定・義務・可能）', hint: '〜することになっている・〜すべきだ・〜できる' }),
  complement: Object.freeze({ name: '補語になる不定詞', hint: '（目的語が）〜する・〜するように（allow O to do・be expected to do など）' }),
})
