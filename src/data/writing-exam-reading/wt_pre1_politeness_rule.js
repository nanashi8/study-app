// wt_pre1_politeness_rule の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Read the topic below carefully.', {
    ja: '下の課題をよく読みなさい。',
    lit: 'Read=読みなさい / the topic=課題を / below=下の / carefully.=注意して',
    st: '[V Read] [O the topic {形容詞>the topic| below}] [M carefully].',
  }),
  wr('Write your answer in English in 120-150 words.', {
    ja: '答えを英語で、120〜150語で書きなさい。',
    lit: 'Write=書きなさい / your answer=あなたの答えを / in English=英語で / in 120-150 words.=120〜150語で',
    st: '[V Write] [O your answer] [M {前| in English}] [M {前| in 120-150 words}].',
  }),
  wr('Doctor Patrick Quinlan, the former director of Ochsner Health System in Louisiana (USA), introduced two simple but very successful rules to improve patient satisfaction in his hospital.', {
    ja: 'アメリカのルイジアナ州にあるオクスナー・ヘルス・システムの元院長パトリック・クインラン医師は、病院の患者の満足度を上げるために、簡単だがとても効果のあった2つのルールを取り入れました。',
    lit: 'Doctor Patrick Quinlan,=パトリック・クインラン医師は / the former director=元院長である / of Ochsner Health System=オクスナー・ヘルス・システムの / in Louisiana (USA),=ルイジアナ州（アメリカ）の / introduced=取り入れました / two simple but very successful rules=2つの簡単だがとても効果のあったルールを / to improve=上げるために / patient satisfaction=患者の満足度を / in his hospital.=彼の病院の',
    st: '[S Doctor Patrick Quinlan, {同格>Doctor Patrick Quinlan| the former director {前| of Ochsner Health System {前| in Louisiana (USA)}}},] [V introduced] [O two {並列| simple | but very successful} rules] [M {to:副詞(目的)| [V to improve] [O patient satisfaction {前| in his hospital}]}].',
  }),
  wr('—Rule 1: make eye contact and smile when you are 3 meters away from people.', {
    ja: '—ルール1：人から3メートル離れたところで、目を合わせてほほえむ。',
    lit: 'Rule 1:=ルール1 / make=しなさい / eye contact=目を合わせることを / and smile=そしてほほえみなさい / when you are 3 meters away=あなたが3メートル離れているとき / from people.=人から',
  }),
  wr('—Rule 2: say “hello” when you are 1.5 meters away from people.', {
    ja: '—ルール2：人から1.5メートル離れたところで「こんにちは」と言う。',
    lit: 'Rule 2:=ルール2 / say “hello”=「こんにちは」と言いなさい / when you are 1.5 meters away=あなたが1.5メートル離れているとき / from people.=人から',
  }),
  wr('The success of these simple rules confirm research on the impact of politeness and respect on an organization’s performance.', {
    ja: 'これらの簡単なルールがうまくいったことは、礼儀正しさと敬意が組織の成果にあたえる影響についての研究を裏づけています。',
    lit: 'The success=成功は / of these simple rules=これらの簡単なルールの / confirm=裏づけています / research=研究を / on the impact=影響についての / of politeness and respect=礼儀正しさと敬意の / on an organization’s performance.=組織の成果への',
    st: '[S The success {前| of these simple rules}] [V confirm] [O research {前| on the impact {前| of {並列| politeness | and respect}} {前| on an organization’s performance}}].',
  }),
  wr('Explain in detail what rule or rules connected to politeness and respect you would like to introduce in your school or club in order to improve its atmosphere.', {
    ja: '学校や部活の雰囲気をよくするために、礼儀正しさと敬意に関するどんなルールを取り入れたいかを、くわしく説明しなさい。',
    lit: 'Explain=説明しなさい / in detail=くわしく / what rule or rules=どんなルールを / connected to politeness and respect=礼儀正しさと敬意に関する / you would like to introduce=あなたが取り入れたいか / in your school or club=あなたの学校や部活に / in order to improve=よくするために / its atmosphere.=その雰囲気を',
    st: '[V Explain] [M {前| in detail}] [O {疑問詞節| [O what {並列| rule | or rules} {過去分詞>rules| [V connected] [M {前| to {並列| politeness | and respect}}]}] [S you] [V would like to introduce] [M {前| in your {並列| school | or club}}] [M {to:副詞(目的)| [V in order to improve] [O its atmosphere]}]}].',
  }),
]
