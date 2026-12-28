// 大学入試をもとにした文法・語法の追加の問題（準2級の26単元×5問、requests/2026-12-27-university-exam-expand.json）。
// 書き方は build.js。番号は level-pre2.js の10問のあと（11〜15）に続く。
import { examQuestions } from './build.js'

export const GRAMMAR_EXAM_PRE2_MORE = examQuestions('pre2', `
# pastperf|過去完了
c@kd-2 The street was quiet because all the shops ___ by the time the parade ended.
> close / *had closed / have closed / are closing
= パレードが終わるころには店が全部閉まっていたので、通りは静かでした。
~ by the time＋過去形と組む過去完了
! パレードが終わったのが過去で、店が閉まったのはそれより前です。by the time＋過去形に合わせて had closed とします。
- 現在形なので、過去の was や ended と時が合わない / 終わった時までに閉まり終えていたことを表す / 今とつながる形なので、過去の ended と合わない / 今していることを表す形で、過去の話に合わない

c@kd-1 Mia found the umbrella that she ___ on the bus a week before.
> leaves / has left / *had left / was left
= ミアは1週間前にバスに置き忘れた傘を見つけました。
~ a week before は過去の時から見た「前」
! a week before は「見つけた時より1週間前」です。found より前のことなので had left とします。
- 現在形なので、過去の found より前のことを表せない / 今とつながる形なので、過去の時より前のことに合わない / 見つけた時より前に置き忘れたことを表す / 受け身なので「彼女が置き去りにされた」となる

r@cr-4 I had hardly sat down when the phone rang.
> I sat down long after the phone rang. / I was sitting there for hours before the phone rang. / I did not sit down because the phone rang. / *The phone rang almost as soon as I sat down.
= 私が座るか座らないかのうちに電話が鳴りました。
~ had hardly 〜 when … は「〜するとすぐに」
! had hardly 〜 when … は「〜したとたんに…した」という意味です。座ってすぐに電話が鳴った、という文を選びます。
- 電話が鳴ったあとに座ったことになり、順番が反対になる / 何時間も座っていたことになり、「すぐに」に合わない / 座らなかったことになるが、もとの文では座っている / 座ってすぐに電話が鳴ったという同じ内容になる

d@sk-4 A: Why didn’t you join us for lunch yesterday? / B: ___
> I will eat with you soon. / *I had already eaten at home. / I have never had lunch. / I am going to have lunch now.
= A: 昨日はどうして私たちとお昼を食べなかったの。 B: もう家で食べていたんだ。
~ 断った理由を過去の時より前のことで言う
! 昨日のお昼にさそわれた時には、もう食べ終えていました。過去の時より前のことなので had already eaten で答えます。
- これからの話で、昨日行かなかった理由にならない / さそわれた時にはもう食べていたという理由になる / 昼食を食べたことがないとなり、答えとして不自然 / 今から食べる話で、昨日の理由にならない

o@sk-3 She told me that [she had never seen such a large] whale.
= 彼女は、そんなに大きなクジラは見たことがなかったと私に言いました。
~ told me that のあとの had never＋過去分詞
! 言った時までの経験なので had never seen とします。never は had と過去分詞の間に置き、such は a の前に来ます。

# perfprog|現在完了進行形
c@kd-2 “Your eyes are red.” “I ___ onions.”
> cut / was cut / *have been cutting / had cut
= 「目が赤いですよ。」「玉ねぎをずっと切っていたんです。」
~ 今のようすの原因になる動作
! 今の目の赤さは、ついさっきまで続いていた動作の結果です。have been cutting で「ずっと切っていた」と表します。
- ふだんの習慣か過去の1回の話になり、今の目の赤さと結び付きにくい / 「私が切られた」という受け身の意味になる / 今まで続いた動作が今のようすの原因になっている / 過去のある時より前の話になり、今のようすに合わない

r@cr-4 It started raining two days ago, and it is still raining.
> It rained two days ago. / *It has been raining for two days. / It will rain for two days. / It had rained hard two days before.
= 2日前に雨が降り始め、今もまだ降っています。
~ started と still を1つの文にまとめる
! 「2日前に始まり、今も続いている」は、for two days を使って has been raining と1つの文で言えます。
- 2日前に降ったことだけを言い、今も続くことを表せない / 2日間ずっと降り続いて今に至ることを表す / これから2日間降るという先の話になる / 過去のある時より2日前の話になり、今とつながらない

d@sk-4 A: You speak Spanish so well! / B: Thanks. ___
> I started it next year. / I have no interest in it. / I will stop it yesterday. / *I’ve been taking lessons for five years.
= A: スペイン語がとても上手ですね。 B: ありがとう。5年間レッスンを受けているんです。
~ 上手な理由を続けてきたことで答える
! 上手だとほめられたので、今まで続けてきたことを答えます。I’ve been taking lessons for five years. が合います。
- next year と過去形の started は時が合わない / 興味がないと言うのは、お礼のあとの答えに合わない / will と yesterday は時が合わない / 今まで5年間続けてきたことが上手な理由になる

f@ai-4 How long has the baby been ___? (cry)
> cry / cried / *crying / cries
= 赤ちゃんはどのくらい泣いているのですか。
~ How long の問いの been のうしろの形
! 泣き始めてから今まで続く動作なので has been crying です。疑問文でも been のうしろは crying の形になります。
- been のうしろに原形は置けない / been cried は受け身で「泣かれる」となり合わない / has been のうしろで、続く動作を表す / been のうしろに s の付いた形は置けない

e@c5-3 {My sister} {*is studying=>has been studying} abroad {since} {last September}.
= 姉は去年の9月からずっと留学しています。
~ since があれば is 〜ing ではなく has been 〜ing
! since last September は「去年の9月から今まで」です。is studying では始まりから今までを表せないので、has been studying に直します。
- この文の主語として正しく置かれている / 去年の9月から今までなので has been studying にする必要がある / 「〜から」と始まりを表す語として正しい / since のうしろで始まった時を表して正しい

# habit|過去の習慣
c@kd-2 This river ___ clean enough to swim in, but now it is polluted.
> would be / was used to be / *used to be / uses to be
= この川は昔は泳げるほどきれいでしたが、今は汚れています。
~ 今とちがう昔の状態は used to be
! 昔の状態を今と比べているので used to be とします。would は昔くり返した動作に使い、状態には使いません。
- would は昔の状態を表すのには使えない / used to be に was は付けない / 今とちがう昔の状態を表している / used to は主語が何でも uses にはならない

r@cr-4 My father doesn’t smoke anymore.
> *My father used to smoke. / My father is used to smoking. / My father has never smoked. / My father started smoking recently.
= 父はもうたばこを吸いません。
~ not 〜 anymore は「昔はしていた」と同じ
! 「もう吸わない」は、昔は吸っていたことを表します。used to smoke は「昔は吸っていた（今は吸わない）」なので同じ内容です。
- 昔は吸っていて今は吸わないという同じ内容になる / 吸うことに慣れているという意味で、今も吸うことになる / 一度も吸ったことがないとなり、昔の話と合わない / 最近吸い始めたとなり、内容が反対になる

d@sk-4 A: What did you do on weekends when you lived by the sea? / B: ___
> I am going fishing this weekend. / *I would often go fishing with my uncle. / I am used to fishing now. / I have to go fishing.
= A: 海の近くに住んでいたころ、週末は何をしていたの。 B: よくおじとつりに行ったものだよ。
~ 昔の週末の過ごし方を would often で答える
! when you lived by the sea と昔の習慣を聞いています。would often go で「よく行ったものだ」と答えます。
- 今週末の予定で、昔の話の答えにならない / 昔くり返したことを思い出して答えている / 今つりに慣れているという話で、昔の週末に合わない / 今の義務の話で、昔の過ごし方の答えにならない

s@ai-5 On summer evenings, we {would} sit on the porch and tell stories.
> I knew he would be late. / Would you open the window? / *My grandfather would take a walk after dinner. / I would buy it if I had money.
= 夏の夕方には、私たちはよくベランダに座って話をしたものでした。
~ would の「よく〜したものだ」を見分ける
! 下線の would は、昔くり返した動作を表します。祖父が夕食後によく散歩したという文の would が同じ使い方です。
- knew に合わせて will が過去形になった would / ていねいに頼むときの would / 昔くり返した動作を表す would で、同じ使い方 / もし〜ならという想像の結果を表す would

o@sk-3 There [used to be a small bakery on] this corner.
= この角には昔、小さなパン屋がありました。
~ There used to be＋名詞＋場所
! 「昔は〜があった」は There used to be 〜 です。used to のうしろは原形の be になります。

# usedto|used to / be used to
c@kd-2 I was tired at first, but I’ve gotten used to ___ the night shift.
> work / worked / have worked / *working
= 初めは疲れましたが、夜の勤務で働くことに慣れました。
~ have gotten used to のうしろも ing 形
! get used to の to は前置詞です。うしろに動詞を置くときは working の形にします。
- 前置詞の to のうしろに原形は置けない / 前置詞の to のうしろに過去形は置けない / 前置詞の to のうしろに have は置けない / 前置詞の to のうしろで名詞の働きをする

r@cr-4 Driving on the left is not strange to me anymore.
> I used to drive on the left. / *I am used to driving on the left. / I am not allowed to drive on the left. / This car is used to drive on the left.
= 左側を運転することは、私にはもう変な感じがしません。
~ 「もう変でない」は be used to 〜ing
! 「もう変な感じがしない」は「慣れている」ということです。I am used to driving で同じ内容になります。
- 昔は左側を運転していたとなり、今の慣れを表さない / 左側の運転に慣れているという同じ内容になる / 許されていないという話になり、内容がちがう / 車が何かに使われるという意味になり、内容がちがう

d@sk-4 A: Does your new roommate’s music bother you? / B: Not really. ___
> *I’ve gotten used to it. / I used to it. / It is used to me. / I used it to sleep yesterday.
= A: 新しいルームメートの音楽は気になる？ B: それほどでも。もう慣れたよ。
~ 気にならない理由を get used to で言う
! 「気にならない」のあとなので、「もう慣れた」と続けます。I’ve gotten used to it. が正しい形です。
- 慣れたので気にならないという流れに合う / used to のうしろに動詞がなく、文にならない / 「それが私に慣れている」となり、主語が反対になる / 音楽を使って眠ったという話で、慣れたという意味にならない

c@ck-2 I ___ like natto, but now I eat it every morning.
> am not used to / *didn’t use to / don’t used to / wasn’t used
= 昔は納豆が好きではありませんでしたが、今は毎朝食べています。
~ used to の否定は didn’t use to
! 「昔は〜ではなかった」は didn’t use to＋原形です。did を使うので、used は use にもどります。
- 今慣れていないという意味で、うしろに原形も置けない / 昔はそうでなかったことを表す正しい形 / don’t のうしろに used は置けず、今の話になってしまう / 「使われなかった」という受け身になり、原形とつながらない

e@cb-3 {This knife} {*is used to cutting=>is used to cut} bread, so {please don’t} {open} boxes with it.
= このナイフはパンを切るのに使われるので、箱を開けるのには使わないでください。
~ 道具が「使われる」なら to＋原形
! ナイフは「切るために使われる」物です。慣れているという意味ではないので、is used to cut に直します。
- この文の主語として正しく置かれている / 「切るために使われる」なので is used to cut にする必要がある / 「〜しないでください」という頼み方として正しい / don’t のうしろの原形として正しい

# hadbetter|had better
c@kd-2 You had better ___ him about the change right away, or he’ll be upset.
> telling / to tell / told / *tell
= 変更のことをすぐに彼に伝えたほうがいいよ。さもないと彼は怒るよ。
~ had better＋原形＋or のつながり
! had better のうしろは動詞の原形なので tell です。or は「さもないと」と、しないときの悪い結果を続けます。
- had better のうしろに ing 形は置けない / had better のうしろに to は入れない / had better のうしろに過去形は置けない / had better のうしろに置ける原形で正しい

r@cr-4 It would be wise to check the train times before you leave.
> You don’t have to check the train times before you leave. / You used to check the train times before you left. / *You had better check the train times before you leave. / You must have checked the train times before you left.
= 出かける前に電車の時刻を調べておくのがかしこいでしょう。
~ 「〜するのがかしこい」を had better で言う
! 「調べるのがかしこい」は「調べたほうがよい」という助言です。had better check で同じ内容になります。
- 調べなくてよいとなり、助言が反対になる / 昔は調べていたという習慣の話になる / 調べたほうがよいという同じ助言になる / 調べたにちがいないという過去の推量になる

d@sk-4 A: The sky looks dark in the west. / B: You’re right. ___
> We had better not hurry. / We’d better to run. / *We’d better bring in the laundry. / We were better at home.
= A: 西の空が暗いね。 B: 本当だ。洗濯物を取りこんだほうがいいね。
~ 天気の変化を見てすぐすることを言う
! 雨が降りそうなので、すぐにしたほうがよいことを言います。We’d better＋原形の bring が正しい形です。
- 急がないほうがよいとなり、雨が近いことに合わない / had better のうしろに to は入れない / 雨の前にすることを正しい形で言っている / 「家のほうが調子がよかった」という別の意味になる

o@sk-3 We had better start preparing for the test today.
= 私たちは今日から試験の準備を始めたほうがよい。
& had better start preparing today for the test
~ had better start＋〜ing の並び
! had better のうしろに原形の start を置き、start のうしろに preparing for と続けます。

e@ch-6 {It’s very late}, so {you’d} better {*calling=>call} {your parents} now.
= もうとても遅いので、すぐに両親に電話したほうがいいですよ。
~ you’d better のうしろは ing 形にしない
! you’d better は you had better の短い形です。うしろは原形なので、calling を call に直します。
- 理由になる時刻の言い方として正しい / you had の短い形として正しい / had better のうしろなので原形の call にする必要がある / 電話する相手を表す目的語として正しい

# causative|使役・知覚
c@kd-2 The coach made the players ___ around the field ten times.
> running / to run / ran / *run
= 監督は選手たちにグラウンドを10周走らせました。
~ make＋人のうしろは to のない原形
! make＋人＋原形で「（無理にでも）〜させる」です。players のうしろは原形の run になります。
- make＋人のうしろに ing 形は置けない / make＋人のうしろに to は入れない / make＋人のうしろに過去形は置けない / make＋人のうしろに置ける原形で正しい

r@cr-4 The dentist pulled out my bad tooth yesterday.
> I pulled out my bad tooth yesterday. / I had the dentist’s tooth pulled out yesterday. / *I had my bad tooth pulled out yesterday. / I made my tooth bad yesterday.
= 昨日、歯医者さんが私の悪い歯を抜きました。
~ してもらったことを have＋物＋過去分詞で言う
! 歯は「抜かれる」側なので、had my bad tooth pulled out で「抜いてもらった」となり、同じ内容です。
- 自分で抜いたことになり、した人がちがう / 歯医者さんの歯を抜いてもらったことになる / 歯を抜いてもらったという同じ内容になる / 歯を悪くしたという別の話になる

d@sk-4 A: Did you hear Tom come in last night? / B: No, ___
> *I didn’t hear him come in at all. / I heard him to come in late at night. / I wasn’t heard by him coming in at all. / I let him to come in.
= A: 昨日の夜、トムが帰ってきたのが聞こえた？ B: いや、帰ってきたのは全然聞こえなかったよ。
~ hear＋人＋原形を否定の答えに使う
! No と答えたので「聞こえなかった」と続けます。hear＋人＋原形で hear him come in とします。
- No に合い、hear＋人＋原形の形も正しい / No に合わず、hear のうしろに to も入れない / 「彼に聞かれなかった」となり、質問の答えにならない / let のうしろに to は入れず、聞こえたかの答えにもならない

f@ai-4 I was so tired that I felt my eyes ___. (close)
> to close / *closing / closes / be closed
= とても疲れていて、目が閉じていくのを感じました。
~ feel＋物＋〜ing でようすを表す
! feel＋物＋〜ing で「〜していくのを感じる」です。目がだんだん閉じていくようすなので closing とします。
- feel＋物のうしろに to は入れない / 閉じていく途中のようすを表している / feel＋物のうしろに s の付いた形は置けない / 感じたのはようすで、be のまま置くことはできない

e@cb-3 {My parents} {wouldn’t let} {me} {*went=>go} to the concert alone.
= 両親は私を1人でコンサートに行かせてくれませんでした。
~ wouldn’t let＋人のうしろの原形
! let＋人＋原形で「〜させてあげる」です。過去の話でも let のうしろの動詞は原形なので、went を go に直します。
- この文の主語として正しく置かれている / 「させてくれなかった」という否定の形として正しい / let のうしろで「〜に」にあたる人を表して正しい / let＋人のうしろなので原形の go にする必要がある

# itfor|it...to/for
c@kd-2 It is natural ___ parents to worry about their children.
> of / with / *for / by
= 親が子どもの心配をするのは当然です。
~ 事がらを言う形容詞なら for
! 「当然だ」は人の性質ではなく事がらの判断です。to worry をする人は for parents と表します。
- of は kind など人の性質を言う形容詞といっしょに使う / with では to 以下をする人を表せない / to 以下の動作をする人を正しく表している / by では to 以下をする人を表せない

r@cr-4 To finish this work in a day is impossible.
> It is possible to finish this work in just a day. / *It is impossible to finish this work in a day. / This work is finished in a day. / It took a day to finish this work.
= この仕事を1日で終えるのは不可能です。
~ 長い主語を it で受けて言いかえる
! 主語の To finish 〜 が長いので、先に It を置いて to 以下をうしろに回します。It is impossible to 〜 で同じ内容です。
- 可能だとなり、内容が反対になる / 主語を it に変えただけで、同じ内容になる / 1日で終わると言っていて、不可能という話に合わない / 1日かかったという過去の話になる

d@sk-4 A: Should I tell the teacher I broke the cup? / B: Yes. ___
> It would be honest for you break it. / It was careless of the cup. / It is impossible to tell you. / *It’s important to tell the truth.
= A: カップを割ったこと、先生に言ったほうがいいかな。 B: うん。本当のことを言うのが大切だよ。
~ 助言の理由を It’s important to で言う
! Yes（言ったほうがいい）の理由になる文を選びます。It’s important to＋原形で「〜するのが大切だ」となります。
- 割ることの話になり、for you のうしろの to もない / カップが不注意だったとなり、意味が通らない / 「あなたに言うのは無理だ」となり、助言に合わない / 正直に言うほうがよい理由になっている

o@sk-3 It is dangerous for children to swim here.
= 子どもたちがここで泳ぐのは危険です。
~ It is dangerous for 人 to の並び
! It is のうしろに形容詞の dangerous、する人の for children、することの to swim の順に置きます。

s@ai-5 {It} was difficult to find a parking space near the stadium.
> It is about five kilometers to the station. / *It is fun to cook with friends. / I bought a bag, but it was too small. / It was raining when I got up.
= スタジアムの近くに駐車場を見つけるのは難しかった。
~ to 以下を受ける it を見分ける
! 下線の It は、うしろの to find 以下を受ける形式主語です。to cook 以下を受けている It が同じ使い方です。
- 距離を表す文の主語になる it / うしろの to 以下を受ける it で、同じ使い方 / 前に出たかばんを指している it / 天気を表す文の主語になる it

# tooenough|too/enough
c@kd-2 The hall is not ___ to hold all the guests.
> enough large / *large enough / too large / so large
= そのホールは、お客さん全員が入れるほど広くはありません。
~ not＋形容詞＋enough to の語順
! enough は形容詞のうしろに置くので large enough です。not large enough to で「〜するほど広くない」となります。
- enough は形容詞の前ではなくうしろに置く / 「全員が入れるほど広い」の正しい語順 / 「広すぎて入れない、ではない」となり意味が通らない / so のうしろは that でつなぎ、to だけではつながらない

r@cr-4 He was so young that he couldn’t drive a car.
> He was old enough to drive a car. / He was young enough to drive a car. / *He was too young to drive a car. / He was not too young to drive a car.
= 彼は若すぎて車を運転できませんでした。
~ so 〜 that 〜 couldn’t を too 〜 to にする
! 「とても若いので運転できなかった」は、too young to drive と同じ内容です。too 〜 to に「できない」の意味が入っています。
- 運転できる年齢だったとなり、内容が反対になる / 運転できるくらい若かったとなり、内容がちがう / 若すぎてできなかったという同じ内容になる / 若すぎることはなかったとなり、内容が反対になる

d@sk-4 A: Shall we eat outside? / B: I don’t think so. ___
> It’s warm enough to eat outside. / *It’s too windy to eat out there. / It’s so nice to eat there. / It’s not too cold to eat there.
= A: 外で食べようか。 B: やめておこうよ。外で食べるには風が強すぎるよ。
~ さそいを断る理由を too 〜 to で言う
! I don’t think so. と反対しているので、外で食べられない理由を言います。too windy to eat で「風が強すぎて食べられない」です。
- 外で食べられる暖かさだとなり、反対の理由にならない / 風が強すぎて食べられないという理由になる / 外で食べるのはすてきだとなり、反対と合わない / 寒すぎることはないとなり、反対の理由にならない

w@ch-3 The soup was ___ hot for the baby to eat. / I like jazz, and my brother likes it, ___.
> *too / so / very / enough
= そのスープは赤ちゃんが食べるには熱すぎました。 私はジャズが好きで、兄もジャズが好きです。
~ 「〜すぎる」と「〜も」に共通の1語
! 1つ目は「熱すぎて食べられない」の too、2つ目は文の終わりで「〜も」を表す too です。
- 「熱すぎる」と「〜も」の両方に入る / 1つ目は that でつなぐ形になり、2つ目の終わりにも置けない / 1つ目に「〜できない」の意味がなく、2つ目にも置けない / 形容詞のうしろに置く語で、「〜も」の意味もない

e@cb-3 {There weren’t} {*chairs enough=>enough chairs} {for} everyone {to sit} down.
= 全員が座れるだけのいすがありませんでした。
~ enough は名詞なら前に置く
! enough は形容詞のうしろ、名詞の前に置くのがふつうです。名詞の chairs には enough chairs とします。
- 複数のいすがないことを表す形として正しい / 名詞の前に置くので enough chairs にする必要がある / to sit をする人を表す語として正しい / 「座るために」を表す不定詞として正しい

# purpose|目的の表現
c@kd-2 She set two alarms ___ she wouldn’t miss the early flight.
> in order to / because of / *so that / as if
= 彼女は早い便に乗りおくれないように、目覚ましを2つかけました。
~ wouldn’t の前で「〜しないように」は so that
! うしろに主語と動詞のある文が来て、「〜しないように」という目的を表すので so that です。
- うしろには動詞の原形を置き、文は置けない / うしろには名詞を置き、文は置けない / 文をつないで「〜しないように」と目的を表す / 「まるで〜のように」の意味で、目的を表さない

r@cr-4 He whispered so as not to wake the baby.
> He whispered because the baby was awake. / He woke the baby by whispering. / He whispered, but the baby woke up. / *He whispered because he didn’t want to wake the baby.
= 彼は赤ちゃんを起こさないように小声で話しました。
~ so as not to を理由の文に言いかえる
! so as not to 〜 は「〜しないように」という目的です。「起こしたくなかったので」と理由で言っても同じ内容です。
- 赤ちゃんが起きていたことになり、内容がちがう / 小声で起こしたことになり、目的と反対になる / 起きてしまったという結果の話になる / 起こしたくなかったからという同じ内容になる

d@sk-4 A: Why did you move closer to the screen? / B: ___
> To see the words more clear was. / So I can’t read the words at all. / *So I could read the subtitles. / For read the subtitles.
= A: どうしてスクリーンの近くに移ったの。 B: 字幕が読めるようにだよ。
~ So＋主語＋could で目的を答える
! 近くに移った目的を答えます。So I could read 〜 は So that の that を省いた形で「読めるように」です。
- was が余分で、文としてつながらない / 読めないようにとなり、近づいた目的に合わない / 過去の動作の目的を正しく答えている / for のうしろに動詞の原形は置けない

o@sk-3 I [left the door open so that the] cat could come in.
= 猫が入れるように、私はドアを開けたままにしておきました。
~ leave＋物＋open＋so that の並び
! leave＋物＋形容詞で「〜のままにしておく」です。目的の so that をそのうしろに続けます。

f@ai-4 They stopped at a gas station ___ a map. (buy)
> *to buy / buying / bought / buy
= 彼らは地図を買うためにガソリンスタンドに立ち寄りました。
~ stop のうしろの目的の to＋原形
! 「買うために立ち寄った」という目的なので to buy とします。stop buying は「買うのをやめる」で別の意味です。
- 立ち寄った目的を表して正しい / 目的を表す形ではなく、「買うのをやめた」と読まれる形に近い / 動詞の過去形を and なしで続けることはできない / 目的を表すには原形の前に to がいる

# gerundidiom|動名詞の慣用
c@kd-2 The students were busy ___ the stage for the concert.
> to decorate / decorated / decorate / *decorating
= 生徒たちはコンサートのステージの飾りつけで忙しくしていました。
~ be busy のうしろの動名詞
! 「〜するのに忙しい」は be busy 〜ing です。decorating が正しい形になります。
- be busy のうしろに to は使わない / be busy のうしろに過去分詞は置けない / be busy のうしろに原形は置けない / 「〜するのに忙しい」の正しい形になる

r@cr-4 It is useless to try to change his mind.
> *It is no use trying to change his mind. / It is easy to change his mind. / He is trying to change his mind. / It is well worth trying to change his mind.
= 彼の考えを変えようとしてもむだです。
~ It is useless to と It is no use 〜ing
! 「〜してもむだだ」は It is no use 〜ing でも表せます。trying to change で同じ内容になります。
- むだだという同じ内容になる / 簡単だとなり、内容が反対になる / 彼が自分で考えを変えようとしている話になる / する価値があるとなり、内容が反対になる

d@sk-4 A: Is that new cafe any good? / B: Definitely! ___
> It’s no use going there. / It’s worth to visit. / *It’s worth visiting. / I can’t help going home.
= A: あの新しいカフェっていい？ B: もちろん！行ってみる価値があるよ。
~ すすめるときの It’s worth 〜ing
! Definitely! と強くすすめているので、「行く価値がある」を選びます。worth のうしろは visiting です。
- 行ってもむだだとなり、すすめることに合わない / worth のうしろに to＋原形は置かない / 行く価値があるとすすめる正しい形になる / 帰らずにいられないとなり、答えに合わない

o@sk-3 We [had difficulty finding a hotel with] a free room.
= 私たちは空き部屋のあるホテルを見つけるのに苦労しました。
~ have difficulty 〜ing の並び
! 「〜するのに苦労する」は have difficulty 〜ing です。finding のうしろに見つける物を続けます。

f@ai-4 My father insisted on ___ for everyone’s dinner. (pay)
> pay / to pay / *paying / paid
= 父はみんなの夕食代を払うと言って聞きませんでした。
~ insist on のうしろの動詞の形
! insist on の on は前置詞です。うしろの動詞は paying と ing 形にします。
- 前置詞 on のうしろに原形は置けない / 前置詞 on のうしろに to は置けない / 前置詞 on のうしろに置ける ing 形で正しい / 前置詞 on のうしろに過去形は置けない

# participle|分詞
c@kd-2 The police found the ___ car in a parking lot near the airport.
> stealing / steal / stole / *stolen
= 警察は空港近くの駐車場で、盗まれた車を見つけました。
~ 名詞の前で「〜された」を表す過去分詞
! 車は「盗まれる」側なので、過去分詞の stolen を名詞の前に置いて「盗まれた車」とします。
- 「盗んでいる車」となり、車が盗むことになる / 原形のまま名詞を説明することはできない / 過去形は名詞を説明する形ではない / 「盗まれた車」と、される側を正しく表している

r@cr-4 The letter that was written in French surprised her.
> The letter writing in French surprised her. / *The letter written in French surprised her. / She wrote a letter in French to surprise him. / She was surprised to write in French.
= フランス語で書かれたその手紙は彼女を驚かせました。
~ that was を省いて過去分詞で説明する
! that was written の that was を省くと、written in French だけで手紙を説明できます。意味は同じです。
- 「書いている手紙」となり、手紙が書くことになる / フランス語で書かれた手紙という同じ内容になる / 彼女が手紙を書いたことになり、内容がちがう / 彼女が書くことに驚いたとなり、内容がちがう

d@sk-4 A: You don’t look well. Didn’t you like the meal? / B: I did, but ___
> I’m satisfying with the whole meal. / the meal was tired. / *I’m still tired from the flight. / I was exciting on the plane today.
= A: 元気がなさそうだね。食事が気に入らなかった？ B: 食事は良かったけど、飛行機の疲れがまだ残っているんだ。
~ 自分のようすの理由を tired で言う
! I did（気に入った）, but のあとなので、食事とは別の理由を言います。人が疲れているときは tired です。
- 人の気持ちなら satisfied で、元気がない理由にもならない / 食事が疲れているとなり、意味が通らない / 元気がなさそうな別の理由を正しい形で言っている / 人の気持ちなら excited で、元気がない理由にもならない

e@ch-6 {The children} {*play=>playing} {in the park} {are} from my school.
= 公園で遊んでいる子どもたちは私の学校の生徒です。
~ 文の動詞が are なら説明は 〜ing
! 文の動詞は are です。play をもう1つの動詞として置けないので、playing に直して「遊んでいる子どもたち」とします。
- 文の主語の中心として正しい / 主語を説明する部分なので playing にする必要がある / 遊んでいる場所を表す語句として正しい / 複数の children を受ける動詞として正しい

o@sk-3 She showed me a picture painted by her grandfather.
= 彼女は私に、おじいさんがかいた絵を見せてくれました。
~ 名詞のうしろに過去分詞＋by 〜 を置く
! 絵は「かかれた」側なので、a picture のうしろに painted by her grandfather を続けます。

# partconst|分詞構文
c@kd-2 ___ from the plane, the islands looked like tiny green dots.
> Seeing / *Seen / To see / Saw
= 飛行機から見ると、島々は小さな緑の点のように見えました。
~ 主語の the islands は「見られる」側
! 主語は the islands で、人に「見られる」側です。過去分詞の Seen で始めます。
- 島々が見ることになり、主語と合わない / 島々が見られるという関係を正しく表している / 「見るために」という目的になり、意味が通らない / 過去形で始めると、文の主語がない形になる

r@cr-4 Not knowing his address, I couldn’t write to him.
> *I couldn’t write to him because I didn’t know his address. / I wrote to him because I knew his address. / I didn’t know his address, but I wrote to him. / I couldn’t know his address because I didn’t write to him.
= 彼の住所を知らなかったので、私は彼に手紙を書けませんでした。
~ Not knowing を because の文に戻す
! Not knowing は「知らなかったので」という理由です。because I didn’t know 〜 と文に戻しても同じ内容です。
- 知らなかったから書けなかったという同じ内容になる / 住所を知っていて書いたことになり、内容が反対になる / 書いたことになり、「書けなかった」に合わない / 理由と結果が入れかわっている

d@sk-4 A: How did you learn about this job? / B: ___
> Reading by the newspaper. / *I saw an ad while walking near the station. / Walked near the station, an ad saw me. / I will walk to the station.
= A: この仕事のことをどうやって知ったの。 B: 駅の近くを歩いているときに広告を見たんだ。
~ 知ったきっかけを while 〜ing で言う
! 知ったきっかけを過去の話で答えます。while walking は while I was walking の I was を省いた形です。
- by では「新聞で」を表せず、主語もない / 歩いているときに見たというきっかけを答えている / 広告が私を見たことになり、意味が通らない / これからの話で、知ったきっかけにならない

o@sk-3 She sat quietly [in the corner reading a comic] book.
= 彼女は漫画を読みながら、すみに静かに座っていました。
~ 動作のうしろに「〜しながら」を続ける
! 「座っていた」を先に言い、同時にしていることを reading 〜 とうしろに続けます。

f@ai-4 ___ the news, she burst into tears. (hear)
> Heard / Hear / *Hearing / To hearing
= その知らせを聞いて、彼女はわっと泣き出しました。
~ 主語 she が「聞く」側なら 〜ing
! 文の主語 she は知らせを「聞く」側なので Hearing で始めます。「聞くと」という時を表します。
- 過去分詞は「聞かれて」となり、she の動作に合わない / 原形で始めると命令文の形になる / she が「聞いて」という動作を正しく表している / to のうしろに ing 形を置くこの形は、時を表さない

# reladv|関係副詞
c@kd-1 The library has a quiet room ___ students can hold online meetings.
> which / *where / what / when
= 図書館には、学生がオンラインの会議を開ける静かな部屋があります。
~ うしろが欠けのない文なら場所は where
! うしろの students can hold online meetings は欠けのない文です。場所の room を受けて where でつなぎます。
- うしろの文に主語か目的語の欠けがないので使えない / 欠けのない文をつないで場所を説明する / 前に名詞があるときは what を使わない / 時を表す名詞を受ける語で、部屋には合わない

r@cr-4 That is the place where I lost my key.
> That is the key which I lost. / That is the place I am looking for. / I lost my way to that place. / *I lost my key at that place.
= あそこが私が鍵をなくした場所です。
~ where を at that place に戻す
! where は at the place の働きをします。「その場所で鍵をなくした」という文が同じ内容です。
- 鍵を指して言う文になり、場所の話ではなくなる / その場所をさがしているとなり、内容がちがう / 道に迷ったという別の話になる / その場所で鍵をなくしたという同じ内容になる

d@sk-4 A: When is a good time to call you? / B: ___
> The place where I’m free is good. / That’s how I call you. / *Sunday is the day when I’m usually home. / The reason why I call is Sunday.
= A: いつ電話するのがいいかな。 B: たいてい家にいるのは日曜日だよ。
~ 時を聞かれて the day when で答える
! When と時を聞かれたので、曜日で答えます。the day を when I’m usually home で説明しています。
- 時ではなく場所の答えになっている / 電話のかけ方の話になり、時の答えにならない / 家にいる曜日を答えていて、質問に合う / 電話をする理由が日曜日だとなり、意味が通らない

s@ai-5 I know a shop {where} you can get fresh bread.
> Where did you put my glasses? / *This is the park where we first met. / I don’t know where she lives. / Stay where you are.
= 焼きたてのパンが買える店を知っています。
~ 名詞を説明する where を見分ける
! 下線の where は前の名詞 a shop を説明する関係副詞です。the park を説明する where が同じ使い方です。
- 場所をたずねる疑問詞の where / 前の名詞 the park を説明する where で、同じ使い方 / know の目的語になる間接疑問の where / 「〜する所に」を表す接続詞の where

e@cb-3 {I’ll never forget} {the summer} {*which=>when} I {traveled} around Hokkaido by bike.
= 自転車で北海道を回ったあの夏を、私は決して忘れません。
~ 時の名詞のあとに欠けのない文なら when
! うしろの I traveled around Hokkaido by bike は欠けのない文です。時の the summer を受けるので when に直します。
- 強い否定で「決して忘れない」を正しく表している / forget の目的語として正しい / うしろに欠けがないので when にする必要がある / 過去の旅行を表す動詞として正しい

# nonrestrictive|関係代名詞(継続)
c@kd-2 The soccer game was canceled, ___ disappointed all the fans.
> that / what / *which / who
= サッカーの試合は中止になり、それでファンはみんながっかりしました。
~ 前の文全体を受けて主語になる , which
! 前の「試合が中止になった」こと全体を受け、disappointed の主語になるのは , which です。
- コンマのあとで付け足すときに that は使えない / what は前に受けるものがあるときは使えない / 前の文の内容全体を受けて主語になる / 人を受ける語で、できごとは受けられない

r@cr-4 Ms. Kato, who used to be a nurse, now runs a cafe.
> Ms. Kato is a nurse in a cafe now. / Ms. Kato was a nurse and is going to run a cafe. / Ms. Kato stopped running a cafe to be a nurse. / *Ms. Kato runs a cafe now, but she was once a nurse.
= 加藤さんは、昔は看護師でしたが、今はカフェを経営しています。
~ , who のはさみこみを2つの文に分ける
! , who used to be a nurse, は「昔は看護師だった」という付け足しです。but で2つの文に分けても同じ内容です。
- 今も看護師だとなり、昔の話に合わない / カフェがこれからの予定になり、今の話に合わない / 昔と今が反対になっている / 昔は看護師、今はカフェの経営という同じ内容になる

d@sk-4 A: Did your sister pass the exam? / B: Yes, ___
> it which made all of us happy. / *which made all of us happy. / what made us happy. / who made all of us happy it.
= A: 妹さんは試験に受かったの。 B: うん、それで家族みんな喜んだよ。
~ 相手の話の内容を which で受けて続ける
! 「試験に受かった」こと全体を受けて「それが私たちを喜ばせた」と続けるので、which made 〜 とします。
- it と which が重なり、文の形になっていない / 受かったこと全体を受けて感想を続けている / what は前に受ける内容があるときは使えない / 人を受ける語で、うしろに it が余っている

o@sk-3 He said nothing, which made her even angrier.
= 彼は何も言わず、そのことが彼女をいっそう怒らせました。
~ , which made＋人＋比較級の並び
! 「何も言わなかった」こと全体を which で受けます。make＋人＋形容詞の形で made her even angrier とします。

e@gk-5 {My bike}, {*whose=>which} {I bought} last month, {has already} broken down.
= 先月買った私の自転車は、もうこわれてしまいました。
~ bought の目的語なら whose でなく which
! うしろの I bought には買った物が欠けています。物を受けて目的語になる which に直します。
- この文の主語として正しく置かれている / 買った物を受けるので which にする必要がある / 先月の動作を表す主語と動詞として正しい / 今までにこわれたことを表す形の一部として正しい

# what|関係代名詞 what
c@kd-2 This village is no longer ___ it was when I was a child.
> that / which / how that / *what
= この村は、もう私が子どものころの村ではありません。
~ is no longer のうしろの what S was
! 「昔のすがた」は what it was です。what it was when I was a child が is のうしろで名詞の働きをします。
- that のうしろは欠けた所のない文になり、was のうしろが足りない / 前に受ける名詞がないので使えない / how と that を重ねる形はない / 「昔のすがた」という名詞のまとまりを作る

r@cr-4 The thing that he said was not true.
> *What he said was not true. / He said that it was not true. / That he said nothing was not true. / He didn’t say what was true.
= 彼が言ったことは本当ではありませんでした。
~ the thing that を what 1語にする
! the thing that 〜 は what 1語で言えます。What he said で「彼が言ったこと」となり、同じ内容です。
- 言ったことが本当でないという同じ内容になる / 彼が「本当でない」と言ったことになり、内容がちがう / 何も言わなかったことの話になり、内容がちがう / 何が本当かを言わなかったとなり、内容がちがう

d@sk-4 A: Do you want me to repeat the instructions? / B: Yes, please. ___
> I know that you said it. / I heard everything very clearly. / *I didn’t catch what you said. / What did you is said?
= A: 説明をもう一度言いましょうか。 B: はい、お願いします。おっしゃったことが聞き取れませんでした。
~ 聞き取れなかったことを what で言う
! もう一度言ってほしい理由を言います。what you said で「あなたが言ったこと」となり、catch の目的語になります。
- 言ったことは知っているとなり、頼む理由にならない / 全部はっきり聞こえたとなり、頼む理由と反対になる / 聞き取れなかったという、頼む理由になる / 動詞が2つ並んでいて、文にならない

s@ai-5 I’m sorry, but {what} you heard about me is wrong.
> What time does the shop open? / *Show me what you have in your hand. / What a beautiful garden this is today! / I wonder what color she likes.
= すみませんが、あなたが私について聞いたことはまちがっています。
~ 「〜すること・もの」の what を見分ける
! 下線の what は「〜すること」という関係代名詞です。「手に持っているもの」を表す what が同じ使い方です。
- 「何時」とたずねる疑問詞の what / 「〜するもの」を表す関係代名詞の what で、同じ使い方 / 「なんと」と感動を表す what / 「何色」とたずねる間接疑問の what

o@ch-4 What [surprised me most was the price] of the bag.
= 私が最も驚いたのは、そのかばんの値段でした。
& most surprised me was the price
~ What＋動詞＋人＋most＋was の並び
! What surprised me most（私を最も驚かせたこと）が主語になり、動詞の was を続けます。

# preprel|前置詞+関係代名詞
c@kd-2 The scientist ___ this street was named visited our school.
> whom / who / *after whom / of which
= この通りの名前のもとになった科学者が、私たちの学校を訪れました。
~ name 〜 after 人を after whom にする
! be named after 人で「人にちなんで名づけられる」です。after を前に出して after whom とします。
- after がなく、street との関係を表せない / after がなく、うしろの文の中での働きもない / 「その人にちなんで」という関係を正しく表している / 人を受けるときに which は使わない

r@cr-4 She has a friend. She can depend on him.
> She has a friend whom she can depend. / She has a friend which she can depend on. / She has a friend who can depend on her. / *She has a friend on whom she can depend.
= 彼女には友だちがいます。彼女は彼に頼ることができます。
~ 2つの文を on whom で1つにする
! depend on him の him を whom に変え、on といっしょに前に出します。on whom she can depend となります。
- depend のうしろの on がなくなっている / 人を受けるときに which は使わない / 友だちが彼女に頼ることになり、内容が反対になる / 頼れる友だちがいるという同じ内容になる

d@sk-4 A: Is this the book you talked about? / B: Yes. ___
> This is the book which I learned a lot. / *It’s the one from which I learned the most. / I learned it from by myself. / It’s the one who taught me.
= A: これがあなたの話していた本ですか。 B: はい。いちばん多くのことを学んだ本です。
~ learn 〜 from 本を from which にする
! 「その本から学んだ」は learn from the book です。from を前に出して from which I learned とします。
- from がなく、「本から学んだ」という関係を表せない / 「その本から」という関係を正しく表している / from と by が並び、文にならない / 物を受けるときに who は使わない

o@sk-3 The company for which she works is famous worldwide.
= 彼女が働いている会社は世界中で有名です。
& company which she works for is famous worldwide
~ 名詞＋for which＋文＋動詞の並び
! work for the company の for を前に出して for which she works とします。そのうしろに文の動詞 is を置きます。

e@cb-3 {The house} {*in where=>in which} my grandfather {was born} {is still} standing.
= 祖父が生まれた家は今も残っています。
~ in のうしろは where でなく which
! where だけで in which の意味になるので、in where と重ねません。in which（または where）とします。
- この文の主語として正しく置かれている / in と where は重ねられず、in which にする必要がある / 「生まれた」を表す受け身の形として正しい / 今も続いていることを表す語句として正しい

# indirect|間接疑問
c@kd-2 What do you think ___ in the box?
> is there / does it have / it is what / *is
= 箱の中に何があると思いますか。
~ do you think をはさむ疑問文
! What is in the box? の What のうしろに do you think をはさんだ形です。What が主語なので、うしろは is だけになります。
- there が余分で、What と主語が重なる / What と it の2つがあり、うしろの in とつながらない / 疑問詞が2つになり、文にならない / What が主語なので、動詞の is だけを置く

r@cr-4 “Where did you buy it?” I asked her.
> I asked her where did she buy it. / *I asked her where she had bought it. / I asked her that she bought it there. / I told her where to buy it.
= 「それをどこで買ったの」と私は彼女にたずねました。
~ 疑問の言葉を間接疑問に入れかえる
! 間接疑問では「疑問詞＋主語＋動詞」の順になり、asked より前のことなので had bought とします。
- 間接疑問の中で did she と疑問文の順にはしない / 順も時も合い、同じ内容になる / どこで買ったかをたずねる意味がなくなる / 買う場所を教えたことになり、内容が反対になる

d@sk-4 A: What time does the last bus leave? / B: Sorry, ___
> I don’t know what does it leave. / I know when it leaves. / *I have no idea when it leaves. / when does it leave I ask.
= A: 最終のバスは何時に出ますか。 B: すみません、いつ出るのか分かりません。
~ 分からないことを間接疑問で答える
! Sorry と謝っているので、「分からない」と続けます。have no idea のうしろは when it leaves の順です。
- what では時をたずねられず、語順も疑問文のままになっている / 知っているとなり、Sorry に合わない / 分からないと答え、語順も正しい / 疑問文の順のままで、I ask ともつながらない

e@c5-3 {Could you} tell {me} {how long} {*does it take=>it takes} to get to the airport?
= 空港までどのくらいかかるか教えていただけますか。
~ tell me のあとの how long の語順
! tell me のうしろの間接疑問は「疑問詞＋主語＋動詞」の順です。does を使わず、it takes に直します。
- ていねいに頼む言い方として正しい / tell のうしろで、教える相手を表して正しい / かかる時間をたずねる疑問詞として正しい / 間接疑問の中なので it takes にする必要がある

o@sk-3 Tell me what kind of music you listen to.
= どんな種類の音楽を聞くのか教えてください。
& me to what kind of music you listen
~ what kind of＋名詞＋主語＋動詞の並び
! what kind of music を1つのまとまりとして前に置き、うしろを you listen to の順にします。

# subjunctive|仮定法(基礎)
c@kd-2 If I ___ you, I would talk to a teacher about it.
> am / have been / will be / *were
= もし私があなたなら、そのことを先生に相談します。
~ 助言するときの If I were you
! 実際にはなれない「もし私があなたなら」という想像です。if の中は were を使います。
- 現在形なので、ありえない想像を表せない / 今までの経験や継続を表す形で、想像に合わない / if の中に will は置かず、想像も表せない / 今の事実とちがう想像を表している

r@cr-4 I’m sorry I can’t drive a car.
> I wish I can drive a car. / I hope I will drive a car. / *I wish I could drive a car. / I am glad I couldn’t drive a car.
= 車が運転できないのが残念です。
~ 「できなくて残念」を I wish 〜 could で言う
! 今できなくて残念だという気持ちは、I wish＋過去形で表します。I wish I could drive a car. が同じ内容です。
- I wish のうしろに can は合わない / これから運転するという希望で、今できない残念さを表さない / 運転できたらいいのにという同じ気持ちになる / うれしいとなり、気持ちが反対になる

d@sk-4 A: I have no time to exercise. / B: ___
> If I am you, I’d walk to work. / *If I were you, I’d walk to work. / If I were you, I walk to work. / If you were walking, I was at work.
= A: 運動する時間がないんだ。 B: 私だったら、歩いて仕事に行くよ。
~ 相手の立場になって助言する
! 相手の立場を想像して助言するので、If I were you, I’d＋原形の形にします。
- if の中が am では、ありえない想像を表せない / 想像の were と結果の I’d の両方が正しい / 主節に would がなく、想像の結果を表せない / 助言にならず、内容もつながらない

f@ai-4 If my grandmother ___ alive, she would be a hundred years old. (be)
> is / has been / *were / be
= もし祖母が生きていたら、100歳になっているでしょう。
~ 今の事実とちがう be は were
! 祖母は今は生きていないので、事実とちがう想像です。would be に合わせて were とします。
- 現在形なので、事実とちがう想像を表せない / 今まで続いていることになり、would be に合わない / 事実とちがう今のことを想像している / if の中に原形の be は置けない

e@cb-3 {He talks} {as if} he {*knows=>knew} everything, but {he doesn’t}.
= 彼は何でも知っているかのように話しますが、そうではありません。
~ 事実でない as if のあとは過去形
! but he doesn’t とあるので、知っているというのは事実ではありません。as if のうしろを過去形の knew に直します。
- 今の習慣を表す主語と動詞として正しい / 「まるで〜のように」を表す語句として正しい / 事実でないことなので knew にする必要がある / 「実際は知らない」を短く言った形として正しい

# comparison|比較応用
c@kd-1 The new stadium is three times ___ the old one.
> larger / *as large as / the largest of / large than
= 新しいスタジアムは古いものの3倍の広さです。
~ 〜 times as … as で倍を表す
! 「〜の3倍の…」は three times as large as 〜 と、倍の数を as の前に置きます。
- larger のうしろに than がなく、the old one とつながらない / three times といっしょに「3倍の広さ」を表す / 最上級は3倍という数といっしょに使えない / than の前は比較級の larger にする必要がある

r@cr-4 Nothing is more important than health.
> Health is less important than other things. / Health is as important as money. / Something is more important than health. / *Health is the most important thing of all.
= 健康ほど大切なものはありません。
~ Nothing is＋比較級は最上級と同じ
! 「健康より大切なものは何もない」は「健康がいちばん大切」ということです。最上級の the most important で同じ内容になります。
- ほかのものより大切でないとなり、内容が反対になる / お金と同じくらいとなり、いちばんという内容にならない / 健康より大切なものがあるとなり、反対になる / 健康がいちばん大切という同じ内容になる

d@sk-4 A: How’s your new job? / B: Great! ___
> *The more I learn, the more I enjoy it. / The more I learn, I enjoy it more than. / It is most enjoyable than before. / I like it less and less.
= A: 新しい仕事はどう？ B: 最高だよ！学べば学ぶほど楽しくなるんだ。
~ 良い変化を the 比較級, the 比較級で言う
! Great! と言っているので良い内容を続けます。The more 〜, the more … で「〜すればするほど…」となります。
- 学ぶほど楽しいという良い内容で、形も正しい / than のうしろに比べる相手がなく、文が終わらない / than といっしょに most は使えない / だんだん好きでなくなるとなり、Great! に合わない

o@sk-3 Lake Biwa [is one of the oldest lakes in] the world.
= 琵琶湖は世界で最も古い湖の1つです。
~ one of the＋最上級＋複数名詞
! 「最も〜な…の1つ」は one of the oldest lakes と、最上級のうしろの名詞を複数形にします。

e@ch-6 {My brother} is {not} {*so taller=>so tall} {as} our father.
= 兄は父ほど背が高くありません。
~ not so 〜 as の間は比較級にしない
! not so 〜 as …（…ほど〜ない）の間には、もとの形の形容詞を置きます。so taller を so tall に直します。
- この文の主語として正しく置かれている / 「…ほど〜ない」の否定として正しい / so と as の間なので so tall にする必要がある / 比べる相手を続ける語として正しい

# conj|接続詞
c@ct-4 Many tourists visit the island in summer. ___ the winter months are quiet, some hotels close until spring.
> Unless / *Since / Until / So that
= 夏には多くの観光客が島を訪れます。冬の間は静かなので、春まで閉まるホテルもあります。
~ 前後の内容から理由の since を選ぶ
! 冬は客が少なく静かなことが、ホテルが閉まる理由です。理由を表す接続詞の Since を選びます。
- 「〜しないかぎり」となり、静かなことと閉まることがつながらない / 静かなことが閉まる理由だと正しく示している / 「〜するまで」となり、うしろの until spring と合わない / 「〜するように」という目的になり、意味が通らない

r@cr-4 If it doesn’t rain, the game will start at two.
> The game will start at two even if it rains. / It will rain unless the game starts at two. / *The game will start at two unless it rains. / The game started at two because it rained.
= 雨が降らなければ、試合は2時に始まります。
~ if 〜 not を unless にする
! if it doesn’t rain は「雨が降らなければ」で、unless it rains と同じ内容です。unless の中には not を入れません。
- 雨でも始まるとなり、条件の内容がちがう / 雨と試合の条件と結果が入れかわっている / 雨が降らなければ始まるという同じ内容になる / 雨のおかげでもう始まったことになり、内容がちがう

d@sk-4 A: Shall I wake you up at seven? / B: ___
> Yes, while I will sleep. / *No, let me sleep until I wake up by myself. / No, wake me up unless I sleep at seven. / Yes, I woke up although seven.
= A: 7時に起こそうか。 B: いや、自分で目が覚めるまで寝かせておいて。
~ 続けてほしいことの終わりを until で言う
! No と断っているので、寝ていたいと続けます。until I wake up で「目が覚めるまで」と終わりの時を表します。
- while の中の will が合わず、起こしてほしい答えにならない / 断ったうえで、いつまで寝たいかを言っている / 断っているのに起こしてと頼んでいて合わない / although のうしろに文がなく、形が正しくない

s@ai-5 {As} it was getting dark, we decided to go back.
> Do as I tell you. / She works as a doctor. / He is as tall as I am. / *As I had no money with me, I walked home.
= 暗くなってきたので、私たちは戻ることにしました。
~ 理由を表す as を見分ける
! 下線の As は「〜なので」と理由を表します。お金がなかったので歩いたという文の As が同じ使い方です。
- 「〜するとおりに」というやり方を表す as / 「〜として」を表す前置詞の as / 「〜と同じくらい」と比べるときの as / 「〜なので」と理由を表す as で、同じ使い方

e@cb-3 {My aunt} {has lived} {alone} {*during=>since} she retired five years ago.
= おばは5年前に退職してからずっと1人で暮らしています。
~ うしろが文で has lived と組むのは since
! うしろに she retired という文があり、has lived と組んで「〜してからずっと」なので since に直します。during は名詞の前に置きます。
- この文の主語として正しく置かれている / 今まで続いていることを表す現在完了として正しい / 「1人で」を表す語として正しい / 退職してから今までなので since にする必要がある

# correlative|相関接続詞
c@kd-2 You can pay ___ in cash or by card.
> both / neither / *either / not only
= 現金かカードのどちらかで支払えます。
~ or と組む either
! うしろに or があるので either と組みます。either A or B で「A か B のどちらか」です。
- both は and と組む語で、or とは組まない / neither は nor と組み、「どちらも〜ない」となる / or と組んで「どちらか」を表している / not only は but also と組む語句になる

r@cr-4 He is good at math, and he is also good at music.
> He is good at neither math nor music. / *He is good at not only math but also music. / He is good at either math or music. / He is good at not math but music.
= 彼は数学が得意で、音楽も得意です。
~ and 〜 also を not only 〜 but also にする
! 2つとも得意だと言っています。not only math but also music で「数学だけでなく音楽も」となり、同じ内容です。
- どちらも得意でないとなり、内容が反対になる / 両方得意だという同じ内容になる / どちらか1つとなり、両方という内容に合わない / 数学は得意でないとなり、内容がちがう

d@sk-4 A: Was it Ken or Yuta that broke the window? / B: ___ It was the wind.
> Both of them did it together. / Either of them did that. / *Neither of them did. / One of them did.
= A: 窓を割ったのはケンとユウタのどっち？ B: どちらでもないよ。風のせいだよ。
~ 2人とも否定する Neither of them
! It was the wind. と言っているので、2人とも割っていません。Neither of them did. で「どちらもしていない」です。
- 2人でいっしょに割ったとなり、風のせいという話に合わない / どちらかが割ったとなり、風のせいという話に合わない / 2人とも割っていないとなり、うしろの文に合う / 1人が割ったとなり、風のせいという話に合わない

o@sk-3 Either [you or I have to tell him] the news.
= あなたか私のどちらかが、彼にその知らせを伝えなければなりません。
& I or you have to tell him
~ Either A or B＋動詞の並び
! Either you or I を主語にします。動詞は近いほうの I に合わせて have to となります。

e@ch-6 {She plays} {both} the piano {*or=>and} {the violin}.
= 彼女はピアノもバイオリンもひきます。
~ both と組むのは and
! both A and B で「A も B も」です。both があるので or を and に直します。
- 今の習慣を表す主語と動詞として正しい / 「両方とも」を表す語として正しい / both と組む語なので and にする必要がある / 2つ目の楽器を表す目的語として正しい

# suchthat|so/such...that
c@kd-2 He spoke ___ quickly that nobody could follow him.
> such / too / very / *so
= 彼はとても速く話したので、だれもついていけませんでした。
~ 副詞だけの前は so
! quickly は副詞で、うしろに名詞がありません。that と組んで「とても〜なので…」は so quickly that です。
- such は名詞をふくむまとまりの前に置く / too は to＋原形と組み、that とは組まない / very は that の文と組んで結果を表すことができない / 副詞の前に置き、that と組んで結果を表す

r@cr-4 It was such a cold night that the lake froze.
> The lake froze so that the night was cold. / It was too cold a night for the lake to freeze. / *The night was so cold that the lake froze. / The night was cold, but the lake didn’t freeze.
= とても寒い夜だったので、湖がこおりました。
~ such a＋形容詞＋名詞を so＋形容詞にする
! such a cold night を、the night を主語にして so cold と言いかえても同じ内容です。
- 湖がこおったから夜が寒かったとなり、関係が反対になる / 寒すぎてこおらなかったとなり、内容がちがう / とても寒くて湖がこおったという同じ内容になる / こおらなかったとなり、結果が反対になる

d@sk-4 A: How was the festival? / B: ___
> It was such crowded that we left. / It was so a big crowd that we left. / It was crowded so that we enjoyed not. / *It was so crowded that we could hardly walk.
= A: お祭りはどうだった。 B: とても混んでいて、ほとんど歩けなかったよ。
~ 混み具合を so 〜 that の結果で伝える
! crowded は形容詞なので so crowded that とします。that のうしろに「ほとんど歩けなかった」という結果が来ます。
- 形容詞だけの前に such は置けない / 名詞をふくむまとまりの前は such a にする / 語順が合わず、否定の形も正しくない / どのくらい混んでいたかを結果で伝えている

o@sk-3 He [was in such a hurry that he] forgot his wallet.
= 彼はとても急いでいたので、財布を忘れました。
~ in such a hurry that の並び
! in a hurry（急いで）に such を入れると in such a hurry です。そのうしろに that と結果の文を続けます。

e@cb-3 {There was} {*so=>such} {heavy traffic} {that} we missed our flight.
= 交通がとても混んでいたので、私たちは飛行機に乗りおくれました。
~ 数えられない名詞のまとまりの前も such
! heavy traffic は「形容詞＋数えられない名詞」のまとまりです。so ではなく such を使います。
- traffic は数えられない名詞なので、was で正しい / 名詞のまとまりの前なので such にする必要がある / 交通量が多いことを表す語句として正しい / such と組んで結果の文をつなぐ語として正しい

# quantity|数量表現
c@kd-2 I bought three magazines, but I haven’t read ___ of them yet.
> none / *any / either / every
= 雑誌を3冊買いましたが、まだ1冊も読んでいません。
~ 3つ以上の否定は not 〜 any of
! haven’t と否定の語があり、雑誌は3冊です。not 〜 any of them で「1つも〜ない」となります。
- haven’t に none を重ねると、否定が2つになる / 否定文で「1冊も〜ない」を表している / either は2つのものについて使う語で、3冊に合わない / every のうしろに of them を続けることはできない

r@cr-4 There is little water in the pond.
> There is a little water left in the pond. / There is a lot of water in the pond. / There is no pond without water. / *There is almost no water in the pond.
= その池にはほとんど水がありません。
~ a のない little は「ほとんどない」
! a の付かない little は「ほとんどない」という否定の意味です。almost no water と同じ内容になります。
- a little は「少しはある」となり、内容がちがう / たくさんあるとなり、内容が反対になる / 水のない池はないという別の話になる / ほとんど水がないという同じ内容になる

d@sk-4 A: Were there many people at the meeting? / B: No, ___
> quite a few came. / *only a few people came. / a lot of people came there. / a little people came.
= A: 会議には人がたくさんいましたか。 B: いいえ、ほんの少ししか来ませんでした。
~ 人の少なさを only a few で答える
! No と答えたので、少なかったと続けます。people は数えられる名詞なので only a few people とします。
- 「かなり多く」の意味で、No に合わない / 少ししか来なかったとなり、No に合う / たくさん来たとなり、No に合わない / people は数えられる名詞なので a little は使えない

o@sk-3 Two [thirds of the students come to school] by bus.
= 生徒の3分の2がバスで学校に来ます。
~ 分数＋of the＋複数名詞＋動詞
! 3分の2は Two thirds です。動詞は of のうしろの students に合わせて come とします。

e@ch-6 {A number of} {passengers} {*was=>were} {injured} in the accident.
= その事故で多くの乗客がけがをしました。
~ A number of＋複数名詞は複数
! a number of 〜 は「多くの〜」で、主語の中心は passengers です。動詞は were に直します。
- 「多くの」を表す語句として正しい / a number of のうしろの複数名詞として正しい / 主語の中心が複数なので were にする必要がある / 「けがをした」を表す受け身の過去分詞として正しい

# pronoun|代名詞
c@kd-2 I left my umbrella at home, so I have to buy ___.
> it / that / the one / *one
= 傘を家に忘れてきたので、1本買わなければなりません。
~ 同じ種類の別の1つは one
! 家に忘れた傘そのものではなく、別の傘を1本買うので one を使います。
- 家に忘れたその傘を買うことになってしまう / 特定の傘を指す語で、別の1本を表せない / 特定の1本を指すことになり、どれか分からない / 同じ種類の別の1つを表している

r@cr-4 All of the players were not satisfied, but some were.
> None of the players were satisfied. / *Not all of the players were satisfied. / All of the players were satisfied. / Neither of the two players was satisfied.
= 選手の全員が満足していたわけではなく、満足した人もいました。
~ 「全員が〜とはかぎらない」を Not all で言う
! but some were とあるので、満足した人もしなかった人もいます。Not all of 〜 で「全員が〜なわけではない」と表します。
- だれも満足しなかったとなり、some were に合わない / 満足した人もいたという同じ内容になる / 全員満足したとなり、内容が反対になる / 2人の選手の話になり、内容がちがう

d@sk-4 A: Would you like this one or that one? / B: ___ I need something bigger.
> Both, please. / Either will do. / *Neither, thank you. / I’ll take them all.
= A: こちらとあちら、どちらになさいますか。 B: どちらもけっこうです。もっと大きいものが必要なんです。
~ 2つとも断る Neither
! もっと大きいものが必要なので、2つとも断っています。Neither, thank you. で「どちらもいりません」です。
- 両方くださいとなり、大きいものが必要という話に合わない / どちらでもよいとなり、断る話に合わない / 2つとも断っていて、うしろの理由に合う / 全部買うとなり、断る話に合わない

o@sk-3 Those who arrive late cannot enter the hall.
= 遅れて来た人はホールに入れません。
~ Those who＋動詞＋助動詞の並び
! 「〜する人々」は those who 〜 です。Those who arrive late までが主語になります。

e@ch-6 {The population} of Osaka is {larger than} {*those=>that} {of} Kobe.
= 大阪の人口は神戸の人口より多い。
~ 単数の名詞を受ける that of
! 比べているのは population（人口）で、単数の名詞です。単数の名詞をくり返す代わりには that を使います。
- この文の主語として正しく置かれている / 人口の多さを比べる形として正しい / 単数の population を受けるので that にする必要がある / 「〜の」を表す前置詞として正しい

# reflexive|再帰代名詞
c@kd-2 The children amused ___ by drawing pictures during the long flight.
> them / they / *themselves / theirs
= 子どもたちは長い飛行の間、絵をかいて楽しみました。
~ amuse oneself で「楽しむ」
! 「自分たちを楽しませる」なので、主語と目的語が同じ人です。themselves を使います。
- 主語とは別の人たちを楽しませたことになる / 主語の形なので、目的語の所に置けない / 主語と同じ人たちを指す目的語になる / 「彼らのもの」となり、意味が通らない

r@cr-4 She lives by herself in a small apartment.
> *She lives alone in a small apartment. / She built a small apartment. / She lives near a small apartment. / She lives with her family in a small apartment.
= 彼女は小さなアパートに1人で住んでいます。
~ by oneself は「1人きりで」
! ここの by herself は「1人きりで」という意味です。alone と言いかえても同じ内容です。
- 1人で住んでいるという同じ内容になる / アパートを建てたという別の話になる / アパートの近くに住むとなり、内容がちがう / 家族と住んでいるとなり、内容が反対になる

d@sk-4 A: I failed the test because of my mistake. / B: ___ Everyone makes mistakes.
> Help yourself. / Enjoy yourself tonight. / Please introduce yourself. / *Don’t blame yourself.
= A: 自分のミスで試験に落ちちゃった。 B: 自分を責めないで。だれでもまちがえるよ。
~ なぐさめる Don’t blame yourself.
! 落ちこんでいる相手をなぐさめる場面です。blame yourself は「自分を責める」で、Don’t を付けて止めています。
- 「自由に取って食べて」とすすめる言い方で、合わない / 「楽しんで」という言い方で、落ちこむ相手に合わない / 「自己紹介して」という言い方で、場面に合わない / 自分を責めないでとなぐさめていて、うしろの文に合う

o@sk-3 He found himself lying on the floor.
= 気がつくと、彼は床の上に横たわっていました。
~ find oneself＋〜ing の並び
! find oneself 〜ing で「気がつくと〜している」です。himself のうしろに lying on the floor を続けます。

e@cb-3 {You should} {take care of} {*you=>yourself} {when} you live alone.
= 1人で暮らすときは、自分の体を大切にするべきです。
~ 主語 You と同じ人なら yourself
! 大切にするのは主語の You 自身です。目的語が主語と同じ人なので yourself に直します。
- 助言を表す主語と助動詞として正しい / 「〜を大切にする」を表す語句として正しい / 主語と同じ人なので yourself にする必要がある / 「〜するとき」を表す接続詞として正しい

# prep|前置詞
c@kd-2 The shop is open every day ___ Mondays.
> beside / between / without / *except
= その店は月曜日以外は毎日開いています。
~ 「〜以外は」を表す except
! 「毎日」から月曜日だけを除くので、「〜を除いて」を表す except を使います。
- 「〜の横に」という場所の意味で、曜日に合わない / 2つのものの間を表す語で、曜日1つに合わない / 「〜なしで」の意味で、曜日を除く意味にならない / 毎日の中から月曜日だけを除いている

r@cr-4 Although it was raining hard, they finished the race.
> Because of the heavy rain, they finished the race. / *Despite the heavy rain, they finished the race. / Without the heavy rain, they finished the race. / They finished the race before the heavy rain.
= 激しい雨が降っていましたが、彼らはレースを終えました。
~ although＋文を despite＋名詞にする
! Although it was raining hard は「激しい雨にもかかわらず」です。名詞の前では Despite the heavy rain とします。
- 雨のおかげで終えたとなり、内容がちがう / 雨にもかかわらず終えたという同じ内容になる / 雨がなかったことになり、内容がちがう / 雨の前に終えたことになり、内容がちがう

d@sk-4 A: When do you need this report? / B: ___
> Until Friday at the earliest finished. / *By Friday at the latest. / Since last Friday. / During Friday’s week ago.
= A: このレポートはいつ必要ですか。 B: 遅くとも金曜日までにお願いします。
~ しめ切りは until でなく by
! 「〜までに（終える）」というしめ切りは by で表します。at the latest は「遅くとも」です。
- until は続く動作の終わりを表し、しめ切りには使わない / 遅くとも金曜日までにというしめ切りを答えている / 「先週の金曜日から」となり、しめ切りの答えにならない / 語のつながりが正しくなく、時も過去になっている

w@ch-3 We looked ___ the lost cat all day. / She has been waiting ___ your reply since eight.
> at / to / *for / after
= 私たちは一日中、いなくなった猫をさがしました。 彼女は8時からあなたの返事を待っています。
~ look for と wait for に共通の1語
! 「〜をさがす」は look for、「〜を待つ」は wait for です。両方に入るのは for です。
- look at は「〜を見る」で、wait at はうしろに場所が来る / look to は「〜にたよる」で、wait to はうしろに動詞が来る / 「さがす」と「待つ」の両方に入る / look after は「世話をする」で、wait after とも組まない

s@ai-5 She cut the cake {with} a long knife.
> I went to the zoo with my cousin. / He has a dog with short legs. / *Write your name with a pen. / She was sick in bed with a cold.
= 彼女は長いナイフでケーキを切りました。
~ 道具を表す with を見分ける
! 下線の with は「〜を使って」と道具を表します。ペンを使って書くという文の with が同じ使い方です。
- 「〜といっしょに」を表す with / 「〜を持っている・〜の付いた」を表す with / 「〜を使って」と道具を表す with で、同じ使い方 / 「〜が原因で」を表す with
`, 10)
