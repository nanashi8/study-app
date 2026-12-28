// 入試をもとにした文法・語法の問題（準2級の26単元）。書き方は build.js。
import { examQuestions } from './build.js'

export const GRAMMAR_EXAM_PRE2 = examQuestions('pre2', `
# pastperf|過去完了
c@ch-5 When I got to the theater, the movie ___, so I missed the first scene.
> has already started / already starts / *had already started / was already started
= 映画館に着いたとき、映画はもう始まっていたので、最初の場面を見逃しました。
~ 着いた時点でもう終わっていた動作
! 着いたのが過去で、映画が始まったのはそれより前です。過去の基準より前のことなので had already started とします。
- 今とつながる形で、過去の got と時が合わない / 現在形なので、過去の got と時が合わない / 着くより前に始まっていたことを表している / start は「始まる」だけで表せ、受け身にしなくてよい

c@ri-4 She recognized him at once because she ___ his picture before.
> sees / *had seen / has seen / would see
= 彼女は前に写真を見たことがあったので、すぐに彼だと分かりました。
~ 気づいた時までの経験
! 彼に気づいたのが過去で、写真を見たのはさらに前です。過去のある時までの経験は had seen で表します。
- 現在形なので、過去の recognized と時が合わない / 気づくより前の経験を表している / 今までの経験を表すので、過去の話に合わない / 「見るだろう」となり、前の経験を表せない

u@se-2 By the time we arrived, they had run out ___ food.
> from / *of / with / for
= 私たちが着くころには、食べ物はもうなくなっていました。
~ phrasal:〜を使い切るは run out of
! 「〜を使い切る・切らす」は run out of 〜 です。着いた時点でもう切らしていたので had run out of とします。
- run out from は「〜から走り出る」の意味になる / run out of で「〜を使い切る」という意味になる / run out のうしろで「使い切る物」を表せない / run out のうしろで「使い切る物」を表せない語

o@se-3 I realized [that I had left my wallet at] home.
= 私は財布を家に忘れてきたことに気づきました。
~ realized that＋had＋過去分詞
! 気づいた時より前に忘れてきたので had left とします。「物を場所に忘れる」は leave＋物＋場所の順です。

o@ch-4 He had never been abroad until he entered university.
= 彼は大学に入るまで一度も外国に行ったことがありませんでした。
~ never の位置と until
! never は had と been の間に置きます。基準になる過去の時を until he entered university で続けます。

e@c5-3 {When} the police {arrived} {at the bank}, the thief {*has already run=>had already run} away.
= 警察が銀行に着いたとき、どろぼうはもう逃げていました。
~ 過去の時点より前なら has でなく had
! 警察が着いたのは過去で、逃げたのはそれより前です。has already run を had already run に直します。
- 過去の時を示す接続詞として正しい / 過去の動作を表す動詞として正しい / 着いた場所を表す語句として正しい / 着くより前の動作なので had already run にする必要がある

e@cb-3 I {*had met=>met} her {for the first time} {three years ago} at a party {held by} my uncle.
= 私はおじが開いたパーティーで、3年前に彼女と初めて会いました。
~ 基準のない過去の1点は過去形
! 比べる過去の時がなく、three years ago の1点だけの話です。had met は使わず、過去形の met にします。
- 過去の1点の話なので、過去形の met にする必要がある / 「初めて」を表す語句として正しい / 過去の時を表す語句として正しい / 「〜によって開かれた」という説明で正しい

r@cr-4 The train had left before I got to the station.
> I got to the station in time for the train. / *When I got to the station, the train was already gone. / The train left just after I got to the station. / I left the station before the train came.
= 私が駅に着く前に、電車は出てしまっていました。
~ 2つの過去の順番を読み取る
! had left は got より前のことです。駅に着いたときには電車はもういなかった、という内容の文を選びます。
- 電車に間に合ったことになり、内容が反対になる / 着いたとき電車はもういなかったので同じ内容になる / 着いたあとに電車が出たことになり、順番が反対になる / 自分が駅を出たことになり、内容がちがう

d@se-4 A: You looked upset yesterday. What happened? / B: ___
> I will lose my phone. / I have a new phone. / *I had lost my phone on the way to school. / I had never been upset.
= A: 昨日は動揺しているようでしたね。どうしたの。 B: 学校へ行く途中でスマートフォンをなくしていたんです。
~ 過去のようすの原因を had で言う
! 昨日動揺していた原因は、それより前に起きたことです。had lost で「（その前に）なくしていた」と答えます。
- これからなくすという話で、昨日の原因にならない / 新しい電話の話で、動揺した原因にならない / 動揺するより前に起きた原因を答えている / 動揺したことがないとなり、質問に合わない

f@ai-4 The ground was wet because it had ___ during the night. (rain)
> raining / rain / *rained / rains
= 夜の間に雨が降っていたので、地面がぬれていました。
~ had のうしろの過去分詞
! ぬれていた時より前に雨が降ったので過去完了にします。had のうしろは過去分詞なので rained です。
- had been がないので ing 形は使えない / had のうしろに原形は置けない / had のうしろの過去分詞で、前のことを表す / had のうしろに s の付いた形は置けない

# perfprog|現在完了進行形
c@se-2 The students ___ for the exam since Monday, and they look exhausted.
> study / are studying / were studying / *have been studying
= 生徒たちは月曜日からずっと試験勉強をしていて、疲れ切っているようです。
~ since から今まで続く活動
! since Monday から今まで勉強が続いています。続いている活動は have been studying で表します。
- 習慣を表す形で、since Monday に合わない / 今だけの動作を表し、since と合わない / 過去だけの動作で、今まで続くことを表せない / 月曜日から今まで続いていることを表す

c@ck-2 How many chapters of the book ___ so far?
> have you been reading / *have you read / were you reading / are you reading
= その本をこれまでに何章読みましたか。
~ 終わった数量は have＋過去分詞
! How many chapters は読み終えた量をたずねています。量や回数のときは進行形にせず have you read とします。
- 続いている活動を表すので、終えた数には合わない / 今までに読み終えた量をたずねている / 過去の途中の動作で、so far に合わない / 今の途中の動作で、so far に合わない

u@se-2 The company has been ___ a loss for three years.
> doing / *making / giving / having to
= その会社は3年間ずっと赤字を出しています。
~ verbNoun:損を出すは make a loss
! 「損を出す・赤字になる」は make a loss で、has been のあとなので making とします。反対に「利益を出す」は make a profit と言います。
- do a loss という言い方は使わない / make a loss で「損を出す」という意味になる / give a loss という言い方は使わない / having to のうしろには動詞の原形が必要になる

o@ka-3 She [has been working on this project] since last April.
= 彼女は去年の4月からずっとこの計画に取り組んでいます。
~ has been working on のまとまり
! has been working で今まで続く動作を表し、取り組む物を on this project で続けます。

o@cg-2 How long have you been learning to drive?
= どのくらいの間、運転を習っているのですか。
~ How long のあとの完了進行形の順
! How long のうしろは have you been learning と疑問文の順です。「運転を習う」は learn to drive で続けます。

e@ch-6 My brother {*has been knowing=>has known} Mr. Smith {since} he {was} {a high school student}.
= 兄は高校生のころからスミスさんを知っています。
~ 状態の動詞は進行形にしない
! know は状態を表すので進行形にしません。続いている状態は has known だけで表せます。
- 状態を表す know なので has known にする必要がある / 始まりの時を表す接続詞として正しい / 過去の時を表す動詞として正しい / 1人の高校生を表す補語として正しい

e@c5-3 {They} {have been} {*discuss=>discussing} the plan for hours, but nothing {has been decided}.
= 彼らは何時間もその計画を話し合っていますが、何も決まっていません。
~ have been のうしろは ing 形
! 何時間も話し合いが続いています。have been のうしろの discuss を discussing に直して、続く動作を表します。
- 話し合っている人たちを表す主語として正しい / 主語 They に合う完了の形として正しい / have been のうしろなので discussing にする必要がある / 「決められた」という受け身の完了形で正しい

r@cr-4 He has been writing the report since this morning.
> He wrote the report this morning and finished it. / *He started writing the report this morning and is still writing it. / He will write the report this morning. / He has written several reports this morning.
= 彼は今朝からずっとそのレポートを書いています。
~ 完了進行形はまだ続いていることを表す
! has been writing は今朝始めた動作がまだ続いていることを表します。書き終えたとは言っていません。
- 書き終えたことになり、続いていることに合わない / 今朝始めてまだ続いているので同じ内容になる / これから書くことになり、時がちがう / いくつも書き終えたことになり、内容がちがう

d@c5-2 A: Sorry I’m late. / B: No problem. ___
> I’ve just been waiting here since yesterday. / *I’ve only been waiting for five minutes. / I waited for you tomorrow. / I’ll have waited for you there all last night.
= A: 遅れてごめんなさい。 B: だいじょうぶ。まだ5分しか待っていないよ。
~ 待っている時間を軽く言う
! No problem. と気づかっているので、待った時間は短いと言うのが自然です。only が「たった」を表します。
- 昨日から待っていて「だいじょうぶ」とは言いにくい / 待った時間は短いと言って相手を安心させている / 過去形と tomorrow の時が合わない / 未来の形と last night の時が合わない

f@ai-4 It has been ___ heavily, so the river is dangerous now. (snow)
> snow / snowed / *snowing / snows
= 激しく雪が降り続いているので、川は今危険です。
~ 続く天気は has been 〜ing
! 今の危険の原因になる、降り続いた雪を表します。has been のうしろを snowing として続く動作にします。
- been のうしろに原形は置けない / 天気の it では受け身の形にしない / has been snowing で「降り続いている」になる / been のうしろに s の付いた形は置けない

# habit|過去の習慣
c@tk-2 When we were children, we ___ often swim in the lake.
> will / *would / should / must
= 子どものころ、私たちはよく湖で泳いだものです。
~ 思い出の中のくり返しは would often
! 子どものころによくした動作の思い出です。過去にくり返した動作は would often＋原形で表します。
- 未来や今の意志を表し、昔の思い出に合わない / 過去によくくり返した動作を表している / 「〜すべきだ」の意味で、思い出に合わない / 「〜しなければならない」の意味で、思い出に合わない

c@ch-5 There ___ be a movie theater near the station, but it closed in 2010.
> would / will / was used to / *used to
= 昔は駅の近くに映画館がありましたが、2010年に閉まりました。
~ 昔の状態は would でなく used to
! 映画館が「あった」という状態を言っています。would はくり返した動作だけに使うので、状態には used to を使います。
- 昔の動作だけに使い、「あった」という状態に使わない / 未来のことを表し、閉まった話に合わない / 「〜に慣れていた」などの形で、内容に合わない / 今はない昔の状態を表すことができる

u@cs-4 My grandfather was in the ___ of getting up at five.
> custom / *habit / practice for / tradition
= 祖父は5時に起きる習慣がありました。
~ setPhrase:〜する習慣があるは be in the habit of 〜ing
! 個人の「〜する習慣がある」は be in the habit of 〜ing です。custom や tradition は社会の習わしを表します。
- 社会や地域の習わしで、個人のくせには使わない / be in the habit of で個人の習慣を表す / for と of が重なり、文がつながらない / 昔から伝わる伝統の意味で、個人の習慣に合わない

o@se-3 My father would often take me fishing on Sundays.
= 父は日曜日によく私をつりに連れて行ってくれたものです。
~ would often＋take 人 〜ing
! 昔の習慣を would often で表します。「人を〜しに連れて行く」は take＋人＋〜ing で、take me fishing の順です。

o@ch-4 This building used to be a hospital long ago.
= この建物は昔、病院でした。
~ used to be＋名詞
! 「昔は〜だった（今はちがう）」は used to be 〜 で表します。うしろに a hospital、最後に long ago を置きます。

e@gk-5 {Before she moved}, she {*would live=>used to live} in a small house {surrounded by} {tall trees}.
= 引っこす前、彼女は高い木に囲まれた小さな家に住んでいました。
~ 続いた状態には would を使わない
! live「住んでいる」は状態なので、過去の習慣の would は使えません。used to live に直します。
- 過去の時を示すまとまりとして正しい / 状態の動詞なので used to live にする必要がある / 「〜に囲まれた」という説明で正しい / surrounded by のうしろの名詞として正しい

e@c5-3 My uncle {*uses to=>used to} {smoke} a lot, but he {gave it up} {two years ago}.
= おじは以前たくさんたばこをすっていましたが、2年前にやめました。
~ used to は主語で形が変わらない
! 「以前は〜した」はいつも used to です。主語が3人称単数でも uses to にはなりません。
- 主語に関係なく used to にする必要がある / used to のうしろの原形として正しい / 「それをやめた」という語順で正しい / 過去の時を表す語句として正しい

r@cr-4 I used to play tennis every weekend.
> I am used to playing tennis every weekend. / I still play tennis every weekend. / I have never played tennis on weekends. / *I played tennis every weekend before, but I don’t now.
= 私は以前、毎週末テニスをしていました。
~ used to は今との差をふくむ
! used to は「以前はしていたが、今はしていない」ことを表します。今との差まで書いた文が同じ内容です。
- 「することに慣れている」となり、意味がちがう / 今も続けていることになり、内容が合わない / したことがないことになり、内容が合わない / 以前はしていて今はしないので同じ内容になる

d@ri-3 A: Do you still go jogging? / B: ___ These days I just walk my dog.
> Yes, every morning. / I’m used to it. / *Not anymore, but I used to. / I would like to start.
= A: まだジョギングをしていますか。 B: もうしていませんが、以前はしていました。最近は犬の散歩だけです。
~ Not anymore と I used to
! 最近は犬の散歩だけなので、今は走っていません。「もうしていないが、以前はしていた」という返事が合います。
- 今も毎朝走っていることになり、あとと合わない / 「慣れている」の意味で、質問の答えにならない / 今はしないが以前はしたと答えて、あとに合う / これから始めたい意味で、以前の話に合わない

f@ai-4 She didn’t ___ to like spicy food, but now she loves it. (use)
> used / *use / using / uses
= 彼女は以前は辛い食べ物が好きではありませんでしたが、今は大好きです。
~ didn’t のうしろの use to
! didn’t があるので、うしろは原形の use にします。didn’t use to 〜 で「以前は〜しなかった」です。
- didn’t のうしろに過去形は置けない / didn’t のうしろなので原形の use にする / didn’t のうしろに ing 形は置けない / didn’t のうしろに s の付いた形は置けない

# usedto|used to / be used to
c@ch-5 Having lived in Hokkaido for years, he is used to ___ in the snow.
> drive / *driving / driven / drove
= 何年も北海道に住んでいるので、彼は雪の中を運転することに慣れています。
~ be used to のうしろは ing 形
! he is used to は「〜に慣れている」です。この to は前置詞なので、うしろは driving にします。
- 原形なら「運転するために使われる」となり合わない / to が前置詞なので ing 形にする / 前置詞 to のうしろに過去分詞は置けない / 前置詞 to のうしろに過去形は置けない

c@se-2 It took me a month to ___ used to the new school.
> make / go / *get / take
= 新しい学校に慣れるのに1か月かかりました。
~ 「慣れる」という変化は get used to
! 「慣れている」状態は be used to、「慣れる」という変化は get used to です。1か月かかった変化なので get を選びます。
- make used to という言い方は使わない / go used to という言い方は使わない / get used to で「慣れる」という変化を表す / take used to という言い方は使わない

u@ri-4 I am accustomed ___ speaking in front of many people.
> with / *to / for / in
= 私は大勢の前で話すことに慣れています。
~ adjPrep:〜に慣れているは be accustomed to
! be accustomed to 〜 は be used to 〜 と同じ「〜に慣れている」です。to は前置詞なので speaking が続きます。
- 「慣れている物」を with では表せない / be accustomed to で「〜に慣れている」になる / 「慣れている物」を for では表せない / 「慣れている物」を in では表せない

o@ka-3 My grandmother is not used to using a smartphone.
= 祖母はスマートフォンを使うことに慣れていません。
~ be not used to 〜ing の形
! 「慣れていない」は is not used to です。to は前置詞なので、うしろに using a smartphone を続けます。

o@cg-2 You will soon get used to living alone.
= あなたはすぐに一人暮らしに慣れるでしょう。
~ will soon get used to 〜ing の形
! soon は will と動詞の間に置きます。「慣れる」の get used to のうしろは living alone です。
& will get used to living alone soon

e@c5-3 I {*used to getting=>am used to getting} up {early} because I {have to} take {the first train}.
= 始発電車に乗らなければならないので、早起きには慣れています。
~ 〜ing が続くなら be が必要
! うしろが getting なので「〜に慣れている」の形です。be動詞を補って am used to getting とします。
- 慣れていることを表すので am が必要になる / 「早く」を表す副詞として正しい / 「〜しなければならない」の形として正しい / 「始発電車」を表す語句として正しい

e@ch-6 {Wood} {was} {used to} {*making=>make} paper in this factory.
= この工場では紙を作るために木材が使われていました。
~ 「〜するために使われる」のうしろは原形
! 木材が「紙を作るために使われた」という受け身の文です。目的を表す to のうしろは原形なので make にします。
- 材料を表す、冠詞の付かない名詞として正しい / 数えられない名詞に合う過去の形で正しい / 「使われる」と目的の to で正しい / 目的を表す to のうしろなので make にする必要がある

s@ai-5 My father {used} to work at a bank in Kobe.
> *There used to be a pond behind the school. / I am used to the noise of the city. / This knife is used to cut bread. / She has used this bag for more than ten years.
= 父は以前、神戸の銀行で働いていました。
~ used to の3つの使い方を見分ける
! 下線の used は、うしろに to＋原形が続く「以前は〜した」の used です。be動詞があるかどうかと、うしろの形で見分けます。
- うしろが to＋原形で、昔の状態を表す同じ使い方 / be動詞があり「〜に慣れている」の使い方 / be動詞があり「〜するために使われる」の使い方 / have のうしろで「使った」を表す使い方

d@tk-4 A: Isn’t it hard to get up so early? / B: It was at first, but ___
> I used to it. / I’m using it now. / it’s often used for me. / *I’m used to it now.
= A: そんなに早く起きるのは大変ではないですか。 B: 最初は大変でしたが、もう慣れました。
~ I’m used to it. と返す
! 最初は大変だったが今は平気だという流れです。「それに慣れている」は I’m used to it. です。
- be動詞がなく、「慣れている」を表せない / 「今それを使っている」となり、話に合わない / 「私のために使われる」となり、話に合わない / 今はもう慣れているという流れに合う

f@ai-4 This tool is used to ___ holes in the wall. (make)
> making / made / *make / makes
= この道具は壁に穴を開けるために使われます。
~ 道具が主語の be used to
! 主語が道具なので「〜するために使われる」です。to のうしろは原形の make にします。
- 「慣れている」の形になり、道具に合わない / to のうしろに過去形は置けない / 「〜するために」を表す to＋原形になる / to のうしろに s の付いた形は置けない

# hadbetter|had better
c@tk-2 It’s getting dark. We ___ home now.
> had better to go / *had better go / have better go / had better going
= 暗くなってきました。もう帰ったほうがいいです。
~ had better のうしろは原形
! 「〜したほうがよい」は had better＋原形なので had better go とします。to は付けず、主語や時が変わっても had のままにします。
- had better のうしろに to は付けない / had better＋原形の正しい形になっている / いつも had を使い、have には変えない / had better のうしろに ing 形は置けない

c@se-2 You ___ eat too much before you swim.
> had not better / didn’t have better / *had better not / had better don’t
= 泳ぐ前に食べすぎないほうがいいですよ。
~ 否定の not は better のうしろ
! had better は2語で1つの助動詞と考えます。否定の not はそのうしろに置いて had better not とします。
- not を had と better の間に入れることはできない / did を使って否定にすることはできない / had better の2語のうしろに not を置いている / had better のうしろに don’t は置けない

u@ck-2 You had better ___ a doctor about that cough.
> look / watch / *see / meet with to
= そのせきは医者にみてもらったほうがいいです。
~ verbNoun:医者にみてもらうは see a doctor
! 「医者にみてもらう」は see a doctor と言います。look や watch は、みてもらう意味では使いません。
- うしろに at が必要で、みてもらう意味にもならない / 「じっと見る」の意味で、みてもらう意味にならない / see a doctor で「医者にみてもらう」になる / 前置詞が重なり、文がつながらない

o@se-3 You had better take an umbrella with you.
= かさを持って行ったほうがいいですよ。
~ had better take＋物＋with 人
! had better のうしろに原形 take を置きます。「持って行く」は take 物 with you の順です。

o@ch-4 We had better not tell her the truth now.
= 今は彼女に本当のことを言わないほうがいいです。
~ had better not＋tell 人 物
! had better not のうしろに原形 tell を置き、「人」her、「物」the truth の順に続けます。

e@c5-3 You {*had better to leave=>had better leave} {right away} if you {want} to {catch} the last train.
= 終電に乗りたいなら、すぐに出たほうがいいです。
~ had better のうしろに to を入れない
! had better は助動詞と同じ働きなので、うしろは原形です。to を取って had better leave とします。
- to を取って had better leave にする必要がある / 「すぐに」を表す語句として正しい / if の中の現在形として正しい / want to のうしろの原形として正しい

e@cb-3 {You’d} {*not better=>better not} {touch} that plate because it’s {still hot}.
= その皿はまだ熱いので、触らないほうがいいです。
~ 短い形 You’d better not の順
! You’d は You had を短くした形です。not は better のうしろに置くので better not とします。
- You had の短い形として正しい / not を better のうしろに置く必要がある / not のうしろの原形として正しい / 「まだ熱い」を表す語句として正しい

r@cr-4 You had better not go out tonight.
> You must go out tonight. / You didn’t go out tonight. / It is better to go out tonight. / *I advise you to stay home tonight.
= 今夜は外出しないほうがいいですよ。
~ had better not は強い助言
! 「外出しないほうがよい」は「家にいるよう勧める」と同じ内容です。advise 人 to で助言を表します。
- 外出しなければならないとなり、反対の内容になる / 過去の事実を言う文になり、助言ではない / 外出したほうがよいとなり、反対の内容になる / 家にいるよう勧めているので同じ内容になる

d@c5-2 A: I have a fever and a headache. / B: ___
> You had better work harder. / *You’d better go home and rest. / You’d better not take medicine. / I’d better have a fever.
= A: 熱があって頭が痛いです。 B: 家に帰って休んだほうがいいですよ。
~ 体調の悪い人への助言
! 熱と頭痛がある人への助言です。You’d better は「〜したほうがいい」なので、休むよう勧める文が合います。
- もっと働くよう勧めていて、体調の話に合わない / 家で休むよう勧めていて、体調に合う / 薬を飲まないよう勧めていて、体調の話に合わない / 自分が熱を出したほうがよいとなり、意味が通らない

f@ai-4 We’d better ___ the tickets soon, or they will sell out. (book)
> booking / to book / booked / *book
= 早く切符を予約したほうがいい、さもないと売り切れますよ。
~ We’d better のうしろの動詞
! We’d は We had を短くした形で、had better の文です。うしろは原形なので book のまま使います。
- had better のうしろに ing 形は置けない / had better のうしろに to は付けない / had better のうしろに過去形は置けない / had better のうしろなので原形のままにする

# causative|使役・知覚
c@se-2 I heard someone ___ my name in the crowd.
> to call / *call / called / calls
= 人ごみの中でだれかが私の名前を呼ぶのが聞こえました。
~ hear＋人＋原形
! hear は「人が〜するのが聞こえる」というとき、人のうしろに原形を置きます。someone が呼ぶ側なので call です。
- 知覚動詞の目的語のうしろに to は付けない / 「人が〜するのが聞こえる」の正しい形 / だれかが「呼ばれる」側になり、my name とつながらない / 目的語のうしろに s の付いた形は置けない

c@ch-5 I had my hair ___ at a new shop yesterday.
> cutting / to cut / *cut / cuts
= 昨日、新しい店でかみを切ってもらいました。
~ have＋物＋過去分詞
! かみは「切られる」側なので have＋物＋過去分詞にします。cut は原形も過去分詞も同じ形です。
- かみが何かを切っている意味になってしまう / have＋物のうしろに to は続けない / かみが「切られる」ことを表す過去分詞 / 目的語のうしろに s の付いた形は置けない

u@ri-4 I couldn’t get my son ___ his vegetables.
> eat / *to eat / eaten / ate
= 息子に野菜を食べさせることができませんでした。
~ verbForm:人に〜させるは get 人 to
! 「（説得して）人に〜させる」の get は get＋人＋to＋原形です。make や have とちがい、to eat と to が必要です。
- 原形が続くのは make や have のときになる / get 人 to で「人に〜させる」になる / 息子が「食べられる」側になってしまう / 目的語のうしろに過去形は置けない

o@ka-3 I saw an old man crossing the street slowly.
= 私は老人がゆっくり通りを渡っているのを見ました。
~ see＋人＋〜ing
! 「人が〜しているのを見る」は see＋人＋〜ing です。an old man のうしろに crossing the street を続けます。
& saw an old man slowly crossing the street

o@se-3 She made her children clean up the room.
= 彼女は子どもたちに部屋を片づけさせました。
~ make＋人＋原形＋up
! make＋人のうしろは to のない原形です。clean up で「片づける」というまとまりにします。
& made her children clean the room up

e@c5-3 {I had} {my bicycle} {*to repair=>repaired} {at the shop} near the station.
= 私は駅の近くの店で自転車を修理してもらいました。
~ 物が「される」側なら過去分詞
! 自転車は「修理される」側です。have＋物のうしろは to repair ではなく過去分詞 repaired にします。
- 「〜してもらった」の過去形として正しい / 修理してもらう物を表す目的語として正しい / 自転車が修理されるので repaired にする必要がある / 修理してもらった場所として正しい

e@ch-6 The teacher {let} {the students} {*to use=>use} {their dictionaries} during the test.
= 先生は生徒たちにテスト中に辞書を使わせました。
~ let のうしろに to を入れない
! let＋人のうしろは to のない原形です。to use の to を取って use とします。
- 「〜させた」の過去形で、let は形が変わらず正しい / let のうしろで「〜に」にあたる人を表して正しい / let 人のうしろなので use にする必要がある / 複数の生徒に合う語句として正しい

r@cr-4 My mother had me wash the car.
> My mother washed the car for me. / I had my mother wash the car. / *I washed the car because my mother told me to. / My mother let nobody wash the car.
= 母は私に車を洗わせました。
~ have 人 原形はだれがするのかを読む
! had me wash は「私に洗わせた」です。車を洗ったのは私で、そうするように言ったのは母です。
- 母が洗ったことになり、洗った人がちがう / 私が母に洗わせたことになり、関係が反対になる / 母に言われて私が洗ったので同じ内容になる / だれにも洗わせなかったことになり、内容がちがう

d@cg-3 A: Your English is much better than before. / B: Thanks. ___
> I got my essay to check. / *I had my teacher check my essays every week. / I made my essays checking. / I let my English be bad.
= A: 前よりずっと英語が上手になりましたね。 B: ありがとう。毎週先生に作文を見てもらったんです。
~ have 人 原形で「してもらう」を言う
! 上達した理由を答えています。「先生に見てもらう」は had my teacher check と have＋人＋原形で表します。
- 作文が何かを確かめる側になり、意味が通らない / 先生に見てもらったことが上達の理由になる / 作文が何かを確かめている意味になり合わない / 悪いままにしたとなり、上達の理由にならない

f@ai-4 Please keep the engine ___ while I open the gate. (run)
> run / ran / to run / *running
= 門を開ける間、エンジンをかけたままにしておいてください。
~ keep＋物＋〜ing
! エンジンが「動いている」状態を保つので keep＋物＋〜ing です。n を重ねて running とつづります。
- keep＋物のうしろに原形は置けない / keep＋物のうしろに過去形は置けない / keep＋物のうしろに to＋原形は置けない / 「動いている状態」に保つことを表す

# itfor|it...to/for
c@ch-5 It was careless ___ you to leave the door unlocked.
> for / to / *of / with
= ドアにかぎをかけずにおくとは、あなたは不注意でした。
~ 人の性質を言う形容詞なら of
! careless「不注意な」はその人の性質を表します。人の性質をほめたり責めたりする形容詞のうしろは of 人です。
- 「あなたにとって」の意味で、性質の形容詞には使わない / to は動詞の原形の前に置く / 人の性質を表す careless のうしろに合う / 「だれが」不注意なのかを表せない

c@tk-2 ___ is necessary for us to save water this summer.
> That / *It / This / What
= この夏は私たちが水を節約することが必要です。
~ to 以下を受ける形式主語 It
! 本当の主語はうしろの to save water です。長い主語をうしろに回して、代わりに It を前に置きます。
- うしろの to 以下を受ける主語にはならない / うしろの to 以下を受ける形式主語になる / うしろの to 以下を受ける主語にはならない語 / 「〜すること」の意味で、うしろに動詞が足りない

u@se-2 It ___ me two hours to finish the puzzle.
> spent / used / *took / cost to
= そのパズルを終えるのに2時間かかりました。
~ setPhrase:人が〜するのに時間がかかるは It takes 人 時間 to
! 「人が〜するのに時間がかかる」は It takes＋人＋時間＋to 〜 です。過去の話なので took とします。
- spend は人を主語にして使うので合わない / use は It を主語にしてこの形を作れない / It takes 人 時間 to の過去の形になっている / cost はお金に使い、to も余分になる

o@se-3 It is not easy for him to say no.
= 彼にとって断ることは簡単ではありません。
~ It is not＋形容詞＋for 人 to
! It is not easy のうしろに for him を置き、本当の主語 to say no を最後に続けます。

o@ch-4 It was very thoughtful of her to call me.
= 電話をくれるなんて、彼女はとても思いやりがありました。
~ It was＋性質の形容詞＋of 人 to
! thoughtful「思いやりのある」は人の性質なので of her を続けます。そのうしろに to call me を置きます。

e@c5-3 {It} {was} {very kind} {*for you=>of you} to help me with my heavy bags.
= 重いかばんを運ぶのを手伝ってくれて、本当に親切にありがとう。
~ kind のうしろは for でなく of
! kind は相手の性質をほめる形容詞です。for you ではなく of you とします。
- うしろの to 以下を受ける主語として正しい / 過去のことを表す be動詞として正しい / 相手の性質を表す語句として正しい / 性質をほめているので of you にする必要がある

e@gk-5 {It is} {dangerous} {for children} {*play=>to play} near the river after heavy rain.
= 大雨のあとに子どもが川の近くで遊ぶのは危険です。
~ for 人のうしろの to を落とさない
! It is 〜 for 人のうしろは to＋原形です。play を to play に直すと、本当の主語になります。
- 形式主語の It で始まる形として正しい / be動詞のうしろで様子を表す形容詞として正しい / 動作をする人を表して正しい / 本当の主語になるので to play にする必要がある

r@cr-4 It was foolish of him to believe the story.
> The story was foolish, so he didn’t believe it. / It was hard for him to believe the story. / *He was foolish because he believed the story. / He believed that he was foolish.
= その話を信じるとは、彼はおろかでした。
~ of 人の文は「人は〜だ」と言える
! It is 形容詞 of 人 の文では、人と形容詞がイコールになります。He was foolish と言いかえられます。
- 信じなかったことになり、内容が反対になる / 信じるのが難しかったとなり、内容がちがう / 信じたから彼はおろかだったとなり同じ内容 / 自分をおろかだと思ったことになり、内容がちがう

d@ka-2 A: I brought you some soup because you were sick. / B: Oh, ___
> it’s kind for me to eat it all up. / *it’s so nice of you to do that. / it’s impossible of you. / it takes you to be nice.
= A: 具合が悪かったので、スープを持ってきました。 B: まあ、なんて親切なんでしょう。
~ It’s nice of you to でお礼を言う
! 相手の親切にお礼を言う場面です。It’s nice of you to 〜 で「〜してくれて親切ですね」と相手をほめます。
- 自分が食べることが親切となり、意味が通らない / 相手の親切をほめて、お礼の気持ちを伝えている / 「不可能だ」となり、お礼の場面に合わない / 形も意味も通らず、お礼にならない

f@ai-4 It is important for every child ___ enough sleep. (get)
> get / gets / *to get / got
= どの子どもにとっても十分なすい眠をとることが大切です。
~ for 人のうしろを to＋原形にする
! 本当の主語は「十分なすい眠をとること」です。for every child のうしろを to get にします。
- for 人のうしろに原形はそのまま置けない / 文の動詞 is があるので gets は続けられない / 「とること」を表す本当の主語になる / 文の動詞 is があるので過去形は続けられない

# tooenough|too/enough
c@se-2 My sister is ___ to vote in the next election.
> enough old / so old / *old enough / too old enough
= 姉は次の選挙で投票できる年れいです。
~ enough は形容詞のうしろ
! 「〜するほど十分に…」は 形容詞＋enough to です。enough は形容詞のうしろに置くので old enough とします。
- enough が形容詞の前にあり、順番が反対になる / so のうしろは that が続き、to とは組み合わせない / 形容詞のうしろに enough を置いた正しい順 / too と enough を重ねて使うことはできない

c@ch-5 This coffee is ___ strong for me to drink.
> so / *too / enough / such
= このコーヒーは濃すぎて私には飲めません。
~ too＋形容詞＋for 人 to
! 「…すぎて人には〜できない」は too＋形容詞＋for 人 to 〜 です。否定の意味は too がふくんでいます。
- うしろに that が続く語で、to とは組み合わせない / 「濃すぎて飲めない」という否定の意味になる / 形容詞の前には置けない語になる / うしろに名詞が必要なので strong だけでは使えない

u@ri-4 We don’t have enough money ___ the trip.
> to / *for / of / with
= 私たちにはその旅行に足りるお金がありません。
~ noun:〜に足りるお金は enough money for
! 「〜に十分な（名詞）」は enough＋名詞＋for 〜 です。うしろに動詞を置くなら to＋原形になります。
- うしろに動詞の原形が必要で、名詞は続けられない / うしろの名詞に「足りる」ことを表す / 「旅行のお金」となり、足りるかを表せない / 「旅行といっしょの」となり、意味が通らない

o@ka-3 The question was too difficult for us to answer.
= その質問は難しすぎて私たちには答えられませんでした。
~ too＋形容詞＋for 人＋to＋原形
! too difficult のうしろに for us、to answer の順に置きます。answer のうしろに it は付けません。

o@se-3 She was kind enough to lend me her notes.
= 彼女は親切にもノートを貸してくれました。
~ kind enough to＋原形
! kind のうしろに enough to を置き、lend のうしろを「人」me、「物」her notes の順にします。

e@ch-6 This box is {light} {enough} {for my little sister} {*carry=>to carry}.
= この箱は妹が運べるほど軽いです。
~ enough for 人のうしろの to
! 「人が〜できるほど」は enough for 人 to＋原形です。carry を to carry に直します。
- enough の前に置く形容詞として正しい / 形容詞のうしろにあり正しい位置になっている / 動作をする人を表して正しい / for 人のうしろなので to carry にする必要がある

e@c5-3 {The jacket} was {too expensive} {for me} {*to buy it=>to buy}, so I looked for another one.
= その上着は高すぎて買えなかったので、別のを探しました。
~ too 〜 to のうしろに it を重ねない
! 買う物は主語の The jacket です。too 〜 to buy のうしろに it を付けると、同じ物が2回になってしまいます。
- 1つに決まった上着を表す主語として正しい / 「高すぎる」を表す語句として正しい / 動作をする人を表して正しい / 主語と同じ物を指す it を取る必要がある

r@cr-4 The box was too heavy for me to lift.
> The box was heavy, but I could lift it. / *The box was so heavy that I couldn’t lift it. / The box was not heavy enough to lift. / I lifted the box because it was heavy.
= その箱は重すぎて私には持ち上げられませんでした。
~ too 〜 to と so 〜 that 〜 couldn’t
! too 〜 for 人 to は「…すぎて人には〜できない」です。so 〜 that I couldn’t とほぼ同じ内容になります。
- 持ち上げられたことになり、内容が反対になる / 重くて持ち上げられなかったので同じ内容になる / 重さが足りないことになり、内容がちがう / 持ち上げたことになり、内容が反対になる

d@se-4 A: Can your son go to the movies by himself? / B: No, ___
> he is old enough to go alone. / he is enough young. / *he is still too young to go alone. / he is so old that he can go.
= A: 息子さんは1人で映画に行けますか。 B: いいえ、1人で行くにはまだ小さすぎます。
~ No のあとは too 〜 to で理由を言う
! No と答えているので、1人では行けない理由が続きます。too young to go は「小さすぎて行けない」です。
- 1人で行ける年れいとなり、No に合わない / enough の位置がちがい、理由にもならない / 小さすぎて行けないとなり、No に合う / 行ける年れいとなり、No に合わない

f@ai-4 The ice is thick enough ___ on. (walk)
> walking / walk / *to walk / walked
= 氷は上を歩けるほど厚いです。
~ enough のうしろの動詞の形
! 形容詞＋enough のうしろは to＋原形です。walk on the ice の the ice が主語に出ているので to walk on と on を残します。
- enough のうしろに ing 形は続かない / enough のうしろに原形はそのまま置けない / enough to で「〜できるほど」という意味になる / enough のうしろに過去形は続かない

# purpose|目的の表現
c@ch-5 I took a taxi ___ be late for the interview.
> in order to not / so as to / not so as to / *so as not to
= 面接に遅れないように、私はタクシーに乗りました。
~ 「〜しないように」は so as not to
! 「〜しないために」は so as not to＋原形です。not は to のすぐ前に置きます。
- not は to のうしろでなく to の前に置く / 「遅れるために」となり、反対の目的になる / not の位置が前すぎて、目的を否定できない / 「遅れないように」と目的を否定している

c@se-2 Speak louder ___ everyone can hear you.
> in order to / *so that / because of / so as
= みんなに聞こえるように、もっと大きな声で話してください。
~ うしろが文なら so that
! うしろに everyone can hear と〈主語＋動詞〉があります。文で目的を表すときは so that 〜 can とします。
- うしろに動詞の原形が必要で、文は続けられない / うしろに文を続けて目的を表している / 原因を表し、うしろには名詞が必要になる / to がなく、うしろに文も続けられない

u@cs-4 He came to Japan for the ___ of studying music.
> reason / *purpose / meaning / goal to
= 彼は音楽を学ぶ目的で日本に来ました。
~ setPhrase:〜する目的では for the purpose of 〜ing
! 「〜する目的で」は for the purpose of 〜ing です。of のうしろなので studying と ing 形になります。
- 「理由」の意味で、for the reason of 〜ing とは言わない / for the purpose of で「〜する目的で」になる / 「意味」の意味で、目的を表せない / to と of が重なり、文がつながらない

o@ka-3 She got up [early in order to see the] sunrise.
= 彼女は日の出を見るために早起きしました。
~ in order to＋原形
! 「〜するために」を in order to でまとめ、うしろに原形 see を置きます。early は got up のすぐあとです。

o@cg-2 I wrote it down so that I wouldn’t forget.
= 忘れないように、私はそれを書きとめました。
~ so that＋主語＋wouldn’t
! 「〜しないように」は so that＋主語＋wouldn’t です。write down の目的語 it は、write と down の間に置きます。

e@c5-3 {We left} {home} {early} {*so that to=>so as to} get good seats.
= よい席を取るために、私たちは早く家を出ました。
~ so that のうしろに to は置けない
! so that のうしろには文が必要です。うしろが get なので so as to（または in order to）に直します。
- 主語と過去の動詞として正しい / 「家を」を表す leave の目的語として正しい / 「早く」を表す副詞として正しい / うしろが原形なので so as to にする必要がある

e@gk-5 He {is saving} {money} {so that} he {*can to buy=>can buy} a car next year.
= 来年車を買えるように、彼はお金をためています。
~ so that の中の can のうしろ
! so that の中は〈主語＋can＋原形〉です。can のうしろに to は付けず can buy とします。
- 今続けている動作を表して正しい / 冠詞の付かない、数えられない名詞として正しい / 目的の文をつなぐ語句として正しい / can のうしろは原形なので can buy にする必要がある

r@cr-4 She spoke slowly so that we could understand her.
> We spoke slowly to understand her. / *She spoke slowly in order to help us understand her. / She spoke so slowly that we got bored. / We could understand her because she was quiet.
= 私たちが理解できるように、彼女はゆっくり話しました。
~ so that 〜 could は目的を表す
! so that 〜 could は「〜できるように」という目的です。理解を助けるためにゆっくり話した、という文が同じ内容です。
- ゆっくり話した人がちがっている / 理解を助けるという目的が同じ内容になる / 退屈したという結果の話で、目的ではない / 静かだったという話で、内容がちがう

d@se-4 A: Why are you taking notes on your phone? / B: ___
> So as I read them on the train. / For I read them on the train. / *So that I can read them on the train. / In order that read them on the train.
= A: どうしてスマートフォンにメモを取っているのですか。 B: 電車の中で読めるようにです。
~ Why に So that で答える
! 目的を文で答えるときは So that＋主語＋can 〜 とします。「電車で読めるように」という目的になります。
- so as のうしろには to＋原形が必要になる / for だけでは目的を文で答えられない / 主語と can を使って、目的を正しく答えている / in order that のうしろに主語が足りない

f@ai-4 We need more volunteers ___ the event a success. (make)
> make / made / making / *to make
= 行事を成功させるために、もっとボランティアが必要です。
~ 目的を表す to＋make A B
! 何のために必要かという目的を表します。文の動詞 need はもうあるので、make は to make にします。
- 文の動詞 need があるので原形は続けられない / 文の動詞 need があるので過去形は続けられない / 「成功させているボランティア」となり目的を表せない / 「成功させるために」という目的を表している

# gerundidiom|動名詞の慣用
c@ch-5 I don’t feel like ___ out tonight because I’m tired.
> to go / go / *going / gone
= 疲れているので、今夜は外出する気がしません。
~ feel like 〜ing の形
! feel like 〜ing で「〜したい気がする」です。like は前置詞なので、うしろは going にします。
- feel like のうしろに to＋原形は置けない / feel like のうしろに原形は置けない / 前置詞 like のうしろなので ing 形になる / feel like のうしろに過去分詞は置けない

c@se-2 The museum is worth ___ even if it rains.
> to visit / *visiting / visited / being visited to
= その美術館は、雨が降っても訪れる価値があります。
~ be worth 〜ing の形
! 「〜する価値がある」は be worth 〜ing です。主語が「される」側でも being visited とはせず visiting とします。
- worth のうしろに to＋原形は置けない / worth 〜ing で「〜する価値がある」になる / worth のうしろに過去分詞は置けない / worth のうしろは受け身にせず、to も要らない

u@ri-4 It is no ___ asking him, because he knows nothing about it.
> useful / *use / help / worth
= 彼はそのことを何も知らないので、彼に聞いてもむだです。
~ setPhrase:〜してもむだだは It is no use 〜ing
! 「〜してもむだだ」は It is no use 〜ing です。use は「役に立つこと」という名詞で、うしろに asking を続けます。
- 形容詞なので no のうしろに置けない / It is no use 〜ing で「〜してもむだだ」になる / no help 〜ing という言い方は使わない / no のうしろに worth は置かない

o@ka-3 I couldn’t help laughing at his funny story.
= 彼のおかしな話に笑わずにはいられませんでした。
~ cannot help 〜ing の形
! couldn’t help 〜ing は「〜せずにはいられなかった」です。laughing at のうしろに his funny story を続けます。

o@se-3 I’m looking forward to meeting your family in person.
= ご家族に直接お会いするのを楽しみにしています。
~ look forward to 〜ing＋in person の形
! forward to の to は前置詞なので meeting を続けます。目的語 your family のうしろに in person「直接」を置きます。

e@c5-3 {She} is {busy} {*to prepare=>preparing} for {the school festival} this week.
= 彼女は今週、文化祭の準備で忙しいです。
~ be busy 〜ing の形
! 「〜するのに忙しい」は be busy 〜ing です。to prepare を preparing に直します。
- 単数の主語として正しく使われている / be busy の形容詞として正しい / busy のうしろなので preparing にする必要がある / 準備する行事を表して正しい

e@ch-6 I {spent} {the whole} {weekend} {*to clean=>cleaning} the house with my family.
= 私は週末ずっと、家族と家の掃除をして過ごしました。
~ spend＋時間＋〜ing
! 「〜して時間を過ごす」は spend＋時間＋〜ing です。to clean ではなく cleaning にします。
- 「過ごした」の過去形として正しい / 「〜全体」を表し、名詞の前に置く語句として正しい / 「週末」を表し、spend の目的語として正しい / spend＋時間のうしろなので cleaning にする必要がある

r@cr-4 On seeing the dog, the child began to cry.
> The child cried before he saw the dog. / The dog began to cry when it saw the child. / The child saw the dog and stopped crying. / *As soon as the child saw the dog, he began to cry.
= 犬を見るとすぐに、その子どもは泣き始めました。
~ On 〜ing は「〜するとすぐに」
! On 〜ing は「〜するとすぐに」の意味です。as soon as を使った文が同じ内容になります。
- 見る前に泣いたことになり、順番が反対になる / 犬が泣いたことになり、内容がちがう / 泣きやんだことになり、内容が反対になる / 見てすぐ泣き始めたので同じ内容になる

d@ri-3 A: ___ / B: Sounds great! I’m hungry, too.
> I have no use eating pizza. / *Do you feel like getting some pizza? / Is pizza busy eating? / I’m used to be hungry.
= A: ピザでも食べたい気分じゃない？ B: いいね。私もおなかがすいているんだ。
~ Do you feel like 〜ing? でさそう
! 答えが「いいね」なので、さそう文が入ります。Do you feel like 〜ing? は「〜したい気分？」とさそう言い方です。
- 形が正しくなく、さそう文にもならない / 気分をたずねてさそい、返事につながる / ピザが忙しいとなり、意味が通らない / be used to のうしろの形が正しくない

f@ai-4 There is no ___ what will happen next. (know)
> know / to know / known / *knowing
= 次に何が起こるかは、だれにも分かりません。
~ There is no 〜ing の形
! There is no 〜ing は「〜することはできない」です。no のうしろを knowing にすると「知ることはできない」となります。
- no のうしろに動詞の原形は置けない / no のうしろに to＋原形は置けない / no のうしろに過去分詞は置けない / There is no 〜ing で「〜できない」という意味になる

# participle|分詞
c@ch-5 The number of people ___ in cities is increasing.
> lived / live / *living / lives
= 都市に住む人の数が増えています。
~ 「〜している人々」は現在分詞
! 文の動詞は is increasing です。people を「住んでいる」と説明するので現在分詞 living を使います。
- 人々が「住まれた」となり、意味が通らない / 文の動詞があるので live は重ねられない / 「住んでいる人々」とうしろから説明している / 文の動詞があるので lives は重ねられない

c@se-2 I’m sorry to have kept you ___ so long.
> wait / *waiting / waited / to wait
= 長い間お待たせしてすみません。
~ keep＋人＋〜ing
! 「人を〜させたままにする」は keep＋人＋〜ing です。you が待っている側なので waiting にします。
- keep 人のうしろに原形は置けない / 「待っている状態」のままにすることを表す / 人が「待たれる」側になり合わない / keep 人のうしろに to＋原形は置けない

u@tk-2 The game was so ___ that no one left early.
> excited / *exciting / excite / excitement
= その試合はとてもわくわくするものだったので、だれも早く帰りませんでした。
~ confusable:物事がわくわくさせるは exciting
! 試合が人を「わくわくさせる」側なので exciting です。わくわくした人の気持ちなら excited を使います。
- わくわくした人の気持ちを表す語になる / 人をわくわくさせる物事を表す語になる / 動詞の原形なので was so のうしろに置けない / 名詞なので so のうしろに置けない

o@ka-3 The man sitting next to me spoke five languages.
= 私のとなりに座っていた男性は5つの言語を話しました。
~ 主語をうしろから説明する現在分詞
! 主語は The man sitting next to me です。このまとまりのうしろに文の動詞 spoke を置きます。

o@se-3 She sat on the bench surrounded by her children.
= 彼女は子どもたちに囲まれてベンチに座っていました。
~ 主語のようすを表す過去分詞
! sat on the bench のうしろに、そのときのようすを surrounded by her children「囲まれて」と続けます。

e@c5-3 The languages {*speaking=>spoken} in {this region} {are} {different from} standard Japanese.
= この地域で話されている言葉は標準語とは異なります。
~ 言語は「話される」側
! 言語は「話される」側なので speaking ではなく過去分詞 spoken で説明します。
- 言語は話される側なので spoken にする必要がある / 場所を表す語句として正しい / 主語 The languages に合う動詞で正しい / 「〜とちがう」を表す形容詞と前置詞として正しい

e@cb-3 There was {nothing} {*leaving=>left} in {the refrigerator} {except} a bottle of milk.
= 冷蔵庫には牛乳1本のほか、何も残っていませんでした。
~ There was＋名詞＋過去分詞
! 食べ物は「残された」側です。There was nothing のうしろは過去分詞 left にします。
- 否定の意味を持つ主語として正しい / 「残された」側なので left にする必要がある / 場所を表す語句として正しい / 「〜を除いて」という前置詞として正しい

r@cr-4 I found the window broken.
> I broke the window. / *I saw that the window was broken. / I found someone breaking the window. / I found the window that I had lost.
= 窓が割れているのに気づきました。
~ find＋物＋過去分詞は「〜されているのに気づく」
! found the window broken は「窓が割られた状態だと気づいた」です。割った人が私だとは言っていません。
- 私が割ったことになり、内容がちがう / 窓が割れていると気づいたので同じ内容になる / 割っている人を見たことになり、内容がちがう / なくした窓を見つけたことになり、意味が通らない

d@cg-3 A: How was the lecture? / B: ___ I almost fell asleep.
> I was very boring. / It was bored. / *It was boring. / I was interested.
= A: 講義はどうでしたか。 B: 退屈でした。もう少しで寝るところでした。
~ boring と bored を会話で使い分ける
! 寝そうになったので、講義は退屈でした。物事が人を退屈させるときは boring を使います。
- 自分が人を退屈させる人だという意味になる / 講義が退屈した気持ちを持つことになり合わない / 講義が退屈な物だったと言っていて、あとに合う / 興味を持ったとなり、寝そうな話に合わない

f@ai-4 He looked ___ when he heard the result. (disappoint)
> disappointing / *disappointed / disappoint / disappoints
= 結果を聞いて、彼はがっかりしたようでした。
~ look のうしろの人の気持ち
! がっかりしたのは人なので過去分詞の disappointed にします。disappointing は人をがっかりさせる物事に使います。
- 彼が人をがっかりさせる物という意味になる / がっかりした人のようすを表している / looked のうしろに動詞の原形は置けない / looked のうしろに s の付いた動詞は置けない

# partconst|分詞構文
c@c5-1 ___ tired, I went to bed earlier than usual.
> Feel / *Feeling / Felt / To feeling
= 疲れを感じたので、いつもより早く寝ました。
~ 理由を表す分詞構文
! 主語 I が「感じる」側なので、現在分詞 Feeling で始めます。Because I felt tired と同じ意味になります。
- 原形で始めると命令文になり、うしろにつながらない / 「疲れを感じたので」と理由を表している / 過去形で文を始めても、うしろにつながらない / to のうしろに ing 形を置く形はここで使えない

c@se-2 ___ what to say, she just smiled.
> Not known / Don’t know / *Not knowing / Knowing not to
= 何と言えばよいか分からず、彼女はただほほえみました。
~ 分詞構文の否定は Not を前に置く
! 分詞構文を否定するときは、分詞のすぐ前に Not を置きます。彼女が「知らない」側なので Not knowing です。
- 彼女が「知られていない」となり、意味が合わない / 命令文の形なので、うしろにつながらない / 分詞の前に Not を置いた正しい否定の形 / not の位置がちがい、what にもつながらない

u@ri-4 ___ speaking, Japanese people read fewer newspapers than before.
> General / In general of / *Generally / Generalize
= 一般的に言えば、日本人は以前ほど新聞を読みません。
~ setPhrase:一般的に言えばは generally speaking
! 「一般的に言えば」は generally speaking という決まった言い方です。speaking を副詞 generally で説明します。
- 形容詞なので speaking を説明できない / in general はこれだけで使い、speaking は続かない / 副詞で、決まった言い方になっている / 動詞なので speaking の前に置けない

o@ch-4 Walking along the beach, I found a beautiful shell.
= 浜辺を歩いていて、私はきれいな貝がらを見つけました。
~ 〜ing のまとまり＋コンマ＋文
! Walking along the beach を先にまとめ、コンマのあとに I found a beautiful shell と文を続けます。

o@se-3 Living near the sea, he often goes fishing.
= 海の近くに住んでいるので、彼はよくつりに行きます。
~ 理由の分詞構文と頻度の副詞
! Living near the sea を理由として先に置きます。often は動詞 goes の前に置き、goes fishing と続けます。

e@c5-3 {*See=>Seen} {from the top} of the hill, the town {looks} {like} a toy.
= 丘の上から見ると、町はおもちゃのように見えます。
~ 主語が「される」側なら過去分詞で始める
! 主語の the town は「見られる」側です。See ではなく過去分詞 Seen で始めます。
- 町は見られる側なので Seen にする必要がある / 見る場所を表す語句として正しい / 単数の主語に合う動詞として正しい / 「〜のように」を表す前置詞として正しい

e@ch-6 {*Hearing not=>Not hearing} {any answer}, I {knocked on} the door {again}.
= 返事が聞こえなかったので、私はもう一度ドアをノックしました。
~ Not は分詞の前に置く
! 分詞構文の否定は not を分詞のすぐ前に置きます。Hearing not を Not hearing に直します。
- not を分詞の前に置く必要がある / 否定のうしろの any として正しい / 「ノックした」の形として正しい / 「もう一度」を表す副詞として正しい

r@cr-4 Being busy, he couldn’t come to the party.
> *He couldn’t come to the party because he was busy. / Although he was busy, he came to the party. / He was busy because he came to the party. / If he is busy, he won’t come to the party.
= 忙しかったので、彼はパーティーに来られませんでした。
~ Being 〜 を because に戻す
! Being busy は「忙しかったので」と理由を表しています。because he was busy と言いかえられます。
- 忙しくて来られなかったので同じ内容になる / 来たことになり、内容が反対になる / 原因と結果が反対になってしまう / これからの条件の話になり、過去の事実とちがう

d@tk-4 A: How did you hurt your leg? / B: ___
> Run down the stairs, I fell. / *I fell while running down the stairs. / My leg was running down. / I hurt it to run tomorrow.
= A: どうして足をけがしたのですか。 B: 階段を走って降りているときに転んだんです。
~ while＋〜ing で時を表す
! while I was running の I was を省くと while running になります。けがをしたときの動作を答えています。
- 原形で始まり、文がつながっていない / 走って降りる間に転んだと、原因を答えている / 足だけが走っていたことになり、意味が通らない / 過去のけがと tomorrow の時が合わない

f@ai-4 ___ in simple English, this book is good for beginners. (write)
> Writing / *Written / Wrote / To writing
= やさしい英語で書かれているので、この本は初心者に向いています。
~ 主語 this book との関係で決める
! 本は「書かれる」側なので、write を過去分詞 Written に変えて文を始めます。
- 本が何かを書いているという意味になってしまう / 「書かれているので」と理由を表している / 過去形で始めても、うしろの文につながらない / to のうしろに ing 形を置く形はここで使えない

# reladv|関係副詞
c@c5-1 This is the village ___ my grandparents live.
> which / *where / when / that is
= ここは祖父母が住んでいる村です。
~ 場所を受けて、うしろが完全な文なら where
! うしろの my grandparents live は足りない物のない文です。「そこに」の意味をふくむ where を選びます。
- うしろに in がないので、which では文がつながらない / 場所を受けて「そこに」の働きをしている / 時を受ける語で、village には使わない / is が余分で、うしろの動詞と重なってしまう

c@se-2 Tell me the reason ___ you changed your mind.
> which / how / where / *why
= 気が変わった理由を教えてください。
~ reason を受ける why
! 先行詞が the reason「理由」で、うしろは足りない物のない文です。理由を受ける関係副詞 why を使います。
- うしろに足りない名詞がないので使えない / the reason のうしろには使わない語になる / 場所を受ける語で、reason には使わない / 理由を受けて、うしろの文をつないでいる

u@ri-4 I still remember the day ___ which we first met.
> in / at / *on / for
= 私たちが初めて会った日を今でも覚えています。
~ preposition:その日には on the day
! 「その日に」は on the day と言います。前置詞＋which で表すときも on を使い、on which は when と同じ働きです。
- in は月や年に使い、day には使わない / at は時刻に使い、day には使わない / on the day の on が which の前に出ている / 「〜の間」の意味で、会った日を表せない

o@ch-4 That is how he became a famous musician.
= そのようにして彼は有名な音楽家になりました。
~ That is how＋主語＋動詞
! That is how 〜 は「そのようにして〜」です。how のうしろを he became と〈主語＋動詞〉の順にします。

o@ka-3 Spring is the season when many people travel abroad.
= 春は多くの人が海外旅行をする季節です。
~ 時の名詞＋when＋文
! 先行詞 the season のすぐうしろに when を置き、many people travel abroad の文を続けます。

e@c5-3 The hotel {*where=>which} we {stayed at} {last summer} {was} built in 1920.
= 去年の夏に私たちが泊まったホテルは1920年に建てられました。
~ うしろに at が残っていれば which
! stayed at の at のうしろに名詞が足りません。where ではなく which（または that）を使います。
- at のうしろが欠けているので which にする必要がある / 「〜に泊まった」の形として正しい / 過去の時を表す語句として正しい / 主語 The hotel に合う受け身の形で正しい

e@gk-5 {Do you know} {*the way how=>how} {she} {solved} the problem?
= 彼女がどうやってその問題を解いたか知っていますか。
~ the way と how は重ねない
! 「〜する方法」は how か the way のどちらか1つで表します。the way how と重ねることはできません。
- 質問の始まりの形として正しい / the way と how のどちらか1つにする必要がある / うしろの文の主語として正しい / 過去の動詞として正しく使われている

r@cr-4 This is the reason why she left the company.
> She left the company to find the reason. / *She left the company because of this. / This happened because she left the company. / She doesn’t know why she left the company.
= これが、彼女が会社をやめた理由です。
~ This is why 〜 は結果を言う文
! This が理由で、「会社をやめた」が結果です。because of this「このために」と言いかえられます。
- 理由を探すためにやめたことになり、内容がちがう / このためにやめたとなり、同じ内容になる / 原因と結果が反対になってしまう / 理由を知らないことになり、内容がちがう

d@se-4 A: Why did you choose this town? / B: ___
> It’s a quiet town which I can relax. / *It’s a place where I can relax. / It’s when I can relax. / It’s how the town is relaxing in.
= A: どうしてこの町を選んだのですか。 B: ゆっくりできる場所だからです。
~ a place where で理由になる場所を言う
! 「ゆっくりできる場所」は a place where I can relax です。うしろが完全な文なので where を使います。
- うしろの文に足りない名詞がなく、which は使えない / 「そこでゆっくりできる場所」と町の説明になる / 時を表していて、町の説明にならない / 形が正しくなく、意味も通らない

f@ai-4 The day will soon come when robots ___ care of old people. (take)
> took / taking / *will take / taken
= ロボットがお年寄りの世話をする日が近く来るでしょう。
~ the day を説明する when の中の時
! この when は the day を説明する関係副詞です。未来のことなので take を will take の形にします。
- これから来る日のことなので過去形は合わない / be動詞がないので when の中の動詞にならない / 「世話をするだろう」という未来を表している / 過去分詞だけでは when の中の動詞にならない

# nonrestrictive|関係代名詞(継続)
c@c5-1 My brother, ___ lives in Canada, is coming home next week.
> that / *who / which / whose
= 兄は、カナダに住んでいるのですが、来週帰ってきます。
~ コンマのあとに that は使わない
! 人について付け足しているので who を使います。コンマのあとの付け足しに that は使えません。
- コンマのうしろの付け足しには使えない / 人について付け足し、lives の主語になる / 物を受ける語で、my brother には使わない / うしろに持ち物を表す名詞が必要になる

c@ch-5 She said she was thirty, ___ was not true.
> that / what / *which / it
= 彼女は30歳だと言いましたが、それは本当ではありませんでした。
~ 前の文の内容を受ける , which
! 「30歳だと言ったこと」という前の内容全体を受けています。コンマのあとで前の内容を受けるのは which です。
- コンマのうしろで前の内容を受けられない / 前に受ける語があるときは使えない / 前の内容全体を受けて、was の主語になる / 2つの文をつなぐ働きがない

u@ri-4 He failed the test, which came ___ a surprise to us.
> to / like of / *as / for
= 彼は試験に落ちましたが、それは私たちにはおどろきでした。
~ setPhrase:おどろきであるは come as a surprise
! 「（人にとって）おどろきである」は come as a surprise to 人 です。as は「〜として」の意味です。
- come to a surprise という言い方は使わない / 前置詞が重なり、文がつながらない / come as a surprise で「おどろきである」になる / come for a surprise という言い方は使わない

o@se-3 We visited Kyoto, which has many old temples.
= 私たちは京都を訪れましたが、そこには多くの古い寺があります。
~ 地名のうしろの , which
! 地名の Kyoto は1つに決まっているので、コンマのあとに which を置いて説明を付け足します。

o@ka-3 I met Mr. Hall, who taught me English before.
= 私はホール先生に会いました。以前英語を教えてくれた先生です。
~ 人名のうしろの , who
! 人の名前のあとにコンマと who を置きます。taught のうしろは「人」me、「物」English の順です。

e@c5-3 This museum, {*that=>which} {was opened} in 1990, {attracts} {many tourists}.
= この美術館は1990年に開館し、多くの観光客を集めています。
~ コンマのあとは that でなく which
! コンマではさんで説明を付け足すとき、that は使えません。物を受けるので which にします。
- コンマのあとの付け足しなので which にする必要がある / 「開かれた」という受け身の形で正しい / 単数の主語に合う動詞で正しい / many のうしろを複数形にしていて正しい

e@ch-6 He {has} {two daughters}, {*which=>who} {both} became doctors.
= 彼には娘が2人いて、2人とも医者になりました。
~ 人を付け足すなら who
! 先行詞 two daughters は人です。コンマのあとで人を受けるときは which ではなく who を使います。
- 主語 He に合う動詞として正しい / 先行詞になる複数の名詞として正しい / 人を受けるので who にする必要がある / 「2人とも」を表す語として正しい

r@cr-4 He has a son, who is a pilot.
> He has several sons, and one of them is a pilot. / *He has only one son, and the son is a pilot. / He is a pilot and has a son. / He wants his son to be a pilot.
= 彼には息子が1人いて、パイロットをしています。
~ コンマがあると息子は1人だけ
! コンマのある文は「息子が1人いて、その人は〜」と付け足す言い方です。息子は1人だけだと分かります。
- コンマがないときに考えられる内容になる / 息子は1人で、パイロットなので同じ内容になる / 父がパイロットになってしまい、内容がちがう / 父の願いの話になり、内容がちがう

d@cb-1 A: How was your trip? / B: Great! We stayed at Hotel Sunrise, ___
> that has a big pool. / where has a big pool. / *which has a big pool. / who has a big pool.
= A: 旅行はどうでしたか。 B: 最高でした。ホテル・サンライズに泊まったのですが、大きなプールがあるんです。
~ ホテルの名前のあとの付け足し
! 名前のあとのコンマなので付け足しの関係代名詞です。has の主語になり、物を受ける which が合います。
- コンマのうしろの付け足しには使えない / has の主語が足りないので where は使えない / ホテルを受けて、has の主語になる / 人を受ける語で、ホテルには使わない

f@ai-4 Mt. Fuji, which ___ 3,776 meters high, is covered with snow in winter. (be)
> are / *is / being / to be
= 富士山は、高さ3,776メートルで、冬は雪におおわれています。
~ which のうしろの動詞は先行詞に合わせる
! which は Mt. Fuji を受けているので3人称単数です。高さは変わらない事実なので現在形の is にします。
- 直前の数ではなく、富士山に合わせる必要がある / 1つの山を受ける現在形として正しい / which のうしろには文の動詞が必要になる / which のうしろに to＋原形は置けない

# what|関係代名詞 what
c@c5-1 ___ she told us about her childhood moved everyone.
> That / Which / *What / It
= 彼女が子どものころについて話したことは、みんなを感動させました。
~ 「〜すること・もの」は what
! told us のうしろに「何を」が足りず、前に先行詞もありません。「彼女が話したこと」とまとめる What を使います。
- うしろの文に足りない物があるので使えない / 前に先行詞がないので使えない / 先行詞なしで「〜すること」を表す / 2つの動詞をつなぐ働きがない

c@se-2 This is exactly ___ I wanted for my birthday.
> that / which / *what / whose
= これはまさに、私が誕生日にほしかった物です。
~ is のうしろで「〜する物」を表す what
! This is のうしろに先行詞の名詞がありません。「私がほしかった物」を1つにまとめる what が必要です。
- 前に先行詞がないので、「〜する物」を表せない / 前に先行詞がないので使えない / 先行詞をふくみ「ほしかった物」になる / うしろに持ち物を表す名詞が必要になる

u@ri-4 Reading is to the mind ___ exercise is to the body.
> that / as if / *what / which
= 読書と心の関係は、運動と体の関係と同じです。
~ setPhrase:AとBの関係はCとDの関係と同じはA is to B what C is to D
! A is to B what C is to D は「AとBの関係はCとDの関係と同じだ」という決まった形です。
- この決まった形では使わない語になる / 「まるで〜のように」の意味で、この形を作れない / 2つの関係が同じことを表す決まった形になる / 前に先行詞がないので使えない

o@ch-4 What is important is to keep trying every day.
= 大切なことは、毎日挑戦し続けることです。
~ What＋is＋形容詞が主語になる文
! What is important「大切なこと」が主語です。そのうしろに文の動詞 is を置き、to keep trying と続けます。

o@se-3 I can’t believe what you have just told me.
= あなたがたった今言ったことが信じられません。
~ believe＋what＋主語＋動詞
! 「あなたが言ったこと」は what you have told me です。just は have と told の間に置きます。

e@c5-3 {I couldn’t} understand {*that=>what} the speaker {was talking} {about}.
= 私は話し手が何について話しているのか理解できませんでした。
~ about のうしろが欠けていれば what
! about のうしろに名詞が足りません。that ではなく「〜すること」を表す what を使います。
- 「理解できなかった」を表す形として正しい / about のうしろが欠けているので what にする必要がある / 過去に続いていた動作として正しい / 「〜について」を表す前置詞として正しい

e@cb-3 {*The thing what=>What} {I like best} about this city {is} {its} beautiful parks.
= この市で私がいちばん好きなのは美しい公園です。
~ what に先行詞は付けない
! what は「〜する物」と先行詞をふくんでいます。The thing what と重ねず、What だけにします。
- 先行詞をふくむ What だけにする必要がある / 「いちばん好きな」を表す語順で正しい / 「〜な物」という主語に合う動詞で正しい / this city を受ける「その」として正しい

r@cr-4 She is not what she used to be.
> She is the same as before. / She doesn’t know who she was. / She is not used to being herself. / *She has changed from what she was in the past.
= 彼女は昔の彼女ではありません。
~ what S used to be は「昔の姿」
! what she used to be は「昔の彼女」です。昔の彼女ではないので、変わったという内容になります。
- 昔と同じことになり、内容が反対になる / 自分がだれだったか知らないとなり、内容がちがう / 慣れていないという話になり、内容がちがう / 昔とは変わったとなり、同じ内容になる

d@se-4 A: I’m going to study abroad next year. / B: Wow! ___
> That is why you wanted it. / *That’s what you have always wanted to do. / It is which you wanted. / What do you want it?
= A: 来年留学するんです。 B: わあ。ずっとしたかったことですね。
~ That’s what で相手の話を受ける
! That は留学を指します。「あなたがずっとしたかったこと」は what you have always wanted to do です。
- 「だから欲しかったのだ」となり、流れに合わない / 留学がずっとしたかったことだと受けている / 前に先行詞がないので which は使えない / 疑問文の形が正しくなく、返事にならない

f@ai-4 What made me happy ___ the letter from my old friend. (be)
> were / being / to be / *was
= 私をうれしくさせたのは、昔の友だちからの手紙でした。
~ what のまとまりが主語なら単数
! What made me happy が1つの主語で、単数として考えます。made と時をそろえて was にします。
- what のまとまりは単数なので were は合わない / 文の動詞が必要なので ing 形は使えない / 文の動詞が必要なので to＋原形は使えない / 単数の主語に合い、過去の時にもそろう

# preprel|前置詞+関係代名詞
c@c5-1 The chair ___ he is sitting is very old.
> which / that / *on which / in that
= 彼が座っているいすはとても古いです。
~ sit on を on which に変える
! 「いすに座る」は sit on the chair です。うしろに on が残っていないので、on which と前に出した形にします。
- うしろに on がないので、which だけではつながらない / うしろに on がないので、that だけではつながらない / sit on の on を関係代名詞の前に出している / 前置詞のうしろに関係代名詞の that は置けない

c@ch-5 The people with ___ I work are very friendly.
> who / *whom / that / which
= 私がいっしょに働いている人たちはとても親しみやすいです。
~ 前置詞のうしろで人を受ける whom
! 先行詞は The people で人です。前置詞 with のすぐうしろに置くときは whom を使います。
- 前置詞のすぐうしろには置かない形になる / 前置詞のうしろで人を受ける形になる / 前置詞のうしろに関係代名詞の that は置けない / 物を受ける語で、people には使わない

u@ri-4 The topic ___ which we are interested is space travel.
> at / for / on / *in
= 私たちが興味を持っている話題は宇宙旅行です。
~ adjPrep:〜に興味があるは be interested in
! もとの形は be interested in the topic です。in を which の前に出すので in which とします。
- interested と組み合わせる前置詞ではない / interested のうしろに for は使わない / interested のうしろに on は使わない / be interested in の in が前に出ている

o@ka-3 This is [the house in which the author] was born.
= これはその作家が生まれた家です。
~ 場所の名詞＋in which＋文
! 「その家で生まれた」は was born in the house です。in which を the house のすぐうしろに置きます。

o@cg-2 The girl I was talking to is my cousin.
= 私が話していた女の子は私のいとこです。
~ 前置詞をうしろに残す言い方
! 関係代名詞を省くと、前置詞はうしろに残ります。The girl I was talking to までが主語のまとまりです。

e@c5-3 {The company} {*for that=>for which} my father {works} {makes} parts for airplanes.
= 父が働いている会社は飛行機の部品を作っています。
~ 前置詞＋that は使えない
! 前置詞のうしろに関係代名詞の that は置けません。物を受けるので for which に直します。
- 主語の中心になる名詞として正しい / 前置詞のうしろなので for which にする必要がある / 主語 my father に合う動詞で正しい / 主語 The company に合う動詞で正しい

e@gk-5 This is {the key} {*which=>with which} he {opened} {the old box}.
= これは彼がその古い箱を開けたかぎです。
~ 道具を表す with を落とさない
! 「かぎを使って開けた」は opened the box with the key です。with が抜けているので with which とします。
- 先行詞になる名詞として正しい / 道具を表す with を補う必要がある / 過去の動作を表す動詞として正しい / 開けた物を表す語句として正しい

r@cr-4 This is the book about which everyone is talking.
> Everyone has written about this book. / This book tells us about everyone. / *Everyone is talking about this book. / No one is talking about this book.
= これは、みんなが話題にしている本です。
~ about which をもとの文に戻す
! about which の which は the book です。Everyone is talking about the book と戻して考えます。
- 書いたことになり、内容がちがう / 本がみんなについて書いていることになってしまう / みんながこの本を話題にしているので同じ内容になる / だれも話していないことになり、反対になる

d@ka-2 A: Who is that woman? / B: ___
> She’s the teacher whom I learned math. / *She’s the teacher from whom I learned math. / She’s the teacher from who learned math. / She’s the teacher which I learned math from.
= A: あの女の人はだれですか。 B: 私が数学を習った先生です。
~ learn 〜 from 人を from whom にする
! 「先生から数学を習った」は learned math from the teacher です。from を whom の前に置きます。
- from が抜けていて、文がつながらない / from the teacher の from を前に出した正しい形 / 主語が足りず、who も from のうしろに置けない / which は物を受ける語で、先生には使わない

f@ai-4 The speed at which he ___ surprised us all. (run)
> running / *ran / run to / to run
= 彼が走る速さは、私たち全員をおどろかせました。
~ at which の中の動詞の時
! at which he 〜 の部分には動詞が必要です。文の動詞 surprised が過去なので、run を ran にします。
- be動詞がないので at which の中の動詞にならない / 過去の surprised と時がそろっている / 主語が he で過去の話なので合わず、to も余分になる / to のついた形だけでは、at which の中の動詞にならない

# indirect|間接疑問
c@c5-1 I’m not sure ___ he will accept our invitation.
> that he / *whether / what / which
= 彼が私たちの招待を受けてくれるかどうか分かりません。
~ 「〜かどうか」は whether
! 「はい」か「いいえ」か分からないことを言うので whether を使います。うしろの文に足りない物はありません。
- 主語の he が2つ重なってしまう / 「〜かどうか」と、決まっていないことを表す / うしろの文に足りない物がないので使えない / 選ぶ物がないので「どちら」は合わない

c@se-2 Could you tell me how much ___?
> does this ticket cost / costs this ticket / *this ticket costs / this ticket does cost
= この切符がいくらか教えていただけますか。
~ how much のうしろを主語＋動詞にする
! 文の中に入った疑問文なので、how much のうしろは this ticket costs の順です。
- ふつうの疑問文の順のままになっている / 動詞が主語より前に来てしまっている / 主語＋動詞の正しい順になっている / 強める必要のない文なので does は使わない

u@ri-4 I wonder ___ it takes so long to repair a phone.
> what for / *why / how come to / what
= スマートフォンの修理に、なぜそんなに時間がかかるのだろうと思います。
~ confusable:理由を思いめぐらすときは wonder why
! wonder why 〜 は「なぜ〜なのだろうと思う」です。うしろは it takes と〈主語＋動詞〉の順になっています。
- うしろに文を続けて理由を言うときには使わない / 理由を「なぜだろう」と思うことを表す / to が余分で、うしろの it につながらない / うしろの文に足りない物がないので使えない

o@ch-4 Nobody knows who will be the next leader.
= 次の指導者がだれになるか、だれも知りません。
~ 疑問詞が主語の間接疑問
! who が主語なので、うしろはそのまま will be と動詞を続けます。Nobody が主語なので文は否定の意味です。

o@ka-3 I asked him if he had finished his homework.
= 私は彼に宿題を終えたかどうかたずねました。
~ ask 人 if＋主語＋動詞
! 「〜かどうかたずねる」は ask 人 if です。たずねる前に終えたかどうかなので had finished とします。

e@c5-3 {I don’t} {remember} {where} {*did I put=>I put} my glasses.
= めがねをどこに置いたか覚えていません。
~ 間接疑問の中で did を使わない
! 文の中の疑問文は〈主語＋動詞〉の順です。did I put を I put に直します。put は過去形も同じ形です。
- 主語 I に合う否定の形として正しい / don’t のうしろの原形として正しい / 場所を表す疑問詞として正しい / 主語＋動詞の順の I put にする必要がある

e@ch-6 {Please let me} know {*that=>whether} {you can} come {or not} by Friday.
= 来られるかどうか、金曜日までに知らせてください。
~ or not と組むのは whether
! うしろに or not があるので「〜かどうか」です。that ではなく whether を使います。
- 「〜させてください」の形として正しい / or not と組むので whether にする必要がある / 主語と助動詞の順で正しい / 「〜かどうか」の後半として正しい

r@cr-4 I have no idea when the shop opens.
> *I don’t know the opening time of the shop. / I know when the shop opens. / I have no time to go to the shop. / I don’t think the shop will open.
= その店がいつ開くのか、まったく分かりません。
~ have no idea＋疑問詞の文を言いかえる
! have no idea は「まったく分からない」です。when the shop opens は「開店の時間」と言いかえられます。
- 開店時間を知らないので、同じ内容になる / 知っていることになり、内容が反対になる / 行く時間がないとなり、内容がちがう / 開かないと思うことになり、内容がちがう

d@se-4 A: Do you know ___? / B: I think it’s in Building C.
> where is the student center / *where the student center is / where does the student center / the student center where is
= A: 学生センターがどこにあるか知っていますか。 B: C棟にあると思います。
~ Do you know のうしろの順
! Do you know がもう疑問文の形なので、where のうしろは the student center is と〈主語＋動詞〉にします。
- ふつうの疑問文の順のままになっている / 主語＋動詞の順で、答えの場所にも合う / does が残り、動詞も足りない / 疑問詞が前になく、文がつながらない

f@ai-4 No one could explain how the accident ___. (happen)
> happening / was happened / *had happened / to happen
= その事故がどのように起きたのか、だれも説明できませんでした。
~ 間接疑問の中の時と自動詞
! 説明するより前に事故が起きたので had happened とします。happen は「起こる」で、受け身にはしません。
- be動詞がないので how の中の動詞にならない / happen は受け身の形にしない動詞になる / 説明より前に起きたことを表している / 主語のうしろに to＋原形は続けられない

# subjunctive|仮定法(基礎)
c@tk-2 If I knew the answer, I ___ you.
> will tell / tell / *would tell / told
= もし答えを知っていれば、あなたに教えるのに。
~ If＋過去形なら主節は would
! If の中が knew と過去形で、今は知らないという仮定です。うしろの文は would＋原形にするので would tell です。
- If の中が過去形なので will は合わない / 事実とちがう仮定の結果を表せない / 「教えるのに」という仮定の結果を表している / would がないと「〜するのに」の意味にならない

c@ch-5 It’s high time you ___ to bed. It’s almost midnight.
> go / will go / *went / gone
= もう寝る時間ですよ。もうすぐ真夜中です。
~ It’s high time＋過去形
! It’s high time のうしろの文は過去形の went にします。まだ寝ていないという、今とちがう状態を表します。
- high time のうしろの文は現在形にしない / high time のうしろの文に will は使わない / まだしていないことを過去形で表している / 過去分詞だけでは文の動詞にならない

u@ri-4 If I were in your ___, I would accept the offer.
> foot / position to / *shoes / hand of
= もし私があなたの立場なら、その申し出を受けるでしょう。
~ setPhrase:あなたの立場ならは in your shoes
! 「あなたの立場なら」は if I were in your shoes と言います。相手のくつをはくという発想の言い方です。
- in your foot という言い方は使わない / to が余分で、文がつながらない / in your shoes で「あなたの立場で」になる / of が余分で、文がつながらない

o@se-3 What would you do if you lost your passport?
= もしパスポートをなくしたら、あなたはどうしますか。
~ What would you do if＋過去形
! 起こりそうにないことを仮定するので would you do とします。if のうしろは you lost と過去形にします。

o@ch-4 If it were not raining, we could play outside.
= もし雨が降っていなければ、外で遊べるのに。
~ If it were not 〜ing の並び
! 今は雨が降っているので、事実とちがう仮定です。it were not raining の順にし、うしろは could play とします。

e@c5-3 If {I had} {more time}, I {*will=>would} travel {around the world}.
= もしもっと時間があれば、世界中を旅するのに。
~ If I had のうしろに will は合わない
! If の中が had と過去形で、事実とちがう仮定です。うしろの will は would にします。
- 今の事実とちがう仮定なので過去形で正しい / 「もっと多くの時間」を表して正しい / 仮定法のうしろなので would にする必要がある / 「世界中を」を表す語句として正しい

e@gk-5 I {wish} I {*can=>could} {play} the piano {as well as} you.
= あなたと同じくらい上手にピアノがひけたらなあ。
~ I wish のうしろに can は合わない
! I wish のうしろは、今の事実とちがう願いなので過去形にします。can を could に直します。
- 今の願いを表す現在形として正しい / 今できないことの願いなので could にする必要がある / 助動詞のうしろの原形として正しい / 「〜と同じくらい上手に」の形で正しい

r@cr-4 If I had a car, I could drive you home.
> I have a car, so I can drive you home. / I had a car, so I drove you home. / I will buy a car to drive you home. / *I don’t have a car, so I can’t drive you home.
= もし車を持っていれば、あなたを家まで送れるのに。
~ 仮定法を事実の文に戻す
! 仮定法過去は今の事実と反対のことを言います。事実は「車がないので、送れない」です。
- 車を持っていることになり、事実と反対になる / 過去の事実の話になり、内容がちがう / これから買う話になり、内容がちがう / 仮定と反対の今の事実を正しく表している

d@c5-2 A: What would you do if you won a million yen? / B: ___
> I won it yesterday. / I will be a million yen. / *I would go on a trip abroad. / I did a lot of shopping there.
= A: 100万円当たったらどうしますか。 B: 海外旅行に行くでしょう。
~ would の質問には would で答える
! 仮の話をたずねているので、答えも would を使って「〜するでしょう」と仮の話で答えます。
- 本当に当たった話になり、仮の話に合わない / 自分が100万円になるとなり、意味が通らない / 仮の話として、することを would で答えている / 過去にした買い物の話で、仮の話に合わない

f@ai-4 If she ___ here with us now, she would be happy too. (be)
> is / will be / *were / being
= もし彼女が今ここにいっしょにいたら、彼女も喜ぶでしょうに。
~ If の中の be を would に合わせる
! うしろが would be なので仮定法です。彼女は今ここにいないので、事実とちがう仮定として were にします。
- うしろの would と合わず、事実とちがう仮定にならない / If の中に will は使わない / 今の事実とちがう仮定を表す be動詞の形 / 文の動詞が必要なので ing 形は使えない

# comparison|比較応用
c@c5-1 ___ you climb, the colder it becomes.
> Higher / The highest / *The higher / As high as
= 高く登れば登るほど、寒くなります。
~ the 比較級, the 比較級
! うしろが the colder なので、前も The higher と〈the＋比較級〉でそろえます。「〜すればするほど…」という形です。
- the がないので、うしろの the colder とそろわない / 最上級なので、うしろの比較級とそろわない / うしろと同じ〈the＋比較級〉でそろっている / as 〜 as のうしろに文が続き、形がそろわない

c@se-2 This smartphone is ___ better than my old one.
> very / more / *far / so
= このスマートフォンは前のよりはるかによいです。
~ 比較級を強める far
! better は比較級です。比較級を「はるかに」と強めるのは far や much で、very は使えません。
- もとの形を強める語で、比較級の前には使わない / better がもう比較級なので more は重ねない / 比較級を「はるかに」と強めている / もとの形を強める語なので、better の前に使わない

u@ri-4 He is senior ___ me by two years.
> than / *to / from / of
= 彼は私より2歳年上です。
~ adjPrep:〜より年上は senior to
! senior「年上の」は than ではなく to で比べます。superior や junior も同じように to を使います。
- senior は比べる相手を than では表さない / senior to で「〜より年上の」になる / 比べる相手を from では表さない / 比べる相手を of では表さない

o@ch-4 The more you practice, the better you will play.
= 練習すればするほど、上手に演奏できるようになります。
~ The more＋主語＋動詞の並び
! The more のうしろも the better のうしろも、〈主語＋動詞〉の順です。2つのまとまりをコンマでつなぎます。

o@ka-3 This is the cheaper of the two cameras.
= これは2つのカメラのうちの安いほうです。
~ 2つのうちの〜なほうは the 比較級
! 2つの中で「より〜なほう」は the＋比較級＋of the two です。最上級ではなく the cheaper とします。

e@c5-3 {The climate} of Hokkaido is {cooler than} {*Tokyo=>that of Tokyo} {in summer}.
= 夏の北海道の気候は東京の気候より涼しいです。
~ 比べる物をそろえる that of
! 比べているのは「気候」と「気候」です。Tokyo だけでは都市になるので that of Tokyo とします。
- 主語の中心になる単数の名詞で正しい / 比較級と than の形として正しい / 気候どうしを比べるので that of を補う必要がある / 季節を表す語句として正しい

e@gk-5 {It is} getting {*cold and cold=>colder and colder} {as} winter {approaches}.
= 冬が近づくにつれて、だんだん寒くなっています。
~ 「だんだん〜」は比較級 and 比較級
! 「だんだん〜になる」は比較級をくり返して colder and colder とします。もとの形をくり返すのは誤りです。
- 天気を表す主語と動詞として正しい / 比較級をくり返す形にする必要がある / 「〜につれて」を表す接続詞で正しい / 主語 winter に合う動詞で正しい

r@cr-4 No other student in the class runs as fast as Mika.
> Mika runs slower than some students. / *Mika runs the fastest in the class. / Mika doesn’t run in the class. / All the students run as fast as Mika.
= クラスのほかのどの生徒も、ミカほど速く走りません。
~ No other 〜 as … as は最上級の意味
! 「ほかのだれもミカほど速くない」は「ミカがいちばん速い」という意味です。最上級で言いかえられます。
- ミカより速い人がいることになり、内容がちがう / ミカがいちばん速いので同じ内容になる / ミカが走らないことになり、内容がちがう / 全員が同じ速さになり、内容がちがう

d@se-4 A: Which bag should I buy, the red one or the blue one? / B: ___ It has more pockets.
> The bluest one of all. / The red one is as good. / *The blue one looks more useful. / I like bags very much.
= A: 赤いかばんと青いかばん、どちらを買うべきかな。 B: 青いほうが便利そうだよ。ポケットが多いから。
~ 2つから比較級で選んで答える
! ポケットが多いという理由が続くので、「より便利そうだ」と比較級で1つを選んだ答えが合います。
- 最上級で、2つから選ぶ答えに合わない / 同じくらいよいと言うだけで、理由とつながらない / 2つのうち便利そうな方を選び、理由にも合う / かばんが好きという話で、選んでいない

f@ai-4 This is the ___ earthquake that has ever hit this area. (bad)
> worse / baddest / *worst / badly
= これは今までにこの地域をおそった最もひどい地震です。
~ bad の最上級と that has ever
! the があり、うしろに that has ever「今までに」が続くので最上級です。bad は bad – worse – worst と変わります。
- 比較級なので「今までで最も」を表せない / bad に est を付けた形はこの意味で使わない / the と ever に合う正しい最上級 / 副詞なので earthquake を説明できない

# conj|接続詞
c@c5-1 I won’t go to the party ___ you come with me.
> if / *unless / because / until then
= あなたがいっしょに来ないなら、私はパーティーに行きません。
~ 「〜しないなら」は unless
! 「あなたが来る場合を除いて行かない」という意味です。unless は「〜しない限り」と否定の意味をふくみます。
- 「来るなら行かない」となり、反対の意味になる / 「〜しない限り」と否定の条件を表している / 「来るから行かない」となり、内容が合わない / 接続詞ではないので、うしろに文を続けられない

c@se-2 ___ you have finished the test, you may leave the room.
> Unless / Although / *Once / While that
= テストが終わったら、部屋を出てもかまいません。
~ 「いったん〜したら」の once
! once は接続詞として使うと「いったん〜したら」という意味です。終えたあとに出てよいという流れに合います。
- 「終えなければ出てよい」となり、内容が合わない / 「終えたけれども」となり、流れに合わない / 「いったん〜したら」と、出てよい時を表す / while のうしろに that は付けない

u@ri-4 Take a map with you in ___ you get lost.
> chance / *case / time / order
= 道に迷うといけないから、地図を持って行きなさい。
~ setPhrase:〜するといけないからは in case
! 「〜するといけないから・〜する場合に備えて」は in case＋文です。うしろは現在形で you get lost とします。
- in chance という言い方は使わない / in case で「〜する場合に備えて」になる / in time は「間に合って」で、文を続けられない / in order のうしろには to か that が必要になる

o@ch-4 You can stay here as long as you like.
= 好きなだけここにいていいですよ。
~ as long as＋主語＋動詞
! as long as you like は「あなたが好きなだけ長く」です。stay here のうしろにこのまとまりを続けます。

o@se-3 By the time we arrived, dinner was already over.
= 私たちが着くころには、夕食はもう終わっていました。
~ By the time＋文＋コンマ＋文
! By the time のうしろに we arrived と文を置き、コンマのあとに dinner was already over を続けます。

e@c5-3 {*Despite=>Though} {he was} {very tired}, he kept {working} until midnight.
= とても疲れていましたが、彼は真夜中まで働き続けました。
~ うしろが文なら despite は使えない
! he was very tired と文が続いています。Despite は前置詞なので使えず、接続詞の Though にします。
- うしろが文なので Though にする必要がある / うしろに続く文の主語と動詞で正しい / 疲れた人の状態を表して正しい / keep のうしろの ing 形として正しい

e@ch-6 I’ll {call you} {as soon as} I {*will get=>get} {to} the hotel.
= ホテルに着いたらすぐに電話します。
~ as soon as の中に will を入れない
! 時を表す as soon as の中では、未来のことでも現在形にします。will get を get に直します。
- 「あなたに電話する」の形として正しい / 「〜したらすぐに」の形として正しい / 時を表すまとまりなので get にする必要がある / 「〜に着く」の get to として正しい

r@cr-4 You can borrow this book as long as you return it by Monday.
> You must return the book before you borrow it. / You can keep the book for a long time. / *You can borrow this book if you return it by Monday. / You can’t borrow this book on Monday.
= 月曜日までに返すなら、この本を借りてもいいです。
~ as long as は条件も表す
! ここの as long as は長さではなく「〜する限りは・〜さえすれば」という条件です。if で言いかえられます。
- 借りる前に返すとなり、意味が通らない / 長く借りられることになり、内容がちがう / 返すという条件を if で表し、同じ内容になる / 月曜日に借りられないとなり、内容がちがう

d@cg-3 A: Can I use your computer? / B: Sure, ___
> unless you are careful. / although you are careful. / because you broke it. / *as long as you are careful with it.
= A: コンピューターを使ってもいいですか。 B: いいですよ、大切に使ってくれるなら。
~ 許可に条件を付ける as long as
! Sure と許可したあとに条件を付けています。「大切に使う限りは」という as long as が合います。
- 「注意しないなら」よいことになり、合わない / 「注意するけれども」となり、流れに合わない / 「こわしたから」よいことになり、合わない / 大切に使うなら、と許可に条件を付けている

f@ai-4 We will have dinner after everyone ___ home. (come)
> will come / coming / came / *comes
= みんなが帰ってきてから夕食にします。
~ after の中で everyone に合わせる
! 時を表す after の中は未来でも現在形です。everyone は単数として考えるので comes とします。
- 時を表すまとまりの中では will を使わない / be動詞がないので文の動詞にならない / これからのことなので過去形は合わない / 単数扱いの everyone に合う現在形になる

# correlative|相関接続詞
c@c5-1 I like ___ coffee nor tea.
> both / either / *neither / not
= 私はコーヒーも紅茶も好きではありません。
~ nor と組むのは neither
! うしろに nor があるので neither A nor B「AもBも〜ない」とします。動詞は否定にしません。
- both は and と組み合わせて使う / either は or と組み合わせて使う / nor と組んで「どちらも〜ない」になる / nor とは組まず、名詞の前にも置けない

c@ch-5 Not only the students but also the teacher ___ excited.
> were / are / *was / be
= 生徒たちだけでなく先生もわくわくしていました。
~ not only A but also B は B に合わせる
! 主語が not only A but also B のとき、動詞は B に合わせます。the teacher は単数なので was とします。
- 前の the students に合わせてしまっている / 前の the students に合わせてしまっている形 / B にあたる the teacher に合っている / 主語に合わせて形を変える必要がある

u@se-2 ___ you or your brother has to go shopping.
> Both / Neither / Each / *Either
= あなたか弟さんのどちらかが買い物に行かなければなりません。
~ confusable:AかBのどちらかは either A or B
! or と組んで「どちらか一方」を表すのは either です。動詞は近い方の your brother に合わせて has になっています。
- and と組む語で、or とは組み合わせない / nor と組む語で、or とは組み合わせない / 「それぞれ」の意味で、or とは組み合わせない / or と組んで「どちらか一方」を表している

o@ka-3 She can speak not only English but also Chinese.
= 彼女は英語だけでなく中国語も話せます。
~ not only A but also B の並び
! speak のうしろに not only English、but also Chinese の順に置きます。言語どうしで形をそろえます。

o@se-3 This book is both interesting and easy to read.
& book is both easy to read and interesting
= この本はおもしろくて、しかも読みやすいです。
~ both＋形容詞＋and＋形容詞
! both A and B の A と B に形容詞をそろえて置きます。easy のうしろに to read を続けます。

e@c5-3 {Neither} {my father} {nor} my mother {*drink=>drinks} coffee at night.
= 父も母も夜はコーヒーを飲みません。
~ neither A nor B も B に合わせる
! neither A nor B が主語のとき、動詞は近い B に合わせます。my mother は単数なので drinks です。
- nor と組む語として正しい / 「父」を表す1つ目の主語として正しい / neither と組む語として正しい / my mother に合わせて drinks にする必要がある

e@cb-3 He is {interested} not only {in reading} books {but also} {*write=>in writing} them.
= 彼は本を読むことだけでなく、書くことにも興味があります。
~ A と B の形をそろえる
! not only のうしろが in reading なので、but also のうしろも in writing と同じ形にそろえます。
- 人の気持ちを表す語として正しい / interested に続く in＋ing 形で正しい / not only と組む語句として正しい / 前の in reading とそろえて in writing にする必要がある

r@cr-4 She is not a singer but an actor.
> She is both a singer and an actor. / *She is an actor, not a singer. / She is neither a singer nor an actor. / She is a singer rather than an actor.
= 彼女は歌手ではなく俳優です。
~ not A but B は B だけを認める
! not A but B は「AではなくB」です。俳優で、歌手ではないという内容の文を選びます。
- 両方だということになり、内容がちがう / 俳優で、歌手ではないので同じ内容になる / どちらでもないことになり、内容がちがう / 歌手のほうだとなり、内容が反対になる

d@ri-3 A: Would you like tea or coffee? / B: ___ I’ll just have water.
> Both, please. / Either one is fine, thanks. / *Neither, thank you. / Yes, please.
= A: 紅茶とコーヒー、どちらがいいですか。 B: どちらも結構です。水だけいただきます。
~ 2つとも断る Neither
! 水だけでよいと言っているので、2つとも断っています。「どちらも〜ない」は Neither です。
- 両方ほしいことになり、水だけの話に合わない / どちらでもよいことになり、水だけの話に合わない / 2つとも断っていて、水だけの話に合う / どちらか選ぶ質問に Yes では答えない

f@ai-4 Both Ken and his sister ___ in the school band now. (be)
> is / was / being / *are
= ケンも妹も、今学校のバンドに入っています。
~ both A and B は複数
! both A and B は2人を合わせるので複数です。近い his sister に合わせず、are にします。
- 近い his sister だけに合わせてしまっている / 単数の過去形で、now にも合わない / 文の動詞が必要なので ing 形は使えない / 2人を合わせた複数の主語に合っている

# suchthat|so/such...that
c@c5-1 It was ___ a difficult question that no one could answer it.
> so / very / *such / too
= とても難しい質問だったので、だれも答えられませんでした。
~ a＋形容詞＋名詞の前は such
! うしろが a difficult question と名詞のまとまりです。that と組んで名詞の前に置くのは such です。
- a の前には置けず、so difficult a question の順になる / that と組んで結果を表すことはできない / 名詞のまとまりの前に置いて that と組む / 「〜すぎる」の意味で、that とは組まない

c@ch-5 The box was ___ heavy that two men couldn’t move it.
> such / *so / very / enough
= その箱はとても重くて、男の人2人でも動かせませんでした。
~ 形容詞だけの前は so
! うしろは heavy という形容詞だけで、名詞がありません。so＋形容詞＋that で「とても〜なので…」となります。
- うしろに名詞が必要なので、heavy だけでは使えない / 形容詞だけの前に置いて that と組む / that と組んで結果を表すことはできない / 形容詞のうしろに置く語で、that とも組まない

u@ri-4 The noise was such that I couldn’t ___ on my work.
> look / *concentrate / keep / take
= その騒音はひどくて、仕事に集中できませんでした。
~ phrasal:〜に集中するは concentrate on
! 「〜に集中する」は concentrate on 〜 です。The noise was such that は「騒音がひどくて…」という意味です。
- look on は「傍観する」などで、集中する意味ではない / concentrate on で「〜に集中する」になる / keep on は「〜し続ける」で、うしろは ing 形になる / take on は「引き受ける」で、騒音の話に合わない

o@se-3 It was [such a lovely day that we] walked home.
= とても気持ちのよい日だったので、私たちは歩いて帰りました。
~ 天気の it was such a 〜 that の並び
! such のうしろは a lovely day の順です。そのあとに that we walked home と結果を続けます。

o@ch-4 There were so many people that I couldn’t move.
= とても人が多くて、私は動けませんでした。
~ so many＋複数名詞＋that
! many や few の前には such ではなく so を置きます。so many people that の順で結果につなぎます。

e@c5-3 They are {*so=>such} {good players} {that} they {may win} the championship.
= 彼らはとてもよい選手なので、優勝するかもしれません。
~ 形容詞＋複数名詞の前は such
! good players と名詞があります。many や few のほかは、名詞があれば so ではなく such を使います。
- 名詞のまとまりの前なので such にする必要がある / 形容詞と複数の名詞の形として正しい / such と組んで結果をつなぐ語で正しい / 「〜かもしれない」を表す形として正しい

e@gk-5 He {had} {*such=>so} {little money} that he {couldn’t} even buy bread.
= 彼はお金がほとんどなくて、パンさえ買えませんでした。
~ little や much の前は so
! 量を表す little や much の前には such ではなく so を置きます。so little money that とします。
- 過去の話なので過去形で正しい / 量を表す little の前なので so にする必要がある / 数えられない名詞に合う形で正しい / that の中も過去にそろえて正しい

r@cr-4 The lecture was so boring that I fell asleep.
> The lecture was too boring to miss. / I was so sleepy that I missed the boring lecture. / *It was such a boring lecture that I fell asleep. / I fell asleep long before the lecture became boring.
= 講義がとても退屈だったので、私は寝てしまいました。
~ so＋形容詞を such a＋名詞に言いかえる
! 主語の lecture を名詞としてうしろに置くと such a boring lecture となります。原因と結果の関係は同じです。
- 聞き逃せないことになり、内容がちがう / 講義に出なかったことになり、内容がちがう / such を使って同じ原因と結果を表している / 退屈になる前に寝たことになり、内容がちがう

d@se-4 A: Did you finish reading that novel already? / B: Yes. ___
> It was too long to finish. / *It was so good that I couldn’t stop. / It was such good to read. / It was so a good story.
= A: あの小説をもう読み終えたのですか。 B: はい。とてもおもしろくて、止められませんでした。
~ 早く読み終えた理由を so 〜 that で言う
! もう読み終えた理由を答えます。so good that I couldn’t stop で「とてもおもしろくて止められなかった」です。
- 長すぎて終えられないとなり、Yes に合わない / 止まらないほどおもしろく、早く終えた理由になる / such のうしろに名詞がなく、形が正しくない / so のうしろの順が正しくない形になっている

f@ai-4 He was so shocked that he ___ not say a word. (can)
> can / *could / will / may
= 彼はとてもショックを受けて、一言も言えませんでした。
~ that の中の can を過去にする
! 前の動詞が was なので、that の中も過去にそろえます。can の過去形 could にします。
- 前が過去なので現在形は合わない / 過去の結果として「言えなかった」を表す / 過去の結果なので未来の形は合わない / 「〜かもしれない」となり、事実の結果を表せない

# quantity|数量表現
c@c5-1 There is ___ hope that he will recover soon.
> few / a few / *little / many
= 彼がすぐに回復する見込みはほとんどありません。
~ 数えられない hope には little
! hope はここでは数えられない名詞です。「ほとんどない」は、数えられる名詞なら few、数えられない名詞なら little です。
- 数えられる複数の名詞に使うので合わない / 数えられる複数の名詞に使い、意味も「少しある」になる / 数えられない名詞に使い「ほとんどない」を表す / 数えられる複数の名詞に使うので合わない語

c@se-2 A large ___ of tourists visit the castle every year.
> amount / *number / deal / quantity for
= 毎年多数の観光客がその城を訪れます。
~ 複数名詞の前は a large number of
! tourists は数えられる名詞の複数形です。数が多いことは a large number of で表します。
- 数えられない名詞の量に使うので、人には合わない / 数えられる名詞の「多数の」を表す / a great deal of の形で、数えられない名詞に使う / for と of が重なり、文がつながらない

u@ri-4 She gave me a useful ___ of advice.
> number / *piece / sheet / few
= 彼女は役に立つ助言を1つくれました。
~ noun:助言1つは a piece of advice
! advice は数えられない名詞です。1つと言うときは a piece of advice の形で数えます。
- 数えられる複数の名詞に使うので合わない / 数えられない advice を1つと数える / 紙などのうすい物を数える語で合わない / useful のうしろに置けず、advice とも合わない

o@ka-3 Quite a few students were absent from school today.
= 今日はかなり多くの生徒が学校を休みました。
~ quite a few は「かなり多くの」
! quite a few＋複数名詞は「かなり多くの」です。そのうしろに were absent from school と続けます。

o@se-3 How much time do we have before the concert?
= コンサートまでにどのくらい時間がありますか。
~ How much＋数えられない名詞
! time は「時間」の意味では数えられないので How much time とします。そのあとは do we have の順です。

e@c5-3 There were {*much=>many} {mistakes} in {the report} {he wrote} yesterday.
= 彼が昨日書いた報告書には間違いがたくさんありました。
~ 複数名詞の前に much は使わない
! mistakes は数えられる名詞の複数形です。much ではなく many を使います。
- 数えられる名詞の前なので many にする必要がある / 数えられる名詞の複数形で正しい / 1つに決まった報告書を表して正しい / report を説明する主語と過去の動詞として正しい

e@ch-6 I need {some} {*informations=>information} {about} the trains {to} Nagoya.
= 名古屋行きの電車について情報が必要です。
~ information に s は付けない
! information は数えられない名詞です。some が付いても s を付けず information のままにします。
- 数えられない名詞にも使えるので正しい / 数えられない名詞なので s を取る必要がある / 「〜について」を表す前置詞で正しい / 行き先を表す前置詞で正しい

r@cr-4 Few people know the truth about the accident.
> Some people know the truth about the accident. / *Almost no one knows the truth about the accident. / Quite a few people know the truth about the accident. / Most people know the truth about the accident.
= その事故の真実を知っている人はほとんどいません。
~ few は「ほとんどない」という否定
! a のない few は「ほとんどいない」という否定の意味です。almost no one と言いかえられます。
- 何人かは知っていることになり、否定の意味がない / ほとんどだれも知らないので同じ内容になる / かなり多くの人が知っていることになり、反対になる / ほとんどの人が知っていることになり、反対になる

d@tk-4 A: Is there any milk left? / B: Yes, ___ Is that enough for you?
> there is little. / there are only a few. / *there is a little. / there isn’t any.
= A: 牛乳は残っていますか。 B: はい、少しあります。それで足りますか。
~ 「少しはある」は a little
! Yes と答えて、足りるかを聞いているので「少しはある」です。牛乳は数えられないので a little を使います。
- 「ほとんどない」の意味で、Yes に合わない / 数えられる名詞に使うので、牛乳に合わない / 「少しはある」と答えて、あとの質問に合う / 「まったくない」となり、Yes に合わない

f@ai-4 The number of cars on this road ___ increasing every year. (be)
> are / *is / were / being
= この道路の車の数は毎年増えています。
~ The number of 〜 は単数
! 主語の中心は The number「数」で単数です。cars に合わせず、is を使います。
- 直前の cars に合わせてしまっている / 中心の The number に合う単数の形になる / 直前の cars に合わせ、時も合っていない / 文の動詞が必要なので ing 形は使えない

# pronoun|代名詞
c@c5-1 Some people like winter, and ___ like summer.
> other / the other / another / *others
= 冬が好きな人もいれば、夏が好きな人もいます。
~ Some 〜, others … の形
! 「〜な人もいれば…な人もいる」は Some 〜, and others … です。残り全員とは限らないので the は付けません。
- うしろに名詞が必要な形なので使えない / 残りの1人を表すので、like に合わない / 「別の1人」を表すので、like に合わない / 「ほかの何人か」を表し、like にも合う

c@se-2 I don’t like this shirt. Please show me ___.
> other / each other / *another / other one
= このシャツは気に入りません。別のを見せてください。
~ 「別の1つ」は another
! ほかにも多くある中から「別の1つ」を見せてほしいと頼んでいます。1語で表すのは another です。
- うしろに名詞が必要な形なので使えない / 「お互い」の意味で、シャツの話に合わない / 多くの中の「別の1つ」を表している / other one の前には the や an にあたる語が必要になる

u@ri-4 They looked at each ___ and smiled.
> another / *other / others / the other
= 2人は顔を見合わせてほほえみました。
~ setPhrase:お互いは each other
! 「お互い」は each other という2語の代名詞です。look at each other で「お互いを見る」になります。
- 「お互い」は one another か each other と言う / each other で「お互い」という意味になる / each のうしろに others は置かない / each のうしろに the は置かない

o@ch-4 It is [one thing to know and another] to do.
= 知っていることと行うことは別のことです。
~ A is one thing and B is another の形
! 「AとBは別のことだ」は one thing と another を組にして表します。to know と to do が対になっています。

o@se-3 I have two dogs; [one is white and the other] is black.
= 私は犬を2ひき飼っています。1ぴきは白、もう1ぴきは黒です。
~ 2つの物は one と the other
! 2ひきなので、1ぴきを one、残りの1ぴきを the other で表します。残りが1つに決まるので the が必要です。

e@c5-3 {There are} three rooms: {one} is {mine}, and {*the another=>the other} two are for guests.
= 部屋は3つあります。1つは私の部屋で、残りの2つは客用です。
~ 残り全部は the other＋名詞
! 残りの2部屋を指すので the other two とします。another は an＋other なので the another とは言えません。
- 複数の部屋に合う形として正しい / 3つのうちの1つを表して正しい / 「私のもの（部屋）」を1語で表して正しい / 残り全部なので the other にする必要がある

e@ch-6 {Each of} the {members} {*have=>has} {their own} locker.
= メンバーのそれぞれが自分のロッカーを持っています。
~ Each of＋複数名詞は単数
! 主語の中心は Each「それぞれ」で単数です。members に合わせず、has とします。
- 「〜のそれぞれ」を表す形として正しい / Each of the のうしろの複数形で正しい / 中心の Each に合わせて has にする必要がある / Each の人を受ける「自分の」として正しい

r@cr-4 None of my friends have been to Europe.
> Some of my friends have been to Europe. / *All of my friends have never been to Europe. / Not all of my friends have been to Europe. / Only one of my friends has ever been to Europe.
= 友だちはだれもヨーロッパに行ったことがありません。
~ none は全員の否定
! None of 〜 は「〜のだれも…ない」と全員を否定します。Not all は「全員ではない（行った人もいる）」です。
- 行ったことがある人がいることになり、内容がちがう / 全員が行ったことがないので同じ内容になる / 行った人もいることになり、内容がちがう / 1人は行ったことになり、内容がちがう

d@cg-3 A: Which of these two seats do you want? / B: ___ They’re both fine.
> Neither. / *Either is OK. / None of them, please. / Another one, please.
= A: この2つの席のどちらがいいですか。 B: どちらでもいいですよ。両方ともよさそうです。
~ 「どちらでもよい」の Either
! 両方ともよいと言っているので「どちらでもよい」です。2つのうちどちらでも、は Either で表します。
- 「どちらもいやだ」となり、あとと合わない / 「どちらでもよい」と答えて、あとに合う / 「どれもいやだ」となり、あとと合わない / 別の席を頼んでいて、あとと合わない

f@ai-4 Almost everyone in my class ___ a smartphone. (have)
> have / *has / having / are having
= クラスのほとんど全員がスマートフォンを持っています。
~ everyone は単数で受ける
! everyone は意味は「みんな」でも、文法では単数です。have を has にします。
- everyone は単数なので have は合わない / 単数として考える everyone に合っている / be動詞がないので文の動詞にならない / everyone は単数で、持つの have も進行形にしない

# reflexive|再帰代名詞
c@c5-1 He looked at ___ in the mirror and fixed his hair.
> him / his / *himself / he
= 彼は鏡で自分の姿を見て、かみを直しました。
~ 主語と目的語が同じ人なら -self
! 鏡に映っているのは彼自身です。主語と目的語が同じ人なので himself を使います。
- 別の男の人を見たことになってしまう / うしろに名詞が必要な形なので使えない / 主語の He と同じ人を表している / 主語の形なので at のうしろに置けない

c@se-2 Please make ___ at home while you are here.
> you / *yourself / your / it
= ここにいる間、どうぞくつろいでください。
~ make yourself at home の形
! 「（自分の家のように）くつろぐ」は make oneself at home です。相手に言うので yourself を使います。
- 相手が自分をくつろがせるので -self の形が要る / make yourself at home で「くつろぐ」になる / うしろに名詞が必要な形なので使えない / 「それ」をくつろがせることになり、意味が通らない

u@ri-4 The door opened ___ itself, and we were scared.
> in / *by / for / to
= ドアがひとりでに開き、私たちはこわくなりました。
~ setPhrase:ひとりでには by itself
! 「ひとりでに・自然に」は by itself です。人なら by oneself で「1人で・独力で」の意味になります。
- in itself は「それ自体は」の意味で合わない / by itself で「ひとりでに」という意味になる / for itself は「それ自身のために」の意味で合わない / to itself は「それだけで使って」などの意味で合わない

o@ka-3 I taught myself how to play the guitar.
= 私は独学でギターのひき方を学びました。
~ teach oneself＋how to の形
! 「独学で学ぶ」は teach oneself です。taught のうしろに「人」myself、「内容」how to play を置きます。

o@se-3 I couldn’t make myself understood in English then.
= そのとき私は英語で話を通じさせることができませんでした。
~ make oneself understood の形
! 自分の話が「理解される」ようにするので make myself understood と過去分詞を使います。そのあとに in English を置きます。

e@c5-3 {We} enjoyed {*us=>ourselves} {at the zoo} {all day long}.
= 私たちは動物園で一日中楽しく過ごしました。
~ enjoy oneself の形
! 「楽しく過ごす」は enjoy oneself です。主語が We なので ourselves とします。
- 複数の主語として正しく使われている / 主語と同じ人なので ourselves にする必要がある / 場所を表す語句として正しい / 「一日中」を表す語句として正しい

e@gk-5 I {introduced} {*me=>myself} {to} my new classmates {on the first day}.
= 私は初日に新しいクラスメートに自己紹介をしました。
~ 自己紹介するは introduce oneself
! 紹介する人もされる人も「私」です。主語と目的語が同じ人なので me を myself に直します。
- 「紹介した」という過去形で正しい / 主語の I と同じ人なので myself にする必要がある / 紹介する相手を表す前置詞で正しい / 時を表す語句として正しい

r@cr-4 He built the house by himself.
> He had someone build the house. / He built the house near his home. / The house was built for himself. / *He built the house without anyone’s help.
= 彼は独力でその家を建てました。
~ by oneself は「独力で」
! by himself は「1人で・独力で」です。「だれの助けもなしに」と言いかえられます。
- だれかに建ててもらったことになり、反対になる / 家の場所の話になり、内容がちがう / だれのための家かの話になり、内容がちがう / 助けなしで建てたので同じ内容になる

d@ka-2 A: These cookies look delicious! / B: Thank you. Please ___
> help you to them. / *help yourself. / help me eat. / be yourself.
= A: このクッキー、おいしそうですね。 B: ありがとう。どうぞ自由に取ってください。
~ 食べ物をすすめる Help yourself.
! 食べ物をすすめる決まった言い方は Help yourself. です。「自分で取って食べて」という意味になります。
- 相手自身のことなので yourself の形が要る / 「自由に取って食べて」とすすめている / 食べるのを手伝ってと頼むことになってしまう / 「自分らしくいて」の意味で、場面に合わない

f@ai-4 We should be proud of ___ for finishing the race. (we)
> us / our / *ourselves / ours
= レースを走り終えたことを、私たちは誇りに思うべきです。
~ be proud of oneself の形
! 誇りに思う人と、誇りに思われる人が同じ「私たち」です。we を ourselves に変えます。
- 主語と同じ人なので us でなく -self の形にする / うしろに名詞が必要な形なので使えない / 主語の We と同じ人を表している / 「私たちのもの」となり、意味が合わない

# prep|前置詞
c@c5-1 ___ the bad weather, the game was held as planned.
> Though / *Despite / Because / In spite
= 悪天候にもかかわらず、試合は予定どおり行われました。
~ 名詞の前で「〜にもかかわらず」
! うしろが the bad weather と名詞なので前置詞が必要です。despite は1語で「〜にもかかわらず」を表します。
- 接続詞なので、うしろに主語と動詞が必要になる / 名詞の前で「〜にもかかわらず」を表す / 接続詞で、「〜なので」の意味も合わない / うしろに of が必要になる

c@se-2 The price of rice rose ___ ten percent.
> at / in / with / *by
= 米の値段は10パーセント上がりました。
~ 差や変化の幅を表す by
! 「〜だけ」と変化の幅や差を表すのは by です。ten percent は上がった幅を表しています。
- 割合や時刻の点を表し、変化の幅を表せない / 変化の幅を表すときには使わない / 「〜とともに」の意味で、変化の幅を表せない / 上がった幅を「〜だけ」と表している

u@ri-4 This medicine will be good ___ your cold.
> at / *for / to be / with
= この薬はあなたの風邪に効くでしょう。
~ adjPrep:〜によい・効くは be good for
! 「〜によい・効く」は be good for 〜 です。be good at は「〜が得意だ」の意味になります。
- be good at は「〜が得意だ」で、薬に合わない / be good for で「〜に効く」という意味になる / to be が余分で、文がつながらない / be good with は「〜の扱いが上手だ」で合わない

o@ka-3 He went to work in spite of his illness.
= 彼は病気にもかかわらず仕事に行きました。
~ in spite of＋名詞
! in spite of の3語で「〜にもかかわらず」です。うしろには文ではなく名詞 his illness を置きます。

o@cg-2 Thanks to your advice, I passed the exam.
= あなたの助言のおかげで、試験に合格しました。
~ Thanks to＋名詞
! 「〜のおかげで」は Thanks to 〜 です。your advice までをまとめ、コンマのあとに文を続けます。

e@c5-3 According {*with=>to} {the weather forecast}, {it will} rain {this evening}.
= 天気予報によると、今晩は雨が降るでしょう。
~ according to のまとまり
! 「〜によると」は according to 〜 です。with ではなく to を使います。
- 決まった組み合わせなので to にする必要がある / 「天気予報」を表す名詞の語句として正しい / 天気を表す主語と助動詞で正しい / 「今晩」を表す語句として正しい

e@ch-6 I {*reached to=>reached} {the top} of the mountain {after} walking {for five hours}.
= 5時間歩いて、私は山の頂上に着きました。
~ reach に to は付けない
! reach は「〜に着く」で、すぐうしろに場所を置く動詞です。reached to の to を取ります。
- reach は前置詞なしで使うので to を取る必要がある / 着いた場所を表す語句として正しい / うしろに ing 形を置く前置詞で正しい / 時間の長さを表す語句として正しい

w@ch-3 She turned ___ the light and went to sleep. / The meeting was put ___ until next week.
> on / down / *off / up
= 彼女は明かりを消して寝ました。会議は来週まで延期されました。
~ turn off と put off に共通の1語
! 「明かりを消す」は turn off、「延期する」は put off です。どちらにも入る1語は off になります。
- turn on は「つける」で、寝る話に合わない / turn down は「弱くする」で、put down は「下に置く」 / 「消す」と「延期する」の両方を作れる / turn up は「音を大きくする」などの意味で合わない

d@se-4 A: What’s wrong? You don’t look well. / B: ___
> I’m suffering with my mother. / *I’ve been suffering from a headache. / I’m good at a headache. / I’m full of the hospital.
= A: どうしたの。具合が悪そうだよ。 B: ずっと頭痛に苦しんでいるんだ。
~ 病気に苦しむは suffer from
! 具合の悪さの理由を答えます。病気や痛みに「苦しむ」は suffer from 〜 です。
- 母といっしょに苦しむとなり、理由が分からない / 頭痛に苦しんでいると、理由を答えている / 頭痛が得意だとなり、意味が通らない / 病院でいっぱいだとなり、意味が通らない

f@ai-4 He was praised for ___ the little girl. (save)
> save / saved / to save / *saving
= 彼は小さな女の子を助けたことでほめられました。
~ praise 人 for のうしろの動詞
! for は前置詞なので、うしろの動詞は ing 形にします。save は e を取って saving とつづります。
- 前置詞 for のうしろに原形は置けない / 前置詞 for のうしろに過去形は置けない / 前置詞 for のうしろに to＋原形は置けない / 前置詞 for のうしろの正しい ing 形
`)
