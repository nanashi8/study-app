// 入試をもとにした文法・語法の問題（2級の26単元）。書き方は build.js。
import { examQuestions } from './build.js'

export const GRAMMAR_EXAM_2 = examQuestions('2', `
# perfect|完了形応用
c@se-2 By the time you come back, I ___ all the dishes.
> wash / have washed / had washed / *will have washed
= あなたが帰ってくるころには、私はお皿を全部洗い終えているでしょう。
~ 未来の基準までに終わることは will have
! 基準は「あなたが帰ってくる」未来の時です。その時までに終わっていることは will have washed で表します。
- 習慣を表す形で、未来の完了を表せない / 今までの完了を表し、未来の基準に合わない / 過去の基準までの完了を表し、時が合わない / 未来の基準までに終わっていることを表す

c@ri-4 I ___ in this city for ten years next April.
> have lived / *will have lived / lived / am living
= 来年の4月で、私はこの市に10年住んだことになります。
~ next 〜 と for があれば未来完了
! 来年の4月という未来の時まで10年続くことになります。未来の基準までの継続なので will have lived です。
- 今までの継続を表し、next April に合わない / 未来の時まで続く長さを表している / 過去のことになり、next April に合わない / 今の状態を表し、for ten years に合わない

u@cs-4 The town has changed beyond ___ since I left.
> knowledge / *recognition / memory of / notice
= 私が去ってから、その町は見分けがつかないほど変わりました。
~ setPhrase:見分けがつかないほどは beyond recognition
! change beyond recognition は「見分けがつかないほど変わる」です。beyond は「〜をこえて」の意味です。
- 「知識をこえて」となり、町の変わり方を表せない / beyond recognition で「見分けがつかないほど」になる / of が余分で、文がつながらない / 「気づき」の意味で、この言い方には使わない

o@ch-4 How many times [have you been told not to do] that?
= それをしてはいけないと、何回言われたことがありますか。
~ 完了形の受動態＋not to
! 「言われた」は have been told で、疑問文なので have you been told とします。「しないように」は not to do です。

o@ka-3 The bridge will have been completed by next spring.
= その橋は来年の春までに完成しているでしょう。
~ will have been＋過去分詞
! 橋は「完成させられる」側なので受動態です。未来完了と合わせて will have been completed の順にします。

e@ch-6 {By this time} {next year}, my sister {*graduates=>will have graduated} from {medical school}.
= 来年の今ごろには、姉は医学部を卒業しているでしょう。
~ by this time next year は未来完了
! 「来年の今ごろまでには」という未来の基準があります。その時までの完了なので will have graduated とします。
- 「〜までには」という期限の語句で正しい / 「来年の」を表し、期限の一部になる語句で正しい / 未来の基準までの完了なので will have graduated にする必要がある / 卒業する学校を表す語句で正しい

e@c5-3 {She} {told me} {that} she {*has never eaten=>had never eaten} such spicy food before that day.
= 彼女はその日までそんなに辛い物を食べたことがなかったと私に言いました。
~ 過去の基準までの経験は had
! told が過去で、食べたことがないのはそれより前のことです。has を had にして had never eaten とします。
- 話した人を表す主語として正しい / 「私に言った」の過去形として正しい / 話の内容を続ける接続詞として正しい / 過去の基準までの経験なので had never eaten にする必要がある

r@cr-4 When he arrives, we will have finished the meeting.
> We will finish the meeting after he arrives. / *The meeting will be over before he arrives. / He will arrive in the middle of the meeting. / We finished the meeting when he arrived.
= 彼が着くときには、私たちは会議を終えているでしょう。
~ 未来完了は基準より前に終わること
! will have finished は、彼が着く時点でもう終わっていることを表します。「着く前に終わる」が同じ内容です。
- 着いたあとに終わることになり、順番が反対になる / 着く前に会議が終わるので同じ内容になる / 途中に着くことになり、内容がちがう / 過去の話になり、時がちがう

d@cb-1 A: Can I call you around nine tonight? / B: Sure. ___
> I had finished dinner yesterday. / *I will have finished dinner by then. / I have finished dinner tomorrow evening. / I finish dinner until then.
= A: 今夜9時ごろ電話してもいいですか。 B: いいですよ。それまでには夕食を終えています。
~ by then と未来完了で答える
! 今夜9時が基準の未来の時です。その時までに終えていることを will have finished 〜 by then で伝えます。
- 昨日の話で、今夜の電話の返事に合わない / 今夜9時までに終えていると伝えていて合う / 現在完了と tomorrow の時が合わない / until では「それまでに終える」を表せない

f@ai-4 The house has ___ painted twice since it was built. (be)
> being / be / *been / was
= その家は建てられてから2回塗られています。
~ 完了形の受動態の be
! 家は「塗られる」側なので受動態です。has のうしろは過去分詞なので been painted とします。
- has のうしろに ing 形は置けない / has のうしろに原形は置けない / has been＋過去分詞で完了形の受動態になる / has のうしろに過去形は置けない

# pastperfprog|過去完了進行形
c@se-2 Her eyes were red because she ___.
> has been crying / *had been crying / is crying / cries
= 泣いていたので、彼女の目は赤くなっていました。
~ 過去のようすの原因になる続いた動作
! 目が赤かったのは過去で、その前まで泣き続けていました。過去の基準まで続いた動作は had been crying です。
- 今まで続く動作を表し、過去の were に合わない / 過去の時まで続いていた動作を表している / 今の動作を表し、過去の were に合わない / 習慣を表す現在形で、過去の were に合わない

c@ch-5 How long ___ when the bus finally came?
> have you been waiting / are you waiting / *had you been waiting / do you wait
= バスがやっと来たとき、どのくらい待っていたのですか。
~ 過去の時までの長さをたずねる形
! バスが来た過去の時までの長さをたずねています。過去完了進行形の疑問文 had you been waiting を使います。
- 今までの長さをたずねる形で、came に合わない / 今の動作をたずねる形で、came に合わない / バスが来た時までの長さをたずねている / 習慣をたずねる形で、came に合わない

u@ri-4 He had been working on the report ___ end.
> on / for / *without / until
= 彼は休みなくずっと報告書に取り組んでいました。
~ setPhrase:終わりなくずっとは without end
! without end は「終わりなく・いつまでも」です。work on 〜 は「〜に取り組む」という意味です。
- on end は「続けて」だが、days などの時間の語に付ける / 「終わりのために」となり、意味が通らない / without end で「終わりなく」という意味になる / 終わりを表すには until the end と the が必要になる

o@ka-3 It [had been raining for a week before] we arrived.
= 私たちが着く前に、1週間雨が降り続いていました。
~ had been 〜ing for＋期間＋before
! 基準は「着いた」過去の時です。had been raining のうしろに for a week を置き、before で基準の時を続けます。

o@se-3 I had been looking for this book for months.
= 私はこの本を何か月もさがしていました。
~ look for を過去完了進行形にする
! 「さがし続けていた」は had been looking for です。さがす物を続け、最後に for months で長さを表します。

e@c5-3 When {I got} {home}, {my children} {*have been playing=>had been playing} games for three hours without a break.
= 私が帰宅したとき、子どもたちは休みなく3時間ゲームをしていました。
~ got に合わせて had been
! 帰宅した過去の時まで3時間続いていました。have been playing を had been playing に直します。
- 過去の時を表す文の主語と動詞で正しい / 「家に」を表す副詞として正しい / 複数の主語として正しく使われている / 過去の基準まで続いた動作なので had been playing にする必要がある

e@ch-6 She {was tired} {because} she {had been} {*stand=>standing} all day.
= 一日中立ちっぱなしだったので、彼女は疲れていました。
~ had been のうしろは ing 形
! had been のうしろを ing 形にして、続いていた動作を表します。stand を standing に直します。
- 過去の状態を表す形として正しい / 理由の文をつなぐ接続詞で正しい / 主語に続く過去完了の形で正しい / had been のうしろなので standing にする必要がある

r@cr-4 They had been arguing before I entered the room.
> *They were arguing for some time until I came in. / They started arguing after I came in. / They have never argued with me. / They will argue when I enter the room.
= 私が部屋に入る前まで、彼らは言い争っていました。
~ 過去完了進行形は基準の前からの継続
! 部屋に入った時より前から言い争いが続いていました。「入ってくるまでしばらく言い争っていた」が同じ内容です。
- 入る前からしばらく続いていたので同じ内容になる / 入ったあとに始まったことになり、順番が反対になる / 言い争ったことがないとなり、内容がちがう / これからの話になり、時がちがう

d@ka-2 A: You looked exhausted when I saw you yesterday. / B: Yeah, ___
> I’m practicing for two hours tomorrow. / I had been practiced for the match. / *I’d been practicing for the match all afternoon. / I practice the match since then.
= A: 昨日会ったとき、疲れ切っているようだったね。 B: うん、午後ずっと試合の練習をしていたんだ。
~ 昨日のようすの理由を I’d been 〜ing で言う
! 会った時より前まで続いていた練習が理由です。I’d been practicing は I had been practicing の短い形です。
- 明日の話で、昨日の疲れの理由にならない / 自分が「練習される」形になり、意味が合わない / 会う前まで続いていた動作で、疲れの理由になる / 現在形と since then の時が合わない

f@ai-4 The road was wet. It had been ___ until just before dawn. (rain)
> rained / *raining / rain / rains
= 道はぬれていました。夜明けの直前まで雨が降っていたのです。
~ had been に続く天気の動詞
! 夜明け前まで降り続いていた雨が原因です。had been のうしろを raining にして続く動作を表します。
- 天気の it では受け身の形にしない / had been raining で「降り続いていた」になる / been のうしろに原形は置けない / been のうしろに s の付いた形は置けない

# obligation|助動詞・義務
c@se-2 You ___ have a passport to enter that country.
> can / *must / may / would
= その国に入るにはパスポートを持っていなければなりません。
~ 決まりで必要なことは must
! 入国に必要な決まりを言っています。「〜しなければならない」という強い義務は must で表します。
- 「持つことができる」となり、必要だと言えない / 決まりで必要なことを表している / 「持っていてもよい」となり、必要だと言えない / 「持つだろう」となり、必要だと言えない

c@ch-5 The documents ___ be submitted by Friday at the latest.
> need to be / ought / *must / had
= 書類は遅くとも金曜日までに提出されなければなりません。
~ must be＋過去分詞
! 空所のすぐうしろに be があるので、原形を続けられる助動詞が入ります。must be submitted で「提出されなければならない」です。
- うしろの be と重なってしまう / うしろに to が必要なので、be に続かない / 助動詞＋be＋過去分詞の正しい形になる / had のうしろに原形の be は続けられない

u@cs-4 All visitors are ___ to sign their names here.
> demanded / *required / made up / insisted
= 訪問者は全員、ここに名前を書くことが求められています。
~ verbForm:〜するよう求められるは be required to
! 「〜するよう求められている」は be required to 〜 です。demand や insist は「人＋to」の形を作れません。
- demand は「人＋to」の形を作れない動詞になる / be required to で「〜しなければならない」になる / 「作り上げられた」の意味で、内容に合わない / insist は「人＋to」の形を作れない動詞になる

o@ch-4 You ought not to speak to her like that.
= 彼女にそんな口のきき方をするべきではありません。
~ ought not to＋原形
! ought to の否定は ought not to です。not は to の前に置き、speak to her、like that と続けます。

o@ka-3 We will have to change our plans again.
= 私たちはまた計画を変えなければならないでしょう。
~ will と have to を並べる
! 助動詞は2つ並べられないので will must とは言いません。will have to＋原形で「〜しなければならないだろう」です。

e@c5-3 {Students} {*don’t must=>must not} {bring} food {into} the computer room.
= 生徒はコンピューター室に食べ物を持ち込んではいけません。
~ must の否定に don’t は使わない
! 助動詞の否定は、すぐうしろに not を置きます。禁止を表すので must not とします。
- 冠詞の付かない複数の主語で正しい / 助動詞の否定なので must not にする必要がある / 助動詞のうしろの原形で正しい / 「〜の中へ」を表す前置詞で正しい

e@ch-6 {You should} {*to apologize=>apologize} {to} him {as soon as} possible.
= できるだけ早く彼に謝るべきです。
~ should のうしろに to は入れない
! should のうしろは動詞の原形です。to apologize の to を取ります。人に謝るは apologize to 人 です。
- 主語と助動詞の順として正しい / should のうしろなので apologize にする必要がある / 謝る相手を表す前置詞で正しい / 「できるだけ早く」の始まりとして正しい

r@cr-4 You don’t have to come if you are busy.
> You must not come if you are busy. / You should come even if you are busy. / *It is not necessary for you to come if you are busy. / You can’t come because you are busy.
= 忙しければ、来なくてもかまいません。
~ don’t have to は禁止ではない
! don’t have to は「〜する必要がない」で、来てもかまいません。It is not necessary と言いかえられます。
- 「来てはいけない」と禁止になり、内容がちがう / 忙しくても来るべきとなり、内容がちがう / 「来る必要はない」となり、同じ内容になる / 「来られない」となり、内容がちがう

d@se-4 A: Do I need to wear a tie at the party? / B: ___ It’s a casual event.
> Yes, you must. / No, you mustn’t come here. / *No, you don’t have to. / Yes, you needn’t.
= A: パーティーではネクタイをしなければなりませんか。 B: いいえ、必要ありません。気楽な集まりですから。
~ Do I need to 〜? への「必要ない」
! 気楽な集まりなので、ネクタイは必要ありません。「必要ない」は you don’t have to で答えます。
- 必要だとなり、気楽な集まりの話に合わない / 来てはいけないとなり、ネクタイの話に合わない / 「必要ない」と答えて、あとの理由に合う / Yes のうしろに否定の形は続けない

f@ai-4 Safety rules must ___ by all workers. (follow)
> follow / *be followed / be following / followed
= 安全規則はすべての働く人に守られなければなりません。
~ must のうしろを受け身にする
! 主語の「規則」は守られる側です。must のうしろは原形なので be followed とします。
- 規則が何かを守ることになり、by にも合わない / 規則が「守られる」ことを表す形になっている / 規則が何かを守っていることになってしまう / must のうしろに必要な be が足りない

# modalperf|助動詞+have done
c@c5-1 The ground is wet. It ___ last night.
> must rain / *must have rained / should have rained / can’t have rained
= 地面がぬれています。昨夜雨が降ったにちがいありません。
~ 過去への強い推量は must have
! 今のようすから昨夜のことを推量しています。「〜したにちがいない」は must have＋過去分詞なので must have rained です。
- 過去の推量には have＋過去分詞が必要になる / ぬれた地面から「降ったにちがいない」と推量している / 「降るべきだったのに」となり、内容が合わない / 「降ったはずがない」となり、ぬれた地面に合わない

c@se-2 I’m so sleepy. I ___ up so late last night.
> must have stayed / shouldn’t stay / *shouldn’t have stayed / needn’t stay
= とても眠いです。昨夜あんなに遅くまで起きているべきではありませんでした。
~ 過去にしたことへの後悔
! 夜ふかしをして後悔しています。「〜すべきではなかったのに」は shouldn’t have＋過去分詞なので shouldn’t have stayed です。
- 「起きていたにちがいない」となり、後悔にならない / これからの助言になり、last night に合わない / してしまったことへの後悔を表している / これからの話になり、last night に合わない

u@ri-4 She may have ___ the wrong bus.
> ridden to / *taken / driven / caught up
= 彼女はちがうバスに乗ったのかもしれません。
~ verbNoun:ちがうバスに乗るは take the wrong bus
! 「バスに乗る（利用する）」は take a bus です。may have のうしろは過去分詞なので taken とします。
- to が余分で、bus につながらない / take the wrong bus で「ちがうバスに乗る」になる / 「運転した」の意味で、客として乗ったことを表せない / 「追いついた」の意味で、内容に合わない

o@ka-3 He can’t have said such a rude thing.
= 彼がそんな失礼なことを言ったはずがありません。
~ can’t have＋過去分詞
! 「〜したはずがない」は can’t have＋過去分詞です。目的語は such a rude thing の順に並べます。

o@se-3 You should have told me about it sooner.
= あなたはもっと早くそのことを私に話すべきでした。
~ should have＋tell 人 about
! 「〜すべきだったのに」は should have told です。「人」me、「話の内容」about it、sooner の順に続けます。

e@c5-3 I {can’t find} {my umbrella}. {I must} {*leave=>have left} it on the train this morning.
= かさが見つかりません。今朝、電車に忘れてきたにちがいありません。
~ this morning があれば must have
! 今朝のこと（過去）を推量しています。must のうしろを have left にします。
- 「見つけられない」を表す助動詞と原形で正しい / 見つからない物を表す目的語で正しい / 主語と推量の助動詞として正しい / 過去の推量なので have left にする必要がある

e@cb-3 You {*needn’t bring=>needn’t have brought} {an umbrella} yesterday; {it was} sunny {all day}.
= 昨日はかさを持ってくる必要はなかったのに。一日中晴れていましたから。
~ したが必要なかったことは needn’t have
! 昨日持ってきたけれど必要なかった、という意味です。過去のことなので needn’t have brought とします。
- 過去のことなので needn’t have brought にする必要がある / 母音で始まる語の前の an で正しい / 天気を表す過去の文として正しい / 「一日中」を表す語句で正しい

r@cr-4 You should have locked the door.
> *You didn’t lock the door, which was a mistake. / You locked the door as you should. / You must lock the door now. / I’m sure that you locked the door.
= あなたはドアにかぎをかけるべきでした。
~ should have は「しなかった」をふくむ
! should have＋過去分詞は「すべきだったのに、しなかった」という意味です。かけなかったことが誤りだったと言っています。
- かけなかったのが誤りだったので同じ内容になる / かけたことになり、内容が反対になる / 今の義務の話になり、時がちがう / かけたと確信していることになり、内容がちがう

d@ri-3 A: Kate isn’t answering her phone. / B: ___ She usually goes to bed early.
> She should have answered tomorrow. / *She may have fallen asleep. / She can’t have a phone in bed. / She needn’t have been asleep.
= A: ケイトが電話に出ません。 B: 寝てしまったのかもしれません。いつも早く寝るから。
~ 今のようすから過去を推量する may have
! 電話に出ない理由を推量しています。早く寝る人なので、may have fallen asleep「寝てしまったのかもしれない」が合います。
- 過去の形と tomorrow の時が合わない / 早く寝るという話につながる推量になっている / 電話を持てないとなり、内容が合わない / 寝る必要がなかったとなり、内容が合わない

f@ai-4 They are late. They might have ___ the last train. (miss)
> miss / missing / *missed / to miss
= 彼らは遅いですね。終電に乗り遅れたのかもしれません。
~ might have のうしろの過去分詞
! might have のうしろは過去分詞です。miss を missed にして「乗り遅れたかもしれない」とします。
- have のうしろに原形は置けない / been がないので ing 形は置けない / might have のうしろの正しい過去分詞 / to が入ると別の意味になってしまう

# perfinf|完了不定詞
c@se-2 Our neighbor seems ___ away last weekend.
> to be / being / *to have been / to had been
= となりの人は先週末、留守だったようです。
~ seem より前のことは to have
! 「〜のようだ」は今の推量で、留守だったのは先週末です。文の動詞より前のことなので to have been にします。
- 今留守だという意味になり、last weekend に合わない / seem のうしろには to が必要になる / 文の動詞より前のことを表している / to のうしろは had ではなく原形の have にする

c@ri-4 I’m sorry ___ you waiting so long yesterday.
> to keep / keeping / to be kept / *to have kept
= 昨日は長い間お待たせしてすみませんでした。
~ 前にしたことをあやまる to have
! あやまっているのは今で、待たせたのは昨日です。前のことなので to have kept とします。
- 今かこれから待たせることになり、昨日に合わない / sorry のうしろに ing 形はそのまま置けない / 自分が待たされる側になってしまう / 今より前にしたことを表している

u@cs-4 She is ___ to have been a singer when she was young.
> told / *said / talked / spoken of
= 彼女は若いころ歌手だったと言われています。
~ setPhrase:〜だったと言われているは be said to have
! 「〜だと言われている」は be said to 〜 です。若いころのことなので to have been と続いています。
- be told to は「〜するように言われる」の意味になる / be said to で「〜だと言われている」になる / be talked to では「言われている」の意味にならない / of が余分で、to につながらない

o@ch-4 The castle is believed to have been built then.
= その城はその時に建てられたと信じられています。
~ to have been＋過去分詞
! 信じられているのは今、建てられたのは前です。to have のうしろを been built と受け身にします。

o@ka-3 I happened to have met her once before.
= 私はたまたま以前一度彼女に会ったことがありました。
~ happen to＋have＋過去分詞
! happen to 〜 は「たまたま〜する」です。前に会った経験なので to have met とし、once before を続けます。
& happened to have once met her before

e@c5-3 He {appears} {*to lose=>to have lost} {a lot of} weight {since} last month.
= 彼は先月からずいぶんやせたようです。
~ since があるのに to＋原形
! やせたのは先月から今までのことです。文の動詞 appears より前からのことなので to have lost にします。
- 「〜のようだ」を表す動詞として正しい / 前からのことなので to have lost にする必要がある / 数えられない名詞にも使えて正しい / 始まりの時を表す語として正しい

e@ch-6 {She} {was} {proud} {*to win=>to have won} the prize the year before.
= 彼女は前の年に賞をとったことを誇りに思っていました。
~ 文の動詞より前の出来事
! 誇りに思っていた時より、賞をとったのは前の年です。順番のちがいを to have won で表します。
- 主語として正しく使われている / 過去の状態を表す動詞で正しい / be動詞のうしろで気持ちを表す形容詞で正しい / 前の年のことなので to have won にする必要がある

r@cr-4 He is said to have lived in Paris.
> People say that he lives in Paris. / He said that he lived in Paris. / *People say that he lived in Paris before. / He was told to live in Paris.
= 彼はパリに住んでいたと言われています。
~ be said to have を People say に言いかえる
! 言われているのは今、住んでいたのは前です。People say that he lived 〜 と that の中を過去形にします。
- 今住んでいることになり、時がちがう / 彼自身が言ったことになり、内容がちがう / 人々が言い、住んでいたのは前なので同じ内容になる / 住むように言われたことになり、内容がちがう

d@tk-4 A: Your English is very natural. / B: Thank you. ___
> I’m glad to lose my English. / *I was lucky to have lived abroad as a child. / I seem to live abroad last year. / I am said to speaking English.
= A: 英語がとても自然ですね。 B: ありがとう。子どものころ外国に住んでいたのが幸運でした。
~ 幸運の理由になる前の経験
! 自然な英語の理由として、子どものころの経験を答えています。前のことなので to have lived を使います。
- 英語を失ってうれしいとなり、意味が通らない / 前の経験を理由に挙げていて、話に合う / to live と last year の時が合わない / to のうしろの形が正しくない

f@ai-4 The thief is thought to have ___ through the window. (enter)
> enter / entering / *entered / been entered
= どろぼうは窓から入ったと考えられています。
~ to have のうしろの過去分詞
! どろぼうは「入る」側なので受け身にはしません。to have のうしろを過去分詞の entered にします。
- have のうしろに原形は置けない / been がないので ing 形は置けない / 前にしたことを表す正しい過去分詞 / どろぼうが「入られる」側になってしまう

# beto|be to構文
c@ch-5 The Prime Minister ___ to visit Paris next month.
> must / *is / does / will
= 首相は来月パリを訪れる予定です。
~ 公の予定を表す be to
! 首相の公の予定です。is to visit のように〈be動詞＋to＋原形〉で「〜することになっている」と表します。
- must は助動詞なので、すぐうしろに原形が必要になる / is to visit で「訪れる予定だ」という意味になる / does のうしろに to は続けられない / will のうしろに to は続けられない

c@se-2 If you ___ succeed, you must work much harder.
> are / will to / *are to / were
= もし成功したいのなら、もっとずっと熱心に働かなければなりません。
~ if の中の be to は「〜したいなら」
! if の中の be to は「〜したい・〜するつもりなら」という意図を表します。原形 succeed の前に are to が必要です。
- 原形の succeed につなぐ to が足りない / will のうしろに to は置けない / 「成功したいのなら」という意図を表している / 原形の succeed につながらず、文にならない

u@ri-4 You are to ___ your promise whatever happens.
> hold up / *keep / protect / save
= 何があっても約束を守らなければなりません。
~ verbNoun:約束を守るは keep a promise
! 「約束を守る」は keep a promise です。日本語の「守る」につられて protect を使わないようにします。
- 「持ち上げる」などの意味で、約束に合わない / keep your promise で「約束を守る」になる / 危険から守るときの語で、約束には使わない / 「救う・貯める」の意味で、約束には使わない

o@ch-4 No one is to leave the room without permission.
= だれも許可なく部屋を出てはいけません。
~ 主語が No one の be to
! No one is to 〜 は「だれも〜してはならない」です。leave the room のうしろに without permission を続けます。

o@se-3 The keys were nowhere to be found.
= かぎはどこにも見つかりませんでした。
~ be nowhere to be found の形
! 「どこにも見つからない」は be nowhere to be found です。かぎは「見つけられる」側なので to be found とします。

e@c5-3 {The opening ceremony} {is} {*to holding=>to be held} in the main hall {at ten}.
= 開会式は10時に大ホールで行われる予定です。
~ be to のうしろを受け身にする
! 式は「行われる」側です。be to のうしろを受け身の原形にして to be held とします。
- 単数の主語として正しく使われている / 単数の主語に合う be動詞で正しい / 行われる側なので to be held にする必要がある / 時刻を表す語句で使われていて正しい

e@ch-6 You {*are finishing=>are to finish} your homework before you {watch} TV. {Those} are {your mother’s} orders.
= テレビを見る前に宿題を終えなければなりません。それがお母さんの命令です。
~ 命令は進行形でなく be to
! うしろに「お母さんの命令」とあるので義務を表します。are finishing を are to finish に直します。
- 命令の内容なので are to finish にする必要がある / before の中の現在形として正しい / orders を受ける複数の主語で正しい / 「お母さんの」を表す形で正しい

s@ai-5 The two leaders are {to} meet in Geneva next week.
> She wants to be a pilot. / *The train is to leave at noon. / I went out to buy some milk for tea. / It is easy to make mistakes.
= 2人の指導者は来週ジュネーブで会う予定です。
~ 予定を表す be to を見分ける
! 下線の to は be動詞のすぐあとにあり、「会う予定だ」と予定を表しています。is to leave が同じ使い方です。
- want の目的語になる「〜すること」の to / be動詞のあとで予定を表す、同じ使い方の to / 「〜するために」と目的を表す to / It が受ける本当の主語を作る to

d@se-4 A: Can I take pictures in this museum? / B: No. ___
> You are taking pictures. / You had to take pictures. / Pictures are to take you. / *You are not to take pictures here.
= A: この美術館で写真をとってもいいですか。 B: いいえ。ここでは写真をとってはいけません。
~ be not to で禁止を言う
! No と答えているので禁止の文が続きます。be not to 〜 は「〜してはならない」という意味です。
- 今とっているとなり、No に合わない / 過去の義務の話になり、No に合わない / 写真があなたをとるとなり、意味が通らない / 「とってはいけない」と禁止していて No に合う

f@ai-4 He was never ___ his family again. (see)
> seeing / *to see / seen / saw
= 彼が家族に再び会うことは決してありませんでした。
~ 運命を表す was never to
! was never to 〜 は「（その後）決して〜することはなかった」という運命を表します。see を to see にします。
- 進行形になり、again に続く運命を表せない / 「二度と会わない運命だった」ことを表す / 彼が「見られる」側になり、his family につながらない / was のうしろに過去形は置けない

# causative|使役
c@c5-1 I’ll have my secretary ___ you tomorrow.
> to call / called / *call / calling to
= 明日、秘書にあなたへ電話させます。
~ have＋人＋原形
! 秘書は「電話する」側です。have＋人のうしろは to のない原形なので call とします。
- have 人のうしろに to は付けない / 秘書が「電話される」側になり、you につながらない / 秘書が電話することを表している / to が余分で、you につながらない

c@se-2 She got her purse ___ on the crowded train.
> steal / stealing / to steal / *stolen
= 彼女は混んだ電車で財布を盗まれました。
~ 被害を表す get＋物＋過去分詞
! 財布は「盗まれる」側なので stolen とします。get＋物＋過去分詞は「〜される」という被害も表します。
- 物のうしろに原形は置けず、財布が盗む側になる / 財布が何かを盗む側になってしまう / 財布が何かを盗む側になり、意味が通らない / 財布が「盗まれる」ことを表している

u@ri-4 The heavy rain ___ the river to overflow.
> made / let / *caused / had
= 大雨のために川があふれました。
~ verbForm:〜する原因になるは cause A to
! うしろが to overflow なので、A to 〜 の形を作れる caused を選びます。made や let のうしろは原形です。
- make A のうしろは to のない原形になる / let A のうしろは to のない原形になる / cause A to で「Aが〜する原因になる」になる / have A のうしろは to のない原形になる

o@ch-4 I got my brother to repair the old radio.
= 私は兄に古いラジオを修理してもらいました。
~ get＋人＋to＋原形＋物
! get は have とちがい、人のうしろに to＋原形を置きます。my brother to repair の順にします。

o@ka-3 I need to have my eyes examined soon.
= 私は近いうちに目を検査してもらう必要があります。
~ need to have＋物＋過去分詞
! 目は「検査される」側なので have my eyes examined とします。need to のうしろは原形の have です。

e@c5-3 My parents {*made me to study=>made me study} {every night} {until} I {passed} the exam.
= 両親は、私が試験に合格するまで毎晩私に勉強をさせました。
~ made のうしろの to
! make＋人のうしろは to のない原形です。made me to study の to を取って made me study とします。
- make 人のうしろなので to を取る必要がある / 「毎晩」を表す語句で正しい / 「〜するまで」を表す接続詞で正しい / 過去の時を表す動詞で正しい

e@gk-5 I {was} {made} {*wait=>to wait} {in the hall} for an hour.
= 私はホールで1時間待たされました。
~ make を受け身にすると to が出る
! make＋人＋原形を受け身にすると be made to＋原形になります。wait を to wait に直します。
- 過去の受け身を作る be動詞で正しい / 「〜させられた」の過去分詞で正しい / 受け身では to が必要なので to wait にする必要がある / 待った場所を表す語句で正しい

r@cr-4 I had my watch repaired.
> I repaired my watch myself. / *Someone repaired my watch at my request. / My watch was already repaired when I bought it. / I had to repair my watch.
= 私はうで時計を修理してもらいました。
~ have＋物＋過去分詞は人にしてもらうこと
! had my watch repaired は「（人に頼んで）修理してもらった」です。修理したのは自分ではありません。
- 自分で修理したことになり、内容がちがう / 頼んで人に修理してもらったので同じ内容になる / 買った時の状態の話になり、内容がちがう / 修理する義務の話になり、内容がちがう

d@cb-1 A: Your hair looks great! / B: Thanks. ___
> I had cut by a new shop. / My hair had me cut. / *I had it cut yesterday. / I made it to cut yesterday.
= A: 髪型、すてきですね。 B: ありがとう。昨日切ってもらったんです。
~ have it cut で髪の話をする
! 髪は「切られる」側なので have it cut です。cut は過去分詞も同じ形です。
- 何を切ったのかが抜けていて、形も正しくない / 髪が私に切らせたとなり、意味が通らない / 昨日切ってもらったと答えていて合う / make のうしろの形が正しくない

f@ai-4 Don’t leave the baby ___ alone. (cry)
> cry / cried / *crying / to cry
= 赤ちゃんを1人で泣かせたままにしておいてはいけません。
~ leave＋人＋〜ing
! 「〜している状態のままにしておく」は leave＋人＋〜ing です。赤ちゃんは泣いている側なので crying です。
- leave 人のうしろに原形は置けない / 赤ちゃんが「泣かれた」となり、意味が合わない / 「泣いている状態」のままにすることを表す / 「泣くために残す」となり、内容に合わない

# gerundidiom|動名詞の慣用
c@c5-1 There is no way of ___ when the train will come.
> know / to know / *knowing / known
= 電車がいつ来るか、知る方法がありません。
~ There is no way of 〜ing の形
! of は前置詞なので、うしろは knowing にします。There is no way of knowing は「知る方法がない」という意味です。
- 前置詞 of のうしろに原形は置けない / 前置詞 of のうしろに to＋原形は置けない / 前置詞 of のうしろの正しい ing 形 / 前置詞 of のうしろに過去分詞は置けない

c@se-2 Would you mind ___ the window? It’s cold.
> to close / *closing / close / to closing
= 窓を閉めていただけませんか。寒いので。
~ Would you mind 〜ing? は頼む言い方
! mind のうしろは ing 形だけです。Would you mind closing 〜? は「〜していただけませんか」とていねいに頼みます。
- mind は to＋原形を目的語にしない / mind の目的語になる ing 形で頼んでいる / mind のうしろに原形は置けない / mind のうしろに to＋ing 形は置けない

u@ri-4 It goes without ___ that health is precious.
> talking / *saying / telling / speaking
= 健康が大切だということは言うまでもありません。
~ setPhrase:言うまでもないは It goes without saying
! It goes without saying that 〜 は「〜は言うまでもない」です。「言わなくても通じる」という発想の言い方です。
- without talking では「言うまでもない」にならない / It goes without saying の決まった言い方になる / tell には言う相手が必要で、この言い方に使わない / without speaking では「言うまでもない」にならない

o@ch-4 Do you mind my sitting next to you?
= あなたのとなりに座ってもいいですか。
~ mind＋所有格＋〜ing
! 座るのは「私」なので sitting の前に my を置きます。mind my sitting で「私が座ることを気にする」です。

o@ka-3 On arriving at the hotel, she called her parents.
= ホテルに着くとすぐに、彼女は両親に電話しました。
~ On 〜ing のまとまりを先に置く
! On arriving は「着くとすぐに」です。arrive at the hotel のまとまりを作り、コンマのあとに文を続けます。

e@c5-3 {He} {objected} {to} {*be treated=>being treated} like a child.
= 彼は子どものように扱われることに反対しました。
~ object to のうしろは ing 形
! object to の to は前置詞です。「扱われること」なので being treated とします。
- 主語として正しく使われている / 「反対した」の過去形で正しい / object に続く前置詞で正しい / 前置詞のうしろなので being treated にする必要がある

e@ch-6 {It is} {no good} {*complain=>complaining} about {the weather}.
= 天気について文句を言ってもむだです。
~ It is no good 〜ing の形
! It is no good 〜ing は「〜してもむだだ」です。complain を complaining に直します。
- 形式的な主語の It で始まる形で正しい / 「むだだ」を表す語句で正しい / no good のうしろなので complaining にする必要がある / 天気を表す the の付いた形で正しい

r@cr-4 I never see this picture without thinking of my grandfather.
> I see this picture when I miss my grandfather. / I have never seen a picture of my grandfather. / I can’t think of my grandfather without this old picture. / *Whenever I see this picture, I think of my grandfather.
= この絵を見ると、必ず祖父を思い出します。
~ never 〜 without 〜ing は「〜すると必ず」
! 「思い出さずに見ることは決してない」は「見ればいつも思い出す」という意味です。Whenever で言いかえられます。
- 恋しいときに見るとなり、関係が反対になる / 写真を見たことがないとなり、内容がちがう / 絵がないと思い出せないとなり、内容がちがう / 見るたびに思い出すので同じ内容になる

d@c5-2 A: Would you mind helping me with this desk? / B: ___
> Yes, I would. It’s easy. / *Not at all. Where shall I put it? / I don’t have a mind. / Never mind helping.
= A: この机を運ぶのを手伝っていただけませんか。 B: いいですよ。どこに置きましょうか。
~ Would you mind への引き受ける返事
! mind は「いやだと思う」です。引き受けるときは「少しもいやではない」という Not at all. で答えます。
- 「いやだ」と断る答えになり、あとと合わない / 「少しもかまわない」と引き受けている / 心がないとなり、意味が通らない / 形が正しくなく、返事にならない

f@ai-4 He is proud of his son ___ a doctor. (be)
> is / to be / *being / been
= 彼は息子が医者であることを誇りに思っています。
~ 意味上の主語が付いた動名詞
! of は前置詞なので「〜であること」は being で表します。his son はだれが医者かを表す意味上の主語です。
- 前置詞 of のうしろに文はそのまま置けない / 前置詞 of のうしろに to＋原形は置けない / 「息子が医者であること」という意味になる / been だけでは「〜であること」を表せない

# partconst|分詞構文
c@ch-5 ___ in a small village, he was surprised at the size of the city.
> Growing up to / *Having grown up / Grow up / To have grown up
= 小さな村で育ったので、彼は都会の大きさにおどろきました。
~ 文の動詞より前なら Having＋過去分詞
! 育ったのは、おどろいたときより前のことです。前のことを表す分詞構文は Having grown up とします。
- to が余分で、in につながらない / おどろくより前に育ったことを表している / 原形で始めると命令文になってしまう / 目的などを表す形になり、理由を表せない

c@se-2 He was lying on the sofa with his eyes ___.
> closing / close / to close / *closed
= 彼は目を閉じてソファに横になっていました。
~ with＋物＋過去分詞
! 目は「閉じられる」側です。with＋物＋過去分詞で「〜を…した状態で」を表すので closed とします。
- 目が何かを閉じていることになってしまう / 動詞の原形はこの位置に置けない / 「これから閉じる」となり、状態を表せない / 「目を閉じた状態で」を表している

u@ri-4 ___ from the look on his face, he is angry.
> Judged / *Judging / To judging / Judge
= 顔つきから判断すると、彼は怒っています。
~ setPhrase:〜から判断するとは judging from
! judging from 〜 は「〜から判断すると」という決まった言い方です。文の主語に関係なく judging のまま使います。
- この決まった言い方では過去分詞にしない / judging from で「〜から判断すると」になる / to のうしろに ing 形を置く形は使わない / 原形で始めると命令文になってしまう

o@ch-4 Not having slept well, I couldn’t concentrate in class.
= よく眠れなかったので、私は授業に集中できませんでした。
~ Not having＋過去分詞
! 眠れなかったのは授業の前なので having slept とします。否定の Not はその前に置きます。

o@ka-3 The movie being over, everyone left the theater.
= 映画が終わったので、みんなは映画館を出ました。
~ 主語を残した分詞構文
! 「映画」と「みんな」で主語がちがうので、The movie を being の前に残します。コンマのあとに文を続けます。

e@c5-3 {*Having warned=>Having been warned} {about} the storm, {we stayed} {indoors}.
= あらしについて注意を受けていたので、私たちは家の中にいました。
~ 「注意される」側の分詞構文
! 主語の「私たち」は注意を受けた側です。受け身にして Having been warned とします。
- 注意された側なので Having been warned にする必要がある / 注意の内容を表す前置詞で正しい / 主語と過去の動詞で正しい / 「屋内に」を表す副詞で正しい

e@ch-6 {*Comparing=>Compared} {with} other countries, Japan {has} {many} earthquakes.
= ほかの国と比べると、日本は地震が多いです。
~ 「〜と比べると」は compared with
! 主語の Japan は「比べられる」側です。Comparing を Compared に直します。
- 日本は比べられる側なので Compared にする必要がある / compared に続く前置詞で正しい / 単数の主語に合う動詞で正しい / 数えられる複数の名詞に合い正しい

r@cr-4 Having finished the work, he went out for a walk.
> He went out for a walk before he finished the work. / *After he had finished the work, he went out for a walk. / He finished the work while he was walking. / He finished the work because he wanted a walk.
= 仕事を終えてから、彼は散歩に出かけました。
~ Having＋過去分詞を After に戻す
! Having finished は went out より前のことです。After he had finished と言いかえられます。
- 終える前に出かけたことになり、順番が反対になる / 終えたあとに出かけたので同じ内容になる / 歩きながら終えたことになり、内容がちがう / 散歩が理由になってしまい、内容がちがう

d@cg-3 A: Why didn’t you say hello to Mr. Tani? / B: ___
> Never meeting him, he said hello. / *Never having met him, I didn’t know who he was. / Having never him met, I said hello. / Met him never, I knew him.
= A: どうして谷さんにあいさつしなかったのですか。 B: 会ったことがなかったので、だれか分からなかったんです。
~ 会ったことがない理由を分詞構文で言う
! あいさつしなかった理由は「会ったことがなかったから」です。Never having met him で前の経験を否定します。
- うしろの主語が彼になり、理由の答えにならない / 会った経験がなく、だれか分からなかった理由になる / 語順が正しくなく、内容も反対になる / 語順が正しくなく、知っていたとなり合わない

f@ai-4 ___ by the crowd, the singer waved from the stage. (cheer)
> Cheering / *Cheered / Cheer / To cheer
= 群衆に声援を送られて、その歌手はステージから手を振りました。
~ by があれば過去分詞で始める
! 歌手は「声援を送られる」側で、うしろに by the crowd があります。過去分詞の Cheered で始めます。
- 歌手が声援を送る側になり、by に合わない / 「声援を送られて」という受け身を表している / 原形で始めると命令文になってしまう / 「声援するために」となり、by に合わない

# what|関係代名詞 what
c@c5-1 He is ___ is called a self-made man.
> that / which / *what / who
= 彼はいわゆる、自分の力で成功した人です。
~ what is called は「いわゆる」
! what is called 〜 は「いわゆる〜」です。前に先行詞がなく、is called の主語になる what を使います。
- 前に先行詞がないので使えない / 前に先行詞がなく、人にも使わない / 「〜と呼ばれるもの」で「いわゆる」になる / 前に先行詞がないので使えない語

c@se-2 ___ matters most is not money but time.
> That / It / Which / *What
= 最も大切なのは、お金ではなく時間です。
~ 動詞 matter の主語になる what
! matters の主語がなく、前に先行詞もありません。「最も大切なこと」を1語で始める What を使います。
- うしろの matters の主語が足りなくなる / うしろの is とつなぐ働きがない / 前に先行詞がないので使えない / 「大切なこと」という主語を作っている

u@ri-4 The room was small, and what was ___, it had no window.
> bad / *worse / better / worst of
= 部屋はせまく、さらに悪いことに窓がありませんでした。
~ setPhrase:さらに悪いことには what is worse
! what is worse は「さらに悪いことに」です。過去の話なので what was worse となっています。
- もとの形では「さらに悪いことに」を表せない / 比較級で「さらに悪いことに」という意味になる / 「さらによいことに」となり、内容に合わない / of が余分で、文がつながらない

o@ch-4 You should do what you think is right.
= あなたは正しいと思うことをするべきです。
~ what you think is right の並び
! what が is の主語です。「あなたが思う」you think が what と is の間にはさまっています。

o@se-3 I owe what I am today to my teacher.
= 今日の私があるのは先生のおかげです。
~ what I am と owe A to B
! what I am today は「今日の私」です。owe A to B「AはBのおかげだ」の A に、このまとまりを置きます。

e@c5-3 {*That=>What} {she needs} {is} not advice {but} time to rest.
= 彼女に必要なのは助言ではなく、休む時間です。
~ needs の目的語がなければ What
! needs のうしろに「何を」が足りません。That を What に直すと「彼女が必要とする物」になります。
- needs の目的語が足りないので What にする必要がある / 主語と動詞の形として正しい / what のまとまりに合う単数の動詞で正しい / not A but B の形で正しい

e@ch-6 Thanks to {*that=>what} you {taught} us, {we were} able {to solve} the problem.
= あなたが教えてくれたことのおかげで、私たちは問題を解けました。
~ 前置詞のうしろの what
! Thanks to のうしろに「あなたが教えてくれたこと」という名詞のまとまりが必要です。what を使います。
- 「教えたこと」という名詞のまとまりなので what にする必要がある / 「教えた」の過去形で正しい / 複数の主語に合う過去の形で正しい / be able に続く to＋原形で正しい

r@cr-4 He is not what he was ten years ago.
> He was not here ten years ago. / He is the same as he was ten years ago. / *He is different from the person he was ten years ago. / He doesn’t remember what he did ten years ago.
= 彼は10年前の彼ではありません。
~ what he was は「昔の彼」
! what he was ten years ago は「10年前の彼（の姿）」です。昔とはちがうという内容になります。
- 10年前にいなかったことになり、内容がちがう / 昔と同じことになり、内容が反対になる / 昔の彼とはちがうとなり、同じ内容になる / 覚えていないとなり、内容がちがう

d@ri-3 A: Shall we order pizza? / B: ___
> That’s which I was thinking. / What were thinking I? / It’s that I thinking. / *That’s just what I was going to say.
= A: ピザを頼みましょうか。 B: ちょうどそう言おうと思っていたところです。
~ That’s just what で賛成する
! That’s just what I was going to say. は「まさにそう言おうとしていた」と賛成する言い方です。
- 前に先行詞がないので which は使えない / 語順が正しくなく、返事にならない / be動詞が足りず、意味も通らない / 相手の考えに賛成していて、形も正しい

f@ai-4 What the scientists discovered in the caves ___ later reported in the news. (be)
> were / *was / being / are
= 科学者たちが洞くつで発見したことは、のちにニュースで報じられました。
~ 直前の複数名詞にまどわされない what
! 主語は What から caves までで、1つのまとまりです。caves に合わせず、単数の過去形 was にします。
- 直前の caves に合わせてしまっている / 1つのまとまりに合う単数の過去形になる / 文の動詞が必要なので ing 形は使えない / 直前の caves に合わせ、時も合っていない

# whose|関係代名詞 whose
c@c5-1 I have a friend ___ father is a famous chef.
> who / which / *whose / that
= 私には、お父さんが有名な料理人の友だちがいます。
~ うしろの名詞の前に冠詞がなければ whose
! 「友だちのお父さん」という関係です。名詞 father の前に置いて「その人の」を表す whose を使います。
- father の前に置いて持ち主を表せない / 人を受けず、持ち主も表せない / 「その友だちの」と father につながる / father の前に置いて持ち主を表せない語

c@ck-2 The house ___ roof is red belongs to my uncle.
> which / *whose / of which / that its
= 屋根の赤い家は私のおじのものです。
~ 物が先行詞でも whose
! 「その家の屋根」という関係です。先行詞が物でも、持ち主を表すときは whose を使います。
- roof の前に置いて「その家の」を表せない / 物の「その〜」も表すことができる / of which を使うなら the roof of which の順にする / 関係代名詞と its を重ねることはできない

u@ri-4 She is an artist whose work I am ___ with.
> known / *familiar / popular / similar
= 彼女は、私が作品をよく知っている芸術家です。
~ adjPrep:〜をよく知っているは be familiar with
! 「人が物事をよく知っている」は be familiar with 〜 です。whose work がもともと with のうしろにありました。
- be known with という言い方はこの意味で使わない / be familiar with で「〜をよく知っている」になる / be popular with は「〜に人気がある」で合わない / 似ている相手を表すときは to を使う

o@ch-4 He is the writer whose novels everyone reads now.
= 彼は、今みんなが小説を読んでいる作家です。
~ whose＋名詞＋主語＋動詞
! whose novels は reads の目的語です。whose のまとまりを the writer のすぐうしろに置き、everyone reads を続けます。

o@ka-3 I met a woman whose name I forgot.
= 私は、名前を忘れてしまった女性に会いました。
~ whose＋名詞が目的語になる文
! 「その女性の名前を忘れた」が元の形です。whose name を前に出し、そのうしろに I forgot を置きます。

e@c5-3 The company {*which=>whose} products {are sold} {worldwide} {is} based in Osaka.
= 製品が世界中で売られているその会社は、大阪に本社があります。
~ 製品の持ち主は会社
! 「その会社の製品」なので which ではなく whose にします。products の前に冠詞がないことも手がかりです。
- 会社の製品を表すので whose にする必要がある / 製品が「売られている」受け身の形で正しい / 「世界中で」を表す副詞で正しい / 主語 The company に合う単数の動詞で正しい

e@gk-5 {Children} {whose} {*the parents=>parents} work late can stay at school {until six}.
= 親が遅くまで働いている子どもは、6時まで学校にいられます。
~ whose のうしろに冠詞は置かない
! whose は「その人の」という意味なので、うしろの名詞に the は付けません。the を取って parents とします。
- うしろから説明される複数の名詞で正しい / 子どもたちの親を表す語として正しい / whose のうしろなので the を取る必要がある / 「6時まで」を表す語句で正しい

r@cr-4 I know a boy whose brother plays professional soccer.
> I know a boy who plays professional soccer. / I know a professional soccer player’s father. / *I know a boy, and his brother is a professional soccer player. / I know a boy and a professional soccer player.
= 私は、お兄さんがプロのサッカー選手をしている男の子を知っています。
~ whose を his に戻して考える
! whose brother は「その男の子のお兄さん」です。プロの選手は男の子ではなく、お兄さんです。
- 男の子が選手になってしまい、内容がちがう / 選手の父親の話になり、内容がちがう / 男の子の兄が選手なので同じ内容になる / 2人が兄弟だと分からず、内容がちがう

d@se-4 A: Which student won the speech contest? / B: The one ___
> who hair is long. / which hair is long. / her hair is long. / *whose hair is long.
= A: スピーチコンテストで優勝したのはどの生徒ですか。 B: 髪の長い人です。
~ 人の特徴を whose で説明する
! 「その人の髪が長い」という特徴で説明します。the one whose hair is long の形になります。
- who は hair の持ち主を表せない / which は人を受けず、持ち主も表せない / 2つの文をつなぐ働きがない / 「髪の長い人」と特徴を正しく説明している

f@ai-4 There are many languages whose speakers ___ in number. (decrease)
> decreases / *are decreasing / is decreasing / decreasing
= 話す人の数が減っている言語がたくさんあります。
~ whose＋名詞に動詞を合わせる
! 動詞の主語は whose のうしろの speakers で複数です。減り続けているので are decreasing とします。
- speakers が複数なので s は付けない / 複数の speakers に合い、進む変化を表す / speakers が複数なので is は合わない / be動詞がないので文の動詞にならない

# relapp|関係代名詞応用
c@c5-1 He has three sons, all of ___ are doctors.
> them / who / *whom / which
= 彼には息子が3人いて、全員が医者です。
~ all of のうしろは whom
! コンマのうしろを続けるつなぎの働きが必要です。前置詞 of のうしろで人を受けるのは whom です。
- 2つの文をつなぐ働きがない / 前置詞のうしろには置かない形になる / of のうしろで人を受け、文もつないでいる / 物を受ける語で、sons には使わない

c@ch-5 She bought ten books, most of ___ were about history.
> them / *which / whom / that
= 彼女は本を10冊買い、そのほとんどが歴史の本でした。
~ most of のうしろは物なら which
! 先行詞は books で物です。コンマのうしろで most of に続け、文をつなぐのは which です。
- 2つの文をつなぐ働きがない / of のうしろで物を受け、文もつないでいる / 人を受ける語で、books には使わない / 前置詞のうしろに関係代名詞の that は置けない

u@ri-4 I have two sisters, ___ of whom live in Tokyo.
> either / every / *both / all
= 私には姉が2人いて、2人とも東京に住んでいます。
~ confusable:2人の全部は both、3人以上の全部は all
! two sisters なので、2人の「両方」を表す both を使います。all は3人以上の全部に使います。
- 「どちらか1人」となり、live に合わない / every のうしろに of は置けない / 2人の「両方」を表し、live にも合う / 3人以上の全部に使うので、2人には合わない

o@ch-4 There were many problems, some of which were serious.
= 多くの問題があり、そのうちのいくつかは深刻でした。
~ some of which＋動詞
! 「そのうちのいくつか」は some of which です。このまとまりを主語にして were serious を続けます。

o@ka-3 He said nothing, which made her even more angry.
= 彼は何も言わず、それが彼女をさらに怒らせました。
~ 前の文全体を受ける which made
! 「何も言わなかったこと」を which で受けます。make A B の形で made her even more angry と続けます。

e@c5-3 {There are} thirty students in {the class}, {half of} {*them=>whom} are from abroad.
= そのクラスには30人の生徒がいて、半数は外国の出身です。
~ コンマだけで文はつなげない
! コンマだけでは2つの文をつなげません。them を whom に直すと、文をつなぐ働きが加わります。
- 複数の生徒に合う形で正しい / 1つに決まったクラスを表して正しい / 「〜の半分」を表す語句で正しい / 文をつなぐ働きが必要なので whom にする必要がある

e@ch-6 {The hotel} {has} 200 rooms, {many} {*of whom=>of which} overlook the ocean.
= そのホテルには200の部屋があり、その多くから海が見えます。
~ 物を受けるなら of which
! 先行詞は rooms で物です。of whom を of which に直します。
- 単数の主語として正しく使われている / 単数の主語に合う動詞で正しい / 「その多く」を表す語で正しい / 部屋は物なので of which にする必要がある

r@cr-4 She invited fifty people, only a few of whom came.
> She invited only a few people to come. / *She invited fifty people, but most of them didn’t come. / All the people she invited came. / Fifty people came, though she invited a few.
= 彼女は50人を招待しましたが、来たのはほんの数人でした。
~ only a few of whom は「ごく一部だけ」
! 招待したのは50人で、来たのはその中のほんの数人です。「ほとんど来なかった」が同じ内容です。
- 招待した人数が少ないことになり、内容がちがう / ほとんどの人が来なかったので同じ内容になる / 全員が来たことになり、内容が反対になる / 来た人数と招待した人数が反対になっている

d@cb-1 A: How are your classmates? / B: They’re nice! ___
> There are twenty, most of they are friendly. / *There are twenty, most of whom live near the school. / There are twenty most live near. / Most of which people live near.
= A: 新しいクラスメートはどう。 B: いい人たちだよ。20人いて、ほとんどが学校の近くに住んでいるんだ。
~ 人数のあとに most of whom で説明を足す
! 人数を言ったあと、コンマと most of whom で説明を足しています。人を受けるので whom です。
- of のうしろに they は置けない / 人を受ける whom で、説明を正しく足している / 2つの文をつなぐ語が足りない / which が people の前にあり、形が正しくない

f@ai-4 The team has several stars, one of whom ___ only sixteen. (be)
> are / being / *is / were
= そのチームには何人かのスター選手がいて、そのうちの1人はまだ16歳です。
~ one of whom は単数
! 主語の中心は one「1人」です。whom が複数の選手を指していても、動詞は単数の is にします。
- 中心の one は単数なので are は合わない / 文の動詞が必要なので ing 形は使えない / 中心の one に合い、今の年れいを表す / 中心の one は単数で、時も合っていない

# subjunctive|仮定法
c@c5-1 ___ it not for water, no living things could survive.
> Is / If / *Were / Had
= もし水がなければ、どんな生き物も生き延びられないでしょう。
~ Were it not for は if を省いた倒置
! If it were not for 〜「〜がなければ」の if を省くと、were が前に出て Were it not for 〜 となります。
- 事実とちがう仮定なので、現在形の is は使わない / if を使うなら it were not の順になる / if を省いて were を前に出した形になる / うしろに been があるときの過去の形で使う

c@se-2 If you ___ see Tom, tell him to call me.
> would / *should / had / were
= 万一トムに会ったら、私に電話するように言ってください。
~ 「万一」の should
! 可能性が低いことを「万一〜したら」と言うとき、if の中に should を使います。うしろは命令文でもかまいません。
- 「万一〜したら」の意味で would は使わない / 「万一会ったら」と低い可能性を表している / うしろの see と形が合わない / うしろの see と形が合わず、to も足りない

u@ri-4 ___ for your help, I would be in trouble now.
> Without / *But / Instead / Unless
= あなたの助けがなければ、私は今ごろ困っているでしょう。
~ setPhrase:〜がなければは but for
! but for 〜 は「〜がなければ」で、without 〜 と同じ意味です。空所のうしろに for があるので But を選びます。
- without は for を付けずに使う / but for で「〜がなければ」という意味になる / instead は of を続けて「〜の代わりに」となり、for は続かない / うしろに主語と動詞が必要な接続詞になる

o@ch-4 He spends money as if he were rich.
= 彼はまるで金持ちであるかのようにお金を使います。
~ as if＋主語＋were
! 「まるで〜のように」は as if です。本当は金持ちではないので he were rich とします。

o@ka-3 If I had taken the medicine, [I would be fine] now.
= あの薬を飲んでいたら、今ごろ元気でしょうに。
~ 過去の仮定と今の結果
! 飲まなかったのは過去、元気でないのは今です。うしろは would have ではなく would be にし、now を付けます。

e@c5-3 {If} {the sun} {*is to=>were to} rise {in the west}, I would not change my mind.
= たとえ太陽が西から昇っても、私は気が変わらないでしょう。
~ ありえない仮定は were to
! 太陽が西から昇ることはありえません。ありえない仮定は were to で表すので is to を直します。
- 仮定を始める接続詞で正しい / 1つしかない物を表す主語で正しい / ありえない仮定なので were to にする必要がある / 方角を表す語句で使われていて正しい

e@ch-6 {I wish} {I} {*am=>were} {as tall as} my brother.
= 兄と同じくらい背が高ければなあ。
~ I wish のうしろの be動詞
! 今の事実とちがう願いなので、I wish のうしろは過去形にします。be動詞は were を使います。
- 今の願いを表す形で正しい / うしろの文の主語で正しい / 事実とちがう願いなので were にする必要がある / 「〜と同じくらい背が高い」の形で正しい

r@cr-4 Without your advice, I would have failed.
> You gave me no advice, so I failed. / *I didn’t fail because you gave me advice. / I failed though you gave me advice. / I will fail if you don’t advise me.
= あなたの助言がなかったら、私は失敗していたでしょう。
~ Without の仮定を事実に戻す
! 実際には助言があり、失敗しませんでした。仮定と反対の事実を書いた文を選びます。
- 助言がなくて失敗したことになり、事実と反対になる / 助言のおかげで失敗しなかったという事実になる / 失敗したことになり、事実と反対になる / これからの話になり、時がちがう

d@se-4 A: Are you coming to the beach with us? / B: ___ I have to work.
> I hope I went there. / I wish I can. / *I wish I could. / I would if I can’t.
= A: いっしょに海へ行きますか。 B: 行けたらいいのですが。仕事があるんです。
~ 残念な気持ちで断る I wish I could
! 仕事で行けないので、さそいを断っています。I wish I could. は「できたらいいのですが」とやわらかく断る言い方です。
- hope のうしろの形が合わず、意味も通らない / I wish のうしろに can は使わない / 行けない残念な気持ちを表して断っている / 「できないなら行く」となり、意味が通らない

f@ai-4 It’s time you ___ your own decisions. (make)
> make / will make / *made / making
= あなたはもう自分で決める時期です。
~ It’s time のうしろの過去形
! It’s time＋主語のうしろは過去形です。「もう〜していてよいころだ」という意味なので made とします。
- It’s time＋主語のうしろは現在形にしない / It’s time＋主語のうしろに will は使わない / まだしていないことを過去形で表している / be動詞がないので文の動詞にならない

# subjpastperf|仮定法過去完了
c@c5-1 If I ___ about the meeting, I would have attended it.
> knew / have known / *had known / would know
= もしその会議のことを知っていたら、出席したでしょう。
~ would have があれば if の中は had
! うしろが would have attended なので、過去の事実とちがう仮定です。if の中は had known とします。
- 今の事実とちがう仮定の形で、うしろに合わない / 仮定を表す形ではなく、うしろに合わない / 過去の事実とちがう仮定を表している / if の中に would は使わない

c@se-2 ___ I known your address, I would have written to you.
> If / Did / Should / *Had
= あなたの住所を知っていたら、手紙を書いたでしょう。
~ if を省いた Had＋主語＋過去分詞
! If I had known の if を省くと、had が主語の前に出ます。うしろの known は過去分詞なので Had が入ります。
- If を使うなら I had known の順になる / Did のうしろなら原形の know が必要になる / Should のうしろなら原形の know が必要になる / if を省いて had を前に出した正しい形

u@cs-4 If you had ___ my advice, you would have succeeded.
> heard of / *taken / got up / made
= 私の助言に従っていたら、あなたは成功していたでしょう。
~ verbNoun:助言に従うは take advice
! 「助言に従う・助言を受け入れる」は take 人’s advice です。had のうしろなので過去分詞の taken にします。
- 「〜のことを聞いた」の意味で、従ったことにならない / take one’s advice で「助言に従う」になる / 「起きた」の意味で、助言に合わない / make advice という言い方は使わない

o@ch-4 I wish I had studied harder in high school.
= 高校でもっと一生けんめい勉強しておけばよかったなあ。
~ I wish＋had＋過去分詞
! 過去にしなかったことを今残念に思っています。I wish のうしろを I had studied harder とします。

o@ka-3 What would you have done in my place?
= 私の立場だったら、あなたはどうしていましたか。
~ would have＋過去分詞の疑問文
! 過去のことを仮定してたずねるので would you have done とします。「私の立場で」は in my place です。

e@c5-3 If he {had not} {been} {injured}, he {*would play=>would have played} in yesterday’s game.
= けがをしていなければ、彼は昨日の試合に出ていたでしょう。
~ 昨日の結果は would have
! yesterday’s game という過去の結果です。would play を would have played に直します。
- 過去の事実とちがう仮定の否定で正しい / 受け身を作る過去分詞で正しい / 「けがをした」を表す過去分詞で正しい / 過去の結果なので would have played にする必要がある

e@ch-6 {*Have I had=>Had I had} {enough} time, I {would have} {visited} the museum.
= 十分な時間があったら、その美術館を訪れていたでしょう。
~ if を省くと Had が前に出る
! If I had had enough time の if を省いた形です。前に出るのは had なので Had I had とします。
- 過去の仮定の倒置なので Had I had にする必要がある / 「十分な」を表す語で正しい / 過去の仮定の結果を表す形で正しい / would have のうしろの過去分詞で正しい

r@cr-4 If she had left earlier, she could have caught the train.
> She left early and caught the train. / *She didn’t leave early enough, so she missed the train. / She will catch the train if she leaves now. / She caught the train though she left late.
= もっと早く出ていたら、彼女は電車に間に合ったでしょう。
~ 過去の仮定を過去の事実に戻す
! 過去の事実は仮定の反対です。「早く出なかったので、乗り遅れた」となります。
- 間に合ったことになり、事実と反対になる / 早く出ず、乗り遅れたという事実を表している / これからの話になり、時がちがう / 間に合ったことになり、事実と反対になる内容

d@c5-2 A: I got lost on the way here. / B: Really? ___
> I would pick you up if you call. / If you call me, I had picked you up. / I will have picked you up yesterday. / *If you had called me, I would have picked you up.
= A: ここへ来る途中で道に迷ったんです。 B: 本当？ 電話してくれたら、迎えに行ったのに。
~ 過去のことに「〜してくれたら…したのに」
! 道に迷ったのはもう過去のことです。過去の事実とちがう仮定なので If you had called, I would have picked とします。
- 今かこれからの話になり、過去の出来事に合わない / if の中とうしろの形がそろっていない / 未来の形と yesterday の時が合わない / 過去の仮定と結果の形がそろっている

f@ai-4 But for the accident, we would have ___ on time. (arrive)
> arrive / arriving / *arrived / been arrived
= その事故がなければ、私たちは時間どおりに着いていたでしょう。
~ would have のうしろの過去分詞
! But for 〜 は「〜がなかったら」です。would have のうしろは過去分詞なので arrived とします。
- have のうしろに原形は置けない / been がないので ing 形は置けない / 過去の仮定の結果を表す過去分詞になる / arrive は受け身の形にしない動詞になる

# nounclause|名詞節
c@c5-1 ___ he will come or not depends on the weather.
> If / That / *Whether / What
= 彼が来るかどうかは天気次第です。
~ 主語になる「〜かどうか」は whether
! 「〜かどうか」が文の主語になっています。主語の位置では if を使わず whether を使います。
- 主語の位置では「〜かどうか」の意味に使わない / or not と組めず、決まったことを表してしまう / 主語になり「〜かどうか」を表している / うしろの文に足りない物がないので使えない

c@se-2 The problem is ___ we don’t have enough time.
> what / which / *that / whether or
= 問題は、私たちに十分な時間がないことです。
~ 補語になる that 節
! うしろの文に足りない物はありません。「〜ということ」と内容を表す that で、The problem is につなぎます。
- うしろの文に足りない物がないので使えない / うしろの文に足りない物がないので使えない語 / 「〜ということ」と問題の内容を表している / 決まった事実なので「〜かどうか」は合わない

u@ri-4 I took it for ___ that you would agree.
> grant / *granted / sure of / given up
= 私はあなたが当然賛成してくれると思っていました。
~ setPhrase:当然だと思うは take it for granted that
! take it for granted that 〜 は「〜を当然のことと思う」です。it はうしろの that 以下を受けています。
- granted と過去分詞にする必要がある / take it for granted で「当然と思う」になる / of が余分で、that につながらない / 「あきらめて」の意味で、内容に合わない

o@ch-4 It is a pity that you can’t join us.
= あなたが参加できないのは残念です。
~ It is＋名詞＋that
! It は that 以下を受けています。a pity「残念なこと」のうしろに that you can’t join us を続けます。

o@ka-3 The question is who will take responsibility for this.
= 問題は、だれがこの責任を取るのかということです。
~ 疑問詞で始まる名詞節が補語
! who が主語なので、うしろにそのまま will take と続けます。take responsibility for で「〜の責任を取る」です。

e@c5-3 {*If=>Whether} the plan {will succeed} {is} still {uncertain}.
= その計画が成功するかどうかは、まだはっきりしません。
~ 文の始めの If は主語にならない
! 「計画が成功するかどうか」が主語です。主語の位置では If ではなく Whether を使います。
- 主語になるまとまりなので Whether にする必要がある / 計画の未来を表す動詞で正しい / 主語のまとまりに合う単数の動詞で正しい / 「はっきりしない」を表す補語で正しい

e@gk-5 The fact {*what=>that} he {lied} to us {is} {undeniable}.
= 彼が私たちにうそをついたという事実は否定できません。
~ the fact のうしろの that
! 「〜という事実」は the fact that 〜 です。うしろの文に足りない物がないので what は使えません。
- うしろが完全な文なので that にする必要がある / 「うそをついた」の過去形で正しい / 主語 The fact に合う動詞で正しい / 「否定できない」を表す補語で正しい

r@cr-4 It is certain that he will win the election.
> He is certain that he wants to win. / *There is no doubt that he will win the election. / It is not certain whether he will win. / He has certainly won the election.
= 彼が選挙に勝つことは確実です。
~ certain that を no doubt で言いかえる
! 「確実だ」は「疑いがない」と言いかえられます。There is no doubt that 〜 が同じ内容です。
- 彼の気持ちの話になり、内容がちがう / 勝つことに疑いがないので同じ内容になる / 勝つかどうか分からないとなり、反対になる / もう勝ったことになり、時がちがう

d@cg-3 A: Will the concert be held tomorrow? / B: ___
> It depends that it rains. / It depends if or. / *It depends on whether it stops raining. / It is depended by the rain.
= A: 明日コンサートは開かれますか。 B: 雨がやむかどうかによります。
~ depend on whether の形
! 「〜かどうかによる」は depend on whether 〜 です。前置詞 on のうしろでは if ではなく whether を使います。
- on がなく、that では「かどうか」を表せない / or のうしろがなく、形が正しくない / 前置詞のうしろに whether を正しく置いている / depend を受け身にはしない言い方になる

f@ai-4 That he knows the truth ___ obvious from his face. (be)
> are / *is / being / be
= 彼が真実を知っていることは、顔を見れば明らかです。
~ that 節が主語なら単数
! 主語は That から truth までのまとまりです。1つのことと考えるので is にします。
- that 節は1つのことなので are は合わない / that 節を単数の主語として受けている / 文の動詞が必要なので ing 形は使えない / 主語に合わせて形を変える必要がある

# formalobj|形式目的語
c@c5-1 I found ___ difficult to understand his handwriting.
> that / this / *it / what
= 彼の字を理解するのは難しいと分かりました。
~ to 以下を受ける it
! found のうしろに本当の目的語 to understand 〜 は置けません。代わりに it を置き、うしろの to 以下を受けます。
- うしろの to 以下を受ける目的語にならない / うしろの to 以下を受ける目的語には使わない / うしろの to 以下を受ける形式目的語になる / うしろに動詞が続かないので使えない

c@se-2 The Internet has made it ___ to work from home.
> possibly / *possible / possibility / to be possible
= インターネットのおかげで、家で仕事をすることができるようになりました。
~ make it＋形容詞＋to
! make it のうしろは「どんな状態か」を表す形容詞です。possible を選び、to 以下が it の内容になります。
- 副詞なので、it の状態を表せない / it の状態を表す形容詞になっている / 名詞なので「可能だ」という状態を表せない / make it のうしろに to be は付けない

u@ri-4 I make it a ___ to read before going to bed.
> law / *rule / habit of / custom that
= 私は寝る前に読書をすることにしています。
~ setPhrase:〜することにしているは make it a rule to
! make it a rule to 〜 は「（自分の決まりとして）〜することにしている」です。it は to 以下を受けています。
- 国などの法律の意味で、この言い方に使わない / make it a rule to で「〜することにしている」になる / of が余分で、to につながらない / that が余分で、to につながらない

o@ch-4 The snow made it impossible for us to go.
= 雪のせいで、私たちは行くことができませんでした。
~ make it＋形容詞＋for 人 to
! it のうしろに impossible を置き、「だれが」を for us、「何が」を to go で続けます。

o@ka-3 I think it important to keep a diary.
= 私は日記をつけることが大切だと思います。
~ think it＋形容詞＋to
! think のうしろに it important と置き、本当の目的語 to keep a diary をうしろに回します。

e@c5-3 I believe {*that necessary=>it necessary} {to discuss} {the matter} {again}.
= そのことをもう一度話し合うことが必要だと思います。
~ to 以下を受けるのは it だけ
! うしろの to discuss 〜 を受ける形式目的語が必要です。that necessary を it necessary に直します。
- to 以下を受けるので it necessary にする必要がある / 本当の目的語になる to＋原形で正しい / 話し合う内容を表す名詞で正しい / 「もう一度」を表す副詞で正しい

e@gk-5 He {*made clear it=>made it clear} {that} he {would not} {change} his decision.
= 彼は決定を変えないことをはっきりさせました。
~ make it clear that の順
! make it clear that 〜 は「〜をはっきりさせる」です。it を made のすぐうしろに置いて made it clear とします。
- it を made のすぐうしろに置く必要がある / it の内容を表す接続詞で正しい / 過去から見た未来の否定で正しい / would not のうしろの原形で正しい

r@cr-4 I took it for granted that he would help me.
> *I was sure, without question, that he would help me. / I was surprised that he helped me. / I asked him to help me. / I thanked him for helping me.
= 私は彼が当然助けてくれるものと思っていました。
~ 当然と思うを「疑わずに」で言いかえる
! take it for granted は「当然と思う」です。疑わずにそう思っていた、という文が同じ内容です。
- 疑わずに助けてくれると思っていたので同じ内容になる / おどろいたとなり、当然と思うことと反対になる / 頼んだことになり、内容がちがう / お礼を言ったことになり、内容がちがう

d@se-4 A: Do you like living in the countryside? / B: Yes, but ___
> I find that hard get around without a car here. / I find hard to get around it. / *I find it hard to get around without a car. / I find to get around it hard.
= A: 田舎の暮らしは好きですか。 B: はい、でも車なしで動き回るのは大変です。
~ find it hard to で不便さを言う
! find のうしろは it＋形容詞＋to の順です。「車なしで動き回ること」を it が受けています。
- it が必要な所に that があり、to も足りない / it が必要な位置になく、文がつながらない / it＋形容詞＋to の正しい順になっている / 本当の目的語が前にあり、順番が正しくない

f@ai-4 She considered it rude ___ without saying goodbye. (leave)
> leave / left / leaving to / *to leave
= 彼女は、さよならを言わずに帰るのは失礼だと考えました。
~ it の内容を to＋原形で表す
! it rude のうしろに「何が失礼か」を続けます。leave を to leave にすると it の内容になります。
- it の内容を表すには to が必要になる / 過去形では it の内容を表せない / to が余分で、without につながらない / it が受ける本当の目的語になっている

# inanimate|無生物主語
c@se-2 This road will ___ you to the station.
> go / *take / bring up / arrive
= この道を行けば駅に着きます。
~ 道が主語の take
! 「この道があなたを駅へ連れて行く」と考えます。人を目的語にできる take を使います。
- 人を目的語にすることができない / take 人 to で「人を〜へ連れて行く」になる / 「育てる」の意味で、道の話に合わない / 人を目的語にすることができない動詞

c@ch-5 What ___ you to change your mind?
> made / *caused / let / did
= どうして気が変わったのですか。
~ うしろの to で動詞を決める
! うしろが you to change と to があります。cause A to 〜 で「Aが〜する原因になる」となるので caused を選び、理由をたずねます。
- make A のうしろは to のない原形になる / cause A to の形で、理由をたずねている / let A のうしろは to のない原形になる / 人＋to の形を続けられない

u@ri-4 The bad weather prevented us ___ climbing the mountain.
> to / of / for / *from
= 悪天候のため、私たちは山に登れませんでした。
~ verbForm:天気が登山をさまたげるは prevent A from
! prevent A from 〜ing は「Aが〜するのをさまたげる」です。無生物を主語にして「〜のためにできない」を表します。
- prevent A のうしろに to は使わない / prevent A のうしろに of は使わない / prevent A のうしろに for は使わない / prevent A from 〜ing の決まった形になる

o@ch-4 A short walk will make you feel better.
= 少し歩けば気分がよくなるでしょう。
~ 無生物主語＋make 人 原形
! 「少しの散歩があなたの気分をよくする」と考えます。make you のうしろは原形の feel better です。

o@ka-3 This picture always reminds me of my childhood.
= この絵を見ると、いつも子どものころを思い出します。
~ remind 人 of 物
! remind A of B は「AにBを思い出させる」です。always は動詞の前に置きます。

e@c5-3 {The scholarship} {enabled} {her} {*study=>to study} abroad for two years.
= 奨学金のおかげで、彼女は2年間留学することができました。
~ enable A のうしろは to
! enable A to 〜 は「Aが〜するのを可能にする」です。study を to study に直します。
- 単数の主語として正しく使われている / 「可能にした」の過去形で正しい / enable の目的語になる人を表す語で正しい / enable A のうしろなので to study にする必要がある

e@ch-6 {The noise} {kept} {me} {*to sleep=>from sleeping} last night.
= 昨夜は騒音で眠れませんでした。
~ keep A from 〜ing の形
! keep A from 〜ing は「Aに〜させない」です。to sleep を from sleeping に直します。
- 眠れない原因になる主語で正しい / keep の過去形で正しい / keep の目的語になる人を表す語で正しい / keep A のうしろなので from sleeping にする必要がある

r@cr-4 A few minutes’ walk brought us to the lake.
> We walked away from the lake for a few minutes. / *We reached the lake after walking for a few minutes. / We walked around the lake for a few minutes. / It took us a long time to reach the lake.
= 数分歩くと湖に着きました。
~ 無生物主語を人の主語に直す
! 「数分の歩きが私たちを湖へ連れてきた」は「数分歩いて湖に着いた」という意味です。人を主語に直します。
- 湖から遠ざかったことになり、反対になる / 数分歩いて着いたので同じ内容になる / 湖のまわりを歩いたことになり、内容がちがう / 長くかかったことになり、内容がちがう

d@ka-2 A: ___ / B: I want to learn about Japanese gardens.
> What do you bring to Japan? / Why brought you to Japan? / *What brings you to Japan? / What makes you to come to Japan?
= A: どうして日本に来られたのですか。 B: 日本の庭について学びたいのです。
~ 来た理由をたずねる What brings you
! What brings you to 〜? は「何があなたを〜へ連れてきたのか」で、来た理由をやわらかくたずねます。
- 持ってくる物の質問で、理由の答えに合わない / Why では brought の主語が足りない / 来た理由をたずねていて、答えに合う / make 人のうしろに to は付けない

f@ai-4 The news of his success ___ us all very happy yesterday. (make)
> makes / *made / making / was made
= 彼の成功の知らせは、昨日私たちみんなをとても喜ばせました。
~ 無生物主語の make の時
! yesterday の話なので過去形の made にします。The news は make A B の主語なので、受け身にはしません。
- 昨日の話なので現在形は合わない / 過去の形で「喜ばせた」という意味になる / be動詞がないので文の動詞にならない / 知らせが「作られた」となり、us につながらない

# speech|話法
c@c5-1 He told me that he ___ busy the next day.
> will be / is / *would be / has been
= 彼は、次の日は忙しくなると私に言いました。
~ told に合わせて will を would に
! told が過去形なので、that の中の will be は would be に変わります。the next day は「その次の日」です。
- told が過去なので will は would にする / told が過去なので現在形は合わない / 過去から見た未来を表している / 今までの完了を表し、the next day に合わない

c@ch-5 She asked me ___ I had seen the movie.
> that / what / *if / do
= 彼女は私に、その映画を見たことがあるかとたずねました。
~ Yes・No の質問を伝える if
! もとの質問は “Have you seen the movie?” です。Yes・No でたずねる質問を伝えるときは if を使います。
- 質問の「〜かどうか」を表せない / うしろの文に足りない物がないので使えない / 「〜かどうか」と質問の内容を伝えている / 伝える文の中に疑問文の do は置けない

u@ri-4 He ___ to me that he was leaving.
> told / *said / asked / talked
= 彼は出発すると私に言いました。
~ confusable:言う相手に to が要るのは say
! うしろが to me なので said を選びます。tell は tell me のように、すぐうしろに人を置きます。
- すぐうしろに人を置くので to は要らない / say to 人 that で「人に〜と言う」になる / すぐうしろに人を置き、that も続けない / うしろに that の文を続けることができない

o@ch-4 He asked [me where I had been the] day before.
= 彼は私に、前の日にどこにいたのかとたずねました。
~ ask 人＋疑問詞＋主語＋had
! where のうしろは I had been と〈主語＋動詞〉の順です。前の日のことなので過去完了にします。

o@ka-3 My coach told us not to give up easily.
= コーチは私たちに、簡単にあきらめないように言いました。
~ 否定の命令を tell 人 not to で伝える
! “Don’t give up easily.” を伝えるときは told us not to give up とします。not は to の前に置きます。

e@c5-3 She {*said me=>told me} that {she} {had lost} {her} key.
= 彼女は、かぎをなくしたと私に言いました。
~ 人をすぐ続けるなら tell
! say のうしろに人をすぐ置くことはできません。told me（または said to me）に直します。
- 人をすぐ続けているので told me にする必要がある / 伝える文の主語で使われていて正しい / 言うより前のことを表す形で正しい / 「彼女の」を表す語で正しい

e@ch-6 I {asked} {the clerk} {*what time did the shop close=>what time the shop closed} {on Sundays}.
= 私は店員に、日曜日は何時に閉まるのかとたずねました。
~ 伝える文の中を主語＋動詞の順に
! 質問を伝えるときは〈主語＋動詞〉の順です。did を使わず what time the shop closed とします。
- 「たずねた」の過去形で正しい / たずねた相手を表す語句で正しい / 主語＋動詞の順の the shop closed にする必要がある / 「日曜日は（いつも）」を表す語句で正しい

r@cr-4 Tom said to me, “Can you help me?”
> Tom told me that he could help me. / Tom asked me if he could help me. / *Tom asked me if I could help him. / Tom told me to ask for help.
= トムは私に「手伝ってくれますか」と言いました。
~ 伝えるときに you と me を入れかえる
! トムの言葉の you は「私」、me は「トム」です。伝える文では if I could help him となります。
- トムが手伝うことになり、人の関係が反対になる / トムが手伝うかたずねたことになり、反対になる / 私がトムを手伝えるかをたずねていて同じ内容になる / 助けを求めるよう言ったことになり、内容がちがう

d@cb-1 A: What did the teacher say? / B: ___
> She said us to be quiet. / *She told us to hand in our reports by Friday. / She told to us that be quiet. / She said that hand in reports.
= A: 先生は何と言っていましたか。 B: 金曜日までにレポートを出すように言っていました。
~ 先生の指示を tell 人 to で伝える
! 指示の内容を伝えるので tell 人 to＋原形を使います。told us to hand in が正しい形です。
- say のうしろに人をすぐ置けず、to も続けない / tell 人 to で先生の指示を正しく伝えている / tell のうしろに to は要らず、that の中も正しくない / that のうしろに主語が足りない

f@ai-4 She told me that she ___ the book the week before. (read)
> reads / *had read / has read / will read
= 彼女は、その前の週にその本を読んだと私に言いました。
~ the week before なら had＋過去分詞
! 言った時より前の週のことなので過去完了にします。read は過去分詞も同じつづりで had read とします。
- 前の週の話なので現在形は合わない / 言った時より前のことを表している / the week before のような過去の時と合わない / 前の週の話なので未来の形は合わない

# emphasis|強調
c@c5-1 I ___ think you should see a doctor.
> am / *do / does / very
= 本当に医者にみてもらったほうがいいと思いますよ。
~ 動詞を強める do
! 一般動詞 think の前に do を置くと「本当に〜だ」と強められます。主語が I で現在の文なので do です。
- am のうしろに原形の think は置けない / 動詞の前に置いて「本当に」と強めている / 主語が I なので does は合わない / very は動詞を直接強めることができない

c@se-2 That is the ___ point I wanted to make.
> much / just / *very / so
= それはまさに、私が言いたかった点です。
~ 名詞を強める the very
! the very＋名詞は「まさにその〜」と名詞を強めます。very は名詞の前では「とても」の意味ではありません。
- the のうしろで名詞 point を強めることができない / just は the の前に置いて使う / 「まさにその点」と名詞を強めている / the と名詞の間に置くことはできない

u@ri-4 I have no idea what on ___ he is talking about.
> world / *earth / ground / land
= いったい彼が何のことを話しているのか、まったく分かりません。
~ setPhrase:疑問詞を強める「いったい」は on earth
! 疑問詞のすぐうしろに on earth を置くと「いったい」と強められます。in the world も同じ意味です。
- world を使うなら in the world の形になる / on earth で疑問詞を「いったい」と強める / on ground では「いったい」の意味にならない / on land は「陸上で」の意味になる

o@ch-4 She did come to the party last night.
= 彼女は昨夜、確かにパーティーに来ました。
~ did＋原形で過去の動詞を強める
! 過去の動詞を強めるときは did を置き、動詞を原形 come に戻します。come to the party と続けます。

o@ka-3 The city is by far the largest in Asia.
= その都市はアジアで群を抜いて最大です。
~ 最上級を強める by far
! 最上級を「ずばぬけて」と強める by far は、the largest のすぐ前に置きます。

e@c5-3 He {*does speaks=>does speak} {good} Japanese, {though} he {has never} lived in Japan.
= 日本に住んだことはありませんが、彼は本当に上手な日本語を話します。
~ does のうしろは原形
! 強める does を置いたら、動詞は原形に戻します。does speaks を does speak に直します。
- 強める does のうしろなので speak にする必要がある / 名詞 Japanese を説明する形容詞で正しい / 「〜だけれども」を表す接続詞で正しい / 単数の主語に合う完了の形で正しい

e@ch-6 {The teacher} {*himselves=>himself} {didn’t know} {the answer}.
= 先生自身もその答えを知りませんでした。
~ 主語を強める -self は数に合わせる
! 主語 The teacher は1人なので himself（または herself）です。himselves という形はありません。
- 単数の主語として正しく使われている / 1人の人を強めるので himself にする必要がある / 過去の否定の形で使われていて正しい / 1つに決まった答えを表して正しい

r@cr-4 I did tell you the truth.
> I didn’t tell you the truth. / You told me the truth. / I should have told you the truth. / *It is true that I told you the truth.
= 私は本当に真実を話しました。
~ did＋原形は「確かに〜した」
! did tell は told を強めた形です。「確かに話した」という意味なので、話したことは事実だという文が合います。
- 話さなかったことになり、内容が反対になる / 話した人が反対になってしまう / 話さなかったことになり、内容がちがう / 話したのは本当だとなり、同じ内容になる

d@ri-3 A: You didn’t lock the door, did you? / B: ___ I remember it clearly.
> I do lock tomorrow. / No, I didn’t. / *Yes, I did lock it! / I was locked.
= A: ドアにかぎをかけませんでしたね。 B: いいえ、ちゃんとかけましたよ。はっきり覚えています。
~ 相手の言葉を did で打ち消す
! 相手の考えとちがい「確かにかけた」と言い返す場面です。did lock と動詞を強めます。
- 明日の話になり、覚えているという話に合わない / かけなかったとなり、言い返す流れに合わない / 「確かにかけた」と強く言い返している / 自分が閉じ込められたことになり合わない

f@ai-4 Please do ___ to visit us when you come to Tokyo. (try)
> tries / to try / trying / *try
= 東京に来たときは、ぜひ私たちを訪ねるようにしてください。
~ 命令文を強める Do のうしろ
! 命令文の動詞の前に do を置くと「ぜひ〜してください」と強められます。うしろは原形の try です。
- do のうしろの動詞に s は付けない / do のうしろに to は付けない / do のうしろに ing 形は置けない / 強める do のうしろの正しい原形になる

# cleft|強調構文
c@c5-1 It was not until yesterday ___ I heard the news.
> when / which / *that / then
= 昨日になって初めて、私はその知らせを聞きました。
~ It was not until 〜 that の形
! It was not until 〜 that … は「〜になって初めて…した」です。not until yesterday を強める形なので that を使います。
- この決まった形では that を使う / 物の名詞を強めているのではないので合わない / It was 〜 that で not until を強めている / 2つの部分をつなぐ働きがない

c@ch-5 It is you ___ to blame for this accident.
> who be / *who are / which is / whom are
= この事故の責任があるのは、あなたです。
~ 強める語に動詞を合わせる
! It is のうしろで強めているのは you です。who のうしろの動詞は you に合わせるので who are です。
- 主語に合わせた形が必要なので、原形の be のままでは使えない / 強めている you に合わせた正しい形になる / 人を強めているので which は使わず、is も you に合わない / 動詞の主語になるので whom は使えない

u@ri-4 It is not what you say but how you say it that ___.
> means / *counts / takes / costs
= 大切なのは、何を言うかではなく、どう言うかです。
~ confusable:重要であるの count
! count には「重要である」という意味があり、目的語なしで counts と使えます。matters も同じ意味です。
- 「意味する」の意味で、目的語が必要になる / 目的語なしで「重要である」を表している / 目的語が必要で、「重要だ」の意味もない / お金などがかかる意味で、内容に合わない

o@ch-4 It was in this room that they first met.
= 彼らが初めて会ったのはこの部屋でした。
~ 場所の語句を強める It was 〜 that
! 強めるのは in this room です。It was と that の間に置き、うしろに残りの they first met を続けます。

o@ka-3 What was it that made him so angry?
= 彼をあんなに怒らせたのは、いったい何だったのですか。
~ 疑問詞を強める What was it that
! 疑問詞を強めるときは What を前に出し、was it that と疑問文の順にします。残りは made him so angry です。

e@c5-3 {It was} {the heavy snow} {*who=>that} {caused} the trains to stop.
= 電車が止まる原因になったのは大雪でした。
~ 物を強めるときに who は使わない
! 強めているのは the heavy snow という物です。who ではなく that（または which）を使います。
- 強める文の始まりとして正しい / 強めている名詞の語句で正しい / 物を強めているので that にする必要がある / 「〜の原因になった」の過去形で正しい

e@ch-6 {It was} {*because of he was sick=>because he was sick} {that} he {didn’t come}.
= 彼が来なかったのは、病気だったからです。
~ 強める部分の形にも気をつける
! うしろに he was sick と文が続くので because he was sick とします。because of のうしろには名詞だけを置きます。
- 強める文の始まりとして正しい / 文が続くので of を取る必要がある / 強める部分のうしろに置く語で正しい / 過去の否定の形で使われていて正しい

r@cr-4 It was Ken who broke the window yesterday.
> Ken was not the person who broke the window. / The window broke when Ken came. / *The person who broke the window yesterday was Ken. / Ken said that the window was broken.
= 昨日窓を割ったのはケンでした。
~ It was 〜 who は「〜したのは…だ」
! It was Ken who 〜 は「〜したのはケンだ」と人を強めます。The person who 〜 was Ken と言いかえられます。
- ケンではないことになり、内容が反対になる / だれが割ったか分からず、内容がちがう / 割った人はケンだとなり、同じ内容になる / ケンが言ったことの話になり、内容がちがう

d@se-4 A: Did Mari call me this morning? / B: No, ___
> it was Mari who called. / it was yesterday that Mari was. / *it was Yumi who called you. / it was who Yumi called.
= A: 今朝マリから電話がありましたか。 B: いいえ、電話をかけてきたのはユミです。
~ 相手の思いちがいを強調構文で直す
! No のあとで、正しい人の名前を強めて伝えます。it was Yumi who called you が合います。
- マリだと言っていて、No に合わない / 文の終わりが足りず、答えにならない / 電話をかけたのはユミだと正しく直している / 語順が正しくなく、意味が通らない

f@ai-4 It is my parents who ___ me the most. (support)
> supports / *support / supporting / is supporting
= 私をいちばん支えてくれているのは両親です。
~ who のうしろを強めた語の数に合わせる
! 強めているのは my parents で複数です。It is に合わせず、who のうしろは support とします。
- It に合わせた形で、複数の parents に合わない / 強めた my parents に合う複数の形になる / be動詞がないので who のうしろの動詞にならない / 複数の parents に is は合わない

# inversion|倒置
c@c5-1 Never ___ such a beautiful sight.
> I have seen / *have I seen / I saw / have seen I
= こんなに美しい景色は見たことがありません。
~ 否定語 Never のうしろの語順
! 否定の Never が文の始めに出ると、うしろは疑問文と同じ順になります。have I seen とします。
- Never が前に出ているので、ふつうの順にはしない / 疑問文と同じ順にした正しい倒置になる / Never が前に出ているので did I see の順が必要になる / 主語は have と seen の間に置く

c@cr-2 Only after the exam ___ how important sleep is.
> I realized / realized I / I did realize / *did I realize
= 試験のあとになって初めて、眠ることの大切さに気づきました。
~ Only after 〜 のうしろの倒置
! Only＋時の語句が文の始めに出ると、うしろは倒置です。過去の一般動詞なので did I realize とします。
- Only の語句が前に出ているので倒置が必要になる / 一般動詞をそのまま主語の前には出せない / did が主語のうしろにあり、倒置になっていない / did を主語の前に出した正しい形になる

u@ri-4 “I don’t like horror movies.” “___ do I.”
> So / *Neither / Either / Too
= 「ホラー映画は好きではありません。」「私もです。」
~ confusable:否定に「私も」は Neither do I
! 前の文が否定なので、「私も〜ない」は Neither do I. です。肯定の文に「私も」なら So do I. を使います。
- 肯定の文に「私も」と言うときに使う / 否定の文に「私も」と言う正しい形になる / either は I don’t, either の形で最後に置く / too は文の最後に置き、否定の文には使わない

o@ch-4 Little did I dream that I would win.
= 自分が勝つとは夢にも思いませんでした。
~ Little did I＋原形
! Little が文の始めに出ると倒置になり did I dream の順です。「夢にも〜ない」という否定の意味になります。

o@ka-3 On the hill stands a small white church.
= 丘の上に小さな白い教会が立っています。
~ 場所の語句＋動詞＋主語
! 場所の On the hill を前に出すと、動詞 stands が主語より先に来ます。主語は a small white church の順です。

e@c5-3 Not only {*she is=>is she} {a great singer}, but {she also} {writes} her own songs.
= 彼女はすばらしい歌手であるだけでなく、自分の歌も書きます。
~ Not only が前に出たときの倒置
! Not only が文の始めに出ると、うしろは is she と倒置になります。but のうしろはふつうの順です。
- Not only が前にあるので is she にする必要がある / 補語になる名詞の語句で正しい / but のうしろのふつうの語順で正しい / 単数の主語に合う動詞で正しい

e@ch-6 Rarely {*he eats=>does he eat} {out} {because} he {loves cooking}.
= 彼は料理が大好きなので、めったに外食しません。
~ Rarely のうしろも倒置
! Rarely「めったに〜ない」も否定の意味です。文の始めに出ると does he eat と倒置になります。
- Rarely が前にあるので does he eat にする必要がある / eat out で「外食する」となり正しい / 理由を表す接続詞で正しい / 「料理が大好きだ」を表す動詞と動名詞で正しい

r@cr-4 Not until I got home did I notice my wallet was gone.
> I noticed my wallet was gone before I got home. / I got home without losing my wallet. / I didn’t notice my wallet even at home. / *I first noticed my wallet was gone when I got home.
= 家に着いて初めて、財布がないことに気づきました。
~ Not until 〜 倒置は「〜して初めて」
! Not until I got home は「家に着くまで〜なかった」です。家に着いたときに初めて気づいた、という内容です。
- 着く前に気づいたことになり、内容がちがう / なくさなかったことになり、内容がちがう / 家でも気づかなかったことになり、内容がちがう / 着いた時に初めて気づいたので同じ内容になる

d@ka-2 A: I really enjoyed the concert last night. / B: ___
> So I did. / *So did I. / Neither did I. / So do I enjoy.
= A: 昨夜のコンサートは本当に楽しかったです。 B: 私もです。
~ 肯定の過去の文に So did I
! 前の文は enjoyed と過去の肯定文です。「私も」は So did I. と、did を主語の前に出します。
- 「確かに私はそうした」という意味になってしまう / 過去の肯定文に「私も」と答えている / 否定の文に「私も」と言うときに使う / 時が合わず、余分な動詞も付いている

f@ai-4 Seldom ___ he make mistakes in those days. (do)
> does / do / *did / done
= 当時、彼はめったに間違えませんでした。
~ in those days から倒置の時を決める
! Seldom が前に出た倒置の文です。in those days「当時」は過去なので do を did にします。
- 当時の話なので現在形は合わない / 主語が he で過去の話なので合わない / 過去の倒置に使う正しい形になる / 過去分詞だけでは主語の前に出せない

# partialneg|部分否定
c@c5-1 Not ___ student in the class likes sports.
> all / *every / any / each other
= クラスの生徒全員がスポーツを好きというわけではありません。
~ Not every＋単数名詞
! うしろが student と単数で、動詞も likes です。「すべての〜が…というわけではない」は Not every です。
- うしろの名詞が複数形なら使える形になる / 単数名詞を続けて部分否定を作っている / not any は文の主語の始めに置けない / 「お互い」の意味で、student の前に置けない

c@se-2 What he says is not ___ true.
> hardly / *necessarily / no / none
= 彼の言うことが必ずしも本当とは限りません。
~ not necessarily は「必ずしも〜ない」
! not と necessarily で「必ずしも〜とは限らない」と一部だけを否定します。本当のこともあるという意味です。
- 否定の意味の語なので、not と重ねない / 「必ずしも〜とは限らない」という部分否定になる / not と no を重ねることはできない / none は代名詞なので true を説明できない

u@ri-4 I can’t ___ agree with your opinion.
> complete / total / *entirely / whole
= あなたの意見に全面的に賛成することはできません。
~ confusable:動詞を強める副詞は entirely
! 動詞 agree を説明するので副詞が必要です。not entirely で「全面的に〜というわけではない」となります。
- 形容詞なので動詞 agree を説明できない / 形容詞なので動詞 agree を強められない / 副詞で agree を説明し、部分否定になる / 形容詞なので動詞 agree の前に置けない

o@ch-4 The rich are not always happier than the poor.
= 金持ちがいつも貧しい人より幸せとは限りません。
~ not always＋比較級
! not always は「いつも〜とは限らない」です。be動詞のうしろに置き、happier than the poor を続けます。

o@ka-3 I don’t know both of his parents.
= 私は彼の両親を両方とも知っているわけではありません。
~ not 〜 both は片方だけの否定
! not と both で「両方とも〜というわけではない」です。both of のうしろに his parents を続けます。

e@c5-3 {Not all of} {the information} {on the Internet} {*are=>is} reliable.
= インターネット上の情報がすべて信頼できるわけではありません。
~ all of の動詞はうしろの名詞に合わせる
! information は数えられない名詞です。Not all of が付いても単数として受けるので is にします。
- 「すべてが〜というわけではない」の形で正しい / 「情報」を表す、s の付かない名詞で正しい / 「インターネット上の」を表す語句で正しい / information は数えられないので is にする必要がある

e@cb-3 I {haven’t} {read} {*neither=>either} of the two {books} yet.
= 私はその2冊のどちらもまだ読んでいません。
~ not と neither を重ねない
! neither には否定の意味があるので haven’t と重ねません。not 〜 either で「どちらも〜ない」とします。
- 主語 I に合う現在完了の否定で正しい / have のうしろの過去分詞で正しい / haven’t と否定が重なるので either にする必要がある / two に合う複数形で正しい

r@cr-4 Not everyone was satisfied with the result.
> *Some people were not satisfied with the result. / No one was satisfied with the result. / Everyone was satisfied with the result. / Few people heard about the result.
= 全員が結果に満足したわけではありませんでした。
~ Not everyone は「満足しない人もいた」
! Not everyone は一部だけの否定です。満足した人も、しなかった人もいたという内容になります。
- 満足しなかった人もいたので同じ内容になる / だれも満足しなかったとなり、全部の否定になる / 全員が満足したことになり、内容がちがう / 結果を聞いた人数の話になり、内容がちがう

d@tk-4 A: Do you work on Saturdays? / B: ___ Only when we are very busy.
> Yes, always. / Never. / *Not always. / I don’t know anyone.
= A: 土曜日も働きますか。 B: いつもではありません。とても忙しいときだけです。
~ Not always. と短く答える
! 忙しいときだけ働くので「いつもではない」です。Not always. は部分否定の短い答えになります。
- いつも働くとなり、あとの文に合わない / まったく働かないとなり、あとの文に合わない / 「いつもではない」と答えて、あとの文に合う / 知り合いの話になり、質問の答えにならない

f@ai-4 Money does not always ___ happiness. (bring)
> brings / *bring / bringing / brought
= お金がいつも幸せをもたらすとは限りません。
~ does not always のうしろの動詞
! does not があるので、間に always が入っても動詞は原形です。brings にはせず bring のままにします。
- does not のうしろの動詞に s は付けない / does not のうしろなので原形にする / does not のうしろに ing 形は置けない / does not のうしろに過去形は置けない

# conj|接続詞
c@c5-1 ___ I am concerned, the plan is perfect.
> As soon as / As well as / *As far as / As long as
= 私に関する限り、その計画は完ぺきです。
~ 範囲を表す as far as
! as far as I am concerned は「私に関する限り」です。考えのおよぶ範囲を表すときは as far as を使います。
- 「〜するとすぐに」の意味で、内容に合わない / 「〜と同様に」の意味で、内容に合わない / 「〜の範囲では」と、およぶ範囲を表す / 時間の長さや条件を表し、この言い方に使わない

c@cr-2 ___ he is over eighty, he still runs marathons.
> Even if / *Even though / In case / Despite
= 彼は80歳をこえていますが、今でもマラソンを走ります。
~ 事実には even though
! 80歳をこえているのは事実です。事実に「〜だけれども」と言うのは even though、仮定なら even if です。
- 「たとえ〜でも」と仮定を表し、事実に合わない / 事実を認めて「〜だけれども」と表している / 「〜する場合に備えて」の意味で合わない / 前置詞なので、うしろに文は続けられない

u@ri-4 Now ___ the exams are over, we can relax.
> when / as / *that / if so
= 試験が終わったのだから、私たちはくつろげます。
~ setPhrase:今や〜なのだからは now that
! now that 〜 は「今や〜なのだから」と理由を表す2語の接続詞です。うしろには文を続けます。
- now when という接続詞は使わない / now as という接続詞は使わない / now that で「今や〜なのだから」になる / so が余分で、文がつながらない

o@ch-4 He spoke [loudly for fear that nobody would] hear him.
= だれにも聞こえないといけないので、彼は大声で話しました。
~ for fear that＋文
! for fear that 〜 は「〜するといけないから」です。うしろは nobody would hear him と文を続けます。

o@ka-3 The moment she saw me, she burst into tears.
= 私を見たとたんに、彼女はわっと泣き出しました。
~ The moment を接続詞として使う
! the moment は「〜したとたんに」と接続詞の働きをします。she saw me と文を続け、コンマのあとに結果を置きます。

e@c5-3 {You may} {go out} {*provided for=>provided that} you come back {before dark}.
= 暗くなる前に帰ってくるなら、外出してもいいです。
~ 条件を表す provided that
! provided that 〜 は「〜という条件で」です。うしろに文が続くので for ではなく that にします。
- 「〜してもよい」を表す形で正しい / may のうしろの原形で「出かける」となり正しい / うしろに文が続くので provided that にする必要がある / 「暗くなる前に」を表す語句で正しい

e@ch-6 {*Suppose if=>Suppose} you {missed} the last train, {what} would {you do}?
= もし終電に乗り遅れたとしたら、どうしますか。
~ suppose に if は重ねない
! suppose はそれだけで「もし〜としたら」を表します。同じ意味の if は重ねません。
- 同じ意味の if を取る必要がある / 仮定を表す過去形で正しい / 質問を始める疑問詞で正しい / 疑問文の主語と動詞の順で正しい

r@cr-4 I’ll call you in case the plan changes.
> I’ll call you after I change the plan. / If I don’t call you, the plan will surely change. / *I’ll call you because the plan might change. / I’ll change the plan if you call me.
= 計画が変わるといけないので、電話します。
~ in case は「〜かもしれないから」
! in case は「〜する場合に備えて」です。変わるかもしれないという理由で電話する、という内容になります。
- 自分が変えたあとの話になり、内容がちがう / 電話しないと変わるとなり、内容がちがう / 変わるかもしれないから電話するので同じ内容になる / 電話されたら変えるとなり、内容がちがう

d@cg-3 A: May I take a day off tomorrow? / B: ___
> Yes, unless you finish the report. / Yes, although finishing. / *Yes, as long as you finish the report today. / Yes, for you finishing.
= A: 明日休みを取ってもいいですか。 B: はい、今日報告書を終えるのであれば。
~ 許可の条件を as long as で足す
! 許可に条件を付けています。「〜するのであれば」は as long as＋文で表します。
- 終えないなら休んでよいとなり、意味が通らない / 主語がなく、条件も表していない / 報告書を終えるという条件を正しく足している / 条件を表しておらず、形も正しくない

f@ai-4 Once you ___ the rules, the game is easy. (learn)
> will learn / learning / to learn / *learn
= いったん規則を覚えれば、そのゲームは簡単です。
~ once の中は現在形
! once は「いったん〜すれば」という接続詞です。未来のことでも時や条件を表す中では現在形の learn を使います。
- 時や条件の中では will を使わない / be動詞がないので文の動詞にならない / 主語のうしろに to＋原形は置けない / 時や条件を表す中の正しい現在形になる

# connadv|接続副詞
c@c5-1 The hotel was old; ___, the service was excellent.
> therefore / *however / moreover / otherwise
= ホテルは古かったです。しかし、サービスはすばらしかったです。
~ 反対の内容をつなぐ however
! 「古い」と「すばらしい」は反対の評価です。前と反対の内容を続けるときは however を使います。
- 「したがって」と結果を表し、流れに合わない / 「しかしながら」と反対の内容をつないでいる / 「さらに」と同じ向きの内容を足す語で合わない / 「さもなければ」の意味で、流れに合わない

c@ch-5 I overslept. ___, I missed the first class.
> In addition / On the other hand / For example / *As a result
= 寝坊しました。その結果、最初の授業に出られませんでした。
~ 結果をつなぐ as a result
! 寝坊が原因、授業に出られなかったのが結果です。結果を導く As a result が合います。
- 「加えて」と内容を足す語で、結果を表さない / 「他方では」と対比を表す語で合わない / 「たとえば」と例を挙げる語で合わない / 「その結果」と原因のあとの結果を導いている

u@ri-4 You must hurry; ___, you will be late.
> therefore / besides / *otherwise / likewise
= 急がなければなりません。さもないと遅れます。
~ confusable:さもないとは otherwise
! 「そうしなければ」と、反対の場合の結果を言うのは otherwise です。or else と同じ意味になります。
- 「したがって」の意味で、急いだ結果にならない / 「そのうえ」の意味で、流れに合わない / 「そうしなければ」と悪い結果を導いている / 「同じように」の意味で、流れに合わない

o@ch-4 She was tired; nevertheless, she kept on working.
= 彼女は疲れていました。それでもなお働き続けました。
~ セミコロン＋nevertheless＋コンマ
! nevertheless は「それでもなお」です。セミコロンのあとに置き、コンマを付けて次の文を続けます。

o@ka-3 The room is cheap and, moreover, close to campus.
= その部屋は安く、そのうえ大学に近いです。
~ and, moreover, のはさみ方
! moreover「そのうえ」を and のあとにコンマではさんで入れ、よい点 close to campus を足します。

e@c5-3 {He was} {ill}, {*however=>but} he {went} to work.
= 彼は病気でしたが、仕事に行きました。
~ コンマだけで接続副詞は文をつなげない
! however は副詞なので、コンマだけで2つの文をつなげません。接続詞の but に直します。
- 主語と過去の動詞で正しい / 状態を表す補語で使われていて正しい / コンマで文をつなぐので but にする必要がある / 過去のことなので go の過去形で正しい

e@ch-6 The task {seemed} {easy} {at first}. {*Besides=>However}, it turned out to be difficult.
= その仕事は最初は簡単に思えました。しかし、難しいと分かりました。
~ つなぐ内容の向きを確かめる
! easy から difficult へと、反対の内容が続いています。「そのうえ」の Besides ではなく However にします。
- 「〜のように思えた」の過去形で正しい / seem のうしろで様子を表す形容詞で正しい / 「最初は」を表す語句で正しい / 反対の内容が続くので However にする必要がある

r@cr-4 It was late; still, we decided to walk home.
> We walked home because it was late. / It was not late, so we walked home. / *Although it was late, we decided to walk home. / We decided not to walk home since it was late.
= 遅い時間でしたが、それでも私たちは歩いて帰ることにしました。
~ still を although に言いかえる
! ここの still は「それでも」という接続副詞です。〈Although A, B〉と言いかえられます。
- 遅いことが理由になってしまい、内容がちがう / 遅くないことになり、内容が反対になる / 遅いけれども歩いたので同じ内容になる / 歩かないことにしたとなり、内容が反対になる

d@se-4 A: Do you like your new apartment? / B: Yes. It’s big and bright. ___, it’s close to my office.
> However / Instead / Otherwise / *What’s more
= A: 新しいアパートは気に入っていますか。 B: はい。広くて明るいです。そのうえ会社にも近いんです。
~ よい点を足す What’s more
! 広くて明るいというよい点に、会社に近いというよい点を足しています。「そのうえ」の What’s more が合います。
- 「しかし」の意味で、よい点を足す流れに合わない / 「代わりに」の意味で、流れに合わない / 「さもないと」の意味で、流れに合わない / 「そのうえ」とよい点を足していて合う

w@ch-3 I don’t want to go out; ___, I’m too tired. / Is anyone coming ___ Tom and Mary?
> although / *besides / except / however
= 外出したくありません。それに、疲れすぎています。トムとメアリーのほかにだれか来ますか。
~ besides の2つの働き
! besides は副詞で「それに・そのうえ」、前置詞で「〜のほかに」の意味です。両方の空所に入る1語になります。
- 接続詞なので、セミコロンのあとにコンマ付きで使えない / 「それに」と「〜のほかに」の両方を表せる / 1つ目の空所で「それに」の意味を表せない / 2つ目の空所で名詞の前に置けない

# comparison|比較応用
c@c5-1 Nothing is as precious ___ time.
> than / *as / like / so
= 時間ほど貴重なものはありません。
~ Nothing 〜 as … as の形
! precious の前に as があるので、うしろも as でそろえます。「〜ほど…なものはない」と最上級の意味になります。
- 前が比較級のときに使う語になる / 前の as と組んで「〜ほど」を表している / 前の as と組み合わせて使うことはできない / うしろの as の代わりにはならない

c@se-2 The population of China is much larger than ___ of Japan.
> it / those / one / *that
= 中国の人口は日本の人口よりずっと多いです。
~ 単数名詞のくり返しをさける that
! the population をくり返す代わりに that を使います。うしろに of Japan が付くので it や one は使えません。
- うしろに of Japan の説明を付けられない / 複数の名詞の代わりに使う / the＋名詞の代わりにはならない / the population の代わりになっている

u@ri-4 He is not so much a teacher ___ a friend.
> than / but / *as / rather
= 彼は先生というよりむしろ友だちです。
~ setPhrase:AというよりBは not so much A as B
! not so much A as B は「AというよりむしろB」です。うしろの B のほうを強く認める言い方になります。
- not so much と than は組み合わせない / not A but B の形で、so much とは組み合わせない / not so much A as B の決まった形になる / as の代わりに置くことはできない

o@ch-4 This is the best movie I have ever seen.
= これは今まで見た中で最高の映画です。
~ 最上級＋名詞＋I have ever
! the best movie のうしろに I have ever seen を続けます。ever は have と seen の間に置きます。

o@ka-3 The sooner we start, the sooner we will finish.
= 早く始めれば始めるほど、早く終わるでしょう。
~ the sooner を2回使う文
! 〈the＋比較級＋主語＋動詞〉を2つ並べます。前が条件、うしろが結果を表します。

e@c5-3 {The ears} of a rabbit {are} much {longer} than {*a cat=>those of a cat}.
= ウサギの耳はネコの耳よりずっと長いです。
~ 比べる物どうしをそろえる
! 比べているのはウサギの「耳」とネコの「耳」です。a cat だけでは耳とネコを比べてしまうので、複数の ears を受ける those を使って those of a cat とします。
- 比べる物になる複数の名詞で正しい / 主語の ears が複数なので正しい / than に続く比較級で正しい / 耳どうしを比べるので those of を補う必要がある

e@ch-6 {Of} the three plans, {the first one} {is} {*the better=>the best}.
= 3つの計画の中で、最初のものがいちばんよいです。
~ 3つ以上なら最上級
! the three plans と3つを比べています。2つなら the better ですが、3つなので the best にします。
- 「〜の中で」を表す前置詞で正しい / 「最初のもの」を表す語句で正しい / 単数の主語に合う動詞で正しい / 3つの中の比較なので the best にする必要がある

r@cr-4 I have never read a more interesting book than this.
> This book is less interesting than others. / *This is the most interesting book I have ever read. / I have never read this interesting book. / I have read many books as interesting as this.
= これほどおもしろい本は読んだことがありません。
~ never＋比較級は最上級の意味
! 「これよりおもしろい本を読んだことがない」は「これがいちばんおもしろい」という意味になります。
- ほかの本よりおもしろくないとなり、反対になる / 読んだ中でいちばんおもしろいので同じ内容になる / この本を読んだことがないとなり、内容がちがう / 同じくらいの本が多いとなり、内容がちがう

d@c5-2 A: Is Tom taller than you? / B: ___
> Yes, he’s the tallest boy than me. / *No, he’s about as tall as I am. / No, he’s as taller as me. / Yes, he’s more tall.
= A: トムはあなたより背が高いですか。 B: いいえ、だいたい同じくらいです。
~ about as 〜 as で「だいたい同じ」
! No のあとに「だいたい同じ高さ」と答えています。as と as の間は、もとの形の tall を置きます。
- 最上級と than を組み合わせることはできない / 「だいたい同じ高さ」と正しい形で答えている / as と as の間に比較級は置けない / tall の比較級は taller で、more は付けない

f@ai-4 This problem is far ___ than I expected. (complicated)
> complicated / complicateder / *more complicated / most complicated
= この問題は、予想していたよりはるかに複雑です。
~ 長い形容詞の比較級と far
! than があるので比較級にします。complicated は長い語なので more complicated とし、far がそれを強めています。
- than があるので、もとの形は使えない / 長い語に er を付けた形は使われない / far で強められ、than に続く比較級になる / 最上級なので than とは使えない

# prep|前置詞
c@c5-1 The bridge is still ___ construction.
> in / on / *under / at
= その橋はまだ建設中です。
~ 「〜中で」を表す under
! under construction は「建設中」です。under は「〜されている途中で」という意味でも使います。
- in construction は「建設業で」などの意味になる / 「〜されている途中」の意味で使わない / under construction で「建設中」になる / 「〜されている途中」を表すことができない

c@se-2 ___ my surprise, he agreed with me at once.
> For / In / *To / With
= おどろいたことに、彼はすぐに私に賛成しました。
~ to one’s＋感情の名詞
! to my surprise は「私がおどろいたことに」です。to one’s＋感情を表す名詞で、出来事への気持ちを表します。
- for my surprise という言い方は使わない / in my surprise では「おどろいたことに」にならない / to my surprise で「おどろいたことに」になる / with surprise は「おどろいて」で、my を付けない

u@ri-4 She has a talent ___ languages.
> of / *for / at / to
= 彼女には語学の才能があります。
~ noun:〜の才能は a talent for
! 「〜の才能」は a talent for 〜 です。日本語の「の」につられて of を使わないようにします。
- 日本語の「の」につられた形で使わない / a talent for で「〜の才能」になる / at は good at のように形容詞と組む / talent のうしろの分野を to では表さない

o@ch-4 He insisted on paying for our dinner.
= 彼は私たちの夕食代を払うと言い張りました。
~ insist on 〜ing＋for の形
! insist on 〜ing は「〜すると言い張る」です。「〜の代金を払う」は pay for 〜 で表します。

o@ka-3 I was about to leave when the phone rang.
= 出かけようとしていたときに、電話が鳴りました。
~ be about to＋when の形
! be about to 〜 は「まさに〜しようとしている」です。そのときに起きたことを when で続けます。

e@c5-3 {We discussed} {*about the problem=>the problem} {for} {two hours}.
= 私たちはその問題について2時間話し合いました。
~ discuss に about は付けない
! discuss は「〜について話し合う」で、about の意味をもうふくんでいます。すぐうしろに the problem を置きます。
- 主語と過去の動詞で正しい / discuss のうしろなので about を取る必要がある / 時間の長さを表す前置詞で正しい / 時間の長さを表す語句で正しい

e@ch-6 She {*married with=>married} {a doctor} {she met} {in college}.
= 彼女は大学で出会った医者と結婚しました。
~ marry に with は付けない
! marry は「〜と結婚する」で、すぐうしろに相手を置きます。married のうしろに with は付けません。
- marry は前置詞なしで使うので with を取る必要がある / 初めて話に出る1人の医者を表して正しい / 医者を説明する文で正しい / 「大学で」を表す語句で正しい

w@ch-3 Please hand ___ your report by Friday. / She is dressed ___ white.
> over / out / *in / with
= 金曜日までにレポートを提出してください。彼女は白い服を着ています。
~ hand in と be dressed in に共通の1語
! hand in は「提出する」、be dressed in は「〜を着ている」です。両方に入る1語は in になります。
- hand over は「引き渡す」で、dressed over とも言わない / hand out は「配る」で、dressed out white とも言わない / 「提出する」と「〜を着ている」の両方を作れる / dressed のうしろの服や色は with では表さない

d@ka-2 A: What do you think of my plan? / B: Well, ___
> I agree the half of you to. / *I’m in favor of it, but we need more money. / I’m against for it. / I’m for against your plan.
= A: 私の計画をどう思いますか。 B: そうですね、賛成ですが、もっとお金が必要です。
~ 賛成を表す in favor of
! 意見をたずねられています。「〜に賛成で」は in favor of 〜 で、but のあとに気になる点を足しています。
- 語順が正しくなく、意味が通らない / 賛成と、気になる点を正しい形で答えている / against と for を重ねることはできない / for と against を重ねることはできない

f@ai-4 They succeeded in ___ the mountain in winter. (climb)
> climb / to climb / climbed / *climbing
= 彼らは冬にその山に登ることに成功しました。
~ succeed in のうしろの動詞
! succeed in の in は前置詞なので、うしろは ing 形にします。to climb とは続けず、climbing とします。
- 前置詞 in のうしろに原形は置けない / succeed は to＋原形を続けない動詞になる / 前置詞 in のうしろに過去形は置けない / 前置詞 in のうしろの正しい ing 形になる
`)
