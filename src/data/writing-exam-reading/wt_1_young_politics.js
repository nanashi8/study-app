// wt_1_young_politics の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Read the following carefully.', {
    ja: '次のものをよく読みなさい。',
    lit: 'Read=読みなさい / the following=次のものを / carefully.=注意して',
    st: '[V Read] [O the following] [M carefully].',
  }),
  wr('Write your answer in English in 120-150 words.', {
    ja: '答えを英語で、120〜150語で書きなさい。',
    lit: 'Write=書きなさい / your answer=あなたの答えを / in English=英語で / in 120-150 words.=120〜150語で',
    st: '[V Write] [O your answer] [M {前| in English}] [M {前| in 120-150 words}].',
  }),
  wr('Politics refers to activities that involve decision-making in groups, including communities, schools, companies, governments, and so on.', {
    ja: '政治とは、地域・学校・会社・政府などの集団で物事を決める活動のことです。',
    lit: 'Politics refers to=政治は指します / activities=活動を / that involve=ふくむ / decision-making=物事を決めることを / in groups,=集団での / including=〜をふくめて / communities, schools, companies, governments, and so on.=地域、学校、会社、政府など',
    st: '[S Politics] [V refers to] [O activities {関係>activities| [S that] [V involve] [O decision-making {前| in groups, {前| including {並列| communities, | schools, | companies, | governments, | and so on}}}]}].',
  }),
  wr('Therefore, politics is closely related to our lives.', {
    ja: 'だから、政治は私たちの暮らしと深く関わっています。',
    lit: 'Therefore,=だから / politics is closely related=政治は深く関わっています / to our lives.=私たちの暮らしと',
    st: '[M Therefore], [S politics] [V is] [M closely] [V related] [M {前| to our lives}].',
  }),
  wr('However, it is said that many young people in Japan are not interested in politics.', {
    ja: 'しかし、日本の若者の多くは政治に関心がないと言われています。',
    lit: 'However,=しかし / it is said=言われています / that many young people=多くの若者が / in Japan=日本の / are not interested=関心がないと / in politics.=政治に',
    st: '[M However], [仮S it] [V is said] [真S {that節| [接 that] [S many young people {前| in Japan}] [V are not] [C interested] [M {前| in politics}]}].',
  }),
  wr('Some think politics is boring and heavy; some believe it is essential, but they lack trust in the government.', {
    ja: '政治は退屈で重いと思う人もいれば、大切だと信じてはいても政府を信頼していない人もいます。',
    lit: 'Some think=〜と思う人もいます / politics is boring and heavy;=政治が退屈で重いと / some believe=〜と信じる人もいます / it is essential,=それが欠かせないと / but they lack=しかし彼らは欠いています / trust=信頼を / in the government.=政府への',
    st: '[S Some] [V think] [O {that省略| [S politics] [V is] [C {並列| boring | and heavy}]}]; [S some] [V believe] [O {that省略| [S it] [V is] [C essential]}], [接 but] [S they] [V lack] [O trust {前| in the government}].',
  }),
  wr('Many young people stay pessimistic and passive when it comes to political topics.', {
    ja: '政治の話題になると、多くの若者は悲観的で受け身のままです。',
    lit: 'Many young people stay=多くの若者は〜のままです / pessimistic and passive=悲観的で受け身 / when it comes to=〜のことになると / political topics.=政治の話題',
    st: '[S Many young people] [V stay] [C {並列| pessimistic | and passive}] [M {副詞節:時| [接 when] [S it] [V comes] [M {前| to political topics}]}].',
  }),
  wr('There are many reasons why young people tend to be reluctant and indifferent about politics.', {
    ja: '若者が政治に対して気が進まず、無関心になりがちな理由はたくさんあります。',
    lit: 'There are=あります / many reasons=たくさんの理由が / why young people tend=若者が〜しがちな / to be reluctant and indifferent=気が進まず無関心である / about politics.=政治について',
    st: '[M There] [V are] [S many reasons {関係>many reasons| [M why] [S young people] [V tend] [O {to:名詞| [V to be] [C {並列| reluctant | and indifferent}] [M {前| about politics}]}]}].',
  }),
  wr('What is one major reason for this, and what can be done to improve this situation?', {
    ja: 'その大きな理由の1つは何ですか。また、この状況をよくするために何ができますか。',
    lit: 'What is one major reason=大きな理由の1つは何ですか / for this,=このことの / and what can be done=そして何ができますか / to improve=よくするために / this situation?=この状況を',
    st: '[C What] [V is] [S one major reason {前| for this}], [接 and] [S what] [V can be done] [M {to:副詞(目的)| [V to improve] [O this situation]}]?',
  }),
  wr('In one or two short paragraphs, please include the following:', {
    ja: '1つか2つの短い段落で、次のことを入れてください。',
    lit: 'In one or two short paragraphs,=1つか2つの短い段落で / please include=入れてください / the following:=次のことを',
    st: '[M {前| In {並列| one | or two} short paragraphs}], [M please] [V include] [O the following]:',
  }),
  wr('(1) ONE major reason that you think young Japanese people tend not to be interested in politics.', {
    ja: '（1）日本の若者が政治に関心を持たない傾向がある、とあなたが考える大きな理由を1つ。',
    lit: '1=（1） / ONE major reason=大きな理由を1つ / that you think=あなたが考える / young Japanese people tend=日本の若者が〜する傾向があると / not to be interested=関心を持たない / in politics.=政治に',
  }),
  wr('(2) Based on your answer to (1), what can be done to attract more young people to participate in politics?', {
    ja: '（2）（1）の答えをふまえて、もっと多くの若者が政治に参加するように引きつけるには、何ができますか。',
    lit: '2=（2） / Based on your answer=あなたの答えをもとにして / to (1),=（1）への / what can be done=何ができますか / to attract=引きつけるために / more young people=もっと多くの若者を / to participate=参加するように / in politics?=政治に',
    st: '[独 (2)] [M {過去分詞>前の内容| [V Based] [M {前| on your answer {前| to (1)}}]}], [S what] [V can be done] [M {to:副詞(目的)| [V to attract] [O more young people] [C {to:補語| [V to participate] [M {前| in politics}]}]}]?',
  }),
  wr('Make sure to use details or examples to explain your opinions clearly.', {
    ja: '自分の意見をはっきり説明するために、くわしいことや例を必ず使いなさい。',
    lit: 'Make sure=必ず〜しなさい / to use=使うように / details or examples=くわしいことや例を / to explain=説明するために / your opinions=あなたの意見を / clearly.=はっきり',
    st: '[V Make] [C sure] [M {to:副詞(形容詞)| [V to use] [O {並列| details | or examples}] [M {to:副詞(目的)| [V to explain] [O your opinions] [M clearly]}]}].',
  }),
]
