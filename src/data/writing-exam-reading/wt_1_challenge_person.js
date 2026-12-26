// wt_1_challenge_person の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Read the topic and write 120-150 words in English.', {
    ja: '課題を読んで、120〜150語の英語を書きなさい。',
    lit: 'Read=読みなさい / the topic=課題を / and write=そして書きなさい / 120-150 words=120〜150語を / in English.=英語で',
    st: '[V Read] [O the topic] [接 and] [V write] [O 120-150 words] [M {前| in English}].',
  }),
  wr('Choose a person who faced a great difficulty in life, and write about that person.', {
    ja: '人生で大きな困難にぶつかった人を選び、その人について書きなさい。',
    lit: 'Choose=選びなさい / a person=人を / who faced=ぶつかった / a great difficulty=大きな困難に / in life,=人生で / and write=そして書きなさい / about that person.=その人について',
    st: '[V Choose] [O a person {関係>a person| [S who] [V faced] [O a great difficulty] [M {前| in life}]}], [接 and] [V write] [M {前| about that person}].',
  }),
  wr('Do not write about yourself.', {
    ja: '自分のことは書いてはいけません。',
    lit: 'Do not write=書いてはいけません / about yourself.=あなた自身について',
    st: '[V Do not write] [M {前| about yourself}].',
  }),
  wr('You can choose a famous person or someone around you, from any country and any time.', {
    ja: '有名な人でも身近な人でもよく、どの国の、いつの時代の人でもかまいません。',
    lit: 'You can choose=あなたは選んでかまいません / a famous person=有名な人を / or someone=またはだれかを / around you,=あなたのまわりの / from any country=どの国からでも / and any time.=そしてどの時代からでも',
    st: '[S You] [V can choose] [O {並列| a famous person | or someone {前| around you}}], [M {前| from {並列| any country | and any time}}].',
  }),
  wr('First, introduce the person in a few words.', {
    ja: 'まず、その人を短く紹介しなさい。',
    lit: 'First,=まず / introduce=紹介しなさい / the person=その人を / in a few words.=短い言葉で',
    st: '[M First], [V introduce] [O the person] [M {前| in a few words}].',
  }),
  wr('Then, explain the difficulty in detail and how the person got over it.', {
    ja: '次に、その困難をくわしく説明し、その人がどう乗りこえたかも説明しなさい。',
    lit: 'Then,=次に / explain=説明しなさい / the difficulty=その困難を / in detail=くわしく / and how the person got over it.=そしてその人がどのようにそれを乗りこえたかを',
    st: '[M Then], [V explain] [O the difficulty] [M {前| in detail}] [接 and] [O {疑問詞節| [M how] [S the person] [V got over] [O it]}].',
  }),
]
