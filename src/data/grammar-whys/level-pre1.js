// 文法で「なぜ？」と思う所の説明（準1級）。id は「単元.名前」、q は学習者の疑問、a はその理由、ex は例（英文と和訳）。
// 文を直したら node scripts/grammar-whys.mjs --stamp で読んだ記録を押し直す。

export const GRAMMAR_WHYS_PRE1 = [
  // pre1_modal
  {
    id: 'pre1_modal.ought',
    q: 'ought だけ、なぜ to が付く？',
    a: 'ought は、もともと owe（借りがある、〜する義務を負う）の過去形だった動詞だからです。「〜する義務がある」と、することを to でつないだ形が残っています。ほかの助動詞には、この to はありません。',
  },
  {
    id: 'pre1_modal.maywell',
    q: 'may well は、なぜ「〜するのももっともだ」？',
    a: 'may は「〜してもよい、〜かもしれない」、well は「十分に」です。「十分に、そうしてよい理由がある」から「もっともだ」、「十分にありうる」から「おそらく〜だろう」になります。',
  },
  {
    id: 'pre1_modal.too',
    q: 'cannot 〜 too が、なぜ「いくら〜してもよい」？',
    a: '「注意深すぎる、ということはありえない」と言っているからです。どれだけ注意しても「やりすぎ」にはならないので、「いくら注意してもよい」となります。',
  },
  {
    id: 'pre1_modal.aswell',
    q: 'might as well は、なぜ「〜したほうがましだ」？',
    a: 'as well は「同じくらいよく」です。「（しないのと）同じくらいよいのだから、したほうがいい」という、消極的なすすめになります。後ろに as B があれば「Bするのは、Aするのと同じようなものだ」となり、might で、ありえないほどの例だと示します。',
  },
  {
    id: 'pre1_modal.rather',
    q: 'would rather A than B に、なぜ to がない？',
    a: 'would が助動詞なので、後ろは原形になるからです。rather は「むしろ、どちらかと言えば」という副詞で、間に入っているだけです。than の後ろも、比べる相手なので同じ原形にそろえます。',
  },
  {
    id: 'pre1_modal.base',
    q: 'that の中が、なぜ原形になる？',
    a: '「そうなるべきだ」と求めている内容で、まだ本当のことではないからです。今の事実なら is や stops となりますが、事実ではないので、時も主語も示さない原形を使います。昔の英語の、願いや要求を表す形が残ったものです。',
    ex: [{ en: 'He insisted that she stop smoking.', ja: '彼は、彼女がたばこをやめるよう求めた。' }],
  },
  {
    id: 'pre1_modal.shouldodd',
    q: '「すべき」ではない should が、なぜ使われる？',
    a: '「まさか〜するなんて」と、考えにくいことを頭の中で取り上げているからです。strange や surprising のように、気持ちを表す語の後ろで使います。過去のことなら should have＋過去分詞です。',
  },
  {
    id: 'pre1_modal.dare',
    q: 'How dare you の後ろは、なぜ to のない原形？',
    a: 'ここの dare は「思い切って〜する」という助動詞だからです。助動詞なので、you の前に出て、後ろは原形になります。「どうして、そんなことが思い切ってできるのか」と聞くことで、怒りを伝えます。',
  },
  {
    id: 'pre1_modal.wont',
    q: '物が主語なのに、won’t がなぜ「どうしても〜しない」？',
    a: 'will には「〜しようとする」という、意志の意味があるからです。打ち消すと「〜しようとしない」になります。押しても動かないドアを、言うことを聞かない人のように見て「どうしても開かない」と言います。',
  },
  {
    id: 'pre1_modal.might',
    q: 'might は過去形なのに、なぜ今のことに使える？',
    a: '過去の話をしているのではなく、過去形にして現実から少しはなし、「もしかすると」と自信を弱めているからです。今のことを言うので、後ろは have＋過去分詞ではなく、原形にします。',
  },
  // pre1_subjunctive
  {
    id: 'pre1_subjunctive.rathersubj',
    q: 'would rather の後ろが文だと、なぜ過去形？',
    a: '相手はまだそうしていない、つまり今の事実とちがうことを願っているからです。「できれば〜してくれるほうがいいのに」と、ひかえめに頼む言い方になります。同じ人がするなら、would rather＋原形です。',
  },
  {
    id: 'pre1_subjunctive.ifnot',
    q: 'If it were not for は、なぜ「〜がなければ」？',
    a: 'it は、その場の事情をぼんやり指します。「事情が、この地図のおかげでなかったら」ということから、「この地図がなければ」になりました。今のことなら were、過去のことなら had been を使います。',
  },
  {
    id: 'pre1_subjunctive.otherwise',
    q: 'if がないのに、なぜ would have を使う？',
    a: 'otherwise が「もしそうでなかったら」という条件を、1語で言っているからです。前の文は本当のこと、後ろの文は、それがなかった場合の想像です。',
  },
  {
    id: 'pre1_subjunctive.hidden',
    q: '主語や With 〜 だけで、なぜ仮定だと分かる？',
    a: '後ろに would や could があるからです。「本当の友だちなら」「もう少し注意していれば」という条件が、名詞や前置詞のまとまりの中にかくれています。if の文に直して読むと、意味がはっきりします。',
  },
  {
    id: 'pre1_subjunctive.last',
    q: 'the last person が、なぜ「最もしそうにない人」？',
    a: 'しそうな人から順に並べると、その人は最後になるからです。「うそをつく人の列の、いちばん後ろ」と考えます。',
  },
  {
    id: 'pre1_subjunctive.shouldif',
    q: 'If you should と Should you は、どちらも正しい？',
    a: '意味は同じです。If を省いたときだけ、その代わりに should を主語の前に出します。空所のあとが you should とふつうの順なら、If が残っている形です。',
  },
  // pre1_beto
  {
    id: 'pre1_beto.can',
    q: 'not や nowhere と to be 〜 が、なぜ「できない」の意味になる？',
    a: '「〜される方向へ向かっているものが、1つもない、どこにもない」と言っているからです。どんなに耳をすましても聞かれる音がなければ「聞こえない」、どこをさがしても見られる所がなければ「見つからない」になります。打ち消しと受け身がそろうと、この意味になることが多いです。',
  },
  {
    id: 'pre1_beto.intent',
    q: 'if の中の be to は、なぜ「〜したいなら」？',
    a: '「成功するほうへ向かっているのなら」と言っているからです。そうなるつもりがあるなら、と考えて、もう一方の文に must や need を使って必要なことを言います。',
  },
  {
    id: 'pre1_beto.subject',
    q: 'subject to の後ろは、なぜ名詞？',
    a: 'この to は「〜に対して」という前置詞だからです。subject は「〜の下に置かれた」という形容詞で、「見直しを受ける立場にある」となります。be to＋原形とは、形が似ているだけです。',
  },
  {
    id: 'pre1_beto.washave',
    q: 'was to have visited は、なぜ「行かなかった」まで伝わる？',
    a: 'was to visit は「行くことになっていた」、そこへ have＋過去分詞を重ねると「もうすんでいるはずだった」となるからです。今わざわざ言うのは、そうならなかったからだ、と伝わります。',
  },
  // pre1_speech
  {
    id: 'pre1_speech.to',
    q: 'tell や warn の後ろは、なぜ「人＋to 〜」？',
    a: '相手に働きかけて、これからする動作へ向かわせる動詞だからです。人をすぐ後ろに置き、向かう先を to で示します。「〜しないように」なら、to の前に not を置いて、その動作を打ち消します。',
  },
  {
    id: 'pre1_speech.ing',
    q: 'deny や admit の後ろは、なぜ to ではなく ing？',
    a: '否定したり認めたりするのは、もうあったことだからです。to はこれからのことに向かい、ing は「〜したこと」と、もうある事がらを名詞にします。',
  },
  {
    id: 'pre1_speech.having',
    q: 'copying でもよいのに、なぜ having copied？',
    a: '否定した時より前にしたことだと、はっきり示すためです。ing 形だけでは時が分からないので、完了の have＋過去分詞を ing にします。文を見て前だと分かるときは、copying だけでもかまいません。',
  },
  {
    id: 'pre1_speech.believed',
    q: 'is believed to have reduced は、なぜこんなに長い？',
    a: 'It is believed that it reduced waste. を、1つの主語にまとめた形だからです。「信じられている」のは今なので is believed、減らしたのは前なので to have reduced と、2つの時を別々に示しています。',
  },
  {
    id: 'pre1_speech.congrat',
    q: 'congratulate と celebrate は、なぜ使い分ける？',
    a: '相手がちがうからです。congratulate は「人」を祝い、その理由を on で足します。celebrate は「誕生日や勝利」のような出来事を祝います。',
  },
  {
    id: 'pre1_speech.words',
    q: '伝えるとき、なぜ here や tomorrow まで変わる？',
    a: '話す人も、場所も、日も変わっているからです。言った人の「ここ」は、伝える人には「そこ」、言った日の「明日」は「その次の日」になります。伝える人の目で言い直します。',
  },
  {
    id: 'pre1_speech.explain',
    q: 'explain us と、なぜ言えない？',
    a: 'explain は「内容を説明する」動詞で、すぐ後ろに来るのは説明する内容だからです。相手は to us と足します。tell のように、人を先に置くことはできません。',
  },
  {
    id: 'pre1_speech.adverb',
    q: 'asked me のあとに、なぜ副詞の directly が入る？',
    a: '「私にたずねた」「結婚しているかどうかを」と、文の骨組みがもうそろっているからです。残るのは、たずね方を説明する語だけです。',
  },
  {
    id: 'pre1_speech.apolog',
    q: 'apologize の後ろに、なぜ for と being が来る？',
    a: 'apologize は「あやまる」という動きだけの動詞なので、理由を for で足します。for は前置詞なので、後ろは ing 形です。打ち消すときは、not を being の前に置きます。',
  },
  // pre1_partconst
  {
    id: 'pre1_partconst.adv',
    q: 'speaking の前は、なぜ general ではなく generally？',
    a: '「どのように言うか」を説明しているからです。動作の様子を言うのは副詞です。「一般的に話すと」「厳密に話すと」となります。',
  },
  {
    id: 'pre1_partconst.weather',
    q: 'Weather permitting は、なぜ permitted ではない？',
    a: '天気は、許される側ではなく「許す」側だからです。If the weather permits を短くした形で、文の主語とちがうので、Weather を分詞の前に残しています。',
  },
  {
    id: 'pre1_partconst.haste',
    q: 'in haste の in は、何？',
    a: '「〜の状態の中で」です。急いでいる状態の中で書いた、と考えます。haste は形のない名詞なので、a は付きません。in a hurry も同じ意味です。',
  },
  {
    id: 'pre1_partconst.result',
    q: 'コンマのあとの leaving は、なぜ「そして〜した」と読む？',
    a: '分詞は、前の文と同時か、すぐ続いて起きたことを付け足せるからです。「逃げて、ドアを開けたままにした」と、前から順に読みます。',
  },
  {
    id: 'pre1_partconst.saidthat',
    q: 'Having said that が、なぜ「そうは言っても」？',
    a: '「それを言い終えたうえで」が、文字どおりの意味です。いったん言ったことを認めてから、別の考えを続けるので、「とは言うものの」となります。',
  },
  {
    id: 'pre1_partconst.taking',
    q: 'taking into consideration his age は、なぜ his age が後ろにある？',
    a: 'もとは take his age into consideration です。into consideration を先に言って、伝えたい his age を後ろに回しています。目的語があるので、受け身の Taken ではなく Taking です。',
  },
  {
    id: 'pre1_partconst.cond',
    q: '分詞が「もし〜すれば」の意味になるのは、どんなとき？',
    a: '後ろの文に will や can があり、これから起きることを言うときです。分詞は意味を1つに決めていないので、時か、理由か、条件かは、後ろの文との関係で決めます。',
  },
  {
    id: 'pre1_partconst.though',
    q: 'though の後ろに、なぜ exhausted だけが来る？',
    a: 'we were が省かれているからです。後ろの文の主語と同じで、動詞が be動詞なら、言わなくても分かります。though を残すのは、「つかれていたけれど」という逆のつながりを、はっきりさせるためです。',
  },
  // pre1_absolute
  {
    id: 'pre1_absolute.subj',
    q: '分詞の前に、なぜ別の主語を残す？',
    a: '分詞だけにすると、後ろの文の主語がした動作だと読まれるからです。Being fine, we went hiking. では「私たちが晴れていた」になってしまいます。主語がちがうときは、省かずに分詞の前へ残します。',
    ex: [{ en: 'Because the weather was fine, we went hiking. → The weather being fine, we went hiking.', ja: '天気がよかったので、ハイキングに行った。' }],
  },
  {
    id: 'pre1_absolute.being',
    q: 'was や is を、なぜそのまま使えない？',
    a: '接続詞がないのに動詞が2つあると、文を2つ、つなぐ語なしで並べたことになるからです。片方を being のような分詞に変えると、もう一方の文を説明するまとまりになります。',
  },
  {
    id: 'pre1_absolute.there',
    q: 'There being の there は、なぜ残る？',
    a: 'There is 〜 の文では、there が主語の場所に座っているからです。主語がちがうときは残す、という決まりのとおり、there を being の前に残します。',
  },
  {
    id: 'pre1_absolute.pp',
    q: 'being ではなく、過去分詞だけになるのは、なぜ？',
    a: '分詞の前の名詞が「される」側だからです。The data being collected の being は意味が軽いので省き、過去分詞だけを残します。物事は「考えられる」、仕事は「される」側です。',
  },
  {
    id: 'pre1_absolute.permit',
    q: 'Weather permitting は、なぜ permitted ではない？',
    a: '天気は「許す」側だからです。If the weather permits（天気が許すなら）を短くした、決まった言い方です。',
  },
  {
    id: 'pre1_absolute.equal',
    q: 'Other things being equal が、なぜ「もし」の意味になる？',
    a: '分詞は、時か理由か条件かを決めていないからです。後ろの文が「いつもそう選ぶ」という内容なので、「ほかの条件が同じなら」と読みます。',
  },
  {
    id: 'pre1_absolute.set',
    q: 'set about が、なぜ「取りかかる」？',
    a: 'set は「ある状態に置く」、about は「〜のまわりに」です。仕事のまわりに自分を置いて動き出す様子から、「始める」になりました。',
  },
  // pre1_with
  {
    id: 'pre1_with.side',
    q: '分詞は、ing と過去分詞のどちらにする？',
    a: 'with の後ろの名詞を主語にして、短い文を作ってみます。The engine is running.（自分で動く）なら ing、Her arms are folded.（組まれている）なら過去分詞です。文の主語ではなく、with のすぐ後ろの名詞で決めます。',
  },
  {
    id: 'pre1_with.adj',
    q: '分詞ではなく、full や on だけでもよいのは、なぜ？',
    a: '「口＝いっぱい」「明かり＝ついている」と、名詞の様子が分かればよいからです。間の being を省いた形なので、形容詞でも、on のような副詞でも、in his hand のような場所の語句でも置けます。',
  },
  {
    id: 'pre1_with.verb',
    q: 'with のまとまりのあとに、なぜ文の動詞が要る？',
    a: 'with で始まる部分は、様子を足す説明で、文ではないからです。continuing も文の動詞ではありません。主語のあとに、時に合わせた動詞を置いて、初めて文になります。',
  },
  {
    id: 'pre1_with.reason',
    q: 'with が、なぜ理由にもなる？',
    a: '「大勢が見ている状態で、緊張した」と並べると、見られていることが原因だと分かるからです。with は様子を足すだけで、理由かどうかは、2つの内容の関係から読み取ります。',
  },
  // pre1_chainrel
  {
    id: 'pre1_chainrel.insert',
    q: 'who のあとに、なぜ I thought が割りこむ？',
    a: '元の文が I thought (that) he was honest. だからです。he が who に変わって前へ出ると、残りは I thought was honest となり、who のすぐ後ろに I thought が来ます。「（私が思うに）」と、かっこに入れて読みます。',
    ex: [{ en: 'I thought he was honest. → the man who I thought was honest', ja: '正直だと私が思った男の人' }],
  },
  {
    id: 'pre1_chainrel.case',
    q: 'who と whom は、どう決める？',
    a: 'I thought を取りのぞいて、後ろで何が足りないかを見ます。すぐ動詞が来るなら主語が足りないので who、主語と動詞があって目的語が足りないなら whom です。I thought の目的語に見えても、つられないようにします。',
  },
  {
    id: 'pre1_chainrel.it',
    q: 'it was と、なぜ it を入れてはいけない？',
    a: 'that が、もう was の主語の役をしているからです。it を入れると、同じ店を2回言うことになります。',
  },
  {
    id: 'pre1_chainrel.dyt',
    q: 'do you think が、なぜ疑問詞の後ろに来る？',
    a: '聞きたいのは「だれが」で、「はい・いいえ」ではないからです。答えてほしい who を最初に出し、do you think を続けます。Do you think who 〜? とすると、「はい」と答える質問の形になってしまいます。',
  },
  {
    id: 'pre1_chainrel.agree',
    q: 'need や works の形は、何に合わせる？',
    a: 'はさまった I think ではなく、先行詞に合わせます。who や that は、先行詞の代わりの主語だからです。problems なら need、the person なら works です。',
  },
  {
    id: 'pre1_chainrel.tobe',
    q: 'believe のあとに、なぜ to be が残る？',
    a: '元の形が You believe it to be right.（それを正しいと信じる）だからです。it が what に変わって前へ出て、to be right がそのまま残りました。',
  },
  {
    id: 'pre1_chainrel.valuable',
    q: 'which he thought was の文では、なぜ本当に価値があるとは言えない？',
    a: '「彼がそう思った」と、考えた人をはさんでいるからです。書き手が事実だと言っているのではなく、彼の考えとして伝えています。',
  },
  // pre1_compound
  {
    id: 'pre1_compound.ever',
    q: '-ever が付くと、なぜ「〜しても、〜でも」になる？',
    a: 'ever は「どんな時でも、どれでも」と、限りを外す語だからです。who（だれ）に付くと「だれであっても」、where（どこ）に付くと「どこであっても」となります。',
  },
  {
    id: 'pre1_compound.two',
    q: '「〜する人はだれでも」と「だれが〜しても」は、どう見分ける？',
    a: 'そのまとまりが、文の主語や目的語になっていれば「〜する人はだれでも」です。取っても残りだけで文が成り立てば、「だれが〜しても」と条件を足しています。コンマがあれば、たいてい後のほうです。',
    ex: [{ en: 'Whoever comes will be welcome. / Whoever comes, I won’t open the door.', ja: '来る人はだれでも歓迎される。／だれが来ても、ドアは開けない。' }],
  },
  {
    id: 'pre1_compound.case',
    q: 'to の後ろなのに、なぜ whomever ではない？',
    a: 'to の目的語は、whoever 1語ではなく、「それを最もほしがる人」というまとまり全体だからです。whoever の形は、まとまりの中の役目で決まり、ここでは wants の主語です。',
  },
  {
    id: 'pre1_compound.however',
    q: 'however の後ろに、なぜ形容詞や副詞がすぐ来る？',
    a: 'how old や how fast と同じように、how は程度を聞く語と組になるからです。「どんなに難しくても」の「難しい」を、however といっしょに前へ出します。そのあとは「主語＋動詞」の順です。',
  },
  {
    id: 'pre1_compound.noun',
    q: '名詞の前に置けるのは、なぜ whatever と whichever だけ？',
    a: 'what plan、which route のように、what と which は名詞に付いて「何の、どの」と言えるからです。who や where は、それだけで「だれ」「どこ」なので、名詞に付きません。',
  },
  {
    id: 'pre1_compound.nomatter',
    q: 'no matter の後ろに、なぜ疑問詞が要る？',
    a: 'matter は「問題になる」で、「〜かは問題ではない」と言っているからです。「何が」「どれほど」という問いの中身を、what や how で言わないと、意味が決まりません。',
  },
  {
    id: 'pre1_compound.does',
    q: 'whatever の中の動詞は、なぜ主語に合わせる？',
    a: 'she does の部分は、ふつうの「主語＋動詞」だからです。whatever は do の目的語で、主語ではありません。',
  },
  {
    id: 'pre1_compound.single',
    q: 'whoever の後ろは、なぜ want ではなく wants？',
    a: 'whoever は「どの1人でも」と、1人ずつ取り出して言う語だからです。ほしい人が何人いても、動詞は he や she が主語のときと同じ、単数の形にします。',
  },
  // pre1_whatever
  {
    id: 'pre1_whatever.whathow',
    q: 'what と how の -ever は、どう見分ける？',
    a: '後ろを見ます。後ろの文に主語や目的語が足りなければ、名詞の役をする whatever です。すぐ後ろに形容詞や副詞があれば、程度を言う however です。happens の前は主語が足りないので whatever になります。',
  },
  {
    id: 'pre1_whatever.may',
    q: 'may は、なぜ入る？',
    a: '「〜かもしれない」という気持ちで、「どうなるか分からないけれど、何であっても」とはばを持たせるからです。なくても意味はほぼ同じで、may があると少しかたい言い方になります。',
  },
  {
    id: 'pre1_whatever.order',
    q: 'whatever の後ろは、なぜ疑問文の順にしない？',
    a: '質問をしているのではなく、「〜が何であっても」という説明のまとまりだからです。文の中に入った疑問文と同じで、「主語＋助動詞＋動詞」のふつうの順にします。',
  },
  {
    id: 'pre1_whatever.omit',
    q: 'may be がないのに、なぜ文が成り立つ？',
    a: '決まった言い方では、may be を言わなくても分かるので、よく省くからです。Whatever the reason だけで「理由が何であれ」となります。',
  },
  {
    id: 'pre1_whatever.doubt',
    q: 'no doubt whatever の whatever は、なぜ「まったく」？',
    a: '「それが何であろうと、疑いは1つもない」と、例外をなくしているからです。no や any の付いた名詞の後ろに置き、at all と同じように打ち消しを強めます。',
  },
  {
    id: 'pre1_whatever.present',
    q: 'これから先のことでも、なぜ rains や happens と現在形？',
    a: '「どんなに降っても」「何が起きても」という場合を置いているだけで、予想を言う所ではないからです。予想の will は、もう一方の文にあります。',
  },
  // pre1_nounclause
  {
    id: 'pre1_nounclause.thatwhat',
    q: 'that と what は、なぜ後ろを見ると分かる？',
    a: 'what は「もの、こと」という名詞の役も持っているので、後ろの文では名詞が1つ足りなくなります。that はつなぐだけなので、後ろはそろった文のままです。',
    ex: [{ en: 'what matters most / the fact that he lied', ja: '最も大切なこと／彼がうそをついたという事実' }],
  },
  {
    id: 'pre1_nounclause.whether',
    q: 'whether と that は、どう使い分ける？',
    a: '内容が決まっていれば that、どちらか決まっていなければ whether です。「疑う」「〜しだいだ」「決められない」のように、答えがまだ出ていない語のあとでは whether を使います。',
  },
  {
    id: 'pre1_nounclause.if',
    q: 'on や to の前では、なぜ if を使えない？',
    a: 'if は「もし」の意味が強く、「〜かどうか」と読ませられるのは、ask や know のような動詞のすぐ後ろだけだからです。前置詞の後ろ、to 〜 の前、主語の場所では whether を使います。',
  },
  {
    id: 'pre1_nounclause.inthat',
    q: 'in の後ろに、なぜ that が来る？',
    a: 'ふつう前置詞の後ろに that の文は置けません。in that は例外で、「〜という点において」と、2語で1つの接続詞のように固まった言い方です。',
  },
  {
    id: 'pre1_nounclause.mind',
    q: 'keep in mind that は、なぜ that がはなれている？',
    a: 'もとは keep 〜 in mind（〜を心の中に置いておく）です。「〜」が長い文なので、in mind を先に言って、中身を後ろへ回しました。',
  },
  {
    id: 'pre1_nounclause.how',
    q: '「はっきりしない」の後ろに、なぜ that ではなく how？',
    a: '火事が起きたことは分かっていて、分からないのは「どのようにして」だからです。that は決まった内容をつなぐので、not clear とは合いません。',
  },
  {
    id: 'pre1_nounclause.double',
    q: 'The trouble is that it doesn’t say who の文は、なぜ文が何重にもなる？',
    a: 'that で始まるまとまりの中に、who で始まる名詞のまとまりが、さらに入っているからです。say の「何を」にあたるのが who wrote it なので、後ろから順にかっこでくくると読めます。',
  },
  // pre1_apposition
  {
    id: 'pre1_apposition.rel',
    q: '同じ that なのに、なぜ「という」と訳す場合がある？',
    a: 'that の後ろがそろった文なら、名詞の中身を言っているので「〜という」です。後ろに名詞が1つ足りなければ、名詞を説明する関係代名詞です。which に置きかえられるのは、足りないほうだけです。',
    ex: [{ en: 'the news that he resigned / the news that he told me', ja: '彼がやめたという知らせ／彼が私に話した知らせ' }],
  },
  {
    id: 'pre1_apposition.comma',
    q: '名詞を2つ、なぜつなぐ語なしで並べられる？',
    a: '同じ人や物を、別の言い方で言い直しているからです。「マリー・キュリー、つまり先駆けとなった科学者」と、コンマではさんで説明を足します。取っても文は成り立ちます。',
  },
  {
    id: 'pre1_apposition.noun',
    q: 'that の前に、なぜ動詞の assume ではなく assumption？',
    a: '冠詞の The が付き、文の主語になる場所なので、名詞が必要だからです。that の文が、その名詞の中身を説明します。',
  },
  {
    id: 'pre1_apposition.of',
    q: '「〜という考え」に、なぜ of を使うこともある？',
    a: '中身が文ではなく、living のような ing 形や名詞だからです。of は前置詞なので後ろは名詞、that は文をつなぐ語なので後ろは「主語＋動詞」です。',
    ex: [{ en: 'the idea of living abroad / the idea that we should live abroad', ja: '外国に住むという考え／外国に住むべきだという考え' }],
  },
  {
    id: 'pre1_apposition.idea',
    q: 'no idea の後ろは、なぜ that ではなく what？',
    a: '分からないことの中身が、「何をすべきか」という問いだからです。do の目的語が足りないところに、what が入っています。',
  },
  {
    id: 'pre1_apposition.single',
    q: '主語の動詞は、なぜ people に合わせない？',
    a: 'people は、中身を説明する that の文の中の主語だからです。文全体の主語は The fact という1つのことなので、is になります。',
  },
  // pre1_concession
  {
    id: 'pre1_concession.as',
    q: 'Tired as she was が、なぜ「つかれていたけれど」？',
    a: '形容詞を文の頭に出して、「つかれている、それは確かにそうだった」と、先に認めるからです。認めたあとに反対のことが続くので、「〜だけれども」の意味になります。as の後ろは「主語＋動詞」の順です。',
    ex: [{ en: 'Though she was tired, … → Tired as she was, …', ja: '彼女はつかれていたけれど' }],
  },
  {
    id: 'pre1_concession.muchas',
    q: 'Much as I respect her は、なぜ Much が前に出る？',
    a: 'I respect her much の much（大いに）を頭に出した形だからです。「大いに尊敬している、それは確かだが」と認めてから、反対のことを続けます。',
  },
  {
    id: 'pre1_concession.whether',
    q: 'Whether は「〜かどうか」なのに、なぜ「〜でもそうでなくても」？',
    a: '後ろの文が、それだけで言い終わっているからです。「賛成かどうか」のどちらでも結果は変わらない、と言うので、「賛成してもしなくても」となります。',
  },
  {
    id: 'pre1_concession.but',
    q: 'Although の文に、なぜ but を付けない？',
    a: '日本語では「〜だけれども、しかし」と言えますが、英語の although は、1語で2つの文をつなぐからです。but も文をつなぐ語なので、つなぐ語は1つで足ります。',
  },
  {
    id: 'pre1_concession.for',
    q: 'for all が、なぜ「〜にもかかわらず」？',
    a: 'for には「〜を考えに入れても」という意味があるからです。「欠点を全部、考えに入れても」から、「〜があるけれども」になりました。',
  },
  {
    id: 'pre1_concession.prep',
    q: 'Despite と Even if を、なぜ使い分ける？',
    a: 'despite は前置詞なので後ろは名詞、even if や although は接続詞なので後ろは文です。すぐ後ろに「主語＋動詞」があるかどうかで決まります。',
  },
  {
    id: 'pre1_concession.try',
    q: 'Try as he might は、なぜ動詞で始まる？',
    a: 'he might try（やってみるだろう）の try を、頭に出した形だからです。「やってみる、どれだけそうしても」と認めてから、「できなかった」と続けます。Tired as she was と同じしくみです。',
  },
  {
    id: 'pre1_concession.granted',
    q: 'Granted that が、なぜ「〜だとしても」？',
    a: 'grant は「認める」です。It is granted that 〜（〜だと認められている）から、「それは認めるとしても」という意味で使われるようになりました。',
    ex: [{ en: 'Granted that he was tired, he was wrong not to call us.', ja: '疲れていたとしても、電話をしなかったのは彼が悪い。' }],
  },
  {
    id: 'pre1_concession.beit',
    q: 'Be it ever so humble は、なぜ動詞の原形で始まる？',
    a: '「それがどんなに粗末であろうと」と、仮に置いた話だと示す、昔の英語の形だからです。事実なら is ですが、仮の話なので原形の be を使い、主語の前に出しています。',
  },
  {
    id: 'pre1_concession.mayso',
    q: '反対の意見を言う前に、なぜ That may be so と言う？',
    a: 'may（〜かもしれない）を使って、相手の言うことをいったん認めるためです。先に認めておくと、but の後ろの自分の考えを、やわらかく出せます。may 〜, but … は「〜かもしれないが、…」という形です。',
  },
  // pre1_inversion
  {
    id: 'pre1_inversion.hardly',
    q: 'Hardly 〜 when が、なぜ「〜するとすぐに」？',
    a: 'hardly は「ほとんど〜ない」です。「着いたとも言えないうちに、その時（when）、雨が降り出した」と言っているので、間がほとんどなかったことになります。scarcely も同じです。',
    ex: [{ en: 'Hardly had I arrived when it began to rain.', ja: '着くとすぐに雨が降り出した。' }],
  },
  {
    id: 'pre1_inversion.sooner',
    q: 'No sooner には、なぜ than が付く？',
    a: 'sooner は soon（早く）の比較級だからです。「ベルが鳴ったのは、生徒が帰ったのより、少しも早くなかった」、つまり、ほぼ同時だったという意味です。比べる相手を示すので、when ではなく than になります。',
  },
  {
    id: 'pre1_inversion.had',
    q: '先に起きたほうが、なぜ had＋過去分詞？',
    a: '2つの出来事が続けて起きたとき、どちらが先かを示すためです。hardly や no sooner は打ち消しの語なので、その had が主語の前に出ます。',
  },
  {
    id: 'pre1_inversion.notonly',
    q: 'Not only の文で、but のあとは、なぜふつうの順？',
    a: '語順を変えるのは、打ち消しの語 not が頭にある、前半の文だけだからです。but のあとは打ち消しではない別の文なので、「主語＋動詞」のままです。',
  },
  {
    id: 'pre1_inversion.so',
    q: 'So great を前に出すと、なぜ was が主語の前に来る？',
    a: 'いちばん言いたい「それほど大きかった」を頭に出して強めたからです。文の骨組みの was もいっしょに前へ出て、主語が後ろに回ります。どれほどなのかは、that の文が説明します。',
  },
  {
    id: 'pre1_inversion.place',
    q: '場所の語句が前に出た文で、動詞は何に合わせる？',
    a: '後ろに回った、本当の主語に合わせます。場所を先に言い、だれがいたのかを最後に出して目立たせる形です。前に出た語句の名詞ではなく、後ろの名詞が2人・2つ以上なら were にします。',
  },
  // pre1_emphasis
  {
    id: 'pre1_emphasis.because',
    q: '理由を強めるとき、なぜ why ではなく that？',
    a: 'この that は、強めた部分と残りの文を分ける目印だからです。理由はもう because の文で言い終わっているので、「その理由で」の意味をもつ why は要りません。',
  },
  {
    id: 'pre1_emphasis.thanks',
    q: '強める部分に、なぜ前置詞のまとまりを置ける？',
    a: 'It is と that の間には、主語や目的語だけでなく、時、場所、理由を言う語句も置けるからです。thanks to her advice は「助言のおかげで」と、理由を言っています。',
  },
  {
    id: 'pre1_emphasis.notbut',
    q: 'not A but B があるとき、強めているのはどちら？',
    a: 'but の後ろの B です。A は「そちらではない」と打ち消すために置いてあります。that の後ろの動詞も、B に合わせます。',
  },
  {
    id: 'pre1_emphasis.nomeans',
    q: 'by no means が、なぜ「決して〜ない」？',
    a: 'means は「方法、手だて」です。「どんな方法で考えても〜ではない」ということから、強い打ち消しになりました。no があるので、not は付けません。',
  },
  {
    id: 'pre1_emphasis.anythingbut',
    q: 'anything but が、なぜ「決して〜ではない」？',
    a: 'but は、ここでは「〜以外」です。「紳士以外なら、何でもありうる」と言っているので、紳士だけはありえないことになります。',
    ex: [{ en: 'He is anything but a gentleman.', ja: '彼は決して紳士ではない。' }],
  },
  // pre1_ellipsis
  {
    id: 'pre1_ellipsis.why',
    q: '主語と be動詞を、なぜ省いてよい？',
    a: '省いても、だれのことかがすぐ分かるからです。主語が後ろの文の主語と同じか、その場の事情を指す it なら、言わなくても通じます。be動詞は「＝」をつなぐだけの軽い語なので、いっしょに消えます。片方だけを残すことはできません。',
    ex: [{ en: 'if (it is) necessary / when (you are) in doubt', ja: '必要なら／迷ったときは' }],
  },
  {
    id: 'pre1_ellipsis.ifany',
    q: 'if any は、なぜ few や little といっしょに使う？',
    a: '「少ししかない。それも、もしあるとすればの話だ」と、さらにひかえめに言うからです。any は「1つでも」で、数や量に使います。回数の話なら、「一度でも」の ever を使って if ever とします。',
  },
  {
    id: 'pre1_ellipsis.to',
    q: 'くり返しを省くとき、なぜ to だけが残る？',
    a: 'to が「この後ろに動詞が続くはずだった」というしるしになるからです。to まで消すと、何をしたいのかを省いたのか、言い忘れたのかが分かりません。so は「そのように」で、動詞の代わりにはなりません。',
    ex: [{ en: 'if you want to (come with me)', ja: 'そうしたければ' }],
  },
  {
    id: 'pre1_ellipsis.not',
    q: 'I hope not. は、なぜ not が最後に来る？',
    a: 'not が「雨は降らない」という否定の文全体の代わりをしているからです。I don’t hope とは言わず、「そうでないことを願う」と、中身のほうを打ち消します。肯定なら I hope so. です。',
  },
  {
    id: 'pre1_ellipsis.form',
    q: '省いたあとに、ing や過去分詞が残るのは、なぜ？',
    a: '消えたのが「主語と be動詞」だけだからです。I was staying なら staying、she was disappointed なら disappointed と、be動詞の後ろの形がそのまま残ります。',
  },
  // pre1_agreement
  {
    id: 'pre1_agreement.center',
    q: 'すぐ前の名詞ではなく、なぜ遠くの語に合わせる？',
    a: 'of 〜 の部分は、中心の名詞を説明しているだけだからです。「りんごの質」なら、話の中心は「質」です。of 〜 をかっこに入れて消し、残った名詞に動詞を合わせます。',
    ex: [{ en: 'The quality (of the apples) is good.', ja: 'りんごの質がよい。' }],
  },
  {
    id: 'pre1_agreement.along',
    q: 'along with を足して人が増えたのに、なぜ単数のまま？',
    a: 'along with や together with は前置詞の仲間で、「〜といっしょに」と様子を足しているだけだからです。and のように、主語を2つに増やす力はありません。',
  },
  {
    id: 'pre1_agreement.unit',
    q: 'Ten years は複数の形なのに、なぜ is？',
    a: '1年ずつ数えているのではなく、「10年間」という1つの長さとして見ているからです。きょりや金額も、ひとまとまりの量と考えるときは単数で受けます。',
  },
  {
    id: 'pre1_agreement.neither',
    q: 'neither や every、each は、なぜ単数で受ける？',
    a: 'どれも、1つずつ取り出して見る語だからです。neither は「こちらも、あちらも」と1つずつ打ち消し、every と each は「どの1人も」「それぞれ」と1人ずつ見ます。',
  },
  {
    id: 'pre1_agreement.ofnoun',
    q: 'A number of や Two thirds of では、なぜ後ろの名詞に合わせる？',
    a: 'number や thirds は、「多くの」「3分の2の」と量を言っているだけで、話の中心は後ろの名詞だからです。その名詞が複数なら複数、land のように数えられない名詞なら単数です。',
    ex: [{ en: 'A number of students were absent. / Two thirds of the land is forest.', ja: '多くの生徒が休んだ。／土地の3分の2は森だ。' }],
  },
  {
    id: 'pre1_agreement.elderly',
    q: 'The elderly は s がないのに、なぜ are？',
    a: 'the＋形容詞で「〜な人々」を表すからです。elderly は形容詞なので s は付きませんが、大勢の人のことなので複数で受けます。the rich、the young も同じです。',
  },
  {
    id: 'pre1_agreement.glasses',
    q: 'めがねは1つなのに、なぜ they や are で受ける？',
    a: '左右2まいのレンズが組になった物だからです。はさみ（scissors）やズボン（pants）も、同じ形の部分が2つで1つの物なので、いつも複数の形で使います。数えるときは a pair of glasses とします。',
  },
  {
    id: 'pre1_agreement.sname',
    q: 'physics や news は s で終わるのに、なぜ単数で受ける？',
    a: 'この s は「2つ以上」のしるしではないからです。physics や politics は、それで1つの学問や話題の名前です。news も「知らせ」という、数えられない1つのまとまりを表すので、is や was、it で受けます。',
  },
  // pre1_comparison
  {
    id: 'pre1_comparison.fewer',
    q: 'no fewer than が、なぜ「〜も」と多い気持ちになる？',
    a: 'no は「少しも〜ない」です。「50人より少ない、ということは少しもない」と、少なさを強く打ち消すので、「50人もいた」になります。no more than は、多さを打ち消すので「たった〜しか」です。',
    ex: [{ en: 'no fewer than fifty / no more than five', ja: '50も／たった5しか' }],
  },
  {
    id: 'pre1_comparison.count',
    q: 'fewer と less を、なぜ使い分ける？',
    a: 'fewer は few の比較級で、数えられる物に使います。less は little の比較級で、量に使います。人は1人2人と数えられるので fewer です。会話では less を使うこともあります。',
  },
  {
    id: 'pre1_comparison.short',
    q: 'fall short of の of は、何？',
    a: 'short は「足りない」、of は「〜から見て、〜の点で」と基準を示します。「基準から見て、足りない所に落ちる」ので、「〜に届かない」です。be short of money（お金が足りない）と同じ of です。',
  },
  {
    id: 'pre1_comparison.allthe',
    q: 'all the better の the は、何？',
    a: '「その分だけ」という意味の the です。「欠点がある、その分だけ、いっそう」となり、理由を for で示します。The sooner, the better. の the と同じ語です。',
  },
  {
    id: 'pre1_comparison.times',
    q: 'three times の後ろに、なぜ the size of を置ける？',
    a: '「あの部屋の大きさの、3倍」と、名詞で言っているからです。形容詞で言うなら as large as、名詞で言うなら the size of で、どちらも「3倍」の後ろに置けます。',
  },
  {
    id: 'pre1_comparison.know',
    q: 'know better than to が、なぜ「〜しない」になる？',
    a: '「そんなことをするよりも、もっとよく分かっている」と言っているからです。するべきでないと知っているので、「〜するほどおろかではない」、つまりしないことになります。',
  },
  {
    id: 'pre1_comparison.any',
    q: 'any other の後ろは、なぜ単数？',
    a: 'any は、ここでは「どの1つを取っても」という意味だからです。ほかの都市を1つずつ比べて、どれよりも大きいと言っています。',
  },
  {
    id: 'pre1_comparison.twice',
    q: 'twice as much money as は、なぜ money が間に入る？',
    a: 'much は money を説明する語で、2つははなれられないからです。as much money as を1つのまとまりと考え、その前に twice を置きます。',
  },
  {
    id: 'pre1_comparison.same',
    q: '同じ人の性質を比べるとき、なぜ er を付けない？',
    a: 'er は、「人と人」のように、別のものの程度を比べるときの形だからです。1人の中の2つの性質なら、「どちらの言い方がより当てはまるか」を言うので、more を使います。',
  },
  {
    id: 'pre1_comparison.noless',
    q: 'no less busy than は、なぜ「同じくらいいそがしい」？',
    a: '「いそがしさが、より少ないことは、少しもない」と、less を打ち消しているからです。差がないので、2人とも同じようにいそがしいことになります。',
  },
  {
    id: 'pre1_comparison.expect',
    q: 'than の後ろが、なぜ had expected？',
    a: '予想したのは、試験が終わる前だからです。「かんたんだった」という過去より、もう一段昔なので had＋過去分詞にします。',
  },
  // pre1_whale
  {
    id: 'pre1_whale.why',
    q: 'not がないのに、なぜ「AはBではない」になる？',
    a: 'no more than は「差が少しもない」という意味です。「クジラが魚である度合いは、馬が魚である度合いと、少しも変わらない」。馬は魚ではないので、クジラも魚ではない、となります。だれでも分かるまちがいの例を後ろに置いて、強く打ち消します。',
    ex: [{ en: 'A whale is no more a fish than a horse is.', ja: '馬が魚でないのと同じで、クジラも魚ではない。' }],
  },
  {
    id: 'pre1_whale.than',
    q: 'than の後ろに not がないのに、なぜ否定に訳す？',
    a: '英語では、打ち消しは前の no だけで、than の後ろは肯定の形のままです。「馬が魚だ」という、明らかに正しくないことを比べる相手に置くので、日本語では「〜でないのと同じように」と訳します。',
  },
  {
    id: 'pre1_whale.noless',
    q: 'no less 〜 than は、なぜ反対に「どちらも〜だ」？',
    a: 'less（より少ない）を打ち消すので、「度合いが、少しも低くない」となるからです。もう一方が「そうだ」と分かっているので、こちらも同じように「そうだ」と強く言えます。',
  },
  {
    id: 'pre1_whale.notmore',
    q: 'no more と not more は、なぜちがう？',
    a: 'no は「差が少しもない」と、差そのものをゼロにします。not は「より多いわけではない」と、文を打ち消すだけです。「どちらも〜ではない」という強い意味になるのは、no のほうです。',
  },
  {
    id: 'pre1_whale.only',
    q: 'no more than が、なぜ「たった〜」？',
    a: '「100円より多いということは、少しもない」と、多さを強く打ち消すからです。少なさに目が向くので、only と同じ気持ちになります。',
  },
  {
    id: 'pre1_whale.noless2',
    q: 'no less than が、なぜ「〜も」？',
    a: '「1万円より少ないということは、少しもない」と、少なさを強く打ち消すからです。多さに目が向き、「1万円も」となります。',
  },
  {
    id: 'pre1_whale.muchless',
    q: 'much less が、なぜ「まして〜ない」？',
    a: '「車を運転できない。トラックなら、できる度合いはもっとずっと少ない」と言っているからです。less が打ち消しの向きを強めるので、前の文は必ず否定になります。',
  },
  {
    id: 'pre1_whale.basedon',
    q: 'the evidence it is based on は、なぜ on で終わる？',
    a: 'The claim is based on the evidence. の the evidence が前へ出て、on だけが元の場所に残ったからです。関係代名詞は省かれています。',
  },
  // pre1_prep
  {
    id: 'pre1_prep.on',
    q: '疑いや影響の相手は、なぜ on？',
    a: 'on は「上にくっついて」です。影を落とすように疑いを上に投げる、力を上から加える、と考えます。cast doubt on も have an impact on も、相手の上に何かがのる感じです。',
  },
  {
    id: 'pre1_prep.to',
    q: 'attributable や subject、response の後ろは、なぜ to？',
    a: 'to は「〜へ」と、向かう先や相手を示します。原因のほうへ結び付ける（attributable）、変更を受ける側にある（subject）、声に向けて答える（response）、よいほうへみちびく（conducive）と考えます。どれも前置詞なので、後ろは名詞や ing 形です。',
  },
  {
    id: 'pre1_prep.with',
    q: 'odds、consistent、comply、accordance の後ろは、なぜ with？',
    a: 'with は「〜と」と、向き合う相手やいっしょに並ぶ相手を示します。合うときも、食い違うときも、2つをならべて見ているので with です。日本語の「規則に」につられて to にしないようにします。',
  },
  {
    id: 'pre1_prep.of',
    q: 'in terms of や on behalf of は、なぜ最後が of？',
    a: 'terms や behalf が名詞だからです。「費用の点で」「チームの代わりに」のように、名詞と名詞を「〜の」でつなぐのが of です。3語や4語をまとめて、1つの前置詞のように使います。',
  },
  {
    id: 'pre1_prep.short',
    q: 'short や indicative の後ろは、なぜ of？',
    a: '形容詞は、後ろに名詞をすぐ置けないからです。of は「〜の点で、〜について」で、何に足りないのか、何を示しているのかを足します。',
  },
  {
    id: 'pre1_prep.from',
    q: 'refrain の後ろは、なぜ from？',
    a: 'from は「〜からはなれて」です。その行いから自分をはなしておくので、「ひかえる」になります。前置詞なので、後ろは ing 形です。',
  },
  {
    id: 'pre1_prep.bythe',
    q: 'by the kilogram の by は、何？',
    a: '「〜を区切りにして」です。1キロという単位を区切りにして、売ったり、お金をはらったりします。どの1キロでも同じ単位なので、the を付けて「キロという単位」を表します。',
  },
  {
    id: 'pre1_prep.arm',
    q: 'take me by the arm は、なぜ my arm と言わない？',
    a: '先に me で「だれを」と言い、あとから「体のどこを」と足しているからです。だれの腕かは、もう分かっているので the です。人に目が向いた言い方になります。',
  },
  {
    id: 'pre1_prep.owing',
    q: 'owing to の to は、何？',
    a: 'owe は「〜に借りがある、〜のせいである」という動詞です。その相手を示す to が残って、「〜のために」と原因を表します。後ろは名詞です。',
  },
  {
    id: 'pre1_prep.accuse',
    q: 'accuse と blame は、なぜ前置詞がちがう？',
    a: 'accuse 人 of 〜 の of は、「〜について（うったえる）」と罪の中身を示します。blame 人 for 〜 の for は「〜の理由で」です。動詞ごとに決まった組み合わせです。',
  },
  {
    id: 'pre1_prep.out',
    q: 'turn out と run out は、なぜどちらも out？',
    a: 'out は「外へ、すっかり」です。中身が外に出て見えるので「〜だと分かる」、中身が全部外へ出てしまうので「なくなる」となります。',
  },
  {
    id: 'pre1_prep.thanks',
    q: 'thanks to と thanks for は、なぜ意味がちがう？',
    a: 'to は「〜に対して」で、よい結果を生んだ相手に目を向け、「〜のおかげで」となります。for は「〜の理由で」で、お礼の理由を言います。',
  },
]
