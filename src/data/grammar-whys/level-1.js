// 文法で「なぜ？」と思う所の説明（1級）。id は「単元.名前」、q は学習者の疑問、a はその理由、ex は例（英文と和訳）。
// 文を直したら node scripts/grammar-whys.mjs --stamp で読んだ記録を押し直す。

export const GRAMMAR_WHYS_1 = [
  // 1_tense
  {
    id: '1_tense.first',
    q: 'This is the first time の後ろは、なぜ現在完了？',
    a: '「今までの中で、これが1回目」と、今までの経験を数えているからです。過去から今までをふり返るので、have＋過去分詞になります。過去の話なら、was the first time と had＋過去分詞です。',
    ex: [{ en: 'This is the first time I have visited Kyoto.', ja: '京都を訪れるのは、これが初めてだ。' }],
  },
  {
    id: '1_tense.beenprog',
    q: 'will have been serving は、なぜ4語も重なる？',
    a: 'will（これから先）、have been（その時までつながって）、serving（続いている）と、1語ずつ役目があるからです。続いている年数を言うので、終わったことを表す have served より、途中だという感じが出ます。',
  },
  {
    id: '1_tense.now',
    q: 'for decades があると、なぜ過去形ではない？',
    a: '後ろに「まだ意見がまとまっていない」と、今の様子が続いているからです。何十年も前から今までの積み重ねを言うので、have studied にします。過去形だと、もう終わった昔の研究に聞こえます。',
  },
  {
    id: '1_tense.hadhoped',
    q: 'had hoped が、なぜ「できなかった」まで伝わる？',
    a: '「（その時までは）願っていた」と、一段昔に置くからです。その後は願いが続かなかった、つまり、かなわなかったと伝わります。was to have＋過去分詞も、同じように実現しなかった予定を言います。',
  },
  {
    id: '1_tense.long',
    q: 'It will not be long before が、なぜ「まもなく」？',
    a: '「雪がとける前に、長い時間はないだろう」と言っているからです。before の中は、基準になる時を置くだけなので、未来でも現在形です。',
  },
  {
    id: '1_tense.mean',
    q: '気持ちを表す mean が、なぜ進行形になる？',
    a: 'mean to は「〜するつもりだ」で、何週間も「しよう、しよう」と思い続けてきた様子を伝えるからです。ふつう進行形にしない動詞でも、くり返し思っている感じを出すときは使えます。',
  },
  {
    id: '1_tense.without',
    q: 'not a day passes without の文は、なぜ「毎日〜する」と読む？',
    a: '打ち消しが2つあるからです。「思わずに過ぎる日は、ほとんどない」は、「ほとんど毎日思う」と同じになります。these days があるので、今の習慣として現在形にします。',
  },
  {
    id: '1_tense.since',
    q: 'It will be two years since の文は、なぜ since の後ろが過去形？',
    a: 'since の後ろは、数え始めの1点だからです。「来た」のは過去のある時なので過去形、そこから数えて2年になるのは来月なので will be です。',
  },
  {
    id: '1_tense.goingto',
    q: 'was going to だけで、なぜ「しなかった」と伝わる？',
    a: '「その時は、これからするつもりだった」と、過去の予定だけを言っているからです。本当にしたのなら I called you. と言えばすみます。予定の形で止め、but で事情を続けるので、しなかったと分かります。',
  },
  // 1_hedging
  {
    id: '1_hedging.maywell',
    q: 'may well の well は、何を足している？',
    a: '「十分に」です。may だけなら「かもしれない」、well が付くと「そう考えてよい理由が十分にある」となり、確かさが上がります。could well も同じです。',
  },
  {
    id: '1_hedging.soften',
    q: '「〜だ」と言い切らず、なぜ may や seem を使う？',
    a: '手元のしょうこで言えるところまでに、とどめるためです。1つの調査から「必ずそうだ」と言うと、1つの例外で全部がまちがいになります。may や tend to を使うと、「そういう向きがある」と、正しい強さで言えます。',
  },
  {
    id: '1_hedging.would',
    q: 'It would seem は、seem だけより、なぜひかえめ？',
    a: 'would は過去形なので、今の現実から少しはなれた言い方になるからです。「もし私が言うなら、そう見えるでしょう」と一歩さがる気持ちが入ります。',
  },
  {
    id: '1_hedging.likely',
    q: 'likely は to を続けられるのに、probable は、なぜできない？',
    a: 'likely は「〜しそうだ」と、人や物の様子を言えるので、主語にして to 〜 を続けられます。probable は「〜ということが、ありそうだ」と、内容全体を見る語なので、It is probable that の形にします。',
  },
  {
    id: '1_hedging.daresay',
    q: 'I dare say は、なぜ「あえて言う」ではない？',
    a: '「思い切って、そう言ってもかまわないだろう」から、「たぶん〜だろう」という決まった言い方になったからです。I や現在形のまま使い、ほかの形にはしません。',
    ex: [{ en: 'I dare say you are tired.', ja: 'たぶんお疲れでしょう。' }],
  },
  // 1_subjunctive
  {
    id: '1_subjunctive.needbe',
    q: 'if need be は、なぜ is ではなく be？',
    a: '「もし必要があるなら」という仮の話に、昔の英語では原形を使ったからです。その形が、決まった言い方の中にだけ残っています。need は、ここでは「必要」という名詞です。',
  },
  {
    id: '1_subjunctive.passive',
    q: 'that の中が、なぜ be＋過去分詞になる？',
    a: '規則やお金は「変えられる、返される」側だからです。原形を使う決まりなので、is や was ではなく be のまま、過去分詞を続けます。',
  },
  {
    id: '1_subjunctive.was',
    q: 'It is high time の後ろは、なぜ was でもよい？',
    a: '「まだそうなっていない」と、今の事実とちがうことを過去形で示す形です。were も使えますが、今の英語では、単数の主語なら was のほうがふつうです。Were を頭に出す倒置では、was は使えません。',
  },
  {
    id: '1_subjunctive.asthough',
    q: 'as though は、なぜ as if と同じ意味？',
    a: 'though には、昔「もし〜としても」という、if に近い意味があったからです。「まるで〜であるかのように」と、事実とちがう様子を言うので、後ろは were になります。',
  },
  {
    id: '1_subjunctive.ifonly',
    q: 'If only が、なぜ I wish より強い？',
    a: '「〜でありさえすれば」と、条件だけを言って、結果を言わずに終わるからです。言えない残りに、くやしさがこもります。過去のことなら had＋過去分詞です。',
  },
  // 1_optative
  {
    id: '1_optative.may',
    q: '願いを言うのに、なぜ May を文の最初に出す？',
    a: 'ふつうの文（You may 〜）だと、「〜してもよい」「〜かもしれない」と読まれるからです。順を変えて、「これは願いです」と知らせます。疑問文と同じ順ですが、最後に「？」が付きません。',
    ex: [{ en: 'May you be happy!', ja: 'お幸せに！' }],
  },
  {
    id: '1_optative.base',
    q: '主語が単数でも、なぜ動詞に s が付かない？',
    a: '事実ではなく、「そうなりますように」という願いだからです。昔の英語には、願いや求めに使う形があり、それが今の原形と同じ形で残りました。lives や blesses にすると、「長く生きている」と事実を言う文になります。',
    ex: [{ en: 'God bless you. / Long live the king!', ja: '神のお恵みがありますように。／国王万歳。' }],
  },
  {
    id: '1_optative.long',
    q: 'Long live 〜! は、なぜ long が先に来る？',
    a: '「長く」という、いちばん願っていることを頭に出したからです。long が前に出たので動詞が続き、主語は最後に回ります。Long may も、同じように long を前に出した形です。',
  },
  {
    id: '1_optative.forbid',
    q: 'Heaven forbid が、なぜ「〜しませんように」？',
    a: 'forbid は「禁じる」です。「天が、それを禁じてくださいますように」と願うので、「そんなことが起こりませんように」になります。that の中の should は、「まさか〜するなんて」という気持ちを足します。',
  },
  // 1_inversion
  {
    id: '1_inversion.main',
    q: 'Only when や Not until の中は、なぜ語順を変えない？',
    a: 'その部分は「いつ」を言っているだけで、文の中心ではないからです。入れかえるのは、あとに出てくる中心の文の「主語と助動詞」です。どこまでが「いつ」なのかを、まずかっこでくくって読みます。',
    ex: [{ en: '(Only when the report arrived) did the problem become clear.', ja: '報告書が届いて初めて、問題が明らかになった。' }],
  },
  {
    id: '1_inversion.such',
    q: 'Such was his anger の such は、なぜ名詞なしで使える？',
    a: 'such が「それほどのもの」という名詞の役をしているからです。もとは His anger was such that 〜 で、「彼のいかりは、それほどのものだった」。どれほどなのかを that の文が説明します。',
  },
  {
    id: '1_inversion.account',
    q: 'On no account が、なぜ「決して〜ない」？',
    a: 'account は「理由」という意味で使われています。「どんな理由があっても〜ない」と、あらゆる理由を打ち消しているので、強い否定になります。in no case なら「どんな場合でも〜ない」です。',
  },
  {
    id: '1_inversion.most',
    q: '「一度もない」が、なぜ「一番」の意味になる？',
    a: '「これほど感動したことは、今までに一度もない」なら、今回がいちばん上だからです。比べる相手を全部打ち消すと、残った1つが一番になります。',
  },
  // 1_emphasis
  {
    id: '1_emphasis.whatis',
    q: 'What 〜 is で始めると、なぜ強調になる？',
    a: '「必要としているのは」と話題を先に出し、答えを文の最後まで待たせるからです。英語では、文の終わりに置いた語がいちばん目立ちます。It is 〜 that は、反対に、言いたい語を先に見せる言い方です。',
    ex: [{ en: 'What we need is more evidence.', ja: '私たちに必要なのは、もっと多くのしょうこだ。' }],
  },
  {
    id: '1_emphasis.thatwhat',
    q: 'What の場所に、なぜ That を置けない？',
    a: 'needs や objects to の後ろに、「何を」が足りないからです。what は「〜するもの」と、足りない名詞の役も持っています。that はつなぐだけなので、後ろはそろった文でなければなりません。',
  },
  {
    id: '1_emphasis.was',
    q: 'It was と It is は、どう決める？',
    a: '残りの文の時に合わせます。後ろが got や valued と過去なら、It was です。強める語が複数でも、It に合わせて was や is のままにします。',
  },
  {
    id: '1_emphasis.farfrom',
    q: 'far from が、なぜ「決して〜ではない」？',
    a: '「〜から遠くはなれている」が文字どおりの意味だからです。十分だと言える所からずっと遠いので、「まったく十分ではない」となります。not がなくても、強い打ち消しになります。',
  },
  {
    id: '1_emphasis.whatlittle',
    q: 'what little money が、なぜ「わずかな全部」？',
    a: 'what には「〜するだけのもの全部」という意味があるからです。「持っていた分は全部、といっても少しだが」と、little で少なさを足しています。',
  },
  {
    id: '1_emphasis.how',
    q: 'the way と how を、なぜ重ねられない？',
    a: 'どちらも「〜するしかた」という意味だからです。how の代わりに that を置くか、the way のすぐ後ろに文を続けます。',
  },
  {
    id: '1_emphasis.does',
    q: '強めの does は、何に合わせる？',
    a: '主語に合わせます。強めるために入れても、疑問文の do や does と同じ働きなので、主語が複数なら do です。',
    ex: [{ en: 'The report does show that more research is needed.', ja: 'その報告書は、さらに研究が必要だと確かに示している。' }],
  },
  {
    id: '1_emphasis.noneother',
    q: 'none other than が、なぜ「ほかでもない」？',
    a: '「ケンより別の人は、だれもいない」と言っているからです。ほかの人を全部打ち消して、「まさにケンその人だ」と強めます。',
  },
  {
    id: '1_emphasis.nothingshort',
    q: 'nothing short of が、なぜ「まさに〜だ」？',
    a: 'short of は「〜に足りない」です。「奇跡に足りないところは、何もない」と言っているので、奇跡と呼べる所まで十分に届いている、つまり「まさに奇跡だ」と強めることになります。',
  },
  {
    id: '1_emphasis.alldid',
    q: 'All he did was の後ろに、なぜ動詞の原形が来る？',
    a: 'All he did は「彼がしたことの全部」で、その中身を was の後ろに置くからです。「した」は did がもう表しているので、後ろは動作の名前だけを原形で言えます。to を付けて to complain としてもかまいません。',
  },
  // 1_relapp
  {
    id: '1_relapp.extent',
    q: 'the extent to which の to は、どこから来た？',
    a: 'to some extent（ある程度まで）の to です。「どの程度まで変えられたか」の「程度まで」が前へ出て、to と which がいっしょに動きました。まとまり全体で「どの程度〜か」という名詞になります。',
    ex: [{ en: 'The data were changed to some extent. → the extent to which the data were changed', ja: 'データが変えられた程度' }],
  },
  {
    id: '1_relapp.where',
    q: 'case や point は場所ではないのに、なぜ where？',
    a: '「その場合に」「その段階で」と、中に入りこんで考える所を、場所と同じように見るからです。後ろの文に足りない名詞がないので、which ではなく、「そこで」の意味をもつ where になります。',
  },
  {
    id: '1_relapp.as',
    q: 'such の後ろでは、なぜ that ではなく as を使う？',
    a: 'such は「そのような」と、例になる相手を求める語だからです。as は「〜と同じような」と、その相手を受けます。as が need の目的語の役もしているので、後ろに them は置きません。',
  },
  {
    id: '1_relapp.asisoften',
    q: 'As is often the case の as は、何を受ける？',
    a: '後ろに来る文の内容、「彼がまた、おくれて来た」です。「それは、よくある場合だが」と、先に感想を言っています。which は前の文を受けますが、as は文の前にも置けます。',
  },
  {
    id: '1_relapp.than',
    q: 'than の後ろに、なぜ主語がない？',
    a: 'than が「必要だった分よりも」と、主語の役までしているからです。比べる「量」が主語だと分かるので、it や what は入れません。',
  },
  {
    id: '1_relapp.but',
    q: 'no one but knew の but が、なぜ「〜しない」？',
    a: 'この but は「〜でないような」という、打ち消しの入った昔からの使い方だからです。「知らないような人は、だれもいない」なので、not を重ねません。',
  },
  {
    id: '1_relapp.double',
    q: '打ち消しが2つあると、なぜ「どれも〜だ」になる？',
    a: '「例外を持たない規則は、1つもない」なら、残るのは例外を持つ規則だけだからです。1つずつ順に打ち消すと、強い肯定になります。',
  },
  {
    id: '1_relapp.onlyone',
    q: 'the only one of the students who の動詞は、なぜ単数？',
    a: '「話すのは1人だけ」と言っているので、who が受けるのは students ではなく one だからです。the only がなければ、「〜する学生たちのうちの1人」となり、複数で受けます。',
  },
  {
    id: '1_relapp.whichcase',
    q: 'in which case は、なぜ which のすぐ後ろに名詞が来る？',
    a: 'この which が「その」と、case を説明しているからです。in that case（その場合には）の that を which に変えると、前の文につなぐ働きが加わって、「そして、その場合には」となります。',
  },
  // 1_comparison
  {
    id: '1_comparison.because',
    q: 'all the more や none the less のあとに、なぜ理由が続く？',
    a: 'the が「その分だけ」と言っているので、どの分なのかを説明する必要があるからです。文で言うなら because、名詞や ing 形で言うなら for を使います。',
  },
  {
    id: '1_comparison.nonethe',
    q: 'none the less が、なぜ「それでも変わらない」？',
    a: '「その分だけ少なくなることは、まったくない」と言っているからです。短いという理由があっても、値打ちは減らないので、「短くても、やはり価値がある」となります。',
  },
  {
    id: '1_comparison.latin',
    q: 'superior に、なぜ more を付けない？',
    a: 'superior は、もともと「より上の」という比較の形だからです。more を付けると「より」が2回になります。差の大きさを言いたいときは、far や decidedly のような語で強めます。',
  },
  {
    id: '1_comparison.prefer',
    q: 'prefer A to B は、なぜ than ではなく to？',
    a: 'prefer は「前に置く」という意味から来た語で、「B に対して、A を前に置く」と考えるからです。この to は前置詞なので、動詞を比べるときは ing 形にします。',
  },
  {
    id: '1_comparison.twice',
    q: 'twice longer as は、なぜいけない？',
    a: 'as は「同じくらい」を作る語で、間にはもとの形しか置けないからです。「同じ長さ、その2倍」と考えて、twice を as long as の前に置きます。',
  },
  {
    id: '1_comparison.second',
    q: 'second to none が、なぜ「一番」？',
    a: '「2番目になる相手が、だれもいない」と言っているからです。自分より上の人がいないので、いちばん上になります。',
    ex: [{ en: 'He is second to none at mathematics.', ja: '彼は数学ではだれにも負けない。' }],
  },
  {
    id: '1_comparison.sooner',
    q: 'sooner は「より早く」なのに、なぜ「むしろ」？',
    a: '「タクシーに乗るより、歩くほうを先に選ぶ」と考えるからです。早く手をのばすほうが、好きなほうです。would の後ろなので、比べる2つは原形にします。',
  },
  {
    id: '1_comparison.looks',
    q: 'harder than it looks は、なぜ looks で終わってよい？',
    a: 'looks の後ろの「難しく」は、前の harder でもう分かるからです。比べているのは、本当の難しさと、見かけの難しさです。くり返しになる語は、than の後ろでは言いません。',
  },
  // 1_agreement
  {
    id: '1_agreement.morethan',
    q: '2人以上なのに、なぜ has？',
    a: '動詞が、すぐ前にある one applicant という単数の名詞の形に合わせるからです。意味は複数でも、one の付いた形のほうに合わせる決まりです。',
  },
  {
    id: '1_agreement.numberof',
    q: 'A number of と The number of は、なぜ反対になる？',
    a: '話の中心がちがうからです。a number of は「多くの」と、後ろの名詞を説明するだけなので、複数の名詞が中心です。the number of は「〜の数」で、数という1つのものが中心なので単数です。',
    ex: [{ en: 'A number of students have come. / The number of students has risen.', ja: '多くの学生が来た。／学生の数が増えた。' }],
  },
  {
    id: '1_agreement.manya',
    q: 'Many a student は「多くの」なのに、なぜ単数？',
    a: 'a が付いているので、「1人の学生、また1人」と、1人ずつ思いうかべる言い方だからです。名詞も動詞も単数の形にします。',
  },
  {
    id: '1_agreement.there',
    q: 'There の文の動詞は、何に合わせる？',
    a: '後ろに来る、本当の主語に合わせます。there は場所を取っているだけで、数を持っていません。remain や exist のような「ある、残る」の動詞でも同じです。',
  },
  {
    id: '1_agreement.what',
    q: 'What we need most の後ろは複数なのに、なぜ is？',
    a: 'What 〜 のまとまりを、「いちばん必要なもの」という1つの事がらと見るからです。is の後ろの teachers ではなく、前にある主語で決めます。',
  },
  {
    id: '1_agreement.oneidea',
    q: 'and でつないでいるのに、なぜ単数？',
    a: '2つのものではなく、「ゆっくり着実に進むこと」という1つのやり方だからです。and があっても、1つのまとまりを表すときは単数で受けます。',
  },
  {
    id: '1_agreement.each',
    q: 'each や every は、なぜ単数？',
    a: '全体ではなく、1つずつ取り出して見る語だからです。of the members と複数が続いても、中心は Each です。',
  },
  {
    id: '1_agreement.police',
    q: 'The police は s がないのに、なぜ are？',
    a: 'police は、1人の警官ではなく「警察の人たち」という集まりを表す語だからです。いつも大勢の人と考えて、複数で受けます。1人を言うときは a police officer です。',
  },
  // 1_determiners
  {
    id: '1_determiners.bothneither',
    q: 'both は複数なのに、neither はなぜ単数？',
    a: 'both は「2つとも」と、合わせて見ます。neither は「こちらも、あちらも〜ない」と、1つずつ見て打ち消します。そのため、かたい書き言葉では neither を単数で受けます。',
  },
  {
    id: '1_determiners.all',
    q: 'all は、なぜ the の前に置く？',
    a: 'the students で「その学生たち」というまとまりが、もうできているからです。all は、そのまとまりの外から「全部」とくくります。both や half も同じで、the の前に置きます。',
    ex: [{ en: 'all the students / both my parents', ja: 'その学生たち全員／私の両親2人とも' }],
  },
  {
    id: '1_determiners.uncount',
    q: 'information や advice には、なぜ many を使えない？',
    a: '1つ、2つと区切れない、中身のまとまりだからです。量として見るので much や a lot of を使い、複数の s も付けません。',
  },
  {
    id: '1_determiners.either',
    q: 'either side が、なぜ「両側」にもなる？',
    a: '「どちらの側を取って見ても」と、1つずつ見ているからです。どちらを見ても木があるので、結局は両側にあることになります。1つずつ見る語なので、side は単数です。',
  },
  {
    id: '1_determiners.everyother',
    q: 'every other week が、なぜ「1週間おき」？',
    a: 'other は「もう一方の」です。2つを1組にして、そのうちの片方の週だけを、くり返し選んでいきます。',
  },
  {
    id: '1_determiners.mostof',
    q: 'most of の後ろに、なぜ the が要る？',
    a: 'of は「決まった全体の中の」と、範囲を示すからです。範囲が決まっていないと、その「大部分」も決まりません。the や my を付けて、どの家具のことかを決めます。of がなければ most furniture と言えます。',
  },
  {
    id: '1_determiners.hardlyany',
    q: 'hardly any が、なぜ「ほとんど〜ない」？',
    a: 'hardly が「ほとんど〜ない」と打ち消し、any が「1つでも」と範囲を広げるからです。1つでもあったとは、ほとんど言えない、となります。not は付けません。',
    ex: [{ en: 'There were hardly any seats left.', ja: '席はほとんど残っていなかった。' }],
  },
  {
    id: '1_determiners.everyten',
    q: 'every の後ろは単数のはずなのに、なぜ ten minutes？',
    a: '「10分間」を1つのまとまりと見て、それをくり返しているからです。every（毎回の）＋ten minutes（10分というまとまり）で、「10分ごとに」となります。',
  },
  // 1_ellipsis
  {
    id: '1_ellipsis.doso',
    q: '動作のくり返しには、なぜ it ではなく do so？',
    a: 'it は名詞を受ける語で、「報告書を出す」という動作全体は受けられないからです。do が動作を、so が「そのように」と中身を受け、2語で前の動作をまとめて言います。',
  },
  {
    id: '1_ellipsis.stand',
    q: 'than の後ろに、なぜ was や did だけが残る？',
    a: 'cautious や worked をくり返さなくても分かるからです。それでも、「いつのことか」は言わないと伝わらないので、時を示す be動詞や did だけを残します。一般動詞の代わりには did や does を使います。',
    ex: [{ en: 'He works harder than he did.', ja: '前よりよく働く。' }],
  },
  {
    id: '1_ellipsis.parallel',
    q: 'and で並べる語の形を、なぜそろえる？',
    a: 'to が、並んだ動詞の全部にかかっているからです。to reduce、(to) improve、(to) protect と、どれも to につなげて読める形でなければなりません。1つだけ名詞にすると、そこでつながらなくなります。',
  },
  {
    id: '1_ellipsis.gap',
    q: 'Some 〜, and others の後ろに、なぜ動詞がない？',
    a: '前の文と同じ came だからです。並べた2つ目の文では、同じ動詞をくり返さず、ちがう所の「だれが」「どうやって」だけを言います。',
  },
  {
    id: '1_ellipsis.more',
    q: 'what is more は、なぜ「そのうえ」？',
    a: '「さらに多くあることには」という意味で、次に足すことを先に知らせているからです。文の途中に入れた言葉なので、コンマではさみます。',
  },
  {
    id: '1_ellipsis.hers',
    q: 'from her では、なぜいけない？',
    a: '「私の意見」と「彼女（という人）」を比べることになるからです。hers は「彼女のもの」で、her opinion の2語を1語で言っています。',
  },
  {
    id: '1_ellipsis.so',
    q: 'I hope so の so や、I’m afraid not の not は、何の代わり？',
    a: 'that から始まる文全体の代わりです。肯定の内容なら so、否定の内容なら not で受けます。I’m afraid は「残念だが」なので、not と合わせて「残念ながら、そうしません」となります。',
  },
  {
    id: '1_ellipsis.asprep',
    q: '規則やきかいが主語のとき、なぜ accepted と過去分詞？',
    a: '規則は、人に「受け入れられる」側だからです。省いた it is を足して、If it is accepted と元の文にもどすと、受け身だと分かります。',
  },
  // 1_usage
  {
    id: '1_usage.lest',
    q: 'lest の後ろは、なぜ原形？',
    a: '「そうならないように」と、まだ起きていないことを言うからです。事実ではないので、should＋原形か、should を省いた原形を使います。lest が「〜しないように」と打ち消しを持っているので、not は付けません。',
  },
  {
    id: '1_usage.asitwere',
    q: 'as it were は、なぜ was ではなく were？',
    a: '「本当はちがうが、仮にそうであるかのように」という意味だからです。事実とちがうことを言う昔の形の were が、決まった言い方の中に残っています。「いわば」と、たとえだと知らせます。',
  },
  {
    id: '1_usage.provided',
    q: 'provide は「あたえる」なのに、provided が、なぜ「〜ならば」？',
    a: '「〜ということが、前もって用意されていれば」という意味からです。that の中が、許すための条件になります。if よりも、「それが守られるかぎり」という感じが強くなります。',
  },
  {
    id: '1_usage.notwith',
    q: 'notwithstanding は、なぜ「〜にもかかわらず」？',
    a: 'withstand は「さからって立つ、たえる」です。not が付いて「反対が、さからう力にならないまま」となり、「反対があっても」という意味の前置詞になりました。後ろは名詞です。',
  },
  {
    id: '1_usage.insofar',
    q: 'insofar as は、なぜ「〜する限り」？',
    a: 'in（中で）、so far（そこまでの広がり）、as（〜と同じだけ）が1つになった語です。「〜する、その広がりの中では」と、言えることの範囲を区切ります。',
  },
  {
    id: '1_usage.suffice',
    q: 'Suffice it to say は、なぜ動詞で始まる？',
    a: '「〜と言うことで足りるとしておこう」と、願いや提案を表す昔の形だからです。suffice は「足りる」で、it は後ろの to say 〜 を受けています。事実を言うのではないので、s は付きません。',
  },
  {
    id: '1_usage.bethat',
    q: 'Be that as it may は、どういう組み立て？',
    a: '「それ（that）が、どうであろうと（as it may be）、そうであるとしておこう（be）」という、ゆずる言い方です。前の話を深く追わずに、「それはともかく」と、本題へ進みます。',
  },
  {
    id: '1_usage.practically',
    q: 'nothing の前に、なぜ形容詞ではなく副詞を置く？',
    a: 'nothing の「ゼロである度合い」を言うからです。practically は「実際のところは」から「ほとんど」になりました。「ほとんどゼロ」と、程度を足すのは副詞の仕事です。',
  },
  {
    id: '1_usage.prep',
    q: 'contingent や impression の相手は、なぜ on？',
    a: 'on は「上にくっついて」です。土台の上に立っているので「〜しだいだ」、心の上に跡を残すので「印象をあたえる」と考えます。光を上に当てる shed light on も同じです。',
  },
  {
    id: '1_usage.open',
    q: 'be open to の to は、何？',
    a: '「〜に対して」と、受け入れる相手を示す前置詞です。「反対の声に対して開いている」から、「反対される余地がある」となります。後ろは名詞です。',
  },
  {
    id: '1_usage.collocation',
    q: '日本語では同じ「あたえる、する」でも、なぜ動詞が決まっている？',
    a: '英語では、名詞ごとに、よく組になる動詞が決まっているからです。damage、good、favor は、働きかけの結果をもたらす do と組になります。名詞だけでなく、動詞といっしょに1つのまとまりで覚えます。',
  },
  {
    id: '1_usage.advantage',
    q: 'take advantage of は、なぜ「利用する」？',
    a: 'advantage は「有利な点」です。「機会から、有利な点を取り出して自分のものにする」と考えるので、「生かす」になります。どこから取るのかを of で示します。',
  },
  {
    id: '1_usage.comes',
    q: 'come into effect は、なぜ受け身にしない？',
    a: 'come は「（ある状態に）入る」と、自分で動くことを表し、目的語がないからです。受け身は、目的語を主語にして作る形です。人が主語なら put 〜 into effect（〜を実施する）と言えます。',
  },
  {
    id: '1_usage.bear',
    q: 'bear in mind that は、なぜ that がはなれている？',
    a: 'もとは bear 〜 in mind（〜を心の中に持っておく）だからです。「〜」が長い文なので、in mind を先に言い、中身を後ろへ回しました。',
  },
  {
    id: '1_usage.allow',
    q: 'allow の後ろは、なぜ「人＋to 〜」？',
    a: '人に「〜してよい」と許して、これからの動作へ向かわせるからです。向かう先を to で示します。人を言わないときは、allow smoking のように ing 形を使います。',
  },
  {
    id: '1_usage.getdown',
    q: 'get you down は、なぜ「落ちこませる」？',
    a: 'get は「ある状態にする」、down は「下がった」です。気持ちを下がった状態にするので、「落ちこませる」になります。日本語の「気持ちが落ちる」と同じ見方です。',
  },
  {
    id: '1_usage.being',
    q: 'used to being teased は、なぜこんなに重なる？',
    a: '1つずつ役目があるからです。be used to（〜に慣れている）の to は前置詞なので、後ろは ing 形です。からかわれる側なので、受け身の「be＋過去分詞」の be を being にしています。',
  },
  {
    id: '1_usage.manage',
    q: 'I can manage. は、なぜ「何を」を言わなくてよい？',
    a: 'manage は「何とかうまくやる」という意味で、何をやるのかは、その場の話から分かるからです。かばんの話をしていれば「自分で何とか運べます」と伝わります。することを言うときは manage to＋原形です。',
  },
]
