// wt_2_inbound_tourism の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Read the following passage.', {
    ja: '次の文章を読みなさい。',
    lit: 'Read=読みなさい / the following passage.=次の文章を',
    st: '[V Read] [O the following passage].',
  }),
  wr('The COVID-19 pandemic stopped international tourism almost everywhere.', {
    ja: '新型コロナウイルスの世界的な流行で、海外旅行はほとんどどこでも止まってしまいました。',
    lit: 'The COVID-19 pandemic=新型コロナの世界的な流行は / stopped=止めました / international tourism=海外旅行を / almost everywhere.=ほとんどどこでも',
    st: '[S The COVID-19 pandemic] [V stopped] [O international tourism] [M almost everywhere].',
  }),
  wr('Now that the pandemic is over and the industry is recovering, people who could not travel for years are traveling again, and the number of tourists is growing fast.', {
    ja: '流行が終わり観光業が立ち直りつつある今、何年も旅行できなかった人たちがまた旅行していて、観光客の数は急速に増えています。',
    lit: 'Now that the pandemic is over=流行が終わった今 / and the industry is recovering,=そして観光業が立ち直りつつある / people=人たちが / who could not travel=旅行できなかった / for years=何年も / are traveling again,=また旅行しています / and the number=そして数は / of tourists=観光客の / is growing fast.=急速に増えています',
    st: '[M {副詞節:理由| [接 Now that] [S the pandemic] [V is] [C over] [接 and] [S the industry] [V is recovering]}], [S people {関係>people| [S who] [V could not travel] [M {前| for years}]}] [V are traveling] [M again], [接 and] [S the number {前| of tourists}] [V is growing] [M fast].',
  }),
  wr('Popular destinations welcome this return because it helps them make up for the money they lost.', {
    ja: '人気のある旅行先は、失ったお金を取りもどす助けになるので、観光客がもどってきたことを歓迎しています。',
    lit: 'Popular destinations welcome=人気のある旅行先は歓迎しています / this return=このもどりを / because it helps them=それが彼らを助けるので / make up for=取りもどすのを / the money=お金を / they lost.=彼らが失った',
    st: '[S Popular destinations] [V welcome] [O this return] [M {副詞節:理由| [接 because] [S it] [V helps] [O them] [C {原形| [V make up for] [O the money {関係省略:目的格>the money| [S they] [V lost]}]}]}].',
  }),
  wr('At the same time, rapid growth can bring too many visitors to famous places, a problem known as overtourism, and it can make those places difficult to manage in a sustainable way.', {
    ja: '同時に、急に増えると有名な場所に人が集まりすぎることがあり、これはオーバーツーリズムと呼ばれる問題です。そうなると、その場所を持続可能なやり方で管理するのが難しくなることがあります。',
    lit: 'At the same time,=同時に / rapid growth can bring=急な増加は連れてくることがあります / too many visitors=多すぎる訪れる人を / to famous places,=有名な場所に / a problem=問題 / known as overtourism,=オーバーツーリズムとして知られる / and it can make=そしてそれはすることがあります / those places=その場所を / difficult=難しく / to manage=管理するのが / in a sustainable way.=持続可能なやり方で',
    st: '[M {前| At the same time}], [S rapid growth] [V can bring] [O too many visitors] [M {前| to famous places}], [M {同格>前の内容| a problem {過去分詞>a problem| [V known] [M {前| as overtourism}]}}], [接 and] [S it] [V can make] [O those places] [C difficult {to:副詞(形容詞)| [V to manage] [M {前| in a sustainable way}]}].',
  }),
  wr('For Japan, tourists from abroad are an important way to bring new life to the economy.', {
    ja: '日本にとって、外国からの観光客は、経済に新しい活気をもたらす大切な手段です。',
    lit: 'For Japan,=日本にとって / tourists=観光客は / from abroad=外国からの / are an important way=大切な手段です / to bring new life=新しい活気をもたらす / to the economy.=経済に',
    st: '[M {前| For Japan}], [S tourists {前| from abroad}] [V are] [C an important way {to:形容詞>an important way| [V to bring] [O new life] [M {前| to the economy}]}].',
  }),
  wr('In March 2024, Japan received 3.08 million foreign visitors in a single month, breaking the old record of 2.99 million set in July 2019.', {
    ja: '2024年3月、日本は1か月で308万人の外国人を迎え、2019年7月の299万人という前の記録を破りました。',
    lit: 'In March 2024,=2024年3月に / Japan received=日本は迎えました / 3.08 million foreign visitors=308万人の外国人を / in a single month,=1か月で / breaking=破って / the old record=前の記録を / of 2.99 million=299万人という / set in July 2019.=2019年7月に作られた',
    st: '[M {前| In March 2024}], [S Japan] [V received] [O 3.08 million foreign visitors] [M {前| in a single month}], [M {分詞構文:結果| [V breaking] [O the old record {前| of 2.99 million} {過去分詞>the old record| [V set] [M {前| in July 2019}]}]}].',
  }),
  wr('On average, one visitor spent about 210,000 yen per trip, and in 2023 the spending of foreign tourists in Japan reached 5.3 trillion yen.', {
    ja: '平均すると、1人の旅行者は1回の旅行で約21万円を使い、2023年には日本での外国人観光客の支出は5.3兆円に達しました。',
    lit: 'On average,=平均すると / one visitor spent=1人の旅行者は使いました / about 210,000 yen=約21万円を / per trip,=1回の旅行で / and in 2023=そして2023年に / the spending=支出は / of foreign tourists=外国人観光客の / in Japan=日本での / reached 5.3 trillion yen.=5.3兆円に達しました',
    st: '[M {前| On average}], [S one visitor] [V spent] [O about 210,000 yen] [M {前| per trip}], [接 and] [M {前| in 2023}] [S the spending {前| of foreign tourists} {前| in Japan}] [V reached] [O 5.3 trillion yen].',
  }),
  wr('This spending can also lead to better roads, transportation, and other facilities in the areas they visit.', {
    ja: 'この支出は、旅行者が訪れる地域の道路や交通、そのほかの施設をよくすることにもつながります。',
    lit: 'This spending=この支出は / can also lead=つながることもあります / to better roads, transportation, and other facilities=もっとよい道路、交通、そのほかの施設に / in the areas=地域の / they visit.=彼らが訪れる',
    st: '[S This spending] [V can] [M also] [V lead] [M {前| to better {並列| roads, | transportation, | and other facilities} {前| in the areas {関係省略:目的格>the areas| [S they] [V visit]}}}].',
  }),
  wr('The government expects tourism to create more jobs, and it hopes that digital technology will help regions with too few workers to serve visitors well.', {
    ja: '政府は観光が仕事を増やすと考えていて、デジタル技術が、働く人の少なすぎる地域でも旅行者をうまくもてなす助けになることを期待しています。',
    lit: 'The government expects=政府は期待しています / tourism=観光が / to create more jobs,=もっと多くの仕事を生み出すことを / and it hopes=そしてそれは願っています / that digital technology will help=デジタル技術が助けることを / regions=地域が / with too few workers=働く人が少なすぎる / to serve visitors well.=旅行者をうまくもてなすのを',
    st: '[S The government] [V expects] [O tourism] [C {to:補語| [V to create] [O more jobs]}], [接 and] [S it] [V hopes] [O {that節| [接 that] [S digital technology] [V will help] [O regions {前| with too few workers}] [C {to:補語| [V to serve] [O visitors] [M well]}]}].',
  }),
  wr('New types of travel, such as eco-tourism and food tourism, are also showing visitors the charm of less famous places, which may help keep young people from leaving the countryside.', {
    ja: 'エコツーリズムやフードツーリズムのような新しい旅の形も、あまり有名でない場所のよさを旅行者に伝えていて、それが若い人が地方から出ていくのを防ぐ助けになるかもしれません。',
    lit: 'New types=新しい形は / of travel,=旅の / such as eco-tourism and food tourism,=エコツーリズムやフードツーリズムのような / are also showing=また見せています / visitors=旅行者に / the charm=よさを / of less famous places,=あまり有名でない場所の / which may help=それは助けるかもしれません / keep young people=若い人を引きとめるのを / from leaving the countryside.=地方を離れることから',
    st: '[S New types {前| of travel}, {前| such as {並列| eco-tourism | and food tourism}},] [V are] [M also] [V showing] [O1 visitors] [O2 the charm {前| of less famous places}], [M {関係,>前の内容| [S which] [V may help] [O {原形| [V keep] [O young people] [M {前| from {動名詞| [V leaving] [O the countryside]}}]}]}].',
  }),
  wr('For these reasons, the government aims to welcome far more visitors in the coming years.', {
    ja: 'これらの理由から、政府はこれからの数年で、さらに多くの旅行者を迎えることを目指しています。',
    lit: 'For these reasons,=これらの理由から / the government aims=政府は目指しています / to welcome=迎えることを / far more visitors=さらに多くの旅行者を / in the coming years.=これからの数年で',
    st: '[M {前| For these reasons}], [S the government] [V aims] [O {to:名詞| [V to welcome] [O far more visitors] [M {前| in the coming years}]}].',
  }),
  wr('However, not everyone welcomes this push.', {
    ja: 'しかし、だれもがこの後押しを歓迎しているわけではありません。',
    lit: 'However,=しかし / not everyone welcomes=だれもが歓迎しているわけではありません / this push.=この後押しを',
    st: '[M However], [S not everyone] [V welcomes] [O this push].',
  }),
  wr('In many places, the number of visitors has grown faster than local facilities can handle.', {
    ja: '多くの場所で、旅行者の数が地元の施設で対応できる以上の速さで増えています。',
    lit: 'In many places,=多くの場所で / the number=数は / of visitors=旅行者の / has grown faster=もっと速く増えています / than local facilities can handle.=地元の施設が対応できるより',
    st: '[M {前| In many places}], [S the number {前| of visitors}] [V has grown] [M faster] [M {副詞節:比較| [接 than] [S local facilities] [V can handle]}].',
  }),
  wr('Local governments and businesses have had to find ways to limit the number of tourists in order to protect nature and cultural heritage.', {
    ja: '地方の自治体や企業は、自然や文化遺産を守るために、観光客の数を制限する方法を見つけなければなりませんでした。',
    lit: 'Local governments and businesses=地方の自治体や企業は / have had to find=見つけなければなりませんでした / ways=方法を / to limit=制限する / the number=数を / of tourists=観光客の / in order to protect=守るために / nature and cultural heritage.=自然や文化遺産を',
    st: '[S Local {並列| governments | and businesses}] [V have had to find] [O ways {to:形容詞>ways| [V to limit] [O the number {前| of tourists}]}] [M {to:副詞(目的)| [V in order to protect] [O {並列| nature | and cultural heritage}]}].',
  }),
  wr('The return of tourists has also affected the daily lives of people who live in famous tourist spots.', {
    ja: '観光客がもどってきたことは、有名な観光地に住む人たちの毎日の暮らしにも影響しています。',
    lit: 'The return=もどりは / of tourists=観光客の / has also affected=影響もしています / the daily lives=毎日の暮らしに / of people=人たちの / who live=住む / in famous tourist spots.=有名な観光地に',
    st: '[S The return {前| of tourists}] [V has] [M also] [V affected] [O the daily lives {前| of people {関係>people| [S who] [V live] [M {前| in famous tourist spots}]}}].',
  }),
  wr('In Kyoto, the city closed some private streets in the Gion district to tourists after geishas were repeatedly followed and photographed.', {
    ja: '京都では、芸妓（げいこ）さんたちが何度もつけまわされたり写真をとられたりしたため、市は祇園（ぎおん）の地区の私道の一部に観光客を入れないようにしました。',
    lit: 'In Kyoto,=京都では / the city closed=市は閉ざしました / some private streets=一部の私道を / in the Gion district=祇園の地区の / to tourists=観光客に対して / after geishas=芸妓さんたちが〜したあとに / were repeatedly followed=何度もつけまわされた / and photographed.=そして写真をとられた',
    st: '[M {前| In Kyoto}], [S the city] [V closed] [O some private streets {前| in the Gion district}] [M {前| to tourists}] [M {副詞節:時| [接 after] [S geishas] [V were] [M repeatedly] [V {並列| followed | and photographed}]}].',
  }),
  wr('In Kamakura, crowds of tourists taking photos near a railroad crossing have blocked traffic and made it hard for local people to get to work and school.', {
    ja: '鎌倉では、踏切の近くで写真をとる観光客の人だかりが車の通行をさまたげ、地元の人が仕事や学校に行くのを難しくしています。',
    lit: 'In Kamakura,=鎌倉では / crowds=人だかりが / of tourists=観光客の / taking photos=写真をとっている / near a railroad crossing=踏切の近くで / have blocked=さまたげてきました / traffic=交通を / and made it hard=そして難しくしてきました / for local people=地元の人にとって / to get to work and school.=仕事や学校に行くことを',
    st: '[M {前| In Kamakura}], [S crowds {前| of tourists {現在分詞>tourists| [V taking] [O photos] [M {前| near a railroad crossing}]}}] [V have blocked] [O traffic] [接 and] [V made] [仮O it] [C hard] [真O {前:意味上の主語| for local people} {to:名詞| [V to get] [M {前| to {並列| work | and school}}]}].',
  }),
  wr('Tourism can help a country’s economy recover after the pandemic.', {
    ja: '観光は、流行のあとの国の経済が立ち直る助けになります。',
    lit: 'Tourism can help=観光は助けることができます / a country’s economy=国の経済が / recover=立ち直るのを / after the pandemic.=流行のあとに',
    st: '[S Tourism] [V can help] [O a country’s economy] [C {原形| [V recover] [M {前| after the pandemic}]}].',
  }),
  wr('Even so, the government must find a balance between developing tourism and protecting the quality of life of local people.', {
    ja: 'それでも、政府は観光を育てることと、地元の人の暮らしの質を守ることの間でつりあいをとらなければなりません。',
    lit: 'Even so,=それでも / the government must find=政府は見つけなければなりません / a balance=つりあいを / between developing tourism=観光を育てることと / and protecting=守ることの間の / the quality=質を / of life=暮らしの / of local people.=地元の人の',
    st: '[M Even so], [S the government] [V must find] [O a balance {前| between {並列| {動名詞| [V developing] [O tourism]} | and {動名詞| [V protecting] [O the quality {前| of life} {前| of local people}]}}}].',
  }),
  wr('Tourism should grow without harming the society, culture, and environment of the country.', {
    ja: '観光は、その国の社会や文化、環境をそこなわずに成長するべきです。',
    lit: 'Tourism should grow=観光は成長するべきです / without harming=そこなわずに / the society, culture, and environment=社会、文化、環境を / of the country.=その国の',
    st: '[S Tourism] [V should grow] [M {前| without {動名詞| [V harming] [O the {並列| society, | culture, | and environment} {前| of the country}]}}].',
  }),
  wr('Answer the question below in English.', {
    ja: '下の問いに英語で答えなさい。',
    lit: 'Answer=答えなさい / the question=問いに / below=下の / in English.=英語で',
    st: '[V Answer] [O the question {形容詞>the question| below}] [M {前| in English}].',
  }),
  wr('You may use words and ideas from the text, but you must not copy complete sentences.', {
    ja: '本文の語句や考えは使ってかまいませんが、文をまるごと写してはいけません。',
    lit: 'You may use=あなたは使ってもかまいません / words and ideas=語句や考えを / from the text,=本文の / but you must not copy=しかしあなたは写してはいけません / complete sentences.=完全な文を',
    st: '[S You] [V may use] [O {並列| words | and ideas} {前| from the text}], [接 but] [S you] [V must not copy] [O complete sentences].',
  }),
  wr('Question C', { ja: '問い C', lit: 'Question C=問いC' }),
  wr('Do you agree or disagree with the Japanese government’s push for more inbound tourism?', {
    ja: '外国人観光客をもっと増やそうとする日本政府の後押しに、あなたは賛成ですか、反対ですか。',
    lit: 'Do you agree or disagree=あなたは賛成ですか反対ですか / with the Japanese government’s push=日本政府の後押しに / for more inbound tourism?=もっと多くの外国人観光客を求める',
    st: '[V Do] [S you] [V {並列| agree | or disagree}] [M {前| with the Japanese government’s push {前| for more inbound tourism}}]?',
  }),
  wr('In 70-100 words, state your opinion.', {
    ja: '70〜100語で、あなたの意見を述べなさい。',
    lit: 'In 70-100 words,=70〜100語で / state=述べなさい / your opinion.=あなたの意見を',
    st: '[M {前| In 70-100 words}], [V state] [O your opinion].',
  }),
  wr('Give examples or reasons to support your position.', {
    ja: '自分の立場を支える例や理由を挙げなさい。',
    lit: 'Give=挙げなさい / examples or reasons=例や理由を / to support=支える / your position.=あなたの立場を',
    st: '[V Give] [O {並列| examples | or reasons} {to:形容詞>reasons| [V to support] [O your position]}].',
  }),
]
