// wt_4_festival_ad の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Have you ever heard of the Shirone Giant Kite Battle?', {
    ja: '白根大凧合戦を聞いたことがありますか。',
    lit: 'Have you ever heard=あなたは今までに聞いたことがありますか / of the Shirone Giant Kite Battle?=白根大凧合戦について',
    st: '[V Have] [S you] [M ever] [V heard] [M {前| of the Shirone Giant Kite Battle}]?',
  }),
  wr('It is a festival that people in the Shirone area of Niigata City have loved for many years.', {
    ja: 'それは、新潟市の白根地区の人たちが長い間大切にしてきたお祭りです。',
    lit: 'It is a festival=それはお祭りです / that people=人たちが / in the Shirone area=白根地区の / of Niigata City=新潟市の / have loved=大切にしてきた / for many years.=長い間',
    st: '[S It] [V is] [C a festival {関係>a festival| [O that] [S people {前| in the Shirone area {前| of Niigata City}}] [V have loved] [M {前| for many years}]}].',
  }),
  wr('It means a lot to me, and I want it to continue for a long time.', {
    ja: '私にとってとても大切なお祭りなので、ずっと続いてほしいと思っています。',
    lit: 'It means a lot=それは大きな意味を持ちます / to me,=私にとって / and I want=そして私は望んでいます / it to continue=それが続くことを / for a long time.=長い間',
    st: '[S It] [V means] [O a lot] [M {前| to me}], [接 and] [S I] [V want] [O it] [C {to:補語| [V to continue] [M {前| for a long time}]}].',
  }),
  wr('Let me tell you about it.', {
    ja: 'そのお祭りについてお話しします。',
    lit: 'Let me=私にさせてください / tell you=あなたに話すことを / about it.=それについて',
    st: '[V Let] [O me] [C {原形| [V tell] [O you] [M {前| about it}]}].',
  }),
  wr('Two teams stand on opposite banks of a river, and each team flies its own kite.', {
    ja: '2つのチームが川の両岸に立ち、それぞれのチームが自分たちの凧をあげます。',
    lit: 'Two teams stand=2つのチームが立ちます / on opposite banks=反対側の岸に / of a river,=川の / and each team flies=そしてそれぞれのチームがあげます / its own kite.=自分たちの凧を',
    st: '[S Two teams] [V stand] [M {前| on opposite banks {前| of a river}}], [接 and] [S each team] [V flies] [O its own kite].',
  }),
  wr('Flying a huge kite together with your team is really exciting.', {
    ja: 'チームの仲間といっしょに大きな凧をあげるのは、とてもわくわくします。',
    lit: 'Flying=あげることは / a huge kite=大きな凧を / together with your team=チームの仲間といっしょに / is really exciting.=とてもわくわくします',
    st: '[S {動名詞| [V Flying] [O a huge kite] [M together] [M {前| with your team}]}] [V is] [C really exciting].',
  }),
  wr('The teams make their kites tangle and fall into the river.', {
    ja: 'チームは凧を絡ませて、川に落とします。',
    lit: 'The teams make=チームはさせます / their kites=自分たちの凧を / tangle=絡ませて / and fall=そして落ちさせます / into the river.=川の中へ',
    st: '[S The teams] [V make] [O their kites] [C {原形| [V tangle] [接 and] [V fall] [M {前| into the river}]}].',
  }),
  wr('Then they pull the ropes as in a game of tug-of-war.', {
    ja: 'それから、綱引きのようにロープを引っぱります。',
    lit: 'Then they pull=それから彼らは引っぱります / the ropes=ロープを / as in a game=試合のように / of tug-of-war.=綱引きの',
    st: '[M Then] [S they] [V pull] [O the ropes] [M {前| as in a game {前| of tug-of-war}}].',
  }),
  wr('A team wins when the other team’s rope is cut.', {
    ja: '相手のチームのロープが切れたら、そのチームの勝ちです。',
    lit: 'A team wins=チームが勝ちます / when the other team’s rope=相手のチームのロープが / is cut.=切られたとき',
    st: '[S A team] [V wins] [M {副詞節:時| [接 when] [S the other team’s rope] [V is cut]}].',
  }),
  wr('All the kites at this festival are made by hand.', {
    ja: 'このお祭りの凧は、すべて手作りです。',
    lit: 'All the kites=すべての凧は / at this festival=このお祭りの / are made=作られます / by hand.=手で',
    st: '[S All the kites {前| at this festival}] [V are made] [M {前| by hand}].',
  }),
  wr('Each big kite measures about five meters across and seven meters from top to bottom, so it takes a lot of work to build one.', {
    ja: '大きな凧はどれも幅が約5メートル、高さが7メートルあるので、1つ作るのはたいへんな作業です。',
    lit: 'Each big kite measures=それぞれの大きな凧は大きさがあります / about five meters across=横に約5メートル / and seven meters=そして7メートル / from top to bottom,=上から下まで / so it takes=だからかかります / a lot of work=たくさんの作業が / to build one.=1つ作るのに',
    st: '[S Each big kite] [V measures] [O about five meters] [M across] [接 and] [O seven meters] [M {前| from top}] [M {前| to bottom}], [接 so] [仮S it] [V takes] [O a lot of work] [真S {to:名詞| [V to build] [O one]}].',
  }),
  wr('People spend a lot of time getting ready for the festival, which lasts five days.', {
    ja: '人々は、5日間続くお祭りの準備に長い時間をかけます。',
    lit: 'People spend=人々は使います / a lot of time=長い時間を / getting ready=準備することに / for the festival,=お祭りの / which lasts=それは続きます / five days.=5日間',
    st: '[S People] [V spend] [O a lot of time] [M {動名詞| [V getting] [C ready] [M {前| for the festival}]}], [M {関係,>the festival| [S which] [V lasts] [M five days]}].',
  }),
  wr('I really enjoy flying kites with my friends at the festival.', {
    ja: '私はお祭りで友達といっしょに凧をあげるのが本当に楽しいです。',
    lit: 'I really enjoy=私は本当に楽しみます / flying kites=凧をあげることを / with my friends=友達といっしょに / at the festival.=お祭りで',
    st: '[S I] [M really] [V enjoy] [O {動名詞| [V flying] [O kites] [M {前| with my friends}] [M {前| at the festival}]}].',
  }),
  wr('Visitors can also fly the kites and pull the ropes with us.', {
    ja: '見に来た人も、私たちといっしょに凧をあげたりロープを引いたりできます。',
    lit: 'Visitors can also fly=訪れた人もあげることができます / the kites=凧を / and pull=そして引くことが / the ropes=ロープを / with us.=私たちといっしょに',
    st: '[S Visitors] [V can] [M also] [V fly] [O the kites] [接 and] [V pull] [O the ropes] [M {前| with us}].',
  }),
  wr('I believe that the festival can make all of us one big team.', {
    ja: 'お祭りは私たちみんなを1つの大きなチームにしてくれると思います。',
    lit: 'I believe=私は信じています / that the festival can make=お祭りがすることができると / all of us=私たちみんなを / one big team.=1つの大きなチームに',
    st: '[S I] [V believe] [O {that節| [接 that] [S the festival] [V can make] [O all {前| of us}] [C one big team]}].',
  }),
  wr('I want to introduce our festival to many people.', {
    ja: '私たちのお祭りを多くの人に紹介したいです。',
    lit: 'I want=私は望んでいます / to introduce=紹介することを / our festival=私たちのお祭りを / to many people.=多くの人に',
    st: '[S I] [V want] [O {to:名詞| [V to introduce] [O our festival] [M {前| to many people}]}].',
  }),
  wr('I have two ideas to do so – drawing paper posters or making festival videos.', {
    ja: 'そのためのアイデアが2つあります。紙のポスターを描くことと、お祭りの動画を作ることです。',
    lit: 'I have=私は持っています / two ideas=2つのアイデアを / to do so=そうするための / – drawing=描くこと / paper posters=紙のポスターを / or making=または作ること / festival videos.=お祭りの動画を',
    st: '[S I] [V have] [O two ideas {to:形容詞>two ideas| [V to do] [M so]} – {同格>two ideas| {並列| {動名詞| [V drawing] [O paper posters]} | or {動名詞| [V making] [O festival videos]}}}].',
  }),
  wr('I don’t know which idea is better.', {
    ja: 'どちらのアイデアがよいのか、わかりません。',
    lit: 'I don’t know=私はわかりません / which idea is better.=どちらのアイデアがよいのかが',
    st: '[S I] [V don’t know] [O {疑問詞節| [S which idea] [V is] [C better]}].',
  }),
  wr('Can you tell me your opinion?', {
    ja: 'あなたの意見を教えてくれませんか。',
    lit: 'Can you tell=教えてくれませんか / me=私に / your opinion?=あなたの意見を',
    st: '[V Can] [S you] [V tell] [O1 me] [O2 your opinion]?',
  }),
]
