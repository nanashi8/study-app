// wt_1_young_politics の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Read the topic and write 120-150 words in English.', {
    ja: '課題を読んで、120〜150語の英語を書きなさい。',
    lit: 'Read=読みなさい / the topic=課題を / and write=そして書きなさい / 120-150 words=120〜150語を / in English.=英語で',
    st: '[V Read] [O the topic] [接 and] [V write] [O 120-150 words] [M {前| in English}].',
  }),
  wr('When people live together in a town or a country, they have to decide many things as a group.', {
    ja: '人が町や国でいっしょに暮らすときには、集団として多くのことを決めなければなりません。',
    lit: 'When people live=人々が暮らすとき / together=いっしょに / in a town or a country,=町や国で / they have to decide=彼らは決めなければなりません / many things=多くのことを / as a group.=集団として',
    st: '[M {副詞節:時| [接 When] [S people] [V live] [M together] [M {前| in {並列| a town | or a country}}]}], [S they] [V have to decide] [O many things] [M {前| as a group}].',
  }),
  wr('That is the work of politics, so it touches everyone’s life.', {
    ja: 'それが政治の仕事なので、政治はすべての人の暮らしに関わります。',
    lit: 'That is the work=それが仕事です / of politics,=政治の / so it touches=だからそれは関わります / everyone’s life.=すべての人の暮らしに',
    st: '[S That] [V is] [C the work {前| of politics}], [接 so] [S it] [V touches] [O everyone’s life].',
  }),
  wr('Even so, many young people in Japan show little interest in it.', {
    ja: 'それでも、日本の若者の多くは政治にほとんど関心を示しません。',
    lit: 'Even so,=それでも / many young people=多くの若者は / in Japan=日本の / show=示します / little interest=ほとんど〜ない関心を / in it.=それに',
    st: '[M Even so], [S many young people {前| in Japan}] [V show] [O little interest {前| in it}].',
  }),
  wr('Some find it dull, and others do not trust politicians.', {
    ja: '政治をつまらないと感じる人もいれば、政治家を信頼していない人もいます。',
    lit: 'Some find=〜と感じる人もいます / it=それを / dull,=つまらない / and others do not trust=そして信頼しない人もいます / politicians.=政治家を',
    st: '[S Some] [V find] [O it] [C dull], [接 and] [S others] [V do not trust] [O politicians].',
  }),
  wr('Why do so many young people feel this way, and how could we change the situation?', {
    ja: 'なぜそんなに多くの若者がこのように感じるのでしょうか。また、どうすればこの状況を変えられるでしょうか。',
    lit: 'Why=なぜ / do so many young people feel=そんなに多くの若者が感じるのですか / this way,=このように / and how=そしてどうすれば / could we change=私たちは変えられるでしょうか / the situation?=この状況を',
    st: '[M Why] [V do] [S so many young people] [V feel] [M this way], [接 and] [M how] [V could] [S we] [V change] [O the situation]?',
  }),
  wr('Write one or two short paragraphs with these two points:', {
    ja: '次の2つの点を入れて、1つか2つの短い段落を書きなさい。',
    lit: 'Write=書きなさい / one or two short paragraphs=1つか2つの短い段落を / with these two points:=次の2つの点を入れて',
    st: '[V Write] [O {並列| one | or two} short paragraphs {前| with these two points}]:',
  }),
  wr('(1) one main reason for the low interest in politics among young people', {
    ja: '（1）若者の政治への関心が低い、おもな理由を1つ',
    lit: '1=（1） / one main reason=1つのおもな理由 / for the low interest=低い関心の / in politics=政治への / among young people=若者の間の',
  }),
  wr('(2) one way to solve that problem and bring more young people into politics', {
    ja: '（2）その問題を解決し、もっと多くの若者に政治に加わってもらう方法を1つ',
    lit: '2=（2） / one way=1つの方法 / to solve=解決するための / that problem=その問題を / and bring=そして連れてくるための / more young people=もっと多くの若者を / into politics=政治の中へ',
  }),
  wr('Support your opinion with details or examples.', {
    ja: 'くわしい説明や例で、自分の意見を支えなさい。',
    lit: 'Support=支えなさい / your opinion=自分の意見を / with details or examples.=くわしい説明や例で',
    st: '[V Support] [O your opinion] [M {前| with {並列| details | or examples}}].',
  }),
]
