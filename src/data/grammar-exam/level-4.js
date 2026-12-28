// 入試をもとにした文法・語法の問題（4級の15単元）。書き方は build.js。
import { examQuestions } from './build.js'

export const GRAMMAR_EXAM_4 = examQuestions('4', `
# past|過去形
c@ke8-1 I ___ my old friend at the station two days ago.
> see / *saw / seen / have seen
= 2日前に駅で昔の友だちに会いました。
~ 〜 ago があれば過去形
! two days ago は過去の決まった時を表します。see の過去形は saw です。ago は現在完了といっしょに使えません。
- two days ago があるので現在形は合わない / 過去の決まった時の動作なので過去形 / 過去分詞だけでは文の動詞にならない / ago のような過去の時とは使えない

c@ue8-6 ___ you at home when I called you last night?
> Did / Are / Was / *Were
= 昨夜私が電話したとき、あなたは家にいましたか。
~ 動詞がない疑問文は Were
! at home には一般動詞がないので be動詞の疑問文です。last night の話で主語が you なので Were を使います。
- 一般動詞の原形がないので Did は使えない / 昨夜の話なので現在形は合わない / 主語が you のときは was を使わない / 主語 you と過去の時の両方に合う

c@kn6-3 My mother ___ me these shoes for my last birthday.
> buys / *bought / buyed / buying
= 母はこの前の誕生日にこのくつを買ってくれました。
~ 不規則動詞 buy の過去形
! my last birthday は過去の時なので過去形にします。buy は ed を付けず、bought と形が変わる動詞です。
- この前の誕生日の話なので現在形は合わない / buy の過去形で、過去の話に合う / buy に ed を付けた形は使われない / be動詞がないので文の動詞にならない

u@tg26-2 My sister ___ a cold and stayed in bed yesterday.
> made / did / *caught / put
= 姉はかぜをひいて、昨日はねていました。
~ verbNoun:かぜをひくは catch a cold
! 「かぜをひく」は catch a cold です。stayed と過去形で並んでいるので、catch も過去形の caught にします。
- make a cold という言い方は使わない / do a cold という言い方は使わない / catch a cold の過去形で「かぜをひいた」になる / put a cold という言い方は使わない

o@ue8-3 Where did you go during the winter vacation?
= 冬休みの間にどこへ行きましたか。
~ 疑問詞＋did＋主語＋原形
! Where を文の始めに置き、did you go と疑問文の順に続けます。時を表す during the winter vacation は最後です。

o@tg25-3 I didn’t know his name at that time.
+ knew
= 私はそのとき彼の名前を知りませんでした。
~ didn’t のうしろは原形
! didn’t のうしろは原形の know にします。過去の意味は didn’t がもう表しているので、knew は使いません。

r@ue8-2 It rained a lot last month. => We ___ a lot of rain last month.
> have / rained / *had / were
= 先月は雨がたくさん降りました。
~ 「雨が降った」を have で言いかえる
! 「雨がたくさん降った」は We had a lot of rain. とも言えます。last month の話なので have を過去形 had にします。
- last month の話なので現在形は合わない / 「私たちが降った」という意味になってしまう / have の過去形で、雨が多かったことを表す / 「私たちは雨だった」という意味になってしまう

r@hk8-3 My grandfather was a teacher at this school. => My grandfather ___ at this school.
> teaches / *taught / was teach / teached
= 祖父はこの学校の先生でした。
~ 「先生だった」を「教えた」に言いかえる
! 「先生だった」は「教えていた」と同じです。was の過去の意味を残して、teach を過去形の taught にします。
- 今も教えているという意味になってしまう / teach の過去形で、過去の仕事を表す / was のうしろに原形の動詞は続けられない / teach に ed を付けた形は使われない

d@ke8-2 A: How was your trip to Hokkaido? / B: ___
> By plane with my family. / *I had a great time. / For three days. / I’m going there soon.
= A: 北海道旅行はどうでしたか。 B: とても楽しかったです。
~ How was 〜? は感想をたずねる
! How was 〜? は「〜はどうでしたか」と感想をたずねる言い方です。楽しかったと感想を答えた文が合います。
- 行き方の答えで、感想を答えていない / 旅行の感想を答えていて、質問に合う / 期間の答えで、How long の質問に合う / これから行くという話で、過去の旅行に合わない

f@kt7-1 Lisa ___ a blue dress for the party last week. (choose)
> choosed / chosen / chooses / *chose
= リサは先週、パーティーのために青いドレスを選びました。
~ choose の過去形は chose
! last week があるので過去形にします。choose は choose – chose – chosen と変わるので、chose が正しい形です。
- choose に ed を付けた形は使われない / 過去分詞だけでは文の動詞にならない / last week の話なので現在形は合わない / choose の過去形で、先週の動作を表す

# pastprog|過去進行形
c@ue8-6 What ___ at nine last night? — I was reading a book.
> did you do / *were you doing / are you doing / do you do
= 昨夜9時に何をしていましたか。— 本を読んでいました。
~ 答えの was reading に合わせる
! 答えが I was reading と過去進行形なので、質問も同じ形です。過去のある時にしていた動作を were you doing でたずねます。
- 「何をしたか」の質問で、was reading の答えに合わない / 答えと同じ過去進行形で、その時の動作をたずねる / 昨夜の話なので現在進行形は合わない / ふだんの習慣をたずねる形で、昨夜に合わない

c@ke8-1 My father and I ___ dinner when the bell rang.
> was cooking / are cooking / *were cooking / cooking
= ベルが鳴ったとき、父と私は夕食を作っていました。
~ 主語が2人の過去進行形
! 主語 My father and I は2人なので were を使います。ベルが鳴ったときにしていた途中の動作なので were cooking です。
- 直前の I だけに合わせた形で、2人の主語に合わない / rang が過去なので現在進行形は合わない / 2人の主語に合い、その時の途中の動作を表す / be動詞がないので文の動詞にならない

c@kn6-3 I ___ TV when my mother came home, so she got angry.
> watch / am watching / have watched / *was watching
= 母が帰ってきたとき私はテレビを見ていたので、母はおこりました。
~ 過去の一時点にしていた途中の動作
! came home という過去の時点で、テレビを見ている途中でした。過去進行形の was watching を使います。
- 習慣を表す現在形で、過去の話に合わない / 今の動作を表す形で、came と時が合わない / 過去の一時点にしていた動作は表せない / 母が帰った時点での途中の動作を表す

u@kn6-2 It was raining ___ when we left the house.
> strong / high / *hard / big
= 私たちが家を出たとき、雨がはげしく降っていました。
~ setPhrase:はげしく降るは rain hard
! 雨が「はげしく」降るは rain hard と言います。hard はここでは「はげしく」という意味の副詞です。
- 「強い」という形容詞で、動詞 rain を説明できない / 高さや値段に使う語で、雨の降り方に合わない / rain hard で「はげしく降る」になる / 「大きい」という形容詞で、動詞 rain を説明できない

o@ue7-3 We were waiting for the bus in the rain.
& were waiting in the rain for the bus
= 私たちは雨の中でバスを待っていました。
~ were waiting for＋物＋場面
! 過去進行形 were waiting のあとに、待つ物を for the bus で置き、「雨の中で」in the rain を続けます。

o@tg25-3 Was your brother using this computer then?
+ did
= そのとき、お兄さんはこのコンピューターを使っていましたか。
~ 過去進行形の疑問文に did は使わない
! 過去進行形の疑問文は Was を主語の前に置いて作ります。using があるので did は使わず、this computer を続けます。

r@hk8-3 I was in the middle of lunch at noon. => I ___ lunch at noon.
> eat / *was eating / have eaten / was eaten
= 正午には昼食のさいちゅうでした。
~ 「さいちゅうだった」を過去進行形に言いかえる
! in the middle of 〜 は「〜のさいちゅう」です。過去のその時にしていた途中の動作なので was eating と言えます。
- 習慣を表す現在形で、過去の話に合わない / 正午にしている途中だったことを表す / 正午という過去の時とは使えない / 「私が食べられた」という意味になってしまう

r@tg25-2 During my walk in the park, I found this key. => I found this key when I ___ in the park.
> walk / am walking / *was walking / have walked
= 公園を散歩しているときにこのかぎを見つけました。
~ During my walk を when＋過去進行形に言いかえる
! 「散歩の間に」は「散歩していたときに」と言いかえられます。found が過去なので was walking とします。
- found と時が合わず、途中の動作も表せない / 今の動作を表す形で、found と時が合わない / 見つけた時に途中だった動作を表す / 今までのことを表す形で、過去の時に合わない

d@ue8-4 A: You didn’t answer the phone last night. / B: Sorry. ___
> I’m taking a bath. / I will take a bath soon. / I take a bath every day. / *I was taking a bath.
= A: 昨夜は電話に出ませんでしたね。 B: ごめんなさい。おふろに入っていました。
~ 過去の時の理由を過去進行形で言う
! 昨夜電話に出られなかった理由を言う場面です。そのときしていたことを表す過去進行形が合います。
- 今していることで、昨夜の理由にならない / これからすることで、昨夜の理由にならない / 毎日の習慣で、昨夜の理由として合わない / 昨夜その時にしていたことで、理由になる

f@na8-2 The boys were ___ on the grass when I saw them. (lie)
> lieing / lied / *lying / lie
= 私が見たとき、男の子たちは草の上でねころんでいました。
~ ie で終わる動詞の ing 形
! were のあとなので ing 形にします。lie のように ie で終わる動詞は ie を y に変えて ing を付け、lying とします。
- ie をそのまま残した誤ったつづり / 「うそをついた」の意味の形で、内容に合わない / ie を y に変えて ing を付けた正しい形 / were のうしろに原形の動詞は続けられない

# future|未来表現
c@ue8-6 We ___ going to visit Nara next month.
> will / do / *are / be
= 私たちは来月、奈良を訪れるつもりです。
~ going to の前は be動詞
! going to visit があるので、be going to の形にします。主語 We に合わせて be動詞は are です。will は使いません。
- will のうしろには原形が必要で、going は続かない / do のうしろに going to は続けられない / We に合う be動詞で be going to になる / 主語に合わせて形を変える必要がある

c@ke8-1 ___ it be sunny tomorrow? — I hope so.
> Is / Does / Was / *Will
= 明日は晴れるでしょうか。— そうだといいですね。
~ 原形 be があれば Will
! 主語 it のあとに原形の be があり、tomorrow のことなので Will を使います。天気の予想をたずねる文です。
- うしろに be があるので Is は重ねられない / be動詞の疑問文に Does は使わない / 明日のことなので過去形は合わない / 原形の be と tomorrow の両方に合う

c@kn6-3 It’s cold in this room. I ___ the window.
> closed / *will close / closing / am close
= この部屋は寒いですね。私が窓を閉めましょう。
~ その場で決めたことは will
! 寒いと気づいて、その場で「閉めよう」と決めています。そのときに決めたことは will で表すので will close です。
- もう閉めたという意味で、今寒いことに合わない / 今その場で決めた行動を表している / be動詞がないので文の動詞にならない / 「私は近い」という意味になってしまう

u@tg26-2 I will ___ you up at the airport tomorrow.
> get / *pick / give / look
= 明日、空港まであなたを車でむかえに行きます。
~ phrasal:車でむかえに行くは pick up
! 「人を車でむかえに行く」は pick 人 up と言います。人が you のような代名詞なら、pick と up の間に置きます。
- get 人 up は「人を起こす」の意味になる / pick 人 up で「人を車でむかえに行く」になる / give up は「あきらめる」の意味になる / look 人 up は「人の情報を調べる」の意味になる

o@ue8-3 How long are you going to stay in Japan?
= 日本にはどのくらいたい在するつもりですか。
~ 疑問詞＋be going to の疑問文
! 期間をたずねる How long のあとに are you going to を置き、動詞の原形 stay と in Japan を続けます。

o@tg26-3 My cousin is going to study abroad.
+ will
= いとこは留学する予定です。
~ be going to と will は同時に使わない
! 前から決まっている予定は be going to で表します。is going to のあとに原形の study を置き、will は使いません。

r@ue8-2 I plan to buy a new bike next week. => I’m ___ buy a new bike next week.
> will / going / *going to / plan to
= 来週、新しい自転車を買うつもりです。
~ plan to を be going to に言いかえる
! plan to 〜 は「〜する計画だ」で、be going to 〜 と言いかえられます。I’m があるので going to が続きます。
- I’m のうしろに will は続けられない / うしろの buy につなぐ to が足りない / I’m going to で前からの予定を表す / I’m のうしろに原形の plan は続けられない

r@tg25-2 Shall we meet at six? => ___ meet at six.
> We / *Let’s / Will you / Please
= 6時に会いましょうか。
~ Shall we を Let’s に言いかえる
! Shall we 〜? は「〜しましょうか」とさそう言い方で、Let’s 〜.「〜しましょう」と言いかえられます。
- 「私たちはふだん会う」という意味になる / いっしょに〜しようとさそう文になる / 疑問文になるので、ピリオドで終わらない / 相手だけに頼む文で、さそう意味にならない

d@mi7-1 A: The phone is ringing. / B: ___
> I got a new one yesterday. / I’m calling you. / *OK, I’ll answer it. / I don’t have a phone.
= A: 電話が鳴っています。 B: 分かりました、私が出ます。
~ その場で引き受けるときの I’ll
! 電話が鳴っていると聞いて、その場で出ると決めた返事です。その場で引き受けることは I’ll で言います。
- 昨日手に入れた話で、今の場面に合わない / 自分がかけているという話で、場面に合わない / その場で「私が出る」と引き受けている / 電話がないという話で、鳴っている場面に合わない

f@na8-2 There ___ a big concert in this hall next Sunday. (be)
> is being / was / *will be / be
= 次の日曜日にこのホールで大きなコンサートがあります。
~ There の文の未来の形
! next Sunday の未来のことです。There is の be を未来の形にするときは will be とし、be は原形のままにします。
- これから先の予定を表す形にならない / next Sunday の話なので過去形は合わない / 未来の「〜があるだろう」を表す正しい形 / will がないと、be は文の動詞にならない

# modal|助動詞
c@ue8-6 You ___ eat in the library. It’s against the rules.
> don’t have to / may / *must not / will
= 図書館で物を食べてはいけません。規則に反します。
~ 規則で禁止なら must not
! 「規則に反する」とあるので禁止の文です。禁止は must not で表します。don’t have to は「しなくてよい」です。
- 「しなくてよい」の意味で、禁止にならない / 「してもよい」の意味で、規則の話と反対になる / 「してはいけない」と禁止を表している / 「食べるだろう」の意味で、規則の話に合わない

c@ke8-1 ___ I open the window? — Yes, please. It’s hot in here.
> Will / *Shall / Do / Did
= 窓を開けましょうか。— はい、お願いします。ここは暑いですね。
~ 申し出は Shall I
! 答えが「はい、お願いします」なので、自分がしようかと申し出ています。申し出は Shall I 〜? で表します。
- 「私は開けるだろうか」の意味で、申し出にならない / Shall I で「私が〜しましょうか」と申し出る / ふだんの習慣をたずねる文になり合わない / 過去のことをたずねる文になり合わない

c@kn6-3 Tomorrow is a holiday, so we ___ get up early.
> must / have to / *don’t have to / can’t
= 明日は休日なので、私たちは早く起きる必要がありません。
~ 「しなくてよい」は don’t have to
! 休日だから早く起きる必要がないという流れです。「〜しなくてよい」は don’t have to 〜 で表します。
- 「起きなければならない」となり、休日と合わない / 「起きなければならない」と同じで話に合わない / 「する必要がない」の意味で、話の流れに合う / 「起きられない」となり、休日の理由に合わない

u@ue7-6 May I speak ___ Mr. Green, please?
> for / on / *to / at
= グリーンさんをお願いできますか。
~ setPhrase:電話で「〜をお願いします」は speak to
! 電話で「〜さんをお願いします」は May I speak to 〜? と言います。speak のあとに話す相手を to で続けます。
- speak for は「〜の代わりに話す」の意味になる / speak on は「〜について話す」の意味になる / 話す相手を to で表す、電話の決まった言い方 / speak at は話す相手を言うこの場面に合わない

o@ue8-3 You should not use your phone while you walk.
= 歩きながら電話を使うべきではありません。
~ should not＋原形＋while
! 「〜すべきではない」は should not のあとに原形を置きます。use your phone のあとに while you walk を続けます。

o@tg25-3 Does your sister have to work this weekend?
+ must
= お姉さんは今週末働かなければなりませんか。
~ have to の疑問文は Does で始める
! have to の疑問文は Does＋主語＋have to＋原形です。同じ意味の must はここでは使わないので余ります。

r@ue8-2 You must clean your room. => You ___ clean your room.
> have / has to / *have to / are
= あなたは部屋をそうじしなければなりません。
~ must を have to に言いかえる
! 「〜しなければならない」の must は have to で言いかえられます。主語が You なので has ではなく have to です。
- 原形の clean につなぐ to が足りない / 主語が You なので has は合わない / must と同じ「〜しなければならない」になる / are のうしろに原形の clean は続けられない

r@tg25-2 Don’t swim in this river. => You ___ in this river.
> may swim / *must not swim / don’t have to swim / should swim
= この川で泳いではいけません。
~ Don’t の命令文を must not に言いかえる
! Don’t 〜. は「〜するな」という禁止です。You must not swim も「泳いではいけない」と禁止を表すので、同じ意味になります。
- 「泳いでもよい」の意味で、反対の内容になる / 「泳いではいけない」と禁止を表している / 「泳がなくてよい」の意味で、禁止にならない / 「泳ぐべきだ」の意味で、反対の内容になる

d@ke8-2 A: Must I finish this report today? / B: ___ You can do it tomorrow.
> Yes, you must. / No, you must not. / *No, you don’t have to. / Yes, you can.
= A: この報告書を今日終えなければなりませんか。 B: いいえ、その必要はありません。明日でもいいですよ。
~ Must I 〜? に「必要ない」と答える
! 明日でもよいと言っているので、今日する必要はありません。「その必要はない」は don’t have to で答えます。
- 今日しなければならず、明日でよい話と合わない / 「してはいけない」の意味で、話に合わない / 「する必要はない」と答えて、あとの文に合う / Must I の質問の答えとして合わない

f@na8-2 Ken had to ___ home alone because the last bus was gone. (go)
> went / goes / going / *go
= 最終バスが行ってしまったので、ケンは1人で家に帰らなければなりませんでした。
~ had to のうしろは原形
! had to は have to の過去形です。過去の意味は had が表しているので、to のうしろの動詞は原形の go のままです。
- to のうしろに過去形は置けない / to のうしろの動詞に es は付けない / had to のうしろに ing 形は置けない / had to のうしろは動詞の原形になる

# conj|接続詞
c@ke8-1 I was very tired, ___ I went to bed early.
> but / or / because / *so
= とてもつかれていたので、早くねました。
~ 理由のあとに結果をつなぐ so
! 「つかれていた」が理由、「早くねた」が結果です。結果の前に置く接続詞は so です。because は理由の前に置きます。
- 反対の内容をつなぐ語で、流れに合わない / 「または」の意味で、流れに合わない / うしろに理由が来る語で、順番が反対になる / 「だから」と結果をつないでいる

c@ue8-6 If it ___ tomorrow, we will stay home.
> will rain / *rains / rained / rain
= もし明日雨が降ったら、私たちは家にいます。
~ if の中は未来でも現在形
! tomorrow の話でも、条件を表す if のまとまりの中では will を使わず現在形にします。主語が it なので rains です。
- 条件の if の中では will を使わない / 未来のことでも if の中は現在形になる / 明日の話なので過去形は合わない / 主語が it なので s が必要になる

c@kn6-3 Hurry up, ___ you will miss the train.
> and / so / *or / but
= 急ぎなさい、そうしないと電車に乗りおくれますよ。
~ 命令文のあとの or
! 命令文のあとの or は「そうしないと」という意味です。急がないとおくれるという関係なので or を選びます。
- 「そうすれば」の意味になり、内容に合わない / 結果をつなぐ語で「だからおくれる」となり合わない / 「そうしないと」の意味で、内容に合う / 反対の内容をつなぐ語で、流れに合わない

u@ue7-6 This singer is popular ___ both young people and old people.
> for / *with / to / at
= この歌手は若い人にもお年寄りにも人気があります。
~ adjPrep:〜に人気があるは popular with
! 「〜に人気がある」は popular with 〜 と言います。日本語の「〜に」につられて to や for を使わないようにします。
- 人気のある相手を言うときに for は使わない / popular with で「〜に人気がある」になる / 日本語の「に」につられた形で使わない / 場所や時刻に使う語で、相手を表せない

o@ue8-3 I didn’t go out because it was very cold.
= とても寒かったので、私は外出しませんでした。
~ 結果のうしろに because で理由
! 先に I didn’t go out と結果を言い、because のうしろに理由を〈主語＋動詞〉の形で it was very cold と続けます。

o@kn6-4 I think that this story is true.
+ but
= この話は本当だと思います。
~ I think that＋主語＋動詞
! 「〜だと思う」は I think that のうしろに〈主語＋動詞〉を続けます。this story is true の順で、but は使いません。

r@hk8-3 Study hard, and you will pass the test. => ___ you study hard, you will pass the test.
> Because / But / *If / Though
= 一生けんめい勉強しなさい、そうすれば試験に合格するでしょう。
~ 命令文＋and を If で言いかえる
! 〈命令文, and 〜〉は「…しなさい、そうすれば〜」です。「もし…すれば〜」と同じ意味なので If で言いかえます。
- 「〜なので」の意味で、条件を表せない / 文の始めで2つの文をまとめることはできない / 「もし〜すれば」と条件を表している / 「〜だけれども」の意味で、話の流れに合わない

r@tg25-2 I washed my hands and then had lunch. => I washed my hands ___ I had lunch.
> after / while / *before / because
= 私は手を洗って、それから昼食を食べました。
~ and then を before に言いかえる
! 手を洗うのが先、昼食があとです。「昼食を食べる前に手を洗った」と言えるので、before でつなぎます。
- 昼食のあとに手を洗ったことになってしまう / 食べながら手を洗ったことになってしまう / 食べる前に洗ったという順番に合う / 昼食を食べたことが理由になってしまう

d@ue8-4 A: Do you think it will snow tonight? / B: ___ It’s very cold and cloudy.
> No, I’m not. / *Yes, I think so. / Yes, it is. / I don’t like snow.
= A: 今夜は雪が降ると思いますか。 B: はい、そう思います。とても寒くてくもっていますから。
~ Do you think 〜? に I think so で答える
! 寒くてくもっているので、降ると思っています。前の内容を受けて「そう思う」と言うときは I think so. です。
- Do you の質問に I’m not では答えない / 「そう思う」と答えて、あとの理由に合う / Do you の質問に it is では答えない / 好みを言っていて、質問の答えにならない

f@na8-2 Please give this letter to Jim when he ___ back. (come)
> will come / came / coming / *comes
= ジムがもどってきたら、この手紙をわたしてください。
~ when の中は未来でも現在形
! もどるのはこれからのことですが、時を表す when のまとまりの中では現在形を使います。主語が he なので comes です。
- 時を表す when の中では will を使わない / これからのことなので過去形は合わない / be動詞がないので文の動詞にならない / 未来のことでも when の中は現在形になる

# there|There is/are
c@ue8-6 There ___ a lot of water in the lake last spring.
> were / is / are / *was
= 去年の春、湖にはたくさんの水がありました。
~ 数えられない名詞の There was
! water は数えられないので、a lot of が付いても単数として考えます。last spring の過去の話なので was を使います。
- water は数えられないので were は合わない / 去年の春の話なので現在形は合わない / water は数えられず、時も過去なので合わない / 数えられない名詞で過去の話なので合う

c@ke8-1 ___ there any good restaurants near here?
> Is / Do / *Are / Have
= この近くによいレストランはありますか。
~ 疑問文の be動詞をうしろの名詞に合わせる
! There are の疑問文は be動詞を前に出します。うしろの restaurants が複数なので Are there 〜? とします。
- restaurants が複数なので Is は合わない / There の文の疑問文に Do は使わない / 複数の restaurants に合う疑問文になる / There の文では Have を使わない

c@kn6-3 There is ___ milk in the bottle. We need to buy some.
> any / not / many / *no
= びんに牛乳がまったくありません。買う必要があります。
~ There is no＋名詞
! 買う必要があるので、牛乳は残っていません。名詞の前に置いて「1つも・少しもない」を表すのは no です。
- 肯定文の形なので「まったくない」を表せない / 名詞の前には not でなく not any か no を使う / 数えられる複数の名詞に使うので合わない / 名詞の前に置いて「少しもない」を表す

u@kn6-2 There is ___ wrong with this computer.
> anything / *something / some / thing
= このコンピューターはどこかおかしいです。
~ setPhrase:どこかおかしいは something wrong with
! 「〜はどこかおかしい」は There is something wrong with 〜 と言います。something を説明する wrong はうしろに置きます。
- ふつう疑問文や否定文で使うので合わない / something wrong で「何かおかしいこと」になる / うしろに名詞がなく、wrong とつながらない / 1語だけで「何か」の意味を表せない

o@ue7-3 There were many people at the summer festival.
= 夏祭りにはたくさんの人がいました。
~ There were＋人＋場所
! 「〜がいた」は There were のすぐうしろに、いた人 many people を置きます。場所の at the summer festival は最後です。

o@tg25-3 How many days are there in February?
+ have
= 2月は何日ありますか。
~ How many＋複数形＋are there
! 数をたずねる How many days を先に置き、are there と疑問文の順を続けます。there の文に have は使いません。

r@ue8-2 This town doesn’t have any hospitals. => There ___ hospitals in this town.
> is no / are any / *are no / aren’t no
= この町には病院が1つもありません。
~ don’t have any を There are no に言いかえる
! 「病院を1つも持っていない」は「病院が1つもない」と同じです。hospitals が複数なので There are no 〜 とします。
- hospitals が複数なので is は合わない / 肯定文になり「1つもない」を表せない / 複数の名詞に合い「1つもない」を表す / 否定の語を2つ重ねてしまっている

r@hk8-3 Our city has a famous castle. => There ___ a famous castle in our city.
> has / are / be / *is
= 私たちの市には有名な城があります。
~ has の文を There is に言いかえる
! 「市は城を持っている」は「市に城がある」と言いかえられます。a famous castle は1つなので There is とします。
- There のうしろに has は続けない / 城は1つなので are は合わない / 主語に合わせて形を変える必要がある / 1つの城に合い「〜がある」を表す

d@mi7-1 A: Excuse me. Is there a bank around here? / B: ___ It’s next to the station.
> Yes, it is. / No, there isn’t. / *Yes, there is. / Yes, they are there.
= A: すみません。この辺りに銀行はありますか。 B: はい、あります。駅のとなりです。
~ Is there 〜? には there で答える
! Is there 〜? には there を使って答えます。あとに場所を教えているので、あるという答えの Yes, there is. です。
- Is there の質問に it is では答えない / ないという答えで、場所を教える話に合わない / there で答えていて、あとの場所にも合う / Is there の質問に they are では答えない

f@na8-2 There ___ two big trees in front of my house when I was a child. (be)
> are / *were / was / been
= 私が子どものころ、家の前に大きな木が2本ありました。
~ when から時を決める There の文
! when I was a child から過去の話だと分かります。two big trees は複数なので、be を were にします。
- 子どものころの話なので現在形は合わない / 過去の話で複数の木に合う形になっている / two big trees が複数なので was は合わない / 過去分詞だけでは文の動詞にならない

# inf|不定詞
c@ue8-6 I went to the library ___ some books about animals.
> borrow / borrowed / *to borrow / for borrow
= 私は動物の本を借りるために図書館へ行きました。
~ 目的を表す to＋原形
! 図書館へ行った目的が「借りるため」です。目的は〈to＋動詞の原形〉で表すので to borrow を選びます。
- 1つの文に動詞をそのまま2つ並べることはできない / and なしで過去形を2つ並べることはできない / 「〜するために」と目的を表している / for のうしろに動詞の原形は置けない

c@ke8-1 Would you like something hot ___?
> drink / *to drink / drinking / drank
= 何か温かい飲み物はいかがですか。
~ something＋形容詞＋to
! 「何か温かい飲む物」は something hot to drink です。形容詞の hot を先に、to drink をそのうしろに置きます。
- something を説明するには to が必要になる / 「飲むための」とうしろから説明している / 「飲んでいる物」という意味になり合わない / 過去形は something を説明できない

c@kn6-3 My dream is ___ a doctor and help sick people.
> become / becomes / became / *to become
= 私の夢は医者になって病気の人を助けることです。
~ 「〜することです」を表す補語の不定詞
! My dream is のうしろは「〜すること」という形にします。〈to＋原形〉の to become が「なること」を表します。
- is のうしろに動詞の原形は続けられない / is のうしろに s の付いた動詞は続けられない / is のうしろに過去形は続けられない / 「なること」を表し、夢の内容になる

u@tg26-2 I hope ___ you again soon.
> seeing / see / *to see / for seeing
= 近いうちにまたお会いできることを願っています。
~ verbForm:〜したいと願うは hope to
! hope のうしろに動詞を置くときは〈to＋原形〉を使います。hope to see で「会えることを願う」となります。
- hope は ing 形を目的語にしない / hope のうしろに原形はそのまま置けない / hope は to＋原形をうしろに置く動詞 / hope for のうしろは願う物を表す名詞を置く

o@ue8-3 He was very happy to hear the news.
= 彼はその知らせを聞いてとてもよろこびました。
~ 気持ちの理由を表す to
! 気持ちを表す very happy を先に置き、その理由を to hear the news「知らせを聞いて」とうしろに続けます。

o@tg25-3 Please give me something cold to drink.
+ drinking
= 何か冷たい飲み物をください。
~ give 人＋something＋形容詞＋to
! give のうしろは「人」me、「物」something cold to drink の順です。drinking では「飲むための」の意味になりません。

r@ue8-2 I have a lot of homework today. => I have a lot of homework ___ today.
> do / doing / to doing / *to do
= 今日はするべき宿題がたくさんあります。
~ 「するべき〜」を to do で付け足す
! 「宿題がある」は「するべき宿題がある」と言えます。homework をうしろから説明するので to do とします。
- 名詞のうしろに原形はそのまま置けない / 宿題が「している」側になってしまう / to のうしろを ing 形にはしない / 「するべき」と宿題を説明している

r@tg25-2 Mari studied hard because she wanted to be a nurse. => Mari studied hard ___ a nurse.
> be / *to be / for being / was
= マリは看護師になりたかったので、一生けんめい勉強しました。
~ because she wanted to を目的の不定詞に言いかえる
! 「なりたかったので」は「なるために」と言いかえられます。目的は〈to＋原形〉で表すので to be とします。
- 前に動詞があるので原形はそのまま置けない / 「〜になるために」と目的を表している / 目的を表すとき for＋ing 形は使わない / 1つの文に動詞をそのまま2つ並べられない

d@ke8-2 A: Why did you go to the park so early? / B: ___
> By bike. / *To take pictures of birds. / For two hours. / With my father.
= A: どうしてそんなに早く公園へ行ったのですか。 B: 鳥の写真をとるためです。
~ Why の質問に To で答える
! Why は理由や目的をたずねます。To take pictures と「〜するために」で答えると、行った目的を伝えられます。
- 行き方の答えで、How の質問に合う / 「〜するために」と目的を答えている / 期間の答えで、How long の質問に合う / いっしょに行った人の答えで、理由ではない

f@na8-2 It started ___ just after we left school. (rain)
> rains / rained / *to rain / rain
= 私たちが学校を出たすぐあとに、雨が降り始めました。
~ start のうしろの動詞の形
! started がもう文の動詞なので、rain はそのまま置けません。to rain として「降ることを始めた」という形にします。
- 前に started があるので s の付いた形は続かない / 過去形の動詞を2つ並べることはできない / started のうしろで「降ること」を表す / started のうしろに原形はそのまま置けない

# ger|動名詞
c@ue8-6 Have you finished ___ your room?
> clean / to clean / cleaned / *cleaning
= 部屋のそうじは終わりましたか。
~ finish のうしろは動名詞だけ
! finish のうしろに動詞を置くときは ing 形だけを使います。to clean にはできないので cleaning を選びます。
- finish のうしろに原形は置けない / finish は to＋原形を目的語にしない / finish のうしろに過去形は置けない / finish の目的語になる ing 形

c@ke8-1 ___ with my friends is a lot of fun.
> Sing / Sang / *Singing / Sings
= 友だちと歌うことはとても楽しいです。
~ 主語になる動名詞
! is の前までが主語です。「歌うこと」と名詞の働きにするには ing 形を使うので、Singing で文を始めます。
- 原形で始めると命令文になり、is と続かない / 過去形は主語になることができない / 「歌うこと」という主語になっている / s の付いた動詞は主語になることができない

c@kn6-3 Thank you for ___ me to your party.
> invite / to invite / *inviting / invited
= パーティーに招待してくれてありがとう。
~ Thank you for のうしろ
! for は前置詞なので、うしろに動詞を置くときは ing 形にします。Thank you for inviting me. となります。
- 前置詞のうしろに原形は置けない / 前置詞のうしろに to＋原形は置けない / 前置詞 for のうしろの正しい形 / 前置詞のうしろに過去形は置けない

u@tg26-2 How about ___ a break? You look tired.
> to take / take / took / *taking
= ひと休みしてはどうですか。つかれているようですよ。
~ setPhrase:〜してはどうかは How about 〜ing
! 「〜してはどうですか」は How about 〜ing? と言います。about が前置詞なので、うしろは ing 形の taking にします。
- about のうしろに to＋原形は置けない / about のうしろに原形は置けない / about のうしろに過去形は置けない / How about 〜ing で提案する言い方になる

o@ue8-3 My hobby is taking pictures of old trains.
= 私のしゅみは古い電車の写真をとることです。
~ 補語になる動名詞のまとまり
! My hobby is のうしろに「〜をとること」taking pictures を置き、何の写真かを of old trains で続けます。

o@tg25-3 It suddenly stopped raining before noon.
+ to
= 正午前に急に雨がやみました。
~ 「〜するのをやめる」は stop 〜ing
! 「雨が降るのがやむ」は stop raining です。stop to 〜 は「〜するために立ち止まる」になるので to は使いません。
& stopped raining suddenly before noon

r@ue8-2 Mike likes to swim. => Mike is fond of ___.
> swim / *swimming / to swim / swam
= マイクは泳ぐことが好きです。
~ like to を be fond of 〜ing に言いかえる
! be fond of 〜 は「〜が好きだ」です。of は前置詞なので、うしろの swim は ing 形の swimming にします。
- 前置詞 of のうしろに原形は置けない / of のうしろなので ing 形にする / 前置詞 of のうしろに to＋原形は置けない / 前置詞 of のうしろに過去形は置けない

r@hk8-3 To read books is important. => ___ books is important.
> Read / Reads / *Reading / By reading
= 本を読むことは大切です。
~ 主語の不定詞を動名詞に言いかえる
! 主語になる「〜すること」は to＋原形でも ing 形でも表せます。To read を Reading に言いかえます。
- 原形で始めると命令文になり、is と続かない / s の付いた動詞は主語になることができない / 「読むこと」という主語になっている / 「読むことによって」の意味で主語になれない

d@ke8-2 A: What do you enjoy on weekends? / B: ___
> To the park. / I enjoyed it. / *Playing the guitar at home. / Yes, I do.
= A: 週末は何を楽しみますか。 B: 家でギターをひくことです。
~ 「〜すること」を動名詞だけで答える
! What do you enjoy? は楽しむことをたずねています。enjoy のうしろに来る ing 形で「〜すること」と答えます。
- 行き先の答えで、楽しむことの答えではない / 過去の感想で、何をするかの答えではない / enjoy に続く ing 形で、することを答えている / What の質問に Yes では答えない

f@kt7-1 My father stopped ___ too much coffee for his health. (drink)
> drank / to drink / drink / *drinking
= 父は健康のためにコーヒーの飲みすぎをやめました。
~ stop のうしろで意味が変わる
! 「飲むのをやめた」は stopped のうしろを drinking にします。to drink だと「飲むために立ち止まる」になります。
- stopped のうしろに過去形は置けない / 「飲むために手を止めた」の意味になってしまう / stopped のうしろに原形は置けない / 「飲むこと」をやめたという意味になる

# whto|疑問詞+不定詞
c@ue8-6 I don’t know ___ to buy for her birthday.
> how / when / where / *what
= 彼女の誕生日に何を買えばよいか分かりません。
~ 目的語が欠けていれば what to
! buy のうしろに買う物が書かれていません。欠けているのは「何を」なので what to buy とします。
- 「買い方」の意味で、買う物が抜けたままになる / 「いつ」の意味で、買う物が抜けたままになる / 「どこで」の意味で、買う物が抜けたままになる / 「何を買えばよいか」で、欠けた物をおぎなう

c@ke8-1 Could you show me ___ use this machine?
> how / *how to / to how / what
= この機械の使い方を教えてくれませんか。
~ 「〜のしかた」は how to
! 「使い方」は how to use です。how だけではうしろの原形 use につながらないので、to までまとめて選びます。
- 原形の use につなぐ to が足りない / how to use で「使い方」になる / how と to の順番が反対になっている / 原形の use につながらず、意味も合わない

c@kn6-3 The teacher told us ___ to start the test.
> what / who / *when / which
= 先生はいつテストを始めればよいか私たちに言いました。
~ 必要な物がそろっていれば時や場所の疑問詞
! start the test と目的語がそろっているので what や which は入りません。「いつ始めるか」の when が合います。
- the test があるので「何を」は入らない / 「だれを」の意味になり、文がつながらない / 「いつ始めればよいか」という意味になる / the test があるので「どれを」は入らない

u@tg26-2 Can you tell me how to ___ to the museum?
> arrive / *get / reach / visit
= 美術館への行き方を教えてくれませんか。
~ phrasal:〜へ行く（着く）は get to
! うしろに to the museum があるので、to を使う get を選びます。how to get to 〜 で「〜への行き方」です。
- arrive には to ではなく at や in を使う / get to で「〜に着く」という意味になる / reach はすぐうしろに場所を置き、to を使わない / visit はすぐうしろに場所を置き、to を使わない

o@ue8-3 My grandmother taught me how to make miso soup.
= 祖母はみそしるの作り方を教えてくれました。
~ teach＋人＋how to
! taught のうしろは「人」me、「内容」how to make miso soup の順に置きます。how to のうしろは原形の make です。

o@kn6-4 Tell me where to put these boxes.
+ what
= この箱をどこに置けばよいか教えてください。
~ where to＋原形＋物
! 「どこに置けばよいか」は where to put です。置く物 these boxes がうしろにあるので、what は使いません。

r@ue7-2 I can’t cook curry. => I don’t know ___ curry.
> to cook how / *how to cook / what to cook / how cook
= 私はカレーを作ることができません。
~ can’t を don’t know how to に言いかえる
! 「作れない」は「作り方を知らない」と言いかえられます。「作り方」は how to cook の順に並べます。
- how は to cook の前に置く必要がある / how to cook で「作り方」になる / curry があるので「何を」は入らない / how のうしろに to が足りない

r@tg25-2 Please tell me what I should do next. => Please tell me ___ next.
> how to do / to do what / *what to do / what do
= 次に何をすればよいか教えてください。
~ what I should do を what to do に言いかえる
! 「私が何をすべきか」の what I should do は、主語と should を省いて what to do と短く言いかえられます。
- do する物が抜けたままで、文がつながらない / what は to do の前に置く必要がある / 「何をすればよいか」と短く言いかえている / what のうしろに to が足りない

d@ue8-4 A: Where should I get off the bus? / B: Don’t worry. ___
> I don’t know the bus. / *I’ll tell you when to get off. / I got off the bus. / You should take a train.
= A: どこでバスを降りればよいですか。 B: 心配しないで。いつ降りればよいか教えますよ。
~ when to を使って助けを申し出る
! Don’t worry と安心させているので、助けになることを言います。「いつ降りるか教える」が場面に合います。
- 知らないと言っていて、安心させる流れに合わない / 降りる時を教えると言って、相手を助けている / 自分が降りた話で、質問の答えにならない / 電車に乗る話で、降りる場所の答えにならない

f@na8-2 I’m thinking about which bus ___. (take)
> take / taking / *to take / took
= どのバスに乗ればよいか考えています。
~ which＋名詞のうしろの動詞
! 「どのバスに乗ればよいか」は which bus to take です。which のうしろに名詞が入っても、to＋原形を続けます。
- which bus のうしろに原形はそのまま置けない / 「乗ればよいか」という意味を表せない / which＋名詞＋to で「どの〜を…すればよいか」になる / which bus が乗ったという意味になってしまう

# comparison|比較
c@ke8-1 This question is ___ than that one.
> difficult / most difficult / *more difficult / difficulter
= この問題はあの問題より難しいです。
~ 長い形容詞の比較級は more
! than があるので比較級にします。difficult のような長い語は er を付けず、前に more を置いて more difficult とします。
- than があるので、もとの形は使えない / 最上級の形なので than とは使えない / 長い語の比較級は more を前に置く / 長い語に er を付けた形は使われない

c@ue8-6 Lake Biwa is the ___ of all the lakes in Japan.
> large / larger / more large / *largest
= 琵琶湖は日本のすべての湖の中でいちばん大きいです。
~ of all があれば最上級
! 前に the、うしろに of all the lakes があるので「〜の中でいちばん」です。large の最上級 largest を選びます。
- 3つ以上の中で「いちばん」を表せない / 2つを比べる形で、全部の湖の中という話に合わない / large に more は付けず、最上級にもなっていない / the と of all があり「いちばん」を表す

c@kn6-3 Which do you like ___, summer or winter?
> best / *better / well / good
= 夏と冬では、どちらのほうが好きですか。
~ 2つから好きな方をたずねる better
! 夏と冬の2つを比べているので比較級を使います。like 〜 better で「〜のほうが好きだ」となります。
- 3つ以上の中で「いちばん好き」のときに使う / 2つを比べて「より好き」を表している / もとの形なので、2つを比べられない / 形容詞なので like を説明できない

u@ue7-6 My sister likes summer ___ than winter.
> more well / best / *better / good
= 妹は冬より夏のほうが好きです。
~ setPhrase:BよりAが好きは like A better than B
! 「BよりAのほうが好きだ」は like A better than B です。than があるので best は使えません。
- well の比較級は better で、more は付けない / 最上級なので than とは使えない / like A better than B の決まった形になる / もとの形なので than とは使えない

o@ue8-3 My room is not as large as yours.
= 私の部屋はあなたの部屋ほど広くありません。
~ not as 〜 as の語順
! 「〜ほど…ない」は not as＋もとの形＋as 〜 です。is not のうしろに as large as を置き、yours を続けます。

o@tg25-3 He is the tallest boy in his class.
+ of
= 彼はクラスでいちばん背が高い男の子です。
~ 最上級のうしろの in と of
! 最上級 the tallest のうしろに boy を置きます。「クラスの中で」のような場所や集まりには in を使い、of は余ります。

r@tg25-2 Ken is taller than Jim. => Jim is ___ Ken.
> as tall as / taller than / *not as tall as / the tallest of
= ケンはジムより背が高いです。
~ 比較級を not as 〜 as に言いかえる
! ケンの方が高いので、ジムはケンほど高くありません。「〜ほど…ない」の not as tall as で言いかえます。
- 2人が同じ高さという意味になってしまう / ジムの方が高いという反対の意味になる / 「ジムはケンほど高くない」となり、同じ意味になる / Ken 1人の中でいちばんとなり、文が成り立たない

r@ue8-2 This book is easier than that one. => That book is ___ this one.
> easier than / as easy as / the most difficult / *more difficult than
= この本はあの本よりやさしいです。
~ 反対の意味の形容詞で言いかえる
! 主語が That book に変わったので、easy の反対の語を使って more difficult than とします。「あの本の方が難しい」が同じ意味です。
- あの本の方がやさしいという反対の意味になる / 2冊が同じやさしさという意味になってしまう / 最上級のうしろに this one はそのまま続かない / あの本の方が難しいとなり、同じ意味になる

d@mi7-1 A: Which subject do you like the best? / B: ___
> Yes, I like English. / *I like science the best. / Science is easier than math. / I like both of them better.
= A: どの教科がいちばん好きですか。 B: 理科がいちばん好きです。
~ the best の質問に the best で答える
! Which subject 〜 the best? は「いちばん好きな教科」をたずねています。教科の名前を the best で答えます。
- Which の質問に Yes では答えない / いちばん好きな教科を答えていて、質問に合う / やさしさを比べていて、好きな教科の答えではない / いちばん好きなものを1つに決めて答えていない

f@na8-2 This is the ___ day of this summer. (hot)
> hoter / hotest / hotter / *hottest
= 今日は今年の夏でいちばん暑い日です。
~ t を重ねる最上級
! the と of this summer があるので最上級にします。hot は t を重ねて est を付け、hottest とつづります。
- 比較級の形で、つづりも t が1つ足りない / t を1つしか書いていない誤ったつづり / 比較級なので「いちばん」を表せない / t を重ねて est を付けた正しい最上級

# pronoun|代名詞
c@ue8-6 I lost my umbrella, so I have to buy ___.
> it / them / *one / that
= かさをなくしたので、1本買わなければなりません。
~ 同じ種類の別の物は one
! なくしたかさそのものではなく、別のかさを1本買います。同じ種類の物の1つをさすときは one です。
- なくしたそのかさを買うという意味になってしまう / かさは1本なので複数の語は合わない / 同じ種類の別の1本をさしている / 特定のかさをさすので、内容に合わない

c@ke8-1 I have two brothers. One lives in Tokyo, and ___ lives in Sapporo.
> another / other / *the other / others
= 私には兄が2人います。1人は東京に、もう1人は札幌に住んでいます。
~ 2人のうちの残り1人は the other
! 2人のうち1人を言ったので、残りは1人に決まります。残りの1人（1つ）は the を付けて the other とします。
- 3つ以上の中の「別の1つ」に使う語 / 1語だけでは「残りの1人」を表せない / 残りが1人に決まるので the を付ける / 複数の人をさす語で、lives に合わない

c@kn6-3 Is there ___ interesting in today’s newspaper?
> nothing / everything / some / *anything
= 今日の新聞に何かおもしろいことはありますか。
~ 疑問文の「何か」は anything
! 「何かおもしろいこと」をたずねる疑問文です。疑問文の「何か」は anything で、形容詞はうしろに付けます。
- 「何もない」の意味で、たずねる文に合わない / 「すべてのこと」の意味で、内容に合わない / 1語だけでは「何か」の意味にならない / 疑問文で「何か」をたずねるときの語

u@tg26-2 Please help ___ to some cookies.
> you / *yourself / your / yours
= クッキーを自由に取って食べてください。
~ setPhrase:自由に取って食べるは help yourself to
! 食べ物をすすめるときは help yourself to 〜「自由に取って食べてください」と言います。
- 「あなた自身」を表す形にする必要がある / help yourself to で「自由に取って食べる」になる / うしろに名詞が必要な形なので使えない / 「あなたのもの」の意味で、内容に合わない

o@ue8-3 Both of my parents like watching baseball games.
= 両親は2人とも野球の試合を見るのが好きです。
~ Both of my＋複数名詞
! 「両親は2人とも」は Both of my parents です。複数なので動詞は like とし、watching baseball games を続けます。

o@tg25-3 Would you like another cup of tea?
+ other
= 紅茶をもう1杯いかがですか。
~ 「もう1つの」は another
! 「もう1杯の紅茶」は another cup of tea です。other は「1つの」の意味をふくまないので、ここでは使いません。

r@ue8-2 My father and mother can speak French. => ___ of my parents can speak French.
> All / Neither / *Both / One
= 父も母もフランス語を話すことができます。
~ 「父も母も」を Both of に言いかえる
! 父と母の2人ともが話せるので、「両方」を表す Both を使います。3人以上なら All になります。
- 3人以上の「全員」に使う語 / 「どちらも〜ない」の意味で、反対の内容になる / 2人とも話せることを表している / 1人だけが話せるという意味になってしまう

r@hk8-3 I didn’t eat anything this morning. => I ate ___ this morning.
> something / anything / everything / *nothing
= 今朝は何も食べませんでした。
~ not 〜 anything を nothing に言いかえる
! not 〜 anything は「何も〜ない」です。nothing の1語に否定の意味が入っているので、動詞は肯定の形にします。
- 「何かを食べた」となり、反対の意味になる / 肯定文では「何も〜ない」を表せない / 「全部食べた」となり、意味が変わる / 1語で「何も〜ない」を表している

d@ue8-4 A: Did you go to the concert with someone? / B: No, ___
> I went there with Yumi. / *I went by myself. / everyone went there. / I didn’t like it.
= A: だれかとコンサートに行きましたか。 B: いいえ、1人で行きました。
~ 「1人で」は by myself
! No と答えているので、だれとも行っていません。「1人で」は by myself で表します。
- ユミと行ったことになり、No と合わない / 「1人で」と答えて、No に合う / みんなが行った話で、だれと行ったかに答えていない / 感想を言っていて、質問の答えにならない

f@kt7-1 The children made this cake by ___. (they)
> them / their / theirs / *themselves
= その子どもたちは自分たちだけでこのケーキを作りました。
~ by oneself の形
! 「自分たちだけで」は by のうしろを -self の形にします。主語が The children で複数なので themselves です。
- 「彼らによって」の意味で、主語と別の人になる / うしろに名詞が必要な形なので使えない / 「彼らのもの」の意味で、内容に合わない / by themselves で「自分たちだけで」になる

# prep|前置詞
c@ue8-6 He is famous ___ his beautiful pictures of mountains.
> of / to / *for / with
= 彼は美しい山の写真で有名です。
~ 有名な理由は famous for
! 「〜で有名だ」と理由を言うときは be famous for 〜 です。うしろには有名である理由が来ます。
- 有名な理由を表すときに of は使わない / famous to は「〜に知られている」で理由ではない / うしろに有名な理由を続けることができる / 有名な理由を表すときに with は使わない

c@ke8-1 I have to finish this work ___ Friday.
> until / in / *by / during
= この仕事を金曜日までに終えなければなりません。
~ 締め切りの「までに」は by
! 「金曜日までに終える」は締め切りです。締め切りは by、「金曜日までずっと」と続くときは until を使います。
- 「〜までずっと」の意味で、終えるという動作に合わない / 曜日の前に in は使わない / 「〜までに」と締め切りを表している / 「〜の間」の意味で、締め切りを表せない

c@kn6-3 She went out of the room ___ saying goodbye.
> with / by / for / *without
= 彼女はさよならも言わずに部屋を出て行きました。
~ 「〜しないで」は without 〜ing
! 「〜しないで」は without＋ing 形です。without に「〜なしで」という否定の意味が入っています。
- 「〜と・〜を使って」の意味で、否定にならない / 「〜することによって」の意味で、内容に合わない / 「〜のために」の意味で、内容に合わない / 「言わないで」という否定の意味になる

u@tg26-2 Please turn ___ the light when you leave the room.
> up / *off / in / into
= 部屋を出るときは明かりを消してください。
~ phrasal:明かりを消すは turn off
! 明かりや電気製品を「消す」は turn off です。反対に「つける」は turn on と言います。
- turn up は「音などを大きくする」の意味になる / turn off で「消す」という意味になる / turn in は「提出する」の意味になる / turn into は「〜に変わる」の意味になる

o@ue7-3 I am looking forward to the school trip.
= 私は修学旅行を楽しみにしています。
~ look forward to のまとまり
! 「〜を楽しみに待つ」は look forward to 〜 です。進行形 am looking のあとに forward to を続け、楽しみな物を置きます。

o@tg26-3 My house is close to the city library.
+ from
= 私の家は市立図書館の近くにあります。
~ 「〜の近く」は close to
! 「〜の近くに」は close to 〜 と言います。日本語の「〜から近い」につられて from を使わないようにします。

r@ue8-2 Aki lent me this umbrella. => I borrowed this umbrella ___ Aki.
> to / by / for / *from
= アキは私にこのかさを貸してくれました。
~ lend を borrow 〜 from に言いかえる
! 「アキが貸した」は「私がアキから借りた」と同じです。borrow のうしろで「〜から」を表すのは from です。
- 「アキへ借りた」となり、意味が通らない / 「アキによって」となり、借りた相手を表せない / 「アキのために」となり、意味が変わる / 「アキから」と借りた相手を表している

r@tg25-2 We enjoyed the summer vacation in Okinawa. => We had a good time in Okinawa ___ the summer vacation.
> while / *during / among / since
= 私たちは夏休みを沖縄で楽しみました。
~ 期間の名詞の前は during
! 「夏休みの間に」と言うとき、うしろが名詞なら during を使います。while のうしろには〈主語＋動詞〉が必要です。
- うしろに主語と動詞が必要な語なので合わない / 名詞の前で「〜の間に」を表す / 3つ以上のものの「中で」を表す語なので合わない / 「〜以来」の意味で、had には合わない

d@mi7-1 A: What are you looking for? / B: ___
> At the picture on the wall. / After my little sister. / *My glasses. I put them somewhere. / Like my mother.
= A: 何をさがしているのですか。 B: めがねです。どこかに置いたんです。
~ look for の意味をつかんで答える
! look for 〜 は「〜をさがす」です。さがしている物を答えた My glasses が合います。look at や look after と区別します。
- look at「見る」の質問に合う答え / look after「世話をする」の質問に合う答え / さがしている物を答えていて、質問に合う / look like「似ている」の質問に合う答え

f@na8-2 My brother is good at ___ stories. (write)
> write / wrote / to write / *writing
= 兄は物語を書くのが得意です。
~ be good at のうしろの動詞
! at は前置詞なので、うしろの動詞は ing 形にします。write は e を取って ing を付け、writing とつづります。
- 前置詞 at のうしろに原形は置けない / 前置詞 at のうしろに過去形は置けない / 前置詞 at のうしろに to＋原形は置けない / 前置詞 at のうしろの正しい ing 形

# tag|付加疑問
c@ue8-6 Your sister can play the violin, ___?
> can she / doesn’t she / *can’t she / isn’t she
= お姉さんはバイオリンをひけますよね。
~ can の文には can’t を付ける
! 前の文が can の肯定文なので、付加疑問は否定にします。主語 Your sister を代名詞の she に変えて can’t she とします。
- 前が肯定文なので、うしろは否定にする必要がある / 前の文に can があるので does は使わない / can の肯定文に合う、否定の形になっている / 前の文に can があるので be動詞は使わない

c@ke8-1 Tom didn’t come to school yesterday, ___?
> didn’t he / *did he / does he / was he
= トムは昨日学校に来ませんでしたね。
~ 否定文のうしろは肯定の付加疑問
! 前の文が didn’t の否定文なので、付加疑問は肯定の did he にします。前が否定なら、うしろは肯定です。
- 前が否定文なので、うしろも否定にはできない / 否定の過去の文に合う、肯定の形になっている / 過去の文なので現在形の does は合わない / 一般動詞の文なので be動詞は使わない

c@kn6-3 Let’s have lunch together, ___?
> don’t we / will you / *shall we / do we
= いっしょに昼ごはんを食べましょうね。
~ Let’s の文には shall we
! Let’s で始まるさそう文には、いつも shall we? を付けます。ふつうの文のような作り方はしません。
- Let’s の文に don’t we は付けない / 命令文に付ける形で、Let’s の文には合わない / Let’s の文に付ける決まった形になる / Let’s の文に do we は付けない

u@ue7-6 You are tired ___ waiting, aren’t you?
> in / *of / at / to
= 待つのにあきましたよね。
~ adjPrep:〜にあきているは be tired of
! 「〜にあきている」は be tired of 〜 です。of のうしろに動詞を置くときは ing 形にします。
- tired のうしろに「〜に」の意味で in は使わない / be tired of で「〜にあきている」になる / tired のうしろに at は使わない / tired のうしろに to＋ing 形は続けない

o@ue8-3 You don’t have any brothers, do you?
= あなたには兄弟がいませんよね。
~ 否定文＋肯定の付加疑問の並び
! まず You don’t have any brothers と否定文を作り、コンマのうしろに肯定の do you を付けます。

o@tg25-3 This movie was really exciting, wasn’t it?
+ this
= この映画は本当にわくわくしましたね。
~ 付加疑問の主語は代名詞
! 付加疑問の主語には代名詞を使います。This movie は it に変えて wasn’t it とするので、this は使いません。

r@hk8-3 I think you like dogs. Am I right? => You like dogs, ___?
> do you / aren’t you / *don’t you / right you
= あなたは犬が好きだと思います。合っていますか。
~ 「合っていますか」を付加疑問に言いかえる
! 自分の考えを確かめる文は、付加疑問「〜ですよね」で言えます。like の肯定文なので don’t you を付けます。
- 前が肯定文なので、うしろは否定にする必要がある / like は一般動詞なので be動詞は使わない / 一般動詞の肯定文に合う付加疑問になる / 付加疑問は don’t you のように「助動詞＋主語」で作る

r@ue8-2 It is a beautiful day, isn’t it? => ___ a beautiful day it is!
> How / Very / So / *What
= とてもよい天気ですね。
~ 付加疑問の同意を感嘆文に言いかえる
! 「よい天気ですね」と気持ちを伝える文です。a beautiful day と名詞があるので、What で始まる感嘆文にできます。
- うしろに名詞があるときは How を使わない / a beautiful day it is とは続けられない / so のうしろに a beautiful day は置けない / What＋a＋形容詞＋名詞の感嘆文になる

d@mi7-1 A: You aren’t from Canada, are you? / B: ___ I’m from Australia.
> *No, I’m not. / Yes, I am. / No, I am. / Yes, I’m not.
= A: あなたはカナダの出身ではないですよね。 B: はい、ちがいます。オーストラリアの出身です。
~ 否定の付加疑問への答え方
! カナダの出身ではないので、英語では No, I’m not. と答えます。日本語の「はい」につられて Yes にしません。
- 内容が否定なので No で答えるのが正しい / カナダの出身だという意味になり、あとと合わない / No のうしろに肯定の形は続けない / Yes のうしろに否定の形は続けない

f@na8-2 Your parents enjoyed the party, ___ they? (do)
> don’t / did / *didn’t / weren’t
= ご両親はパーティーを楽しみましたよね。
~ 過去の一般動詞の付加疑問
! enjoyed が過去形で肯定文なので、do を過去の否定の形 didn’t にします。主語はもう they になっています。
- enjoyed が過去形なので現在形は合わない / 前が肯定文なので、うしろは否定にする必要がある / 過去の肯定文に合う、否定の形になっている / 一般動詞の文なので be動詞は使わない

# exclamation|感嘆文
c@hk8-1 ___ a cute dog this is!
> How / *What / Which / Very
= これはなんてかわいい犬なのでしょう。
~ a＋形容詞＋名詞なら What
! うしろに a cute dog と名詞があります。名詞をふくむまとまりを強めるときは What で始めます。
- 形容詞か副詞だけが続くときに使う / 名詞をふくむまとまりの前に置く / 「どちらの」の意味で、感嘆文を作れない / very は a の前に置くことができない

c@ue8-6 ___ fast your brother runs!
> What / What a / *How / So
= お兄さんはなんて速く走るのでしょう。
~ 副詞だけが続けば How
! うしろの fast は「速く」という副詞で、名詞がありません。副詞や形容詞だけを強めるときは How を使います。
- うしろに名詞がないので What は使えない / a のうしろに名詞がないので使えない / 副詞 fast だけを強める感嘆文になる / 感嘆文の始めには So でなく How を使う

c@ke8-1 ___ kind people they are!
> *What / How / What a / How a
= 彼らはなんて親切な人たちなのでしょう。
~ 複数名詞なら a のない What
! kind people と名詞があるので What を使います。people は複数なので、a は付けません。
- 名詞をふくみ、複数なので a を付けない / 名詞の people があるので How は使えない / people は複数なので a は付けられない / How のうしろに a＋名詞の形は置かない

u@tg26-2 What a ___! I missed the last bus.
> sad / shy / *shame / sorry
= なんて残念なんだ。最終バスに乗りおくれた。
~ setPhrase:残念だは What a shame!
! 「なんて残念なんだ」は What a shame! と言う決まった言い方です。a のうしろには名詞の shame を置きます。
- 「悲しい」という形容詞で、What a だけのあとに置けない / 「はずかしがりの」という形容詞で、a のあとに続かない / What a shame で「残念だ」という気持ちになる / 形容詞なので、What a のうしろに置けない

o@ue8-3 How beautiful the stars are tonight!
= 今夜は星がなんて美しいのでしょう。
~ How で始まる文の語順（主語が複数）
! How のすぐうしろに形容詞の beautiful を置き、そのあとは the stars are とふつうの文の順にします。

o@tg25-3 What an interesting book you have!
+ how
= あなたはなんておもしろい本を持っているのでしょう。
~ What an＋形容詞＋名詞＋主語＋動詞
! 名詞の book があるので What を使います。an interesting book とまとめ、うしろに you have を続けます。

r@ue8-2 This mountain is very high. => ___ this mountain is!
> What high / *How high / How a high / What a high
= この山はとても高いです。
~ very＋形容詞を How で言いかえる
! very high を強く言う文にします。形容詞 high だけで名詞がないので、How high とまとめて前に出します。
- 名詞がないので What は使えない / 形容詞だけを How で強めている / 名詞がないので a は使えない / a high のうしろに名詞が足りない

r@tg25-2 How well Emi sings! => What a good ___ Emi is!
> sing / song / *singer / singing
= エミはなんて上手に歌うのでしょう。
~ How の感嘆文を What の感嘆文に言いかえる
! 「なんて上手に歌うのか」を「なんて上手な歌い手なのか」に言いかえます。a good のうしろは人を表す singer です。
- 動詞なので a good のうしろに置けない / 「エミはよい歌だ」という意味になってしまう / 「歌う人」を表し、エミの説明になる / 「歌うこと」の意味で、エミの説明にならない

d@ue8-4 A: Look! I made this cake for you. / B: ___ Thank you so much.
> What time is it now? / How do you make it? / That’s too bad. / *How nice of you!
= A: 見て。あなたのためにこのケーキを作ったの。 B: なんて親切なの。どうもありがとう。
~ 親切に感動したときの How nice of you!
! お礼を言っているので、相手の親切に感動する言葉が合います。How nice of you! は「なんて親切なの」です。
- 時刻をたずねていて、お礼につながらない / 作り方をたずねていて、すぐあとのお礼に合わない / 「お気の毒に」という言葉で、場面に合わない / 相手の親切に感動した言葉で、お礼につながる

f@na8-2 What big ___ this elephant has! (ear)
> ear / *ears / an ear / earing
= このゾウはなんて大きな耳をしているのでしょう。
~ What に a がなければ複数形
! What のうしろに a がないので、数えられる名詞は複数形にします。ゾウの耳は2つあるので ears です。
- a がないので単数形は使えない / a がないことと、耳が2つあることに合う / big のうしろに an は置けない / 名詞に ing は付けない

# usedto|used to
c@ue8-6 There ___ be a small shop on this corner.
> uses to / is used to / *used to / was used to
= この角には昔、小さな店がありました。
~ 「昔は〜があった」は There used to be
! 「昔は〜があった（今はない）」は There used to be 〜 で表します。used to のうしろは原形の be です。
- used to は s を付けた形にはならない / 「〜するために使われる」の意味になり合わない / 今はない昔の状態を表している / 「〜に慣れていた」などの形で、内容に合わない

c@ke8-1 My father used to ___, but he doesn’t now.
> smoking / smoked / *smoke / smokes
= 父は以前たばこをすっていましたが、今はすいません。
~ used to のうしろは原形
! used to は「以前はよく〜した」です。うしろには動詞の原形を置くので smoke とします。
- used to のうしろに ing 形は置けない / used to のうしろに過去形は置けない / used to のうしろの正しい原形 / used to のうしろの動詞に s は付けない

c@kn6-3 I ___ to like carrots, but now I love them.
> am not used / *didn’t use / don’t use / wasn’t used
= 私は以前ニンジンが好きではありませんでしたが、今は大好きです。
~ used to の否定文
! 「以前は〜しなかった」は didn’t use to 〜 とします。did を使うので、used の d を取って use にします。
- be used to は「〜に慣れている」で、うしろに原形は続かない / did を使った否定文の正しい形になる / 以前のことなので現在形は合わない / 「使われなかった」などの意味になり合わない

u@tg26-2 I used to go fishing with my father ___ a child.
> like / for / *as / to
= 子どものころ、私はよく父とつりに行きました。
~ setPhrase:子どものころは as a child
! 「子どものころに」は as a child と言います。when I was a child を短くした意味になります。
- 「子どものように」の意味になり合わない / 「子どものために」の意味になり合わない / as a child で「子どものころに」になる / 「子どもへ」の意味になり合わない

o@ue8-3 We used to play in that park after school.
& used to play after school in that park
= 私たちは放課後にあの公園でよく遊んだものです。
~ used to＋原形＋場所＋時
! used to のうしろに原形の play を置き、場所の in that park、時の after school の順に続けます。

o@tg25-3 Did you use to live in this village?
+ used
= あなたは以前この村に住んでいたのですか。
~ used to の疑問文
! 疑問文は Did＋主語＋use to＋原形です。Did が過去を表すので used は使わず、use のほうを選びます。

r@ue8-2 My uncle lived in China before, but he doesn’t live there now. => My uncle ___ in China.
> lives / *used to live / is living / was used to live
= おじは以前中国に住んでいましたが、今は住んでいません。
~ 「以前は〜、今はちがう」を used to に言いかえる
! 「以前は住んでいたが、今はちがう」は used to live の1つの形で表せます。今との差まで伝わります。
- 今も住んでいるという意味になってしまう / 以前はそうで今はちがうことを1つで表す / 今住んでいるという意味になってしまう / 「住むために使われた」の形で、意味が合わない

r@hk8-3 She was shy when she was young, but now she isn’t. => She ___ shy.
> is used to / uses to be / *used to be / used to
= 彼女は若いころはずかしがりでしたが、今はちがいます。
~ 昔の状態を used to be に言いかえる
! 今とはちがう昔の状態なので used to を使います。shy は形容詞なので、前に be が必要で、used to be とします。
- 「〜に慣れている」の形で、shy に続かない / used to は s を付けた形にはならない / 昔の状態を表し、形容詞 shy にも続く / 形容詞の前に必要な be が足りない

d@ue8-4 A: Do you play the piano? / B: ___ But I stopped five years ago.
> Yes, I play it now. / *I used to. / I’m going to. / No, I never played it.
= A: ピアノをひきますか。 B: 以前はひいていました。でも5年前にやめました。
~ I used to. と短く答える
! 5年前にやめたので、以前はひいていたと分かります。I used to. のうしろには play the piano が省かれています。
- 今もひくという意味で、やめた話に合わない / 以前はひいていたと答えて、あとの文に合う / これからひく予定の話で、やめた話に合わない / 一度もひいていない意味で、やめた話に合わない

f@na8-2 There used to ___ many fireflies along this river. (be)
> are / were / been / *be
= この川ぞいには昔、ホタルがたくさんいました。
~ There used to のうしろの be
! used to のうしろは必ず原形なので、be のまま使います。many fireflies に合わせて are や were にしません。
- used to のうしろに are は置けない / used to のうしろに過去形は置けない / used to のうしろに過去分詞は置けない / used to のうしろなので原形のままにする
`)
