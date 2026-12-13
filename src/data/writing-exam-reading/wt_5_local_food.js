// wt_5_local_food の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Hello, everyone.', {
    ja: 'みなさん、こんにちは。',
    lit: 'Hello,=こんにちは / everyone.=みなさん',
  }),
  wr('Do you ever think about the food on your table?', {
    ja: 'みなさんは、食卓に並ぶ食べ物について考えることがありますか。',
    lit: 'Do you ever think=あなたは考えることがありますか / about the food=食べ物について / on your table?=あなたの食卓の上の',
    st: '[V Do] [S you] [M ever] [V think] [M {前| about the food {前| on your table}}]?',
  }),
  wr('Where was it grown, and how did it get to you?', {
    ja: 'それはどこで育てられ、どうやってみなさんのところに届いたのでしょうか。',
    lit: 'Where was it grown,=それはどこで育てられたのか / and how did it get=そしてそれはどうやって届いたのか / to you?=あなたのところに',
    st: '[M Where] [V was] [S it] [V grown], [接 and] [M how] [V did] [S it] [V get] [M {前| to you}]?',
  }),
  wr('I believe that food is closely connected to the environment.', {
    ja: '私は、食べ物と環境は深くつながっていると考えています。',
    lit: 'I believe=私は考えています / that food is closely connected=食べ物が深くつながっていると / to the environment.=環境と',
    st: '[S I] [V believe] [O {that節| [接 that] [S food] [V is] [M closely] [V connected] [M {前| to the environment}]}].',
  }),
  wr('Please look at Graph 1.', {
    ja: 'グラフ1を見てください。',
    lit: 'Please look at=見てください / Graph 1.=グラフ1を',
    st: '[M Please] [V look at] [O Graph 1].',
  }),
  wr('Only 37% of the food we eat is produced in Japan.', {
    ja: '私たちが食べる食べ物のうち、日本で作られているのは37%だけです。',
    lit: 'Only 37%=37%だけが / of the food=食べ物の / we eat=私たちが食べる / is produced=作られています / in Japan.=日本で',
    st: '[S Only 37% {前| of the food {関係省略:目的格>the food| [S we] [V eat]}}] [V is produced] [M {前| in Japan}].',
  }),
  wr('This means that more than 60% of our food comes from other countries.', {
    ja: 'これは、私たちの食べ物の60%より多くがほかの国から来ているということです。',
    lit: 'This means=これは意味します / that more than 60%=60%より多くが / of our food=私たちの食べ物の / comes=来ていることを / from other countries.=ほかの国から',
    st: '[S This] [V means] [O {that節| [接 that] [S {数量| more than 60%} {前| of our food}] [V comes] [M {前| from other countries}]}].',
  }),
  wr('I was surprised, but my breakfast this morning showed me that it is true.', {
    ja: '私は驚きましたが、けさの朝ごはんで、それが本当だとわかりました。',
    lit: 'I was surprised,=私は驚きました / but my breakfast=しかし私の朝ごはんが / this morning=けさの / showed=示しました / me=私に / that it is true.=それが本当だと',
    st: '[S I] [V was] [C surprised], [接 but] [S my breakfast] [M this morning] [V showed] [O1 me] [O2 {that節| [接 that] [S it] [V is] [C true]}].',
  }),
  wr('I had rice, grilled fish, and miso soup with tofu.', {
    ja: '私はごはんと焼き魚、豆腐の入ったみそ汁を食べました。',
    lit: 'I had=私は食べました / rice,=ごはんを / grilled fish,=焼き魚を / and miso soup=そしてみそ汁を / with tofu.=豆腐の入った',
    st: '[S I] [V had] [O {並列| rice, | grilled fish, | and miso soup {前| with tofu}}].',
  }),
  wr('The rice came from a Japanese farm, but the fish came from the sea near another country.', {
    ja: 'ごはんは日本の農家のものでしたが、魚はほかの国の近くの海でとれたものでした。',
    lit: 'The rice came=ごはんは来ました / from a Japanese farm,=日本の農家から / but the fish came=しかし魚は来ました / from the sea=海から / near another country.=ほかの国の近くの',
    st: '[S The rice] [V came] [M {前| from a Japanese farm}], [接 but] [S the fish] [V came] [M {前| from the sea {前| near another country}}].',
  }),
  wr('Miso and tofu are made from soybeans, and most of the soybeans were brought from abroad.', {
    ja: 'みそと豆腐は大豆から作られますが、その大豆のほとんどは外国から運ばれてきたものです。',
    lit: 'Miso and tofu=みそと豆腐は / are made=作られます / from soybeans,=大豆から / and most=そしてほとんどは / of the soybeans=その大豆の / were brought=運ばれてきました / from abroad.=外国から',
    st: '[S {並列| Miso | and tofu}] [V are made] [M {前| from soybeans}], [接 and] [S most {前| of the soybeans}] [V were brought] [M {前| from abroad}].',
  }),
  wr('My breakfast was traditional Japanese food, but it came from all over the world.', {
    ja: '私の朝ごはんは昔ながらの和食でしたが、世界中から来たものでした。',
    lit: 'My breakfast was=私の朝ごはんは〜でした / traditional Japanese food,=昔ながらの和食 / but it came=しかしそれは来ました / from all over the world.=世界中から',
    st: '[S My breakfast] [V was] [C traditional Japanese food], [接 but] [S it] [V came] [M {前| from all over the world}].',
  }),
  wr('Next, look at Graph 2.', {
    ja: '次に、グラフ2を見てください。',
    lit: 'Next,=次に / look at=見てください / Graph 2.=グラフ2を',
    st: '[M Next], [V look at] [O Graph 2].',
  }),
  wr('It shows food mileage.', {
    ja: 'これはフード・マイレージを示しています。',
    lit: 'It shows=これは示しています / food mileage.=フード・マイレージを',
    st: '[S It] [V shows] [O food mileage].',
  }),
  wr('Food mileage is found by multiplying the weight of food by the distance it travels, so it tells us how much fuel is used to carry food.', {
    ja: 'フード・マイレージは、食べ物の重さに運ばれる距離をかけて求めるので、食べ物を運ぶのにどれだけの燃料が使われるかがわかります。',
    lit: 'Food mileage is found=フード・マイレージは求められます / by multiplying=かけることによって / the weight=重さを / of food=食べ物の / by the distance=距離で / it travels,=それが運ばれる / so it tells=だからそれは伝えます / us=私たちに / how much fuel is used=どれだけの燃料が使われるかを / to carry food.=食べ物を運ぶために',
    st: '[S Food mileage] [V is found] [M {前| by {動名詞| [V multiplying] [O the weight {前| of food}] [M {前| by the distance {関係省略:関係副詞>the distance| [S it] [V travels]}}]}}], [接 so] [S it] [V tells] [O1 us] [O2 {疑問詞節| [S how much fuel] [V is used] [M {to:副詞(目的)| [V to carry] [O food]}]}].',
  }),
  wr('Japan’s food mileage is much higher than the other countries’ in the graph, because Japan buys a lot of food from faraway countries.', {
    ja: '日本は遠くの国からたくさんの食べ物を買っているので、日本のフード・マイレージはグラフのほかの国よりずっと高くなっています。',
    lit: 'Japan’s food mileage=日本のフード・マイレージは / is much higher=ずっと高いです / than the other countries’=ほかの国のものより / in the graph,=グラフの / because Japan buys=日本が買っているので / a lot of food=たくさんの食べ物を / from faraway countries.=遠くの国から',
    st: '[S Japan’s food mileage] [V is] [C much higher] [M {前| than the other countries’ {前| in the graph}}], [M {副詞節:理由| [接 because] [S Japan] [V buys] [O a lot of food] [M {前| from faraway countries}]}].',
  }),
  wr('Burning a lot of fuel is bad for the environment.', {
    ja: 'たくさんの燃料を燃やすことは、環境によくありません。',
    lit: 'Burning=燃やすことは / a lot of fuel=たくさんの燃料を / is bad=よくありません / for the environment.=環境に',
    st: '[S {動名詞| [V Burning] [O a lot of fuel]}] [V is] [C bad] [M {前| for the environment}].',
  }),
  wr('When we buy locally produced food, less fuel is needed.', {
    ja: '地元でつくられた食べ物を買えば、必要な燃料は少なくなります。',
    lit: 'When we buy=私たちが買うとき / locally produced food,=地元でつくられた食べ物を / less fuel=より少ない燃料が / is needed.=必要とされます',
    st: '[M {副詞節:時| [接 When] [S we] [V buy] [O locally produced food]}], [S less fuel] [V is needed].',
  }),
  wr('I think that is one good way to protect the environment.', {
    ja: 'それは環境を守るよい方法の1つだと思います。',
    lit: 'I think=私は思います / that is=それは〜だと / one good way=よい方法の1つ / to protect=守るための / the environment.=環境を',
    st: '[S I] [V think] [O {that省略| [S that] [V is] [C one good way {to:形容詞>one good way| [V to protect] [O the environment]}]}].',
  }),
  wr('There is one more problem.', {
    ja: 'もう1つ問題があります。',
    lit: 'There is=あります / one more problem.=もう1つの問題が',
    st: '[M There] [V is] [S one more problem].',
  }),
  wr('Many people around the world are hungry, but Japan throws away more than six million tons of food every year.', {
    ja: '世界中で多くの人がおなかをすかせているのに、日本は毎年600万トンより多くの食べ物を捨てています。',
    lit: 'Many people=多くの人が / around the world=世界中の / are hungry,=おなかをすかせています / but Japan throws away=しかし日本は捨てています / more than six million tons=600万トンより多くの量を / of food=食べ物の / every year.=毎年',
    st: '[S Many people {前| around the world}] [V are] [C hungry], [接 but] [S Japan] [V throws away] [O {数量| more than six million tons} {前| of food}] [M every year].',
  }),
  wr('Graph 3 shows that almost half of the food waste comes from our homes.', {
    ja: 'グラフ3から、食べ物のごみのほぼ半分が家庭から出ていることがわかります。',
    lit: 'Graph 3 shows=グラフ3は示しています / that almost half=ほぼ半分が / of the food waste=食べ物のごみの / comes=出ていることを / from our homes.=私たちの家庭から',
    st: '[S Graph 3] [V shows] [O {that節| [接 that] [S almost half {前| of the food waste}] [V comes] [M {前| from our homes}]}].',
  }),
  wr('Last week, I found some food in our refrigerator that was too old to eat, and I had to throw it away.', {
    ja: '先週、冷蔵庫の中に古くなって食べられない食べ物を見つけて、捨てなければなりませんでした。',
    lit: 'Last week,=先週 / I found=私は見つけました / some food=いくらかの食べ物を / in our refrigerator=うちの冷蔵庫の中で / that was too old=古すぎる / to eat,=食べるには / and I had to throw=そして私は捨てなければなりませんでした / it away.=それを',
    st: '[M Last week], [S I] [V found] [O some food {前| in our refrigerator} {関係>some food| [S that] [V was] [C too old] [M {to:副詞(程度)| [V to eat]}]}], [接 and] [S I] [V had to throw] [O it] [V away].',
  }),
  wr('I felt very sorry.', {
    ja: 'とても申しわけない気持ちになりました。',
    lit: 'I felt=私は感じました / very sorry.=とても申しわけなく',
    st: '[S I] [V felt] [C very sorry].',
  }),
  wr('Let’s buy only the food we are going to eat.', {
    ja: '食べる分の食べ物だけを買うようにしましょう。',
    lit: 'Let’s buy=買いましょう / only the food=食べ物だけを / we are going to eat.=私たちが食べるつもりの',
    st: '[V Let’s buy] [O only the food {関係省略:目的格>the food| [S we] [V are going to eat]}].',
  }),
  wr('Food is very important in our lives.', {
    ja: '食べ物は私たちの生活の中でとても大切です。',
    lit: 'Food is=食べ物は〜です / very important=とても大切 / in our lives.=私たちの生活の中で',
    st: '[S Food] [V is] [C very important] [M {前| in our lives}].',
  }),
  wr('When we pay attention to what we eat each day, we may find ways to solve environmental problems.', {
    ja: '毎日何を食べているかに気をつければ、環境の問題を解決する方法が見つかるかもしれません。',
    lit: 'When we pay attention=私たちが注意を払うとき / to what we eat=私たちが食べるものに / each day,=毎日 / we may find=私たちは見つけるかもしれません / ways=方法を / to solve=解決する / environmental problems.=環境の問題を',
    st: '[M {副詞節:条件| [接 When] [S we] [V pay] [O attention] [M {前| to {what節| [O what] [S we] [V eat] [M each day]}}]}], [S we] [V may find] [O ways {to:形容詞>ways| [V to solve] [O environmental problems]}].',
  }),
  wr('What do you think?', {
    ja: 'みなさんはどう思いますか。',
    lit: 'What do you think?=あなたはどう思いますか',
    st: '[O What] [V do] [S you] [V think]?',
  }),
  wr('Thank you.', {
    ja: 'ありがとうございました。',
    lit: 'Thank you.=ありがとうございました',
    st: '[V Thank] [O you].',
  }),
  wr('[Graph 1] Japan’s Food Self-Sufficiency Rate', {
    ja: '［グラフ1］日本の食料自給率',
    lit: 'Graph 1=グラフ1 / Japan’s Food Self-Sufficiency Rate=日本の食料自給率',
  }),
  wr('Food Produced in Japan', {
    ja: '日本で作られた食べ物',
    lit: 'Food Produced=作られた食べ物 / in Japan=日本で',
  }),
  wr('Food Imported from Other Countries', {
    ja: 'ほかの国から輸入された食べ物',
    lit: 'Food Imported=輸入された食べ物 / from Other Countries=ほかの国から',
  }),
  wr('[Graph 2] Food Mileage (Food Mileage = Weight × Distance)', {
    ja: '［グラフ2］フード・マイレージ（フード・マイレージ＝重さ×距離）',
    lit: 'Graph 2=グラフ2 / Food Mileage=フード・マイレージ / Food Mileage=フード・マイレージ＝ / Weight=重さ× / Distance=距離',
  }),
  wr('Japan', { ja: '日本', lit: 'Japan=日本' }),
  wr('Korea', { ja: '韓国', lit: 'Korea=韓国' }),
  wr('the U.S.', { ja: 'アメリカ', lit: 'the U.S.=アメリカ' }),
  wr('the U.K.', { ja: 'イギリス', lit: 'the U.K.=イギリス' }),
  wr('Germany', { ja: 'ドイツ', lit: 'Germany=ドイツ' }),
  wr('France', { ja: 'フランス', lit: 'France=フランス' }),
  wr('[Graph 3] Food Waste in Japan', {
    ja: '［グラフ3］日本の食べ物のごみ',
    lit: 'Graph 3=グラフ3 / Food Waste=食べ物のごみ / in Japan=日本の',
  }),
  wr('Waste from Industry', { ja: '事業から出るごみ', lit: 'Waste=ごみ / from Industry=事業から出る' }),
  wr('Waste from Home', { ja: '家庭から出るごみ', lit: 'Waste=ごみ / from Home=家庭から出る' }),
  wr('Thank you, Tomomi.', {
    ja: 'ありがとう、知美さん。',
    lit: 'Thank you,=ありがとう / Tomomi.=知美さん',
    st: '[V Thank] [O you], [独 Tomomi].',
  }),
  wr('That was a great presentation.', {
    ja: 'すばらしい発表でした。',
    lit: 'That was=それは〜でした / a great presentation.=すばらしい発表',
    st: '[S That] [V was] [C a great presentation].',
  }),
  wr('You showed us how buying food from our area helps the environment.', {
    ja: 'あなたは、地域の食べ物を買うことがどのように環境を助けるかを教えてくれました。',
    lit: 'You showed=あなたは示しました / us=私たちに / how buying food=食べ物を買うことがどのように / from our area=私たちの地域の / helps=助けるかを / the environment.=環境を',
    st: '[S You] [V showed] [O1 us] [O2 {疑問詞節| [M how] [S {動名詞| [V buying] [O food {前| from our area}]}] [V helps] [O the environment]}].',
  }),
  wr('I think there are more good points.', {
    ja: '私は、ほかにもよい点があると思います。',
    lit: 'I think=私は思います / there are=あると / more good points.=もっと多くのよい点が',
    st: '[S I] [V think] [O {that省略| [M there] [V are] [S more good points]}].',
  }),
  wr('Last weekend, I went to a market near my house.', {
    ja: '先週末、私は家の近くの市場に行きました。',
    lit: 'Last weekend,=先週末 / I went=私は行きました / to a market=市場に / near my house.=私の家の近くの',
    st: '[M Last weekend], [S I] [V went] [M {前| to a market {前| near my house}}].',
  }),
  wr('Many vegetables grown in our town are sold there.', {
    ja: 'そこでは、私たちの町で育った野菜がたくさん売られています。',
    lit: 'Many vegetables=たくさんの野菜が / grown=育てられた / in our town=私たちの町で / are sold=売られています / there.=そこで',
    st: '[S Many vegetables {過去分詞>Many vegetables| [V grown] [M {前| in our town}]}] [V are sold] [M there].',
  }),
  wr('They are fresh, and we can buy them in season.', {
    ja: 'その野菜は新鮮で、旬のものを買うことができます。',
    lit: 'They are fresh,=それらは新鮮です / and we can buy=そして私たちは買えます / them=それらを / in season.=旬の時期に',
    st: '[S They] [V are] [C fresh], [接 and] [S we] [V can buy] [O them] [M {前| in season}].',
  }),
  wr('Some of the farmers come to the market to sell their vegetables themselves.', {
    ja: '農家の人の中には、自分で野菜を売りに市場に来る人もいます。',
    lit: 'Some=一部の人は / of the farmers=農家の人の / come=来ます / to the market=市場に / to sell=売るために / their vegetables=自分の野菜を / themselves.=自分で',
    st: '[S Some {前| of the farmers}] [V come] [M {前| to the market}] [M {to:副詞(目的)| [V to sell] [O their vegetables] [M themselves]}].',
  }),
  wr('I talked with one of them, and he showed me a good way to cook his vegetables.', {
    ja: 'そのうちの1人と話すと、彼は自分の野菜のよい料理のしかたを教えてくれました。',
    lit: 'I talked=私は話しました / with one=1人と / of them,=その人たちのうちの / and he showed=そして彼は示してくれました / me=私に / a good way=よい方法を / to cook=料理する / his vegetables.=彼の野菜を',
    st: '[S I] [V talked] [M {前| with one {前| of them}}], [接 and] [S he] [V showed] [O1 me] [O2 a good way {to:形容詞>a good way| [V to cook] [O his vegetables]}].',
  }),
  wr('We had those vegetables at dinner that night, and everyone in my family loved them.', {
    ja: 'その夜、夕食でその野菜を食べたら、家族のみんなが気に入りました。',
    lit: 'We had=私たちは食べました / those vegetables=その野菜を / at dinner=夕食で / that night,=その夜 / and everyone=そしてみんなが / in my family=私の家族の / loved them.=それらをとても気に入りました',
    st: '[S We] [V had] [O those vegetables] [M {前| at dinner}] [M that night], [接 and] [S everyone {前| in my family}] [V loved] [O them].',
  }),
  wr('When I know who grows my food, I feel safe about it.', {
    ja: 'だれが自分の食べ物を育てているかがわかると、安心できます。',
    lit: 'When I know=私が知っているとき / who grows=だれが育てているかを / my food,=私の食べ物を / I feel safe=私は安心します / about it.=それについて',
    st: '[M {副詞節:時| [接 When] [S I] [V know] [O {疑問詞節| [S who] [V grows] [O my food]}]}], [S I] [V feel] [C safe] [M {前| about it}].',
  }),
  wr('I think it is good to buy the food produced in our local area not only for the environment but also for us.', {
    ja: '地元でつくられた食べ物を買うことは、環境のためだけでなく、私たちのためにもよいと思います。',
    lit: 'I think=私は思います / it is good=よいと / to buy=買うことは / the food=食べ物を / produced=つくられた / in our local area=私たちの地元で / not only for the environment=環境のためだけでなく / but also for us.=私たちのためにも',
    st: '[S I] [V think] [O {that省略| [仮S it] [V is] [C good] [真S {to:名詞| [V to buy] [O the food {過去分詞>the food| [V produced] [M {前| in our local area}]}]}] [M {並列| not only {前| for the environment} | but also {前| for us}}]}].',
  }),
]
