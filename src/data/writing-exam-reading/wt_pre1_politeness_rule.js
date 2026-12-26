// wt_pre1_politeness_rule の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Read the topic and write 120-150 words in English.', {
    ja: '課題を読んで、120〜150語の英語を書きなさい。',
    lit: 'Read=読みなさい / the topic=課題を / and write=そして書きなさい / 120-150 words=120〜150語を / in English.=英語で',
    st: '[V Read] [O the topic] [接 and] [V write] [O 120-150 words] [M {前| in English}].',
  }),
  wr('A hospital in the United States once asked its staff to follow two easy rules about greeting people.', {
    ja: 'アメリカのある病院は、あるとき、人へのあいさつについての2つの簡単なルールを守るよう職員に求めました。',
    lit: 'A hospital=ある病院は / in the United States=アメリカの / once asked=あるとき求めました / its staff=職員に / to follow=守るように / two easy rules=2つの簡単なルールを / about greeting people.=人にあいさつすることについての',
    st: '[S A hospital {前| in the United States}] [M once] [V asked] [O its staff] [C {to:補語| [V to follow] [O two easy rules {前| about {動名詞| [V greeting] [O people]}}]}].',
  }),
  wr('When someone was about three meters away, the staff looked at the person and smiled.', {
    ja: 'だれかが3メートルほど離れた所にいるとき、職員はその人を見てほほえみました。',
    lit: 'When someone was=だれかがいるとき / about three meters away,=およそ3メートル離れて / the staff looked=職員は見ました / at the person=その人を / and smiled.=そしてほほえみました',
    st: '[M {副詞節:時| [接 When] [S someone] [V was] [M about three meters away]}], [S the staff] [V looked] [M {前| at the person}] [接 and] [V smiled].',
  }),
  wr('When the person came closer, they said “hello.”', {
    ja: 'その人がもっと近くに来ると、職員は「こんにちは」と言いました。',
    lit: 'When the person came=その人が来ると / closer,=もっと近くに / they said=彼らは言いました / “hello.”=「こんにちは」と',
    st: '[M {副詞節:時| [接 When] [S the person] [V came] [M closer]}], [S they] [V said] [O “hello.”]',
  }),
  wr('After that, the patients felt happier with the hospital.', {
    ja: 'そのあと、患者は病院に前より満足するようになりました。',
    lit: 'After that,=そのあと / the patients felt=患者は感じました / happier=前より満足して / with the hospital.=病院に',
    st: '[M {前| After that}], [S the patients] [V felt] [C happier] [M {前| with the hospital}].',
  }),
  wr('What rule about being polite would make your school or club a better place?', {
    ja: '礼儀正しくすることについてのどんなルールが、あなたの学校や部活をもっとよい場所にするでしょうか。',
    lit: 'What rule=どんなルールが / about being polite=礼儀正しくすることについての / would make=するでしょうか / your school or club=あなたの学校や部活を / a better place?=もっとよい場所に',
    st: '[S What rule {前| about {動名詞| [V being] [C polite]}}] [V would make] [O your {並列| school | or club}] [C a better place]?',
  }),
  wr('Choose one or more rules and explain them in detail.', {
    ja: '1つ以上のルールを選び、くわしく説明しなさい。',
    lit: 'Choose=選びなさい / one or more rules=1つ以上のルールを / and explain them=そしてそれらを説明しなさい / in detail.=くわしく',
    st: '[V Choose] [O {並列| one | or more} rules] [接 and] [V explain] [O them] [M {前| in detail}].',
  }),
]
