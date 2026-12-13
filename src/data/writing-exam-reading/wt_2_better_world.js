// wt_2_better_world の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('In English, write a paragraph explaining one thing that could be done to make the world a better place to live in.', {
    ja: '世界をもっと住みよい場所にするためにできることを1つ説明する段落を、英語で書きなさい。',
    lit: 'In English,=英語で / write a paragraph=段落を書きなさい / explaining=説明する / one thing=1つのことを / that could be done=行うことができる / to make the world=世界をするために / a better place=もっとよい場所に / to live in.=住むのに',
    st: '[M {前| In English}], [V write] [O a paragraph {現在分詞>a paragraph| [V explaining] [O one thing {関係>one thing| [S that] [V could be done] [M {to:副詞(目的)| [V to make] [O the world] [C a better place {to:形容詞>a better place| [V to live in]}]}]}]}].',
  }),
  wr('Begin with a statement summarizing your main argument, followed by supporting points, and conclude with a final sentence.', {
    ja: '自分の主張をまとめた文で始め、そのあとに裏づけとなる点を続け、最後の文で締めくくりなさい。',
    lit: 'Begin=始めなさい / with a statement=文で / summarizing=まとめる / your main argument,=あなたの主な主張を / followed by supporting points,=裏づけとなる点をあとに続けて / and conclude=そして締めくくりなさい / with a final sentence.=最後の文で',
    st: '[V Begin] [M {前| with a statement {現在分詞>a statement| [V summarizing] [O your main argument]}}], [M {分詞構文:付帯状況| [V followed] [M {前| by supporting points}]}], [接 and] [V conclude] [M {前| with a final sentence}].',
  }),
]
