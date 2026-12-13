// wt_2_slurping_noodles の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Read the following passage.', {
    ja: '次の文章を読みなさい。',
    lit: 'Read=読みなさい / the following passage.=次の文章を',
    st: '[V Read] [O the following passage].',
  }),
  wr('The word “noodle harassment” describes the feeling that noisy slurping of noodles is unpleasant or even stressful for people nearby.', {
    ja: '「ヌーハラ（ヌードル・ハラスメント）」という言葉は、麺を音を立ててすするのが、近くの人にとって不快で、ストレスにさえなるという感じ方を表しています。',
    lit: 'The word=言葉は / “noodle harassment”=「ヌードル・ハラスメント」という / describes=表しています / the feeling=感じ方を / that noisy slurping=音を立ててすすることが / of noodles=麺を / is unpleasant=不快だ / or even stressful=またはストレスにさえなる / for people nearby.=近くの人にとって',
    st: '[S The word {同格>The word| “noodle harassment”}] [V describes] [O the feeling {同格that>the feeling| [接 that] [S noisy slurping {前| of noodles}] [V is] [C {並列| unpleasant | or even stressful}] [M {前| for people {形容詞>people| nearby}}]}].',
  }),
  wr('In many Western countries, eating noodles noisily is seen as bad manners, and some people even compare it to harassment.', {
    ja: '西洋の多くの国では、音を立てて麺を食べるのは行儀が悪いとされ、それをいやがらせにたとえる人さえいます。',
    lit: 'In many Western countries,=西洋の多くの国では / eating noodles=麺を食べることは / noisily=音を立てて / is seen=見られます / as bad manners,=悪い行儀として / and some people even compare=そして〜にたとえる人さえいます / it=それを / to harassment.=いやがらせに',
    st: '[M {前| In many Western countries}], [S {動名詞| [V eating] [O noodles] [M noisily]}] [V is seen] [M {前| as bad manners}], [接 and] [S some people] [M even] [V compare] [O it] [M {前| to harassment}].',
  }),
  wr('The expression is said to have spread in 2016, after a social media user claimed that noodle harassment exists in Japan and various media began to use the term.', {
    ja: 'この言葉は2016年、あるSNSの利用者が「日本にはヌーハラがある」と言い、さまざまなメディアがこの言葉を使い始めたあとに広まったと言われています。',
    lit: 'The expression=その言葉は / is said=言われています / to have spread=広まったと / in 2016,=2016年に / after a social media user=SNSの利用者が〜したあとに / claimed=主張した / that noodle harassment exists=ヌーハラがあると / in Japan=日本に / and various media=そしてさまざまなメディアが / began=始めた / to use the term.=その言葉を使うことを',
    st: '[S The expression] [V is said] [C {to:補語| [V to have spread] [M {前| in 2016}]}], [M {副詞節:時| [接 after] [S a social media user] [V claimed] [O {that節| [接 that] [S noodle harassment] [V exists] [M {前| in Japan}]}] [接 and] [S various media] [V began] [O {to:名詞| [V to use] [O the term]}]}].',
  }),
  wr('A Japanese TV program once took up this topic.', {
    ja: 'ある日本のテレビ番組が、以前この話題を取り上げました。',
    lit: 'A Japanese TV program=ある日本のテレビ番組が / once took up=以前取り上げました / this topic.=この話題を',
    st: '[S A Japanese TV program] [M once] [V took up] [O this topic].',
  }),
  wr('When the program let visitors from abroad watch people eating ramen, many of them said the noise was rude, and others reacted badly as well.', {
    ja: '番組が外国から来た人に、ラーメンを食べている人の様子を見せると、多くの人がその音は失礼だと言い、ほかの人たちもよくない反応をしました。',
    lit: 'When the program let=番組がさせたとき / visitors=訪れた人たちに / from abroad=外国から / watch=見ることを / people eating ramen,=ラーメンを食べている人を / many of them said=その多くが言いました / the noise was rude,=その音は失礼だと / and others reacted badly=そしてほかの人たちもよくない反応をしました / as well.=同じように',
    st: '[M {副詞節:時| [接 When] [S the program] [V let] [O visitors {前| from abroad}] [C {原形| [V watch] [O people {現在分詞>people| [V eating] [O ramen]}]}]}], [S many {前| of them}] [V said] [O {that省略| [S the noise] [V was] [C rude]}], [接 and] [S others] [V reacted] [M badly] [M as well].',
  }),
  wr('One guest on the show, however, said that slurping belongs to Japan’s food culture, so there is no need for Japanese diners to hold back because foreigners are watching.', {
    ja: 'しかし番組のゲストの1人は、すすって食べるのは日本の食文化の一部なので、外国人が見ているからといって日本人が遠慮する必要はないと言いました。',
    lit: 'One guest=1人のゲストは / on the show,=番組の / however,=しかし / said=言いました / that slurping belongs=すすることは属していると / to Japan’s food culture,=日本の食文化に / so there is no need=だから必要はないと / for Japanese diners=日本人の客が / to hold back=遠慮する / because foreigners are watching.=外国人が見ているからといって',
    st: '[S One guest {前| on the show}], [M however], [V said] [O {that節| [接 that] [S {動名詞| [V slurping]}] [V belongs] [M {前| to Japan’s food culture}], [接 so] [M there] [V is] [S no need {前:意味上の主語| for Japanese diners} {to:形容詞>no need| [V to hold back] [M {副詞節:理由| [接 because] [S foreigners] [V are watching]}]}]}].',
  }),
  wr('Slurping has a long history in Japan, and some people trace it back to the Edo period.', {
    ja: 'すすって食べることは日本で長い歴史があり、江戸時代にまでさかのぼると考える人もいます。',
    lit: 'Slurping has=すすることは持っています / a long history=長い歴史を / in Japan,=日本で / and some people trace=そしてたどる人もいます / it back=それをさかのぼって / to the Edo period.=江戸時代まで',
    st: '[S {動名詞| [V Slurping]}] [V has] [O a long history] [M {前| in Japan}], [接 and] [S some people] [V trace] [O it] [V back] [M {前| to the Edo period}].',
  }),
  wr('In rakugo, a traditional form of comic storytelling, a performer may eat imaginary hot soba noodles with a folding fan used as chopsticks, and audiences praise the performer who makes the most realistic slurping sound.', {
    ja: 'こっけいな話をする伝統芸能である落語では、演者が扇子をはしに見立てて、熱いそばを食べるまねをすることがあり、観客はいちばん本物らしいすする音を出す演者をほめます。',
    lit: 'In rakugo,=落語では / a traditional form=伝統的な形である / of comic storytelling,=こっけいな話をすることの / a performer may eat=演者が食べることがあります / imaginary hot soba noodles=想像上の熱いそばを / with a folding fan=扇子で / used as chopsticks,=はしとして使われる / and audiences praise=そして観客はほめます / the performer=演者を / who makes=出す / the most realistic slurping sound.=いちばん本物らしいすする音を',
    st: '[M {前| In rakugo, {同格>rakugo| a traditional form {前| of comic storytelling}}}], [S a performer] [V may eat] [O imaginary hot soba noodles] [M {前| with a folding fan {過去分詞>a folding fan| [V used] [M {前| as chopsticks}]}}], [接 and] [S audiences] [V praise] [O the performer {関係>the performer| [S who] [V makes] [O the most realistic slurping sound]}].',
  }),
  wr('This shows that, in Japanese culture, eating noodles in this way can be seen as something good.', {
    ja: 'このことから、日本の文化では、このように麺を食べることがよいことと見られる場合があるとわかります。',
    lit: 'This shows=このことは示しています / that, in Japanese culture,=日本の文化では〜ということを / eating noodles=麺を食べることが / in this way=このように / can be seen=見られることがある / as something good.=よいこととして',
    st: '[S This] [V shows] [O {that節| [接 that], [M {前| in Japanese culture}], [S {動名詞| [V eating] [O noodles] [M {前| in this way}]}] [V can be seen] [M {前| as something good}]}].',
  }),
  wr('Slurping also has practical advantages.', {
    ja: 'すすって食べることには、実際の利点もあります。',
    lit: 'Slurping also has=すすることはまた持っています / practical advantages.=実際の利点を',
    st: '[S {動名詞| [V Slurping]}] [M also] [V has] [O practical advantages].',
  }),
  wr('When we slurp, air moves through both the mouth and the nose, so we can sense the smell of the food more strongly.', {
    ja: 'すするとき、空気は口と鼻の両方を通るので、食べ物の香りをより強く感じることができます。',
    lit: 'When we slurp,=私たちがすするとき / air moves=空気は動きます / through both the mouth and the nose,=口と鼻の両方を通って / so we can sense=だから私たちは感じられます / the smell=香りを / of the food=食べ物の / more strongly.=より強く',
    st: '[M {副詞節:時| [接 When] [S we] [V slurp]}], [S air] [V moves] [M {前| through {並列| both the mouth | and the nose}}], [接 so] [S we] [V can sense] [O the smell {前| of the food}] [M more strongly].',
  }),
  wr('Smell plays a large part in how we taste, so slurping makes the noodles more flavorful, much as wine tasters draw air into their mouths to bring out a wine’s flavor.', {
    ja: '香りは味の感じ方に大きく関わっているので、ワインを味わう人がワインの風味を引き出すために口に空気を吸いこむのとよく似て、すすると麺の風味が増します。',
    lit: 'Smell plays=香りは果たします / a large part=大きな役割を / in how we taste,=私たちがどう味わうかにおいて / so slurping makes=だからすすることはします / the noodles=麺を / more flavorful,=もっと風味豊かに / much as wine tasters draw=ワインを味わう人が吸いこむのとよく似て / air=空気を / into their mouths=口の中に / to bring out=引き出すために / a wine’s flavor.=ワインの風味を',
    st: '[S Smell] [V plays] [O a large part] [M {前| in {疑問詞節| [M how] [S we] [V taste]}}], [接 so] [S {動名詞| [V slurping]}] [V makes] [O the noodles] [C more flavorful], [M {副詞節:様態| [接 much as] [S wine tasters] [V draw] [O air] [M {前| into their mouths}] [M {to:副詞(目的)| [V to bring out] [O a wine’s flavor]}]}].',
  }),
  wr('Slurping also cools the noodles.', {
    ja: 'すすることで、麺を冷ますこともできます。',
    lit: 'Slurping also cools=すすることはまた冷まします / the noodles.=麺を',
    st: '[S {動名詞| [V Slurping]}] [M also] [V cools] [O the noodles].',
  }),
  wr('On their short trip through the air, the noodles lose a little heat, so people are less likely to burn their mouths.', {
    ja: '空気の中を少し通るあいだに麺の熱が少し下がるので、口をやけどしにくくなります。',
    lit: 'On their short trip=それらの短い移動のあいだに / through the air,=空気の中を通る / the noodles lose=麺は失います / a little heat,=少しの熱を / so people are less likely=だから人々は〜しにくくなります / to burn their mouths.=口をやけどすることが',
    st: '[M {前| On their short trip {前| through the air}}], [S the noodles] [V lose] [O a little heat], [接 so] [S people] [V are] [C less likely {to:副詞(形容詞)| [V to burn] [O their mouths]}].',
  }),
  wr('This is especially helpful with very hot dishes such as ramen.', {
    ja: 'これは、ラーメンのようなとても熱い料理でとくに役に立ちます。',
    lit: 'This is=これは〜です / especially helpful=とくに役に立つ / with very hot dishes=とても熱い料理で / such as ramen.=ラーメンのような',
    st: '[S This] [V is] [C especially helpful] [M {前| with very hot dishes {前| such as ramen}}].',
  }),
  wr('Finally, the rhythm and sound of slurping may help people focus on their meal and enjoy it more.', {
    ja: '最後に、すするときのリズムと音が、食事に集中してもっと楽しむ助けになるかもしれません。',
    lit: 'Finally,=最後に / the rhythm and sound=リズムと音が / of slurping=すすることの / may help=助けるかもしれません / people focus=人々が集中するのを / on their meal=食事に / and enjoy it more.=そしてそれをもっと楽しむのを',
    st: '[M Finally], [S the {並列| rhythm | and sound} {前| of {動名詞| [V slurping]}}] [V may help] [O people] [C {原形| [V focus] [M {前| on their meal}] [接 and] [V enjoy] [O it] [M more]}].',
  }),
  wr('Japan now welcomes an enormous number of foreign tourists, and at some famous sightseeing spots there may be more visitors from abroad than Japanese people.', {
    ja: '日本は今、とても多くの外国人観光客を迎えていて、有名な観光地の中には、日本人より外国から来た人のほうが多い所もあるかもしれません。',
    lit: 'Japan now welcomes=日本は今迎えています / an enormous number=とても多くの数の / of foreign tourists,=外国人観光客を / and at some famous sightseeing spots=そして一部の有名な観光地では / there may be=いるかもしれません / more visitors=もっと多くの訪れる人が / from abroad=外国からの / than Japanese people.=日本人より',
    st: '[S Japan] [M now] [V welcomes] [O an enormous number {前| of foreign tourists}], [接 and] [M {前| at some famous sightseeing spots}] [M there] [V may be] [S more visitors {前| from abroad} {前| than Japanese people}].',
  }),
  wr('In places like these, it is worth thinking again about what slurping noodles means.', {
    ja: 'こうした場所では、麺をすするということが何を意味するのかを考え直してみる価値があります。',
    lit: 'In places=場所では / like these,=このような / it is worth=価値があります / thinking again=考え直すことは / about what slurping noodles=麺をすすることが何を / means.=意味するのかについて',
    st: '[M {前| In places {前| like these}}], [仮S it] [V is] [C worth] [真S {動名詞| [V thinking] [M again] [M {前| about {疑問詞節| [O what] [S {動名詞| [V slurping] [O noodles]}] [V means]}}]}].',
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
  wr('Considering the article you have read, at noodle restaurants in Japan (e.g. ramen shops, soba shops, udon shops), do you think it is problematic or not to slurp your noodles when eating them next to a foreigner?', {
    ja: '読んだ記事をふまえて、日本の麺の店（ラーメン店・そば店・うどん店など）で、外国人のとなりで食べるときに麺をすするのは問題だと思いますか、思いませんか。',
    lit: 'Considering the article=記事をふまえて / you have read,=あなたが読んだ / at noodle restaurants=麺の店で / in Japan=日本の / (e.g. ramen shops, soba shops, udon shops),=（たとえばラーメン店、そば店、うどん店） / do you think=あなたは思いますか / it is problematic or not=問題かそうでないかを / to slurp your noodles=麺をすすることが / when eating them=麺を食べるとき / next to a foreigner?=外国人のとなりで',
    st: '[M {分詞構文:条件| [V Considering] [O the article {関係省略:目的格>the article| [S you] [V have read]}]}], [M {前| at noodle restaurants {前| in Japan} ({同格>noodle restaurants| e.g. ramen shops, soba shops, udon shops})}], [V do] [S you] [V think] [O {that省略| [仮S it] [V is] [C {並列| problematic | or not}] [真S {to:名詞| [V to slurp] [O your noodles] [M {副詞節:時| [接 when] [V eating] [O them] [M {前| next to a foreigner}]}]}]}]?',
  }),
  wr('Write a 70-100 word paragraph to explain your thoughts.', {
    ja: '自分の考えを説明する70〜100語の段落を書きなさい。',
    lit: 'Write=書きなさい / a 70-100 word paragraph=70〜100語の段落を / to explain=説明するための / your thoughts.=自分の考えを',
    st: '[V Write] [O a 70-100 word paragraph] [M {to:副詞(目的)| [V to explain] [O your thoughts]}].',
  }),
]
