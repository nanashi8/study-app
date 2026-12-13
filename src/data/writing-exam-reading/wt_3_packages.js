// wt_3_packages の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('How do you get your packages?', {
    ja: 'みなさんは、荷物をどうやって受け取っていますか。',
    lit: 'How do you get=あなたはどうやって受け取りますか / your packages?=あなたの荷物を',
    st: '[M How] [V do] [S you] [V get] [O your packages]?',
  }),
  wr('Most of us get packages at home.', {
    ja: '私たちのほとんどは、家で荷物を受け取ります。',
    lit: 'Most=ほとんどは / of us=私たちの / get packages=荷物を受け取ります / at home.=家で',
    st: '[S Most {前| of us}] [V get] [O packages] [M {前| at home}].',
  }),
  wr('When we are out, delivery drivers leave a delivery notice, and we use it to ask for re-delivery.', {
    ja: '家にいないときは、宅配ドライバーが不在連絡票を残していくので、私たちはそれを使って再配達を頼みます。',
    lit: 'When we are out,=私たちが出かけているとき / delivery drivers leave=宅配ドライバーは残します / a delivery notice,=不在連絡票を / and we use it=そして私たちはそれを使います / to ask for=頼むために / re-delivery.=再配達を',
    st: '[M {副詞節:時| [接 When] [S we] [V are] [M out]}], [S delivery drivers] [V leave] [O a delivery notice], [接 and] [S we] [V use] [O it] [M {to:副詞(目的)| [V to ask for] [O re-delivery]}].',
  }),
  wr('I hear that a lot of people use this re-delivery system.', {
    ja: 'この再配達のしくみを使う人がたくさんいると聞きます。',
    lit: 'I hear=私は聞いています / that a lot of people=たくさんの人が / use=使っていると / this re-delivery system.=この再配達のしくみを',
    st: '[S I] [V hear] [O {that節| [接 that] [S a lot of people] [V use] [O this re-delivery system]}].',
  }),
  wr('Because of so many re-deliveries, delivery drivers have become busier.', {
    ja: '再配達がとても多いせいで、宅配ドライバーは前より忙しくなっています。',
    lit: 'Because of so many re-deliveries,=とても多くの再配達のせいで / delivery drivers=宅配ドライバーは / have become busier.=もっと忙しくなっています',
    st: '[M {前| Because of so many re-deliveries}], [S delivery drivers] [V have become] [C busier].',
  }),
  wr('What can we do about this problem?', {
    ja: 'この問題について、私たちに何ができるでしょうか。',
    lit: 'What can we do=私たちは何ができるでしょうか / about this problem?=この問題について',
    st: '[O What] [V can] [S we] [V do] [M {前| about this problem}]?',
  }),
  wr('In my opinion, asking for re-delivery is not a good idea.', {
    ja: '私の考えでは、再配達を頼むのはよくないことです。',
    lit: 'In my opinion,=私の考えでは / asking for re-delivery=再配達を頼むことは / is not a good idea.=よい考えではありません',
    st: '[M {前| In my opinion}], [S {動名詞| [V asking for] [O re-delivery]}] [V is not] [C a good idea].',
  }),
  wr('I hope to be someone who makes delivery drivers’ work easier.', {
    ja: '私は、宅配ドライバーの仕事を楽にする人になりたいです。',
    lit: 'I hope=私は望んでいます / to be someone=人になることを / who makes=する / delivery drivers’ work=宅配ドライバーの仕事を / easier.=もっと楽に',
    st: '[S I] [V hope] [O {to:名詞| [V to be] [C someone {関係>someone| [S who] [V makes] [O delivery drivers’ work] [C easier]}]}].',
  }),
  wr('（Kumi, Tokyo, Junior high school student）', {
    ja: '（久美、東京、中学生）',
    lit: 'Kumi,=久美 / Tokyo,=東京 / Junior high school student=中学生',
  }),
  wr('What is the problem Kumi writes about in her newspaper letter?', {
    ja: '久美さんが投書で書いている問題は何ですか。',
    lit: 'What is the problem=問題は何ですか / Kumi writes about=久美さんが書いている / in her newspaper letter?=彼女の投書で',
    st: '[C What] [V is] [S the problem {関係省略:目的格>the problem| [S Kumi] [V writes about] [M {前| in her newspaper letter}]}]?',
  }),
  wr('She says that so many re-deliveries are making delivery drivers’ work harder.', {
    ja: '再配達がとても多いせいで、宅配ドライバーの仕事がたいへんになっていると書いています。',
    lit: 'She says=彼女は言っています / that so many re-deliveries=とても多くの再配達が / are making=している / delivery drivers’ work=宅配ドライバーの仕事を / harder.=もっとたいへんに',
    st: '[S She] [V says] [O {that節| [接 that] [S so many re-deliveries] [V are making] [O delivery drivers’ work] [C harder]}].',
  }),
  wr('Yes.', { ja: 'そのとおりです。', lit: 'Yes.=そのとおりです' }),
  wr('In this class, let’s think about what we can do.', {
    ja: 'この授業で、私たちに何ができるかを考えましょう。',
    lit: 'In this class,=この授業で / let’s think=考えましょう / about what we can do.=私たちが何をできるかについて',
    st: '[M {前| In this class}], [V let’s think] [M {前| about {疑問詞節| [O what] [S we] [V can do]}}].',
  }),
  wr('Twice every year, the Japanese government looks at the rate of re-deliveries.', {
    ja: '日本の政府は、毎年2回、再配達の割合を調べています。',
    lit: 'Twice every year,=毎年2回 / the Japanese government=日本の政府は / looks at=調べています / the rate=割合を / of re-deliveries.=再配達の',
    st: '[M Twice every year], [S the Japanese government] [V looks at] [O the rate {前| of re-deliveries}].',
  }),
  wr('When re-deliveries increase, delivery drivers have to work more.', {
    ja: '再配達が増えると、宅配ドライバーはもっと働かなければなりません。',
    lit: 'When re-deliveries increase,=再配達が増えるとき / delivery drivers=宅配ドライバーは / have to work more.=もっと働かなければなりません',
    st: '[M {副詞節:時| [接 When] [S re-deliveries] [V increase]}], [S delivery drivers] [V have to work] [M more].',
  }),
  wr('The government’s goal is a rate of about 7.5%.', {
    ja: '政府の目標は、約7.5%の割合です。',
    lit: 'The government’s goal=政府の目標は / is a rate=割合です / of about 7.5%.=約7.5%の',
    st: '[S The government’s goal] [V is] [C a rate {前| of about 7.5%}].',
  }),
  wr('The rate went down once, but it is slowly going up again.', {
    ja: '割合は一度下がりましたが、また少しずつ上がってきています。',
    lit: 'The rate went down=割合は下がりました / once,=一度 / but it is slowly going up=しかしそれは少しずつ上がっています / again.=また',
    st: '[S The rate] [V went down] [M once], [接 but] [S it] [V is] [M slowly] [V going up] [M again].',
  }),
  wr('I think delivery drivers often visit the same customers again and again.', {
    ja: '宅配ドライバーは同じお客さんのところに何度も行っていると思います。',
    lit: 'I think=私は思います / delivery drivers often visit=宅配ドライバーはよく訪ねていると / the same customers=同じお客さんを / again and again.=何度も',
    st: '[S I] [V think] [O {that省略| [S delivery drivers] [M often] [V visit] [O the same customers] [M again and again]}].',
  }),
  wr('It wastes their time.', {
    ja: 'それはドライバーの時間をむだにしています。',
    lit: 'It wastes=それはむだにしています / their time.=彼らの時間を',
    st: '[S It] [V wastes] [O their time].',
  }),
  wr('What can we do to reach the goal?', {
    ja: '目標に届くために、私たちに何ができるでしょうか。',
    lit: 'What can we do=私たちは何ができるでしょうか / to reach=届くために / the goal?=目標に',
    st: '[O What] [V can] [S we] [V do] [M {to:副詞(目的)| [V to reach] [O the goal]}]?',
  }),
  wr('I don’t want to make trouble for delivery drivers, so I’ll be at home to get my packages.', {
    ja: '宅配ドライバーに迷惑をかけたくないので、家にいて荷物を受け取るようにします。',
    lit: 'I don’t want=私は望みません / to make trouble=迷惑をかけることを / for delivery drivers,=宅配ドライバーに / so I’ll be=だから私はいるつもりです / at home=家に / to get my packages.=自分の荷物を受け取るために',
    st: '[S I] [V don’t want] [O {to:名詞| [V to make] [O trouble] [M {前| for delivery drivers}]}], [接 so] [S I] [V ’ll be] [M {前| at home}] [M {to:副詞(目的)| [V to get] [O my packages]}].',
  }),
  wr('I see, but I can’t always be at home.', {
    ja: 'なるほど。でも、私はいつも家にいられるわけではありません。',
    lit: 'I see,=なるほど / but I can’t always be=でも私はいつもいられるわけではありません / at home.=家に',
    st: '[S I] [V see], [接 but] [S I] [V can’t] [M always] [V be] [M {前| at home}].',
  }),
  wr('How can I get my packages without asking for re-delivery?', {
    ja: '再配達を頼まずに荷物を受け取るには、どうすればいいでしょうか。',
    lit: 'How can I get=私はどうやって受け取れますか / my packages=自分の荷物を / without asking for re-delivery?=再配達を頼まずに',
    st: '[M How] [V can] [S I] [V get] [O my packages] [M {前| without {動名詞| [V asking for] [O re-delivery]}}]?',
  }),
  wr('Get Your Packages at Delivery Lockers for Free!', {
    ja: '宅配ロッカーで荷物を無料で受け取ろう！',
    lit: 'Get=受け取りましょう / Your Packages=あなたの荷物を / at Delivery Lockers=宅配ロッカーで / for Free!=無料で',
    st: '[V Get] [O Your Packages] [M {前| at Delivery Lockers}] [M {前| for Free}]!',
  }),
  wr('You can find delivery lockers in many places, such as stations, supermarkets, and drug stores.', {
    ja: '宅配ロッカーは、駅やスーパー、ドラッグストアなど、たくさんの場所にあります。',
    lit: 'You can find=あなたは見つけられます / delivery lockers=宅配ロッカーを / in many places,=たくさんの場所で / such as stations,=たとえば駅 / supermarkets,=スーパー / and drug stores.=そしてドラッグストアのような',
    st: '[S You] [V can find] [O delivery lockers] [M {前| in many places, {前| such as {並列| stations, | supermarkets, | and drug stores}}}].',
  }),
  wr('Delivery drivers put your packages in a locker.', {
    ja: '宅配ドライバーが、荷物をロッカーに入れます。',
    lit: 'Delivery drivers put=宅配ドライバーは入れます / your packages=あなたの荷物を / in a locker.=ロッカーに',
    st: '[S Delivery drivers] [V put] [O your packages] [M {前| in a locker}].',
  }),
  wr('If you choose a locker when you order something online, a password is sent to you.', {
    ja: 'インターネットで注文するときにロッカーを選ぶと、パスワードが送られてきます。',
    lit: 'If you choose=もしあなたが選べば / a locker=ロッカーを / when you order=あなたが注文するときに / something online,=何かをインターネットで / a password is sent=パスワードが送られます / to you.=あなたに',
    st: '[M {副詞節:条件| [接 If] [S you] [V choose] [O a locker] [M {副詞節:時| [接 when] [S you] [V order] [O something] [M online]}]}], [S a password] [V is sent] [M {前| to you}].',
  }),
  wr('Open the locker with it and pick up your packages within three days.', {
    ja: 'そのパスワードでロッカーを開けて、3日以内に荷物を取り出してください。',
    lit: 'Open=開けてください / the locker=ロッカーを / with it=それで / and pick up=そして取り出してください / your packages=あなたの荷物を / within three days.=3日以内に',
    st: '[V Open] [O the locker] [M {前| with it}] [接 and] [V pick up] [O your packages] [M {前| within three days}].',
  }),
  wr('Delivery drivers only need to visit the lockers, so I think their job will be easier.', {
    ja: '宅配ドライバーはロッカーに行くだけでいいので、仕事が楽になると思います。',
    lit: 'Delivery drivers only need=宅配ドライバーは必要なだけです / to visit=行くことが / the lockers,=ロッカーに / so I think=だから私は思います / their job will be easier.=彼らの仕事がもっと楽になると',
    st: '[S Delivery drivers] [M only] [V need] [O {to:名詞| [V to visit] [O the lockers]}], [接 so] [S I] [V think] [O {that省略| [S their job] [V will be] [C easier]}].',
  }),
  wr('Customers can pick the most convenient locker, and they can stop by at any time that suits them.', {
    ja: 'お客さんはいちばん便利なロッカーを選べるし、自分の都合のよいときに寄ることができます。',
    lit: 'Customers can pick=お客さんは選べます / the most convenient locker,=いちばん便利なロッカーを / and they can stop by=そして彼らは立ち寄れます / at any time=どんなときにでも / that suits them.=彼らの都合に合う',
    st: '[S Customers] [V can pick] [O the most convenient locker], [接 and] [S they] [V can stop by] [M {前| at any time {関係>any time| [S that] [V suits] [O them]}}].',
  }),
  wr('So the lockers are good for customers, too.', {
    ja: 'だから、ロッカーはお客さんにとってもよいものです。',
    lit: 'So the lockers are good=だからロッカーはよいです / for customers, too.=お客さんにとっても',
    st: '[接 So] [S the lockers] [V are] [C good] [M {前| for customers}], [M too].',
  }),
  wr('You’re right.', {
    ja: 'そのとおりですね。',
    lit: 'You’re right.=あなたの言うとおりです',
    st: '[S You] [V ’re] [C right].',
  }),
  wr('Ms. Lee, Chie and May want many people to use the lockers, because both drivers and customers can benefit from them.', {
    ja: 'リー先生、知恵とメイは、ドライバーにもお客さんにも役に立つので、たくさんの人にロッカーを使ってほしいと思っています。',
    lit: 'Ms. Lee,=リー先生 / Chie and May want=知恵とメイは望んでいます / many people=たくさんの人に / to use the lockers,=ロッカーを使ってもらうことを / because both drivers and customers=ドライバーとお客さんの両方が / can benefit=得をすることができるので / from them.=それらから',
    st: '[独 Ms. Lee], [S {並列| Chie | and May}] [V want] [O many people] [C {to:補語| [V to use] [O the lockers]}], [M {副詞節:理由| [接 because] [S {並列| both drivers | and customers}] [V can benefit] [M {前| from them}]}].',
  }),
  wr('I see.', { ja: 'なるほど。', lit: 'I see.=なるほど', st: '[S I] [V see].' }),
  wr('These lockers are very useful.', {
    ja: 'このロッカーはとても便利ですね。',
    lit: 'These lockers=このロッカーは / are very useful.=とても便利です',
    st: '[S These lockers] [V are] [C very useful].',
  }),
  wr('Do you want to try them?', {
    ja: '使ってみたいですか。',
    lit: 'Do you want=あなたは望みますか / to try them?=それらを試すことを',
    st: '[V Do] [S you] [V want] [O {to:名詞| [V to try] [O them]}]?',
  }),
  wr('Yes, but there are not enough lockers near us, so we need more.', {
    ja: 'はい。でも、近くにロッカーが足りないので、もっと必要です。',
    lit: 'Yes,=はい / but there are not=でもありません / enough lockers=十分なロッカーが / near us,=私たちの近くに / so we need more.=だから私たちはもっと必要です',
    st: '[独 Yes], [接 but] [M there] [V are not] [S enough lockers] [M {前| near us}], [接 so] [S we] [V need] [O more].',
  }),
  wr('Also, I want to know how much I pay to use the lockers, because this website doesn’t say.', {
    ja: 'それに、このウェブサイトには書いていないので、ロッカーを使うのにいくら払うのかを知りたいです。',
    lit: 'Also,=それに / I want=私は望んでいます / to know=知ることを / how much I pay=私がいくら払うのかを / to use the lockers,=ロッカーを使うのに / because this website doesn’t say.=このウェブサイトが言っていないので',
    st: '[M Also], [S I] [V want] [O {to:名詞| [V to know] [O {疑問詞節| [O how much] [S I] [V pay] [M {to:副詞(目的)| [V to use] [O the lockers]}]}]}], [M {副詞節:理由| [接 because] [S this website] [V doesn’t say]}].',
  }),
  wr('We learned about delivery lockers.', {
    ja: '私たちは宅配ロッカーについて調べました。',
    lit: 'We learned=私たちは学びました / about delivery lockers.=宅配ロッカーについて',
    st: '[S We] [V learned] [M {前| about delivery lockers}].',
  }),
  wr('They are good for both delivery drivers and customers.', {
    ja: 'ロッカーは、宅配ドライバーにもお客さんにもよいものです。',
    lit: 'They are good=それらはよいです / for both delivery drivers and customers.=宅配ドライバーとお客さんの両方にとって',
    st: '[S They] [V are] [C good] [M {前| for {並列| both delivery drivers | and customers}}].',
  }),
  wr('Thank you, Chie.', {
    ja: 'ありがとう、知恵さん。',
    lit: 'Thank you,=ありがとう / Chie.=知恵さん',
    st: '[V Thank] [O you], [独 Chie].',
  }),
  wr('Do you remember Kumi’s newspaper letter?', {
    ja: '久美さんの投書を覚えていますか。',
    lit: 'Do you remember=あなたたちは覚えていますか / Kumi’s newspaper letter?=久美さんの投書を',
    st: '[V Do] [S you] [V remember] [O Kumi’s newspaper letter]?',
  }),
  wr('One delivery driver read her idea and wrote a letter to her.', {
    ja: 'ある宅配ドライバーが彼女の考えを読んで、彼女に手紙を書きました。',
    lit: 'One delivery driver read=ある宅配ドライバーが読みました / her idea=彼女の考えを / and wrote=そして書きました / a letter=手紙を / to her.=彼女に',
    st: '[S One delivery driver] [V read] [O her idea] [接 and] [V wrote] [O a letter] [M {前| to her}].',
  }),
  wr('He said, “It is hard to work when I don’t know about the re-delivery.”', {
    ja: '彼は「再配達のことがわからないと、仕事がたいへんです」と書いていました。',
    lit: 'He said,=彼は言いました / “It is hard=「たいへんです / to work=働くことは / when I don’t know=私が知らないとき / about the re-delivery.”=再配達について」と',
    st: '[S He] [V said], [O {引用| “[仮S It] [V is] [C hard] [真S {to:名詞| [V to work]}] [M {副詞節:時| [接 when] [S I] [V don’t know] [M {前| about the re-delivery}]}].”}]',
  }),
  wr('If we could tell him when we will be at home, he could bring our packages easily.', {
    ja: 'いつ家にいるかを伝えられれば、彼は楽に荷物を届けられるでしょう。',
    lit: 'If we could tell=もし私たちが伝えられれば / him=彼に / when we will be=私たちがいつ〜にいるかを / at home,=家に / he could bring=彼は届けられるでしょう / our packages=私たちの荷物を / easily.=楽に',
    st: '[M {副詞節:条件| [接 If] [S we] [V could tell] [O1 him] [O2 {疑問詞節| [M when] [S we] [V will be] [M {前| at home}]}]}], [S he] [V could bring] [O our packages] [M easily].',
  }),
  wr('Without that information, he must go back to the same house again and again, and the rate will stay high.', {
    ja: 'その情報がなければ、彼は同じ家に何度も行かなければならず、割合は高いままでしょう。',
    lit: 'Without that information,=その情報がなければ / he must go back=彼は戻らなければなりません / to the same house=同じ家に / again and again,=何度も / and the rate=そして割合は / will stay high.=高いままでしょう',
    st: '[M {前| Without that information}], [S he] [V must go back] [M {前| to the same house}] [M again and again], [接 and] [S the rate] [V will stay] [C high].',
  }),
  wr('So we should tell our re-delivery plan to delivery drivers.', {
    ja: 'だから、私たちは再配達の予定を宅配ドライバーに伝えるべきです。',
    lit: 'So we should tell=だから私たちは伝えるべきです / our re-delivery plan=私たちの再配達の予定を / to delivery drivers.=宅配ドライバーに',
    st: '[接 So] [S we] [V should tell] [O our re-delivery plan] [M {前| to delivery drivers}].',
  }),
  wr('I didn’t do that before.', {
    ja: '私は前はそうしていませんでした。',
    lit: 'I didn’t do=私はしていませんでした / that=それを / before.=前は',
    st: '[S I] [V didn’t do] [O that] [M before].',
  }),
  wr('Now I know what I should do for delivery drivers.', {
    ja: '今は、宅配ドライバーのために何をすべきかがわかっています。',
    lit: 'Now I know=今は私はわかっています / what I should do=私が何をすべきかが / for delivery drivers.=宅配ドライバーのために',
    st: '[M Now] [S I] [V know] [O {疑問詞節| [O what] [S I] [V should do] [M {前| for delivery drivers}]}].',
  }),
  wr('Now I know several ways to receive packages, and I’ll pick the one that fits each time.', {
    ja: '今は荷物を受け取る方法をいくつか知っているので、そのたびに合う方法を選びます。',
    lit: 'Now I know=今は私は知っています / several ways=いくつかの方法を / to receive=受け取る / packages,=荷物を / and I’ll pick=そして私は選びます / the one=もの（方法）を / that fits=合う / each time.=そのたびに',
    st: '[M Now] [S I] [V know] [O several ways {to:形容詞>several ways| [V to receive] [O packages]}], [接 and] [S I] [V ’ll pick] [O the one {関係>the one| [S that] [V fits]}] [M each time].',
  }),
  wr('We learned a lot of things about using the re-delivery system through these classes.', {
    ja: 'これらの授業を通して、私たちは再配達のしくみの使い方について多くのことを学びました。',
    lit: 'We learned=私たちは学びました / a lot of things=多くのことを / about using=使うことについて / the re-delivery system=再配達のしくみを / through these classes.=これらの授業を通して',
    st: '[S We] [V learned] [O a lot of things {前| about {動名詞| [V using] [O the re-delivery system]}}] [M {前| through these classes}].',
  }),
]
