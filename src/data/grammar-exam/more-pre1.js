// 大学入試をもとにした文法・語法の追加の問題（準1級の20単元×5問、requests/2026-12-27-university-exam-expand.json）。
// 書き方は build.js。番号は level-pre1.js の10問のあと（11〜15）に続く。
import { examQuestions } from './build.js'

export const GRAMMAR_EXAM_PRE1_MORE = examQuestions('pre1', `
# modal|助動詞
c@kd-2 How dare you ___ to your grandmother like that!
> spoke / to speaking / *speak / speaking
= おばあさんに向かって、よくもそんな口がきけるね。
~ How dare you のうしろの原形
! How dare you 〜! は「よくも〜できるね」と怒りを表します。dare は助動詞なので、うしろは原形の speak です。
- 助動詞の dare のうしろに過去形は置けない / to のうしろに ing 形を置く形にはならない / 助動詞の dare のうしろなので原形が正しい / 助動詞の dare のうしろに ing 形は置けない

r@cr-4 He must have missed the train.
> He was supposed to miss the train. / *I am sure he missed the train. / He had to miss the train. / He may miss the next train.
= 彼は電車に乗りおくれたにちがいありません。
~ must have を I am sure で言いかえる
! must have＋過去分詞は「〜したにちがいない」という強い推量です。I am sure he missed 〜 と同じ内容になります。
- 乗りおくれる予定だったことになり、推量にならない / 乗りおくれたと強く思っているという同じ内容になる / 乗りおくれる必要があったことになり、内容がちがう / これからのことを言っていて、過去の推量にならない

d@sk-4 A: Why isn’t Emma here yet? She left home an hour ago. / B: ___ The roads are crowded at this time.
> She can’t be late. / She must not leave home. / She had better arrived. / *She might be stuck in traffic.
= A: エマはなぜまだ来ないの？1時間前に家を出たのに。 B: 渋滞にはまっているのかもしれないね。この時間は道が混むから。
~ おくれている理由を might で推量する
! 道が混むと続くので、渋滞にはまっている可能性を言います。might は「〜かもしれない」という推量です。
- おくれるはずがないとなり、まだ来ないことに合わない / 家を出てはいけないとなり、もう出たことに合わない / had better のうしろは原形なので形が正しくない / 渋滞かもしれないという推量で、次の文に合う

e@cb-3 {You} {ought not} {*speak=>to speak} {to your parents} like that.
= 両親に向かってそんな話し方をするべきではありません。
~ ought の否定で残る to
! ought to 〜 を否定にすると ought not to 〜 です。not が入っても to は残るので、to speak に直します。
- 話しかけている相手を主語にしていて正しい / 「〜すべきでない」を表す ought の否定として正しい / ought not のうしろなので to speak にする必要がある / 話す相手を表す語句として正しい

s@ai-5 I pushed the door hard, but it {won’t} open.
> It won’t rain tomorrow. / *The engine won’t start this morning. / I won’t be late again. / She won’t be thirty until the end of May.
= ドアを強く押しましたが、どうしても開きません。
~ 「どうしても〜しない」の won’t を見分ける
! 下線の won’t は、物が思うように動かず「どうしても〜しない」ことを表します。エンジンがかからない文が同じ使い方です。
- 明日の天気を予想する won’t / 「どうしても〜しない」を表す won’t で、同じ使い方 / 「〜しないつもりだ」と約束する won’t / 5月の終わりまで30歳にならないという先のことの won’t

# subjunctive|仮定法応用
c@kd-2 If the sun ___ to disappear, what would happen to us?
> is / will / should / *were
= もし太陽が消えるようなことがあれば、私たちはどうなるでしょうか。
~ ありそうにない先のことを言う were to
! 起こりそうにない先のことは if＋主語＋were to＋原形で仮定します。うしろの would とも組みます。
- うしろの would と組む仮定の形になっていない / will のうしろに to 〜 は続かない / should のうしろは原形で、to は置けない / to と組んで、起こりそうにない仮定を表している

r@cr-4 If he had taken his doctor’s advice, he would be well now.
> *He didn’t take his doctor’s advice, so he is not well now. / He took his doctor’s advice, so he is well now. / He will take his doctor’s advice and get well. / He didn’t take his doctor’s advice, but he is well now.
= 医者の忠告を聞いていたら、彼は今ごろ元気でしょう。
~ 過去の仮定と今の結果を事実に直す
! if の中は過去の事実の反対、would be well now は今の事実の反対です。忠告を聞かず、今元気でないということです。
- 忠告を聞かず、今元気でないという同じ事実になる / 仮定の話を本当のことにしていて、事実と反対になる / これからのことになり、過去の仮定に合わない / 今元気だとなり、うしろの仮定に合わない

d@sk-4 A: You got the last ticket? Lucky you! / B: Yes. ___
> A minute later, and I will miss it. / *A minute later, and I would have missed it. / If I had come earlier, I couldn’t have got it. / If I am a minute late, I miss it.
= A: 最後の1枚のチケットが買えたの？ついてるね！ B: うん。あと1分おそかったら買えなかったよ。
~ 名詞の語句 A minute later にかくれた if
! A minute later, and 〜 は「もし1分おそかったら」という仮定です。過去のことなので would have missed で受けます。
- 買えたあとの話なので、先のことを表す will は合わない / 過去の仮定になり、運がよかった話に合う / 早く来たら買えなかったとなり、話のすじが通らない / いつものことを表す形で、過去の仮定にならない

o@sk-3 What [would you do if you were in] my position?
= もしあなたが私の立場なら、どうしますか。
~ 疑問文と if you were の並び
! 今の事実とちがう仮定なので would you do で問い、if のうしろを you were in my position とします。

f@ai-4 I wish you ___ me about the change before I bought the ticket. (tell)
> tell / have told / *had told / telling
= 私がチケットを買う前に、変更のことを教えてくれていたらよかったのに。
~ 過去のことを残念に思う I wish の形
! 買う前という過去のことを残念に思うので、I wish のうしろは had told と過去完了形にします。
- I wish のうしろの現在形は、過去の残念さを表せない / 現在完了形は、事実とちがう過去の願いを表せない / 過去の事実とちがう願いを正しく表している / 動詞の形がととのわず、文にならない

# beto|be to構文
c@kd-2 According to the news, the president ___ to visit Japan next month.
> will / does / can / *is
= ニュースによると、大統領は来月日本を訪れることになっています。
~ 公式の予定を表す be to
! 決まった公式の予定は be to＋原形で表します。主語が単数の the president なので is to visit です。
- will のうしろは原形で、to は置けない / does は to と組んで予定を表せない / can のうしろは原形で、to は置けない / to と組んで公式の予定を表している

r@cr-4 No one was to be seen on the street.
> No one wanted to see the street. / *We could not see anyone on the street. / We were not allowed to see the street. / Someone was seen on the street.
= 通りにはだれの姿も見えませんでした。
~ 可能を表す was to be seen を could で言う
! was to be seen は「見ることができた」という可能を表します。主語が No one なので「だれも見えなかった」です。
- 見たい人がいなかったとなり、内容がちがう / だれも見えなかったという同じ内容になる / 見ることを禁じられたとなり、内容がちがう / だれかが見えたとなり、反対の内容になる

d@sk-4 A: Are there any rules in this library? / B: Yes. ___
> Drinks are not to bring inside. / Drinks are to not bringing inside here. / *Drinks are not to be brought inside. / Drinks do not to be brought inside here.
= A: この図書館には何か決まりがありますか。 B: はい。飲み物は中に持ちこんではいけません。
~ 禁止を are not to be＋過去分詞で言う
! be not to 〜 は「〜してはいけない」という決まりを表します。飲み物は持ちこまれる側なので to be brought です。
- 飲み物が何かを持ちこむことになってしまう / to のうしろに ing 形は置けず、受け身でもない / 持ちこまれる側の飲み物への禁止を正しく表している / do not と to は組めず、決まりの形にならない

o@sk-3 If you are to succeed, you must work harder.
= 成功したいのなら、もっと努力しなければなりません。
~ if の中の are to を並べる
! if の中の be to は「〜したいのなら」という目的を表します。you are to succeed の順に並べます。

f@ai-4 These rules are to ___ by everyone who uses the pool. (obey)
> *be obeyed / obey / obeying / have obeyed
= これらの規則は、プールを使う全員が守らなければなりません。
~ 規則を主語にした are to のうしろ
! 規則は「守られる」側で、うしろに by everyone があります。are to のうしろは受け身の be obeyed です。
- 規則は守られる側なので受け身で正しい / 規則が何かを守ることになってしまう / to のうしろに ing 形は置けない / 規則が守ったことになり、by とも合わない

# speech|話法
c@kd-2 The officer asked me ___ I had ever been to Africa.
> that / what / *if / which
= 係官は私に、アフリカに行ったことがあるかとたずねました。
~ はい・いいえの質問を伝える if
! “Have you ever been to Africa?” のように、はい・いいえで答える質問は、if（〜かどうか）で伝えます。
- 伝える文につなぐ語で、質問の内容には使えない / 「何」にあたる欠けた語がうしろにない / 「〜かどうか」と質問の内容をつないでいる / 「どちら」にあたる欠けた語がうしろにない

r@cr-4 “I will call you tomorrow,” she said to me.
> She told me that I would call her back the next day. / She asked me to call her the next day. / She said that she had called me the day before. / *She told me that she would call me the next day.
= 「明日あなたに電話します」と彼女は私に言いました。
~ 人の代名詞・時の語・will を合わせて直す
! 話した彼女が主語なので she would call me となり、tomorrow は the next day に変わります。
- 電話をかける人が入れかわっている / 電話をかけるようにたのんだことになっている / もう電話をかけたことになっている / 電話をかける人も時も、もとの言葉と合っている

d@sk-4 A: Why did your mother come to school today? / B: ___
> My teacher said her to talk about my future. / *My teacher asked her to come and talk about my future. / My teacher suggested her to talk about my future. / My teacher explained her to talk about my future.
= A: 今日はどうしてお母さんが学校に来たの？ B: 先生が、ぼくの進路の話をしに来てほしいと母にたのんだんだ。
~ たのんだことを ask 人 to で伝える
! 「人に〜するようたのむ」は ask＋人＋to＋原形です。say、suggest、explain はこの形を取りません。
- say は「人＋to＋原形」の形を取らない / たのんだ内容を正しい形で伝えている / suggest は「人＋to＋原形」の形を取らない / explain は「人＋to＋原形」の形を取らない

o@sk-3 She [advised me not to make a decision] in a hurry.
= 彼女は私に、急いで決めないようにと忠告しました。
~ advise 人 not to＋原形の並び
! advise＋人＋to＋原形で「人に〜するよう忠告する」です。「〜しないよう」は not を to の前に置きます。

e@cb-3 The doctor {suggested} {*me to take=>that I take} {a few days} {off}.
= 医者は私に、2、3日休むようにすすめました。
~ suggest のうしろに that の文を置く
! suggest は「人＋to＋原形」の形を取りません。that の文にして、中は原形の that I take に直します。
- 「すすめた」を表す過去形として正しい / suggest のうしろなので that I take にする必要がある / 「2、3日」を表す語句として正しい / take と組んで「休みを取る」となり正しい

# partconst|分詞構文応用
c@kd-2 ___ no reply to my letter, I wrote to him again.
> Received / *Having received / To receive / Having been received
= 手紙への返事がなかったので、私はもう一度彼に書きました。
~ 書くより前のことを Having＋過去分詞で言う
! 返事を受け取らなかったのは、もう一度書くより前です。前のことは Having received で表します。
- 私は受け取る側ではたらくので、過去分詞だけでは合わない / 書いた時より前のことを正しく表している / 「受け取るために」という目的になり、意味が通らない / 私が受け取られたことになってしまう

r@cr-4 As he had never used the machine before, he didn’t know what to do.
> *Never having used the machine before, he didn’t know what to do. / Having used the machine many times, he knew what to do. / Never using the machine again, he didn’t know what to do. / Used by the machine before, he didn’t know what to do.
= その機械を使ったことがなかったので、彼はどうしたらいいか分かりませんでした。
~ 否定語を前に置く Never having＋過去分詞
! 分詞構文の否定は never や not を having の前に置きます。Never having used で「一度も使ったことがなくて」です。
- 使ったことがないので分からないという同じ内容になる / 何度も使ったことになり、反対の内容になる / 二度と使わないことになり、前の経験を表さない / 彼が機械に使われたことになってしまう

d@sk-4 A: How did you hurt your knee? / B: ___
> I fell while I running for the bus. / While run for the bus, I fell. / *I fell while running for the bus. / I fell while ran for the bus.
= A: どうしてひざをけがしたの？ B: バスに乗ろうと走っていて転んだんだ。
~ けがをした時のことを while＋〜ing で言う
! while のうしろの「主語＋be動詞」を省くと while running となります。転んだのも走っていたのも「私」です。
- 主語 I を残すなら was running とする必要がある / while のうしろに原形だけを置くことはできない / 主語と be動詞を省いた正しい形になる / 主語がないので過去形を置くことはできない

o@sk-3 Judging from the sky, it will rain tomorrow.
= 空のようすから判断すると、明日は雨が降るでしょう。
~ 決まった言い方 Judging from の並び
! Judging from 〜 は「〜から判断すると」という決まった言い方です。うしろに主語と動詞のある文を続けます。

f@ai-4 Strictly ___, a tomato is not a vegetable but a fruit. (speak)
> spoken / speak / to speak / *speaking
= 厳密に言えば、トマトは野菜ではなく果物です。
~ 副詞と組む speaking の決まった言い方
! Strictly speaking は「厳密に言えば」という決まった言い方で、ing 形の speaking を使います。
- 過去分詞では「言えば」という決まった形にならない / 原形では、うしろの文につながらない / Strictly と組む形としては使われない / Strictly と組んで「厳密に言えば」となる

# absolute|独立分詞構文
c@kd-2 All the seats ___, we had to stand during the concert.
> were taken / taking / *being taken / took
= 席が全部うまっていたので、私たちはコンサートの間立っていなければなりませんでした。
~ 席を主語に残す being＋過去分詞
! 接続詞がないので、All the seats のうしろは分詞にします。席は「取られる」側なので being taken です。
- 接続詞なしで2つの文を並べることになってしまう / 席が何かを取ることになってしまう / 席を主語に残した分詞の形で、受け身も正しい / 席が何かを取った文になり、つなぐ語もない

r@cr-4 As the elevator was out of order, we used the stairs.
> Being out of order, we used the stairs. / *The elevator being out of order, we used the stairs. / Out of order, we didn’t use the elevator or the stairs. / The elevator being out of order, we didn’t use the stairs.
= エレベーターが故障していたので、私たちは階段を使いました。
~ 理由の文の主語を残して分詞にする
! 前の文の主語は the elevator、うしろの主語は we です。主語がちがうので、The elevator being と残します。
- 私たちが故障していたことになってしまう / 故障していたのがエレベーターだと分かり、同じ内容になる / 階段も使わなかったことになり、内容がちがう / 階段を使わなかったことになり、反対の内容になる

d@sk-4 A: Do people in your town like the new shopping mall? / B: ___
> General speaking, yes, it is. / Generally spoke, yes. / Speaking general, yes. / *Generally speaking, yes.
= A: 町の人たちは新しいショッピングモールが気に入っているの？ B: 一般的に言えば、そうだね。
~ 大まかに答える generally speaking
! 「一般的に言えば」は generally speaking です。主語を置かずに使う決まった言い方です。
- speaking の前には副詞の generally を置く必要がある / 過去形の spoke では決まった言い方にならない / 語順と副詞の形が決まった言い方とちがう / 大まかに認める答えとして正しい形になる

o@sk-3 The [exam over, the students ran out of] the room.
= 試験が終わって、生徒たちは部屋から走り出ました。
~ being を省いた「名詞＋over」の並び
! The exam being over の being を省いた形です。The exam over とまとめ、うしろに主語と動詞を続けます。

f@ai-4 My homework ___, I went out to meet my friends. (finish)
> *finished / finishing / to finish / was finished
= 宿題が終わったので、私は友だちに会いに出かけました。
~ 宿題は「終えられる」側と考える
! 宿題は人に「終えられる」側なので、過去分詞の finished を My homework のうしろに置きます。
- 終えられる側の宿題に合う過去分詞で正しい / 宿題が何かを終えることになってしまう / これから終えることになり、出かけた理由に合わない / つなぐ語がないので、文を2つ並べることはできない

# with|付帯状況
c@kd-1 With the population ___ older, the city needs more doctors and nurses.
> grow / *growing / grew / grows
= 人口の高齢化が進んでいて、市はもっと多くの医師と看護師を必要としています。
~ 今も進む変化を with＋名詞＋〜ing で言う
! 人口が「年を取っていく」という進行中の変化なので、with＋名詞のうしろは growing です。
- with＋名詞のうしろに原形は置けない / 進行中の変化を表す分詞で正しい / with のまとまりの中に過去形の動詞は置けない / with のまとまりの中に現在形の動詞は置けない

r@cr-4 He was listening to music, and his eyes were closed.
> He closed his eyes after listening to music. / He was listening to music to close his eyes. / *He was listening to music with his eyes closed. / He was listening to music without closing his eyes.
= 彼は目を閉じて音楽を聞いていました。
~ 同時の状態を with one’s eyes closed にまとめる
! 「目を閉じた状態で」は with his eyes closed です。目は人に「閉じられる」側なので過去分詞にします。
- 聞いたあとで目を閉じたことになり、同時ではない / 目を閉じるために聞いたことになり、内容がちがう / 目を閉じた状態で聞いていたという同じ内容になる / 目を閉じなかったことになり、反対の内容になる

d@sk-4 A: Why did you stop the car? / B: ___
> *I couldn’t drive with the baby crying so loudly. / I couldn’t drive with the baby cried so loudly. / I couldn’t drive with crying the baby so very loudly. / I couldn’t drive with the baby was crying so loudly.
= A: どうして車を止めたの？ B: 赤ちゃんがあんなに大声で泣いていては運転できなかったんだ。
~ 運転できない事情を with＋人＋〜ing で言う
! 赤ちゃんは「泣いている」側なので、with the baby crying とします。
- 赤ちゃんが泣いている状態を正しく表している / 赤ちゃんは泣く側なので過去分詞は合わない / with のうしろは名詞、分詞の順に並べる必要がある / with のまとまりの中に was は置けない

o@sk-3 She left the room with the TV on.
= 彼女はテレビをつけたまま部屋を出ました。
~ with＋the TV＋on の並び
! with＋名詞＋on で「〜がついたままで」です。with the TV on を文の終わりに置きます。

e@cb-3 {Don’t} leave the house {with} {the front door} {*unlock=>unlocked}.
= 玄関のかぎをかけないまま家を出てはいけません。
~ かぎが「かかっていない」状態を過去分詞で言う
! ドアはかぎを「かけられる」側なので、with＋名詞のうしろは unlocked に直します。
- 「〜してはいけない」という命令の始まりとして正しい / 「〜の状態で」を表す前置詞として正しい / with のうしろに置く名詞の語句として正しい / 状態を表す unlocked にする必要がある

# chainrel|連鎖関係詞
c@kd-2 She married a man ___ she believed to be a doctor.
> whose / what / where / *whom
= 彼女は、医者だと信じていた男性と結婚しました。
~ believed の目的語になる whom
! もとの形は she believed him to be a doctor です。him にあたる語なので、目的格の whom を使います。
- うしろに「〜の」と持ち主を示される名詞がない / 前に a man があるので、what は使えない / 人を受けていて、場所を表す働きもない / believed の目的語にあたり、人を受けている

r@cr-4 I met a woman. I thought she was a famous singer.
> I met a woman who I thought she was a famous singer. / *I met a woman who I thought was a famous singer. / I met a woman who thought I was a famous singer. / I met a woman whose song I thought was famous.
= 私は、有名な歌手だと思った女性に会いました。
~ 2文を who I thought でつなぐ
! she を who に変えて I thought の前に出します。もとの she は残さず、who I thought was 〜 と続けます。
- who に変えた she がうしろに残っている / she を who に変えて正しくつないでいる / 歌手だと思われたのが私になってしまう / 有名なのが歌だという内容になってしまう

d@sk-4 A: Which of these books should I read first? / B: ___
> Read the one you think it is the most interesting. / Read you think the one is the most interesting of all. / *Read the one you think is the most interesting. / Read the one is you think the most interesting.
= A: この中のどの本を最初に読んだらいいかな。 B: いちばんおもしろいと思うものを読んでごらん。
~ you think をはさんで本を説明する
! the one を (which) you think is 〜 が説明しています。is の主語は the one なので、it は置きません。
- the one を受ける it が余分に入っている / 読む物を表す the one の場所が正しくない / you think をはさんで the one を正しく説明している / 文の中に動詞が並び、つながり方が分からない

o@sk-3 He is [the person who I think will win] the race.
= 彼は、私がレースに勝つと思う人です。
~ who＋I think＋will の並び
! the person who will win に I think をはさみます。who のすぐうしろに I think を置きます。

e@cb-3 {The answer} {that} {she said} {*were=>was} correct turned out to be wrong.
= 彼女が正しいと言った答えは、まちがいだと分かりました。
~ はさまった she said を除いて動詞を合わせる
! were の主語は that が受ける The answer で、単数です。she said を除いて考え、was に直します。
- この文の主語の中心になる名詞として正しい / The answer を受ける関係代名詞として正しい / that のうしろにはさまる主語と動詞として正しい / 主語にあたる The answer が単数なので was にする必要がある

# compound|複合関係詞
c@kd-2 ___ team wins, I will be happy with the result.
> Whoever / However / Whenever / *Whichever
= どちらのチームが勝っても、私はその結果に満足します。
~ 名詞の前に置く whichever
! すぐうしろに名詞の team があり、「どちらの〜が…しても」となるので Whichever を使います。
- すぐうしろに名詞を置いて使うことはできない / うしろには形容詞か副詞が来る必要がある / 「〜するときはいつでも」で、team wins の team を限れない / 名詞の team と組んで「どちらのチームが」となる

r@cr-4 No matter where he goes, he takes his camera.
> Wherever he goes, he forgets his camera. / Whenever he buys a camera, he goes out. / *Wherever he goes, he takes his camera. / Whatever he takes, he goes nowhere.
= 彼はどこへ行くときも、カメラを持っていきます。
~ no matter where を wherever 1語にする
! no matter where 〜 は「どこへ〜しても」で、wherever 〜 と同じ内容です。
- カメラを忘れることになり、反対の内容になる / カメラを買うときの話になり、内容がちがう / どこへ行ってもカメラを持つという同じ内容になる / どこへも行かないことになり、内容がちがう

d@sk-4 A: Who should I ask about the schedule? / B: ___
> *Ask whoever is at the front desk. / Ask whomever is at the front desk. / Ask whatever is at the front desk. / Ask wherever is at the front desk.
= A: 日程のことはだれに聞けばいいですか。 B: 受付にいる人ならだれでもいいので聞いてください。
~ だれでもよいと答える whoever
! 「〜する人はだれでも」は whoever です。うしろの is の主語になるので主格を使います。
- 人を表し、is の主語にもなっている / is の主語になるので目的格は合わない / 物を表す語なので、聞く相手にならない / 場所を表す語で、聞く相手にならない

o@sk-3 Whenever [I hear this song, I remember my] school days.
= この歌を聞くといつも、私は学生時代を思い出します。
~ Whenever＋主語＋動詞の並び
! Whenever 〜 は「〜するときはいつでも」です。うしろに I hear this song と文を続けます。

e@ch-6 {Give} {this old bike} to {whoever} {*want=>wants} it.
= この古い自転車は、ほしい人にならだれにでもあげてください。
~ whoever を受ける動詞の形
! whoever は「〜する人はだれでも」で、3人称単数として受けます。want を wants に直します。
- 「あげてください」という命令の形として正しい / あげる物を表す語句として正しい / うしろの動詞の主語になる形で正しい / whoever は単数で受けるので wants にする必要がある

# whatever|whatever等
c@kd-2 In this class, you can say ___ you want.
> that / who / *whatever / where
= この授業では、言いたいことは何でも言ってかまいません。
~ say の目的語になる whatever
! 「〜することは何でも」は whatever で、say と want の両方の目的語の働きをします。
- 前に受ける名詞がないので、want の目的語が足りない / 人を表す語なので、言う内容にならない / 「何でも」を表し、say の目的語になっている / 場所を表す語なので、言う内容にならない

r@cr-4 You may eat anything you like in this kitchen.
> You may eat nothing you like in this kitchen. / *You may eat whatever you like in this kitchen. / You must eat everything in this kitchen. / You may like whatever you cook in this kitchen.
= この台所にあるものは、好きなものを何でも食べてかまいません。
~ anything（that）を whatever 1語にする
! anything you like は「好きなものは何でも」です。whatever you like と1語で言いかえられます。
- 好きなものは食べられないとなり、反対の内容になる / 好きなものは何でもよいという同じ内容になる / 全部食べなければならないとなり、内容がちがう / 料理したものが気に入る話になり、内容がちがう

d@sk-4 A: I’m afraid of making mistakes when I speak English. / B: ___
> No matter how you make many mistakes, keep speaking. / No matter many mistakes you make, keep speaking. / However you make many mistakes are, keep speaking. / *No matter how many mistakes you make, keep speaking.
= A: 英語を話すとき、まちがえるのがこわいんだ。 B: どんなにたくさんまちがえても、話しつづけなよ。
~ 数の多さを no matter how many で言う
! 「どんなに多くの〜を…しても」は no matter how many＋名詞＋主語＋動詞の順です。
- how と many mistakes がはなれていて、順番が正しくない / 数の多さを問う how がぬけている / 語の順番がちがい、余分な are も入っている / how many mistakes をまとめた正しい順になっている

o@sk-3 No matter [where you go, you will find] kind people.
= どこへ行っても、親切な人に出会うでしょう。
~ No matter where＋主語＋動詞の並び
! No matter where 〜 で「どこへ〜しても」です。where のうしろは you go と主語、動詞の順にします。

e@ch-6 I {will} support you {*no matter=>no matter what} {decision} {you make}.
= あなたがどんな決断をしても、私は応援します。
~ 名詞 decision の前に要る what
! 「どんな決断を〜しても」は no matter what decision です。no matter だけでは decision につながりません。
- これからの気持ちを表す助動詞として正しい / 名詞の前なので no matter what にする必要がある / 「決断」を表す名詞として正しい / decision を目的語にする主語と動詞として正しい

# nounclause|名詞節
c@kd-2 It never occurred to me ___ he might be joking.
> what / which / *that / whose
= 彼が冗談を言っているのかもしれないとは、思いもしませんでした。
~ It occurs to 人 that の形
! It occurs to 人 that 〜 で「人に〜という考えがうかぶ」です。うしろは欠けた所のない文なので that を使います。
- うしろの文に欠けた所がないので使えない / 前に受ける名詞も、うしろに欠けた所もない / 思いうかぶ内容の文を正しくつないでいる / うしろに持ち主を示される名詞がない

r@cr-4 Nobody knows the reason for his absence.
> Everybody knows why he is absent. / Nobody knows whether he is absent. / Nobody knows how long he is absent. / *Nobody knows why he is absent.
= 彼が休んでいる理由はだれも知りません。
~ the reason for＋名詞を why の文にする
! the reason for his absence は「彼が休んでいる理由」です。why he is absent と文で言いかえられます。
- 全員が知っていることになり、反対の内容になる / 休んでいるかどうかの話になり、理由にならない / 休む長さの話になり、理由にならない / 休む理由をだれも知らないという同じ内容になる

d@sk-4 A: Are we going hiking tomorrow? / B: ___
> It depends that it stops raining. / *It depends on whether it stops raining. / It depends on it stops raining. / It depends on what it will stop raining.
= A: 明日はハイキングに行くの？ B: 雨がやむかどうかによるね。
~ depend on のうしろに whether を置く
! 「〜かどうかによる」は depend on whether 〜 です。on のうしろに、名詞の働きをする whether の文を置きます。
- 「〜による」を表す on がなく、that にもつながらない / 「〜かどうか」のまとまりが on の目的語になっている / on のうしろに文をそのまま置くことはできない / うしろの文に欠けた所がないので what は合わない

o@sk-3 The [fact is that we have run out] of money.
= 実は、私たちはお金を使いはたしてしまったのです。
~ The fact is that＋文の並び
! The fact is that 〜 で「実は〜だ」です。that のうしろに we have run out of money と文を続けます。

e@cb-3 {What} he told us {*were=>was} {that} the store {had closed}.
= 彼が私たちに話したのは、その店が閉店したということでした。
~ what の文が主語のときの動詞
! What he told us は「彼が話したこと」という1つのまとまりです。単数で受けるので was に直します。
- 「〜すること」という主語を作る語として正しい / 1つの内容を表す主語なので was にする必要がある / 話した内容を続ける語として正しい / 話した時より前のことを表していて正しい

# apposition|同格
c@kd-2 We discussed the question ___ how we can reduce food waste.
> that / which / *of / for
= 私たちは、どうすれば食品のむだを減らせるかという問題を話し合いました。
~ question of＋how の文
! 「どうすれば〜かという問題」は the question of how 〜 です。of が問題の中身を続けます。
- that のうしろに how の文を重ねることはできない / うしろの文に which にあたる欠けた所がない / 問題の中身を続ける前置詞として正しい / 「〜のための」となり、問題の中身を続けられない

r@cr-4 I am sure that our team will win.
> *I have no doubt that our team will win. / I doubt that our team will win. / There is no hope that our team will win. / I have no idea if our team will win.
= 私は、きっと私たちのチームが勝つと思います。
~ I am sure を同格の no doubt that で言う
! I have no doubt that 〜 は「〜ということに疑いがない」で、I am sure that 〜 と同じ内容です。
- 勝つことに疑いがないという同じ内容になる / 勝たないだろうと思っていることになる / 勝つ見こみがないとなり、反対の内容になる / 勝つかどうか分からないとなり、内容がちがう

d@sk-4 A: Why are you in such a good mood? / B: ___
> I got the news which my sister had a baby. / I got the news of my sister had a baby. / I got that news my sister had a baby. / *I got the news that my sister had a baby.
= A: どうしてそんなにきげんがいいの？ B: 姉に赤ちゃんが生まれたという知らせがあったんだ。
~ うれしい知らせの中身を that で続ける
! the news that 〜 で「〜という知らせ」です。that のうしろには欠けた所のない文を置きます。
- うしろの文に欠けた所がないので which は使えない / of のうしろに文をそのまま置くことはできない / 知らせと中身の文をつなぐ語がない / 知らせの中身を正しくつないでいる

o@sk-3 He [came to the conclusion that the story] was true.
= 彼は、その話は本当だという結論に達しました。
~ the conclusion that＋文の並び
! come to the conclusion that 〜 で「〜という結論に達する」です。that 以下が結論の中身になります。

e@cb-3 {The dream} {*that=>of} {becoming} a pilot {came true} at last.
= パイロットになるという夢が、ついにかないました。
~ ing 形の前で中身を続ける of
! うしろは文でなく becoming という ing 形です。the dream of becoming と of に直します。
- 「夢」という文の主語として正しい / うしろが ing 形なので of にする必要がある / 「〜になること」を表す ing 形として正しい / 「実現した」を表す語句として正しい

# concession|譲歩
c@kd-2 ___ the fact that he was exhausted, he kept walking.
> Although / *Despite / Even if / However
= つかれきっていたにもかかわらず、彼は歩きつづけました。
~ the fact that の前に置く前置詞
! すぐうしろは the fact という名詞です。名詞の前に置いて「〜にもかかわらず」を表す Despite を使います。
- 接続詞なので、名詞の the fact だけは続けられない / 前置詞なので名詞の the fact を続けられる / 接続詞なので、うしろに主語と動詞が必要になる / うしろに名詞を置いて譲歩を表すことはできない

r@cr-4 Though she was poor, she never complained.
> As she was poor, she often complained. / She complained because she was poor. / *Poor as she was, she never complained. / Poor as she was, she always complained.
= 貧しかったけれども、彼女はけっして不平を言いませんでした。
~ though の文を形容詞＋as で言いかえる
! 形容詞を前に出した Poor as she was は「貧しかったけれども」で、Though she was poor と同じ内容です。
- 貧しいので不平を言ったとなり、反対の内容になる / 不平を言った理由の文になり、内容がちがう / 貧しくても不平を言わなかったという同じ内容になる / いつも不平を言ったとなり、うしろの内容が反対になる

d@sk-4 A: This hotel is too far from the station. / B: ___
> *That may be so, but the rooms are lovely. / Despite it is far, the rooms are lovely. / Even though far it, the rooms are lovely. / That may be so, so the rooms are lovely.
= A: このホテルは駅から遠すぎるよ。 B: そうかもしれないけれど、部屋はすてきだよ。
~ 認めてから反対する That may be so, but
! That may be so で相手の言うことを認め、but のうしろで自分の言いたいことを続けます。
- 認めてから良い点を続けていて、形も正しい / despite のうしろに文を置くことはできない / 主語と動詞のそろった文になっていない / so では、遠いことが部屋の良い理由になってしまう

o@sk-3 Even though he had no money, he looked happy.
= お金がなかったのに、彼は幸せそうでした。
~ Even though＋事実の文の並び
! 本当にあったことを「〜なのに」と言うときは even though です。うしろに he had no money と文を続けます。

e@ch-6 {Whether} you like it {*and=>or} not, you {have to} {accept} the result.
= 気に入っても入らなくても、あなたはその結果を受け入れなければなりません。
~ whether と組む or not
! 「〜であってもなくても」は whether 〜 or not です。and を or に直します。
- 「〜であろうと」という譲歩の始まりとして正しい / whether と組むので or にする必要がある / 「〜しなければならない」を表す語句として正しい / have to のうしろの原形として正しい

# inversion|倒置
c@kd-2 Little ___ that he would meet her again so soon.
> he dreamed / dreamed he / *did he dream / he did dream
= こんなに早く彼女とまた会うとは、彼は夢にも思いませんでした。
~ 文の始めの Little が起こす倒置
! 否定を表す Little が前に出ると、疑問文と同じ順になります。過去のことなので did he dream です。
- 否定の語が前に出たのに、ふつうの語順のままになっている / 一般動詞をそのまま主語の前に出すことはできない / 疑問文と同じ順になっていて正しい / did は入っているが、主語の前に出ていない

r@cr-4 He not only writes books but also paints pictures.
> He writes books, but he doesn’t paint pictures. / Neither does he write any books, nor does he paint pictures. / Not only does he sell books, but he also buys pictures. / *Not only does he write books, but he also paints pictures.
= 彼は本を書くだけでなく、絵もかきます。
~ Not only を文の始めに出した倒置
! Not only を文の始めに出すと does he write と倒置になります。両方をするという内容は変わりません。
- 絵はかかないとなり、内容がちがう / どちらもしないとなり、反対の内容になる / 本を売り、絵を買う話になってしまう / 両方をするという同じ内容で、倒置も正しい

d@sk-4 A: I couldn’t understand the last question at all. / B: ___ It was really hard.
> So could I. / *Nor could I. / Nor I could. / Nor was I.
= A: 最後の問題は全然分からなかったよ。 B: ぼくもだよ。本当に難しかったね。
~ 否定に同意する Nor＋助動詞＋主語
! couldn’t の文に「私も〜ない」と言うので、Nor could I と助動詞を主語の前に置きます。
- 肯定の文に同意する形で、否定の文には使わない / 否定に同意する形で、助動詞も合っている / 助動詞が主語の前に出ていない / 相手の文の couldn’t に was は合わない

o@sk-3 On the hill stands an old stone church.
= 丘の上に古い石造りの教会が立っています。
~ 場所の語句＋動詞＋主語の並び
! 場所を表す On the hill が前に出て、動詞 stands が主語 an old stone church の前に来ます。

e@ch-6 {Here} {*come=>comes} {the bus} we {have been waiting} for.
= ほら、私たちが待っていたバスが来ましたよ。
~ Here のうしろの動詞を主語に合わせる
! Here が前に出て、主語はうしろの the bus です。単数なので動詞は comes に直します。
- 「ほら」と注意を向ける語として正しい / 主語の the bus が単数なので comes にする必要がある / 動詞のうしろに置かれた主語として正しい / 今まで待っていたことを表す形として正しい

# emphasis|強調
c@kd-2 It was ___ she began to speak that I realized how nervous she was.
> what / which / who / *when
= 彼女がどんなに緊張しているか分かったのは、話し始めたときでした。
~ when の文を It was 〜 that で強める
! It was と that の間に「話し始めたとき」という時の文が入っています。時を表す when を使います。
- 「〜すること」となり、うしろの文に欠けた所もない / 物を受ける語で、前にその名詞もない / 人を表す語で、うしろの she と重なる / 時を表す文を作り、それを強めている

r@cr-4 Nothing but hard work will bring you success.
> Hard work will not bring you any success. / *Only hard work will bring you success. / Anything will bring you success. / Success will bring you hard work.
= 努力だけが、あなたに成功をもたらすでしょう。
~ nothing but を only で言いかえる
! nothing but 〜 は「〜のほかは何も…ない」、つまり「〜だけ」です。only で言いかえられます。
- 努力では成功しないとなり、反対の内容になる / 努力だけが成功をもたらすという同じ内容になる / 何でもよいことになり、努力だけという内容がなくなる / 努力と成功の関係が入れかわっている

d@sk-4 A: Is this the book you wanted? / B: ___
> Yes, it’s the much book I was looking for. / Yes, it’s very the book I was looking for. / *Yes, it’s the very book I was looking for. / Yes, it’s the so book I was looking for.
= A: これがほしかった本ですか。 B: ええ、まさに私が探していた本です。
~ 「まさにその」を the very で答える
! the very＋名詞で「まさにその〜」と名詞を強めます。very は the と名詞の間に置きます。
- much は「まさにその」と名詞を強める語ではない / very を the の前に置くことはできない / the と名詞の間に置いて、正しく強めている / so は名詞をすぐうしろに置いて強められない

o@sk-3 Where was it that you first met your husband?
= あなたが初めてご主人に会ったのは、いったいどこでしたか。
~ 疑問詞＋was it that の並び
! 疑問詞を強めるときは「疑問詞＋was it that＋文」の順です。that のうしろは you first met とふつうの語順です。

e@ch-6 It is {you} {*who is=>who are} {to blame}, {not} your sister.
= 責任があるのは、妹さんではなくあなたです。
~ 強めた you に動詞を合わせる
! It is と who の間で強めているのは you です。who のうしろの動詞は you に合わせて who are に直します。
- It is のうしろで強められている語として正しい / 強めた you に合わせて who are にする必要がある / 「責任がある」を表す決まった形として正しい / 「〜ではなく」と相手をくらべる語として正しい

# ellipsis|省略
c@kd-2 He opened his mouth as ___ to say something, but he remained silent.
> for / so / such / *if
= 彼は何か言おうとするかのように口を開きましたが、だまったままでした。
~ as if のうしろに to＋原形が残る省略
! as if he were going to say の「主語＋動詞」を省いた形です。as if to say で「言おうとするかのように」です。
- as for は「〜については」で、うしろに名詞を置く / so と as の順番が逆で、目的の形にもならない / such as は例をあげる語句で、順番も合わない / 「まるで〜するかのように」となり、意味が通る

r@cr-4 Though he is young, he is wise.
> *Though young, he is wise. / As he is young, he is not wise. / He will be wise when he is old. / He is wise because he is young.
= 彼は若いけれども、かしこいです。
~ though のうしろの主語と be動詞を省く
! though の文と主の文の主語が同じ he なので、he is を省いて Though young と短くできます。
- he is を省いただけで、同じ内容になる / 若いのでかしこくないとなり、内容がちがう / 年を取ってからの話になり、今のことにならない / 若いことがかしこい理由になってしまう

d@sk-4 A: Do you think Mike will come to the party? / B: ___ He’s still sick in bed.
> I’m afraid so. / I’m sure he will. / *I’m afraid not. / I’m afraid to.
= A: マイクはパーティーに来ると思う？ B: 残念だけど来ないと思うよ。まだ病気で寝ているから。
~ 残念な否定を not 1語で答える
! I’m afraid (that) he will not come を短く言うと I’m afraid not です。not 1語が否定の文の代わりをします。
- 残念ながら来るとなり、病気で寝ている話に合わない / きっと来るとなり、病気で寝ている話に合わない / 残念ながら来ないとなり、病気で寝ている話に合う / 「こわくてできない」となり、答えにならない

o@sk-3 Some people like summer, and others winter.
= 夏が好きな人もいれば、冬が好きな人もいます。
~ others のうしろで動詞を省く並び
! others like winter の like は、前と同じなので省けます。others winter と続けます。

e@ch-6 {I} {have never met} him, {but} my sister {*does=>has}.
= 私は彼に会ったことがありませんが、姉はあります。
~ 現在完了形の代わりに残す has
! my sister has met him の met him を省いた形です。have の文なので、残すのは does でなく has です。
- 文の始めの主語として正しい / 経験がないことを表す現在完了形として正しい / 反対の内容をつなぐ語として正しい / 前が現在完了形なので has にする必要がある

# agreement|一致
c@kd-2 Bread and butter ___ his usual breakfast.
> are / *is / were / have been
= バターを付けたパンが、彼のいつもの朝食です。
~ and で結んだ1つの食べ物の数
! bread and butter は「バターを付けたパン」という1つの食べ物です。単数として is で受けます。
- 2つの別の物と考えることになり、1つの朝食に合わない / 1つの食べ物として単数で受けている / 過去形の複数で、今の習慣にも合わない / 複数の主語に合う形で、1つの食べ物に合わない

r@cr-4 All the students have their own tablet.
> Some of the students have their own tablet. / None of the students has a tablet. / Only one of the students has a tablet. / *Each of the students has their own tablet.
= 生徒は全員、自分のタブレットを持っています。
~ all＋複数を each of＋単数の動詞にする
! each of 〜 は「〜のそれぞれ」で、動詞は単数の has です。全員が持っているという同じ内容になります。
- 一部の生徒だけとなり、全員という内容に合わない / だれも持っていないとなり、反対の内容になる / 1人だけとなり、全員という内容に合わない / それぞれが持っているという同じ内容になる

d@sk-4 A: Have you seen my glasses? / B: ___
> Yes, it is on your desk. / *Yes, they are on your desk. / Yes, they is still on your desk. / Yes, that is on your desk.
= A: 私のめがねを見なかった？ B: うん、机の上にあるよ。
~ glasses を they are で受けて答える
! めがねは glasses といつも複数の形で使います。代名詞は they、動詞は are で受けます。
- 複数の形の glasses を it では受けられない / 複数の glasses を they are で正しく受けている / they に is は合わない / 複数の形の glasses を that では受けられない

o@sk-3 The rest of the money was given to charity.
= 残りのお金は慈善団体に寄付されました。
~ the rest of＋数えられない名詞＋was
! the rest of 〜 は of のうしろの名詞に動詞を合わせます。money は数えられないので was です。

e@cb-3 Physics {*are=>is} {my favorite} subject, but I {get} {poor grades} in it.
= 物理は私の好きな科目ですが、成績はよくありません。
~ 最後に s が付く科目の名前の数
! physics は s で終わりますが、1つの科目の名前です。単数で受けるので is に直します。
- 1つの科目なので is にする必要がある / 「私の好きな」を表す語句として正しい / 主語 I に合う現在形として正しい / 「悪い成績」を表す複数の名詞として正しい

# comparison|比較構文
c@kd-2 This is by ___ the best restaurant in town.
> much / very / *far / more
= ここは町でずばぬけていちばんよいレストランです。
~ 最上級を強める by far
! 最上級を「ずばぬけて」と強める語句は by far です。by far the best＋名詞の順に置きます。
- much は by と組んで最上級を強めない / very は by と組んで使うことができない / by と組んで最上級の the best を強めている / more は by と組んで最上級を強めない

r@cr-4 He is the most hardworking student in the class.
> Other students in the class are more hardworking than he is. / *No other student in the class is as hardworking as he is. / He is not as hardworking as the other students in the class. / No student in the class is hardworking.
= 彼はクラスでいちばん勤勉な生徒です。
~ 最上級を No other＋as 〜 as で言う
! 「ほかのどの生徒も彼ほど勤勉でない」は「彼がいちばん勤勉だ」ということです。
- ほかの生徒のほうが勤勉となり、反対の内容になる / 彼ほど勤勉な生徒はいないという同じ内容になる / ほかの生徒ほど勤勉でないとなり、内容がちがう / 勤勉な生徒がいないとなり、彼も入ってしまう

d@sk-4 A: Would you like coffee or tea? / B: Tea, please. ___
> I prefer tea than coffee. / I prefer tea more coffee. / I prefer to tea coffee. / *I prefer tea to coffee.
= A: コーヒーと紅茶のどちらがよろしいですか。 B: 紅茶をお願いします。コーヒーより紅茶が好きなので。
~ 好みを prefer A to B で答える
! prefer は than でなく to を使い、prefer A to B で「B より A が好き」となります。
- prefer のうしろの比べる相手には than を使わない / prefer のうしろに more は置かず、つなぐ語もない / 好きな物の前に to は要らず、順番が合わない / prefer A to B の正しい形になっている

o@sk-3 The more you practice, the better you will get.
= 練習すればするほど、上手になります。
~ 2つの the＋比較級の並び
! the＋比較級＋主語＋動詞を2つ並べます。1つ目が The more you practice、2つ目が the better you will get です。

e@cb-3 {The climate} {here} is {milder than} {*Hokkaido=>that of Hokkaido}.
= ここの気候は北海道の気候よりおだやかです。
~ 気候と気候を比べる that of
! 比べているのは気候どうしです。the climate をくり返す代わりに that of Hokkaido とします。
- 比べる物で、文の主語として正しい / 「ここの」と場所を表す語として正しい / 比較級と than の組み合わせとして正しい / 気候と比べるので that of Hokkaido にする必要がある

# whale|クジラ構文
c@kd-2 I am no ___ a genius than you are.
> much / *more / most / as
= あなたが天才でないのと同じで、私も天才ではありません。
~ no more a＋名詞＋than の形
! no more A than B は「B と同じように A でない」です。うしろに than があるので more を使います。
- than と組む比較級になっていない / than と組み、両方を否定する形になる / 最上級なので than と組めない / as と than はいっしょに使えない

r@cr-4 The repair took no less than three hours.
> The repair took only three hours. / The repair took much less than three hours. / *The repair took as long as three hours. / The repair ended three hours ago.
= 修理には3時間もかかりました。
~ no less than を as long as で言う
! no less than 〜 は「〜も」と多さや長さを強めます。as long as three hours も「3時間も」です。
- 「たった3時間」と短さを言っていて、反対の気持ちになる / 3時間より短いことになり、内容がちがう / 3時間もかかったという同じ気持ちを表している / 終わった時の話になり、かかった長さを表さない

d@sk-4 A: You draw so well! Are you an artist? / B: ___
> No, I’m no more an artist as you are. / *No, I’m no more an artist than you are. / No, I’m more no an artist than you are. / Yes, I’m no more an artist than you are.
= A: 絵がとても上手だね！画家なの？ B: いや、君が画家でないのと同じで、ぼくも画家じゃないよ。
~ 相手を引き合いに出して否定する
! no more 〜 than you are は「あなたがそうでないように、私もちがう」です。No と組み合わせて使います。
- no more と組むのは as でなく than である / 両方が画家でないことを正しく言っている / no は more のすぐ前に置く必要がある / 否定の内容なので、始めの Yes と合わない

o@sk-3 She [can no more ride a horse than] I can.
= 私が馬に乗れないのと同じように、彼女も馬に乗れません。
~ can＋no more＋動詞＋than の並び
! can no more＋原形＋than 〜 で「〜と同じように…できない」です。no more は can のうしろに置きます。

e@ch-6 The new phone {costs} {no} {more} {*as=>than} 20,000 yen.
= その新しい電話は、たった2万円です。
~ no more のうしろに置く than
! no more than＋数は「たった〜」と少なさを強めます。more は比較級なので as でなく than です。
- 主語が単数なので s の付いた形で正しい / more と組んで少なさを強める語として正しい / than と組む比較級として正しい / 比較級の more と組むので than にする必要がある

# prep|前置詞
c@kd-2 The old actor was known ___ his sense of humor.
> *for / to / as / with
= その年配の俳優は、ユーモアのセンスで知られていました。
~ 理由を表す known for
! be known for 〜 で「〜で知られている」と理由を表します。ユーモアのセンスは有名な理由です。
- 有名な理由を表す前置詞として正しい / 「〜に知られている」で、うしろに相手の人が来る / 「〜として知られている」で、俳優とセンスが同じになってしまう / known と組んで有名な理由を表すことはない

r@cr-4 Everyone except Tom passed the test.
> Tom was the only student who passed the test. / Everyone, including Tom, passed the test. / No one but Tom passed the test. / *Tom was the only one who failed the test.
= トム以外の全員がテストに合格しました。
~ except の「〜以外」を文で言いかえる
! except Tom は「トムを除いて」です。合格しなかったのはトムだけ、という内容になります。
- 合格したのがトムだけとなり、反対の内容になる / トムも合格したことになり、内容がちがう / トムだけが合格したことになり、反対の内容になる / 不合格がトムだけという同じ内容になる

d@sk-4 A: What is this tool for? / B: ___
> It’s for open cans. / It’s to opening the cans. / *It’s for opening cans. / It’s by opening cans.
= A: この道具は何に使うの？ B: かんを開けるためのものだよ。
~ 用途を for＋〜ing で答える
! 物の用途は for＋〜ing で表します。What 〜 for? と問われているので for opening と答えます。
- 前置詞の for のうしろに原形は置けない / 目的の to なら、うしろは原形にする必要がある / 用途を表す正しい形になっている / 方法を表す by では、用途の答えにならない

o@sk-3 She went out in spite of the heavy rain.
= 激しい雨にもかかわらず、彼女は出かけました。
~ in spite of＋名詞の並び
! in spite of 〜 で「〜にもかかわらず」です。うしろには the heavy rain と名詞の語句を置きます。

e@cb-3 {Many people} {are} {opposed} {*for=>to} the plan to build a new road.
= 多くの人が、新しい道路を造る計画に反対しています。
~ opposed と組む前置詞
! 「〜に反対している」は be opposed to 〜 です。for は賛成を表す前置詞なので to に直します。
- 「多くの人々」を表す複数の主語として正しい / 複数の主語に合う be動詞として正しい / 「反対している」を表す語として正しい / opposed と組むので to にする必要がある
`, 10)
