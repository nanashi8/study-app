// wt_4_movies の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('I usually watch movies at home, but my sister always goes to a theater.', {
    ja: '私はたいてい家で映画を見ますが、私の姉はいつも映画館へ行きます。',
    lit: 'I usually watch=私はたいてい見ます / movies=映画を / at home,=家で / but my sister always goes=しかし私の姉はいつも行きます / to a theater.=映画館へ',
    st: '[S I] [M usually] [V watch] [O movies] [M {前| at home}], [接 but] [S my sister] [M always] [V goes] [M {前| to a theater}].',
  }),
  wr('Which way do you like better?', {
    ja: 'あなたはどちらの見方のほうが好きですか。',
    lit: 'Which way=どちらのやり方が / do you like=あなたは好きですか / better?=もっと',
    st: '[O Which way] [V do] [S you] [V like] [M better]?',
  }),
]
