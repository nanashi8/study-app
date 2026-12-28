// 入試をもとにした文法・語法の問題（3級の16単元）。書き方は build.js。
import { examQuestions } from './build.js'

export const GRAMMAR_EXAM_3 = examQuestions('3', `
# perfect|現在完了
c@ue8-6 Have you ever ___ to a foreign country?
> gone / *been / went / go
= あなたは今までに外国へ行ったことがありますか。
~ 行った経験は been to
! 「行ったことがある」という経験は have been to 〜 で表します。have gone to は「行ってしまって今ここにいない」です。
- 「行ってしまった」の意味で、目の前の相手には使えない / have been to で「行ったことがある」になる / have のうしろは過去分詞なので過去形は使えない / have のうしろは過去分詞なので原形は使えない

c@ke8-1 We have known each other ___ we were in elementary school.
> for / when / *since / from
= 私たちは小学生のときからずっと知り合いです。
~ 始まりの時は since＋文
! うしろの we were in elementary school は始まった時を表します。「〜のときからずっと」は since でつなぎます。
- for のうしろには期間の長さを表す語が来る / 「〜のときに」の意味で、今まで続くことを表せない / 「〜以来ずっと」と始まりの時を表している / from のうしろに主語と動詞は続けられない

u@tg26-2 I haven’t ___ from my cousin since last year.
> listened / *heard / called / talked
= 去年からいとこから連絡がありません。
~ phrasal:〜から連絡があるは hear from
! 「〜から連絡をもらう」は hear from 〜 です。haven’t のあとなので、過去分詞の heard にします。
- 「注意して聞く」の意味で、連絡の意味にならない / hear from で「〜から連絡がある」になる / call from は「〜から電話をかける」の意味になる / talk from という言い方は使わない

o@ue8-3 How long have you been interested in Japanese history?
= あなたはいつから日本の歴史に興味がありますか。
~ How long have you been＋形容詞
! 「どのくらいの間」の How long を先に置き、have you been と疑問文の順にします。そのあと interested in 〜 を続けます。

o@tg25-3 She has just finished cleaning her room.
+ ago
= 彼女はちょうど部屋のそうじを終えたところです。
~ 完了の just の位置
! just は has と過去分詞 finished の間に置きます。finish のうしろは cleaning です。ago は現在完了とは使えません。

r@hk8-3 My brother went to London, and he is still there. => My brother ___ to London.
> has been / *has gone / goes / was gone
= 兄はロンドンへ行って、今もそこにいます。
~ 行って今ここにいないのは has gone to
! 「行って、まだ向こうにいる」は has gone to 〜 で表せます。has been to なら「行ったことがある」という経験になります。
- 「行ったことがある」の意味で、今いることを表せない / 「行ってしまって今はいない」という意味になる / ふだんの習慣を表す文になってしまう / was と gone のこの形では結果を表せない

r@tg25-2 It started raining three hours ago, and it’s still raining. => It ___ rainy for three hours.
> is / was / *has been / had been
= 3時間前に雨が降り始めて、今もまだ降っています。
~ 始まりと今を現在完了1つにまとめる
! 3時間前に始まって今も続いているので、継続の現在完了 has been を使います。for three hours が期間を表します。
- 今だけのことを表し、for と合わない / 過去だけのことで、今も続くことを表せない / 過去から今まで続いていることを表す / 過去のある時までのことで、今とつながらない

d@ue8-4 A: Shall we go to see the new movie? / B: Sorry, ___ How about another one?
> I’ve never seen it. / *I’ve already seen it. / I haven’t seen it yet. / I want to see it.
= A: 新しい映画を見に行きましょうか。 B: ごめんなさい、もう見てしまいました。別の映画はどうですか。
~ 断る理由を現在完了で言う
! Sorry と断り、別の映画をすすめています。もう見たという理由になる I’ve already seen it. が合います。
- 「一度も見たことがない」なら、断る理由にならない / もう見たことが、別の映画をすすめる理由になる / 「まだ見ていない」なら、断る理由にならない / 見たいと言っていて、断る流れに合わない

f@kt7-1 I have never ___ such a beautiful sunset. (see)
> saw / *seen / see / seeing
= こんなに美しい夕日は見たことがありません。
~ have never のうしろの過去分詞
! have のうしろは過去分詞です。間に never が入っても形は変わりません。see の過去分詞 seen を選びます。
- see の過去形なので have のうしろに置けない / have never のうしろに置く正しい過去分詞 / have のうしろに原形は置けない / have のうしろにこのまま ing 形は置けない

c@ue7-6 My uncle ___ to Osaka ten years ago, and he still lives there.
> has moved / *moved / moves / has been moving
= おじは10年前に大阪に引っこし、今もそこに住んでいます。
~ ago があれば現在完了ではなく過去形
! ten years ago は過去の決まった時を表します。この語句があるときは現在完了を使わず、過去形の moved にします。
- 現在完了は、ago のような過去の決まった時といっしょに使えない / 10年前という過去の決まった時に合う過去形 / ふだんの習慣を表す形で、10年前のことに合わない / 今まで続く動作を表す形で、ago とはいっしょに使えない

# perfprog|現在完了進行形
c@ue8-6 He ___ the piano since noon, and he is still playing.
> practices / is practicing / *has been practicing / was practicing
= 彼は正午からずっとピアノを練習していて、まだひいています。
~ 今まで続く動作は have been 〜ing
! since noon と still があり、正午から今まで動作が続いています。続いている動作は has been practicing で表します。
- 習慣を表す現在形で、since noon に合わない / 今の動作だけを表し、since と合わない / 正午から今まで続く動作を表している / 過去だけの動作で、since や今のようすに合わない

c@ke8-1 How long have you ___ for me?
> wait / waited for / *been waiting / be waiting
= どのくらい私を待っているのですか。
~ How long のうしろの have been 〜ing
! How long で、続いている時間をたずねています。have you のうしろを been waiting とすると「ずっと待っている」です。
- have のうしろに原形は置けない / for が2つになってしまう / 今まで待ち続けている時間をたずねる形 / have のうしろは be でなく been にする

u@kn6-2 They have been talking ___ the phone for an hour.
> in / with / *on / at
= 2人は1時間ずっと電話で話しています。
~ setPhrase:電話で話すは talk on the phone
! 「電話で話す」は talk on the phone です。the があるときは by ではなく on を使います。
- 「電話の中で」となり、通話の手段を表せない / 「電話といっしょに」となり、意味が変わる / on the phone で「電話で」という意味になる / 「電話の所で」となり、通話の手段を表せない

o@ue8-3 It has been snowing since yesterday morning.
= 昨日の朝からずっと雪が降っています。
~ It has been＋ing 形＋since
! 天気の It を主語に、has been snowing と続けます。始まった時は since yesterday morning で最後に置きます。

o@tg25-3 What have you been doing since this morning?
+ did
= 今朝からずっと何をしているのですか。
~ What で始まる完了進行形の疑問文
! What のうしろを have you been doing の順にします。since があり今まで続く話なので、did は使いません。

r@ue8-2 I began to study at one o’clock, and I’m still studying. It’s three now. => I have ___ here for two hours.
> studying / *been studying / be studying / been studied
= 私は1時に勉強を始めて、まだ勉強しています。今は3時です。
~ 始めた時と今から期間を出す
! 1時から3時まで2時間続いています。have のうしろを been studying にすると、今まで続く動作を表せます。
- have のうしろに必要な been が足りない / have been＋ing 形で続いている動作になる / have のうしろは be でなく been にする / 「勉強される」という受け身の形になってしまう

r@hk8-3 She came to the station an hour ago and is still looking for her bag. => She has been ___ for her bag for an hour.
> look / looked / *looking / looks
= 彼女は1時間前に駅に来て、まだかばんをさがしています。
~ 今もしている動作を期間つきで言う
! 1時間前からずっとさがし続けています。has been のうしろを looking にして、続いている動作を表します。
- been のうしろに原形は置けない / 「見られた」という受け身の形になり合わない / has been looking で続く動作を表す / been のうしろに s の付いた形は置けない

d@ke8-2 A: Your eyes are red. Are you OK? / B: ___
> I’ll read a book tonight. / I like reading very much. / I read two books last year. / *I’ve been reading since six this morning.
= A: 目が赤いですよ。だいじょうぶですか。 B: 今朝6時からずっと本を読んでいるんです。
~ 今のようすの原因を完了進行形で言う
! 目が赤い原因は、今まで続いていた動作です。朝からずっと読んでいるという完了進行形の文が理由になります。
- これからの予定で、今の目の赤さの理由にならない / 好みの話で、今の目の赤さの理由にならない / 去年の話で、今の目の赤さの理由にならない / 今まで続く動作で、目が赤い理由になる

f@na8-2 The dog has been ___ behind the door since noon. (sit)
> sat / siting / *sitting / sit
= その犬は正午からずっとドアのうしろにすわっています。
~ has been のうしろの ing 形のつづり
! has been のうしろを ing 形にして、今まで続くことを表します。sit は t を重ねて sitting とつづります。
- been のうしろで「すわり続ける」動作を表せない / t を1つしか書いていない誤ったつづり / t を重ねて ing を付けた正しい形 / been のうしろに原形は置けない

d@ue8-4 A: Is Ken still playing the game? / B: Yes. ___ He should stop now.
> He played it yesterday. / He will play it tomorrow. / *He has been playing it for three hours. / He has never played it.
= A: ケンはまだゲームをしているの？ B: うん。3時間ずっとしているよ。もうやめるべきだね。
~ 今も続く動作の長さを for で伝える
! still と Yes. から、ケンは今もゲームをしています。3時間前から今まで続く動作は has been playing 〜 for three hours で表します。
- 昨日のことを言う文で、今もしているという流れに合わない / 明日のことを言う文で、「もうやめるべき」につながらない / 3時間前から今まで続いていることを表し、流れに合う / 「一度もしたことがない」の意味で、Yes. と食いちがう

# passive|受動態
c@ue8-6 This temple ___ about 500 years ago.
> built / is built / *was built / has built
= この寺は約500年前に建てられました。
~ 過去の受動態は was＋過去分詞
! 寺は「建てられる」側で、ago から過去の話です。過去の受動態なので was built とします。
- 寺が何かを建てたという意味になってしまう / 約500年前の話なので現在形は合わない / 過去に「建てられた」ことを表している / 寺が建てたという意味になり、ago とも合わない

c@kn6-3 What language ___ in Brazil?
> does speak / speaks / is speaking / *is spoken
= ブラジルでは何語が話されていますか。
~ 疑問詞が主語の受動態
! 言語は「話される」側なので受動態にします。What language が主語なので、すぐうしろに is spoken を続けます。
- 主語をたずねる文に does は使わない / 言語が何かを話すという意味になってしまう / 言語が話しているという意味になってしまう / 言語が「話される」という受動態になる

u@tg26-2 The old bridge in our town is made ___ stone.
> at / in / by / *of
= 私たちの町の古い橋は石でできています。
~ adjPrep:見て分かる材料は be made of
! 橋を見れば石だと分かります。材料がそのまま見て分かるときは be made of を使います。
- at のうしろには場所や時刻が来て、材料は来ない / be made in のうしろには作られた場所が来る / be made by のうしろには作った人が来る / 見て分かる材料なので of を使う

o@ue8-3 When was this beautiful picture painted?
= この美しい絵はいつかかれたのですか。
~ 疑問詞＋受動態の疑問文
! When を先に置き、was を主語の前に出します。主語 this beautiful picture のうしろに過去分詞 painted を置きます。

o@tg26-3 The letter was written by my grandfather.
+ writing
= その手紙は祖父によって書かれました。
~ was＋過去分詞＋by＋人
! 手紙は「書かれる」側なので was written とします。「祖父によって」は by my grandfather で、writing は使いません。

r@ue8-2 They sell stamps at that store. => Stamps ___ at that store.
> sell / is sold / *are sold / are selling
= あの店では切手を売っています。
~ They の文を受動態に言いかえる
! 切手を主語にすると「売られている」となります。Stamps が複数なので are sold とします。
- 切手が何かを売るという意味になってしまう / Stamps が複数なので is は合わない / 切手が「売られている」という受動態になる / 切手が売っているという意味になってしまう

r@tg25-2 Everyone in the class loves Ms. Hill. => Ms. Hill is ___ everyone in the class.
> loved / loving by / *loved by / loved to
= クラスのみんながヒル先生を大好きです。
~ 能動態を by のある受動態に言いかえる
! ヒル先生を主語にすると「みんなに愛されている」です。is loved のうしろに by を置いて、だれにかを表す loved by の形にします。
- だれに愛されているかを表す by が足りない / ing 形では「愛される」を表せない / 「みんなに愛されている」という受動態になる / 「〜によって」を表すのは to ではなく by

d@mi7-1 A: This castle is so beautiful. ___ / B: In 1609.
> Who built it? / How old are you now? / *When was it built? / Where is it?
= A: このお城はとても美しいですね。いつ建てられたのですか。 B: 1609年です。
~ 答えの年から受動態の質問を選ぶ
! 答えが In 1609 と年なので、時をたずねています。城が「建てられた」時を聞く When was it built? が合います。
- 建てた人の質問で、年の答えに合わない / 相手の年れいの質問で、話に合わない / 建てられた時をたずねていて、年の答えに合う / 場所の質問で、年の答えに合わない

f@kt7-1 The window was ___ by the strong wind last night. (break)
> broke / breaking / *broken / break
= 窓は昨夜の強い風でこわされました。
~ break の過去分詞
! 窓は「こわされた」ので was＋過去分詞にします。break は break – broke – broken と変わるので broken です。
- broke は過去形なので was のうしろに置けない / 窓が何かをこわしている意味になってしまう / was のうしろで「こわされた」を表す過去分詞 / was のうしろに原形は置けない

f@na8-2 A new bridge will be ___ over this river next year. (build)
> build / building / builds / *built
= 来年、この川に新しい橋がかけられます。
~ 未来の受動態は will be＋過去分詞
! 橋は「建てられる」側で、next year から未来の話です。未来の受動態は will be＋過去分詞なので、build を built にします。
- be のうしろに動詞の原形は続けられない / 橋が何かを建てるという意味になってしまう / be のうしろに3単現の形は続けられない / will be のうしろで「建てられる」を表す過去分詞

# patterns|文型(SVOO/SVOC)
c@kn6-3 This song always ___ me happy.
> gives / becomes / *makes / takes
= この歌はいつも私を幸せな気持ちにしてくれます。
~ make＋人＋形容詞
! me happy は「私が幸せな状態だ」という関係です。「AをBの状態にする」は make A B で、主語が This song なので makes とします。
- give のうしろは「人＋物」で、形容詞は続かない / 「〜になる」の意味で、me を続けられない / make A B で「AをBの状態にする」になる / take A B では「AをBにする」を表せない

c@ue8-6 My aunt sent ___ last week.
> a birthday card me / to me a birthday card / me to a birthday card / *me a birthday card
= おばは先週、私に誕生日カードを送ってくれました。
~ 人＋物の順は to なし
! send のうしろは「人＋物」か「物＋to＋人」の順です。me a birthday card なら to は要りません。
- 「物＋人」の順では to が必要になる / to me は物のうしろに置く必要がある / カードの前に to を置くと意味が通らない / 「人＋物」の正しい順番になっている

u@tg26-2 Would you ___ me a favor?
> make / *do / give up / take
= お願いを聞いていただけますか。
~ verbNoun:願いを聞くは do 人 a favor
! 「人の願いを聞く」は do 人 a favor と言います。Would you do me a favor? はていねいな頼み方です。
- make 人 a favor という言い方は使わない / do 人 a favor で「願いを聞く」になる / 「あきらめる」の意味で、内容に合わない / take 人 a favor という言い方は使わない

o@ue8-3 We [call our white cat Yuki because she] looks like snow.
= 雪のように見えるので、私たちは白いネコをユキと呼んでいます。
~ call A B の順
! 「AをBと呼ぶ」は call A B の順です。our white cat を先に、名前の Yuki をうしろに置き、理由を because で続けます。

o@tg25-3 Please keep the door open for him.
+ opening
= 彼のためにドアを開けておいてください。
~ keep＋物＋形容詞
! 「物を〜のままにする」は keep＋物＋形容詞です。open は「開いている」という形容詞なので、opening は使いません。

r@hk8-3 My father bought me a new bike. => My father bought a new bike ___ me.
> to / *for / of / at
= 父は私に新しい自転車を買ってくれました。
~ buy は for で言いかえる
! SVOO を「物＋前置詞＋人」にするとき、buy や make は for を使います。give や show などは to を使います。
- give や send などに使い、buy には使わない / 「人のために買う」ので buy には for を使う / 持ち主を表す語で、買う相手を表せない / 場所や時刻に使う語で、相手を表せない

r@tg25-2 When I heard the news, I became sad. => The news ___ me sad.
> gave / became / *made / did
= その知らせを聞いて、私は悲しくなりました。
~ 気持ちの原因を主語にして make で言いかえる
! 知らせが原因で悲しくなりました。原因を主語にすると「知らせが私を悲しくさせた」となり、made me sad と言えます。
- give のうしろは「人＋物」で、形容詞は続かない / 「知らせが私になった」となり意味が通らない / 「知らせが私を悲しくさせた」という意味になる / do me sad という言い方は使わない

d@ue8-4 A: Hello. My name is Robert Smith. / B: Nice to meet you, Robert. / A: ___ Everyone does.
> *Please call me Bob. / I’ll call you tonight. / Please give me a call. / I call him Bob.
= A: こんにちは。ロバート・スミスです。 B: はじめまして、ロバート。 A: ボブと呼んでください。みんなそう呼びます。
~ call A B と電話の call を区別する
! Everyone does. は「みんなそう呼ぶ」という意味です。呼び方を伝える Please call me Bob. が合います。
- 呼び方を伝えていて、うしろの文につながる / 電話をかける意味の call で、呼び方の話ではない / 電話をしてほしいという意味で、話に合わない / 別の人の呼び方で、自分の名前の話に合わない

f@na8-2 My uncle ___ me an interesting story when I visited him. (tell)
> telled / tells / telling / *told
= 訪ねたとき、おじはおもしろい話をしてくれました。
~ tell＋人＋物の過去形
! when I visited him から過去の話です。tell の過去形は told で、うしろに「人＋物」を続けます。
- tell に ed を付けた形は使われない / 訪ねたときの話なので現在形は合わない / be動詞がないので文の動詞にならない / tell の過去形で、訪ねた時と合う

r@ue7-2 My grandmother gave an old watch to me. => My grandmother gave ___.
> to me an old watch / an old watch me / *me an old watch / me to an old watch
= 祖母は私に古いうで時計をくれました。
~ give＋物＋to＋人を give＋人＋物に
! give のうしろは「物＋to＋人」か「人＋物」です。人を先に置くときは to を付けず、me an old watch とします。
- 人を先に置くときは to を付けない / 物を先に置くなら、人の前に to が必要になる / 「人＋物」の順で、to を付けない正しい形 / to は物の前ではなく、うしろに置いた人の前に付ける

# inf2|不定詞応用
c@ue8-6 It is important ___ us to protect nature.
> of / to / with / *for
= 私たちが自然を守ることは大切です。
~ It is 〜 for 人 to
! to protect nature をするのは「私たち」です。It is＋形容詞のうしろで、だれがするかを for＋人で表します。
- 人の性格を表す形容詞のうしろで使う / to は動詞の原形の前に置く / 「だれが」するのかを表せない / for 人 to で「人が〜すること」になる

c@kn6-3 My mother told me ___ too much TV.
> don’t watch / to not watching / *not to watch / not watch
= 母は私にテレビを見すぎないように言いました。
~ 「〜しないように言う」は not to
! tell＋人＋to で「〜するように言う」です。「〜しないように」は to の前に not を置いて not to watch とします。
- told me のうしろに命令文はそのまま続けられない / not の位置がちがい、to のうしろも原形にする / to の前に not を置いた正しい形 / 原形の watch につなぐ to が足りない

u@ue8-6 My teacher ___ me to read this book.
> said / *advised / made / spoke
= 先生は私にこの本を読むように助言しました。
~ verbForm:〜するよう助言するは advise 人 to
! うしろが「人＋to＋原形」なので、この形を作れる advised を選びます。said や spoke は人をすぐうしろに置けません。
- say のうしろに人をすぐ置くことはできない / advise 人 to で「〜するよう助言する」になる / make 人のうしろは to のない原形になる / speak のうしろに人をすぐ置くことはできない

o@ue8-3 I want you to come to my concert.
= 私はあなたにコンサートに来てほしいです。
~ want＋人＋to
! 「人に〜してほしい」は want＋人＋to＋原形です。you を want と to come の間に置きます。

o@tg25-3 This suitcase is too heavy to carry upstairs.
+ enough
= このスーツケースは重すぎて上の階へ運べません。
~ too 〜 to の並び
! 「重すぎて運べない」は too heavy to carry で、upstairs を続けます。enough は「十分〜」の意味で、反対の内容になるので使いません。

r@ue8-2 I can’t play the violin well. => It is ___ for me to play the violin well.
> easy / *difficult / important / possible
= 私はバイオリンを上手にひけません。
~ can’t を It is difficult for 人 to に言いかえる
! 「上手にひけない」は「上手にひくことは私には難しい」と言いかえられます。難しいを表す difficult を選びます。
- 「簡単だ」となり、反対の意味になる / 「私には難しい」となり、できないことを表す / 「大切だ」となり、できないことを表せない / 「できる」となり、反対の意味になる

r@tg25-2 The nurse said to us, “Be quiet.” => The nurse told us ___ quiet.
> be / being / that be / *to be
= 看護師は私たちに「静かにしなさい」と言いました。
~ 命令文を tell 人 to に言いかえる
! 人への命令は tell＋人＋to＋原形で伝えられます。Be quiet. の be を残して to be quiet とします。
- told us のうしろに原形はそのまま置けない / told us のうしろに ing 形は置けない / that のうしろには主語が必要になる / tell 人 to で命令の内容を伝えている

d@ue8-4 A: Do you need any help? / B: Yes. ___
> I want to help you. / *Could you ask Ken to come here? / I don’t want you to help me today. / It was easy to do.
= A: 手伝いが必要ですか。 B: はい。ケンにここへ来るよう頼んでくれませんか。
~ ask＋人＋to でお願いを伝える
! Yes と答えているので、続けて頼みごとを言います。ask Ken to come で「ケンに来るよう頼む」となります。
- 自分が手伝うという話で、Yes に合わない / 頼みごとをしていて、Yes にうまくつながる / 手伝ってほしくない意味で、Yes に合わない / もう終わった話で、Yes に合わない

f@na8-2 He was kind enough ___ me the way to the station. (show)
> show / showing / *to show / showed
= 彼は親切にも駅への道を教えてくれました。
~ enough のうしろは to＋原形
! 「〜するほど十分に…」は 形容詞＋enough to＋原形です。enough のうしろなので show を to show にします。
- enough のうしろに原形はそのまま置けない / enough のうしろに ing 形は続かない / enough to で「〜するほど」という意味になる / 文の動詞は was なので、過去形は続かない

f@kt7-1 It is difficult for young children ___ still for a long time. (sit)
> sit / *to sit / sat / sits
= 小さな子どもが長い間じっとすわっているのは難しいです。
~ It is 〜 for 人のうしろは to＋原形
! It は to 以下を受けています。It is＋形容詞＋for＋人のうしろは to＋原形なので、sit を to sit にします。
- for 人のうしろに、to のない原形は続けられない / for 人 to で「人が〜すること」になる / 文の動詞 is がもうあるので、過去形は続けられない / 文の動詞 is がもうあるので、現在形は続けられない

# bareinf|原形不定詞
c@kn6-3 Please let me ___ your idea.
> to know / known / knowing / *know
= あなたの考えを知らせてください。
~ let＋人のうしろは原形
! let＋人＋原形で「人に〜させる」です。let me のうしろに to は付けず、know を置きます。
- let 人のうしろに to は付けない / let 人のうしろに過去分詞は置けない / let 人のうしろに ing 形は置けない / let 人のうしろなので原形にする

c@ue8-6 The story made everyone in the room ___.
> to cry / *cry / crying / cried
= その話は部屋にいた全員を泣かせました。
~ make の目的語が長いとき
! made のうしろの everyone in the room が目的語です。make＋人＋原形なので、離れていても cry とします。
- make 人のうしろに to は付けない / make 人のうしろなので原形にする / make 人のうしろに ing 形は置けない / make 人のうしろに過去形は置けない

u@tg26-2 My brother often helps me ___ my science report.
> for / *with / at / to
= 兄はよく理科のレポートを手伝ってくれます。
~ phrasal:人の〜を手伝うは help 人 with
! 「人の〜を手伝う」は help＋人＋with＋物です。うしろが my science report という名詞なので with を使います。
- help のうしろの「物」を for では表せない / help 人 with 物で「人の〜を手伝う」になる / help のうしろの「物」を at では表せない / to のうしろには動詞の原形が必要になる

o@ue8-3 My sister helped me wash the dishes after dinner.
= 夕食のあと、姉は私が皿を洗うのを手伝ってくれました。
~ 皿を洗うのを手伝うは help＋人＋wash
! 「人が〜するのを手伝う」は help＋人＋原形です。helped me のうしろに wash the dishes を続けます。

o@kn6-4 Let me show you my new camera.
+ to
= 私の新しいカメラを見せましょう。
~ Let me＋原形＋人＋物
! Let me のうしろは to のない原形 show です。そのあとを「人」you、「物」my new camera の順にします。

r@tg25-2 I cried when I read the letter. => The letter made me ___.
> cried / to cry / *cry / crying
= 私はその手紙を読んで泣きました。
~ 原因を主語にした make 人 原形に言いかえる
! 手紙が原因で泣いたので「手紙が私を泣かせた」と言えます。make＋人のうしろなので原形の cry です。
- made me のうしろに過去形は置けない / made me のうしろに to は付けない / made me のうしろなので原形にする / made me のうしろに ing 形は置けない

r@hk8-3 My parents allowed me to go to the festival. => My parents ___ me go to the festival.
> told / wanted / *let / asked
= 両親は私が祭りに行くことを許してくれました。
~ allow 人 to を let 人 原形に言いかえる
! うしろが me go と原形なので、to を使わない let を選びます。let は「〜することを許す」という意味です。
- tell 人のうしろには to＋原形が必要になる / want 人のうしろには to＋原形が必要になる / let 人＋原形で「〜するのを許す」になる / ask 人のうしろには to＋原形が必要になる

d@ue8-4 A: This box is too heavy for me. / B: ___
> Let me go home. / *Let me help you carry it. / It made me tired. / Please help me.
= A: この箱は私には重すぎます。 B: 運ぶのを手伝いましょう。
~ Let me で手伝いを申し出る
! 重すぎて困っている相手への返事です。Let me help you carry it. は「運ぶのを手伝わせて」という申し出になります。
- 家に帰らせてという意味で、場面に合わない / 重い箱を運ぶ手伝いを申し出ている / 自分がつかれた話で、相手への返事にならない / 自分が助けを頼んでいて、場面に合わない

f@na8-2 What made you ___ to learn Japanese? (decide)
> decided / to decide / *decide / deciding
= どうして日本語を学ぼうと決めたのですか。
~ What made you＋原形で理由をたずねる
! What made you 〜? は「何があなたに〜させたか」で、理由をたずねる言い方です。you のうしろは原形の decide です。
- made you のうしろに過去形は置けない / made you のうしろに to は付けない / made you のうしろなので原形のまま使う / made you のうしろに ing 形は置けない

c@hk8-1 My mother ___ my brother clean his room before he went out.
> told / wanted / *made / asked
= 母は弟に、出かける前に部屋をそうじさせました。
~ 人＋原形が続くのは make
! my brother のうしろが、to のない原形の clean です。〈動詞＋人＋原形〉で「人に〜させる」となるのは、この中では made だけです。
- tell は人のうしろに to＋原形が必要になる / want は人のうしろに to＋原形が必要になる / make＋人＋原形で「人に〜させる」になる / ask は人のうしろに to＋原形が必要になる

# verbforms|動詞と不定詞・動名詞
c@ke8-1 We enjoyed ___ about our future.
> to talk / talk / *talking / talked
= 私たちは将来について楽しく話しました。
~ enjoy は動名詞だけをとる
! enjoy のうしろに動詞を置くときは ing 形だけを使います。to talk にはできないので talking を選びます。
- enjoy は to＋原形を目的語にしない / enjoyed のうしろに原形は置けない / enjoy の目的語になる ing 形 / 過去形の動詞を2つ並べることはできない

c@ue8-6 Don’t forget ___ off the light when you leave.
> turning / turn / *to turn / turned
= 出るときに明かりを消すのを忘れないで。
~ これからすることは forget to
! 出るときにこれからすることなので forget のうしろは to turn です。forget 〜ing は「〜したことを忘れる」になります。
- 「消したことを忘れるな」の意味で、これからの話に合わない / forget のうしろに原形はそのまま置けない / 「忘れずに〜する」という、これからの動作を表す / forget のうしろに過去形は置けない

u@tg26-2 I’m looking forward to ___ you next week.
> see / *seeing / saw / seen
= 来週あなたに会えるのを楽しみにしています。
~ verbForm:会うのを楽しみにするは look forward to seeing
! look forward to の to は前置詞です。うしろに動詞を置くときは原形ではなく seeing にします。
- to が前置詞なので、原形は置けない / 前置詞 to のうしろなので ing 形にする / 前置詞 to のうしろに過去形は置けない / 前置詞 to のうしろに過去分詞は置けない

o@ue8-3 He decided to study science at university.
= 彼は大学で科学を勉強することに決めました。
~ decide to＋原形
! decide のうしろは to＋原形だけです。decided to study のまとまりを作り、science、at university と続けます。

o@tg25-3 She gave up trying to open the box.
+ stop
= 彼女はその箱を開けようとするのをやめました。
~ give up 〜ing と try to
! 「あきらめる」の give up のうしろは trying です。「開けようとする」は try to open なので、stop は使いません。

r@hk8-3 When I hear this song, I think of my hometown. => I can’t hear this song without ___ of my hometown.
> think / to think / *thinking / thought
= この歌を聞くと、故郷を思い出します。
~ 「聞くと必ず〜する」を without 〜ing に言いかえる
! 「思い出さずに聞くことはできない」と言いかえます。without は前置詞なので、うしろは thinking にします。
- 前置詞 without のうしろに原形は置けない / 前置詞 without のうしろに to＋原形は置けない / 前置詞のうしろなので ing 形にする / 前置詞 without のうしろに過去形は置けない

r@tg25-2 Let’s go swimming this weekend. => How about ___ swimming this weekend?
> go / to go / *going / we go to
= 今週末泳ぎに行きましょう。
~ Let’s を How about 〜ing に言いかえる
! さそう言い方の Let’s 〜 は How about 〜ing? と言いかえられます。about のうしろなので going とします。
- How about のうしろに原形は置かない / How about のうしろに to＋原形は置けない / How about 〜ing でさそう言い方になる / to のうしろに swimming を続けても「泳ぎに行く」にならない

d@ke8-2 A: Did you bring the book? / B: Oh, no! ___
> I remembered to bring it. / I really enjoyed reading it. / *I forgot to bring it. / I hope to bring it.
= A: 本を持ってきましたか。 B: しまった。持ってくるのを忘れました。
~ forget to で「し忘れた」を言う
! Oh, no! と言っているので、持ってきていません。「〜し忘れる」は forget to 〜 で表します。
- 忘れずに持ってきたという意味で、Oh, no! に合わない / 読んだ感想で、持ってきたかの答えにならない / 持ってくるのを忘れたと答えていて合う / これから持ってくる希望で、質問の答えにならない

f@kt7-1 I remember ___ this movie when I was ten. (watch)
> watch / to watch / watched / *watching
= 10歳のときにこの映画を見たことを覚えています。
~ したことを覚えているは remember 〜ing
! when I was ten から、もう見た映画だと分かります。「〜したことを覚えている」は remember 〜ing なので watching です。
- remember のうしろに原形はそのまま置けない / 「忘れずに見る」の意味で、過去の話に合わない / remember のうしろに過去形は置けない / もうしたことを「覚えている」という意味になる

d@tg25-4 A: Where do you want to go this summer? / B: ___ I want to see the old churches there.
> I enjoyed visiting Italy. / *I’d like to visit Italy. / I finished visiting Italy. / I stopped visiting Italy.
= A: この夏はどこへ行きたい？ B: イタリアを訪れたいな。そこの古い教会を見たいんだ。
~ したいことを答える would like to
! 「どこへ行きたいか」と聞かれているので、したいことを答えます。I’d like to＋原形で「〜したい」となり、I’d like to visit Italy. が合います。
- 「訪れて楽しかった」と、終わったことを言う文になる / would like to＋原形で「〜したい」と答えている / 「訪れ終えた」の意味で、これからの希望の答えにならない / 「訪れるのをやめた」の意味で、うしろの希望と食いちがう

# indirect|間接疑問
c@ue8-6 I don’t know what time ___.
> does the shop open / opens the shop / *the shop opens / the shop does open
= その店が何時に開くのか知りません。
~ 疑問詞のうしろは主語＋動詞
! 文の中に入った疑問文は、うしろを〈主語＋動詞〉の順にします。does は使わず、the shop opens とします。
- ふつうの疑問文の順のままになっている / 動詞が主語より前に来てしまっている / 主語＋動詞の順で、does も使わない / 間接疑問では does を使わず opens とする

c@ke8-1 Do you remember where we ___ first?
> meet did / did meet / were met / *met
= 私たちが最初にどこで会ったか覚えていますか。
~ did を使わず動詞を過去形にする
! Where did we meet? を文の中に入れると did が消え、動詞が過去形になります。where we met first が正しい形です。
- did は主語のうしろに置くこともできない / 強める必要のない文なので did は使わない / 「会われた」という受け身の形になり合わない / did の代わりに動詞を過去形にしている

u@kn6-2 I wonder what’s ___ with him. He looks sad.
> bad / *wrong / ill / matter
= 彼はどうしたのでしょう。悲しそうです。
~ setPhrase:どうしたのかは what’s wrong with
! What’s wrong with 〜? は「〜はどうしたのか」です。what が主語なので、文の中に入れても順番は変わりません。
- what’s bad with という言い方は使わない / what’s wrong with で「どうしたのか」になる / 「病気の」の意味で、what’s とは続かない / 名詞の matter を使うなら前に the が必要になる

o@ue8-3 Please tell me how old this temple is.
= この寺がどのくらい古いか教えてください。
~ how old のまとまりを先に置く
! how old は1つのまとまりとして先に置きます。そのうしろを this temple is と〈主語＋動詞〉の順にします。

o@tg25-3 I want to [know how long he will stay] here.
+ does
= 彼がどのくらいここにいるつもりか知りたいです。
~ how long＋主語＋will＋動詞
! how long のうしろは he will stay と〈主語＋助動詞＋動詞〉の順にします。文の中の疑問文なので does は使いません。

r@ue8-2 I don’t know her birthday. => I don’t know ___.
> when was she born / *when she was born / when she born / where she was born
= 私は彼女の誕生日を知りません。
~ 名詞を間接疑問に言いかえる
! 「誕生日」は「彼女がいつ生まれたか」と言いかえられます。when she was born と〈主語＋動詞〉の順にします。
- ふつうの疑問文の順のままになっている / 「いつ生まれたか」を正しい順で表している / be born に必要な was が足りない / 「どこで」生まれたかの意味になってしまう

r@hk8-3 Do you know the way to use this machine? => Do you know how ___ use this machine?
> should / do we / *we should / we to
= この機械の使い方を知っていますか。
~ 「使い方」を how＋主語＋動詞に言いかえる
! 「使い方」は「どのように使えばよいか」と言いかえられます。how のうしろを we should use の順にします。
- うしろの should に対する主語が足りない / 疑問文の順のままになっている / how＋主語＋should で「どう使えばよいか」になる / 主語のうしろに to＋原形は続けられない

d@mi7-1 A: ___ / B: Sure. It’s half past two.
> What time do you get up? / *Could you tell me what time it is? / Do you know when he came? / Is it time to go home?
= A: 何時か教えていただけますか。 B: いいですよ。2時半です。
~ Could you tell me＋間接疑問
! 答えは今の時刻です。Could you tell me のうしろに what time it is と〈主語＋動詞〉の順で続けたていねいな質問が合います。
- 起きる時刻の質問で、Sure. という返事に合わない / ていねいに今の時刻をたずね、答えにも合う / 彼が来た時の質問で、今の時刻の答えに合わない / 帰る時間かの質問で、Sure. のあとと合わない

f@na8-2 I asked her what she ___ for dinner the day before. (eat)
> eats / eat / eating / *ate
= 私は彼女に、前の日の夕食に何を食べたかたずねました。
~ 間接疑問の中の時をそろえる
! the day before「前の日」のことなので過去の形にします。did を使わず、eat を ate に変えて主語のうしろに置きます。
- 前の日の話なので現在形は合わない / 主語が she で、前の日の話なので合わない / be動詞がないので文の動詞にならない / 前の日のことを過去形で表している

r@tg25-2 Why did he leave so early yesterday? Can you tell me? => Can you tell me ___ so early yesterday?
> why did he leave / why he leaves / why left he / *why he left
= 彼が昨日なぜそんなに早く帰ったのか教えてくれますか。
~ why の疑問文を文の中に入れる
! 文の中に入った疑問文は〈疑問詞＋主語＋動詞〉の順です。did を使わないので、leave を過去形にして why he left とします。
- ふつうの疑問文の順のままで、did が残っている / 昨日のことなので、現在形の leaves は合わない / 動詞が主語より前に来てしまっている / 疑問詞＋主語＋動詞の順で、時も過去になっている

# relative|関係代名詞
c@ue8-6 The man ___ is talking with my father is a famous writer.
> which / whose / *who / he
= 父と話している男の人は有名な作家です。
~ 人を説明する主格の who
! 先行詞は人で、うしろの is talking の主語が足りません。人を受けて主語の働きをする who を選びます。
- 物や動物を受ける語で、人には使わない / うしろに持ち物を表す名詞が必要になる / 人を受けて、is talking の主語になる / 2つの文をつなぐ働きがない

c@kn6-3 This is the watch ___ my grandfather gave me.
> who / *which / it / whose
= これは祖父が私にくれたうで時計です。
~ 物を説明する目的格の which
! 先行詞 the watch は物で、うしろの gave me に「何を」が足りません。物を受けて目的語の働きをする which が合います。
- 人を受ける語で、the watch には使わない / 物を受けて、gave の目的語になる / 2つの文をつなぐ働きがない / うしろに持ち物を表す名詞が必要になる

u@tg26-2 This is the book that I told you ___.
> *about / to / for / at
= これが、私があなたに話した本です。
~ phrasal:人に〜のことを話すは tell 人 about
! もとの文は I told you about the book です。the book が前に出ても、about は動詞のうしろに残します。
- tell 人 about 〜 の about が最後に残る / tell 人 to のうしろには動詞の原形が来る / 「〜のために」の意味で、話の内容を表せない / 場所や時刻に使う語で、話の内容を表せない

o@tg25-3 These are the pictures my uncle took in Kyoto.
+ who
= これらはおじが京都でとった写真です。
~ 目的格の関係代名詞を省いた文
! the pictures のすぐうしろに my uncle took と〈主語＋動詞〉を続けます。写真は物で、who は使いません。

o@ue8-3 The bus [that goes to the airport leaves at] ten.
= 空港へ行くバスは10時に出ます。
~ 主語を関係代名詞で説明する文
! 主語は「空港へ行くバス」です。The bus that goes to the airport とまとめてから、文の動詞 leaves を置きます。

r@ue8-2 I have a friend. She can speak four languages. => I have a friend ___ speak four languages.
> which can / she can / *who can / whose
= 私には4つの言語を話せる友だちがいます。
~ 2つの文を who で1つにする
! 2文目の She は a friend のことです。She を who に変えて、a friend のすぐうしろにつなぎます。who can とします。
- 人を受けるときに which は使わない / 2つの文をつなぐ働きがない / She の代わりに who を使って文をつないでいる / うしろに持ち物を表す名詞が必要になる

r@hk8-3 Look at the boy swimming in the river. => Look at the boy ___ in the river.
> who swimming / which is swimming / who are swimming / *who is swimming
= 川で泳いでいる男の子を見て。
~ 分詞の説明を関係代名詞に言いかえる
! 「泳いでいる男の子」を who で説明します。先行詞 the boy は1人なので who is swimming です。
- 進行形に必要な is が足りない / 人を受けるときに which は使わない / the boy は1人なので are は合わない / 人を受けて、数も時も合っている

d@ke8-2 A: Which is your sister in this picture? / B: ___
> She is my sister. / *The girl who is wearing glasses. / I took this picture. / She likes pictures.
= A: この写真で、あなたの妹はどれですか。 B: めがねをかけている女の子です。
~ 人を見分ける説明を who で付ける
! どの人かをたずねられています。who is wearing glasses と特徴を付けると、どの女の子かが分かります。
- どの人が妹なのかを見分けられない / めがねをかけている子だと、特徴で答えている / 写真をとった人の話で、質問の答えにならない / 好きなものの話で、質問の答えにならない

f@na8-2 The people who ___ in this building are very friendly. (work)
> works / *work / working / is working
= この建物で働く人たちはとても親しみやすいです。
~ who のうしろの動詞は先行詞に合わせる
! who の前の先行詞は The people で複数です。who のうしろの動詞もこれに合わせ、s を付けず work とします。
- 先行詞 The people が複数なので s は付けない / 先行詞が複数なので s のない形になる / be動詞がないので who のうしろの動詞にならない / 先行詞が複数なので is は合わない

c@hk8-1 The letter ___ arrived this morning was from my friend in Australia.
> who / it / whose / *which
= 今朝届いた手紙は、オーストラリアにいる友だちからでした。
~ 物を説明する主格の which
! 先行詞 The letter は物で、うしろの arrived の主語が足りません。物を受けて主語の働きをする which を選びます。
- 人を受ける語で、手紙のような物には使わない / 2つの文をつなぐ働きがない / うしろに持ち物を表す名詞が必要になる / 物を受けて、arrived の主語になる

# participle|分詞
c@ue8-6 The language ___ in that country is Spanish.
> speaking / speaks / *spoken / spoke
= その国で話されている言語はスペイン語です。
~ 「〜される」なら過去分詞で説明
! 言語は「話される」側なので過去分詞 spoken で説明します。文の動詞はうしろの is なので、spoke は入りません。
- 言語が「話している」という意味になってしまう / 文の動詞 is があるので現在形は続けられない / 「話される言語」とうしろから説明している / 文の動詞 is があるので過去形は続けられない

c@ke8-1 Look at the ___ snow on the mountain. It’s beautiful.
> shine / *shining / shone / shines
= 山の上のかがやく雪を見て。美しいですね。
~ 1語なら名詞の前に置く現在分詞
! 雪が「かがやいている」ので現在分詞 shining を使います。1語だけの分詞は名詞の前に置きます。
- 動詞の原形を名詞の前に置くことはできない / 「かがやいている」と雪を説明している / 雪が「かがやかされた」となり合わない / 動詞の現在形を名詞の前に置くことはできない

u@tg26-2 I was ___ to hear that he won first prize.
> surprising / surprise / surprises / *surprised
= 彼が1位をとったと聞いて、私はおどろきました。
~ confusable:人がおどろいているは surprised
! 人が「おどろいた」気持ちのときは surprised です。surprising は「人をおどろかせるような」物事に使います。
- 自分が人をおどろかせる側になってしまう / was のうしろで人の気持ちを表せない / was のうしろに動詞の現在形は置けない / おどろいた人の気持ちを表している

o@ue8-3 The boy carrying a big box is my cousin.
= 大きな箱を運んでいる男の子は私のいとこです。
~ 名詞のうしろに置く現在分詞のまとまり
! 「大きな箱を運んでいる男の子」は The boy carrying a big box です。このまとまりを主語にして is my cousin と続けます。

o@tg25-3 I received an e-mail written in English.
+ writing
= 私は英語で書かれたメールを受け取りました。
~ 名詞のうしろに置く過去分詞のまとまり
! メールは「書かれた」ものなので written を使います。an e-mail のうしろに written in English を続け、writing は使いません。

r@ue8-2 This is a picture which was painted by Picasso. => This is a picture ___ by Picasso.
> painting / *painted / paints / to paint
= これはピカソによってかかれた絵です。
~ which was を省いて過去分詞で説明する
! which was painted の which was を省くと painted by Picasso が残ります。過去分詞だけで名詞を説明できます。
- 絵が「かいている」側になってしまう / 「かかれた絵」と短い形で説明している / 名詞のうしろに動詞の現在形は続けられない / 「かくための絵」となり、by と合わない

r@hk8-3 Who is that boy? He is standing by the gate. => Who is the boy ___ by the gate?
> stands / stood / is standing / *standing
= 門のそばに立っているあの男の子はだれですか。
~ 進行形の文を現在分詞の説明に変える
! 2文目の「立っている」を the boy の説明にします。文の動詞 is はもうあるので、standing だけを続けます。
- 名詞のうしろに動詞の現在形は続けられない / 文の動詞 is があるので過去形は続けられない / is が重なり、つなぐ語も足りない / 「立っている男の子」とうしろから説明している

d@mi7-1 A: Do you know the man ___ with our teacher? / B: Yes. He’s the new English teacher.
> talks / *talking / talked / is talking
= A: 先生と話しているあの男の人を知っていますか。 B: はい。新しい英語の先生です。
~ 会話の中で人を分詞で説明する
! 文の動詞は know です。「話している」男の人と説明するので、現在分詞の talking を the man のうしろに置きます。
- 名詞のうしろに動詞の現在形は続けられない / 「話している人」とうしろから説明している / 男の人が「話された」となり合わない / つなぐ語がないので is は続けられない

f@kt7-1 My sister ___ in Paris often sends me pictures. (live)
> lives / lived / *living / live
= パリに住んでいる姉はよく写真を送ってくれます。
~ 文の動詞と説明の動詞を見分ける
! 文の動詞はうしろの sends です。live は姉を説明する部分なので、現在分詞の living に変えます。
- 文の動詞 sends と動詞が2つ並んでしまう / 姉が「住まれた」となり、説明にならない / 「住んでいる姉」とうしろから説明している / 名詞のうしろに原形は続けられない

f@na8-2 There were a lot of people ___ for the singer in front of the hotel. (wait)
> waited / wait / *waiting / waits
= ホテルの前には、その歌手を待っている人がたくさんいました。
~ 「〜している人」は現在分詞で説明
! 人々は「待っている」側なので、wait を waiting にします。people waiting for 〜 で「〜を待っている人々」です。
- 文の動詞 were がもうあるので、過去形は続けられない / 文の動詞 were がもうあるので、原形は続けられない / 「待っている人々」と、うしろから名詞を説明する / 文の動詞 were がもうあるので、現在形は続けられない

# comparison|比較応用
c@ue8-6 Mt. Fuji is higher than ___ mountain in Japan.
> all other / many other / *any other / other
= 富士山は日本のほかのどの山よりも高いです。
~ 比較級＋than any other＋単数名詞
! 富士山も日本の山なので、自分以外の山と比べる any other を使います。うしろの mountain は単数形です。
- うしろの名詞が複数形なら使える形 / うしろの名詞が複数形なら使える形で、「どの山よりも」にもならない / 「ほかのどの〜よりも」で、うしろは単数形になる / 1語だけで単数名詞の前には置けない

c@ke8-1 This is one of ___ in this city.
> the oldest temple / *the oldest temples / older temples / oldest temple
= これはこの市で最も古い寺の1つです。
~ one of the＋最上級＋複数名詞
! 「最も〜なものの1つ」は one of the＋最上級＋複数名詞です。いくつかの中の1つなので the oldest temples とします。
- one of のうしろなので複数形にする必要がある / the＋最上級＋複数名詞の正しい形 / 比較級なので「最も」を表せない / the が足りず、名詞も複数形にする必要がある

u@tg26-2 My hair is the same color ___ my mother’s.
> like / to / *as / with
= 私のかみは母のかみと同じ色です。
~ setPhrase:〜と同じ…は the same 〜 as
! 「〜と同じ…」は the same … as 〜 です。日本語の「〜と」につられて with を使わないようにします。
- the same と組み合わせて「〜と同じ」は表せない / 「〜へ」の意味で、同じことを表せない / the same … as で「〜と同じ…」になる / 日本語の「〜と」につられた形で使わない

o@ue8-3 This tower [is three times as tall as] our school.
= この塔は私たちの学校の3倍の高さです。
~ 〜 times as 〜 as の語順
! 倍数は as 〜 as のすぐ前に置きます。three times as tall as の順で「3倍の高さ」を表します。

o@tg25-3 Nothing is more important than your health.
+ most
= 健康より大切なものはありません。
~ Nothing＋比較級で最上級の意味
! Nothing is のうしろに比較級 more important を置き、than your health と続けます。than があるので most は使いません。

r@tg25-2 Ken is the tallest student in our class. => Ken is taller than any ___ in our class.
> other / *other student / other students are / others
= ケンは私たちのクラスでいちばん背が高い生徒です。
~ 最上級を比較級＋any other に言いかえる
! 「いちばん高い」は「ほかのどの生徒よりも高い」と同じです。any other student と単数形で言います。
- うしろに単数の名詞がなく、だれと比べるのか決まらない / 「ほかのどの生徒よりも」という意味になる / 文の終わりに余分な動詞が付いている / any のうしろに others は置かない

r@ue8-2 My bag is two kilograms, and your bag is one kilogram. => My bag is ___ as heavy as yours.
> two / half / *twice / more
= 私のかばんは2キログラムで、あなたのかばんは1キログラムです。
~ 2倍は twice as 〜 as
! 2キログラムと1キログラムなので2倍です。「2倍の〜」は twice を as 〜 as の前に置いて表します。
- 数だけを as の前に置くことはできない / 「半分の重さ」となり、反対の関係になる / 「2倍の重さ」という関係を正しく表している / as 〜 as の前に more は置けない

d@ue8-4 A: How was the math test? / B: ___ I couldn’t finish it.
> It was the easiest of all. / It was easier than the last one was. / *It was much harder than I expected. / It was as easy as English.
= A: 数学のテストはどうでしたか。 B: 思っていたよりずっと難しかったです。終わりませんでした。
~ 比較級を much で強める
! 終わらなかったので、難しかったという内容になります。much は比較級 harder を「ずっと」と強めています。
- いちばんやさしかった意味で、終わらない話に合わない / 前よりやさしかった意味で、終わらない話に合わない / 思ったよりずっと難しく、終わらない理由になる / 英語と同じくらいやさしい意味で、話に合わない

f@na8-2 Health is ___ than money for me. (good)
> gooder / best / *better / well
= 私にとって、健康はお金よりよいものです。
~ good の比較級は better
! than があるので比較級にします。good は er を付けず、good – better – best と形が変わるので better です。
- good に er を付けた形は使われない / 最上級なので than とは使えない / good の比較級で than に続く / もとの形なので than とは使えない

c@ue7-6 The population of Tokyo is ___ larger than that of my city.
> very / *much / more / most
= 東京の人口は私の市の人口よりずっと多いです。
~ 比較級を強めるのは very ではなく much
! larger という比較級を「ずっと」と強めるのは much です。very は比較級の前に置けません。
- もとの形の形容詞を強める語で、比較級の前には置けない / 比較級の前に置いて「ずっと」と強める / larger がもう比較級なので、more は重ねられない / 最上級を作る語で、larger や than とは使えない

# conj|接続詞
c@ke8-1 ___ he was tired, he kept running until the goal.
> Because / If / So / *Though
= 彼はつかれていましたが、ゴールまで走り続けました。
~ 予想と反対の結果をつなぐ Though
! 「つかれていた」のに「走り続けた」と、予想と反対の内容が続きます。「〜だけれども」の Though でつなぎます。
- 理由を表す語で、つかれたから走り続けたとなり合わない / 条件を表す語で、過去の事実に合わない / 文の始めで2つの文をまとめることはできない / 「〜だけれども」と反対の内容をつないでいる

c@ue8-6 I’m afraid ___ I can’t go with you today.
> of / *that / to / what
= 残念ですが、今日はいっしょに行けません。
~ 気持ちの形容詞＋that＋文
! うしろに I can’t go と〈主語＋動詞〉が続いています。I’m afraid that 〜 で「残念ながら〜と思う」となります。
- 前置詞なので、うしろに文は続けられない / うしろに文を続けて、気持ちの内容を表す / うしろには動詞の原形が必要になる / うしろの文に足りない物がないので使えない

u@kn6-2 He was late ___ the traffic was heavy.
> because of / *because / by / during
= 道が混んでいたので、彼はおくれました。
~ confusable:うしろが文なら because、名詞なら because of
! うしろに the traffic was heavy と〈主語＋動詞〉があります。文が続くときは because、名詞だけなら because of です。
- うしろには名詞だけを置くので、文は続けられない / うしろに主語と動詞の文を続けて理由を表す / 前置詞なので、うしろに文は続けられない / 「〜の間」を表す前置詞で、文は続けられない

o@ue8-3 I will stay with her until her mother comes.
= お母さんが来るまで、私が彼女といっしょにいます。
~ until＋主語＋現在形
! 「〜するまで」は until です。未来のことでも until の中は現在形なので、her mother comes と続けます。

o@tg25-3 Call me as soon as you arrive.
+ will
= 着いたらすぐに電話してください。
~ as soon as＋主語＋現在形
! 「〜したらすぐに」は as soon as です。時を表すまとまりの中では未来でも現在形なので、will は使いません。

r@tg25-2 If you don’t leave now, you will miss the bus. => Leave now, ___ you will miss the bus.
> and / but / *or / so
= 今出ないと、バスに乗りおくれますよ。
~ If you don’t を命令文＋or に言いかえる
! 「〜しないと…」は〈命令文, or …〉で言いかえられます。or は「そうしないと」という意味です。
- 「そうすれば」の意味で、反対の内容になる / 「しかし」の意味で、流れに合わない / 「そうしないと」の意味で、同じ内容になる / 「だから」の意味で、流れに合わない

r@hk8-3 It was raining, but we played soccer. => ___ it was raining, we played soccer.
> Because / But / If / *Although
= 雨が降っていましたが、私たちはサッカーをしました。
~ but を Although に言いかえる
! 〈A, but B〉は〈Although A, B〉と言いかえられます。Although を使ったら、うしろの文に but は付けません。
- 雨だからサッカーをしたという意味になってしまう / 文の始めで2つの文をまとめることはできない / 条件を表す語で、過去の事実に合わない / 「〜だけれども」と文の始めでつないでいる

d@mi7-1 A: Why don’t we go hiking tomorrow? / B: That’s nice, ___ I have to finish my homework first.
> because / so / if / *but
= A: 明日ハイキングに行きませんか。 B: いいですね、でも先に宿題を終えないといけません。
~ 賛成のあとに事情をつなぐ but
! 「いいですね」と言ったあとに、すぐには行けない事情を続けています。反対の内容をつなぐ but が合います。
- 宿題が「よい」理由になってしまい合わない / 「だから」となり、流れに合わない / 条件を表し、流れに合わない / よいと言ったあとに、反対の事情をつないでいる

f@na8-2 We’ll start the party as soon as Emma ___. (arrive)
> will arrive / *arrives / arrived / arriving
= エマが着いたらすぐにパーティーを始めます。
~ as soon as の中の動詞
! エマが着くのは未来のことですが、as soon as のまとまりの中では現在形を使います。主語に合わせて arrives とします。
- 時を表すまとまりの中では will を使わない / 未来のことでも現在形にする、正しい形 / これからのことなので過去形は合わない / be動詞がないので文の動詞にならない

c@ue8-6 Although the test was difficult, ___ passed it.
> but most of the students / *most of the students / so most of the students / and most of the students
= テストは難しかったのですが、ほとんどの生徒が合格しました。
~ Although の文に but を重ねない
! Although がもう「〜だけれども」と2つの文をつないでいます。ほかの接続詞は重ねず、most of the students と続けます。
- Although と but を1つの文で重ねて使うことはできない / Although だけで2つの文がつながり、正しい文になる / 「だから」の意味で、Although と重ねることもできない / Although がもう文をつないでいるので、and は要らない

# sothat|so...that
c@ue8-6 The movie was ___ interesting that I watched it twice.
> very / too / such / *so
= その映画はとてもおもしろかったので、2回見ました。
~ that があれば so＋形容詞
! うしろに that I watched と結果が続いています。「とても〜なので…」は so＋形容詞＋that で表します。
- that と組み合わせて結果を表すことはできない / 「〜すぎる」の意味で、うしろは to になる / うしろに名詞が必要なので、形容詞だけでは使えない / so 〜 that で「とても〜なので…」になる

c@ke8-1 He spoke so fast that I ___ understand him.
> can’t / *couldn’t / don’t / won’t
= 彼はとても速く話したので、私は理解できませんでした。
~ that の中の時をそろえる
! 前の動詞 spoke が過去形なので、結果を表す that の中も過去にそろえます。can’t を couldn’t にします。
- 「できない」の現在形で、過去の spoke に合わない / 過去の結果として「できなかった」を表す / ふだんの習慣を表す現在形で、spoke に合わない / 過去の結果なので未来の形は合わない

u@kn6-2 I was so busy that I had no ___ to eat lunch.
> hour / clock / *time / day
= とてもいそがしくて、昼食を食べる時間がありませんでした。
~ noun:〜する時間がないは have no time to
! 「〜する時間がない」は have no time to 〜 です。この time は「ひま・時間」の意味で、数えられない名詞です。
- 「1時間」という単位で、「ひま」を表さない / 「時計」の意味で、内容に合わない / have no time to で「〜する時間がない」になる / 「日」の意味で、昼食の話に合わない

o@ue8-3 The water was so cold that we couldn’t swim.
= 水がとても冷たかったので、私たちは泳げませんでした。
~ so＋形容詞＋that＋主語＋couldn’t
! so cold を was のうしろに置き、that で結果をつなぎます。that のうしろは we couldn’t swim の順です。

o@tg25-3 She is so kind that everyone likes her.
+ very
= 彼女はとても親切なので、みんなが彼女を好きです。
~ very ではなく so を使う
! 「とても〜なので…」は so 〜 that です。very は that と組み合わせられないので使いません。

r@tg25-2 This coffee is too hot to drink. => This coffee is so hot that I ___ drink it.
> can / *can’t / couldn’t / am not
= このコーヒーは熱すぎて飲めません。
~ too 〜 to を so 〜 that 〜 can’t に言いかえる
! too 〜 to は「〜すぎて…できない」という否定の意味です。so 〜 that の文では can’t をはっきり書きます。
- 「飲める」となり、反対の意味になる / 「飲めない」を表し、現在の文にも合う / 前の動詞が is なので過去形は合わない / am not のうしろに原形は続けられない

r@ue8-2 I was very sleepy, so I couldn’t do my homework. => I was ___ sleepy to do my homework.
> so / very / *too / enough
= とてもねむかったので、宿題ができませんでした。
~ 理由と結果の文を too 〜 to に言いかえる
! うしろが to do なので「〜すぎて…できない」の too 〜 to にします。否定の意味は too がふくんでいます。
- so のうしろには that と文が必要になる / to と組み合わせて「できない」を表せない / 「ねむすぎてできない」という意味になる / 形容詞の前に enough は置かない

d@ue8-4 A: Why didn’t you buy that jacket? / B: ___
> It was so cheap that I bought it. / *It was so expensive that I couldn’t buy it. / It was cheap enough to buy. / I wear it every day.
= A: どうしてあの上着を買わなかったのですか。 B: とても高くて買えませんでした。
~ 買わなかった理由を so 〜 that で言う
! 買わなかった理由をたずねています。「とても高くて買えなかった」の so expensive that I couldn’t が理由になります。
- 買ったと言っていて、質問の内容と合わない / 値段が高くて買えなかった理由を答えている / 買えるほど安かったとなり、理由にならない / 毎日着ているとなり、買わなかった話と合わない

f@na8-2 The bag was so heavy that nobody could ___ it. (lift)
> lifted / lifts / *lift / lifting
= そのかばんはとても重くて、だれも持ち上げられませんでした。
~ that の中の could のうしろ
! that の中にも助動詞の決まりは同じようにあてはまります。could のうしろなので原形の lift のままです。
- could のうしろに過去形は置けない / could のうしろの動詞に s は付けない / could のうしろなので原形にする / could のうしろに ing 形は置けない

r@hk8-3 He was very tired, so he couldn’t walk any more. => He was so tired ___ he couldn’t walk any more.
> than / to / which / *that
= 彼はとてもつかれていたので、もう歩けませんでした。
~ 「, so＋結果」を so 〜 that に
! 「とても〜なので…」は so＋形容詞＋that＋主語＋動詞で表します。結果の he couldn’t walk の前に that を置きます。
- 比較級といっしょに使う語で、so tired には続かない / to のうしろは動詞の原形で、主語は続けられない / 前の名詞を説明する語で、結果をつなぐ働きはない / so tired と組んで、「とてもつかれていたので」の結果をつなぐ

# prep|前置詞
c@ue8-6 I fell asleep ___ the movie because I was tired.
> while / *during / for / until
= つかれていたので、映画の間にねてしまいました。
~ 名詞の前は during、文の前は while
! うしろが the movie という名詞だけなので during を使います。while のうしろには〈主語＋動詞〉が必要です。
- うしろに主語と動詞が必要な接続詞 / 名詞の前で「〜の間に」を表す / うしろに two hours などの長さが必要になる / 「〜までずっと」の意味で、ねてしまった話に合わない

c@ke8-1 Please stay here ___ five o’clock. I’ll come back then.
> by / in / *until / since
= 5時までここにいてください。そのときにもどります。
~ 続く動作の「まで」は until
! stay「いる」は5時まで続く動作です。「〜までずっと」は until、「〜までに」という締め切りは by です。
- 「〜までに」という締め切りを表す語 / 時刻の前に in は使わない / 「〜までずっと」続くことを表す / 「〜以来」の意味で、これからの話に合わない

u@tg26-2 This town is different ___ the one I remember.
> in / of / with / *from
= この町は私が覚えている町とはちがいます。
~ adjPrep:〜とちがうは be different from
! 「〜とちがう」は be different from 〜 です。日本語の「〜と」につられて with を使わないようにします。
- 「〜の点で」の意味で、比べる相手を表せない / 「〜の」の意味で、比べる相手を表せない / 日本語の「〜と」につられた形で使わない / be different from で「〜とちがう」になる

o@ue8-3 We got to the airport without any trouble.
= 私たちは問題なく空港に着きました。
~ get to＋場所と without
! 「〜に着く」の get to のうしろに場所 the airport を置きます。「問題なく」は without any trouble です。

o@tg25-3 Our train arrived late because of the snow.
+ was
= 雪のせいで私たちの電車はおくれて着きました。
~ because of＋名詞
! 「雪のせいで」は because of のうしろに名詞 the snow を置きます。文ではないので was は使いません。

r@hk8-3 I was sick, so I didn’t go to school. => I didn’t go to school ___ my sickness.
> because / by / *because of / so
= 私は病気だったので、学校に行きませんでした。
~ so の文を because of＋名詞に言いかえる
! うしろが my sickness という名詞だけです。理由を名詞で表すときは because of を使います。
- うしろに主語と動詞の文が必要になる / 「病気によって」とは言わず、理由を表せない / 名詞の前で理由を表している / うしろに結果の文が必要になる

r@ue8-2 Tom can play the guitar. Bob can play it, too. => Bob can play the guitar, ___ Tom.
> as / *like / with like / as same
= トムはギターをひけます。ボブもひけます。
~ 「〜と同じように」の like
! 「トムと同じように」は名詞の前に like を置いて表します。この like は「好き」ではなく前置詞です。
- 名詞だけの前で「〜のように」を表すには like を使う / 「トムのように」という前置詞になる / with と like を重ねて使うことはできない / the same as の形になっておらず使えない

d@ke8-2 A: How long will you stay in Kyoto? / B: ___
> By train. / Since last Wednesday. / Until yesterday. / *Until next Friday.
= A: 京都にはどのくらいいますか。 B: 次の金曜日までです。
~ How long の質問に until で答える
! これからいる期間をたずねています。「次の金曜日までずっと」と終わりの時を until で答えられます。
- 行き方の答えで、How の質問に合う / 「先週の水曜日から」の意味で、これからの話に合わない / 「昨日まで」の意味で、これからの話に合わない / いる期間の終わりを答えていて合う

f@na8-2 He left the room without ___ a word. (say)
> say / said / to say / *saying
= 彼は一言も言わずに部屋を出ました。
~ without のうしろの動詞の形
! without は前置詞なので、うしろの動詞は ing 形にします。without saying a word で「一言も言わずに」です。
- 前置詞のうしろに原形は置けない / 前置詞のうしろに過去形は置けない / 前置詞のうしろに to＋原形は置けない / 前置詞のうしろなので ing 形にする

c@ke8-1 We have been friends ___ more than ten years.
> since / while / *for / from
= 私たちは10年以上ずっと友だちです。
~ 期間の長さは since ではなく for
! more than ten years は期間の長さです。「〜の間ずっと」は for で表し、since は始まった時の前に置きます。
- うしろには、期間の長さではなく始まった時が来る / うしろに主語と動詞が必要な接続詞 / 期間の長さの前に置いて「〜の間」を表す / 始まる時や場所を表す語で、期間の長さには使わない

# tag|付加疑問
c@ue8-6 You have been to Nara, ___?
> don’t you / aren’t you / have you / *haven’t you
= あなたは奈良に行ったことがありますよね。
~ 現在完了の文には haven’t
! 前の文は have been の現在完了です。have を使って否定にするので haven’t you? とします。
- have は助動詞として使われているので do は合わない / be動詞の文ではないので使えない / 前が肯定文なので、うしろは否定にする必要がある / 現在完了の肯定文に合う否定の形になる

c@ke8-1 Open the window, ___?
> do you / don’t you / *will you / shall we
= 窓を開けてくれますか。
~ 命令文には will you
! 命令文に付ける付加疑問は will you? です。「〜してくれますか」とやわらかく頼む言い方になります。
- 命令文に do you は付けない / 命令文に don’t you は付けない / 命令文に付ける決まった形になる / Let’s で始まる文に付ける形なので合わない

u@tg26-2 You’re not afraid ___ dogs, are you?
> for / to / *of / with
= あなたは犬がこわくないですよね。
~ adjPrep:〜をこわがるは be afraid of
! 「〜をこわがる」は be afraid of 〜 です。うしろにはこわいと思うものを置きます。
- 「〜のことを心配する」の意味になり、合わない / to のうしろには動詞の原形が来る / be afraid of で「〜をこわがる」になる / afraid のうしろに with は使わない

o@ue8-3 There is a hospital near here, isn’t there?
= この近くに病院がありますよね。
~ There is の付加疑問は there を使う
! There is の文では、付加疑問の主語の位置にも there を置きます。最後を isn’t there とします。

o@tg25-3 Your brother doesn’t eat fish, does he?
+ is
= お兄さんは魚を食べませんよね。
~ 3単現の否定文＋does he
! 前が doesn’t の否定文なので、うしろは肯定の does he にします。一般動詞の文なので is は使いません。

r@hk8-3 I’m sure this is your umbrella. Is that right? => This is your umbrella, ___?
> isn’t this / is it / *isn’t it / doesn’t it
= これはきっとあなたのかさですね。合っていますか。
~ This is の付加疑問は it で受ける
! 確かめる文を付加疑問で言いかえます。主語 This は it に変え、肯定文なので isn’t it? とします。
- 付加疑問の主語は代名詞の it にする / 前が肯定文なので、うしろは否定にする必要がある / This を it で受けた、正しい否定の形 / be動詞の文なので does は使わない

r@tg25-2 Shall we take a taxi? => Let’s take a taxi, ___?
> will you / *shall we / don’t we / let us
= タクシーに乗りましょうか。
~ Shall we を Let’s 〜, shall we? に言いかえる
! Shall we 〜? と Let’s 〜, shall we? はどちらもさそう言い方です。Let’s の文には shall we? を付けます。
- 命令文に付ける形なので、Let’s には合わない / Let’s の文に付ける決まった形になる / Let’s の文に don’t we は付けない / 付加疑問は shall we のように「助動詞＋主語」で作る

d@mi7-1 A: You haven’t had lunch yet, have you? / B: ___ I’m so hungry.
> Yes, I have. / *No, I haven’t. / No, I have. / Yes, I haven’t.
= A: まだ昼食を食べていませんよね。 B: はい、食べていません。とてもおなかがすいています。
~ 完了の否定文の付加疑問への答え
! おなかがすいているので、食べていません。英語では内容が否定なら No, I haven’t. と答えます。
- もう食べたという意味で、空腹の話に合わない / 食べていないことを No で正しく答えている / No のうしろに肯定の形は続けない / Yes のうしろに否定の形は続けない

f@na8-2 Your sister won’t be late, ___ she? (will)
> won’t / *will / does / would
= 妹さんはおくれませんよね。
~ won’t の文の付加疑問
! won’t は will not を短くした形なので、前は否定文です。付加疑問は肯定の will にします。
- 前が否定文なので、うしろも否定にはできない / 否定文に合う、肯定の形になっている / 前の文の助動詞は will なので合わない / 前の文と時が合わず、助動詞もちがう

c@hk8-1 Your parents were at the concert last night, ___?
> didn’t they / weren’t you / aren’t they / *weren’t they
= ご両親は昨夜コンサートにいましたよね。
~ were の文に付ける付加疑問
! 前の文は be動詞の過去の肯定文で、主語は Your parents です。否定の weren’t と代名詞の they で weren’t they? とします。
- 一般動詞の文ではないので、did は使わない / 主語は Your parents なので、you ではなく they で受ける / 昨夜のことなので、現在形の aren’t は合わない / be動詞の過去の肯定文に合う否定の形になる

# subjunctive|仮定法(基礎)
c@hk8-1 If I ___ a bird, I could fly to you.
> am / will be / *were / be
= もし私が鳥だったら、あなたの所へ飛んで行けるのに。
~ 事実とちがう仮定の be動詞は were
! 私は鳥ではないので、事実とちがう仮定です。この形では be動詞を were にし、うしろは could を使います。
- 事実とちがう仮定なので現在形は合わない / If の中に will は使わず、仮定にもならない / 事実とちがう仮定で使う be動詞の形 / 主語のうしろに原形の be は置けない

c@ke8-1 If I had more money, I ___ a new computer.
> will buy / buy / bought / *would buy
= もっとお金があれば、新しいコンピューターを買うのに。
~ 仮定法のうしろの文は would＋原形
! If の中が had と過去形で、今はお金がないという仮定です。うしろの文は would＋原形の would buy にします。
- If の中が過去形なので will は合わない / 事実とちがう仮定の結果を表せない / would がないと「〜するのに」の意味にならない / 事実とちがう仮定の結果を表している

u@tg26-2 I wish I could ___ friends easily.
> do / *make / take / get
= 簡単に友だちを作ることができたらなあ。
~ verbNoun:友だちを作るは make friends
! 「友だちになる・友だちを作る」は make friends です。1人と友だちになるときも friends と複数形にします。
- do friends という言い方は使わない / make friends で「友だちを作る」になる / take friends では「友だちを連れて行く」になる / 「友だちを作る」の意味で get friends とはふつう言わない

o@ue7-3 I wish I could speak English like you.
= あなたのように英語を話せたらなあ。
~ I wish＋主語＋could＋原形
! 今できないことを願うので I wish のうしろを過去の形にします。I could speak English の順に置き、like you を続けます。

o@tg25-3 What would you do if you were rich?
+ will
= もしあなたがお金持ちなら、何をしますか。
~ 仮定法の疑問文
! 事実とちがう仮定なので would you do とたずね、if you were rich と続けます。will は使いません。

r@ue7-2 I’m sorry I can’t swim. => I wish I ___ swim.
> can / *could / will / couldn’t
= 残念ながら私は泳げません。
~ 残念な事実を I wish に言いかえる
! 「泳げなくて残念だ」は「泳げたらなあ」と言いかえられます。I wish のうしろは過去形の could にします。
- I wish のうしろは現在形にしない / 今できないことを「できたらなあ」と願う形 / I wish のうしろは will にしない / 「泳げなければなあ」となり、反対の意味になる

r@tg25-2 I don’t have wings, so I can’t fly. => If I ___ wings, I could fly.
> have / will have / *had / has
= 私にはつばさがないので、飛べません。
~ 現実の文を仮定法に言いかえる
! 現実は「つばさがない」ので、それとちがう仮定をします。今のことでも過去形の had を使います。
- 現在形では事実とちがう仮定にならない / If の中に will は使わない / 今の事実とちがう仮定を過去形で表している / 主語が I で、仮定を表す形でもない

d@ue8-4 A: I have to take care of my little brother, so I can’t come. / B: ___
> I’m glad you can come. / *I wish you could come. / I hope you came. / Let’s go together.
= A: 弟の世話をしなければならないので、行けません。 B: あなたが来られたらいいのになあ。
~ 来られない相手への I wish you could
! 相手は来られないので、かなわない願いを言います。事実とちがう願いは I wish＋過去形で表します。
- 来られてうれしいとなり、来られない話に合わない / 来られない相手に「来られたらなあ」と言っている / hope のうしろの形が合わず、意味も通らない / いっしょに行こうとなり、来られない話に合わない

f@na8-2 If I ___ his phone number, I would call him. (know)
> know / will know / known / *knew
= 彼の電話番号を知っていれば、電話するのに。
~ If の中の動詞を過去形にする
! うしろに would call があるので仮定法です。今は知らないという事実とちがう仮定なので knew にします。
- うしろに would があるので現在形は合わない / If の中に will は使わない / 過去分詞だけでは If の中の動詞にならない / 今の事実とちがう仮定を表す過去形

d@mi7-1 A: I broke my father’s watch. What should I do? / B: ___
> I wish I had a watch like his. / If I had a watch, I would lend it to you now. / *If I were you, I would tell him the truth. / I wish I could come with you.
= A: 父のうで時計をこわしちゃった。どうすればいいかな。 B: ぼくがきみなら、お父さんに本当のことを話すよ。
~ 助言の If I were you
! What should I do? と助言を求めています。If I were you, I would 〜 は「私があなたなら〜する」と助言する言い方です。
- 「同じような時計があればなあ」と、自分の望みを言っている / 時計を貸す話で、「どうすればいいか」の答えにならない / 「私があなたなら〜する」と助言していて、流れに合う / いっしょに行けたらという望みで、時計の話に合わない
`)
