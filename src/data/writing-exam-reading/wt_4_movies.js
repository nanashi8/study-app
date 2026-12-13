// wt_4_movies の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('（書き直す前の文は消した）', {
    ja: '私は家で映画を見るのが好きですが、私の友達は映画館で映画を見るのが好きです。',
    lit: '（書き直す前の文は消した）',
    st: '[S I] [V like] [O {動名詞| [V watching] [O movies] [M {前| at home}]}], [接 but] [S my friend] [V likes] [O {動名詞| [V watching] [O movies] [M {前| in a theater}]}].',
  }),
  wr('How about you?', {
    ja: 'あなたはどうですか。',
    lit: 'How about you?=あなたはどうですか',
    st: '[M How] [M {前| about you}]?',
  }),
]
