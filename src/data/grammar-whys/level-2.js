// 文法で「なぜ？」と思う所の説明（2級）。id は「単元.名前」、q は学習者の疑問、a はその理由、ex は例（英文と和訳）。
// 文を直したら node scripts/grammar-whys.mjs --stamp で読んだ記録を押し直す。

export const GRAMMAR_WHYS_2 = [
  // 2_perfect
  {
    id: '2_perfect.base',
    q: '完了形は、なぜ3種類もある？',
    a: 'どの時からふり返るかがちがうからです。今からふり返るなら have、過去のある時からなら had、未来のある時からなら will have です。「その時までに終えた、続いた」という見方は、どれも同じです。',
    ex: [{ en: 'I have finished. / I had finished by then. / I will have finished by noon.', ja: 'もう終えた。／その時までに終えていた。／昼までには終えているだろう。' }],
  },
  {
    id: '2_perfect.future',
    q: 'will do ではなく、なぜ will have done？',
    a: 'will do は、「その時にする」と言うだけです。will have done は、未来のその時に立って、「もう終わっている」「10年続いたことになる」とふり返ります。by（〜までに）があると、この見方になります。',
    ex: [{ en: 'I will finish it at noon. / I will have finished it by noon.', ja: '昼に終える。／昼までには終えているだろう。' }],
  },
  {
    id: '2_perfect.been',
    q: 'have と過去分詞の間に、なぜ been が入る？',
    a: '完了形は「have＋過去分詞」、受け身は「be＋過去分詞」です。2つを重ねると、be が have の後ろで過去分詞の been になり、そのあとに「される」の過去分詞が続きます。been がないと、自分がする意味になります。',
    ex: [{ en: 'They have repaired it. / It has been repaired.', ja: '彼らはそれを直した。／それは直された。' }],
  },
  {
    id: '2_perfect.prog',
    q: 'have been studying は、なぜ ing？',
    a: '完了形の「have＋過去分詞」と、進行形の「be＋ing」を重ねたからです。始めてから今まで、している最中がずっと続いていることを表します。',
  },
  {
    id: '2_perfect.present',
    q: 'by the time の中は、未来なのに、なぜ現在形？',
    a: '「あなたが帰る、その時」と、基準の時を置いているだけで、予想を言う所ではないからです。「〜しているだろう」という予想は、will have の文のほうが受け持ちます。',
  },
  {
    id: '2_perfect.carry',
    q: 'carry out は、なぜ「実行する」？',
    a: 'carry は「運ぶ」、out は「外へ、最後まで」です。頭の中の計画を外へ運び出し、終わりまで持って行くので、「やりとげる」になります。',
  },
  {
    id: '2_perfect.decision',
    q: '「決定する」が、なぜ make a decision？',
    a: '考えた末に、1つの決定を作り出す、と見るからです。英語では、このように「make＋名詞」で1回の行いを表すことがよくあります。',
  },
  {
    id: '2_perfect.beyond',
    q: 'beyond は「〜の向こう」なのに、なぜ「できない」？',
    a: 'beyond recognition は「見分けられる範囲の向こう」です。範囲を出てしまったので、「見分けがつかないほど」となります。',
  },
  {
    id: '2_perfect.notto',
    q: '「しないように」は、なぜ not to do？',
    a: '言われた中身の「する」を打ち消すので、to のまとまりの頭に not を置くからです。haven’t been told とすると、「言われていない」になり、意味が変わります。',
  },
  {
    id: '2_perfect.aware',
    q: 'aware の後ろは、なぜ of？',
    a: 'aware は「気づいている」という形容詞で、後ろに名詞をすぐ置けません。of（〜について）で、何に気づいているのかを示します。',
  },
  {
    id: '2_perfect.dead',
    q: '「亡くなって3年」を、なぜ has died for three years と言えない？',
    a: 'die は「死ぬ」という、すぐに終わる動作で、3年間続けることはできないからです。続いているのは「亡くなっている」という状態なので、状態を表す形容詞の dead を使って has been dead とします。',
  },
  {
    id: '2_perfect.gone',
    q: 'has gone to と has been to は、なぜ意味がちがう？',
    a: 'go は「ここをはなれて行く」なので、has gone to は「行ってしまって、今ここにいない」です。be は「いる」なので、has been to は「そこにいたことがある」、つまり「行ったことがある」となります。',
  },
  {
    id: '2_perfect.keepto',
    q: '受け身にしても、なぜ spoken の後ろに to が残る？',
    a: '「〜に話しかける」は、speak to の2語で1つの動詞のように働くからです。受け身にしても、このまとまりはくずせません。be laughed at（笑われる）や be looked after（世話をされる）も同じです。',
  },
  // 2_pastperfprog
  {
    id: '2_pastperfprog.been',
    q: 'had been waiting は、なぜ3語も要る？',
    a: 'had は「過去のある時から、さらに前をふり返る」、been と ing は「している最中が続く」を受け持ちます。had waiting では、進行形を作る be動詞がなく、was waiting では、その時に待っていたと分かるだけで、前から続いていたことが出ません。',
    ex: [{ en: 'She was waiting. / She had been waiting for an hour.', ja: '待っているところだった。／（その時までに）1時間待ち続けていた。' }],
  },
  {
    id: '2_pastperfprog.base',
    q: 'have been 〜ing とは、なぜ使い分ける？',
    a: 'どの時まで続いたかがちがうからです。「今まで」なら have、「過去のその時まで」なら had です。文の中の when や before の後ろが過去形なら、基準は過去なので had にします。',
  },
  {
    id: '2_pastperfprog.red',
    q: 'ing が終わっていても、なぜこの形を使える？',
    a: '目に見える結果が残っているからです。目が赤い、道がぬれている、という様子を見て、「その前まで、ずっと〜していたからだ」と理由を説明します。',
  },
  {
    id: '2_pastperfprog.before',
    q: 'before や when の後ろは、なぜ過去形のまま？',
    a: 'そこが基準の時だからです。基準を過去形で置き、それより前から続いていたほうを had been 〜ing にして、前後の関係を見せます。',
  },
  {
    id: '2_pastperfprog.goout',
    q: '電気が消えるのに、なぜ go out？',
    a: 'go には「ある状態になってしまう」という意味があり、out は「なくなって」です。明かりが出て行って、なくなると考えます。自然に消えるので、受け身にはしません。',
  },
  {
    id: '2_pastperfprog.without',
    q: 'without end は、なぜ「いつまでも」？',
    a: '「終わりなしで」が文字どおりの意味です。end はここでは名詞で、without の後ろに置けます。',
  },
  {
    id: '2_pastperfprog.research',
    q: '「研究する」が、なぜ do research？',
    a: 'research は「研究」という名詞なので、「する」にあたる動詞が必要です。決まった仕事や勉強をするときは do を使います（do homework、do the dishes）。',
  },
  // 2_obligation
  {
    id: '2_obligation.supposed',
    q: 'suppose は「思う」なのに、なぜ「〜することになっている」？',
    a: 'be supposed は「〜すると思われている」という受け身です。周りの人みんながそう思っているので、「そうする決まりだ、そのはずだ」となります。何をすると思われているかを to 〜 で続けます。',
  },
  {
    id: '2_obligation.two',
    q: 'will can や will must と、なぜ言えない？',
    a: '助動詞は、動詞の前に1つだけ置く語で、後ろには必ず原形が来るからです。can や must には原形がないので、will の後ろに置けません。そこで、原形のある be able to や have to を使います。',
    ex: [{ en: 'You will be able to swim. / You will have to go.', ja: '泳げるようになるだろう。／行かなければならないだろう。' }],
  },
  {
    id: '2_obligation.to',
    q: 'must の後ろは原形なのに、なぜ supposed や allowed には to が要る？',
    a: 'must や should は助動詞なので、原形をすぐ続けます。supposed、allowed、required は過去分詞で、be動詞と組む受け身の形です。そのあとに動詞を続けるには to が必要です。',
  },
  {
    id: '2_obligation.passive',
    q: 'allow や require が、なぜ受け身になる？',
    a: '許したり求めたりするのは、決まりを作った側で、主語の人は「許される、求められる」側だからです。だれが許すかを言わずに決まりを伝えられるので、掲示や案内でよく使います。',
  },
  {
    id: '2_obligation.not',
    q: 'not は、なぜここに置く？',
    a: '助動詞の否定は、助動詞のすぐ後ろに not を置きます。don’t must のように do は使いません。ought to は2語で1つの助動詞ですが、助動詞の働きをするのは ought なので、not はその後ろ、to の前に入ります。',
  },
  {
    id: '2_obligation.havenot',
    q: 'must と have to は似ているのに、否定にすると、なぜ意味がちがう？',
    a: '打ち消す所がちがうからです。must not は「しない」ことを強く求めるので「してはいけない」、don’t have to は「しなければならない」ことがないので「しなくてよい」です。',
  },
  {
    id: '2_obligation.be',
    q: 'must の後ろが、なぜ be followed？',
    a: '規則は「守られる」側なので受け身にします。受け身は「be＋過去分詞」で、助動詞の後ろは原形なので、is や are ではなく be のままです。',
  },
  // 2_modalperf
  {
    id: '2_modalperf.have',
    q: '過去のことなのに、なぜ助動詞の後ろが have＋過去分詞？',
    a: '助動詞の後ろは必ず原形なので、過去形の missed を置けないからです。そこで、「もう終わっている」ことを表す have＋過去分詞を使い、過去のことだと示します。',
    ex: [{ en: 'He must miss the train.（×過去の意味） → He must have missed the train.', ja: '彼は電車に乗り遅れたにちがいない。' }],
  },
  {
    id: '2_modalperf.should',
    q: 'should have done が、なぜ「しなかった」まで伝わる？',
    a: '「〜しているべきだ（もう終わっていてよいはずだ）」と、今から過去をふり返って言うからです。もうしたのなら、そう言う必要がありません。だから、「実際はちがった」という後悔や非難になります。',
  },
  {
    id: '2_modalperf.must',
    q: 'must は「しなければならない」なのに、なぜ「にちがいない」？',
    a: 'must の元の感じは「それ以外にはない」です。行動なら「そうするしかない」から義務、考えなら「そう考えるしかない」から「〜にちがいない」になります。have＋過去分詞が続くときは、過去についての考えのほうです。',
  },
  {
    id: '2_modalperf.cannot',
    q: '「〜したはずがない」は、なぜ must not ではなく cannot？',
    a: 'can の元の感じは「ありうる」だからです。cannot で「ありえない」、つまり「〜のはずがない」となります。must not は「してはいけない」と、禁止に聞こえてしまいます。',
  },
  {
    id: '2_modalperf.may',
    q: 'may have や might have は、must have とどうちがう？',
    a: '自信の強さがちがいます。must は、しょうこがあって「それしかない」と思うとき、may や might は「そうかもしれないし、ちがうかもしれない」と、半分くらいの気持ちで言うときです。',
  },
  {
    id: '2_modalperf.need',
    q: 'need not have と didn’t need to は、どうちがう？',
    a: 'need not have hurried は、「急ぐ必要はなかったのに、急いでしまった」と、したことまで伝わります。didn’t need to hurry は「急ぐ必要がなかった」と言うだけで、急いだかどうかは分かりません。',
  },
  {
    id: '2_modalperf.overlook',
    q: 'overlook は、なぜ「見落とす」？',
    a: '「上を（over）見る（look）」で、目がその上を通りすぎてしまい、下にある物に気づかない様子です。look over は「ひととおり目を通す」で、別の意味です。',
  },
  // 2_perfinf
  {
    id: '2_perfinf.why',
    q: 'to の後ろなのに、なぜ have＋過去分詞？',
    a: 'to の後ろは原形なので、過去形を置けないからです。文の動詞より前のことだと示すには、「もう終わっている」を表す have＋過去分詞を使います。to be ill なら同じころ、to have been ill なら前のことです。',
    ex: [{ en: 'He seems to be ill. / He seems to have been ill.', ja: '病気のようだ。／病気だったようだ。' }],
  },
  {
    id: '2_perfinf.has',
    q: '主語が he なのに、なぜ to has ではない？',
    a: '主語に合わせて形が変わるのは、文の動詞だけだからです。ここの文の動詞は seems で、s はもうそこに付いています。to の後ろは、いつも原形の have です。',
  },
  {
    id: '2_perfinf.base',
    q: '前のことかどうかは、何とくらべる？',
    a: '今ではなく、文の動詞（seems、was proud など）の時とくらべます。seems なら今より前、was proud なら、そのほこらしく思った時より前なら to have＋過去分詞です。last week や long ago のような語句も手がかりです。',
  },
  {
    id: '2_perfinf.said',
    q: '「〜と言われている」の後ろに、なぜ to が来る？',
    a: 'People say that he wrote it. の he を主語にして、「彼は言われている、書いたと」と言いかえた形だからです。that の文から主語がなくなったので、残った動詞は to を付けてつなぎます。',
    ex: [{ en: 'People say that he lived in Paris. → He is said to have lived in Paris.', ja: '彼はパリに住んでいたと言われている。' }],
  },
  {
    id: '2_perfinf.passive',
    q: 'to have の後ろに、なぜ been が入る？',
    a: '城は「建てられる」側だからです。「be＋過去分詞」の be を have の後ろに置くので、過去分詞の been になります。どろぼうは自分で「入る」側なので、been は付けません。',
  },
  {
    id: '2_perfinf.disappear',
    q: 'disappear は、なぜ受け身にしない？',
    a: '「姿を消す」と、自分でなくなることを言い、「何を」を後ろに置かない動詞だからです。目的語がない動詞は受け身にできません。',
  },
  {
    id: '2_perfinf.happen',
    q: 'happen は「起こる」なのに、なぜ「たまたま〜する」？',
    a: '「〜することが、ひとりでに起こった」という意味だからです。自分でそうしようと決めたのではない、という気持ちが「たまたま」になります。',
  },
  {
    id: '2_perfinf.keep',
    q: '「待たせる」が、なぜ keep 人 waiting？',
    a: 'keep は「ある状態のままにする」です。あなたが待っている状態を続けさせた、と考えます。待っているのは相手なので waiting です。',
  },
  // 2_beto
  {
    id: '2_beto.why',
    q: 'be動詞と to 〜 で、なぜ「〜することになっている」？',
    a: 'to は「これから向かう先」を表します。「主語は、〜するほうへ向かっている状態にある」ということから、もう決まっている予定や、そうするべき義務になります。自分の気持ちではなく、外で決まったことという感じがします。',
    ex: [{ en: 'The Prime Minister is to visit Paris.', ja: '首相はパリを訪問することになっている。' }],
  },
  {
    id: '2_beto.meaning',
    q: '予定か義務かは、どう見分ける？',
    a: '形は同じなので、内容で決めます。公式の行事や日時があれば予定、You に向けて「〜までに」と言えば義務や命令です。not や No one が付くと「してはならない」、if の中では「〜するつもりなら」になります。',
  },
  {
    id: '2_beto.passive',
    q: 'to の後ろが、なぜ be held？',
    a: '式や会議は「開かれる」側だからです。to の後ろは原形なので、受け身の「be＋過去分詞」は be held となります。',
  },
  {
    id: '2_beto.never',
    q: 'was never to 〜 が、なぜ「二度と〜しなかった」？',
    a: '過去のその時から見て、「決して〜しないほうへ向かっていた」と言っているからです。あとの結果を知っている人が、運命だったようにふり返る言い方です。',
  },
  {
    id: '2_beto.base',
    q: 'be to の後ろの動詞は、なぜいつも原形？',
    a: '主語や時に合わせて形を変えるのは、前にある be動詞（am・is・are・was・were）の役目だからです。to の後ろの動詞は、主語が単数でも s を付けず、いつも原形にします。',
  },
  {
    id: '2_beto.visit',
    q: 'visit の後ろに、なぜ to が要らない？',
    a: 'visit は「〜を訪れる」と、行き先を目的語にする動詞だからです。go は動きだけなので go to となります。',
  },
  {
    id: '2_beto.permission',
    q: 'without の後ろは、なぜ permission？',
    a: 'without は前置詞なので、動詞の permit は置けません。「許可」という名詞にします。',
  },
  {
    id: '2_beto.promise',
    q: '約束を「守る」のに、なぜ keep？',
    a: 'keep は「ある状態のまま保つ」です。約束をやぶらずに保つ、と考えます。protect は、危険から物や人を守るときの語です。',
  },
  // 2_causative
  {
    id: '2_causative.harm',
    q: '「してもらう」の have が、なぜ「盗まれる」にも使える？',
    a: 'have や get は「そういう状態を持つことになる」と言うだけだからです。うれしいことなら「してもらう」、いやなことなら「される」と、日本語の訳が変わります。I was stolen とすると、自分がぬすまれたことになります。',
  },
  {
    id: '2_causative.passiveto',
    q: 'make の受け身では、なぜ to がもどってくる？',
    a: 'make＋人＋原形では、「人」のすぐ後ろに原形があるので、だれの動作か分かります。受け身にすると、その人が主語になって前へ行き、was made と動詞が2つ続いてしまいます。そこで to を入れて、つながりを示します。',
    ex: [{ en: 'They made me wait. → I was made to wait.', ja: '彼らは私を待たせた。→私は待たされた。' }],
  },
  {
    id: '2_causative.cause',
    q: 'make や let ではなく、なぜ cause には to が要る？',
    a: 'cause は「原因になって、〜するほうへ向かわせる」という動詞です。結果までに流れがあるので、向かう先を to で示します。to を付けないのは make、let、have などの、決まったいくつかの動詞だけです。',
  },
  // 2_gerundidiom
  {
    id: '2_gerundidiom.to',
    q: 'object to の後ろは、なぜ原形ではない？',
    a: 'この to は「〜に対して」という前置詞だからです。object to the plan（計画に反対する）と、名詞を置けることで分かります。動詞を続けるなら ing 形、「される」ことなら being＋過去分詞です。',
  },
  {
    id: '2_gerundidiom.my',
    q: 'ing 形の前に、なぜ my や his son のような語が付く？',
    a: 'その動作をだれがするのかを示すためです。何もなければ、文の主語や相手がすることになります。ing 形は「〜すること」という名詞なので、名詞の前に付く my を使います。会話では me も、名詞なら his son のような形もよく使います。',
    ex: [{ en: 'Do you mind opening the window? / Do you mind my opening the window?', ja: '開けてくれませんか。／（私が）開けてもいいですか。' }],
  },
  {
    id: '2_gerundidiom.mind',
    q: '引き受けるのに、なぜ Not at all と打ち消す？',
    a: 'mind は「いやだと思う」だからです。「いやですか」と聞かれているので、「少しもいやではない」と打ち消すと、「いいですよ」になります。mind の後ろは、することを名詞にした ing 形です。',
  },
  {
    id: '2_gerundidiom.saying',
    q: 'It goes without saying が、なぜ「言うまでもない」？',
    a: '「言うことなしに、そのまま進む」が文字どおりの意味です。わざわざ言わなくても話が進むほど、当たり前だ、ということです。',
  },
  {
    id: '2_gerundidiom.double',
    q: 'never と without で、なぜ「必ず〜する」になる？',
    a: '打ち消しが2つあるからです。「思い出すことなしに見ることは、決してない」は、「見れば、いつも思い出す」と同じです。',
    ex: [{ en: 'I never see this picture without thinking of my grandfather.', ja: 'この写真を見ると、必ず祖父を思い出す。' }],
  },
  // 2_partconst
  {
    id: '2_partconst.being',
    q: '形容詞だけのときに、なぜ Being を使う？',
    a: 'もとの Because he was tired の was を ing 形にするからです。tired は「疲れた」という形容詞で、動詞ではないので、be動詞が分詞になります。Being は意味が軽いので、省いて Tired で始めることもあります。',
  },
  {
    id: '2_partconst.havingbeen',
    q: 'Having been warned は、なぜ3語も重なる？',
    a: '「前に終わった」を表す having＋過去分詞と、「される」を表す be＋過去分詞を重ねたからです。もどる前に、もう注意を「された」と、2つのことを伝えています。',
  },
  {
    id: '2_partconst.with',
    q: 'with が、なぜ「〜した状態で」？',
    a: 'with は「〜を持って、〜といっしょに」です。「目が閉じている」という様子を、いっしょに持ったまま聞いていた、と考えます。with の後ろの名詞と分詞は、「目＝閉じられた」という関係です。',
    ex: [{ en: 'with his eyes closed / with the water running', ja: '目を閉じて／水を流したままで' }],
  },
  {
    id: '2_partconst.ownsubj',
    q: '分詞の前に、なぜ The movie が残っている？',
    a: '後ろの文の主語とちがうからです。主語が同じなら省けますが、終わったのは映画、出て行ったのは「みんな」です。省くと「みんなが終わった」ことになるので、残します。',
  },
  {
    id: '2_partconst.filled',
    q: 'filled の後ろは、なぜ with？',
    a: 'with は「〜を使って」で、何で満たされているかを示すからです。full は「いっぱいの」という形容詞で、中身を of で表します。',
  },
  {
    id: '2_partconst.silent',
    q: 'kept の後ろは、なぜ silently ではなく silent？',
    a: 'keep は、ここでは「〜の状態でいる」で、主語の様子を言っているからです。「彼＝だまっている」なので、名詞を説明する形容詞を使います。',
  },
  {
    id: '2_partconst.writedown',
    q: 'write に、なぜ down を付ける？',
    a: 'down は、頭の中や耳で聞いたことを、紙の上へ下ろして残す感じを足します。write だけでも「書く」ですが、down があると「書きとめる」になります。',
  },
  // 2_what
  {
    id: '2_what.called',
    q: 'what is called が、なぜ「いわゆる」？',
    a: '「〜と呼ばれているもの」が文字どおりの意味です。「みんなが生まれつきの指導者と呼んでいるもの」から「いわゆる」になります。what we call なら「私たちが〜と呼ぶもの」で、同じ意味です。',
  },
  {
    id: '2_what.worse',
    q: 'what was worse は、なぜ文の途中に入る？',
    a: '「もっと悪かったことは」という意味で、次に言うことへの話し手の感想を先に出しているからです。文の形には関わらないので、コンマで区切ります。',
  },
  {
    id: '2_what.insert',
    q: 'what と is の間に、なぜ you think が入る？',
    a: 'You think it is right. の it が what に変わって前へ出たからです。すると what you think is right と並びます。「（あなたが思うに）正しいこと」と、you think をかっこに入れて読むと分かります。',
  },
  {
    id: '2_what.owe',
    q: 'owe A to B は、なぜ「おかげ」？',
    a: 'owe は「借りがある」です。「今の自分を、先生に借りている」と考えるので、「〜のおかげだ」となります。',
  },
  {
    id: '2_what.just',
    q: 'That’s just what 〜 の just は、なぜ「ちょうど」？',
    a: 'just には「ぴったり」という意味があるからです。「それは、私が言おうとしていたことと、ぴったり同じだ」となります。',
  },
  // 2_whose
  {
    id: '2_whose.noart',
    q: 'whose の後ろの名詞に、なぜ the が付かない？',
    a: 'whose が my や his と同じ「だれの」を表す語だからです。the my father と言わないのと同じで、the や a と並べられません。関係代名詞のすぐ後ろに、何も付かない名詞があれば whose です。',
  },
  {
    id: '2_whose.thing',
    q: '物なのに、なぜ whose を使える？',
    a: 'whose は who と which の両方の「〜の」を受け持っているからです。物だけのための形はないので、家や会社にも使います。',
  },
  {
    id: '2_whose.object',
    q: 'whose novels が目的語なのに、なぜ前に出る？',
    a: '関係代名詞は、いつも先行詞のすぐ後ろに置くからです。whose は novels とはなれられないので、2語いっしょに前へ出ます。後ろには「主語＋動詞」が残ります。',
    ex: [{ en: 'Everyone reads his novels. → the writer whose novels everyone reads', ja: 'みんながその小説を読む作家' }],
  },
  {
    id: '2_whose.agree',
    q: 'whose の後ろの動詞は、何に合わせる？',
    a: 'whose のすぐ後ろの名詞に合わせます。その名詞が、後ろのまとまりの主語だからです。先行詞に合わせるのではありません。',
  },
  {
    id: '2_whose.steal',
    q: 'steal と rob は、なぜ使い分ける？',
    a: '何を目的語にするかがちがうからです。steal は「ぬすむ物」、rob は「おそわれる人や店」を後ろに置きます。自転車は物なので was stolen です。',
  },
  {
    id: '2_whose.win',
    q: 'win と beat は、なぜ使い分ける？',
    a: 'win の後ろは「勝ち取る試合や賞」、beat の後ろは「負かす相手」だからです。「相手に勝つ」と言うときに win を使わないようにします。',
  },
  // 2_relapp
  {
    id: '2_relapp.which',
    q: 'whom と which は、なぜ使い分ける？',
    a: '先行詞が人なら whom、物なら which と、受ける相手で決まるからです。of の前にある数の語（both、some、none）は、どちらでも同じです。',
  },
  {
    id: '2_relapp.numfirst',
    q: '数の語が、なぜ of whom や of which の前に来る？',
    a: 'もとは three of them（彼らのうちの3人）という順だからです。them が whom や which に変わっても、「数＋of＋全体」の並びはそのままで、まとまりごとコンマのあとに置きます。',
    ex: [{ en: 'Three of them were from abroad. → …, three of whom were from abroad.', ja: 'そのうち3人は外国から来ていた。' }],
  },
  {
    id: '2_relapp.verb',
    q: 'none of which や one of whom の動詞は、なぜ単数？',
    a: '主語の中心は which や whom ではなく、前にある none や one だからです。one は「1人」、none は no one から来た語なので、かたい文では単数で受けます。',
  },
  {
    id: '2_relapp.both',
    q: 'two なら both、3人以上なら all なのは、なぜ？',
    a: 'both は「2つとも」と、数が2だと決まっている語だからです。英語には、2つのときだけに使う語（both、either、neither）があります。',
  },
  {
    id: '2_relapp.whole',
    q: 'which が、なぜ前の文の内容を受けられる？',
    a: 'コンマのあとの which は「そしてそのことは」と読めるからです。前の名詞だけでなく、「何も言わなかったこと」全体を受けられます。',
  },
  {
    id: '2_relapp.discuss',
    q: 'discuss や attend の後ろに、なぜ前置詞が要らない？',
    a: 'discuss は「〜を話し合う」、attend は「〜に出席する」と、相手までふくんだ動詞だからです。日本語の「〜について」「〜に」につられて about や to を足さないようにします。',
  },
  // 2_subjunctive
  {
    id: '2_subjunctive.butfor',
    q: 'but は「しかし」なのに、なぜ But for が「〜がなければ」？',
    a: 'but には「〜を除いて、〜以外」という古くからの意味があります（nothing but water＝水のほかは何もない）。「あなたの助けを除いて考えると」から、「助けがなかったら」になりました。',
    ex: [{ en: 'But for his quick action, the fire would have spread.', ja: '彼がすばやく動かなかったら、火は広がっていただろう。' }],
  },
  {
    id: '2_subjunctive.noif',
    q: 'if がないのに、なぜ後ろは would？',
    a: 'Without や But for が、「もし〜がなかったら」という条件の役をするからです。実際にはあるものを「ない」と想像しているので、結果も現実ではなく、would や could を使います。',
  },
  {
    id: '2_subjunctive.asif',
    q: 'as if の後ろは、なぜ過去形？',
    a: '本当は上司でも金持ちでもないからです。事実とちがうことなので、過去形で現実からはなします。本当にそうかもしれないと思うときは、as if he is 〜 のように現在形も使えます。',
  },
  {
    id: '2_subjunctive.itstime',
    q: 'It’s time の後ろは、なぜ過去形？',
    a: '「もう寝ているはずなのに、まだ寝ていない」と、今の事実とちがう様子を思いうかべているからです。過去の話ではありません。It’s time to go to bed. なら、ただ「寝る時間だ」と言うだけです。',
  },
  {
    id: '2_subjunctive.mixed',
    q: '前と後ろで、なぜ形がそろわない？',
    a: '話している時がちがうからです。「あのとき勉強していたら」は過去なので had＋過去分詞、「今ごろ医者だろう」は今なので would＋原形です。now や today があれば、今の結果だと分かります。',
    ex: [{ en: 'If I had studied harder, I would be a doctor now.', ja: 'もっと勉強していたら、今ごろ医者だろうに。' }],
  },
  {
    id: '2_subjunctive.should',
    q: 'should は「すべき」なのに、なぜ「万一」？',
    a: 'この should は「〜すべき」ではなく、「ひょっとして〜することがあれば」という、昔からある使い方です。起こるかもしれないけれど、見込みは低い、という気持ちを足します。起こる場合もあるので、後ろは命令文でもかまいません。',
  },
  {
    id: '2_subjunctive.wereit',
    q: 'were が、なぜ it の前に出る？',
    a: 'If を省いたからです。if がないと条件の文だと分からないので、代わりに were を主語の前に出して知らせます。同じことができるのは、were、had、should の3つです。',
    ex: [{ en: 'If it were not for water → Were it not for water', ja: '水がなければ' }],
  },
  {
    id: '2_subjunctive.wereto',
    q: 'ありえない仮定に、なぜ were to を使う？',
    a: 'be to の「〜するほうへ向かう」を、過去形の were にして現実からはなした形だからです。「仮に〜することになったとしたら」と、頭の中だけの話だとはっきり示します。',
  },
  // 2_subjpastperf
  {
    id: '2_subjpastperf.why',
    q: '過去のことなのに、なぜ過去形ではなく had＋過去分詞？',
    a: '過去形は、「今の事実とちがう」というしるしに、もう使われているからです。過去の事実とちがうと言うには、そこからもう一段、昔へずらします。だから had＋過去分詞になります。',
    ex: [{ en: 'If I knew, … / If I had known, …', ja: '今知っていれば…／あのとき知っていたら…' }],
  },
  {
    id: '2_subjpastperf.wouldhave',
    q: '後ろの文は、なぜ would have＋過去分詞？',
    a: '起きなかった過去の結果を言うからです。would の後ろは原形なので、過去形は置けません。そこで「もう終わった」を表す have＋過去分詞を使います。would catch だと、今やこれからのことになります。',
  },
  {
    id: '2_subjpastperf.inv',
    q: 'If を省くと、なぜ Had が前に出る？',
    a: 'if がないと、条件の文だと分からないからです。代わりに had を主語の前に出し、「ふつうの文ではない」と知らせます。後ろに「？」がなく、コンマのあとに would have が続けば、疑問文ではなく「もし〜だったら」です。',
    ex: [{ en: 'If I had known → Had I known', ja: 'もし知っていたら' }],
  },
  {
    id: '2_subjpastperf.hadhad',
    q: 'Had I had と、なぜ had が2回出る？',
    a: '1つ目は時をずらすための had、2つ目は「持つ」という have の過去分詞だからです。If I had had enough time の、1つ目だけが前に出ました。',
  },
  {
    id: '2_subjpastperf.wish',
    q: 'I wish の後ろも、なぜ had＋過去分詞？',
    a: '今ではなく、過去のことをくやんでいるからです。今の願いなら過去形、過去への願いなら、もう一段昔の had＋過去分詞と、if の文と同じ決まりです。',
    ex: [{ en: 'I wish I knew. / I wish I had known.', ja: '知っていたらなあ。／知っていたらよかったのに。' }],
  },
  {
    id: '2_subjpastperf.fact',
    q: '仮定の文から、なぜ事実が分かる？',
    a: '「〜だったら」と想像するのは、実際はそうでなかったからです。肯定と否定をひっくり返すと、本当にあったことになります。',
  },
  {
    id: '2_subjpastperf.about',
    q: 'know about の about は、なぜ要る？',
    a: 'know him のように、直接知っていることなら前置詞は要りません。about は「〜のまわりのことを」で、変更があることやその事情を、話として知っている、となります。',
  },
  {
    id: '2_subjpastperf.place',
    q: 'in my place が、なぜ「私の立場で」？',
    a: 'place は「場所」です。私が今いる場所に、相手が代わりに立ってみたら、と考えます。同じ場所に立てば同じことにぶつかるので、「私の立場なら」という意味になります。',
  },
  // 2_nounclause
  {
    id: '2_nounclause.noun',
    q: '文が、なぜ主語や目的語になれる？',
    a: '頭に that や whether を付けると、「〜ということ」「〜かどうか」という大きな名詞になるからです。文の柱になる動詞は、そのまとまりのあとに、もう1つ出てきます。',
    ex: [{ en: 'That he is honest is certain.', ja: '彼が正直だということは確かだ。' }],
  },
  {
    id: '2_nounclause.if',
    q: '主語や前置詞の後ろでは、なぜ if を使えない？',
    a: '文の最初に If があると、「もし〜なら」と読まれてしまうからです。前置詞の後ろにも if は置きません。whether には「もし」の意味がないので、どこに置いても「〜かどうか」と分かります。',
  },
  {
    id: '2_nounclause.order',
    q: 'what や how の後ろは、なぜ「主語＋動詞」？',
    a: '疑問文ではなく、「〜かということ」という名詞のまとまりになっているからです。質問のしるしである did や語順の入れかえをやめ、ふつうの順にもどします。who が主語のときは、そのまま動詞が続きます。',
  },
  {
    id: '2_nounclause.that',
    q: 'that と what は、どう見分ける？',
    a: '後ろの文に足りない名詞があるかを見ます。we don’t have enough time や he lied to us のように、そろった文なら that です。said や need の後ろのように、「何を」が足りなければ what です。',
  },
  {
    id: '2_nounclause.fact',
    q: 'the fact の後ろに、なぜ that の文が付く？',
    a: 'どんな事実なのか、中身を言うためです。「彼がうそをついたという事実」と、fact と that の中身が同じものになります。',
  },
  {
    id: '2_nounclause.granted',
    q: 'take it for granted の it は、なぜ要る？',
    a: 'take の目的語になる that の文が長いので、先に it で場所を取るからです。granted は「認められた」で、「もう認められたものとして受け取る」から「当然と思う」になります。',
  },
  {
    id: '2_nounclause.single',
    q: 'that のまとまりが主語のとき、なぜ is？',
    a: '中にいくつ語があっても、「〜ということ」という1つの事がらだからです。it と同じように、単数で受けます。',
  },
  {
    id: '2_nounclause.dontthink',
    q: '「〜しないと思う」を、なぜ I don’t think 〜 と言う？',
    a: '英語は、打ち消しをなるべく早く知らせるからです。think のような動詞では、中の文の not を前に出すのがふつうです。「思わない」という形でも、伝えたいのは「〜しないだろう」ということです。',
  },
  // 2_formalobj
  {
    id: '2_formalobj.it',
    q: '「それ」と訳さない it を、なぜ置く？',
    a: 'found の後ろに長い to 〜 を置くと、そのあとの hard が、何のことか分からなくなるからです。it で目的語の場所を取り、hard まで言ってから、中身を後ろで説明します。',
    ex: [{ en: 'I found it hard to believe his story.', ja: '彼の話を信じるのは難しいと分かった。' }],
  },
  {
    id: '2_formalobj.that',
    q: 'that や this では、なぜいけない？',
    a: 'that や this は、目の前や前の文にある物を指す語だからです。これから出てくる内容を、先に仮に受けられるのは it だけです。',
  },
  {
    id: '2_formalobj.adj',
    q: 'it の後ろは、なぜ副詞ではなく形容詞？',
    a: '「it＝hard」と、「〜することは、どうなのか」を説明しているからです。It is hard. と言えるものを置くので、hardly や possibly ではなく形容詞になります。',
  },
  {
    id: '2_formalobj.forwho',
    q: 'for us は、なぜ to の前に置く？',
    a: 'to go だけでは、だれが行くのか分からないからです。「主語→動詞」の順になるように、する人を for で to のすぐ前に置きます。',
  },
  {
    id: '2_formalobj.rule',
    q: 'make it a rule は、なぜ「〜することにしている」？',
    a: 'rule は「決まり」です。「〜することを、自分の決まりにしている」と言っています。it が to 〜 の中身を受けています。',
  },
  {
    id: '2_formalobj.order',
    q: 'made clear it では、なぜいけない？',
    a: 'it は軽い語なので、動詞のすぐ後ろに置くからです。「it を、はっきりした状態にする」と、目的語、様子の順に並べます。',
  },
  {
    id: '2_formalobj.owe',
    q: 'owe it to A の to は、何？',
    a: 'owe は「借りがある」で、だれに借りているのかを to で示します。「うまくいったことを、彼女の助けに借りている」から「〜のおかげ」になります。',
  },
  // 2_inanimate
  {
    id: '2_inanimate.why',
    q: '物が主語なのに、なぜ人を動かす動詞を使える？',
    a: '英語は、「何が原因で、何が起きたか」を、原因を主語にして短く言うのを好むからです。日本語では、人を主語にして「大雨のせいで、私たちは〜できなかった」と直すと自然になります。',
    ex: [{ en: 'The rain prevented us from going out.', ja: '雨が私たちを、出かけることからはなした。→ 雨のせいで出かけられなかった。' }],
  },
  {
    id: '2_inanimate.from',
    q: 'prevent や keep の後ろは、なぜ from 〜ing？',
    a: 'from は「〜からはなれて」です。「出かけることから、私たちを引きはなす」と考えるので、「出かけられない」になります。from は前置詞なので ing 形です。',
  },
  {
    id: '2_inanimate.to',
    q: 'enable や cause の後ろは、なぜ to＋原形？',
    a: 'to は「〜するほうへ」と向かう先を表すからです。enable は「できるほうへ」、cause は「そうなるほうへ」人を動かします。prevent は反対に引きはなすので、from を使います。',
  },
  {
    id: '2_inanimate.of',
    q: 'remind の後ろに、なぜ of が要る？',
    a: 'remind は「（人に）気づかせる」という動詞で、すぐ後ろは人です。何についてなのかを of で足します。remember は「自分で思い出す」なので、思い出す物をすぐ後ろに置きます。',
  },
  {
    id: '2_inanimate.make',
    q: 'make の後ろだけ、なぜ to がない？',
    a: 'make は、させることと、その結果が同時に起きるととらえる動詞だからです。enable や cause とちがい、原形や形容詞をすぐ置きます。',
  },
  {
    id: '2_inanimate.rise',
    q: 'give rise to は、なぜ「引き起こす」？',
    a: 'rise は「上がること、起こること」という名詞です。「〜に、起こることをあたえる」から「〜を生じさせる」になりました。',
  },
  {
    id: '2_inanimate.brings',
    q: 'What brings you 〜? は、なぜ理由をたずねる文になる？',
    a: '「何があなたを、ここへ連れて来たのか」と聞いているからです。Why did you come? は、「なぜ来たのか」と責めるように聞こえることがあるので、こちらのほうがやわらかくなります。',
  },
  // 2_speech
  {
    id: '2_speech.shift',
    q: '中の動詞が、なぜ1つ昔にずれる？',
    a: '言ったのが過去なら、その時の「今」も、伝えている今から見れば過去だからです。言った人の目ではなく、伝える人の目で時を言い直します。言った時より前のことなら、had＋過去分詞にします。',
    ex: [{ en: '“I am tired.” → He said that he was tired.', ja: '「つかれている」→ 彼はつかれていると言った。' }],
  },
  {
    id: '2_speech.words',
    q: 'I や tomorrow も、なぜ変わる？',
    a: '話す人、時、場所が変わったからです。彼の言った I は、私から見れば he です。言った日の「明日」は、伝える日の「明日」とはかぎらないので、the next day（その次の日）とします。',
  },
  {
    id: '2_speech.if',
    q: 'はい・いいえの質問を伝えるとき、なぜ if が付く？',
    a: '疑問文を文の中に入れると、質問だと分かる語順が消えてしまうからです。何（what）やどこ（where）のような語もないので、「〜かどうか」の if や whether でつなぎます。',
  },
  {
    id: '2_speech.order',
    q: '伝えるとき、なぜ「主語＋動詞」の順にもどる？',
    a: 'もう相手への質問ではなく、「〜かということ」という名詞のまとまりだからです。did は疑問文のための語なので消え、過去のしるしは動詞にもどります。',
  },
  {
    id: '2_speech.tell',
    q: 'say と tell は、なぜ使い分ける？',
    a: 'tell は「人に伝える」と相手を必要とする動詞なので、人をすぐ後ろに置きます。say は「言葉を口に出す」ことに目が向くので、相手は to で足します。',
    ex: [{ en: 'He told me that 〜 / He said to me that 〜', ja: '彼は私に〜と言った。' }],
  },
  {
    id: '2_speech.order2',
    q: '命令を伝えるとき、なぜ to＋原形になる？',
    a: '命令は、「これから〜しなさい」と相手を向かわせることだからです。その向かう先を to で示します。「〜するな」なら、to の前に not を置きます。',
    ex: [{ en: '“Don’t give up.” → He told us not to give up.', ja: '「あきらめるな」→ 彼は私たちに、あきらめるなと言った。' }],
  },
  {
    id: '2_speech.truth',
    q: 'said が過去なのに、なぜ goes は現在形のまま？',
    a: '地球が太陽を回ることは、話した時も今も変わらず本当だからです。現在形は「今だけ」ではなく、いつでも成り立つ事実を表します。そのため、時をずらさずに伝えられます。',
  },
  // 2_emphasis
  {
    id: '2_emphasis.do',
    q: '肯定文なのに、なぜ do を入れる？',
    a: 'ふつうは疑問文や否定文でしか出てこない do を、わざわざ入れるからです。「本当に、する」と、することのほうに力がこもります。声に出すときも、do を強く読みます。',
    ex: [{ en: 'I want to see you. / I do want to see you.', ja: '会いたい。／本当に会いたい。' }],
  },
  {
    id: '2_emphasis.base',
    q: 'did の後ろは、なぜ原形？',
    a: 'do、does、did が、時や主語に合わせる仕事を引き受けるからです。疑問文や否定文と同じで、後ろの動詞には、もう s や過去形を付けません。',
  },
  {
    id: '2_emphasis.very',
    q: 'very は「とても」なのに、なぜ名詞に付く？',
    a: 'very の元の意味は「本当の、まさにその」だからです。the very reason は「本物の、その理由」です。「本当に」から「とても」の意味ができ、形容詞の前でも使うようになりました。',
  },
  {
    id: '2_emphasis.self',
    q: 'himself や itself が、なぜ「自身」の意味で付く？',
    a: '「ほかのものではなく、それ自身」と、もう一度指して強めるからです。文の骨組みには入らないので、なくても文は成り立ちます。1人なら -self、2人以上なら -selves です。',
  },
  {
    id: '2_emphasis.earth',
    q: 'on earth が、なぜ「いったい」？',
    a: '「この地球の上のどこをさがしても、何が」と、さがす範囲をいちばん広くして、分からない気持ちを強めるからです。in the world も同じ考え方です。疑問詞のすぐ後ろに置きます。',
  },
  {
    id: '2_emphasis.byfar',
    q: 'by far は、なぜ「ずばぬけて」？',
    a: 'by は「〜の差で」、far は「遠く」です。「遠い差をつけて一番」となります。very は最上級の前にそのまま置けないので、by far を使います。',
  },
  {
    id: '2_emphasis.even',
    q: 'even が、なぜ比較級を強める？',
    a: 'even は「〜でさえ」と、予想をこえることを示す語だからです。「これもおいしいのに、昨日のはそれをさらにこえていた」という気持ちで、比較級の前に置いて「さらに、いっそう」となります。',
  },
  // 2_cleft
  {
    id: '2_cleft.why',
    q: 'It was 〜 that ではさむと、なぜ強くなる？',
    a: '1つの文を2つに分けて、「それは〜だった」と、言いたい語だけを先に見せるからです。残りの「〜したのは」は that のあとに回ります。「ほかのものではなく、それだ」という気持ちが出ます。',
    ex: [{ en: 'John broke the window. → It was John that broke the window.', ja: 'ジョンが窓を割った。→ 窓を割ったのはジョンだ。' }],
  },
  {
    id: '2_cleft.where',
    q: '場所や時を強めるのに、なぜ where や when ではない？',
    a: 'この that は、前の名詞を説明しているのではなく、強める語と残りの文を分ける目印だからです。in Paris の in が残っていて、「パリで」まで言い終わっているので、「そこで」の意味をもつ where は要りません。',
  },
  {
    id: '2_cleft.test',
    q: '強調の文かどうかは、なぜ「取って」確かめる？',
    a: 'It is と that は、あとから足した目印だからです。取って並べると、元の文が残ります。It is important that you come. は、取ると文にならないので、it が that の中身を受けているだけの別の文です。',
  },
  {
    id: '2_cleft.wh',
    q: '疑問詞があると、なぜ was it の順になる？',
    a: 'たずねたい語を文の最初に出し、残りは疑問文の順にするからです。It was who that 〜 の who を前に出し、was it と入れかえました。that より後ろは、元の順のままです。',
  },
  {
    id: '2_cleft.who',
    q: 'who を使えるのは、どんなとき？',
    a: '強める語が人のときです。物や事がら、時や場所には使えないので that にします。後ろの動詞は、It ではなく、強めている人に合わせます。残りの文の、本当の主語だからです。',
    ex: [{ en: 'It is my parents who support me.', ja: '私を支えてくれるのは両親だ。' }],
  },
  {
    id: '2_cleft.until',
    q: 'It was not until 〜 that が、なぜ「〜して初めて」？',
    a: '「昨日までは、聞いていなかった」を強めた形だからです。昨日までずっと「ない」なら、昨日になって初めて「あった」ことになります。not を until といっしょに前へ出しています。',
  },
  {
    id: '2_cleft.count',
    q: 'count は「数える」なのに、なぜ「大切だ」？',
    a: '「数に入る」という意味があるからです。数に入れるほどの値打ちがある、ということから「重要だ」になりました。',
  },
  {
    id: '2_cleft.because',
    q: 'because of のあとに he was sick を置けないのは、なぜ？',
    a: 'of は前置詞で、後ろは名詞だけだからです。文を続けるなら because にします。強める語句は、文でも It was と that の間に置けます。',
  },
  // 2_inversion
  {
    id: '2_inversion.neither',
    q: 'Neither do I は、なぜ do が I の前に来る？',
    a: '否定の語 neither を、文の最初に出したからです。英語では、否定の語が文の頭に来ると、後ろが疑問文と同じ順（do＋主語）になります。聞く人に、「この文は、頭から打ち消しています」と早く知らせるためです。打ち消しは neither にあるので、do に not は付けません。',
    ex: [{ en: 'I don’t like it, either. → Neither do I.', ja: '私も好きではない。' }],
  },
  {
    id: '2_inversion.so',
    q: 'So do I は、なぜ So I do ではない？',
    a: 'so（そのように）を文の頭に出し、いちばん伝えたい新しいこと、つまり「私も」の I を最後に置くためです。英語は、大事な新しい情報を文の終わりに置きます。So I do. だと、「本当に、そのとおりだ」と、相手の言ったことを認めるだけになります。',
    ex: [{ en: 'I like coffee. — So do I.', ja: 'コーヒーが好きだ。―私も。' }],
  },
  {
    id: '2_inversion.which',
    q: 'do・can・am は、どう選ぶ？',
    a: '前の文の動詞をくり返す代わりに、1語で受けるからです。like のような一般動詞なら do や does、過去なら did、can’t なら can、be動詞なら am や is です。主語は新しい人に合わせるので、He likes 〜 に「私も」と言うなら do です。',
    ex: [{ en: 'I’m tired. — So am I. / I can’t swim. — Neither can I.', ja: 'つかれた。―私も。／泳げない。―私も。' }],
  },
  {
    id: '2_inversion.neg',
    q: 'Never を前に出すと、なぜ語順が変わる？',
    a: 'ふつう文の中にある打ち消しの語を、強めるために頭へ出したからです。「この文は打ち消しだ」と早く知らせるように、助動詞もいっしょに主語の前へ出て、疑問文と同じ順になります。Rarely、Seldom、Little、Not only も、打ち消しの仲間です。',
    ex: [{ en: 'I have never seen it. → Never have I seen it.', ja: '一度も見たことがない。' }],
  },
  {
    id: '2_inversion.only',
    q: 'Only then は否定ではないのに、なぜ語順が変わる？',
    a: 'only は「それだけで、ほかはちがう」と、打ち消しの意味をかくし持っているからです。「その時初めて分かった」は、「その時までは分からなかった」と同じです。そこで、Never と同じ順になります。',
  },
  {
    id: '2_inversion.did',
    q: '前に出す助動詞がないときは、なぜ did を使う？',
    a: '主語の前に出せるのは、be動詞や have、can のような語だけだからです。understood のような一般動詞は動かせないので、疑問文と同じように do、does、did を借りてきます。did が過去を引き受けるので、動詞は原形にもどります。',
    ex: [{ en: 'I understood it only then. → Only then did I understand it.', ja: 'その時初めて分かった。' }],
  },
  {
    id: '2_inversion.until',
    q: 'Not until や Only when のすぐ後ろの文は、なぜ語順が変わらない？',
    a: 'そこは「いつまで」「いつ」と時を言う部分で、文の中心ではないからです。入れかわるのは、中心の文の「主語と助動詞」だけです。Not until I got home did I notice it. なら、I got home はそのままで、did I notice のほうが変わります。',
  },
  {
    id: '2_inversion.place',
    q: '場所を前に出したとき、なぜ does を使わない？',
    a: '打ち消しの倒置とは、別のしくみだからです。「丘の上に」と場面を先に見せ、そこにある物を最後に出して目立たせます。There is 〜 と同じで、動詞がそのまま主語の前に来ます。',
  },
  {
    id: '2_inversion.lay',
    q: '「横たわる」の過去形が、なぜ lay？',
    a: 'lie は lie – lay – lain と変わる動詞だからです。「〜を置く」の lay（lay – laid – laid）と、つづりがたまたま同じになります。後ろに「何を」がなければ lie のほうです。',
  },
  {
    id: '2_inversion.rise',
    q: 'rise と raise は、なぜ使い分ける？',
    a: 'rise は「自分で上がる」、raise は「〜を上げる」だからです。後ろに「何を」があれば raise です。ねだんがひとりでに上がったと言うので、rise を使います。',
  },
  // 2_partialneg
  {
    id: '2_partialneg.part',
    q: 'not all が、なぜ「全部〜ない」にならない？',
    a: 'not は、すぐ後ろの all を打ち消しているからです。「全部」というところが打ち消されるので、「全部というわけではない」となり、そうである物も残ります。always や everyone、both も同じで、「いつも」「全員」「両方」だけを打ち消します。',
    ex: [{ en: 'Not all of them agreed. / None of them agreed.', ja: '全員が賛成したわけではない。／だれも賛成しなかった。' }],
  },
  {
    id: '2_partialneg.none',
    q: '全部を打ち消すときは、なぜ別の語にする？',
    a: '「1つもない」と言うには、「全部」を打ち消すのではなく、「ゼロ」を表す語が要るからです。none は no one、never は「一度もない」、neither は「2つのどちらもない」で、語の中に打ち消しが入っています。',
  },
  {
    id: '2_partialneg.double',
    q: 'haven’t と neither を、なぜいっしょに使えない？',
    a: 'neither が、もう「どちらも〜ない」と打ち消しを持っているからです。打ち消しを2つ重ねると、打ち消しどうしが消し合ってしまいます。not を使うなら、either に変えます。',
  },
  {
    id: '2_partialneg.adv',
    q: 'not のあとが、なぜ necessary ではなく necessarily？',
    a: '「必ず〜する、必ず本当だ」と、動詞や文を説明するところだからです。名詞を説明する形容詞の necessary や entire は、ここには置けません。',
  },
  {
    id: '2_partialneg.every',
    q: 'all と every は、後ろの形がなぜちがう？',
    a: 'all は全体をまとめて見るので、数えられる名詞なら複数形です。every は1人1人を順に見るので、名詞は単数、動詞も s の付く形になります。',
  },
  {
    id: '2_partialneg.info',
    q: 'all が付くのに、なぜ is？',
    a: '動詞は、of の後ろの名詞に合わせるからです。information は数えられない名詞で、どれだけ量があっても単数で受けます。',
  },
  {
    id: '2_partialneg.base',
    q: 'always が間に入っても、なぜ bring のまま？',
    a: 'does が、主語に合わせる仕事をもうしているからです。always は間にはさまっただけなので、does の後ろは原形という決まりは変わりません。',
  },
  // 2_conj
  {
    id: '2_conj.nowthat',
    q: 'now that が、なぜ理由になる？',
    a: 'now は「今は」、that は「〜という状態なので」です。「今はもう〜になったから」と、変わったばかりのことを理由にします。because とちがい、「前はそうではなかった」という感じがあります。',
  },
  {
    id: '2_conj.farlong',
    q: 'as far as と as long as は、なぜ使い分ける？',
    a: 'far は「きょり」なので、知識や関わりがとどく「範囲」を言います。long は「時間」なので、「〜している間は」から「〜という条件なら」になります。私の知る範囲なら far、守ってほしい条件なら long です。',
  },
  {
    id: '2_conj.even',
    q: 'even though と even if は、なぜ使い分ける？',
    a: 'though は、本当のことを認めて「〜だけれども」と言う語です。if は、まだ分からないことを「もし〜でも」と仮に言う語です。even は、どちらも「〜でさえ」と強めているだけで、even 1語では文をつなげません。',
  },
  {
    id: '2_conj.from',
    q: 'distinguish の後ろは、なぜ from？',
    a: 'from は「〜からはなして」です。事実を意見から引きはなして見る、と考えるので「区別する」になります。',
  },
  {
    id: '2_conj.account',
    q: 'account for が、なぜ「説明する」？',
    a: 'account は「計算、勘定」です。「〜の分の勘定を合わせる」ことから、「なぜそうなったか説明がつく」「全体のうち、その分を占める」という意味になりました。',
  },
  {
    id: '2_conj.fear',
    q: 'for fear that は、なぜ「〜しないように」に近い意味になる？',
    a: 'fear は「おそれ」という名詞です。「聞こえないというおそれのために」と言っているので、that の中には、起きてほしくないことをそのまま書きます。that の中に、さらに not を足す必要はありません。',
  },
  {
    id: '2_conj.moment',
    q: 'the moment が、なぜ接続詞になる？',
    a: '「彼女が私を見た、その瞬間に」という言い方の、when が省かれた形だからです。後ろに文を続けて、as soon as と同じように使います。',
  },
  {
    id: '2_conj.suppose',
    q: 'suppose や provided が、なぜ「もし」になる？',
    a: 'suppose は「〜と考えてみなさい」、provided は「〜と決めておけば」という動詞から来ています。どちらも、それだけで条件を表すので、if を重ねません。後ろは that の文です。',
  },
  {
    id: '2_conj.since',
    q: 'since は「〜以来」なのに、なぜ「〜なので」？',
    a: 'since は「その時から、今まで」と、始まりの所を示す語です。「かさを忘れたところから、ぬれるという結果が始まった」と考えると、始まりがそのまま理由になります。相手も知っていそうな理由を、先に言うときによく使います。',
  },
  // 2_connadv
  {
    id: '2_connadv.comma',
    q: 'however や therefore は、なぜコンマだけでは文をつなげない？',
    a: 'but や so は文と文をつなぐ接続詞ですが、however（しかしながら）や therefore（したがって）は、つながりの意味を足すだけの副詞だからです。副詞には、つなぐ力がありません。前の文をピリオドかセミコロン（;）で区切ってから使います。',
    ex: [{ en: 'He was ill, but he went. / He was ill; however, he went.', ja: '彼は病気だったが行った。' }],
  },
  {
    id: '2_connadv.mark',
    q: '後ろに、なぜコンマを付ける？',
    a: '文の本体に入る前に、つながりを知らせる語を1つはさんでいるからです。コンマで切ると、「しかしながら、」と、ひと息おいてから本題に入る形になります。',
  },
  {
    id: '2_connadv.choose',
    q: 'どの語にするかは、どう決める？',
    a: '空所の前と後ろの文を、日本語で短く言ってみます。反対の内容なら however、前が原因で後ろが結果なら therefore、同じ向きの点を足すなら moreover です。語の意味だけでなく、2つの文の関係で決まります。',
  },
  {
    id: '2_connadv.otherwise',
    q: 'otherwise は、なぜ「さもないと」？',
    a: 'other（ほかの）と wise（やり方で）が合わさった語です。「そうではない、別のやり方だと」という意味なので、前の文とは反対の場合を言います。',
  },
  {
    id: '2_connadv.nevertheless',
    q: 'nevertheless は、なぜ「それでもなお」？',
    a: 'never（決してない）、the（その分だけ）、less（より少なく）が並んだ語です。「つかれていても、その分だけ減ることはなく」から、「それでも」になりました。',
  },
  {
    id: '2_connadv.asresult',
    q: 'as a result の as は、何？',
    a: '「〜として」です。「1つの結果として」が文字どおりの意味で、前の文を原因として受けます。',
  },
  {
    id: '2_connadv.still',
    q: 'still は「まだ」なのに、なぜ「それでも」？',
    a: '「おそかった。それでもまだ、歩くという気持ちは変わらない」と、続いていることを表すからです。文の初めに置いてコンマで区切ると、この意味になります。',
    ex: [{ en: 'It was late. Still, we decided to walk home.', ja: 'おそかった。それでも、私たちは歩いて帰ることにした。' }],
  },
  {
    id: '2_connadv.besides',
    q: 'beside と besides は、なぜ意味がちがう？',
    a: 'beside は「〜の横に」という場所の語です。besides は、「横にもう1つ足して」から「そのうえ、〜のほかに」となった語で、s が付きます。',
  },
  {
    id: '2_connadv.instead',
    q: 'instead の前に、なぜ「しない」「やめた」という内容が来る？',
    a: 'instead は「その代わりに」だからです。何かをやめたり、しなかったりして空いた所に、別のものを入れます。先に「やめた」と言うから、代わりに何をしたのかを続けられます。',
  },
  // 2_comparison
  {
    id: '2_comparison.noother',
    q: 'No other 〜 as や Nothing is as 〜 as が、なぜ一番の意味になる？',
    a: '「トムと同じくらい高い人は、ほかに1人もいない」なら、トムが一番高いからです。other は、トム自身を比べる相手から外しています。「1人もいない」なので、後ろの名詞は単数です。',
    ex: [{ en: 'No other boy in the class is as tall as Tom.', ja: 'クラスにトムほど背の高い男子はいない。' }],
  },
  {
    id: '2_comparison.asas',
    q: 'as が、なぜ2つ要る？',
    a: '前の as は「同じくらい」、後ろの as は「〜と比べて」と、役目がちがうからです。「同じくらい」と言うだけなので、間の語は -er にせず、もとの形にします。',
  },
  {
    id: '2_comparison.notso',
    q: 'not so much A as B は、なぜ「AというよりB」？',
    a: '「BほどにはAではない」が、文字どおりの意味だからです。Aである度合いがBに届かないので、「Aというより、むしろB」となります。',
  },
  {
    id: '2_comparison.to',
    q: 'inferior や equal の後ろは、なぜ to？',
    a: 'inferior はラテン語から来た語で、-er の形ではないので than を使いません。equal も「〜に等しい」と相手に向き合わせる語です。どちらも「〜に対して」の to で相手を示します。',
  },
  {
    id: '2_comparison.less',
    q: 'less は、なぜもとの形の前に付く？',
    a: 'less は「より少なく」で、程度が低いほうへの比較を受け持つからです。more の反対の語なので、後ろの語は -er にしません。',
  },
  {
    id: '2_comparison.ever',
    q: '最上級の後ろに、なぜ I have ever seen が来る？',
    a: '比べる範囲を示すためです。ever は「今までのどの時でも」なので、「今までに見た、全部の中で」一番となります。movie のあとの that は省かれています。',
  },
  {
    id: '2_comparison.second',
    q: '「2番目」なのに、なぜ最上級を使う？',
    a: '大きい順に並べて、上から2つ目を言うからです。順番を付けるもとになるのは「いちばん大きい」の largest なので、その前に second を置きます。どれのことか1つに決まるので、the も付けます。',
  },
  // 2_prep
  {
    id: '2_prep.on',
    q: '影響や負担の相手は、なぜ on？',
    a: 'on は「上にくっついて」です。重い荷物が上にのる、力が上から加わる、と考えます。depend on も、相手の上に体をあずける様子から「頼る、〜しだいだ」になりました。',
  },
  {
    id: '2_prep.from',
    q: 'distinguish は、なぜ from？',
    a: 'from は「〜からはなして」だからです。うわさを事実から引きはなして見ることが、「区別する」ことになります。',
  },
  {
    id: '2_prep.ofobj',
    q: '名詞にすると、なぜ of が入る？',
    a: 'cancel the concert の cancel は動詞なので、相手をすぐ後ろに置けます。cancellation という名詞にすると、その力がなくなり、of で「〜を」の関係を示します。',
    ex: [{ en: 'destroy the forest → the destruction of the forest', ja: '森を破壊する→森の破壊' }],
  },
  {
    id: '2_prep.for',
    q: 'for は、なぜ「責任」「応募」「才能」に使う？',
    a: 'for は「〜のほうへ、〜のために」と、向かう先を示すからです。責任が向かう仕事、手に入れたくて向かう職、力が向く分野を表します。',
  },
  {
    id: '2_prep.to',
    q: 'addition や contribute の後ろは、なぜ to？',
    a: 'to は「〜へ」と、着く先を示すからです。足していく先、力を届ける先、according to なら合わせる相手を表します。どれも前置詞の to なので、後ろは名詞です。',
  },
  {
    id: '2_prep.overthrough',
    q: 'get over と go through は、なぜちがう意味？',
    a: 'over は、山を「こえて」向こうへ出るので「立ち直る」です。through は、トンネルの中を「通りぬけて」いるところなので「（つらいことを）経験する」です。',
  },
  {
    id: '2_prep.least',
    q: 'at least の at は、何？',
    a: 'at は、目もりの1点を指します。「いちばん少ない（least）点で見ても」なので、「少なくとも」になります。at most なら「多くても」です。',
  },
  {
    id: '2_prep.hand',
    q: 'the other hand の hand は、何？',
    a: '左右の「手」です。片手に1つの面、もう片方の手に反対の面をのせて比べる様子から、「一方で」になりました。手の上なので on です。',
  },
  {
    id: '2_prep.consist',
    q: 'consist の後ろは、なぜ of？',
    a: 'of は「〜でできている」と、材料や中身を示すからです。made of と同じ of です。consist は「成り立つ」と自分の様子を言う動詞なので、受け身にはしません。',
  },
  {
    id: '2_prep.resultin',
    q: 'result in と result from は、なぜ反対の意味？',
    a: 'in は「〜の中へ」と行き着く先、from は「〜から」と出どころを示すからです。雪が遅れに行き着くなら result in、遅れが雪から来ているなら result from です。',
  },
  {
    id: '2_prep.with',
    q: 'deal の後ろは、なぜ with？',
    a: 'with には「〜を相手に」という意味があるからです。deal with は、問題を相手にして向き合い、かたづけようとする様子を表します。',
  },
  {
    id: '2_prep.under',
    q: 'under は「下」なのに、なぜ「〜の途中」？',
    a: '工事という動きの下に置かれている、と考えるからです。under discussion なら「話し合いの途中」です。',
  },
  {
    id: '2_prep.tosurprise',
    q: 'To my surprise の to は、何？',
    a: '「行き着く先」を示します。出来事が、私のおどろきという結果に行き着いた、ということです。surprise は、ここでは名詞です。',
  },
  {
    id: '2_prep.notprep',
    q: 'discuss や marry に、なぜ about や with が要らない？',
    a: '「〜について話し合う」「〜と結婚する」と、「〜について」「〜と」の意味まで動詞に入っているからです。日本語の「と」や「に」に合わせて前置詞を足すと、まちがいになります。',
  },
  {
    id: '2_prep.in',
    q: 'hand in と dressed in は、なぜ同じ in？',
    a: 'どちらも「中に」です。先生の手元の中へわたすので「提出する」、服の中に体が入っているので「着ている」となります。',
  },
  {
    id: '2_prep.succeed',
    q: 'succeed in の後ろは、なぜ to climb ではない？',
    a: 'in が前置詞だからです。後ろに動詞を置くときは、ing を付けて名詞に変えます。「登ることにおいて成功した」と考えます。insist on も同じです。',
  },
  {
    id: '2_prep.about',
    q: 'be about to が、なぜ「まさに〜するところ」？',
    a: 'about は「〜のまわりに、近くに」です。「〜する、すぐそばにいる」ので、「今にも〜しようとしている」になります。',
  },
  {
    id: '2_prep.mistakefor',
    q: 'mistake A for B の for は、何？',
    a: '「〜の代わりに、〜として」と、入れかわるものを示す for です。本当は A なのに、頭の中で B として受け取ってしまうので、「A を B とまちがえる」となります。take A for B の for も同じです。',
  },
  {
    id: '2_prep.takeover',
    q: 'take over が、なぜ「引きつぐ」？',
    a: 'take は「取る」、over は「こちら側へ移って」という感じを足します。ほかの人が持っていた仕事や責任を、こちらへ移して受け取るので「引きつぐ」です。だれから受け取ったかは from で示します。',
  },
]
