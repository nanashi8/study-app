// wt_4_photo_place の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('My American friend who is a photographer will visit Shiga in spring.', {
    ja: '写真家をしている私のアメリカ人の友達が、春に滋賀を訪れます。',
    lit: 'My American friend=私のアメリカ人の友達が / who is a photographer=写真家である / will visit=訪れます / Shiga=滋賀を / in spring.=春に',
    st: '[S My American friend {関係>My American friend| [S who] [V is] [C a photographer]}] [V will visit] [O Shiga] [M {前| in spring}].',
  }),
  wr('I want to take her to a nice place in Shiga to take pictures, but I don’t know where to go.', {
    ja: '写真をとるのによい滋賀の場所へ彼女を連れて行きたいのですが、どこへ行けばよいかわかりません。',
    lit: 'I want=私は望んでいます / to take her=彼女を連れて行くことを / to a nice place=すてきな場所へ / in Shiga=滋賀の / to take pictures,=写真をとるために / but I don’t know=しかし私はわかりません / where to go.=どこへ行けばよいか',
    st: '[S I] [V want] [O {to:名詞| [V to take] [O her] [M {前| to a nice place {前| in Shiga}}] [M {to:副詞(目的)| [V to take] [O pictures]}]}], [接 but] [S I] [V don’t know] [O {疑問詞to| [M where] [V to go]}].',
  }),
  wr('Could you give me good advice?', {
    ja: 'よいアドバイスをもらえませんか。',
    lit: 'Could you give=くれませんか / me=私に / good advice?=よいアドバイスを',
    st: '[V Could] [S you] [V give] [O1 me] [O2 good advice]?',
  }),
]
