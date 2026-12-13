// wt_3_tour_choice の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('What can we do to make the tour more memorable for the Australian students?', {
    ja: 'オーストラリアの生徒にとって観光をもっと思い出に残るものにするには、私たちは何ができますか。',
    lit: 'What can we do=私たちは何ができますか / to make the tour=観光をするために / more memorable=もっと記憶に残るものに / for the Australian students?=オーストラリアの生徒にとって',
    st: '[O What] [V can] [S we] [V do] [M {to:副詞(目的)| [V to make] [O the tour] [C more memorable] [M {前| for the Australian students}]}]?',
  }),
  wr('Good question.', {
    ja: 'いい質問ですね。',
    lit: 'Good question.=いい質問ですね',
  }),
  wr('They will be glad if they can learn about the history of our city.', {
    ja: '私たちの市の歴史を学べたら、生徒たちは喜ぶでしょう。',
    lit: 'They will be glad=彼らは喜ぶでしょう / if they can learn=もし彼らが学べたら / about the history=歴史について / of our city.=私たちの市の',
    st: '[S They] [V will be] [C glad] [M {副詞節:条件| [接 if] [S they] [V can learn] [M {前| about the history {前| of our city}}]}].',
  }),
  wr('It is also important for them to see how local people live.', {
    ja: '地元の人たちがどのように暮らしているかを見ることも、生徒たちにとって大切です。',
    lit: 'It is also important=〜も大切です / for them=彼らにとって / to see=見ることは / how local people live.=地元の人たちがどのように暮らしているかを',
    st: '[仮S It] [V is] [M also] [C important] [真S {前:意味上の主語| for them} {to:名詞| [V to see] [O {疑問詞節| [M how] [S local people] [V live]}]}].',
  }),
  wr('You live in this city and know it well, so try to tell them about these things in English.', {
    ja: 'あなたたちはこの市に住んでいてよく知っているのだから、これらのことを英語で伝えてみましょう。',
    lit: 'You live=あなたたちは住んでいます / in this city=この市に / and know it well,=そしてそれをよく知っています / so try=だからやってみなさい / to tell them=彼らに伝えることを / about these things=これらのことについて / in English.=英語で',
    st: '[S You] [V live] [M {前| in this city}] [接 and] [V know] [O it] [M well], [接 so] [V try] [O {to:名詞| [V to tell] [O them] [M {前| about these things}] [M {前| in English}]}].',
  }),
  wr('Your English doesn’t need to be perfect.', {
    ja: '英語は完璧でなくてもかまいません。',
    lit: 'Your English=あなたたちの英語は / doesn’t need=必要はありません / to be perfect.=完璧である',
    st: '[S Your English] [V doesn’t need] [O {to:名詞| [V to be] [C perfect]}].',
  }),
  wr('City Bus Tour', { ja: '市内バスツアー', lit: 'City Bus Tour=市内バスツアー' }),
  wr('Visit the old temple and enjoy Japanese green tea!', {
    ja: '古いお寺を訪れ、日本の緑茶を味わいましょう。',
    lit: 'Visit=訪れましょう / the old temple=古いお寺を / and enjoy=そして味わいましょう / Japanese green tea!=日本の緑茶を',
    st: '[V Visit] [O the old temple] [接 and] [V enjoy] [O Japanese green tea]!',
  }),
  wr('Time : 9:30 a.m. – 11:30 a.m. / 1:30 p.m. – 3:30 p.m.', {
    ja: '時間：午前9時30分〜午前11時30分／午後1時30分〜午後3時30分',
    lit: 'Time=時間 / 9:30 a.m.=午前9時30分 / – 11:30 a.m.=〜午前11時30分 / / 1:30 p.m.=午後1時30分 / – 3:30 p.m.=〜午後3時30分',
  }),
  wr('Place : The bus leaves from City Hall.', {
    ja: '場所：バスは市役所から出発します。',
    lit: 'Place=場所 / The bus leaves=バスは出発します / from City Hall.=市役所から',
  }),
  wr('Enjoy Our Farm Tour!', {
    ja: '私たちの農場ツアーを楽しんでください。',
    lit: 'Enjoy=楽しんでください / Our Farm Tour!=私たちの農場ツアーを',
    st: '[V Enjoy] [O Our Farm Tour]!',
  }),
  wr('Pick fruit, and local farmers will show you how to make jam with it!', {
    ja: '果物を摘むと、地元の農家の人がその果物でジャムを作る方法を教えてくれます。',
    lit: 'Pick fruit,=果物を摘みなさい / and local farmers=そうすれば地元の農家の人が / will show=見せてくれます / you=あなたに / how to make jam=ジャムの作り方を / with it!=それを使った',
    st: '[V Pick] [O fruit], [接 and] [S local farmers] [V will show] [O1 you] [O2 {疑問詞to| [M how] [V to make] [O jam] [M {前| with it}]}]!',
  }),
  wr('Time : 10:00 a.m. – 11:50 a.m. / 2:00 p.m. – 3:50 p.m.', {
    ja: '時間：午前10時〜午前11時50分／午後2時〜午後3時50分',
    lit: 'Time=時間 / 10:00 a.m.=午前10時 / – 11:50 a.m.=〜午前11時50分 / / 2:00 p.m.=午後2時 / – 3:50 p.m.=〜午後3時50分',
  }),
  wr('Place : Nagano Fruit Farm', {
    ja: '場所：長野フルーツ農園',
    lit: 'Place=場所 / Nagano Fruit Farm=長野フルーツ農園',
  }),
  wr('A month ago, I traveled to a small town in Japan and went to see its shrine.', {
    ja: '1か月前、私は日本の小さな町を旅して、その町の神社を見に行きました。',
    lit: 'A month ago,=1か月前 / I traveled=私は旅をしました / to a small town=小さな町へ / in Japan=日本の / and went=そして行きました / to see its shrine.=その神社を見に',
    st: '[M A month ago], [S I] [V traveled] [M {前| to a small town {前| in Japan}}] [接 and] [V went] [M {to:副詞(目的)| [V to see] [O its shrine]}].',
  }),
  wr('The building stood among many green trees, and it was a beautiful sight.', {
    ja: '建物はたくさんの緑の木に囲まれて建っていて、美しい眺めでした。',
    lit: 'The building stood=建物は立っていました / among many green trees,=たくさんの緑の木の間に / and it was=そしてそれは〜でした / a beautiful sight.=美しい眺め',
    st: '[S The building] [V stood] [M {前| among many green trees}], [接 and] [S it] [V was] [C a beautiful sight].',
  }),
  wr('Walking around the shrine was a pleasant experience.', {
    ja: '神社のまわりを歩くのは、楽しい体験でした。',
    lit: 'Walking=歩くことは / around the shrine=神社のまわりを / was=〜でした / a pleasant experience.=楽しい体験',
    st: '[S {動名詞| [V Walking] [M {前| around the shrine}]}] [V was] [C a pleasant experience].',
  }),
  wr('However, the shrine’s information board was written only in Japanese, so I could not learn anything about its history.', {
    ja: 'しかし、神社の案内板は日本語だけで書かれていたので、その歴史について何もわかりませんでした。',
    lit: 'However,=しかし / the shrine’s information board=神社の案内板は / was written=書かれていました / only in Japanese,=日本語だけで / so I could not learn=だから私は知ることができませんでした / anything=何も / about its history.=その歴史について',
    st: '[M However], [S the shrine’s information board] [V was written] [M only {前| in Japanese}], [接 so] [S I] [V could not learn] [O anything {前| about its history}].',
  }),
  wr('I hope that the shrine will explain its history in more languages for visitors from abroad.', {
    ja: '神社が、外国から来た人のために、もっと多くの言語でその歴史を説明してくれることを願っています。',
    lit: 'I hope=私は願っています / that the shrine will explain=神社が説明してくれることを / its history=その歴史を / in more languages=もっと多くの言語で / for visitors=訪れる人のために / from abroad.=外国から',
    st: '[S I] [V hope] [O {that節| [接 that] [S the shrine] [V will explain] [O its history] [M {前| in more languages}] [M {前| for visitors {前| from abroad}}]}].',
  }),
  wr('When we know the history of a place, our visit there becomes a good memory.', {
    ja: 'その場所の歴史を知っていれば、そこを訪れたことがよい思い出になります。',
    lit: 'When we know=私たちが知っているとき / the history=歴史を / of a place,=その場所の / our visit there=そこへの私たちの訪問は / becomes=なります / a good memory.=よい思い出に',
    st: '[M {副詞節:条件| [接 When] [S we] [V know] [O the history {前| of a place}]}], [S our visit {形容詞>our visit| there}] [V becomes] [C a good memory].',
  }),
  wr('A report shows that more and more foreign tourists are coming to Japan.', {
    ja: 'ある報告によると、日本に来る外国人観光客はどんどん増えています。',
    lit: 'A report shows=ある報告は示しています / that more and more foreign tourists=ますます多くの外国人観光客が / are coming=来ていることを / to Japan.=日本に',
    st: '[S A report] [V shows] [O {that節| [接 that] [S more and more foreign tourists] [V are coming] [M {前| to Japan}]}].',
  }),
  wr('Most of them stay in big cities and visit the famous places there.', {
    ja: 'そのほとんどは大都市に泊まり、そこの有名な場所を訪れます。',
    lit: 'Most=ほとんどは / of them=彼らの / stay=泊まります / in big cities=大都市に / and visit=そして訪れます / the famous places there.=そこの有名な場所を',
    st: '[S Most {前| of them}] [V stay] [M {前| in big cities}] [接 and] [V visit] [O the famous places {形容詞>the famous places| there}].',
  }),
  wr('Our company, however, offers tours of small towns for foreign tourists.', {
    ja: 'しかし、私たちの会社は、外国人観光客向けに小さな町をめぐるツアーを売っています。',
    lit: 'Our company,=私たちの会社は / however,=しかし / offers=提供しています / tours=ツアーを / of small towns=小さな町の / for foreign tourists.=外国人観光客向けに',
    st: '[S Our company], [M however], [V offers] [O tours {前| of small towns}] [M {前| for foreign tourists}].',
  }),
  wr('What makes our tours special is the chance they give tourists to talk with people who live in the town.', {
    ja: '私たちのツアーの特長は、町に住んでいる人たちと話す機会を観光客に提供することです。',
    lit: 'What makes=〜にするものは / our tours=私たちのツアーを / special=特別なものに / is the chance=機会です / they give tourists=それらが観光客に与える / to talk=話す / with people=人たちと / who live=住んでいる / in the town.=町に',
    st: '[S {what節| [S What] [V makes] [O our tours] [C special]}] [V is] [C the chance {関係省略:目的格>the chance| [S they] [V give] [O tourists]} {to:形容詞>the chance| [V to talk] [M {前| with people {関係>people| [S who] [V live] [M {前| in the town}]}}]}].',
  }),
  wr('For example, at a local restaurant, tourists listen to Japanese folk songs sung by the people of the town.', {
    ja: 'たとえば、地元のレストランで、観光客は町の人たちが歌う日本の民謡を聞きます。',
    lit: 'For example,=たとえば / at a local restaurant,=地元のレストランで / tourists listen to=観光客は聞きます / Japanese folk songs=日本の民謡を / sung=歌われる / by the people=人たちによって / of the town.=町の',
    st: '[M {前| For example}], [M {前| at a local restaurant}], [S tourists] [V listen to] [O Japanese folk songs {過去分詞>Japanese folk songs| [V sung] [M {前| by the people {前| of the town}}]}].',
  }),
  wr('After that, the tourists often sing songs from their own countries, too.', {
    ja: 'そのあと、観光客も自分の国の歌を歌うことがよくあります。',
    lit: 'After that,=そのあと / the tourists often sing=観光客はよく歌います / songs=歌を / from their own countries, too.=自分の国の〜も',
    st: '[M {前| After that}], [S the tourists] [M often] [V sing] [O songs {前| from their own countries}], [M too].',
  }),
  wr('By singing together, the tourists and the local people learn about each other’s cultures.', {
    ja: 'いっしょに歌うことで、観光客と地元の人たちはおたがいの文化を知ります。',
    lit: 'By singing together,=いっしょに歌うことによって / the tourists and the local people=観光客と地元の人たちは / learn=知ります / about each other’s cultures.=おたがいの文化について',
    st: '[M {前| By {動名詞| [V singing] [M together]}}], [S {並列| the tourists | and the local people}] [V learn] [M {前| about each other’s cultures}].',
  }),
  wr('Tours like this are popular with foreign tourists.', {
    ja: 'このようなツアーは、外国人観光客に人気があります。',
    lit: 'Tours=ツアーは / like this=このような / are popular=人気があります / with foreign tourists.=外国人観光客に',
    st: '[S Tours {前| like this}] [V are] [C popular] [M {前| with foreign tourists}].',
  }),
  wr('We want foreign tourists to understand how local people live by talking with them.', {
    ja: '私たちは、外国人観光客に地元の人たちと話して、その暮らしぶりを知ってほしいと思っています。',
    lit: 'We want=私たちは望んでいます / foreign tourists=外国人観光客に / to understand=知ってもらうことを / how local people live=地元の人たちがどのように暮らしているかを / by talking with them.=その人たちと話すことによって',
    st: '[S We] [V want] [O foreign tourists] [C {to:補語| [V to understand] [O {疑問詞節| [M how] [S local people] [V live]}] [M {前| by {動名詞| [V talking] [M {前| with them}]}}]}].',
  }),
  wr('For this, we need guides who connect the tourists and the local people.', {
    ja: 'そのためには、観光客と地元の人たちをつなぐ案内人が必要です。',
    lit: 'For this,=そのためには / we need=私たちは必要としています / guides=案内人を / who connect=つなぐ / the tourists and the local people.=観光客と地元の人たちを',
    st: '[M {前| For this}], [S we] [V need] [O guides {関係>guides| [S who] [V connect] [O {並列| the tourists | and the local people}]}].',
  }),
  wr('This does not mean that our guides must speak foreign languages.', {
    ja: 'これは、案内人が外国語を話せなければならないという意味ではありません。',
    lit: 'This does not mean=これは意味しません / that our guides=私たちの案内人が / must speak=話さなければならないことを / foreign languages.=外国語を',
    st: '[S This] [V does not mean] [O {that節| [接 that] [S our guides] [V must speak] [O foreign languages]}].',
  }),
  wr('What matters most is that the guides understand what the tourists want to know and what the local people want to share.', {
    ja: 'いちばん大切なのは、観光客が知りたいことと地元の人たちが伝えたいことを、案内人がわかっていることです。',
    lit: 'What matters most=いちばん大切なことは / is that the guides understand=案内人がわかっていることです / what the tourists want=観光客が望むことを / to know=知ることを / and what the local people want=そして地元の人たちが望むことを / to share.=伝えることを',
    st: '[S {what節| [S What] [V matters] [M most]}] [V is] [C {that節| [接 that] [S the guides] [V understand] [O {並列| {what節| [O what] [S the tourists] [V want to know]} | and {what節| [O what] [S the local people] [V want to share]}}]}].',
  }),
  wr('We hope that foreign tourists will learn about life in small towns and make good memories by talking with local people.', {
    ja: '外国人観光客が、地元の人たちと話して小さな町の暮らしを知り、よい思い出を作ってくれることを願っています。',
    lit: 'We hope=私たちは願っています / that foreign tourists will learn=外国人観光客が知ってくれることを / about life=暮らしについて / in small towns=小さな町の / and make=そして作ってくれることを / good memories=よい思い出を / by talking=話すことによって / with local people.=地元の人たちと',
    st: '[S We] [V hope] [O {that節| [接 that] [S foreign tourists] [V will learn] [M {前| about life {前| in small towns}}] [接 and] [V make] [O good memories] [M {前| by {動名詞| [V talking] [M {前| with local people}]}}]}].',
  }),
  wr('Mr. Brown said that having the chance to learn about our city’s history and our lives was good for the Australian students.', {
    ja: 'ブラウン先生は、私たちの市の歴史や私たちの暮らしについて学ぶ機会を持つことが、オーストラリアの生徒にとってよいと言いました。',
    lit: 'Mr. Brown said=ブラウン先生は言いました / that having the chance=機会を持つことが / to learn=学ぶ / about our city’s history and our lives=私たちの市の歴史と私たちの暮らしについて / was good=よいと / for the Australian students.=オーストラリアの生徒にとって',
    st: '[S Mr. Brown] [V said] [O {that節| [接 that] [S {動名詞| [V having] [O the chance {to:形容詞>the chance| [V to learn] [M {前| about {並列| our city’s history | and our lives}}]}]}] [V was] [C good] [M {前| for the Australian students}]}].',
  }),
  wr('How do you like the two tours I found?', {
    ja: '私が見つけた2つのツアーはどうですか。',
    lit: 'How do you like=どう思いますか / the two tours=2つのツアーを / I found?=私が見つけた',
    st: '[M How] [V do] [S you] [V like] [O the two tours {関係省略:目的格>the two tours| [S I] [V found]}]?',
  }),
  wr('They both look good.', {
    ja: 'どちらもよさそうです。',
    lit: 'They both look=それらはどちらも見えます / good.=よさそうに',
    st: '[S They both] [V look] [C good].',
  }),
  wr('There may be no English sign at our city’s temple, so we need to practice English to explain the temple to the Australian students ourselves.', {
    ja: '私たちの市のお寺には英語の案内がないかもしれないので、自分たちでお寺のことをオーストラリアの生徒に説明できるように、英語を練習する必要があります。',
    lit: 'There may be=ないかもしれません / no English sign=英語の案内が / at our city’s temple,=私たちの市のお寺に / so we need=だから私たちは必要があります / to practice English=英語を練習する / to explain the temple=お寺のことを説明するために / to the Australian students=オーストラリアの生徒に / ourselves.=自分たちで',
    st: '[M There] [V may be] [S no English sign] [M {前| at our city’s temple}], [接 so] [S we] [V need] [O {to:名詞| [V to practice] [O English] [M {to:副詞(目的)| [V to explain] [O the temple] [M {前| to the Australian students}] [M ourselves]}]}].',
  }),
  wr('The jam experience at Nagano Fruit Farm also looks fun.', {
    ja: '長野フルーツ農園でのジャム作りの体験も楽しそうです。',
    lit: 'The jam experience=ジャムの体験も / at Nagano Fruit Farm=長野フルーツ農園での / also looks=見えます / fun.=楽しそうに',
    st: '[S The jam experience {前| at Nagano Fruit Farm}] [M also] [V looks] [C fun].',
  }),
  wr('Let’s think about what we can do for them.', {
    ja: '生徒たちのために、私たちに何ができるかを考えましょう。',
    lit: 'Let’s think=考えましょう / about what we can do=私たちが何をできるかについて / for them.=彼らのために',
    st: '[V Let’s think] [M {前| about {疑問詞節| [O what] [S we] [V can do] [M {前| for them}]}}].',
  }),
  wr('Which tour is better to join, the City Bus Tour or the Farm Tour?', {
    ja: '市内バスツアーと農場ツアーでは、どちらに参加するのがよいでしょうか。',
    lit: 'Which tour is better=どちらのツアーがよいですか / to join,=参加するには / the City Bus Tour or the Farm Tour?=市内バスツアーと農場ツアーの',
    st: '[S Which tour] [V is] [C better] [M {to:副詞(程度)| [V to join]}], [独 {並列| the City Bus Tour | or the Farm Tour}]?',
  }),
]
