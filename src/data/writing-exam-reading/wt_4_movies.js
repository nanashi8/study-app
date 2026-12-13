// wt_4_movies の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('I like watching movies at home, but my friend likes watching movies in a theater.', {
    ja: '私は家で映画を見るのが好きですが、私の友達は映画館で映画を見るのが好きです。',
    lit: 'I like=私は好きです / watching movies=映画を見ることが / at home,=家で / but my friend likes=しかし私の友達は好きです / watching movies=映画を見ることが / in a theater.=映画館で',
    st: '[S I] [V like] [O {動名詞| [V watching] [O movies] [M {前| at home}]}], [接 but] [S my friend] [V likes] [O {動名詞| [V watching] [O movies] [M {前| in a theater}]}].',
  }),
  wr('How about you?', {
    ja: 'あなたはどうですか。',
    lit: 'How about you?=あなたはどうですか',
    st: '[M How] [M {前| about you}]?',
  }),
]
