// wt_5_best_season の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('My family in Australia is planning a trip to Japan to see me.', {
    ja: 'オーストラリアにいる私の家族が、私に会いに日本へ来る旅行を計画しています。',
    lit: 'My family=私の家族が / in Australia=オーストラリアにいる / is planning=計画しています / a trip to Japan=日本への旅行を / to see me.=私に会うために',
    st: '[S My family {前| in Australia}] [V is planning] [O a trip {前| to Japan}] [M {to:副詞(目的)| [V to see] [O me]}].',
  }),
  wr('Which season should they choose?', {
    ja: 'どの季節を選べばよいでしょうか。',
    lit: 'Which season=どの季節を / should they choose?=彼らは選ぶべきですか',
    st: '[O Which season] [V should] [S they] [V choose]?',
  }),
  wr('Please tell me your idea and why you think so.', {
    ja: 'あなたの考えと、そう考える理由を教えてください。',
    lit: 'Please tell=教えてください / me=私に / your idea=あなたの考えを / and why you think so.=そしてなぜあなたがそう思うのかを',
    st: '[M Please] [V tell] [O1 me] [O2 {並列| your idea | and {疑問詞節| [M why] [S you] [V think] [M so]}}].',
  }),
  wr('Sure. ［　　　　　　　　　　］', {
    ja: 'もちろんです。［　　　　　　］',
    lit: 'Sure.=もちろん',
  }),
]
