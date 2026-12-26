// wt_2_better_world の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('What is one thing that would make the world better for everyone?', {
    ja: '世界をみんなにとってもっとよくすることを1つ挙げるなら、それは何ですか。',
    lit: 'What is one thing=1つのことは何ですか / that would make=するだろう / the world=世界を / better=もっとよく / for everyone?=みんなにとって',
    st: '[C What] [V is] [S one thing {関係>one thing| [S that] [V would make] [O the world] [C better] [M {前| for everyone}]}]?',
  }),
  wr('Write one paragraph in English.', {
    ja: '英語で1つの段落を書きなさい。',
    lit: 'Write=書きなさい / one paragraph=1つの段落を / in English.=英語で',
    st: '[V Write] [O one paragraph] [M {前| in English}].',
  }),
  wr('Start with your main idea, support it with reasons or examples, and end with a closing sentence.', {
    ja: 'いちばん言いたいことから始め、理由や例でそれを支え、しめくくりの文で終えなさい。',
    lit: 'Start=始めなさい / with your main idea,=いちばん言いたいことから / support it=それを支えなさい / with reasons or examples,=理由や例で / and end=そして終えなさい / with a closing sentence.=しめくくりの文で',
    st: '[V Start] [M {前| with your main idea}], [V support] [O it] [M {前| with {並列| reasons | or examples}}], [接 and] [V end] [M {前| with a closing sentence}].',
  }),
]
