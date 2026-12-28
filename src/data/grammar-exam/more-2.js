// 大学入試をもとにした文法・語法の追加の問題（2級の26単元×5問、requests/2026-12-27-university-exam-expand.json）。
// 書き方は build.js。番号は level-2.js の10問のあと（11〜15）に続く。
import { examQuestions } from './build.js'

export const GRAMMAR_EXAM_2_MORE = examQuestions('2', `
# perfect|完了形応用
c@kd-2 This is the second time I ___ my umbrella on the train this month.
> left / *have left / will leave / am left
= 電車にかさを忘れたのは、今月これで2回目です。
~ This is the second time のうしろは現在完了
! This is the 〜 time のうしろには、今までの回数をふくむ have left を使います。
- 過去の1回だけを言い、「これで2回目」という今とのつながりがない / 今までの回数を数えて、これで2回目だと表している / これからの話になり、「これで2回目」に合わない / 私が置いていかれる側になり、意味が通らない

r@cr-4 It is three years since my grandfather died.
> My grandfather died at the age of three. / My grandfather has been very ill for three years. / *My grandfather has been dead for three years. / My grandfather was dying three years later.
= 祖父が亡くなって3年になります。
~ It is 〜 years since を have been dead にする
! 「亡くなって3年になる」は「3年間亡くなった状態だ」ということです。has been dead for three years で同じ内容になります。
- 3歳で亡くなったとなり、意味が通らない / 3年間病気だとなり、亡くなったことを表さない / 亡くなってから今まで3年という同じ内容になる / 3年後に亡くなりかけていたとなり、内容がちがう

d@sk-4 A: Is Ms. Oda in her office? / B: I’m afraid not. ___
> *She has gone to the airport. / She has been to the airport twice. / She will have come here. / She had gone out before.
= A: 小田さんはオフィスにいますか。 B: あいにくおりません。空港へ行ってしまいました。
~ 今いない理由は has gone to
! 今オフィスにいない理由を答えます。has gone to は「行ってしまって今ここにいない」という意味です。
- 空港へ行って今いないことを表し、理由になる / 2回行った経験の話で、今いない理由にならない / ここに来ているだろうとなり、いないことに合わない / 過去のある時より前の話で、今いない理由にならない

f@ai-4 I ___ the book twice when I finally understood its message. (read)
> have read / *had read / would read / am reading
= そのメッセージがやっと分かったとき、私はその本を2回読んでいました。
~ 過去の時までの回数は had＋過去分詞
! understood という過去の時までに2回読み終えていたので had read とします。
- 今までの回数を表す形で、過去の understood に合わない / 過去の時までに2回読んだことを表している / 「よく読んだものだ」という習慣になり、2回と合わない / 今読んでいる途中の話になり、過去の時に合わない

o@sk-3 I have never been spoken to like that before.
= 私は今までそのように話しかけられたことがありません。
& have never before been spoken to like that
~ speak to の受け身を完了形にする
! 「人に話しかける」は speak to 人なので、受け身でも to を残します。have never been spoken to の順です。

# pastperfprog|過去完了進行形
c@kd-2 By the time the rescue team found him, he ___ in the snow for six hours.
> has been walking / walks / will have walked / *had been walking
= 救助隊が見つけたとき、彼は雪の中を6時間歩き続けていました。
~ By the time＋過去形までの長さ
! 見つかったのが過去で、その時まで6時間歩き続けていました。had been walking で「それまでずっと」を表します。
- 今まで続くことを表し、過去の found に合わない / 現在の習慣を表す形で、過去の話に合わない / 未来の時までに終わることを表す形で、過去に合わない / 過去の時まで6時間続いたことを表している

r@cr-4 I started waiting at noon, and Ken came at one.
> *I had been waiting for an hour when Ken came. / I have been waiting for Ken since one. / I waited for an hour after Ken came. / Ken had been waiting for me for an hour.
= 私は正午に待ち始め、ケンは1時に来ました。
~ 2つの時刻を had been 〜ing for にまとめる
! 正午から1時まで1時間待ったところへケンが来ました。had been waiting for an hour when 〜 と1文にできます。
- 来るまで1時間待っていたという同じ内容になる / 1時から今まで待っているとなり、内容がちがう / ケンが来たあとに待ったことになり、順番が反対になる / 待っていたのがケンになり、人が反対になる

d@sk-4 A: Why was the kitchen so hot when I got home? / B: Because ___
> I will bake bread. / I have baked no bread. / *I had been baking bread all afternoon. / I am baking bread tomorrow.
= A: 帰ってきたとき、台所はどうしてあんなに暑かったの。 B: 午後ずっとパンを焼いていたからだよ。
~ 帰宅した時のようすの理由を答える
! 帰ってきた過去の時に暑かった理由です。その時まで続いていた動作を had been baking で表します。
- これから焼く話で、暑かった理由にならない / 焼いていないとなり、暑かった理由にならない / 帰宅の時まで続いた動作が暑さの理由になる / 明日の予定で、暑かった理由にならない

o@sk-3 They [had been living there for only a] month when the war began.
= 戦争が始まったとき、彼らはそこに住んでまだ1か月でした。
& had only been living there for a
~ had been living＋場所＋for only の並び
! had been living のうしろに場所の there、期間の for only a month の順に置きます。

e@cb-3 {I had} been {*study=>studying} English {for six years} {before} I went abroad.
= 留学する前に、私は6年間英語を勉強していました。
~ I had been のうしろの動詞に ing を付ける
! had been のうしろは ing 形で、過去の時まで続いた動作を表します。study を studying に直します。
- 過去完了の主語と had として正しい / had been のうしろなので studying にする必要がある / 続いた期間を表す語句として正しい / 基準になる過去の時をつなぐ語として正しい

# obligation|助動詞・義務
c@kd-2 The museum is free, so visitors ___ buy tickets.
> must not / *don’t need to / had better not / are not allowed to
= その美術館は無料なので、来館者は券を買う必要がありません。
~ 無料なら「必要がない」の don’t need to
! 無料なので「買う必要がない」です。禁止ではないので don’t need to を使います。
- 「買ってはいけない」という禁止になり、無料の理由と合わない / 無料だから買う必要がないという流れに合う / 「買わないほうがよい」という忠告になり、理由と合わない / 「買うことを許されていない」となり、無料の理由と合わない

r@cr-4 You are not supposed to park here.
> You do not need to park here. / *You should not park here. / You used to park here. / You may park here.
= ここに車を止めてはいけないことになっています。
~ be not supposed to は「〜してはいけない」
! be supposed to は「〜することになっている」です。否定にすると「してはいけない」なので should not と同じ内容です。
- 止める必要がないとなり、禁止の意味にならない / 止めるべきでないという同じ内容になる / 昔は止めていたという習慣の話になる / 止めてもよいとなり、内容が反対になる

d@sk-4 A: Can I hand in the form tomorrow? / B: I’m afraid not. ___
> You don’t have to hand it in. / You should have it tomorrow. / *It has to be in by five today. / You must not hand it in today.
= A: 用紙を出すのは明日でもいいですか。 B: 申し訳ありませんが、今日の5時までに出していただく必要があります。
~ 断る理由になるしめ切りを has to で言う
! I’m afraid not. と断っているので、今日中でなければならないことを言います。has to be in で「届いていなければならない」です。
- 出さなくてよいとなり、断る理由にならない / 明日持っているはずだとなり、しめ切りの話にならない / 今日の5時までという、明日ではだめな理由になる / 今日出してはいけないとなり、明日を断る話に合わない

s@ai-5 All passengers {must} show their tickets at the gate.
> You must be tired after the long trip. / *We must finish the work by noon. / He must have missed the last train home. / There must be a mistake.
= 乗客は全員、改札口で切符を見せなければなりません。
~ 義務の must と推量の must を見分ける
! 下線の must は「〜しなければならない」という義務です。正午までに終えなければならない、の must が同じ使い方です。
- 「〜にちがいない」という推量の must / 「〜しなければならない」という義務の must で、同じ使い方 / 過去のことへの推量を表す must / 「まちがいがあるにちがいない」という推量の must

e@cb-3 {My brother} {*have to=>has to} {wear} a uniform {at work}.
= 兄は仕事で制服を着なければなりません。
~ 主語が3人称単数なら has to
! 主語の My brother は3人称単数です。have to を has to に直します。
- この文の主語として正しく置かれている / 主語が3人称単数なので has to にする必要がある / to のうしろの原形として正しい / 「仕事で」を表す語句として正しい

# modalperf|助動詞+have done
c@kd-2 She knew about the surprise party. Someone ___ her.
> must tell / should tell / *must have told / can’t have told
= 彼女はサプライズパーティーのことを知っていました。だれかが彼女に話したにちがいありません。
~ 知っていた理由を must have で推量する
! 彼女が知っていたことから、過去に「だれかが話した」と強く推量します。must have told が合います。
- 今か先のことを言う形で、過去の推量にならない / 「話すべきだ」という今の助言になり、合わない / 過去に話したにちがいないという推量になる / 話したはずがないとなり、知っていたことに合わない

r@cr-4 I’m sure he didn’t write this letter himself.
> He must have written this letter himself. / He should have written this letter himself. / He may write this letter himself. / *He can’t have written this letter himself.
= 彼がこの手紙を自分で書いたのではないと、私は確信しています。
~ 「〜したはずがない」の can’t have
! 過去のことを「〜しなかったと確信する」のは、can’t have＋過去分詞（〜したはずがない）と同じ内容です。
- 自分で書いたにちがいないとなり、内容が反対になる / 自分で書くべきだったという後悔や非難になる / これから書くかもしれないという話になる / 自分で書いたはずがないという同じ内容になる

d@sk-4 A: I bought you a ticket for tonight’s concert. / B: Oh, ___ I already have one.
> *you needn’t have done that. / you must have done that. / you can’t have done that yourself. / you should have done that.
= A: 今夜のコンサートの券を買っておいたよ。 B: あら、そうしなくてもよかったのに。もう持っているの。
~ してくれたが必要なかったことを言う
! もう券を持っているので、買う必要はありませんでした。needn’t have done で「しなくてもよかったのに」です。
- 必要がなかったのにしたことを表し、理由に合う / したにちがいないという推量で、返事に合わない / したはずがないとなり、買ってくれたことに合わない / するべきだったとなり、もう持っていることに合わない

o@sk-3 She may not have heard what you said.
= 彼女はあなたの言ったことが聞こえなかったのかもしれません。
~ may not have＋過去分詞＋what の並び
! 「〜しなかったかもしれない」は may not have＋過去分詞です。not は may のすぐうしろに置きます。

e@ch-6 {You} {*shouldn’t eat=>shouldn’t have eaten} so much {cake} last night; {no wonder} you feel sick.
= 昨夜あんなにケーキを食べるべきではありませんでした。気持ちが悪いのも当然です。
~ last night のことなら shouldn’t have
! last night のことを「するべきでなかった」と言うので、shouldn’t have eaten に直します。
- この文の主語として正しく置かれている / 過去のことなので shouldn’t have eaten にする必要がある / 数えられない名詞としての使い方で正しい / 「〜なのも当然だ」を表す語句として正しい

# perfinf|完了不定詞
c@kd-2 The two actors are rumored ___ secretly last year.
> to marry / marrying / *to have married / to be marrying
= その2人の俳優は、去年こっそり結婚したとうわさされています。
~ うわさの今より前のことは to have
! うわさは今、結婚は去年のことです。文の動詞より前のことなので to have married とします。
- 今かこれからのことになり、last year に合わない / be rumored のうしろには to のある形を置く / うわさより前の去年のことを正しく表している / 今進んでいる予定になり、last year に合わない

r@cr-4 It seems that she was rich when she was young.
> She seems to be rich now. / *She seems to have been rich when she was young. / She seemed to be young and rich. / She is rich because she is young.
= 彼女は若いころ、お金持ちだったようです。
~ seems that＋過去形を to have にする
! seems は今、was rich は過去です。時がずれているので to have been rich とします。
- 今お金持ちだとなり、若いころの話に合わない / 若いころのことを今推量するという同じ内容になる / 過去の時にそう見えたとなり、内容がちがう / 若いことが理由だとなり、内容がちがう

d@sk-4 A: Do you know Mr. Baker? / B: No, but he claims ___
> meeting to me. / to have meet me before. / that to have met me. / *to have met me before.
= A: ベイカーさんを知っていますか。 B: いいえ。でも、彼は前に私に会ったことがあると言っています。
~ claim のうしろの to have＋過去分詞
! claim to 〜 で「〜だと言い張る」です。会ったのは言うより前のことなので to have met とします。
- claim のうしろに meeting は置けず、to me も合わない / to have のうしろは過去分詞の met にする / that のうしろに to は置けない / 言うより前に会ったことを正しく表している

o@sk-3 He pretended not to have heard my question.
= 彼は私の質問が聞こえなかったふりをしました。
~ pretend not to have＋過去分詞の並び
! 不定詞を否定する not は to の前に置きます。聞いたのはふりをするより前なので to have heard です。

f@ai-4 The painting is known to have ___ stolen during the war. (be)
> be / being / *been / was
= その絵は戦争中に盗まれたことが知られています。
~ to have のうしろの受け身の be
! 「盗まれた」という受け身を to have のうしろに置くので、to have been stolen となります。
- to have のうしろに原形は置けない / to have のうしろに being は置けない / to have のうしろの過去分詞で、受け身を作る / to have のうしろに過去形は置けない

# beto|be to構文
c@kd-2 The new library ___ next spring, according to the city’s website.
> *is to open / has opened / to open / was opening
= 市のウェブサイトによると、新しい図書館は来春開館する予定です。
~ 発表された予定を be to＋原形で言う
! 公に決まっている予定は be to＋原形で表します。next spring に合わせて is to open とします。
- 公に決まった予定を正しく表している / もう開いたことになり、next spring に合わない / 動詞の is がなく、文にならない / 過去に開くところだったという話になり、来春の予定にならない

r@cr-4 Not a sound could be heard in the forest.
> Not a sound was going to be heard in the forest. / *Not a sound was to be heard in the forest. / People were not to make a sound in the forest. / Many sounds were to be heard in the forest.
= 森の中では物音ひとつ聞こえませんでした。
~ 可能を表す be to be＋過去分詞
! be to be heard は「聞かれることができる」という可能の意味をもちます。could be heard と同じ内容です。
- 聞こえる予定がなかったとなり、可能の意味にならない / 聞くことができなかったという同じ内容になる / 音を立ててはいけなかったという禁止になる / 多くの音が聞こえたとなり、内容が反対になる

d@sk-4 A: What time is the bus coming? / B: ___ but it’s late today.
> It is to arriving at nine, / It has to arrived at nine, / *It was to arrive at nine, / It is arrived at nine,
= A: バスは何時に来るの。 B: 9時に着くはずだったんだけど、今日はおくれているんだ。
~ 実現しなかった予定を was to で言う
! おくれているので、9時に着く予定はかないませんでした。was to arrive で「着くはずだった」と表します。
- be to のうしろに ing 形は置けない / has to のうしろに過去形は置けない / 予定だったがまだ来ていないことを表している / arrive を受け身のような形にすることはできない

o@sk-3 You [are not to use your phone during] the test.
= 試験中に携帯電話を使ってはいけません。
~ 主語 You＋be not to＋原形の並び
! be not to＋原形で「〜してはいけない」という禁止になります。not は are のうしろに置きます。

e@cb-3 {If} you {*are win=>are to win} the race, {you must} train {every day}.
= そのレースに勝ちたいなら、毎日練習しなければなりません。
~ if の中の are と動詞の間に to を入れる
! if の中の be to＋原形は「〜したいなら」という意味です。are win を are to win に直します。
- 条件を表す接続詞として正しい / be to の形なので are to win にする必要がある / 必要なことを表す主語と助動詞として正しい / 「毎日」を表す語句として正しい

# causative|使役
c@kd-2 I couldn’t make myself ___ above the noise of the crowd.
> hear / *heard / hearing / to hear
= 群衆の騒ぎの中で、私の声は届きませんでした。
~ make oneself heard の形
! make oneself heard で「自分の声を相手に聞こえさせる」です。自分の声は「聞かれる」側なので過去分詞です。
- 自分が聞くことになり、「声が届く」の意味にならない / 自分の声が「聞かれる」ようにするという形で正しい / make＋人のうしろに ing 形は置けない / make＋人のうしろに to は入れない

r@cr-4 The teacher made us write the essay again.
> We made the teacher write the essay again. / We were made write the essay again. / *We were made to write the essay again. / We were making the essay again.
= 先生は私たちにもう一度作文を書かせました。
~ 使役の make を主語 We の受け身にする
! make＋人＋原形を受け身にすると、be made to＋原形と to が出てきます。We were made to write が同じ内容です。
- 先生に書かせたことになり、人が反対になる / 受け身では write の前に to が必要になる / 書かされたという同じ内容を正しい形で言っている / 作文を作っていたという話で、させられた意味がない

d@sk-4 A: My computer is broken again! / B: ___
> You should have it look at. / You should let it to be repaired. / You should get someone look at it soon. / *You should have someone look at it.
= A: パソコンがまたこわれたよ。 B: だれかに見てもらったほうがいいよ。
~ 人に見てもらうことをすすめる have＋人＋原形
! have＋人＋原形で「人に〜してもらう」です。have someone look at it が正しい形になります。
- 物を目的語にするなら looked at と過去分詞にする / let のうしろに to は入れない / get を使うなら someone to look と to が必要になる / 「だれかに見てもらう」を正しい形で言っている

f@ai-4 The manager had all the windows ___ before the guests arrived. (clean)
> clean / cleaning / to clean / *cleaned
= 支配人は、お客さんが着く前に窓を全部きれいにさせました。
~ 物が目的語なら過去分詞
! 窓は「きれいにされる」側なので、have＋物＋過去分詞で cleaned とします。
- 窓が自分できれいにする側になってしまう / 窓が今きれいにしているという意味になり、合わない / have＋物のうしろに to は入れない / 窓が「きれいにされる」側だと正しく表している

e@ch-6 {She} {got} her children {*help=>to help} {with} the housework.
= 彼女は子どもたちに家事を手伝わせました。
~ get＋人のうしろの help に to を付ける
! have や make とちがい、get＋人のうしろは to＋原形です。help を to help に直します。
- この文の主語として正しく置かれている / 「〜させる」を表す get の過去形として正しい / get＋人のうしろなので to help にする必要がある / help with で「〜を手伝う」となり正しい

# gerundidiom|動名詞の慣用
c@kd-2 The heavy fog prevented the ferry from ___ on schedule.
> depart / departed / to depart / *departing
= 濃い霧のため、フェリーは予定どおり出発できませんでした。
~ prevent A from のうしろの動名詞
! prevent A from 〜ing で「A が〜するのをさまたげる」です。from は前置詞なので departing とします。
- 前置詞 from のうしろに原形は置けない / 前置詞 from のうしろに過去形は置けない / 前置詞 from のうしろに to は置けない / 前置詞 from のうしろに置ける形で正しい

r@cr-4 We cannot tell what the future will bring.
> *There is no telling what the future will bring. / It is worth telling what the future will bring. / We are used to telling the future. / We have no one to tell the future to.
= 未来が何をもたらすかは分かりません。
~ cannot tell を There is no telling にする
! There is no 〜ing は「〜することはできない」です。There is no telling で同じ内容になります。
- 「言うことができない」という同じ内容になる / 話す価値があるとなり、内容がちがう / 未来を話すことに慣れているとなり、内容がちがう / 未来を話す相手がいないとなり、内容がちがう

d@sk-4 A: I’m nervous about making a speech. / B: ___
> There is no use to practice. / *It’s just a matter of getting used to it. / I object to help you. / You can’t help to be nervous.
= A: スピーチをするのは緊張するよ。 B: 慣れるかどうかの問題だよ。
~ はげますときの a matter of 〜ing
! 緊張している相手に「慣れれば大丈夫」とはげまします。a matter of のうしろは getting の形です。
- 「練習してもむだだ」となるうえ、no use のうしろの形も合わない / 慣れれば大丈夫だとはげましていて、形も正しい / object to のうしろは helping にし、内容もはげましにならない / can’t help のうしろは being にする必要がある

o@sk-3 She came close to being hit by a car.
= 彼女はもう少しで車にひかれるところでした。
~ come close to being＋過去分詞の並び
! come close to 〜ing で「もう少しで〜しそうになる」です。「ひかれる」は being hit と受け身にします。

e@cb-3 {It is} {worth} {*to read=>reading} this article {before} the class.
= 授業の前にこの記事を読んでおく価値があります。
~ It is worth のうしろに to は置かない
! worth は前置詞のように働くので、うしろは動名詞です。to read を reading に直します。
- 形式主語の It と動詞として正しい / 「〜する価値がある」を表す語として正しい / worth のうしろなので reading にする必要がある / 「〜の前に」を表す前置詞として正しい

# partconst|分詞構文
c@kd-2 ___ twice before, he was very careful this time.
> Failing to / To have failed / *Having failed / Been failed
= 前に2回失敗していたので、彼は今回はとても慎重でした。
~ twice before があれば Having＋過去分詞
! 失敗したのは、慎重だった時より前です。文の動詞より前のことなので Having failed とします。
- to のうしろに動詞がなく、文がつながらない / 不定詞では「失敗したので」という理由を表せない / 前に失敗したことを理由として正しく表している / Been だけで文を始めることはできない

r@cr-4 As it was a fine day, we ate lunch in the garden.
> Being a fine day, we ate lunch in the garden. / *It being a fine day, we ate lunch in the garden. / We ate lunch in the garden to be a fine day. / Eating lunch in the garden, it was a very fine day.
= 天気が良かったので、私たちは庭でお昼を食べました。
~ 天気の it は分詞の前に残す
! 天気の it と文の主語 we はちがうので、it を残して It being a fine day とします。
- it がなく、「私たちが良い天気だ」となってしまう / 主語 it を残した正しい形で、同じ内容になる / 「良い天気になるために」となり、意味が通らない / 天気がお昼を食べることになり、主語が合わない

d@sk-4 A: You speak French like a native! / B: ___
> Raising in Paris, it is natural. / *Having grown up in Paris, I speak it at home, too. / To grow up in Paris, I speak it. / Grown up me in Paris, it was easy.
= A: フランス語がまるで母語みたいだね。 B: パリで育ったので、家でも話しているんです。
~ 上手な理由を Having＋過去分詞で言う
! 育ったのは今より前なので Having grown up とします。主語の I が「育った」人で、関係も合います。
- raise は「育てる」で、文の主語 it とも合わない / 育ったことを今の理由として正しく表している / 「育つために」という目的になり、意味が通らない / Grown up のうしろに me は置けない

e@c5-3 {*Not know=>Not knowing} {what} {to do}, she called {her teacher} for advice.
= どうしたらよいか分からず、彼女は先生に電話して助言を求めました。
~ 文の始めの Not のうしろは ing 形
! 「分からなかったので」を分詞構文で表します。主語 she が「知る」側なので Not knowing に直します。
- 理由の分詞構文なので Not knowing にする必要がある / 「何を」を表す疑問詞として正しい / what のうしろで「すべき」を表して正しい / 電話した相手を表す目的語として正しい

o@sk-3 The [train leaves at six, arriving in] Osaka at nine.
= その電車は6時に出て、9時に大阪に着きます。
~ 文のうしろに続けて起こることを足す
! 「出て、そして着く」と続いて起こることは、うしろに arriving 〜 と分詞で足せます。

# what|関係代名詞 what
c@kd-2 She gave the homeless man ___ little money she had with her.
> how / which / *what / whose
= 彼女は手元にあったわずかなお金を全部、そのホームレスの男性にあげました。
~ what little＋名詞は「少ないながら全部」
! what little money she had で「少ないけれど持っていたお金全部」です。what が名詞の前に付きます。
- 「どんなに少ないか」となり、あげた物を表せない / little money の前に置いて「全部」を表す使い方はない / 名詞の前に付いて「少ないながら全部」を表す / だれのお金かを表す語で、うしろの she had とつながらない

r@cr-4 My parents made me the person I am today.
> *My parents made me what I am today. / My parents know what I am doing today. / I made my parents what they are. / My parents asked me what I wanted to be.
= 両親が私を今日の私にしてくれました。
~ the person I am を what I am にする
! what I am today は「今日の私」という意味です。made me what I am today で同じ内容になります。
- 両親のおかげで今の私があるという同じ内容になる / 今日していることを知っているとなり、内容がちがう / 私が両親を今の両親にしたとなり、人が反対になる / なりたいものをたずねたとなり、内容がちがう

d@sk-4 A: Dan never gives up, does he? / B: No. ___
> That’s which I like him. / That I admire is him. / What is he admired? / *That’s what I admire about him.
= A: ダンは決してあきらめないよね。 B: うん。そこが彼のすばらしいと思うところだよ。
~ 人のよい所を That’s what I 〜 about で言う
! 「あきらめないこと」を That で受けて、what I admire（私がすばらしいと思うこと）だと言っています。
- which の前に受ける名詞がなく、文がつながらない / that では「〜すること」という名詞のまとまりを作れない / 「彼は何をほめられるか」とたずねる形で、文も正しくない / 相手の話を受けて、よい所を正しく言っている

e@cb-3 {I don’t} agree with {*which=>what} he {said} {at the meeting}.
= 私は彼が会議で言ったことに賛成ではありません。
~ with のうしろに受ける名詞がなければ what
! with のうしろに名詞がないので which は使えません。what he said で「彼が言ったこと」とします。
- 今の気持ちを表す主語と否定として正しい / 前に受ける名詞がないので what にする必要がある / 過去の動作を表す動詞として正しい / 場所や場面を表す語句として正しい

o@sk-3 He is, what is more, a very good cook.
= そのうえ、彼は料理がとても上手です。
~ 文の途中にはさむ what is more
! what is more は「そのうえ」という決まった言い方で、コンマではさんで文の途中に置けます。

# whose|関係代名詞 whose
c@kd-1 The city, ___ population has doubled in ten years, needs more schools.
> which / where / *whose / that
= その市は、10年で人口が2倍になっていて、もっと多くの学校を必要としています。
~ 市の人口は whose population
! 「その市の人口」という関係なので whose population とします。物や場所を受けるときも whose が使えます。
- うしろの名詞とのつながりを表せず、主語が2つになる / うしろに population を主語とする文が来て、「市の」を表せない / 「その市の」という関係で名詞に付いている / コンマのあとでは使えず、「市の」も表せない

r@cr-4 The man’s wallet was stolen. He called the police.
> The man who stole the wallet called the police. / *The man whose wallet was stolen called the police. / The man who was stolen called the police. / The police called the man whose wallet they stole.
= その男性は財布を盗まれました。彼は警察に電話しました。
~ 〜’s を whose にして1つの文にする
! the man’s wallet の ’s を whose に変え、The man whose wallet was stolen を主語にします。
- 電話したのが盗んだ人になり、内容が反対になる / 財布を盗まれた男性が電話したという同じ内容になる / 男性自身が盗まれたことになり、意味が通らない / 警察が財布を盗んだことになり、内容がちがう

d@sk-4 A: Which house is yours? / B: ___
> The one who door is blue. / The one which door is blue. / The one that is door blue. / *The one whose door is blue.
= A: あなたの家はどれですか。 B: ドアが青い家です。
~ 自分の家をドアの色で伝える
! 「その家のドア」という関係なので whose door とします。the one は house の代わりです。
- 人を受ける語で、「家の」を表せない / 「家の」という関係を表せない / 語順が合わず、文にならない / 「その家のドア」という関係を正しく表している

o@sk-3 Students [whose grades are good can apply for] the scholarship.
= 成績の良い生徒は、その奨学金に申しこむことができます。
~ 主語＋whose＋名詞＋動詞＋文の動詞
! Students whose grades are good までが主語です。そのうしろに文の動詞 can apply を続けます。

e@ch-6 {I have} an uncle {*who his job=>whose job} {is} {to design} bridges.
= 私には、橋を設計するのが仕事のおじがいます。
~ who his と重ねず whose にする
! 「おじの仕事」なので whose job です。who と his を重ねることはできません。
- 「〜がいる」を表す主語と動詞として正しい / 「おじの」を1語で表す whose job にする必要がある / 単数の job を受ける動詞として正しい / 仕事の内容を表す不定詞として正しい

# relapp|関係代名詞応用
c@kd-2 He is the only person ___ knows the password.
> which / *that / whom / what
= パスワードを知っているのは彼だけです。
~ the only のあとの人が主語なら that
! 先行詞に the only が付くとき、関係代名詞は that がよく使われます。knows の主語の働きをします。
- 物を受ける語で、人の person には使えない / 人を受け、knows の主語になる / 目的語の働きをする形で、主語にはなれない / 前に受ける名詞があるときは使えない

r@cr-4 She has two brothers, and neither of them is married.
> She has two brothers, both of whom are married. / She has two brothers, one of whom is married. / *She has two brothers, neither of whom is married. / She has two brothers, who are married to each other.
= 彼女には兄弟が2人いますが、どちらも結婚していません。
~ and neither of them を neither of whom にする
! and と them を1つにまとめると whom になります。neither of whom で「2人のどちらも〜ない」です。
- 2人とも結婚しているとなり、内容が反対になる / 1人は結婚しているとなり、内容がちがう / どちらも結婚していないという同じ内容になる / 2人がたがいに結婚しているとなり、意味が通らない

d@sk-4 A: Is it true that Meg quit her job? / B: Yes, ___
> what is a surprise to me. / it which surprised us all. / *which came as a surprise to all of us. / who came as a surprise.
= A: メグが仕事をやめたって本当？ B: うん、それにはみんなおどろいたよ。
~ 相手の言ったこと全体を which で受ける
! 「仕事をやめた」こと全体を受けるので , which を使います。come as a surprise は「おどろきである」です。
- 前に受ける内容があるので what は使えない / it と which が重なり、文の形になっていない / 前の話の全体を受けて、感想を続けている / 人を受ける語で、できごと全体は受けられない

o@sk-3 He [was late, as is often the case] with him.
= 彼にはよくあることですが、彼は遅刻しました。
~ , as is often the case with の並び
! as is often the case with 〜 は「〜にはよくあることだが」です。as は前の内容を受ける関係代名詞です。

e@cb-3 {This is} the most exciting game {*what=>that} {I have} {ever} seen.
= これは私が今まで見た中でいちばんわくわくする試合です。
~ 最上級の付いた名詞は that で受ける
! 前に game という名詞があるので what は使えません。最上級の付いた名詞は that で受けます。
- 文の主語と動詞として正しい / 前に受ける名詞があるので that にする必要がある / 今までの経験を表す主語と have として正しい / 「今までに」を表す語として正しい

# subjunctive|仮定法
c@kd-2 I’d rather you ___ anyone about this for now.
> don’t tell / won’t tell / not tell / *didn’t tell
= 今のところ、このことはだれにも言わないでほしいのですが。
~ I’d rather you＋過去形
! I’d rather you 〜 は「あなたに〜してほしい」という願いで、うしろは仮定法の過去形 didn’t tell です。
- 現在形ではなく、願いを表す過去形にする / will は would rather のうしろの文では使わない / 主語 you のうしろの動詞の形になっていない / 願いを表す過去形で、正しい形になる

r@cr-4 She isn’t here, so we can’t ask her opinion.
> If she is here, we can ask her opinion. / *If she were here, we could ask her opinion. / If she were not here, we could ask her opinion. / If she had been here, we asked her opinion.
= 彼女はここにいないので、意見を聞くことができません。
~ 今の事実を If＋were に言いかえる
! 「いないので聞けない」という今の事実は、「もしいれば聞けるのに」と仮定法過去で言いかえられます。
- 実際にいるかもしれないという言い方で、いない事実と合わない / 今の事実と反対のことを想像していて、同じ内容になる / いなければ聞けるとなり、内容が反対になる / 過去の仮定になり、主節の形も合わない

d@sk-4 A: Would you lend me some money? / B: ___
> I would if I can. / *I would if I could, but I’m broke, too. / I did if I had. / I will if I were rich.
= A: 少しお金を貸してくれない？ B: できるならそうするけど、私もお金がないんだ。
~ やわらかく断る I would if I could
! 「できるならするけれど（できない）」とやわらかく断る言い方です。would と could の両方を過去形にします。
- if の中も過去形の could にしないと、できない気持ちを表せない / できないことを仮定法でやわらかく伝えている / 過去にしたという話になり、頼みへの返事にならない / 主節は would にしないと were と合わない

w@ch-3 If it ___ not for music, my life would be dull. / I felt as if I ___ in a dream.
> was being / is / *were / had
= もし音楽がなければ、私の生活はつまらないでしょう。 私はまるで夢の中にいるような気がしました。
~ If it 〜 not for と as if に共通の be動詞
! 「もし〜がなければ」は If it were not for、「まるで〜のように」は as if I were です。どちらも were が入ります。
- 途中を表す形で、どちらの決まった形にも合わない / 現在形で、事実とちがう想像を表せない / 2つとも、事実とちがう想像を表す形になる / うしろに過去分詞や名詞が必要で、どちらにも合わない

o@sk-3 Should you need any help, please call this number.
= もし助けが必要になりましたら、この番号に電話してください。
~ if を省いた Should＋主語＋動詞
! If you should need 〜 の if を省くと、Should が前に出て Should you need 〜 になります。

# subjpastperf|仮定法過去完了
c@kd-2 If I ___ that you were in the hospital, I would have visited you.
> know / *had known / would know / have known
= あなたが入院していると知っていたら、お見舞いに行ったのに。
~ 「知っていたら」の過去の仮定
! would have visited があるので、過去の事実とちがう仮定です。if の中は had known とします。
- 現在形なので、過去の事実とちがう仮定を表せない / 過去の事実とちがう仮定を正しく表している / if の中に would は置かず、過去の仮定にもならない / 今とつながる形で、過去の仮定を表せない

r@cr-4 I didn’t have a camera, so I couldn’t take any pictures.
> If I have a camera, I can take pictures. / If I had a camera, I could take pictures. / If I hadn’t had a camera, I could have taken some pictures. / *If I had had a camera, I could have taken some pictures.
= カメラを持っていなかったので、写真を1枚もとれませんでした。
~ 過去の事実を If＋had had にする
! 過去の事実と反対の仮定なので、if の中は had had、主節は could have taken とします。
- 今かこれからの条件の話になり、過去に合わない / 今の事実とちがう仮定になり、過去に合わない / 持っていなかったらとれたとなり、内容が反対になる / 過去の事実と反対のことを想像し、同じ内容になる

d@sk-4 A: Thank you for coming to pick me up. / B: No problem. ___
> If you call me, I would come earlier. / *If you had called me, I would have come earlier. / If you called me, I will come earlier. / Had you call me, I came earlier.
= A: 迎えに来てくれてありがとう。 B: いいよ。電話してくれれば、もっと早く来たのに。
~ 実際にはなかった電話を仮定する
! 電話がなかった過去のことを「もし電話してくれていたら」と想像しています。had called と would have come を使います。
- if の中が現在形で、過去の仮定にならない / 過去の事実とちがう仮定と結果が正しい形になっている / called と will の時が合わず、過去の仮定にならない / Had のうしろは過去分詞にし、主節にも would have が必要になる

o@sk-3 If [it had not been for the map, we] would have been lost.
= もしその地図がなかったら、私たちは道に迷っていたでしょう。
~ If it had not been for の並び
! 過去のことを「もし〜がなかったら」と言うときは If it had not been for 〜 です。

e@cb-3 I {wish} {I} {*bought=>had bought} that jacket {when} it was on sale.
= あのジャケットを、安売りのときに買っておけばよかったのに。
~ when it was on sale があれば wish のうしろは had
! 安売りだった過去のことを後悔しています。過去の事実とちがう願いなので had bought に直します。
- 願いを表す動詞として正しい / 買う人を表す主語として正しい / 過去の後悔なので had bought にする必要がある / 過去の時を表す接続詞として正しい

# nounclause|名詞節
c@kd-2 The people demanded that the old bridge ___ safely repaired.
> will be / is / *be / being
= 人々は、その古い橋を安全に修理するよう求めました。
~ demand that の中は動詞の原形
! demand（要求する）のうしろの that の文では、動詞を原形（または should＋原形）にします。過去の話でも be です。
- 要求の that の文に will は置かない / 要求の that の文では現在形にしない / 要求の内容を表す原形で正しい / that の文の動詞として being は使えない

r@cr-4 I doubt if he will keep his promise.
> I’m sure he will keep his promise. / *I don’t think he will keep his promise. / I wonder why he made a promise. / I know he kept his promise.
= 彼が約束を守るかどうか、疑わしいと思います。
~ doubt if は「〜ないだろうと思う」
! doubt if 〜 は「〜かどうか疑わしい」で、「〜しないだろうと思う」という気持ちです。
- 守ると確信しているとなり、内容が反対になる / 守らないだろうと思うという同じ気持ちになる / 約束した理由を考えているとなり、内容がちがう / 守ったことを知っているとなり、内容がちがう

d@sk-4 A: What’s the matter with the plan? / B: ___
> The trouble is what it costs too much. / That it is trouble costs too much. / If the trouble costs too much. / *The trouble is that it costs too much.
= A: その計画のどこが問題なの。 B: 困ったことに、お金がかかりすぎるんだ。
~ 問題点を The trouble is that で言う
! The trouble is that 〜 で「困ったことは〜だ」です。that のうしろには欠けのない文が来ます。
- 欠けのない文の前に what は置けない / That の文が主語になり、「問題がかかりすぎる」と意味が通らない / 「もし〜なら」だけで終わり、答えの文になっていない / 問題点を欠けのない文で正しく説明している

s@ai-5 The news {that} our team had won spread quickly.
> The bag that I bought was cheap. / *I like the idea that we should share the cost. / Is that your bike? / It was so hot that I stayed home.
= 私たちのチームが勝ったという知らせはすぐに広まりました。
~ 同格の that を関係代名詞と見分ける
! 下線の that は The news の内容を説明する同格の that です。the idea の内容を説明する that が同じ使い方です。
- bought の目的語になる関係代名詞の that / idea の内容を説明する同格の that で、同じ使い方 / 「あれ」と指して言う that / so と組んで結果を表す that

o@sk-3 I am not certain whether she will agree.
= 彼女が賛成するかどうか、私にはよく分かりません。
~ I am not certain whether の並び
! 「〜かどうか確かでない」は be not certain whether 〜 です。whether のうしろは主語＋動詞の順です。

# formalobj|形式目的語
c@kd-2 The app makes ___ to compare prices at different stores.
> easy / that easy / *it easy / easily it
= そのアプリを使うと、いろいろな店の値段を簡単に比べられます。
~ makes のうしろに it を置いて to を受ける
! 本当の目的語は to compare 以下です。先に it を置いて makes it easy to 〜 とします。
- to 以下を受ける it がなく、形が足りない / to 以下を受けるのは that でなく it / it が to 以下を受けて、正しい形になる / easily は副詞で、it の前にも置けない

r@cr-4 To solve the puzzle alone was hard for me.
> I made it a rule to solve the puzzle alone. / I solved the puzzle easily alone. / I found the puzzle under a hard box. / *I found it hard to solve the puzzle alone.
= そのパズルを1人で解くのは、私には難しいことでした。
~ was hard for me を I found it hard にする
! 「私には難しかった」は「難しいと分かった」と言えます。found it hard to solve で同じ内容です。
- 1人で解くことに決めているとなり、内容がちがう / 簡単に解けたとなり、内容が反対になる / 箱の下でパズルを見つけたという別の話になる / 解くのが難しかったという同じ内容になる

d@sk-4 A: Why did you turn off the TV? / B: ___
> The noise made hard to study it. / *The noise made it hard for me to study. / I made hard the noise to study. / It made me the noise hard.
= A: どうしてテレビを消したの。 B: うるさくて勉強しにくかったんだ。
~ しにくかった理由を make it hard で言う
! make it hard for 人 to 〜 で「人が〜するのを難しくする」です。it が to study を受けています。
- it の場所がちがい、study it では何を勉強するのか分からない / うるさくて勉強しにくかったという理由を正しく言っている / it がなく、「私が音を難しくした」となる / 語の並びが合わず、意味が通らない

o@sk-3 We [must keep it in mind that time] is limited.
= 時間には限りがあることを、私たちは心にとめておかなければなりません。
~ keep it in mind that の並び
! keep 〜 in mind で「〜を心にとめておく」です。長い that の文は、it を先に置いてうしろに回します。

f@ai-4 Many people find it relaxing ___ to the sound of rain. (listen)
> listen / listened / *to listen / listens
= 多くの人は、雨の音を聞くと気持ちが安らぐと感じます。
~ find it＋形容詞のうしろの動詞
! it は to listen 以下を受けています。find it＋形容詞＋to＋原形の形にします。
- 原形だけでは it の内容にならない / 過去形では it の内容にならない / it が受ける内容を to＋原形で正しく表している / s の付いた形では it の内容にならない

# inanimate|無生物主語
c@kd-2 His pride did not ___ him to ask for help.
> let / make / stop / *allow
= 誇りがじゃまをして、彼は助けを求めることができませんでした。
~ him to の前に置ける allow
! allow＋人＋to＋原形で「人が〜するのを許す」です。「誇りが許さなかった」から「できなかった」となります。
- うしろは him ask と to のない原形にする / うしろは him ask と to のない原形にする語 / うしろは him from asking の形にする / 人＋to＋原形を続けられ、意味も合う

r@cr-4 Because of the heavy snow, we couldn’t go out.
> The heavy snow enabled us to go out. / *The heavy snow kept us from going out. / The heavy snow made us go out. / We went out to keep the heavy snow away.
= 大雪のために、私たちは外出できませんでした。
~ 「〜のためにできない」を keep A from で言う
! 「大雪が私たちを外出から遠ざけた」と、大雪を主語にして言えます。keep A from going out が同じ内容です。
- 外出できるようにしたとなり、内容が反対になる / 大雪のせいで外出できなかったという同じ内容になる / 外出させたとなり、内容が反対になる / 外出したとなり、内容がちがう

d@sk-4 A: ___ / B: I missed the train because I overslept.
> What reason you so late? / *What made you so late? / Why did it make late? / What did you make late?
= A: どうしてそんなにおくれたの。 B: 寝坊して電車に乗りおくれたんだ。
~ おくれた理由を What made you でたずねる
! B は理由を答えています。What made you so late? は「何があなたをおくれさせたか」から「なぜおくれたか」となります。
- 動詞がなく、文にならない / 理由をたずねる正しい形で、B の答えに合う / だれをおくれさせたかが抜けていて、形が合わない / 「何をおくらせたか」となり、B の答えに合わない

o@sk-3 Her illness forced her to cancel the trip.
= 病気のため、彼女は旅行を取りやめなければなりませんでした。
~ force＋人＋to＋原形の並び
! force A to 〜 で「A に無理に〜させる」です。病気を主語にして「やむなく〜した」と表します。

e@cb-3 {The new road} {will} save {us} {*from an hour=>an hour}.
= 新しい道路のおかげで、私たちは1時間節約できるでしょう。
~ save＋人＋時間に前置詞は入れない
! save＋人＋時間で「人の時間を節約する」です。間に from は入れず、save us an hour とします。
- この文の主語として正しく置かれている / 先のことを表す助動詞として正しい / 時間を節約できる人を表す目的語として正しい / save＋人＋時間の形なので from を取る必要がある

# speech|話法
c@kd-2 The doctor suggested that I ___ more exercise.
> will get / to get / *get / getting
= 医者は私に、もっと運動するようにすすめました。
~ suggest that の中は原形
! suggest that 〜（〜するよう提案する）の中は、動詞の原形 get か should get にします。
- 提案の内容なので will は置かず、原形にする / that の文の動詞に to は付かない / 提案の内容を表す原形で正しい / that の文の動詞として ing 形だけは使えない

r@cr-4 “Don’t touch the wall,” he said to us.
> He asked us if we touched the wall. / He told us that he didn’t touch the wall. / *He told us not to touch the wall. / He didn’t tell us to touch the wall.
= 「壁にさわらないで」と彼は私たちに言いました。
~ 否定の命令を told us not to にする
! 「〜しないで」と人に言うことは、tell＋人＋not to＋原形で伝えます。
- さわったかどうかをたずねたことになる / 彼がさわらなかったと伝えたことになる / さわらないように言ったという同じ内容になる / さわるようには言わなかったとなり、内容がちがう

d@sk-4 A: What did the clerk say about the shoes? / B: ___
> She said me they are sold out. / She told that they sold out. / She asked they were sold out. / *She said they were sold out.
= A: 店員さんは靴のことを何と言っていた？ B: 売り切れだって言っていたよ。
~ 店員の言葉を said（that）で伝える
! say のうしろには人を直接置けません。said に合わせて、伝える文の動詞も were にします。
- said のうしろに人を置くには to が必要になる / tell のうしろには伝える相手が必要になる / ask は「たずねる」で、伝える内容を続けられない / 店員の言葉を正しい形と時で伝えている

o@sk-3 He asked me how long I had been waiting.
= 彼は私に、どのくらい待っているのかとたずねました。
~ ask 人＋how long＋主語＋had been
! 「どのくらい待っていますか」という質問を伝えるので、how long のうしろを I had been waiting の順にします。

f@ai-4 She said that the earth ___ around the sun. (go)
> *goes / has gone / going / to go
= 彼女は、地球は太陽のまわりを回っていると言いました。
~ いつでも成り立つ事実は現在形のまま
! 地球が太陽を回ることは、いつでも成り立つ事実です。said が過去でも、goes と現在形のままにできます。
- いつでも成り立つ事実を現在形で表している / 「行ってしまった」という完了の意味になり、合わない / that の文の動詞として ing 形だけは使えない / that の文の動詞に to は付かない

# emphasis|強調
c@kd-2 This soup is good, but the one you made yesterday was ___ better.
> very / more / so / *even
= このスープはおいしいですが、あなたが昨日作ったもののほうがさらにおいしかったです。
~ 比較級を「さらに」と強める even
! 比較級の better を強めて「さらに」と言うときは even を使います。very は比較級を強められません。
- 比較級の前には置けない語である / better はもう比較級なので、more を重ねない / 比較級を「さらに」と強める使い方はない / 比較級の前で「さらに」と強めている

r@cr-4 I know nothing whatever about cars.
> I know everything about cars. / *I don’t know anything at all about cars. / I know whatever you say about cars. / I know something about cars.
= 私は車のことは何ひとつ知りません。
~ nothing whatever は not 〜 at all と同じ
! nothing のうしろの whatever は否定を強める語です。not 〜 anything at all と同じ内容になります。
- 何でも知っているとなり、内容が反対になる / 全く何も知らないという同じ内容になる / あなたの言うことは何でも知っているとなり、内容がちがう / 少しは知っているとなり、内容がちがう

d@sk-4 A: You don’t like my cooking, do you? / B: That’s not true! ___
> I do dislike it very much. / *I do like it. / I did liked it. / Do I like it?
= A: 私の料理、好きじゃないんでしょう。 B: そんなことないよ！本当に好きだよ。
~ 相手の思いちがいを do で打ち消す
! 「好きではない」という思いこみを打ち消すので、do like と動詞を強めます。
- とてもきらいだとなり、That’s not true! に合わない / 「本当に好きだ」と強めて、思いちがいを打ち消している / did のうしろは原形の like にする必要がある / 自分にたずねる形になり、打ち消しにならない

o@sk-3 What [in the world are you doing here] at midnight?
= 真夜中にここで一体何をしているのですか。
~ What in the world＋疑問文の順
! in the world は疑問詞のすぐうしろに置いて「一体」と強めます。そのうしろは疑問文の順です。

e@cb-3 My brother is {*very=>much} {taller} {than} {my father}.
= 兄は父よりずっと背が高い。
~ 比較級の前の very を much にする
! taller は比較級です。very は比較級を強められないので、much（または far）に直します。
- 比較級を強めるので much にする必要がある / 2人を比べる比較級として正しい / 比べる相手を示す語として正しい / 比べる相手を表す語句として正しい

# cleft|強調構文
c@kd-2 It was not the price ___ the design that made me buy this watch.
> and / or / *but / nor
= 私がこの時計を買ったのは、値段ではなくデザインのためでした。
~ It was not A but B that の形
! not A but B で「A ではなく B」です。It was 〜 that にはさんで「B だった」と強めています。
- not と組んで「A ではなく B」を表せない / not と組んで「A ではなく B」を表す語ではない / not と組んで「値段ではなくデザイン」を表す / neither と組んで両方を否定する語である

r@cr-4 I didn’t realize my mistake until I got home.
> It was at home that I made a mistake. / It was not my mistake that I got home. / *It was not until I got home that I realized my mistake. / It was before I got home that I realized my mistake.
= 家に帰るまで、私は自分のまちがいに気づきませんでした。
~ not 〜 until を It was not until 〜 that にする
! 「家に帰って初めて気づいた」という内容です。It was not until 〜 that … で同じ内容になります。
- 家でまちがえたとなり、気づいた話ではなくなる / 帰ったことがまちがいではないとなり、内容がちがう / 帰って初めて気づいたという同じ内容になる / 帰る前に気づいたとなり、内容が反対になる

d@sk-4 A: Who chose this restaurant? Was it your idea? / B: No, ___
> it was Emi when chose it. / there was Emi that chose it. / *it was Emi who chose it. / Emi was it chose who.
= A: このレストランはだれが選んだの。あなたの考え？ B: いや、選んだのはエミだよ。
~ したのがだれかを It was 人 who で答える
! 選んだ人がエミだと強めて答えます。It was のうしろに人を置き、who chose it と続けます。
- 人を強めるので when は使えない / 強めるときは there でなく it で始める / 選んだ人をエミだと強めて正しく答えている / 語の並びが合わず、文にならない

s@ai-5 It was in Kobe {that} I first met her.
> It is true that he is honest. / It is a pity that you can’t come today. / It is said that the house is old. / *It was last week that the storm hit.
= 私が彼女に初めて会ったのは神戸でした。
~ 強調構文の that を見分ける
! It was と that を取っても I first met her in Kobe. と文が残るので強調構文です。last week を強める文が同じ使い方です。
- It が that 以下を受ける形式主語の文の that / It が that 以下を受けて「残念だ」と言う文の that / It が that 以下を受けて「〜と言われる」と言う文の that / 時の語句を強める強調構文の that で、同じ使い方

e@ch-6 {It was} in 1964 {*when did=>that} Tokyo {first} {hosted} the Olympics.
= 東京が初めてオリンピックを開いたのは1964年でした。
~ 時の語句を強める It was in 年 that
! It was と that で in 1964 をはさんで強めます。疑問文の順にする did は要りません。
- 強調構文の始めの形として正しい / 強調構文なので that にする必要がある / 「初めて」を表す副詞として正しい / 過去の出来事を表す動詞として正しい

# inversion|倒置
c@kd-2 No sooner ___ the house than it began to rain.
> I had left / I left / did I left / *had I left
= 家を出るとすぐに雨が降り出しました。
~ No sooner のうしろは had＋主語＋過去分詞
! 否定の語句 No sooner が前に出ると、うしろは疑問文の順になります。than と組んで had I left とします。
- 否定の語句のうしろなので、had を主語の前に出す / 否定の語句のうしろなので、主語の前に had が必要になる / did を使うなら原形の leave で、ここでは had を使う / 疑問文の順で、すぐに起きたことを正しく表している

r@cr-4 I had never felt so happy before.
> Never before did I feel unhappy. / *Never before had I felt so happy. / I was never happy before or after. / Before that, I had often felt so happy.
= それほど幸せに感じたことは、それまで一度もありませんでした。
~ never before を前に出した倒置
! Never before を文の始めに出すと、うしろは had I felt と疑問文の順になります。意味は同じです。
- 不幸だと感じたことがないとなり、内容がちがう / それまでで一番幸せだったという同じ内容になる / 前もあとも幸せでなかったとなり、内容がちがう / 前にもよくあったとなり、内容が反対になる

d@sk-4 A: I haven’t finished the homework yet. / B: ___ Let’s do it together.
> So have I. / Neither do I. / *Neither have I. / I haven’t, too.
= A: まだ宿題が終わっていないんだ。 B: 私もまだだよ。一緒にやろう。
~ haven’t の文に合わせる Neither have I
! 否定の文に「私も〜ない」と言うのは Neither＋（助）動詞＋主語です。haven’t に合わせて have を使います。
- 肯定の文に「私も」と言う形で、否定には使わない / 相手の文が haven’t なので do ではなく have を使う / 否定の完了形に合わせた正しい返事になる / 否定文のうしろの「〜も」は too でなく either を使う

o@sk-3 Under no circumstances should children swim here.
= どんなことがあっても、子どもがここで泳いではいけません。
~ Under no circumstances＋助動詞＋主語
! 否定の語句 Under no circumstances が前に出るので、should children swim と疑問文の順にします。

f@ai-4 Hardly had the game ___ when the lights went out. (begin)
> began / begin / *begun / beginning
= 試合が始まったとたんに、明かりが消えました。
~ Hardly had＋主語のうしろの過去分詞
! Hardly が前に出て had が主語の前にあります。had と組む動詞は過去分詞の begun です。
- 過去形は had と組めない / 原形は had と組めない / had と組む過去分詞で正しい / ing 形は had だけとは組めない

# partialneg|部分否定
c@kd-2 I don’t ___ dislike the movie; I just thought it was too long.
> *entirely / never / hardly / neither
= その映画がまったくきらいというわけではありません。ただ長すぎると思っただけです。
~ not entirely は「まったく〜なわけではない」
! not entirely で「まったく〜というわけではない」です。長いと思っただけだ、という続きに合います。
- not と組んで「まったく〜なわけではない」を表す / not と重ねると否定が2つになる / hardly も否定の語なので not と重ねない / nor と組む否定の語で、not とは重ねない

r@cr-4 Every rule has some exceptions.
> No rule has exceptions. / *There is no rule without exceptions. / Not every rule has exceptions. / Some rules have no exceptions.
= どんな規則にもいくつかの例外があります。
~ 部分否定とまちがえやすい二重否定
! 「例外のない規則はない」は、否定を2つ重ねて「すべてにある」と言う形です。Every rule has 〜 と同じ内容です。
- 例外のある規則はないとなり、内容が反対になる / 例外のない規則はないという同じ内容になる / 例外のない規則もあるとなり、「すべて」に合わない / 例外のない規則があるとなり、「すべて」に合わない

d@sk-4 A: Are expensive shoes always better? / B: ___ These cheap ones have lasted five years.
> Yes, always. / No, they never exist. / *Not necessarily. / Neither of them is.
= A: 高い靴のほうがいつもいいのかな。 B: そうとはかぎらないよ。この安い靴は5年ももっているよ。
~ always の問いに Not necessarily で答える
! 安い靴でも長もちしているので、「いつもそうとはかぎらない」と答えます。
- いつもそうだとなり、安い靴の例に合わない / 存在しないとなり、質問の答えにならない / 必ずしもそうではないとなり、うしろの例に合う / 2つのどちらも〜ないという返事で、質問に合わない

o@sk-3 Not [all of the members were present at] the meeting.
= 会員の全員が会議に出席していたわけではありません。
~ Not all of the＋名詞＋動詞の並び
! 「全員が〜なわけではない」は Not all of 〜 で始めます。動詞は複数の members に合わせて were です。

e@ch-6 {I don’t} like {*neither=>either} of {these} {pictures}.
= 私はこれらの絵のどちらも好きではありません。
~ don’t があれば neither は either に
! don’t と neither を重ねると否定が2つになります。not 〜 either of で「どちらも〜ない」とします。
- 今の好みを否定する形として正しい / not と組むので either にする必要がある / 複数の名詞の前に置く語として正しい / of のうしろの複数名詞として正しい

# conj|接続詞
c@ct-4 Online lessons save travel time, ___ classroom lessons let students make friends easily.
> because / unless / *while / so that
= オンラインの授業は移動の時間を節約できますが、一方、教室の授業では友だちを作りやすくなります。
~ 2つの長所を対比する while
! オンラインと教室のそれぞれの良い点を並べて比べています。対比を表す接続詞は while です。
- うしろが前の理由になっていないので合わない / 「〜しないかぎり」となり、対比にならない / 2つの授業の良い点を「一方」と対比している / うしろが前の目的になっていないので合わない

r@cr-4 As soon as he saw the police, he ran away.
> *The instant he saw the police, he ran away. / He ran away before he saw the police. / He ran away in case he saw the police. / Unless he saw the police, he ran away.
= 警官を見るとすぐに、彼は逃げました。
~ as soon as を the instant にする
! The instant は接続詞のように使って「〜するとすぐに」を表せます。as soon as と同じ内容です。
- 見るとすぐに逃げたという同じ内容になる / 見る前に逃げたとなり、順番が反対になる / 見るといけないから逃げたとなり、内容がちがう / 見なければ逃げたとなり、内容が反対になる

d@sk-4 A: Should I take an umbrella? / B: Yes, ___
> if it rains today or not. / unless it rains. / *just in case it rains. / so that it rains.
= A: かさを持っていったほうがいいかな。 B: うん、雨が降るといけないからね。
~ 用心する理由を just in case で言う
! 用心のために持っていくので just in case を使います。「〜するといけないから」という意味です。
- if は or not と続けて「〜でもそうでなくても」とは言えない / 「降らないかぎり」となり、かさがいる理由にならない / 降るかもしれないので用心するという理由になる / 「降るように」という目的になり、意味が通らない

o@sk-3 It won’t be long before he gets well.
= まもなく彼は元気になるでしょう。
~ It won’t be long before の並び
! 「〜するまで長くかからない」から「まもなく〜する」となります。before のうしろは現在形です。

e@cb-3 {*During=>While} {I was} {staying} in London, I {visited} many museums.
= ロンドンにいる間に、私は多くの博物館を訪れました。
~ うしろが主語＋動詞なら While
! うしろに I was staying という文があるので、前置詞の During は使えません。接続詞の While に直します。
- うしろが文なので While にする必要がある / 接続詞のうしろの主語と動詞として正しい / 「滞在している」を表す進行形として正しい / 過去の動作を表す動詞として正しい

# connadv|接続副詞
c@ct-4 Many students want to join the club. ___, there is only one room for practice.
> For example / *However / As a result / In other words
= 多くの生徒がそのクラブに入りたがっています。しかし、練習のための部屋は1つしかありません。
~ 希望と問題点をつなぐ However
! 「入りたい人が多い」ことと「部屋が1つしかない」ことは反対の向きの内容です。However でつなぎます。
- うしろは前の内容の例になっていない / 反対の向きの内容を正しくつないでいる / うしろは前の結果になっていない / うしろは前の言いかえになっていない

r@cr-4 He studied hard; consequently, he passed the exam.
> He passed the exam although he didn’t study. / He studied hard after he passed the exam. / *He passed the exam because he studied hard. / He studied hard, but he didn’t pass the exam.
= 彼は一生けん命勉強しました。その結果、試験に合格しました。
~ consequently を because で言いかえる
! consequently は「その結果」です。原因と結果を because で言いかえても同じ内容になります。
- 勉強しなかったとなり、内容がちがう / 合格のあとに勉強したとなり、順番が反対になる / 勉強が合格の理由だという同じ内容になる / 合格しなかったとなり、結果が反対になる

d@sk-4 A: Are you going to buy that car? / B: No. It’s too expensive. ___
> However, it costs too much. / For example, I have no car now. / Instead, it is very big. / *Besides, I don’t need one now.
= A: あの車を買うつもり？ B: いや。高すぎるよ。それに、今は必要ないし。
~ 買わない理由をもう1つ足す Besides
! 買わない理由の「高すぎる」に、もう1つの理由を足します。Besides は「それに」です。
- 「しかし」のうしろが、前の「高すぎる」と同じ内容になっている / 高いことの例になっていない / 「その代わりに」のうしろが代わりの内容になっていない / 買わない理由をもう1つ足していて、流れに合う

c@ct-4 Some shops have stopped giving out plastic bags. ___, they sell cloth bags at a low price.
> Otherwise / *Instead / Nevertheless / Similarly
= ポリ袋を配るのをやめた店もあります。その代わりに、布の袋を安く売っています。
~ やめたことの代わりを示す Instead
! ポリ袋をやめて、代わりに布の袋を売っています。「その代わりに」を表す Instead を選びます。
- 「さもないと」となり、やめたことと売ることがつながらない / やめたことの代わりにしていることを示している / 「それにもかかわらず」となり、流れに合わない / 「同じように」となり、代わりを示す流れに合わない

o@sk-3 The plan is risky; [on the other hand, it could bring] great success.
= その計画は危険ですが、一方で大きな成功をもたらすかもしれません。
~ セミコロン＋on the other hand の並び
! on the other hand は「一方で」と反対の面を示します。前の文とはセミコロンで区切ります。

# comparison|比較応用
c@kd-1 This year’s festival attracted twice ___ visitors as last year’s.
> as much / more / many as / *as many
= 今年のお祭りには、去年の2倍の来場者がありました。
~ twice as many＋名詞＋as の形
! visitors は数えられる名詞なので many を使います。twice as many 〜 as で「…の2倍の数の〜」です。
- visitors は数えられる名詞なので much は使えない / うしろの as と組むには、前に as が必要になる / as の場所がちがい、2倍を表せない / 数えられる名詞の2倍を正しく表している

r@cr-4 He is the last person to tell a lie.
> He tells a lie more often than others. / *He would never tell a lie. / He was the last one to hear the lie. / He finally told a lie.
= 彼は決してうそをつくような人ではありません。
~ the last person to は「決して〜しない人」
! 「うそをつく最後の人」から「決してうそをつかない人」という意味になります。
- ほかの人よりうそをつくとなり、内容が反対になる / 決してうそをつかないという同じ内容になる / うそを最後に聞いたとなり、内容がちがう / ついにうそをついたとなり、内容が反対になる

d@sk-4 A: Did the new medicine help? / B: Not really. ___
> I feel much better than ever before. / *I feel no better than yesterday. / I feel the best of all. / I feel as well as ever.
= A: 新しい薬は効いた？ B: それほどでも。昨日とちっとも変わらないよ。
~ 良くなっていないことを no better than で言う
! Not really. と答えたので、良くなっていないことを言います。no better than で「少しも良くない」です。
- 前よりずっと良いとなり、Not really. に合わない / 少しも良くなっていないとなり、流れに合う / いちばん調子が良いとなり、Not really. に合わない / いつもどおり元気だとなり、Not really. に合わない

o@sk-3 This is the second largest lake in Japan.
= これは日本で2番目に大きい湖です。
~ the second＋最上級＋名詞の並び
! 「2番目に〜な」は the second＋最上級です。the second largest lake の順に置きます。

e@gk-5 {My new room} is {twice} {*larger as=>as large as} {my old one}.
= 私の新しい部屋は前の部屋の2倍の広さです。
~ twice のうしろの as 〜 as
! twice のうしろは as large as とします。比較級の larger と as をまぜて使うことはできません。
- この文の主語として正しく置かれている / 倍の数を表す語として正しい / 比較級と as はまぜられず、as large as にする必要がある / 比べる相手を表す語句として正しい

# prep|前置詞
c@kd-2 I mistook her ___ her twin sister.
> with / as / to / *for
= 私は彼女をふたごの妹とまちがえました。
~ mistake A for B の for
! mistake A for B で「A を B とまちがえる」です。過去形は mistook になります。
- mistake と組んで「〜とまちがえる」を表せない / regard A as B などで使う語で、mistake とは組まない / mistake と組んで「〜とまちがえる」を表す語ではない / mistake と組んで「〜とまちがえる」を表す

r@cr-4 He is by no means a bad person.
> He is a bad person in a way. / *He is not a bad person at all. / He is a bad person by nature. / He has no means to be a good person.
= 彼は決して悪い人ではありません。
~ by no means は not 〜 at all と同じ
! by no means は「決して〜ない」という強い否定です。not 〜 at all と同じ内容になります。
- ある意味で悪い人だとなり、内容が反対になる / 全く悪い人でないという同じ内容になる / 生まれつき悪い人だとなり、内容が反対になる / 良い人になる方法がないとなり、内容がちがう

d@sk-4 A: Is Mr. Hill still in charge of the project? / B: No, ___
> Ms. Ueda charges him. / he is in charge. / Ms. Ueda is on her charge. / *Ms. Ueda has taken over from him.
= A: ヒルさんはまだその企画を担当していますか。 B: いいえ、上田さんが彼から引きつぎました。
~ 担当の交代を take over from で答える
! No と答えたので、ほかの人に変わったことを言います。take over from 人で「人から引きつぐ」です。
- 上田さんが彼に料金を請求するという意味になる / 担当しているとなり、No に合わない / 「担当して」は in charge で、on her charge とは言わない / 担当が変わったことを正しく答えている

w@ch-3 The flight was delayed due ___ the storm. / He dedicated his life ___ helping others.
> for / of / by / *to
= その便は嵐のためにおくれました。 彼は人を助けることに一生をささげました。
~ due to と dedicate A to に共通の1語
! 「〜のために」は due to、「A を〜にささげる」は dedicate A to です。両方に to が入ります。
- due とも dedicate とも組まない / because of の of で、due や dedicate とは組まない / due by は「〜までに」と期限を表し、dedicate とも組まない / 2つの決まった言い方の両方に入る

s@ai-5 The meeting will be over {by} five o’clock.
> She was sitting by the window. / *Please return the book by Friday. / This picture was taken by my uncle. / I go to school by bus.
= 会議は5時までに終わるでしょう。
~ しめ切りの by を見分ける
! 下線の by は「〜までに」という時の終わりを表します。金曜日までに返す、の by が同じ使い方です。
- 「〜のそばに」を表す by / 「〜までに」としめ切りを表す by で、同じ使い方 / 「〜によって」と動作をした人を表す by / 「〜を使って」と交通の手段を表す by
`, 10)
