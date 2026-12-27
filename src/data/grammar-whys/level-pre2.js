// 文法で「なぜ？」と思う所の説明（準2級）。id は「単元.名前」、q は学習者の疑問、a はその理由、ex は例（英文と和訳）。
// 文を直したら node scripts/grammar-whys.mjs --stamp で読んだ記録を押し直す。

export const GRAMMAR_WHYS_PRE2 = [
  // pre2_pastperf
  {
    id: 'pre2_pastperf.why',
    q: '過去形があるのに、なぜ had＋過去分詞も要る？',
    a: '過去の出来事が2つあるとき、どちらが先かを動詞の形で示すためです。「着いた」時から見て、もっと前にあったことを、一段昔へずらして had＋過去分詞にします。過去形だけだと、着いたのと同時に出発したように聞こえます。',
    ex: [{ en: 'When I arrived, the train had left.', ja: '私が着いたとき、電車はもう出ていた。' }],
  },
  {
    id: 'pre2_pastperf.shift',
    q: '現在完了とは、どうちがう？',
    a: '目を置く場所がちがうだけです。現在完了は「今」から過去をふり返り、過去完了は「過去のある時」からさらに前をふり返ります。だから「経験」「継続」「完了」の意味は同じで、have が had に変わります。',
  },
  {
    id: 'pre2_pastperf.onlyone',
    q: 'three years ago なのに、なぜ had met ではいけない？',
    a: 'had＋過去分詞は、比べる「過去のある時」があって初めて使えるからです。昔のことだから had を使うのではありません。出来事が1つだけなら、どんなに昔でも過去形です。',
  },
  {
    id: 'pre2_pastperf.moved',
    q: 'before の後ろは、なぜ過去形のまま？',
    a: '「引っ越した」時が基準の時だからです。基準は過去形で言い、それより前から続いていたほうを had＋過去分詞にします。before があれば順番は分かるので、会話では両方を過去形で言うこともあります。',
  },
  {
    id: 'pre2_pastperf.never',
    q: 'never は、なぜ had と過去分詞の間？',
    a: 'not と同じで、文の形を作る語（ここでは had）のすぐ後ろに置くからです。never は「一度も〜ない」と打ち消しを持っているので、not は付けません。',
  },
  {
    id: 'pre2_pastperf.runout',
    q: 'run out of は、なぜ「使い切る」？',
    a: 'run out は「流れ出てしまう」です。中身が全部外へ流れて、なくなってしまう様子から、「使い切る」になりました。何がなくなったかを of で示します。',
  },
  {
    id: 'pre2_pastperf.leave',
    q: '「忘れてきた」のに、なぜ forget ではない？',
    a: '場所を言うときは、「そこに残してきた」と考えて leave を使います。forget は「思い出せない、持ってくるのを忘れる」で、at home のような場所とは組になりません。',
  },
  // pre2_perfprog
  {
    id: 'pre2_perfprog.why',
    q: '現在完了と、なぜ使い分ける？',
    a: '目を向けるところがちがいます。have been 〜ing は「どれだけの時間、している最中か」、have＋過去分詞は「どれだけ終わったか」です。時間の長さを言うなら進行形、量や回数を言うなら現在完了、と考えます。',
    ex: [{ en: 'I have been reading for two hours. / I have read three chapters.', ja: '2時間読み続けている。／3章読み終えた。' }],
  },
  {
    id: 'pre2_perfprog.been',
    q: 'has raining ではなく、なぜ been が入る？',
    a: 'has の後ろに来るのは過去分詞、ing の前に来るのは be動詞です。その両方をかなえるのが、be の過去分詞 been です。どちらかを落とすと、前後がつながりません。',
  },
  {
    id: 'pre2_perfprog.state',
    q: 'know や belong は、なぜ進行形にしない？',
    a: '進行形は、始めたり止めたりできる動作の途中を表します。「知っている」「〜のものである」は、とちゅうで止めたり、また始めたりしない状態です。続いているという意味を動詞がもう持っているので、have known で足ります。',
  },
  {
    id: 'pre2_perfprog.since',
    q: '始まった時を言うのに、なぜ from ではなく since？',
    a: 'from は始まりの点を言うだけで、今までつながりません。since は「その時から今までずっと」と線を引く語です。長さを言うときは for です。',
  },
  {
    id: 'pre2_perfprog.workon',
    q: 'work の後ろの on は、なぜ要る？',
    a: 'work は「働く」という動きだけの動詞で、相手をすぐ後ろに置けません。on は「〜にくっついて」なので、仕事に張り付いて取り組む様子になります。',
  },
  {
    id: 'pre2_perfprog.loss',
    q: '「赤字を出す」が、なぜ make a loss？',
    a: 'make は「作り出す」で、profit（利益）も loss（損）も、会社の活動が作り出した結果と考えるからです。',
  },
  {
    id: 'pre2_perfprog.learnto',
    q: 'learn の後ろは、なぜ driving ではなく to drive？',
    a: 'まだできないことを、これからできるようになる、という向きがあるからです。to は「〜に向かって」を表すので、learn to 〜 で「〜できるようになる、習う」となります。',
  },
  {
    id: 'pre2_perfprog.only',
    q: 'only は、なぜ have と been の間？',
    a: 'not や just と同じように、文の形を作る語（have）のすぐ後ろに置くからです。「たった5分しか」と、待った時間の短さを言っています。',
  },
  // pre2_habit
  {
    id: 'pre2_habit.would',
    q: 'will の過去形の would が、なぜ「よく〜したものだ」？',
    a: 'will には、「〜するものだ」と、いつもの行動を表す使い方があります。それを過去にすると「あのころは、よく〜したものだ」になります。くり返したことなので often がよく付き、昔のいつごろの話かを示す語句といっしょに使います。',
  },
  {
    id: 'pre2_habit.state',
    q: 'there would be や would live は、なぜいけない？',
    a: 'この would は、「機会があるたびに〜した」と、くり返した動作を思い出す語だからです。「公園があった」「住んでいた」は、ずっと続いた状態で、くり返しではありません。状態には used to を使います。',
  },
  {
    id: 'pre2_habit.usedto',
    q: 'used to は、なぜ「今はちがう」まで伝わる？',
    a: 'used to には「前はいつもそうだった」と、終わった時期として区切る感じがあります。だから、「今はもうそうではない」と言わなくても伝わります。過去形の played だけでは、今どうかは分かりません。',
  },
  {
    id: 'pre2_habit.wasused',
    q: 'was used to にすると、なぜ意味が変わる？',
    a: 'used to は2語で1つの助動詞のように働き、前に be動詞は付きません。be動詞が付くと、used は「慣れている」という形容詞になり、「〜に慣れていた」という別の言い方になります。',
  },
  {
    id: 'pre2_habit.uses',
    q: '主語が3人称単数でも、なぜ uses to にならない？',
    a: '「以前は〜した」の used to は、過去だけの言い方だからです。今の習慣を言うときは、uses to ではなく現在形（smokes）を使います。',
  },
  {
    id: 'pre2_habit.use',
    q: 'didn’t のあとは、なぜ use to？',
    a: 'did が過去を引き受けているので、後ろは原形の use にもどします。didn’t played と言わないのと同じです。',
  },
  {
    id: 'pre2_habit.habit',
    q: 'habit と custom は、どうちがう？',
    a: 'habit は、1人の人が知らないうちにくり返している「くせ、習慣」です。custom は、ある社会の人たちが昔から守っている「ならわし」です。in the habit of は「〜する習慣の中にいる」という言い方で、of の後ろは ing 形です。',
  },
  {
    id: 'pre2_habit.fishing',
    q: 'take me の後ろは、なぜ to fish ではなく fishing？',
    a: 'go fishing（つりに行く）の go を take（連れて行く）に変えた形だからです。take me の後ろに、同じ fishing が残ります。',
  },
  // pre2_usedto
  {
    id: 'pre2_usedto.to',
    q: 'be used to の後ろは、なぜ原形ではなく ing？',
    a: 'この to は「〜に対して」という前置詞だからです。be used to the new school と、名詞を置けることで分かります。前置詞の後ろに動詞を置くときは、ing 形にして名詞に変えます。',
    ex: [{ en: 'He is used to snow. / He is used to driving in the snow.', ja: '雪に慣れている。／雪の中の運転に慣れている。' }],
  },
  {
    id: 'pre2_usedto.live',
    q: '「以前は〜した」の used to は、なぜ後ろが原形？',
    a: 'こちらの to は、want to や have to と同じ、動詞の原形に付く to だからです。前に be動詞がなく、used to の2語で1つの助動詞のように働きます。be動詞があるかどうかを、まず見ます。',
  },
  {
    id: 'pre2_usedto.get',
    q: 'be used to と get used to は、どうちがう？',
    a: 'be は「〜である」という状態、get は「〜になる」という変化です。もう慣れているなら be、これから慣れていく、慣れるのに時間がかかった、と言うなら get です。',
  },
  {
    id: 'pre2_usedto.passive',
    q: '道具が主語だと、なぜ意味が変わる？',
    a: 'ナイフや木材は、何かに「慣れる」ことができません。ここの used は「使われる」という受け身で、to cut は「切るために」という目的です。だから、後ろは原形になります。主語が人か物かを見ると、まちがえません。',
  },
  {
    id: 'pre2_usedto.used',
    q: 'used は「使った」なのに、なぜ「慣れている」？',
    a: '何度も使った物は、手になじみます。そこから used は「なじんだ、慣れた」という形容詞になりました。この used は「ユースト」と読みます。accustomed も同じ意味で、後ろに同じ to を使います。',
  },
  // pre2_hadbetter
  {
    id: 'pre2_hadbetter.had',
    q: '今のことなのに、なぜ have ではなく had？',
    a: '過去のことを言っているのではありません。過去形を使って、現実から少しはなして言う、昔からの決まった形です。「そのほうがよい状態を持つことになる」というところから来ています。主語や時が変わっても、had のままです。',
  },
  {
    id: 'pre2_hadbetter.base',
    q: 'had better の後ろは、なぜ to のない原形？',
    a: 'had better の2語で、should と同じ1つの助動詞のように働くからです。should go と言うのと同じく、すぐ後ろに原形を置きます。had を見て過去分詞を置いたり、to を足したりしないようにします。',
  },
  {
    id: 'pre2_hadbetter.not',
    q: 'not は、なぜ had の後ろではなく better の後ろ？',
    a: 'had better が2語で1つの助動詞だからです。1つのまとまりの中に not を割りこませず、まとまりの後ろに置きます。should not go の should の場所に had better が入った、と考えます。',
    ex: [{ en: 'You should not go. / You had better not go.', ja: '行くべきではない。／行かないほうがよい。' }],
  },
  {
    id: 'pre2_hadbetter.strong',
    q: 'had better は、なぜ should より強く聞こえる？',
    a: '「そうしないと困ったことになるよ」という気持ちがふくまれるからです。like や or の後ろに、悪い結果が続くこともよくあります。目上の人には、should や It would be better to 〜 のほうが失礼になりません。',
  },
  {
    id: 'pre2_hadbetter.doctor',
    q: '「医者にみてもらう」は、なぜ see？',
    a: 'see には「会う」という意味があり、医者に会いに行くことを表します。みるのは医者ですが、英語では自分を主語にして「医者に会う」と言います。',
  },
  {
    id: 'pre2_hadbetter.withyou',
    q: 'take an umbrella に、なぜ with you を付ける？',
    a: 'take は「持って行く、取る」と意味の広い語です。with you（あなたといっしょに）を付けると、「手元に持って出かける」ことがはっきりします。',
  },
  // pre2_causative
  {
    id: 'pre2_causative.noto',
    q: 'make や let の後ろに、なぜ to がない？',
    a: 'させることと、その人がすることが同時に起きるからです。to は「これから向かう先」を表すので、間があく感じになります。see や hear も、見聞きするのと動作が同時なので、to を付けずに原形を置きます。',
    ex: [{ en: 'The teacher made us clean the room.', ja: '先生は私たちに部屋をそうじさせた。' }],
  },
  {
    id: 'pre2_causative.get',
    q: 'get のときだけ、なぜ to が要る？',
    a: 'get は「働きかけて、そうするところまで持って行く」という意味だからです。説得する時間があり、その行き着く先を to で示します。頼んだり言い聞かせたりする手間を感じる言い方です。',
  },
  {
    id: 'pre2_causative.pp',
    q: 'have my hair cut は、なぜ「切ってもらう」になる？',
    a: 'have の後ろに「髪＝切られた」という組を置いているからです。髪が切られた状態を持つ、つまり「切ってもらう」になります。髪は自分で切るのではなく「切られる」側なので、過去分詞です。I cut my hair. なら、自分で切ったことになります。',
    ex: [{ en: 'I had my hair cut. / I had him cut my hair.', ja: '髪を切ってもらった。／彼に髪を切ってもらった。' }],
  },
  {
    id: 'pre2_causative.person',
    q: 'have の後ろは、原形と過去分詞を、なぜ使い分ける？',
    a: 'すぐ後ろの名詞が「する側」か「される側」かで決まります。私が車を洗うので had me wash、先生が作文を見るので had my teacher check です。物は「される」側なので、had the car washed と過去分詞にします。',
    ex: [{ en: 'My mother had me wash the car. / My mother had the car washed.', ja: '母は私に車を洗わせた。／母は車を洗ってもらった。' }],
  },
  {
    id: 'pre2_causative.seeing',
    q: 'see の後ろは、原形と ing で、なぜ意味がちがう？',
    a: '原形は「始めから終わりまで」、ing は「している途中」を見たことを表します。通りをわたり切るのを見たなら cross、わたっている最中が目に入ったなら crossing です。',
  },
  {
    id: 'pre2_causative.kinds',
    q: 'make・have・let・get は、なぜこんなに種類がある？',
    a: 'どうやってさせるかがちがうからです。make は、いやでもさせる。have は、仕事や役目として頼む。let は、したがっているのを許す。get は、説得してしてもらう。日本語では、どれも「させる、してもらう」になります。',
  },
  {
    id: 'pre2_causative.help',
    q: 'help me の後ろは、なぜ原形でも to でもよい？',
    a: 'もともとは to を付けていましたが、よく使ううちに make や let と同じ短い形も広まったからです。今は原形のほうがよく使われます。',
  },
  {
    id: 'pre2_causative.keep',
    q: 'keep の後ろは、なぜ原形や過去分詞ではなく running？',
    a: 'keep は「ある状態のままにする」です。エンジンが自分で動いている、その途中の状態を保つので ing です。閉めたままにするなら、ドアは「閉められる」側なので closed になります。',
  },
  // pre2_itfor
  {
    id: 'pre2_itfor.it',
    q: '本当の主語を、なぜ後ろに回す？',
    a: 'to で始まる主語は長くなりやすく、前に置くと「だから、どうなのか」がなかなか出てきません。英語は長いものを後ろに置くのを好むので、it で場所を取っておき、結論を先に言います。',
  },
  {
    id: 'pre2_itfor.of',
    q: 'kind や careless のときだけ、なぜ of？',
    a: '「親切だ」と言われているのは、行いだけでなく、その人自身だからです。of は「〜が持っている」という意味で、親切さがその人のものだと示します。「人＝形容詞」と言えれば of、言えなければ for です。',
    ex: [{ en: 'It was kind of you to help me. （You were kind.）', ja: '手伝ってくれて、あなたは親切でした。' }],
  },
  {
    id: 'pre2_itfor.for',
    q: 'important や hard は、なぜ for？',
    a: '大切だ、難しいと言っているのは「すること」のほうで、人ではありません。「その人が大切だ」という意味ではないので、of は使えません。for は、「〜にとって」と、to の動作をする人を示します。',
    ex: [{ en: 'It is hard for me to wake up early. （× I am hard.）', ja: '早起きは私には難しい。' }],
  },
  {
    id: 'pre2_itfor.takes',
    q: '時間が「かかる」に、なぜ take を使い、me が入る？',
    a: 'take は「取る」で、その動作が私から1時間を取っていく、と考えます。だから「人→時間」の順に並べます。何をするのにかかるのかは、後ろの to 〜 で説明します。',
  },
  {
    id: 'pre2_itfor.whoto',
    q: 'to の動作をする人は、なぜ to の前に置く？',
    a: 'to get enough sleep だけでは、だれがねむるのか分かりません。ふつうの文の「主語→動詞」と同じ順になるように、する人を to のすぐ前に置きます。',
  },
  // pre2_tooenough
  {
    id: 'pre2_tooenough.too',
    q: 'not がないのに、なぜ「できない」になる？',
    a: 'too は「度をこしている」という語だからです。「飲むには熱すぎる」と言えば、飲めないことまで伝わります。to 〜 は「何をするには」を表し、打ち消しの意味は too が持っています。very は「とても」と言うだけなので、この意味は出ません。',
    ex: [{ en: 'It is too hot to drink.', ja: '飲むには熱すぎる。→ 熱すぎて飲めない。' }],
  },
  {
    id: 'pre2_tooenough.enough',
    q: 'enough は、なぜ形容詞の後ろに置く？',
    a: 'very や too は、先に程度を言ってから形容詞につなぎます。enough は「それで足りている」と、あとから評価する語です。「強い、それで足りる」という順になります。名詞に付くときは、many や some と同じ「量の語」なので、名詞の前に置きます。',
    ex: [{ en: 'strong enough / enough money', ja: '十分に強い／十分なお金' }],
  },
  {
    id: 'pre2_tooenough.noit',
    q: '最後に it を付けると、なぜまちがい？',
    a: '飲む物や買う物が、もう主語として文の最初に出ているからです。to drink の後ろは、その主語が入るはずの空いた場所です。it を置くと、同じ物を2回言うことになります。',
  },
  {
    id: 'pre2_tooenough.so',
    q: 'so 〜 that の文に言いかえると、なぜ it が要る？',
    a: 'that の後ろは「主語＋動詞」のそろった、別の1つの文だからです。その文の中で「何を」がまだ言われていないので、it が必要です。too 〜 to は1つの文の中なので、付けません。',
    ex: [{ en: 'It was so heavy that I couldn’t lift it.', ja: '重すぎて持ち上げられなかった。' }],
  },
  {
    id: 'pre2_tooenough.on',
    q: 'walk on の on は、なぜ残す？',
    a: 'もとは walk on the ice です。the ice が主語として前に出ても、「氷の上を」という関係は消えないので、on を残します。walk だけだと「氷を歩く」というつながらない形になります。',
  },
  {
    id: 'pre2_tooenough.forto',
    q: 'enough の後ろは、for と to のどちら？',
    a: '後ろに置くものの種類で決まります。the trip のような名詞なら前置詞 for、buy のような動詞なら to＋原形です。for は前置詞なので、後ろに動詞の原形を置けません。',
  },
  {
    id: 'pre2_tooenough.reach',
    q: 'reach には、なぜ to が要らない？',
    a: 'reach は「〜に届く、〜に着く」と、行き着く先までふくんだ動詞だからです。go や get は動きだけなので to が要りますが、reach は相手をすぐ後ろに置きます。',
  },
  // pre2_purpose
  {
    id: 'pre2_purpose.inorder',
    q: 'to だけでよいのに、なぜ in order to もある？',
    a: 'to＋原形は「〜するために」のほかに、「〜すること」「〜するための」の意味も持っています。in order（〜という順序で）を付けると、目的の意味だけになり、読みちがえられません。書き言葉でよく使います。',
  },
  {
    id: 'pre2_purpose.sothat',
    q: '目的を言うのに、なぜ so that と文を使う？',
    a: 'to＋原形では、その動作をするのは文の主語になります。「みんなが分かるように」のように、別の人がすることなら、その人を主語にした文が必要です。so that は「その結果〜となるように」と、文をつなぎます。',
    ex: [{ en: 'Speak slowly so that everyone can understand.', ja: 'みんなが分かるように、ゆっくり話しなさい。' }],
  },
  {
    id: 'pre2_purpose.not',
    q: 'not は、なぜ to の前？',
    a: '打ち消したいのは to の後ろの動作なので、そのまとまりの頭に not を置きます。to と原形ははなさないのが基本です。文の動詞を打ち消すのではないので、don’t は使いません。',
  },
  {
    id: 'pre2_purpose.could',
    q: 'so that の中に、なぜ can や could を入れる？',
    a: '目的は、まだ起きていない「そうなるように」という内容だからです。「できる」の can や「〜だろう」の will を入れて、これからのことだと示します。文の動詞が過去なら、could や would にそろえます。',
  },
  {
    id: 'pre2_purpose.purpose',
    q: 'for the purpose of の後ろは、なぜ ing？',
    a: 'of が前置詞だからです。purpose は「目的」という名詞で、「〜という目的のために」と of で中身を続けます。to は使わず、studying と名詞の形にします。',
  },
  {
    id: 'pre2_purpose.wake',
    q: '「起こす」と「起きる」で、なぜ動詞がちがう？',
    a: '英語は、相手に働きかけるのか、自分がそうなるのかで動詞を分けることが多いからです。wake は後ろに the baby のような相手を置けます。rise は自分が起きるだけなので、相手を置けません。',
  },
  {
    id: 'pre2_purpose.writedown',
    q: 'it は、なぜ write と down の間に入る？',
    a: 'it のような代名詞は軽く、もう分かっている情報だからです。英語は、大事な語を最後に置くのを好むので、it を間に入れ、down で終わります。write it down の順だけが正しい形です。',
  },
  {
    id: 'pre2_purpose.need',
    q: '動詞 need があると、なぜ make は to make？',
    a: '1つの文に、動詞は1つが基本だからです。We need が文の柱なので、make をそのまま続けると柱が2本になります。to を付けて「成功させるために」という説明に変えます。',
  },
  // pre2_gerundidiom
  {
    id: 'pre2_gerundidiom.prep',
    q: 'like や of の後ろは、なぜ ing？',
    a: '前置詞の後ろに置けるのは名詞です。動詞を置きたいときは、ing を付けて「〜すること」という名詞に変えます。feel like の like は「好き」ではなく、「〜のような」という前置詞です。',
    ex: [{ en: 'I feel like cooking.', ja: '料理したい気分だ。' }],
  },
  {
    id: 'pre2_gerundidiom.in',
    q: 'have difficulty の後ろは、なぜ to ではなく ing？',
    a: 'もとは have difficulty in 〜ing で、「〜することの中で苦労する」です。この in が、よく省かれます。見えなくても前置詞があった場所なので、ing 形が残っています。',
  },
  {
    id: 'pre2_gerundidiom.help',
    q: 'cannot help が、なぜ「せずにはいられない」？',
    a: 'この help は「助ける」ではなく「さける、止める」という意味です。「笑うことをさけられない」から「笑わずにはいられない」になります。さける相手は、ing 形の名詞で言います。',
  },
  {
    id: 'pre2_gerundidiom.nouse',
    q: 'It is no use の no は、なぜ not ではない？',
    a: 'use が「役に立つこと」という名詞だからです。名詞を「少しもない」と打ち消すときは no を使います。it は、後ろの asking him（彼に聞くこと）を先に受けています。',
  },
  {
    id: 'pre2_gerundidiom.thereno',
    q: 'There is no 〜ing が、なぜ「できない」？',
    a: '「知るということが、そもそも存在しない」と言っているからです。する方法がないので、「だれにも〜できない」という意味になります。',
  },
  {
    id: 'pre2_gerundidiom.worth',
    q: 'worth visiting は、なぜ「訪れられる」と受け身にしない？',
    a: 'worth は「〜の値打ちがある」で、「訪れることの値打ちがある」と考えるからです。だれが訪れるかを言わない ing なので、being visited にしなくても、博物館が訪れられる側だと分かります。',
  },
  {
    id: 'pre2_gerundidiom.on',
    q: 'On 〜ing が、なぜ「〜するとすぐ」？',
    a: 'on は「くっついている」です。犬を見たことに、泣き出したことがぴったりくっついているので、間があかず「すぐ」になります。in 〜ing なら「〜している間に」です。',
    ex: [{ en: 'On seeing the dog, the child began to cry.', ja: '犬を見るとすぐ、その子は泣き出した。' }],
  },
  // pre2_participle
  {
    id: 'pre2_participle.side',
    q: 'ing と過去分詞を、なぜ使い分ける？',
    a: '名詞が「する側」か「される側」かを伝えるためです。ing は「〜している」、過去分詞は「〜される、〜された」です。説明する名詞を主語にして短い文を作ると、分かりやすくなります。The watch was made. と言えるので a watch made です。',
  },
  {
    id: 'pre2_participle.place',
    q: '1語なら前、2語以上なら後ろなのは、なぜ？',
    a: '名詞の前に長い説明があると、何の話かがなかなか出てこないからです。1語なら前に置き、語句が付いて長くなったら、先に名詞を言ってから後ろで説明します。',
    ex: [{ en: 'a sleeping baby / a baby sleeping on the sofa', ja: '眠っている赤ちゃん／ソファーで眠っている赤ちゃん' }],
  },
  {
    id: 'pre2_participle.feel',
    q: '気持ちを言うとき、なぜ人が過去分詞になる？',
    a: 'surprise は「おどろく」ではなく「おどろかせる」、bore は「たいくつさせる」という動詞だからです。人は、そうさせられる側なので surprised、物事は、そうさせる側なので boring になります。',
    ex: [{ en: 'The game was exciting. / We were excited.', ja: '試合はわくわくさせた。／私たちはわくわくした。' }],
  },
  {
    id: 'pre2_participle.keep',
    q: 'keep や leave、find の後ろに、なぜ「人・物＋様子」と並べる？',
    a: '「私＝待っている」「窓＝開いている」という関係を作るためです。keep や leave は「その状態のままにする」、find は「その状態だと気づく」となります。後ろの語は、直前の人や物の様子を説明しています。その人が「待つ」側なら waiting です。',
  },
  {
    id: 'pre2_participle.see',
    q: 'see や hear の後ろは、なぜ ing？',
    a: '見たり聞いたりした時に、その動作の途中だったからです。始めから終わりまで見たのなら、原形を使います。',
  },
  {
    id: 'pre2_participle.came',
    q: 'came running は、なぜ動詞が2つ並んでいる？',
    a: 'running は文の動詞ではなく、来たときの様子を足す語だからです。文の動詞は came だけで、「走っている状態で来た」となります。sat surrounded も同じで、「囲まれた状態ですわっていた」です。',
  },
  // pre2_partconst
  {
    id: 'pre2_partconst.why',
    q: '接続詞と主語を、なぜ消してよい？',
    a: 'する人が後ろの文の主語と同じなので、言わなくても分かるからです。文の動詞ではなくなったしるしとして、ing 形にします。時なのか理由なのかは、2つの内容の関係から読み取ります。',
    ex: [{ en: 'Because she felt tired, she went to bed. → Feeling tired, she went to bed.', ja: '疲れていたので、彼女は寝た。' }],
  },
  {
    id: 'pre2_partconst.having',
    q: '先に終わったことは、なぜ Having＋過去分詞？',
    a: 'ing 形だけでは、後ろの文と同じころのことに聞こえるからです。「もう終えている」という完了の have＋過去分詞を使い、その have を ing にして、時間のずれを示します。',
  },
  {
    id: 'pre2_partconst.not',
    q: 'not は、なぜ分詞の前に置く？',
    a: '打ち消すのは、分詞のまとまり全体だからです。もう文の動詞ではないので、didn’t のような形は使えません。まとまりの頭に not を1つ置くだけにします。',
  },
  {
    id: 'pre2_partconst.passive',
    q: 'ing ではなく、過去分詞で始まるのはなぜ？',
    a: '後ろの文の主語が「される側」だからです。もとの形は Being seen や Being written で、being は言わなくても分かるので、よく省きます。町は「見られる」、本は「書かれる」側です。',
  },
  {
    id: 'pre2_partconst.subject',
    q: 'だれの動作かは、どこで分かる？',
    a: 'コンマの後ろの文の主語です。分詞に主語が書かれていないときは、後ろの主語が、その動作をした人になります。だから Walking home, a coin was found. とすると、コインが歩いていたことになってしまいます。',
  },
  {
    id: 'pre2_partconst.generally',
    q: 'speaking する人が主語とちがうのに、なぜよい？',
    a: '「一般的に言えば」と話しているのは、いつも話し手だからです。だれのことか迷わないので、決まった言い方として、文の主語に関係なく使えます。judging from（〜から判断すると）も同じです。',
  },
  {
    id: 'pre2_partconst.while',
    q: 'while を残して、while running としてよいのはなぜ？',
    a: 'while の後ろの I was は、前の I と同じで、言わなくても分かるからです。while を残すと、「〜している最中に」という意味がはっきりします。',
  },
  {
    id: 'pre2_partconst.take',
    q: 'おふろに「入る」が、なぜ take？',
    a: '英語には、take a walk、take a rest のように、「take＋名詞」で1回の動作を表す言い方があります。a bath は「1回の入浴」で、それを自分のものとして取る、と考えます。',
  },
  // pre2_reladv
  {
    id: 'pre2_reladv.where',
    q: '場所なのに which ではなく where なのは、なぜ？',
    a: 'where には「そこで」の意味が入っているからです。「私はその家で生まれた」の「その家で」が where に変わり、前に出ました。which は「その家」という名詞だけなので、「で」にあたる in が足りなくなります。',
    ex: [{ en: 'I was born in the house. → the house where I was born', ja: '私が生まれた家' }],
  },
  {
    id: 'pre2_reladv.gap',
    q: '先行詞が場所でも、where にならないことがあるのは、なぜ？',
    a: '先行詞の種類ではなく、後ろの文で何が足りないかで決まるからです。visited や stayed at の後ろは名詞が足りないので、名詞の代わりをする which を使います。後ろがそろった文なら、where です。',
    ex: [{ en: 'the park which I visited / the park where I played', ja: '私が訪れた公園／私が遊んだ公園' }],
  },
  {
    id: 'pre2_reladv.when',
    q: '時を表す名詞の後ろは、なぜ when？',
    a: 'when に「その時に」の意味が入っているからです。「私たちはその日に会った」の「その日に」が when に変わって、前に出ました。後ろに足りない名詞はありません。',
  },
  {
    id: 'pre2_reladv.why',
    q: 'reason の後ろは、なぜ why？',
    a: '「その理由で」の意味が why に入っているからです。why の代わりに for which とも言えます。the reason か why の片方だけでも意味が通るので、会話ではよく片方を省きます。',
  },
  {
    id: 'pre2_reladv.how',
    q: 'the way how と言えないのは、なぜ？',
    a: 'how は「〜する方法」、the way も「〜する方法」で、同じことを2回言うことになるからです。今の英語では、どちらか片方だけを使うと決まっています。',
    ex: [{ en: 'This is how he did it. / This is the way he did it.', ja: 'このようにして彼はそれをした。' }],
  },
  {
    id: 'pre2_reladv.prep',
    q: 'on which や in which の前置詞は、どう決める？',
    a: '先行詞を後ろの文にもどして決めます。「その日に」は on the day、「その家で」は in the house なので、on which、in which です。前置詞と which を合わせると、when や where 1語と同じ働きになります。',
  },
  {
    id: 'pre2_reladv.far',
    q: 'when が day からはなれているのは、なぜ？',
    a: 'The day when robots will take care of old people will soon come. では、主語が長すぎて、will come がなかなか出てきません。先に文を終わらせ、長い説明を後ろに回しました。',
  },
  {
    id: 'pre2_reladv.fut',
    q: 'when の後ろなのに、なぜ will を使う？',
    a: '「〜するとき」と時を示す when の後ろでは、未来のことも現在形で言います。ここの when は、the day がどんな日かを説明しているだけなので、その決まりは当てはまりません。',
  },
  {
    id: 'pre2_reladv.born',
    q: '「生まれる」が、なぜ受け身？',
    a: 'bear は「産む」という動詞で、born はその過去分詞だからです。子どもは母親に「産まれる」側なので、was born となります。日本語の「生まれる」にも、受け身の「れる」と同じ形が残っています。',
  },
  {
    id: 'pre2_reladv.tell',
    q: 'tell は、なぜ me をすぐ後ろに置ける？',
    a: 'tell は「人に伝える」と、相手をふくんだ動詞だからです。say は言葉のほうに目が向くので、相手には to が要ります（say to me）。',
  },
  // pre2_nonrestrictive
  {
    id: 'pre2_nonrestrictive.comma',
    q: 'コンマを付けると、なぜ意味が変わる？',
    a: 'コンマは、そこで一度文を切るしるしです。先に「だれ、何」が決まっていて、あとから情報を足します。コンマがないと、いくつかある中から「どれなのか」をしぼる説明になります。',
    ex: [{ en: 'He has a son who is a pilot. / He has a son, who is a pilot.', ja: 'パイロットの息子が（1人）いる（ほかの息子もいるかもしれない）。／息子が1人いて、パイロットだ。' }],
  },
  {
    id: 'pre2_nonrestrictive.that',
    q: 'コンマのあとに、なぜ that を使えない？',
    a: 'that は「どれのことか」をしぼるときに使う語だからです。コンマのあとは、もう決まっているものへの付け足しなので、しぼる必要がなく、who や which だけを使います。',
  },
  {
    id: 'pre2_nonrestrictive.omit',
    q: '目的語の代わりなのに、なぜ省けない？',
    a: 'コンマで文が切れているので、which がないと、後ろの文が前とどうつながるのか分からなくなるからです。コンマのない文では、名詞のすぐ後ろに文が続くので、なくても分かります。',
  },
  {
    id: 'pre2_nonrestrictive.whole',
    q: 'which が、前の文の内容を受けられるのは、なぜ？',
    a: 'コンマのあとの which は、「そしてそのことは」と読めるからです。前の名詞だけでなく、「〜と言ったこと」という内容全体も受けられます。and it（そしてそれは）に置きかえると確かめられます。',
  },
  {
    id: 'pre2_nonrestrictive.whom',
    q: 'both of や some of のあとは、なぜ them ではなく whom や which？',
    a: 'them だと、コンマの前後が両方とも1人前の文になり、つなぐ語がなくなるからです。関係代名詞には、文と文をつなぐ働きがあります。of の後ろなので、人なら who ではなく whom、物なら which になります。',
    ex: [{ en: 'He has two sons, and both of them became doctors.', ja: '息子が2人いて、2人とも医者になった。' }],
  },
  {
    id: 'pre2_nonrestrictive.famous',
    q: 'famous の後ろは、なぜ for？',
    a: 'for には「〜の理由で」という意味があるからです。「古い寺があるために有名だ」となります。famous as なら「〜として有名だ」で、町そのものが何であるかを言います。',
  },
  {
    id: 'pre2_nonrestrictive.break',
    q: '「故障する」は、なぜ break down？',
    a: 'break は「こわれる」、down は「下がって止まる」感じを足します。動いていた機械が力を失って止まる様子です。形がくだけるのではなく、動かなくなるときに使います。',
  },
  {
    id: 'pre2_nonrestrictive.present',
    q: '山の高さは、なぜ現在形で言う？',
    a: '山の高さは、昔も今も変わらないからです。英語の現在形は「今だけ」ではなく、いつでも成り立つ事実を言う形です。過去の話の中でも、そこだけは現在形で言えます。',
  },
  {
    id: 'pre2_nonrestrictive.as',
    q: 'come as a surprise の as は、何？',
    a: '「〜として」です。「おどろきとしてやって来る」から「〜には意外だった」となります。だれにとってかは、行き着く先を示す to で表します。',
  },
  // pre2_what
  {
    id: 'pre2_what.what',
    q: '疑問文ではないのに、なぜ what？',
    a: 'what には「〜するもの、〜すること」という使い方があります。the thing which を1語にまとめた形で、何かをたずねているのではありません。「何」と訳して合わなければ、「〜すること」と読みます。',
    ex: [{ en: 'Tell me what you want.', ja: '欲しいものを言いなさい。' }],
  },
  {
    id: 'pre2_what.that',
    q: 'what と that は、どう見分ける？',
    a: '見るところは2つです。前に説明される名詞がなく、後ろの文に名詞が足りなければ what。前に名詞があれば that や which です。後ろの文に足りないものがないときの that は、「〜ということ」です。',
    ex: [{ en: 'I know what he said. / I know that he said so.', ja: '彼が言ったことを知っている。／彼がそう言ったということを知っている。' }],
  },
  {
    id: 'pre2_what.thing',
    q: 'the thing what は、なぜいけない？',
    a: 'what の中に、もう the thing（もの、こと）が入っているからです。並べると、「もの」を2回言うことになります。',
  },
  {
    id: 'pre2_what.single',
    q: 'What 〜 が主語のとき、なぜ動詞は単数の形？',
    a: '「〜すること」というまとまり全体を、1つの事がらと見るからです。中の語がいくつあっても、it と同じように扱います。どこまでが主語かは、2つ目の動詞の前で切ると分かります。',
  },
  {
    id: 'pre2_what.wasis',
    q: 'what it was が、なぜ「昔の姿」？',
    a: '「それがそうであったもの」が、文字どおりの意味です。was が過去なので「昔どうだったか」、is なら「今どうか」になります。used to be を使うと、「今はちがう」ことが、いっそうはっきりします。',
  },
  {
    id: 'pre2_what.atob',
    q: 'A is to B の to は、何？',
    a: '「〜に対して」という関係を表します。「読書の、心に対する関係」は「運動の、体に対する関係」と同じだ、と言っています。what は「〜であるもの」で、後半のまとまりを作ります。',
  },
  {
    id: 'pre2_what.just',
    q: 'just は、なぜ have と told の間？',
    a: 'not や never と同じで、文の形を作る have のすぐ後ろに置く語だからです。',
  },
  // pre2_preprel
  {
    id: 'pre2_preprel.front',
    q: '前置詞を、なぜ関係代名詞の前に出す？',
    a: 'in the house は、もともと1つのまとまりだからです。the house が which に変わって前へ動くとき、in もいっしょに動けます。前置詞とその相手がはなれないので、書き言葉で好まれます。',
    ex: [{ en: 'He lives in the house. → the house in which he lives', ja: '彼が住んでいる家' }],
  },
  {
    id: 'pre2_preprel.choose',
    q: 'どの前置詞にするかは、どう決める？',
    a: '先行詞を後ろの文にもどして、もとの文を作ります。speak なら to、open なら道具の with、sit なら on か in、というように、後ろの動詞や形容詞が前置詞を決めます。先行詞だけを見ても決まりません。',
  },
  {
    id: 'pre2_preprel.whom',
    q: '人なのに、who ではなく whom なのは、なぜ？',
    a: '前置詞の後ろには、he ではなく him のような形が来ます。whom は、その him にあたる形です。前置詞がすぐ前にあるときは、会話でも whom を使います。',
  },
  {
    id: 'pre2_preprel.that',
    q: 'in that や for that は、なぜいけない？',
    a: '関係代名詞の that は、前置詞のすぐ後ろには置けない決まりだからです。前置詞を文の終わりに残せば、that も使えます。',
    ex: [{ en: 'the house in which he lives / the house that he lives in', ja: '彼が住んでいる家' }],
  },
  {
    id: 'pre2_preprel.left',
    q: '前置詞が、なぜ文の途中に残っている？',
    a: '相手の名詞が前へ出て、前置詞だけが元の場所に残ったからです。会話では、このほうがふつうです。残す場合は関係代名詞を省けますが、前置詞を前に出したときは省けません。',
  },
  {
    id: 'pre2_preprel.where',
    q: 'in which を where に言いかえられるのは、なぜ？',
    a: 'where に「そこで」と、in の意味まで入っているからです。前置詞＋which の2語分を1語で言えます。だから in where とは言いません。',
  },
  {
    id: 'pre2_preprel.speed',
    q: 'speed の前置詞は、なぜ at？',
    a: 'at は、目もりの1点を指す語だからです。速さ、温度、値段は、目もりのどこかを指すので、at a high speed のように at を使います。',
  },
  {
    id: 'pre2_preprel.repair',
    q: 'is のあとが、なぜ repaired？',
    a: 'エンジンは「修理される」側だからです。道具を使う人は、だれでもよいので言わず、受け身にしています。',
  },
  // pre2_indirect
  {
    id: 'pre2_indirect.order',
    q: '文の中の疑問文は、なぜふつうの語順にもどる？',
    a: '主語の前に動詞を出すのは、「これは質問です」と相手に知らせるしるしです。文の中に入ると、もう質問ではなく「〜かということ」という名詞のまとまりになるので、そのしるしをやめます。',
    ex: [{ en: 'Where is the bank? → Do you know where the bank is?', ja: '銀行がどこか知っていますか。' }],
  },
  {
    id: 'pre2_indirect.do',
    q: 'did や does が、なぜ消える？',
    a: 'did や does は、疑問文を作るために出てきた語だからです。ふつうの語順にもどると、いらなくなります。その代わり、did が持っていた過去のしるしを動詞にもどして、left とします。',
    ex: [{ en: 'Why did he leave? → I wonder why he left.', ja: '彼がなぜ帰ったのかと思う。' }],
  },
  {
    id: 'pre2_indirect.whether',
    q: '「〜かどうか」に、なぜ that を使えない？',
    a: 'that は「〜ということ」と、決まった内容をつなぐ語です。雨が降るのか降らないのか、まだ決まっていないときは、2つのどちらかを表す whether や if を使います。',
  },
  {
    id: 'pre2_indirect.if',
    q: 'if は「もし」なのに、なぜ「〜かどうか」？',
    a: 'ask や know の後ろに置くと、「もしそうなら、そうだと教えて」という気持ちから、「〜かどうか」になります。動詞の目的語の場所にあれば「〜かどうか」、文に条件を足していれば「もし〜なら」です。',
  },
  {
    id: 'pre2_indirect.subject',
    q: 'who のあとに、なぜすぐ動詞が来る？',
    a: 'who が、そのまとまりの主語だからです。「だれが次のリーダーになるか」の「だれが」にあたるので、who will be がもう「主語＋動詞」の順になっています。',
  },
  {
    id: 'pre2_indirect.will',
    q: 'if や whether の後ろなのに、なぜ will を使える？',
    a: '未来のことを現在形で言うのは、「もし〜なら」と条件を言う if のときだけです。「〜かどうか」のまとまりは名詞の働きなので、未来なら will をそのまま使います。',
  },
  {
    id: 'pre2_indirect.had',
    q: 'had finished や had happened と、なぜ一段昔にする？',
    a: 'たずねた時、説明しようとした時が過去で、終えたことや事故は、それよりさらに前だからです。順番を示すために、had＋過去分詞にします。',
  },
  {
    id: 'pre2_indirect.happen',
    q: 'happen は、なぜ受け身にしない？',
    a: 'happen は「起こる」と、ひとりでに起きることを言い、後ろに「何を」を置かない動詞だからです。受け身は、目的語を主語にして作る形なので、目的語がなければ作れません。',
  },
  {
    id: 'pre2_indirect.way',
    q: '「行き方」は、なぜ road ではなく way？',
    a: 'road や street は、目に見える道そのものです。way は「そこへ行くための道すじ」で、曲がり角や乗り物までふくみます。聞きたいのは行き方なので、way を使います。',
  },
  // pre2_subjunctive
  {
    id: 'pre2_subjunctive.ifpresent',
    q: '明日のことなのに、if の中は、なぜ will ではなく現在形？',
    a: 'if の中は、「雨が降る」という場合を1つ決めて置く所で、予想を言う所ではないからです。「〜だろう」という予想の will は、その結果を言うもう一方の文に置きます。日本語でも「明日降るだろうなら」とは言いません。',
    ex: [{ en: 'If it rains tomorrow, I will stay home.', ja: '明日雨が降れば、家にいる。' }],
  },
  {
    id: 'pre2_subjunctive.which',
    q: '本当の条件か、想像か、どこで決める？',
    a: '起こるかもしれないと思って言うなら現在形と will、起こらない、または事実とちがうと思って言うなら過去形と would です。文の中では、もう一方の動詞が will か would かが手がかりになります。',
  },
  {
    id: 'pre2_subjunctive.could',
    q: 'would と could は、どう使い分ける？',
    a: 'would は will の過去形で「〜するだろう」、could は can の過去形で「〜できるだろう」です。どちらも過去形にして、想像の話だと示しています。',
  },
  {
    id: 'pre2_subjunctive.hightime',
    q: '「もう寝る時間だ」なのに、なぜ went と過去形？',
    a: '本当ならもう寝ているはずなのに、まだ寝ていないからです。今の事実とちがうことを言うので、if の文と同じように過去形を使います。high は「十分に来ている」という感じを足します。',
  },
  {
    id: 'pre2_subjunctive.shoes',
    q: '「あなたの立場」が、なぜ shoes？',
    a: '相手のくつをはいて、その人のいる所に立ってみる、という想像からできた言い方です。くつは2つで1組なので shoes と複数形です。',
  },
  {
    id: 'pre2_subjunctive.join',
    q: 'join の後ろに、なぜ with が要らない？',
    a: 'join は「〜に加わる」と、相手までふくんだ動詞だからです。日本語の「〜に」につられて前置詞を足さないようにします。',
  },
  {
    id: 'pre2_subjunctive.answer',
    q: '質問に would があると、なぜ答えも would？',
    a: '「もし当たったら」という想像の中で話しているからです。will で答えると、本当に当たる予定があるように聞こえます。',
  },
  // pre2_comparison
  {
    id: 'pre2_comparison.the',
    q: '「〜すればするほど」に、なぜ the を2つ付ける？',
    a: 'この the は「その」ではなく、「その分だけ」という意味の、昔からある語です。「どれだけ〜する分、それだけ〜」と、2つの程度を結びます。そのため、両方の頭に必要です。',
    ex: [{ en: 'The harder you study, the better you will be.', ja: '勉強すればするほど、よくなる。' }],
  },
  {
    id: 'pre2_comparison.front',
    q: '比較級が、なぜ文の前に出る？',
    a: 'どの程度が変わるのかを、先に見せて2つを並べるためです。もとは you study harder ですが、harder が the と組になって前へ出ます。後ろは「主語＋動詞」の順のままです。',
  },
  {
    id: 'pre2_comparison.that',
    q: 'that of の that は、なぜ要る？',
    a: '比べる2つを、同じ種類にするためです。「人口」と「人口」を比べたいのに、than Kyoto とすると、人口と都市を比べることになります。population を2回言わずに、that 1語で受けています。',
    ex: [{ en: 'the population of Tokyo / that of Kyoto', ja: '東京の人口／京都の人口' }],
  },
  {
    id: 'pre2_comparison.two',
    q: '2つのうちなのに、なぜ比較級に the が付く？',
    a: '2つなら、「より安いほう」は1つに決まるからです。どれのことか決まっているので the を付けます。最上級は、3つ以上の中の一番を言うときに使います。',
  },
  {
    id: 'pre2_comparison.much',
    q: '比較級に、なぜ very を付けられない？',
    a: 'very は「とても」と、そのものの程度を強める語です。比較級で強めたいのは、2つの間の「差」の大きさです。差には、量や距離を表す much（大いに）や far（遠く）を使います。',
  },
  {
    id: 'pre2_comparison.andand',
    q: '「だんだん」は、なぜ比較級をくり返す？',
    a: '「より寒く、そしてさらに、より寒く」と、少しずつ進む様子を、そのまま並べているからです。cold and cold では「寒くて寒い」となり、変わっていく感じが出ません。',
  },
  {
    id: 'pre2_comparison.to',
    q: 'senior や superior の後ろは、なぜ than ではなく to？',
    a: 'senior や superior は、ラテン語から入った語で、-er の形ではないからです。than ではなく、「〜に対して」の to で相手を示します。差の大きさを言うときは、by two years のように by を使います。',
  },
  {
    id: 'pre2_comparison.no',
    q: '「ほかのだれも〜ない」が、なぜ一番になる？',
    a: 'ほかの全員がミカに届かないなら、残ったミカが一番だからです。No のあとの other は、ミカ自身を比べる相手から外すために入っています。',
  },
  {
    id: 'pre2_comparison.largepop',
    q: '人口が多いのに、なぜ many ではなく large？',
    a: 'population は「人の数のまとまり」を表す1つの名詞で、人そのものではありません。まとまりの大きさを言うので、large や small を使います。',
  },
  {
    id: 'pre2_comparison.worst',
    q: 'than がないのに、なぜ worst だと分かる？',
    a: '「これまでにあった中で」と、比べる範囲が that has ever hit this area で示されているからです。範囲の中の一番を言うのが最上級です。',
  },
  {
    id: 'pre2_comparison.oneof',
    q: 'one of the oldest の後ろは、なぜ複数形？',
    a: '「いちばん古いほうに入る湖」がいくつかあって、その仲間の中の1つだ、と言っているからです。1つを選び出す前の仲間は2つ以上あるので、lakes と複数形にします。',
  },
  // pre2_conj
  {
    id: 'pre2_conj.unless',
    q: 'unless の中に、なぜ not を入れない？',
    a: 'unless が「〜でなければ」と、打ち消しをもう持っているからです。not を入れると二重になり、「急がないのでなければ」と反対の意味になってしまいます。',
    ex: [{ en: 'Unless you hurry, … = If you don’t hurry, …', ja: '急がなければ…' }],
  },
  {
    id: 'pre2_conj.present',
    q: '未来のことなのに、なぜ現在形？',
    a: '時や条件を表すまとまりは、「そうなった時」を基準に置くだけで、「〜だろう」と予想する所ではないからです。予想の will は、もう一方の文だけに置きます。',
    ex: [{ en: 'I will call you when I finish.', ja: '終わったら電話します。' }],
  },
  {
    id: 'pre2_conj.aslongas',
    q: 'as long as は「長さ」なのに、なぜ「〜する限り」？',
    a: 'もとは「〜するのと同じ長さだけ」という意味です。「あなたが望む間ずっと」から、「〜している間は」「〜である限りは」と広がり、条件を表すようになりました。',
  },
  {
    id: 'pre2_conj.once',
    q: 'once は「一度」なのに、なぜ「いったん〜すると」？',
    a: '「一度そうなれば」という意味から来ているからです。後ろに「主語＋動詞」を置いて、文と文をつなぎます。「1回」の once は、文の終わりなどに置き、後ろに文は続きません。',
  },
  {
    id: 'pre2_conj.incase',
    q: 'in case は、if とどうちがう？',
    a: 'if は「雨が降ったら持って行く」と、降ってから動きます。in case は「降る場合に備えて」と、降るかどうか分からないうちに用意します。case は「場合」という名詞です。',
  },
  {
    id: 'pre2_conj.bythetime',
    q: 'By the time の後ろに、なぜすぐ文が来る？',
    a: 'the time を説明する when が省かれた形だからです。「私たちが着いた、その時までに」となります。3語まとめて、1つの接続詞のように使います。',
  },
  {
    id: 'pre2_conj.take',
    q: '「かさを持って行く」が、なぜ take？',
    a: 'take には「ここから別の所へ持って行く」という意味があるからです。話している所へ持って来るなら bring です。with you は「身につけて、いっしょに」を足します。',
  },
  {
    id: 'pre2_conj.everyone',
    q: 'everyone は大勢なのに、なぜ comes？',
    a: 'every は「1人1人」と、1人ずつ見る語だからです。one と付くとおり、文の決まりでは1人として扱います。',
  },
  // pre2_correlative
  {
    id: 'pre2_correlative.pair',
    q: 'but や nor を、なぜ別の語に変えられない？',
    a: 'both なら and、either なら or、neither なら nor、not only なら but と、組が決まっているからです。最初の語を聞いた人は、次に来る語を待って、2つのまとまりをつかみます。',
  },
  {
    id: 'pre2_correlative.same',
    q: 'A と B の形を、なぜそろえる？',
    a: '2つを同じ重さで並べるしるしだからです。片方が名詞で片方が動詞だと、何と何が並んでいるのか分からなくなります。not only や both のすぐ後ろの形を見て、but also や and の後ろを同じ形にします。',
  },
  {
    id: 'pre2_correlative.near',
    q: '動詞は、なぜ近いほうに合わせる？',
    a: '「どちらか一方」や「AだけでなくB」では、2つを足した数にならないからです。そこで、動詞のすぐ前にある B に合わせます。both A and B は2つを足すので、いつも複数です。',
  },
  {
    id: 'pre2_correlative.nor',
    q: 'nor は、なぜ n が付く？',
    a: 'or（または）に打ち消しの n が付いた形だからです。neither も either に n が付いています。もう「〜ない」の意味がふくまれているので、動詞には not を付けません。',
  },
  {
    id: 'pre2_correlative.but',
    q: '「だけでなく〜も」に、なぜ but を使う？',
    a: '「AだけではないB、そうではなくBも」と、前の打ち消しを受けて言い直すからです。この but は「しかし」よりも、「そうではなくて」に近い意味です。not A but B も同じ考え方です。',
  },
  {
    id: 'pre2_correlative.language',
    q: '言語の名前に、なぜ the を付けない？',
    a: 'English や French は、1つに決まった言葉の名前で、人の名前と同じように扱うからです。the French とすると、「フランスの人々」の意味になります。',
  },
  // pre2_suchthat
  {
    id: 'pre2_suchthat.sosuch',
    q: 'so と such は、なぜ使い分ける？',
    a: '強める相手がちがうからです。so は副詞で、すぐ後ろの形容詞や副詞を強めます。such は「そのような」という形容詞の仲間で、名詞をふくむまとまりを強めます。後ろに名詞があるかどうかを見ます。',
    ex: [{ en: 'so hot / such a hot day', ja: 'とても暑い／とても暑い日' }],
  },
  {
    id: 'pre2_suchthat.sucha',
    q: 'such の後ろは、なぜ a が先に来る？',
    a: 'a hot day というひとまとまりの前に、such をそのまま付けるからです。a と名詞をはなさず、まとまりごと強めます。',
  },
  {
    id: 'pre2_suchthat.result',
    q: 'that の後ろが、なぜ「結果」になる？',
    a: 'so や such は「それほど」という意味で、「どれほど？」という問いを残します。その答えが that の文で、「止められないほどよかった」となります。前から読むと「とてもよかったので、止められなかった」です。',
  },
  {
    id: 'pre2_suchthat.many',
    q: 'many や little は、名詞の前なのに、なぜ so？',
    a: 'so が強めるのは、名詞ではなく「多い、少ない」という量だからです。so many と先に結び付いてから、people に付きます。many、much、few、little の4つは so を使う、と覚えます。',
  },
  {
    id: 'pre2_suchthat.purpose',
    q: 'so that の so は、なぜ「とても」ではない？',
    a: 'so と that がすぐ隣にあるからです。この2語はひとまとまりで、「〜できるように」と目的を表します。「とても」の so なら、so slowly that のように、間に語が入ります。',
  },
  {
    id: 'pre2_suchthat.follow',
    q: '「ついて行く」の follow が、なぜ「理解する」？',
    a: '話を、道のように1歩ずつ追いかけると考えるからです。速すぎて追いつけないと、分からなくなります。',
  },
  {
    id: 'pre2_suchthat.on',
    q: 'concentrate の後ろは、なぜ on？',
    a: 'on は「くっついて」です。気持ちを1つの物の上に集めてのせる、と考えます。focus on も同じです。',
  },
  {
    id: 'pre2_suchthat.an',
    q: 'honest の前は、なぜ a ではなく an？',
    a: 'h を読まず、「オ」という母音の音で始まるからです。a と an は、つづりではなく音で決めます。an hour も同じです。',
  },
  // pre2_quantity
  {
    id: 'pre2_quantity.a',
    q: 'a が1つ付くだけで、なぜ気持ちが変わる？',
    a: 'a には「1つある」という気持ちがあるからです。a few や a little は「少しはある」と、あるほうを見ます。a がないと、「ほとんどない」と、足りないほうを見ます。同じ量でも、見方がちがうのです。',
    ex: [{ en: 'I have a little money. / I have little money.', ja: 'お金が少しはある。／お金がほとんどない。' }],
  },
  {
    id: 'pre2_quantity.count',
    q: 'few と little を、なぜ使い分ける？',
    a: '英語は、1つ2つと数える物と、量ではかる物を分けるからです。数えられる物には many と few、量には much と little を使います。名詞に複数の s が付くかどうかを見ます。',
  },
  {
    id: 'pre2_quantity.uncount',
    q: 'advice や information を、なぜ数えない？',
    a: '1つずつの形がなく、中身のまとまりとして見るからです。水のように、どこで1つと区切るか決まっていません。数えたいときは、a piece of（ひとまとまりの）で区切りを作ります。',
    ex: [{ en: 'some advice / two pieces of advice', ja: 'いくらかの助言／2つの助言' }],
  },
  {
    id: 'pre2_quantity.number',
    q: 'the number of は、なぜ単数？',
    a: '主語の中心が「数」という1つの名詞だからです。a number of のほうは、「多くの」という意味で後ろの名詞に付いているだけなので、中心は students になり、複数で受けます。',
    ex: [{ en: 'The number of students is increasing. / A number of students are absent.', ja: '生徒の数が増えている。／多くの生徒が休んでいる。' }],
  },
  {
    id: 'pre2_quantity.quite',
    q: 'few は「ほとんどない」なのに、quite a few は、なぜ「かなり多い」？',
    a: '「少しどころではない、かなりの数だ」と、ひかえめに言って多さを伝えるからです。a が付いて「ある」ほうを見ているので、quite で強めると多いほうへ向かいます。',
  },
  {
    id: 'pre2_quantity.onlya',
    q: 'only a little は、a があるのに、なぜ「少ししかない」？',
    a: 'only（〜だけ）が、「少しある」を「少しあるだけ」に変えるからです。only は a few や a little に付き、a のない few や little には付きません。',
  },
  // pre2_pronoun
  {
    id: 'pre2_pronoun.theother',
    q: '残りの1つに、なぜ the が付く？',
    a: '2つのうち1つを取ると、残りは1つしかなく、どれのことか決まるからです。決まっている物には the を付けます。まだいくつもある中の別の1つなら、決まらないので another（an＋other）です。',
  },
  {
    id: 'pre2_pronoun.others',
    q: 'others と the others は、どうちがう？',
    a: 'the が付くと「残り全部」です。the がなければ、「ほかの何人か」で、残りがまだいるかもしれません。Some と組にするときは、全員を2つに分けているのではないので、the を付けません。',
  },
  {
    id: 'pre2_pronoun.one',
    q: 'it ではなく、なぜ one を使う？',
    a: 'it は、前に出たその物を指します。one は「同じ種類のうちの1つ」です。ほしいのは今ある物そのものではなく、同じ種類の別の物なので one です。2つ以上なら ones にします。',
  },
  {
    id: 'pre2_pronoun.each',
    q: 'each other に、なぜ s を付けない？',
    a: 'each が「1人1人」という単数の語だからです。「それぞれが、もう1人を」という形が固まった言い方で、2人でも大勢でも形は変わりません。',
  },
  {
    id: 'pre2_pronoun.single',
    q: 'each や everyone は、大勢なのに、なぜ単数？',
    a: '全体をまとめて見るのではなく、1人ずつ取り出して見る語だからです。of the members が付いても、主語の中心は Each なので、has になります。',
  },
  {
    id: 'pre2_pronoun.none',
    q: 'none と not all は、なぜちがう意味？',
    a: 'none は no one（1人もない）が1つになった語で、全員を打ち消します。not all は、「全員」というところだけを打ち消すので、「全員ではない」、つまり行った人もいることになります。',
  },
  {
    id: 'pre2_pronoun.either',
    q: '「どちらでもよい」が、なぜ either？',
    a: 'either は「2つのうち、どちらか一方」です。どちらを選んでもよいので、1つに決めずに either と言います。both だと「両方ください」、neither だと「どちらもよくない」になります。',
  },
  {
    id: 'pre2_pronoun.onething',
    q: 'one thing と another で、なぜ「別のこと」になる？',
    a: '「知ることは1つのこと、することは、もう1つ別のこと」と並べているからです。同じではない、とはっきり言わなくても、別々に数えることで伝わります。',
  },
  {
    id: 'pre2_pronoun.those',
    q: 'those who の those は、なぜ「人々」？',
    a: 'those は「あれらの」と、2つ以上のものを指す語です。すぐ後ろに who 〜 で「どんな人か」を続けると、指しているのが人だと分かるので、people と言わなくても「〜する人々」になります。',
  },
  // pre2_reflexive
  {
    id: 'pre2_reflexive.self',
    q: '主語と同じ人のとき、なぜ him や me ではいけない？',
    a: 'him と言うと、主語とは別の男の人だと聞こえるからです。英語は、-self を付けて「した人と、された人が同じ」と示します。',
    ex: [{ en: 'He introduced him. / He introduced himself.', ja: '彼は（別の）彼を紹介した。／彼は自己紹介した。' }],
  },
  {
    id: 'pre2_reflexive.strong',
    q: '目的語があるのに、なぜ最後に herself が付く？',
    a: '「ほかの人ではなく、本人が」と強めるために足した語だからです。なくても文は成り立ちます。目的語の場所にある -self（〜自身を）とは、働きがちがいます。',
  },
  {
    id: 'pre2_reflexive.enjoy',
    q: 'enjoy の後ろに、なぜ ourselves が要る？',
    a: 'enjoy は「〜を楽しむ」と、楽しむものを後ろに必要とする動詞だからです。何を楽しむかを言わないときは、「自分たちを楽しませる」と考えて ourselves を置きます。',
  },
  {
    id: 'pre2_reflexive.help',
    q: '「自由に食べて」が、なぜ help yourself？',
    a: 'help には、食べ物を取って出すという意味があります。「自分で自分に取ってあげて」と言うので、「自由に取って食べて」になります。何を取るかは to で示します。',
  },
  {
    id: 'pre2_reflexive.home',
    q: 'make yourself at home は、なぜ「くつろぐ」？',
    a: 'at home は「自分の家にいて、らくな」様子です。「自分を、家にいるような状態にしてください」と言っています。',
  },
  {
    id: 'pre2_reflexive.by',
    q: 'by oneself が、なぜ「1人で」？',
    a: 'by は「〜のそばに」です。自分のそばにいるのが自分だけなので、「1人で」になり、そこから「だれの力も借りずに」にもなりました。ドアなら「ひとりでに」です。',
  },
  {
    id: 'pre2_reflexive.understood',
    q: 'make myself の後ろは、なぜ understood？',
    a: '「私（の言うこと）」は、相手に「理解される」側だからです。make＋人＋過去分詞で、「その人が〜される状態を作る」となります。understand にすると、自分に理解させることになってしまいます。',
  },
  // pre2_prep
  {
    id: 'pre2_prep.noun',
    q: '意味が同じなのに、なぜ despite と although を使い分ける？',
    a: '後ろに置けるものがちがうからです。despite や during は前置詞なので名詞、although や while は接続詞なので「主語＋動詞」です。後ろに動詞があるかどうかを見れば決まります。',
    ex: [{ en: 'despite the rain / although it was raining', ja: '雨にもかかわらず／雨が降っていたけれど' }],
  },
  {
    id: 'pre2_prep.both',
    q: 'until の後ろには、なぜ文も名詞も置ける？',
    a: 'until は、前置詞としても接続詞としても使う語だからです。after、before、since も同じです。during や while のように、片方だけの語と分けて覚えます。',
  },
  {
    id: 'pre2_prep.into',
    q: 'come into や take into は、なぜ in ではなく into？',
    a: 'into は「中へ入る」動きを表します。effect は「働いている状態」、account は「計算、考え」なので、「働く状態に入る」「考えの中に入れる」となります。',
  },
  {
    id: 'pre2_prep.pay',
    q: '注意を「払う」のに、なぜ pay？',
    a: 'お金を出すように、限りのある気持ちを相手に向けて出す、と考えるからです。向ける先は to で示します。日本語の「注意を払う」と同じ考え方です。',
  },
  {
    id: 'pre2_prep.by',
    q: '「10パーセント上がる」に、なぜ by が要る？',
    a: 'by は、前と後の「差」を表します。rose to ten percent とすると、「10パーセントになった」と、着いた先の数字になってしまいます。',
  },
  {
    id: 'pre2_prep.for',
    q: 'be good for と be good at は、なぜ意味がちがう？',
    a: 'for は「〜のために」で、薬がかぜのために役立つ、となります。at は「ある1点に」で、その分野で上手だ、となります。',
  },
  {
    id: 'pre2_prep.to',
    q: 'Thanks to や According to の to は、何？',
    a: 'to は「〜に対して、〜に合わせて」です。thanks to は「〜に対する感謝」から「〜のおかげで」、according to は「〜に合わせると」から「〜によると」になりました。2語で1つの前置詞として使います。',
  },
  {
    id: 'pre2_prep.reach',
    q: '「〜に着く」なのに、なぜ to が要らない？',
    a: 'reach は「〜に届く」と、着く先までふくんだ動詞だからです。get は「動いて行く」だけなので get to となります。日本語の「に」につられて to を足さないようにします。',
  },
  {
    id: 'pre2_prep.off',
    q: 'off は「はなれて」なのに、なぜ「消す」「延期する」？',
    a: 'turn off は、電気の流れから切りはなすので「消す」です。put off は、予定を今の日からはなれた先に置くので「延期する」です。',
  },
  {
    id: 'pre2_prep.from',
    q: 'suffer の後ろは、なぜ from？',
    a: 'from は「〜から」と、原因の出どころを表すからです。痛みや苦しみが、頭痛から来ていると考えます。',
  },
  {
    id: 'pre2_prep.with',
    q: 'consistent の後ろは、なぜ with？',
    a: 'with は「〜といっしょに」です。2つの結果が、食い違わずに並び立つことを表します。agree with（〜と意見が合う）と同じ with です。',
  },
  {
    id: 'pre2_prep.except',
    q: 'except の前に、なぜ every や everyone のような語が来る？',
    a: 'except は「〜を取りのぞいて」だからです。先に「毎日」「全員」と全体を言っておくと、そこから1つを取りのぞけます。全体を表す語がないと、何から除くのかが分かりません。',
  },
]
