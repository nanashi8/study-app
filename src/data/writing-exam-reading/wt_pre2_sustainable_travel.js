// wt_pre2_sustainable_travel の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Eight Ways to Travel More Sustainably', {
    ja: '環境にもっとやさしく旅をする8つの方法',
    lit: 'Eight Ways=8つの方法 / to Travel=旅をする / More Sustainably=もっと持続可能なやり方で',
  }),
  wr('Travel is one of the great joys of life, but it has a cost for the planet.', {
    ja: '旅は人生の大きな楽しみの1つですが、地球にとっては負担になります。',
    lit: 'Travel is=旅は〜です / one=1つ / of the great joys=大きな楽しみの / of life,=人生の / but it has=しかしそれは持っています / a cost=負担を / for the planet.=地球にとっての',
    st: '[S Travel] [V is] [C one {前| of the great joys {前| of life}}], [接 but] [S it] [V has] [O a cost {前| for the planet}].',
  }),
  wr('A study published in 2018 found that tourism produces about 8% of the world’s greenhouse gas emissions, once flights, hotels, food, and shopping are all counted.', {
    ja: '2018年に発表された研究によると、飛行機・ホテル・食事・買い物をすべて数えると、観光は世界の温室効果ガスの排出の約8%を出しています。',
    lit: 'A study=研究は / published=発表された / in 2018=2018年に / found=明らかにしました / that tourism produces=観光が出していることを / about 8%=約8%を / of the world’s greenhouse gas emissions,=世界の温室効果ガスの排出の / once flights, hotels, food, and shopping=飛行機、ホテル、食事、買い物がいったん / are all counted.=すべて数えられると',
    st: '[S A study {過去分詞>A study| [V published] [M {前| in 2018}]}] [V found] [O {that節| [接 that] [S tourism] [V produces] [O about 8% {前| of the world’s greenhouse gas emissions}], [M {副詞節:条件| [接 once] [S {並列| flights, | hotels, | food, | and shopping}] [V are] [M all] [V counted]}]}].',
  }),
  wr('Many of us try hard to live green lives at home, yet we often forget those habits the moment we go on holiday.', {
    ja: '私たちの多くは家では環境にやさしい暮らしをしようと努めますが、休暇に出かけたとたん、その習慣を忘れてしまいがちです。',
    lit: 'Many=多くは / of us=私たちの / try hard=一生けんめい努めます / to live green lives=環境にやさしい暮らしをしようと / at home,=家では / yet we often forget=けれども私たちはよく忘れます / those habits=その習慣を / the moment=〜したとたん / we go on holiday.=私たちが休暇に出かける',
    st: '[S Many {前| of us}] [V try] [M hard] [M {to:副詞(目的)| [V to live] [O green lives] [M {前| at home}]}], [接 yet] [S we] [M often] [V forget] [O those habits] [M {副詞節:時| [接 the moment] [S we] [V go] [M {前| on holiday}]}].',
  }),
  wr('The following eight principles can help travelers lower their impact without giving up the pleasure of seeing the world.', {
    ja: '次の8つの原則を守れば、旅行者は世界を見る楽しみをあきらめずに、環境への影響を小さくできます。',
    lit: 'The following eight principles=次の8つの原則は / can help=助けることができます / travelers=旅行者が / lower=下げるのを / their impact=自分たちの影響を / without giving up=あきらめずに / the pleasure=楽しみを / of seeing the world.=世界を見る',
    st: '[S The following eight principles] [V can help] [O travelers] [C {原形| [V lower] [O their impact] [M {前| without {動名詞| [V giving up] [O the pleasure {前| of {動名詞| [V seeing] [O the world]}}]}}]}].',
  }),
  wr('(I) Travel Slow.', { ja: '（1）ゆっくり旅をする', lit: 'I=1 / Travel Slow.=ゆっくり旅をする' }),
  wr('Instead of taking many short trips, take fewer and longer ones.', {
    ja: '短い旅行を何度もするかわりに、回数を減らして長い旅行をしましょう。',
    lit: 'Instead of taking=するかわりに / many short trips,=たくさんの短い旅行を / take=しましょう / fewer and longer ones.=もっと少ない、もっと長い旅行を',
    st: '[M {前| Instead of {動名詞| [V taking] [O many short trips]}}], [V take] [O {並列| fewer | and longer} ones].',
  }),
  wr('A long stay in one area lets you use trains and buses, get to know a place deeply, and spend your money with local people.', {
    ja: '1つの地域に長くとどまれば、電車やバスを使い、その土地を深く知り、地元の人のところでお金を使うことができます。',
    lit: 'A long stay=長い滞在は / in one area=1つの地域での / lets you=あなたにさせてくれます / use trains and buses,=電車やバスを使うことを / get to know=知るようになることを / a place deeply,=その土地を深く / and spend your money=そしてお金を使うことを / with local people.=地元の人のところで',
    st: '[S A long stay {前| in one area}] [V lets] [O you] [C {原形| [V use] [O {並列| trains | and buses}], [V get to know] [O a place] [M deeply], [接 and] [V spend] [O your money] [M {前| with local people}]}].',
  }),
  wr('Every flight you skip makes a real difference.', {
    ja: '飛行機に1回乗らないだけでも、本当に大きなちがいになります。',
    lit: 'Every flight=どの飛行機の便も / you skip=あなたがやめる / makes=生みます / a real difference.=本当のちがいを',
    st: '[S Every flight {関係省略:目的格>Every flight| [S you] [V skip]}] [V makes] [O a real difference].',
  }),
  wr('(II) Fly Smart.', { ja: '（2）かしこく飛行機を使う', lit: 'II=2 / Fly Smart.=かしこく飛行機を使う' }),
  wr('When you must fly, choose direct flights, because take-offs and landings burn the most fuel.', {
    ja: '飛行機に乗らなければならないときは直行便を選びましょう。離陸と着陸がいちばん燃料を使うからです。',
    lit: 'When you must fly,=あなたが飛行機に乗らなければならないとき / choose=選びなさい / direct flights,=直行便を / because take-offs and landings=離陸と着陸が / burn=燃やすので / the most fuel.=いちばん多くの燃料を',
    st: '[M {副詞節:時| [接 When] [S you] [V must fly]}], [V choose] [O direct flights], [M {副詞節:理由| [接 because] [S {並列| take-offs | and landings}] [V burn] [O the most fuel]}].',
  }),
  wr('Some airlines also let passengers pay a little extra to offset the emissions of their flight, for example by supporting forest projects.', {
    ja: '乗客が少し多めに払って、たとえば森林の活動を支えることで、自分の乗った便の排出を埋め合わせられる航空会社もあります。',
    lit: 'Some airlines also let=一部の航空会社はさせてもくれます / passengers=乗客に / pay a little extra=少し多めに払うことを / to offset=埋め合わせるために / the emissions=排出を / of their flight,=自分の便の / for example=たとえば / by supporting=支えることによって / forest projects.=森林の活動を',
    st: '[S Some airlines] [M also] [V let] [O passengers] [C {原形| [V pay] [O a little extra] [M {to:副詞(目的)| [V to offset] [O the emissions {前| of their flight}]}], [M {前| for example}] [M {前| by {動名詞| [V supporting] [O forest projects]}}]}].',
  }),
  wr('(III) Be Mindful What You Pack.', { ja: '（3）荷物に気を配る', lit: 'III=3 / Be Mindful=気を配りなさい / What You Pack.=あなたが荷物に入れるものに' }),
  wr('A lighter bag means a lighter plane.', {
    ja: 'かばんが軽ければ、飛行機も軽くなります。',
    lit: 'A lighter bag=もっと軽いかばんは / means=意味します / a lighter plane.=もっと軽い飛行機を',
    st: '[S A lighter bag] [V means] [O a lighter plane].',
  }),
  wr('Leave behind things you will not use, and carry a refillable bottle, a shopping bag, and your own cup so that you do not need throwaway items on the road.', {
    ja: '使わない物は置いていき、旅先で使い捨ての物がいらないように、くり返し使える水筒や買い物袋、自分のカップを持って行きましょう。',
    lit: 'Leave behind=置いていきなさい / things=物を / you will not use,=あなたが使わない / and carry=そして持って行きなさい / a refillable bottle,=くり返し使える水筒 / a shopping bag,=買い物袋 / and your own cup=そして自分のカップを / so that you do not need=あなたが必要としないように / throwaway items=使い捨ての物を / on the road.=旅先で',
    st: '[V Leave behind] [O things {関係省略:目的格>things| [S you] [V will not use]}], [接 and] [V carry] [O {並列| a refillable bottle, | a shopping bag, | and your own cup}] [M {副詞節:目的| [接 so that] [S you] [V do not need] [O throwaway items] [M {前| on the road}]}].',
  }),
  wr('(IV) Stay Green.', { ja: '（4）環境にやさしい宿に泊まる', lit: 'IV=4 / Stay Green.=環境にやさしく泊まりなさい' }),
  wr('Look for hotels that save water and energy, or for certified eco-lodges.', {
    ja: '水やエネルギーを節約するホテルや、公認のエコロッジを探しましょう。',
    lit: 'Look for=探しなさい / hotels=ホテルを / that save=節約する / water and energy,=水やエネルギーを / or for certified eco-lodges.=または公認のエコロッジを',
    st: '[V Look] [M {並列| {前| for hotels {関係>hotels| [S that] [V save] [O {並列| water | and energy}]}}, | or {前| for certified eco-lodges}}].',
  }),
  wr('Be careful, though: some companies only claim to be green in their advertising, a practice known as greenwashing.', {
    ja: 'ただし気をつけましょう。広告で環境にやさしいと言っているだけの会社もあります。これはグリーンウォッシングと呼ばれるやり方です。',
    lit: 'Be careful,=気をつけなさい / though:=ただし / some companies=一部の会社は / only claim=言っているだけです / to be green=環境にやさしいと / in their advertising,=広告で / a practice=やり方 / known as greenwashing.=グリーンウォッシングとして知られる',
    st: '[V Be] [C careful], [M though]: [S some companies] [M only] [V claim] [O {to:名詞| [V to be] [C green] [M {前| in their advertising}]}], [M {同格>前の内容| a practice {過去分詞>a practice| [V known] [M {前| as greenwashing}]}}].',
  }),
  wr('Ask hosts what they actually do.', {
    ja: '宿の人に、実際に何をしているのかをたずねましょう。',
    lit: 'Ask=たずねなさい / hosts=宿の人に / what they actually do.=彼らが実際に何をしているかを',
    st: '[V Ask] [O1 hosts] [O2 {疑問詞節| [O what] [S they] [M actually] [V do]}].',
  }),
  wr('Small family-run guesthouses and homestays are often a better choice than huge resorts.', {
    ja: '家族で営む小さなゲストハウスやホームステイのほうが、大きなリゾートよりもよい選択になることがよくあります。',
    lit: 'Small family-run guesthouses and homestays=家族で営む小さなゲストハウスやホームステイは / are often=よく〜です / a better choice=もっとよい選択 / than huge resorts.=大きなリゾートより',
    st: '[S Small family-run {並列| guesthouses | and homestays}] [V are] [M often] [C a better choice {前| than huge resorts}].',
  }),
  wr('(V) Reduce, Reuse, Recycle.', { ja: '（5）減らす・くり返し使う・資源にもどす', lit: 'V=5 / Reduce,=減らす / Reuse,=くり返し使う / Recycle.=資源にもどす' }),
  wr('Recycling rules differ from place to place, and some destinations have few recycling facilities.', {
    ja: 'リサイクルのきまりは場所によってちがい、リサイクルの施設がほとんどない旅行先もあります。',
    lit: 'Recycling rules=リサイクルのきまりは / differ=ちがいます / from place to place,=場所によって / and some destinations=そして一部の旅行先は / have=持っています / few recycling facilities.=ほとんどないリサイクルの施設を',
    st: '[S Recycling rules] [V differ] [M {反復| from place to place}], [接 and] [S some destinations] [V have] [O few recycling facilities].',
  }),
  wr('Find out how to sort your trash, and if there is nowhere to recycle, consider carrying your bottles and cans until you find a place that can take them.', {
    ja: 'ごみの分け方を調べ、リサイクルできる場所がなければ、受け取ってくれる場所が見つかるまでびんや缶を持ち歩くことも考えましょう。',
    lit: 'Find out=調べなさい / how to sort=分け方を / your trash,=あなたのごみの / and if there is nowhere=そしてもしどこにもなければ / to recycle,=リサイクルできる場所が / consider=考えなさい / carrying=持ち歩くことを / your bottles and cans=あなたのびんや缶を / until you find=あなたが見つけるまで / a place=場所を / that can take them.=それらを受け取れる',
    st: '[V Find out] [O {疑問詞to| [M how] [V to sort] [O your trash]}], [接 and] [M {副詞節:条件| [接 if] [M there] [V is] [S nowhere {to:形容詞>nowhere| [V to recycle]}]}], [V consider] [O {動名詞| [V carrying] [O your {並列| bottles | and cans}] [M {副詞節:時| [接 until] [S you] [V find] [O a place {関係>a place| [S that] [V can take] [O them]}]}]}].',
  }),
  wr('(VI) Support the Local Community.', { ja: '（6）地元の地域を支える', lit: 'VI=6 / Support=支えなさい / the Local Community.=地元の地域を' }),
  wr('Eat at locally owned restaurants, try dishes made with local ingredients, and buy souvenirs from local artisans rather than from mass-market chains.', {
    ja: '地元の人が営むレストランで食べ、地元の材料で作った料理を食べてみて、おみやげは大量販売のチェーン店ではなく地元の職人から買いましょう。',
    lit: 'Eat=食べなさい / at locally owned restaurants,=地元の人が営むレストランで / try dishes=料理を試しなさい / made with local ingredients,=地元の材料で作られた / and buy souvenirs=そしておみやげを買いなさい / from local artisans=地元の職人から / rather than from mass-market chains.=大量販売のチェーン店からではなく',
    st: '[V Eat] [M {前| at locally owned restaurants}], [V try] [O dishes {過去分詞>dishes| [V made] [M {前| with local ingredients}]}], [接 and] [V buy] [O souvenirs] [M {並列| {前| from local artisans} | rather than {前| from mass-market chains}}].',
  }),
  wr('That way, more of your money stays with the people who live there.', {
    ja: 'そうすれば、あなたのお金のより多くが、そこに住む人たちのもとに残ります。',
    lit: 'That way,=そうすれば / more of your money=あなたのお金のより多くが / stays=残ります / with the people=人たちのもとに / who live there.=そこに住む',
    st: '[M That way], [S more {前| of your money}] [V stays] [M {前| with the people {関係>the people| [S who] [V live] [M there]}}].',
  }),
  wr('(VII) Protect Endangered Species.', { ja: '（7）絶滅のおそれのある生き物を守る', lit: 'VII=7 / Protect=守りなさい / Endangered Species.=絶滅のおそれのある生き物を' }),
  wr('Never buy products made from endangered animals or plants, and avoid attractions that let tourists hold or ride wild animals.', {
    ja: '絶滅のおそれのある動物や植物から作った物は決して買わず、観光客が野生動物を抱いたり乗ったりできる見せ物は避けましょう。',
    lit: 'Never buy=決して買ってはいけません / products=物を / made from endangered animals or plants,=絶滅のおそれのある動物や植物から作られた / and avoid=そして避けなさい / attractions=見せ物を / that let tourists=観光客にさせる / hold or ride=抱いたり乗ったり / wild animals.=野生動物を',
    st: '[M Never] [V buy] [O products {過去分詞>products| [V made] [M {前| from endangered {並列| animals | or plants}}]}], [接 and] [V avoid] [O attractions {関係>attractions| [S that] [V let] [O tourists] [C {原形| [V {並列| hold | or ride}] [O wild animals]}]}].',
  }),
  wr('Animals kept for photos and shows rarely live healthy lives.', {
    ja: '写真やショーのために飼われている動物が、健康に暮らすことはめったにありません。',
    lit: 'Animals=動物は / kept=飼われている / for photos and shows=写真やショーのために / rarely live=めったに送りません / healthy lives.=健康な暮らしを',
    st: '[S Animals {過去分詞>Animals| [V kept] [M {前| for {並列| photos | and shows}}]}] [M rarely] [V live] [O healthy lives].',
  }),
  wr('(VIII) Leave No Trace.', { ja: '（8）あとを残さない', lit: 'VIII=8 / Leave No Trace.=何のあとも残さない' }),
  wr('Stay on marked paths, take your trash home, and leave natural places as you found them.', {
    ja: '決められた道を歩き、ごみは持ち帰り、自然の場所は来たときのままにしておきましょう。',
    lit: 'Stay=いなさい / on marked paths,=印のある道の上に / take your trash=ごみを持って行きなさい / home,=家に / and leave=そしてしておきなさい / natural places=自然の場所を / as you found them.=あなたがそれらを見つけたときのままに',
    st: '[V Stay] [M {前| on marked paths}], [V take] [O your trash] [M home], [接 and] [V leave] [O natural places] [C {副詞節:様態| [接 as] [S you] [V found] [O them]}].',
  }),
  wr('When you snorkel, do not touch the coral or feed the fish, because even small actions can harm a fragile ecosystem.', {
    ja: 'シュノーケルで泳ぐときは、サンゴにさわったり魚にえさをやったりしてはいけません。小さな行動でも、こわれやすい生態系を傷つけることがあるからです。',
    lit: 'When you snorkel,=あなたがシュノーケルで泳ぐとき / do not touch=さわってはいけません / the coral=サンゴに / or feed=またはえさをやっては / the fish,=魚に / because even small actions=小さな行動でも / can harm=傷つけることがあるので / a fragile ecosystem.=こわれやすい生態系を',
    st: '[M {副詞節:時| [接 When] [S you] [V snorkel]}], [V do not touch] [O the coral] [接 or] [V feed] [O the fish], [M {副詞節:理由| [接 because] [S even small actions] [V can harm] [O a fragile ecosystem]}].',
  }),
  wr('None of these principles is difficult on its own, but following all of them takes planning.', {
    ja: 'どの原則も1つだけなら難しくありませんが、すべてを守るには計画が必要です。',
    lit: 'None=どれも〜ない / of these principles=これらの原則の / is difficult=難しく / on its own,=それだけでは / but following=しかし守ることは / all of them=それらのすべてを / takes planning.=計画を必要とします',
    st: '[S None {前| of these principles}] [V is] [C difficult] [M {前| on its own}], [接 but] [S {動名詞| [V following] [O all {前| of them}]}] [V takes] [O planning].',
  }),
  wr('The good news is that a trip planned with care is often more relaxing and more memorable, too.', {
    ja: 'うれしいことに、よく考えて計画した旅は、くつろげて思い出にも残ることが多いのです。',
    lit: 'The good news is=よい知らせは〜です / that a trip=旅が / planned with care=注意して計画された / is often more relaxing=よりくつろげることが多い / and more memorable, too.=そしてもっと思い出にも残る',
    st: '[S The good news] [V is] [C {that節| [接 that] [S a trip {過去分詞>a trip| [V planned] [M {前| with care}]}] [V is] [M often] [C {並列| more relaxing | and more memorable}], [M too]}].',
  }),
  wr('Write a response to the following question within 60 words.', {
    ja: '次の問いに対する答えを60語以内で書きなさい。',
    lit: 'Write=書きなさい / a response=答えを / to the following question=次の問いに対する / within 60 words.=60語以内で',
    st: '[V Write] [O a response {前| to the following question}] [M {前| within 60 words}].',
  }),
  wr('Be sure not to copy directly from the text.', {
    ja: '本文からそのまま写さないようにしなさい。',
    lit: 'Be sure=必ず〜しなさい / not to copy=写さないように / directly=そのまま / from the text.=本文から',
    st: '[V Be] [C sure] [M {to:副詞(形容詞)| [M not] [V to copy] [M directly] [M {前| from the text}]}].',
  }),
  wr('This question is testing your skills to think and express your ideas using English.', {
    ja: 'この問いは、英語を使って考え、自分の考えを表す力を試すものです。',
    lit: 'This question=この問いは / is testing=試しています / your skills=あなたの力を / to think=考える / and express=そして表す / your ideas=自分の考えを / using English.=英語を使って',
    st: '[S This question] [V is testing] [O your skills {to:形容詞>your skills| [V to think] [接 and] [V express] [O your ideas] [M {分詞構文:付帯状況| [V using] [O English]}]}].',
  }),
  wr('In your opinion, what might be challenging about implementing sustainable tourism principles when you travel?', {
    ja: 'あなたの考えでは、旅行するときに持続可能な観光の原則を実行することについて、何が難しいと思われますか。',
    lit: 'In your opinion,=あなたの考えでは / what might be challenging=何が難しいかもしれませんか / about implementing=実行することについて / sustainable tourism principles=持続可能な観光の原則を / when you travel?=あなたが旅行するとき',
    st: '[M {前| In your opinion}], [S what] [V might be] [C challenging] [M {前| about {動名詞| [V implementing] [O sustainable tourism principles] [M {副詞節:時| [接 when] [S you] [V travel]}]}}]?',
  }),
]
