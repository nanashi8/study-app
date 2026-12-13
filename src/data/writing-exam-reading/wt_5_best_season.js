// wt_5_best_season の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('My family from Australia wants to visit me.', {
    ja: 'オーストラリアにいる私の家族が、私に会いに来たがっています。',
    lit: 'My family=私の家族が / from Australia=オーストラリアの / wants=望んでいます / to visit me.=私を訪ねることを',
    st: '[S My family {前| from Australia}] [V wants] [O {to:名詞| [V to visit] [O me]}].',
  }),
  wr('Which is the best season to come to Japan?', {
    ja: '日本に来るには、どの季節がいちばんよいですか。',
    lit: 'Which is=どれですか / the best season=いちばんよい季節は / to come=来るのに / to Japan?=日本に',
    st: '[C Which] [V is] [S the best season {to:形容詞>the best season| [V to come] [M {前| to Japan}]}]?',
  }),
  wr('I want to know your opinion and the reason.', {
    ja: 'あなたの意見とその理由を知りたいです。',
    lit: 'I want=私は望んでいます / to know=知ることを / your opinion and the reason.=あなたの意見とその理由を',
    st: '[S I] [V want] [O {to:名詞| [V to know] [O {並列| your opinion | and the reason}]}].',
  }),
  wr('All right. ［　　　　　　　　　　］', {
    ja: 'わかりました。［　　　　　　］',
    lit: 'All right.=わかりました',
  }),
]
