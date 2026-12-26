// wt_3_washi の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Have You Ever Worn Washi?', {
    ja: '和紙を身につけたことはありますか？',
    lit: 'Have You Ever Worn=あなたは今までに身につけたことがありますか / Washi?=和紙を',
    st: '[V Have] [S You] [M Ever] [V Worn] [O Washi]?',
  }),
  wr('Washi is traditional Japanese paper, and people have used it in many ways for a long time.', {
    ja: '和紙は日本の伝統的な紙で、人々は昔からいろいろな使い方をしてきました。',
    lit: 'Washi is=和紙は〜です / traditional Japanese paper,=日本の伝統的な紙 / and people have used=そして人々は使ってきました / it=それを / in many ways=いろいろなやり方で / for a long time.=長い間',
    st: '[S Washi] [V is] [C traditional Japanese paper], [接 and] [S people] [V have used] [O it] [M {前| in many ways}] [M {前| for a long time}].',
  }),
  wr('Our company makes comfortable socks and T-shirts from washi.', {
    ja: '当社は、和紙から着心地のよい靴下やTシャツを作っています。',
    lit: 'Our company makes=当社は作っています / comfortable socks and T-shirts=着心地のよい靴下やTシャツを / from washi.=和紙から',
    st: '[S Our company] [V makes] [O comfortable {並列| socks | and T-shirts}] [M {前| from washi}].',
  }),
  wr('Washi clothes are getting more popular.', {
    ja: '和紙の服は、人気が高まっています。',
    lit: 'Washi clothes=和紙の服は / are getting=なってきています / more popular.=もっと人気に',
    st: '[S Washi clothes] [V are getting] [C more popular].',
  }),
  wr('Many athletes have tried them, and an astronaut even wore washi socks in space.', {
    ja: '多くのスポーツ選手が着てみていますし、宇宙飛行士が宇宙で和紙の靴下をはいたこともあります。',
    lit: 'Many athletes have tried=多くのスポーツ選手が試してきました / them,=それらを / and an astronaut=そして宇宙飛行士は / even wore=〜さえはきました / washi socks=和紙の靴下を / in space.=宇宙で',
    st: '[S Many athletes] [V have tried] [O them], [接 and] [S an astronaut] [M even] [V wore] [O washi socks] [M {前| in space}].',
  }),
  wr('Clothes made with washi are light and dry quickly, so they feel good to wear, especially in summer.', {
    ja: '和紙で作った服は軽くてすぐに乾くので、とくに夏は着心地がよいです。',
    lit: 'Clothes=服は / made=作られた / with washi=和紙で / are light=軽いです / and dry quickly,=そしてすぐに乾きます / so they feel good=だからそれらは心地よく感じられます / to wear,=着るのに / especially in summer.=とくに夏に',
    st: '[S Clothes {過去分詞>Clothes| [V made] [M {前| with washi}]}] [V are] [C light] [接 and] [V dry] [M quickly], [接 so] [S they] [V feel] [C good] [M {to:副詞(形容詞)| [V to wear]}], [M especially {前| in summer}].',
  }),
  wr('Please try our washi clothes and feel how comfortable they are.', {
    ja: 'ぜひ当社の和紙の服を着て、着心地のよさを感じてください。',
    lit: 'Please try=試してください / our washi clothes=当社の和紙の服を / and feel=そして感じてください / how comfortable they are.=それらがどれほど心地よいかを',
    st: '[M Please] [V try] [O our washi clothes] [接 and] [V feel] [O {疑問詞節| [C how comfortable] [S they] [V are]}].',
  }),
  wr('Old paintings and documents teach us about the past, so we must take care of them.', {
    ja: '古い絵や文書は昔のことを教えてくれるので、大切に守らなければなりません。',
    lit: 'Old paintings and documents=古い絵や文書は / teach=教えてくれます / us=私たちに / about the past,=昔のことについて / so we must take care of=だから私たちは大切にしなければなりません / them.=それらを',
    st: '[S Old {並列| paintings | and documents}] [V teach] [O us] [M {前| about the past}], [接 so] [S we] [V must take care of] [O them].',
  }),
  wr('When they are damaged, they are restored, and washi plays a big part in this work.', {
    ja: 'それらが傷むと修復されますが、その作業で和紙は大きな役割を果たしています。',
    lit: 'When they are damaged,=それらが傷んだとき / they are restored,=それらは修復されます / and washi plays=そして和紙は果たします / a big part=大きな役割を / in this work.=この作業で',
    st: '[M {副詞節:時| [接 When] [S they] [V are damaged]}], [S they] [V are restored], [接 and] [S washi] [V plays] [O a big part] [M {前| in this work}].',
  }),
  wr('There are many reasons for this, but I will tell you about two of them.', {
    ja: 'その理由はたくさんありますが、そのうちの2つをお話しします。',
    lit: 'There are=あります / many reasons=たくさんの理由が / for this,=このことの / but I will tell you=しかし私はあなたに話します / about two=2つについて / of them.=それらのうちの',
    st: '[M There] [V are] [S many reasons {前| for this}], [接 but] [S I] [V will tell] [O you] [M {前| about two {前| of them}}].',
  }),
  wr('First, washi is strong.', {
    ja: '1つ目に、和紙は丈夫です。',
    lit: 'First,=1つ目に / washi is strong.=和紙は丈夫です',
    st: '[M First], [S washi] [V is] [C strong].',
  }),
  wr('Paintings and documents restored with washi can last for many years.', {
    ja: '和紙で修復した絵や文書は、何年ももちます。',
    lit: 'Paintings and documents=絵や文書は / restored=修復された / with washi=和紙で / can last=もつことができます / for many years.=何年も',
    st: '[S {並列| Paintings | and documents} {過去分詞>documents| [V restored] [M {前| with washi}]}] [V can last] [M {前| for many years}].',
  }),
  wr('In Japan, there are still documents on washi that were written more than 1,000 years ago.', {
    ja: '日本には、1000年以上前に和紙に書かれた文書が今も残っています。',
    lit: 'In Japan,=日本には / there are still=今もあります / documents=文書が / on washi=和紙の / that were written=書かれた / more than 1,000 years ago.=1000年以上前に',
    st: '[M {前| In Japan}], [M there] [V are] [M still] [S documents {前| on washi} {関係>documents| [S that] [V were written] [M {数量| more than 1,000} years ago]}].',
  }),
  wr('Second, some kinds of washi are very thin.', {
    ja: '2つ目に、とても薄い和紙もあります。',
    lit: 'Second,=2つ目に / some kinds=いくつかの種類は / of washi=和紙の / are very thin.=とても薄いです',
    st: '[M Second], [S some kinds {前| of washi}] [V are] [C very thin].',
  }),
  wr('We sometimes put thin washi over a painting or the letters on a document.', {
    ja: '絵や文書の文字の上に、薄い和紙を重ねることがあります。',
    lit: 'We sometimes put=私たちはときどき置きます / thin washi=薄い和紙を / over a painting or the letters=絵や文字の上に / on a document.=文書の',
    st: '[S We] [M sometimes] [V put] [O thin washi] [M {前| over {並列| a painting | or the letters {前| on a document}}}].',
  }),
  wr('Even then, people can still see the painting and read the letters through it.', {
    ja: 'それでも、和紙を通して絵を見たり文字を読んだりできます。',
    lit: 'Even then,=それでも / people can still see=人々はやはり見ることができます / the painting=絵を / and read=そして読むことが / the letters=文字を / through it.=それを通して',
    st: '[M Even then], [S people] [V can] [M still] [V see] [O the painting] [接 and] [V read] [O the letters] [M {前| through it}].',
  }),
  wr('For these reasons, washi is necessary for restoring paintings and documents.', {
    ja: 'これらの理由から、絵や文書を修復するのに和紙は欠かせません。',
    lit: 'For these reasons,=これらの理由から / washi is necessary=和紙は欠かせません / for restoring=修復するのに / paintings and documents.=絵や文書を',
    st: '[M {前| For these reasons}], [S washi] [V is] [C necessary] [M {前| for {動名詞| [V restoring] [O {並列| paintings | and documents}]}}].',
  }),
  wr('I hope many people will understand that we cannot do our work without it.', {
    ja: '和紙がなければ私たちは仕事ができないことを、多くの人にわかってもらえたらと思います。',
    lit: 'I hope=私は願っています / many people will understand=多くの人がわかってくれることを / that we cannot do=私たちができないことを / our work=私たちの仕事を / without it.=それがなければ',
    st: '[S I] [V hope] [O {that省略| [S many people] [V will understand] [O {that節| [接 that] [S we] [V cannot do] [O our work] [M {前| without it}]}]}].',
  }),
  wr('Living with Washi', {
    ja: '和紙のある暮らし',
    lit: 'Living=暮らし / with Washi=和紙のある',
  }),
  wr('A report says that fewer and fewer people in Japan use washi.', {
    ja: 'ある報告によると、日本で和紙を使う人はどんどん減っています。',
    lit: 'A report says=ある報告は言っています / that fewer and fewer people=ますます少ない人が / in Japan=日本の / use washi.=和紙を使っていると',
    st: '[S A report] [V says] [O {that節| [接 that] [S fewer and fewer people {前| in Japan}] [V use] [O washi]}].',
  }),
  wr('Still, washi is a valuable part of Japan’s culture.', {
    ja: 'それでも、和紙は日本の文化の大切な一部です。',
    lit: 'Still,=それでも / washi is=和紙は〜です / a valuable part=大切な一部 / of Japan’s culture.=日本の文化の',
    st: '[M Still], [S washi] [V is] [C a valuable part {前| of Japan’s culture}].',
  }),
  wr('Here, I will introduce two people from abroad, James and Alex.', {
    ja: 'ここでは、外国出身の2人、ジェームズとアレックスを紹介します。',
    lit: 'Here,=ここで / I will introduce=私は紹介します / two people=2人を / from abroad,=外国出身の / James and Alex.=ジェームズとアレックス',
    st: '[M Here], [S I] [V will introduce] [O two people {前| from abroad}, {同格>two people| {並列| James | and Alex}}].',
  }),
  wr('Both of them live in Japan and use washi in their everyday lives.', {
    ja: '2人とも日本に住んでいて、ふだんの生活で和紙を使っています。',
    lit: 'Both=2人とも / of them=彼らの / live=住んでいます / in Japan=日本に / and use=そして使っています / washi=和紙を / in their everyday lives.=ふだんの生活で',
    st: '[S Both {前| of them}] [V live] [M {前| in Japan}] [接 and] [V use] [O washi] [M {前| in their everyday lives}].',
  }),
  wr('I asked them what they like about washi.', {
    ja: '2人に、和紙のどんなところが好きかを聞きました。',
    lit: 'I asked=私はたずねました / them=彼らに / what they like=彼らが何を好きかを / about washi.=和紙について',
    st: '[S I] [V asked] [O1 them] [O2 {疑問詞節| [O what] [S they] [V like] [M {前| about washi}]}].',
  }),
  wr('Here are their answers:', {
    ja: '2人の答えは次のとおりです。',
    lit: 'Here are=ここにあります / their answers:=彼らの答えが',
    st: '[M Here] [V are] [S their answers]:',
  }),
  wr('・The fibers of the plant that you can see in washi', {
    ja: '・和紙の中に見える植物の繊維',
    lit: 'The fibers=繊維 / of the plant=植物の / that you can see=あなたが見ることができる / in washi=和紙の中に',
  }),
  wr('（James）', { ja: '（ジェームズ）', lit: 'James=ジェームズ' }),
  wr('・A texture that is different from paper in Europe', {
    ja: '・ヨーロッパの紙とはちがう質感',
    lit: 'A texture=質感 / that is different=ちがう / from paper=紙とは / in Europe=ヨーロッパの',
  }),
  wr('（Alex）', { ja: '（アレックス）', lit: 'Alex=アレックス' }),
  wr('For a few years, James has kept a washi book jacket on his books, and he likes to look closely at the fibers in it.', {
    ja: 'ジェームズは何年か前から本に和紙のブックカバーをかけていて、その中の繊維をじっくり見るのが好きです。',
    lit: 'For a few years,=何年か / James has kept=ジェームズはかけ続けています / a washi book jacket=和紙のブックカバーを / on his books,=自分の本に / and he likes=そして彼は好きです / to look closely=じっくり見ることが / at the fibers=繊維を / in it.=その中の',
    st: '[M {前| For a few years}], [S James] [V has kept] [O a washi book jacket] [M {前| on his books}], [接 and] [S he] [V likes] [O {to:名詞| [V to look] [M closely] [M {前| at the fibers {前| in it}}]}].',
  }),
  wr('Alex takes shodo lessons.', {
    ja: 'アレックスは書道を習っています。',
    lit: 'Alex takes=アレックスは受けています / shodo lessons.=書道のレッスンを',
    st: '[S Alex] [V takes] [O shodo lessons].',
  }),
  wr('When he writes with a writing brush, he enjoys how washi feels, which is not like any paper he used in Europe.', {
    ja: '筆で書くとき、彼は和紙の書き心地を楽しんでいます。それは、ヨーロッパで使っていたどの紙ともちがうのです。',
    lit: 'When he writes=彼が書くとき / with a writing brush,=筆で / he enjoys=彼は楽しんでいます / how washi feels,=和紙がどんな感じかを / which is not like=それは似ていません / any paper=どの紙とも / he used=彼が使った / in Europe.=ヨーロッパで',
    st: '[M {副詞節:時| [接 When] [S he] [V writes] [M {前| with a writing brush}]}], [S he] [V enjoys] [O {疑問詞節| [M how] [S washi] [V feels]}], [M {関係,>前の内容| [S which] [V is not] [C {前| like any paper {関係省略:目的格>any paper| [S he] [V used] [M {前| in Europe}]}}]}].',
  }),
  wr('I hope you will use washi in your daily life, too.', {
    ja: 'みなさんも、ふだんの生活で和紙を使ってみてください。',
    lit: 'I hope=私は願っています / you will use=あなたが使うことを / washi=和紙を / in your daily life, too.=あなたのふだんの生活でも',
    st: '[S I] [V hope] [O {that省略| [S you] [V will use] [O washi] [M {前| in your daily life}], [M too]}].',
  }),
  wr('If you do, I am sure you will find its good points.', {
    ja: 'そうすれば、きっと和紙のよさが見つかるでしょう。',
    lit: 'If you do,=もしあなたがそうすれば / I am sure=私はきっと〜と思います / you will find=あなたが見つけるだろう / its good points.=そのよい点を',
    st: '[M {副詞節:条件| [接 If] [S you] [V do]}], [S I] [V am] [C sure] [M {that省略| [S you] [V will find] [O its good points]}].',
  }),
  wr('The main message of this article is that using washi is the best way to discover what is good about it.', {
    ja: 'この記事でいちばん言いたいことは、和紙を使うことが和紙のよさを見つけるいちばんの方法だということです。',
    lit: 'The main message=いちばん大切な伝えたいことは / of this article=この記事の / is that using washi=和紙を使うことが〜だということです / is the best way=いちばんの方法 / to discover=見つける / what is good about it.=それについてよいことを',
    st: '[S The main message {前| of this article}] [V is] [C {that節| [接 that] [S {動名詞| [V using] [O washi]}] [V is] [C the best way {to:形容詞>the best way| [V to discover] [O {what節| [S what] [V is] [C good] [M {前| about it}]}]}]}].',
  }),
  wr('I want to use washi together with the students from France.', {
    ja: 'フランスから来る生徒たちといっしょに、和紙を使ってみたいです。',
    lit: 'I want=私は望んでいます / to use washi=和紙を使うことを / together with the students=生徒たちといっしょに / from France.=フランスから来る',
    st: '[S I] [V want] [O {to:名詞| [V to use] [O washi] [M together] [M {前| with the students {前| from France}}]}].',
  }),
  wr('Good idea, Sae.', {
    ja: 'いい考えね、沙絵。',
    lit: 'Good idea,=いい考えね / Sae.=沙絵',
  }),
  wr('How about making book jackets out of washi with them?', {
    ja: 'みんなで和紙のブックカバーを作るのはどう？',
    lit: 'How about making=作るのはどうですか / book jackets=ブックカバーを / out of washi=和紙で / with them?=彼らといっしょに',
    st: '[M How] [M {前| about {動名詞| [V making] [O book jackets] [M {前| out of washi}] [M {前| with them}]}}]?',
  }),
  wr('Using washi can be a good experience.', {
    ja: '和紙を使うのは、よい体験になると思う。',
    lit: 'Using washi=和紙を使うことは / can be=なりえます / a good experience.=よい体験に',
    st: '[S {動名詞| [V Using] [O washi]}] [V can be] [C a good experience].',
  }),
  wr('How about trying shodo on washi?', {
    ja: '和紙に書道をしてみるのはどう？',
    lit: 'How about trying=やってみるのはどうですか / shodo=書道を / on washi?=和紙に',
    st: '[M How] [M {前| about {動名詞| [V trying] [O shodo] [M {前| on washi}]}}]?',
  }),
  wr('Your ideas are good.', {
    ja: '2人のアイデアはどちらもいいね。',
    lit: 'Your ideas=あなたたちのアイデアは / are good.=いいです',
    st: '[S Your ideas] [V are] [C good].',
  }),
  wr('Which activity should we choose?', {
    ja: 'どちらの活動を選べばよいでしょうか。',
    lit: 'Which activity=どちらの活動を / should we choose?=私たちは選ぶべきですか',
    st: '[O Which activity] [V should] [S we] [V choose]?',
  }),
  wr('Let’s ask our classmates, too.', {
    ja: 'クラスのみんなにも聞いてみよう。',
    lit: 'Let’s ask=聞いてみましょう / our classmates, too.=クラスメートにも',
    st: '[V Let’s ask] [O our classmates], [M too].',
  }),
]
