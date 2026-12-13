// wt_pre1_interesting_lesson の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Read the topic carefully.', {
    ja: '課題をよく読みなさい。',
    lit: 'Read=読みなさい / the topic=課題を / carefully.=注意して',
    st: '[V Read] [O the topic] [M carefully].',
  }),
  wr('Answer in English in 120-150 words.', {
    ja: '英語で、120〜150語で答えなさい。',
    lit: 'Answer=答えなさい / in English=英語で / in 120-150 words.=120〜150語で',
    st: '[V Answer] [M {前| in English}] [M {前| in 120-150 words}].',
  }),
  wr('What is the single most interesting thing you have learned in your high school lessons?', {
    ja: '高校の授業で学んだことの中で、いちばんおもしろいことは何ですか。',
    lit: 'What is=何ですか / the single most interesting thing=いちばんおもしろいことは / you have learned=あなたが学んだ / in your high school lessons?=高校の授業で',
    st: '[C What] [V is] [S the single most interesting thing {関係省略:目的格>the single most interesting thing| [S you] [V have learned] [M {前| in your high school lessons}]}]?',
  }),
  wr('Clearly explain what it is you learned and why it is so interesting for you.', {
    ja: '何を学んだのか、それがなぜあなたにとってそんなにおもしろいのかを、はっきり説明しなさい。',
    lit: 'Clearly explain=はっきり説明しなさい / what it is=それが何なのかを / you learned=あなたが学んだ / and why it is=そしてなぜそれが〜なのかを / so interesting=そんなにおもしろい / for you.=あなたにとって',
    st: '[M Clearly] [V explain] [O {並列| {疑問詞節| [C what] [S it] [V is] [M {関係省略:目的格>what| [S you] [V learned]}]} | and {疑問詞節| [M why] [S it] [V is] [C so interesting] [M {前| for you}]}}].',
  }),
  wr('Make sure your answer is about what you learned in your classroom subjects at school (not club activity).', {
    ja: '答えは、部活ではなく、学校の教科の授業で学んだことについてにしなさい。',
    lit: 'Make sure=必ず〜にしなさい / your answer is=あなたの答えが〜であるように / about what you learned=あなたが学んだことについて / in your classroom subjects=教科の授業で / at school=学校の / (not club activity).=（部活ではなく）',
    st: '[V Make] [C sure] [M {that省略| [S your answer] [V is] [C {前| about {what節| [O what] [S you] [V learned] [M {前| in your classroom subjects {前| at school}}] ([M not club activity])}}]}].',
  }),
  wr('Furthermore make sure your answer is clear for your reader and can be understood even by someone who has not studied that topic.', {
    ja: 'さらに、答えが読む人にとってわかりやすく、その内容を学んだことのない人にも理解できるようにしなさい。',
    lit: 'Furthermore=さらに / make sure=必ず〜にしなさい / your answer is clear=あなたの答えがわかりやすいように / for your reader=読む人にとって / and can be understood=そして理解されるように / even by someone=人にさえ / who has not studied=学んだことのない / that topic.=その内容を',
    st: '[M Furthermore] [V make] [C sure] [M {that省略| [S your answer] [V is] [C clear] [M {前| for your reader}] [接 and] [V can be understood] [M even {前| by someone {関係>someone| [S who] [V has not studied] [O that topic]}}]}].',
  }),
]
