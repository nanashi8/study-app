// wt_4_photo_place の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('A friend of mine from America takes photos for her job, and she is coming to Shiga this spring.', {
    ja: 'アメリカ人の私の友達は写真をとる仕事をしていて、この春、滋賀に来ます。',
    lit: 'A friend=1人の友達が / of mine=私の / from America=アメリカ出身の / takes photos=写真をとります / for her job,=仕事で / and she is coming=そして彼女は来ます / to Shiga=滋賀に / this spring.=この春',
    st: '[S A friend {前| of mine} {前| from America}] [V takes] [O photos] [M {前| for her job}], [接 and] [S she] [V is coming] [M {前| to Shiga}] [M this spring].',
  }),
  wr('I would like to show her a beautiful place for her photos.', {
    ja: '写真をとるのによい、美しい場所を彼女に見せたいです。',
    lit: 'I would like=私はしたいです / to show=見せることを / her=彼女に / a beautiful place=美しい場所を / for her photos.=彼女の写真のための',
    st: '[S I] [V would like] [O {to:名詞| [V to show] [O1 her] [O2 a beautiful place {前| for her photos}]}].',
  }),
  wr('Where should we go?', {
    ja: '私たちはどこへ行けばよいでしょうか。',
    lit: 'Where=どこへ / should we go?=私たちは行くべきですか',
    st: '[M Where] [V should] [S we] [V go]?',
  }),
]
