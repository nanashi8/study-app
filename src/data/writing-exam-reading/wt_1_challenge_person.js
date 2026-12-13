// wt_1_challenge_person の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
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
  wr('Write about a person who experienced significant challenge in their life — someone other than yourself.', {
    ja: '人生で大きな困難を経験した人について書きなさい。ただし、自分以外の人にすること。',
    lit: 'Write=書きなさい / about a person=人について / who experienced=経験した / significant challenge=大きな困難を / in their life=その人の人生で / — someone=人 / other than yourself.=あなた以外の',
    st: '[V Write] [M {前| about a person {関係>a person| [S who] [V experienced] [O significant challenge] [M {前| in their life}]} — {同格>a person| someone {形容詞>someone| other {前| than yourself}}}}].',
  }),
  wr('This person can be living or dead, Japanese or foreign.', {
    ja: 'その人は、生きていても亡くなっていても、日本人でも外国人でもかまいません。',
    lit: 'This person can be=その人は〜でもかまいません / living or dead,=生きていても亡くなっていても / Japanese or foreign.=日本人でも外国人でも',
    st: '[S This person] [V can be] [C {並列| living | or dead}], [C {並列| Japanese | or foreign}].',
  }),
  wr('They can be famous or somebody you know personally.', {
    ja: '有名な人でも、あなたが個人的に知っている人でもかまいません。',
    lit: 'They can be=その人は〜でもかまいません / famous=有名な人 / or somebody=またはだれか / you know personally.=あなたが個人的に知っている',
    st: '[S They] [V can be] [C {並列| famous | or somebody {関係省略:目的格>somebody| [S you] [V know] [M personally]}}].',
  }),
  wr('Briefly describe the background of this person’s life, for example, age, where they live, etc.', {
    ja: 'まず、その人の人生の背景を簡単に書きなさい。たとえば、年齢や住んでいる所などです。',
    lit: 'Briefly describe=簡単に書きなさい / the background=背景を / of this person’s life,=その人の人生の / for example,=たとえば / age,=年齢 / where they live,=その人が住んでいる所 / etc.=など',
    st: '[M Briefly] [V describe] [O the background {前| of this person’s life}], [M {前| for example}], [独 age, {疑問詞節| [M where] [S they] [V live]}, etc].',
  }),
  wr('Next, explain in detail what challenge they experienced and how they overcame it.', {
    ja: '次に、その人がどんな困難を経験し、どのように乗りこえたかをくわしく説明しなさい。',
    lit: 'Next,=次に / explain=説明しなさい / in detail=くわしく / what challenge they experienced=その人がどんな困難を経験したか / and how they overcame it.=そしてその人がどのようにそれを乗りこえたかを',
    st: '[M Next], [V explain] [M {前| in detail}] [O {並列| {疑問詞節| [O what challenge] [S they] [V experienced]} | and {疑問詞節| [M how] [S they] [V overcame] [O it]}}].',
  }),
]
