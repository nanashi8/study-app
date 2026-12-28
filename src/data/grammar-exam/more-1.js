// 大学入試をもとにした文法・語法の追加の問題（1級の12単元×5問、requests/2026-12-27-university-exam-expand.json）。
// 書き方は build.js。番号は level-1.js の10問のあと（11〜15）に続く。
import { examQuestions } from './build.js'

export const GRAMMAR_EXAM_1_MORE = examQuestions('1', `
# tense|時制・相
c@kd-2 I ___ to call you last night, but my phone battery died.
> have gone / am going / *was going / will go
= 昨夜あなたに電話するつもりでしたが、電話の電池が切れてしまいました。
~ しなかった予定を言う was going to
! 「〜するつもりだった（がしなかった）」は was going to 〜 です。last night と but 以下から過去の予定と分かります。
- last night と現在完了形はいっしょに使えない / 今の予定を表す形で、last night に合わない / 過去の予定で、実際にはしなかったことを表す / 先のことを表す形で、last night に合わない

r@cr-4 It is ten years since we moved to this town.
> We lived in this town until ten years ago. / *We have lived in this town for ten years. / We will move to this town in ten years. / We moved out of this town ten years ago.
= 私たちがこの町に引っ越してきて10年になります。
~ It is 〜 since を継続の現在完了にする
! 引っ越してきてから10年たち、今も住んでいます。have lived 〜 for ten years と継続で言いかえられます。
- 10年前まで住んでいたとなり、今は住んでいないことになる / 10年間住みつづけているという同じ内容になる / これから引っ越してくることになってしまう / 10年前に出ていったことになり、反対の内容になる

d@sk-4 A: You look exhausted. What happened? / B: ___
> I will have moved furniture all morning. / I had moved furniture tomorrow morning. / I was being moved furniture all morning. / *I’ve been moving furniture all morning.
= A: つかれきっているみたいだね。どうしたの？ B: 午前中ずっと家具を動かしていたんだ。
~ 今つかれている理由を have been 〜ing で言う
! ついさっきまで続いていた動作が今のつかれの理由です。have been moving で表します。
- 先の時までに終わることを表し、今の理由にならない / 過去完了形と tomorrow はいっしょに使えない / 「私が動かされる」形で、目的語の家具とも合わない / さっきまで続いていた動作で、今の理由になる

o@sk-3 She [had no sooner sat down than the] phone rang.
= 彼女が座ったとたんに、電話が鳴りました。
~ had no sooner＋過去分詞＋than の並び
! had no sooner 〜 than … で「〜するとすぐに…」です。no sooner は had と過去分詞の間に置きます。

e@cb-3 {I’ll let} you {know} {as soon as} I {*will hear=>hear} from her.
= 彼女から連絡があったら、すぐにお知らせします。
~ as soon as の中は先のことも現在形
! 時を表す as soon as の中では、先のことも現在形で言います。will hear を hear に直します。
- 「〜に知らせる」の let を先のことの形にしていて正しい / let＋人のうしろの原形として正しい / 「〜したらすぐに」を表す語句として正しい / 時を表す文の中なので hear にする必要がある

# hedging|助動詞・推量
c@kd-2 He is ___ to have been the best player of his time.
> told / *said / spoken / talked
= 彼は当時、最高の選手だったと言われています。
~ be said to have＋過去分詞のうわさ
! 「〜だったと言われている」は be said to have＋過去分詞です。said がうわさや評判を表します。
- 「命じられる・聞かされる」となり、評判を表さない / 「〜だったと言われている」という評判を表す / speak は to 〜 を続けて評判を表せない / talk は to 〜 を続けて評判を表せない

r@cr-4 It is likely that prices will rise again this year.
> *Prices are likely to rise again this year. / Prices are unlikely to rise again this year. / Prices have already risen again this year. / Prices rarely rise again in the same year.
= 今年はまた物価が上がりそうです。
~ It is likely that を be likely to にする
! It is likely that 〜 は、中の主語を前に出して「主語＋be likely to＋原形」と言いかえられます。
- 物価が上がりそうだという同じ内容になる / 上がりそうにないとなり、反対の内容になる / もう上がったことになり、先の見こみを表さない / めったに上がらないとなり、内容がちがう

d@sk-4 A: How old is this temple? / B: ___
> It believes to be over a thousand years old. / It’s believing to be over a thousand years old. / *It’s believed to be over a thousand years old. / It’s believed being over a thousand years old.
= A: このお寺はどのくらい古いのですか。 B: 1000年以上前のものだと考えられています。
~ 断定をさけて be believed to be で答える
! 「〜だと考えられている」は be believed to 〜 です。お寺は考えられる側なので受け身にします。
- お寺が何かを信じることになってしまう / お寺が信じている形で、受け身になっていない / お寺を主語にした受け身で、形も正しい / believed のうしろは ing 形でなく to be にする必要がある

o@sk-3 There [is little chance that the missing ring] will be found.
= なくなった指輪が見つかる見こみはほとんどありません。
~ There is little chance that の並び
! There is little chance that 〜 で「〜の見こみはほとんどない」です。that のうしろに見こみの中身の文を続けます。

e@cb-3 The data {appear} {*supporting=>to support} {the idea} {that} sleep improves memory.
= そのデータは、睡眠が記憶力を高めるという考えを裏づけているようです。
~ 控えめに言う appear のうしろの to
! 「〜するようだ」と控えめに言うときは appear to＋原形です。supporting を to support に直します。
- 複数として受ける data に合う動詞の形で正しい / appear のうしろなので to support にする必要がある / support の目的語になる名詞の語句として正しい / 考えの中身を続ける同格の語として正しい

# subjunctive|仮定法・語法
c@kd-2 ___ it not for music, my life would be very dull.
> Had / If / Should / *Were
= もし音楽がなければ、私の生活はとてもたいくつでしょう。
~ if を省いた Were it not for
! If it were not for 〜 の if を省くと Were it not for 〜 となります。うしろの would be から今の仮定と分かります。
- had を前に出す形には、うしろに過去分詞が必要になる / if を残すなら it were not for の順になる / should を前に出す形には、うしろに原形が必要になる / if を省いて were を前に出した正しい形になる

r@cr-4 I’m sorry that I didn’t follow your advice.
> I’m glad that I didn’t follow your advice. / *I wish I had followed your advice. / I wish I had not followed your advice. / I wish you had followed my advice.
= あなたの忠告に従わなかったことを後悔しています。
~ 過去の後悔を I wish＋過去完了で言う
! 従わなかった過去を残念に思うので、I wish のうしろは had followed と過去完了形にします。
- 従わなくてよかったとなり、反対の気持ちになる / 従えばよかったという同じ後悔を表している / 従ったことを後悔していて、内容が反対になる / 忠告する人と従う人が入れかわっている

d@sk-4 A: Did you go to the concert last night? / B: ___
> No. I would go if I’d have a ticket. / Yes. I would have gone if I’d had a ticket. / *No. I would have gone if I’d had a ticket. / No. I will have gone if I had a ticket.
= A: 昨夜コンサートに行ったの？ B: ううん。チケットがあったら行ったんだけどね。
~ 行かなかった事情を仮定法過去完了で言う
! 昨夜の事実とちがう仮定なので、if I had had 〜, I would have gone とします。短くした I’d had は I had had です。
- 過去の話なのに、時を表す形が合っていない / 行ったと答えながら、行かなかった話をしている / 行かなかった事情を、過去の仮定で正しく言っている / will have gone は過去の仮定の結果に使えない

o@sk-3 He spoke as though he had seen it himself.
= 彼はまるで自分でそれを見たかのように話しました。
& spoke as though he himself had seen it
& spoke as though he had himself seen it
~ as though＋過去完了の並び
! 話した時より前のことを「まるで〜したかのように」と言うので、as though のうしろを he had seen とします。

e@cb-3 {I would rather} you {*come=>came} {a little} {later} tomorrow.
= 明日は、もう少しおそく来ていただきたいのですが。
~ 明日のことでも would rather のうしろは過去形
! I would rather＋主語のうしろは、明日のことでも仮定法の過去形にします。come を came に直します。
- 「むしろ〜してほしい」を表す語句として正しい / would rather のうしろの文なので came にする必要がある / 「少し」と程度を表す語句として正しい / 時間をくらべる比較級として正しい

# optative|祈願文
c@kd-2 ___ it to say that all of us were satisfied with the result.
> Suffices / Sufficed / *Suffice / Sufficing
= 私たち全員がその結果に満足したとだけ言っておきましょう。
~ 決まった言い方 Suffice it to say
! Suffice it to say that 〜 は「〜とだけ言えば十分としよう」という決まった言い方です。願いの文と同じ原形の Suffice を使います。
- 原形で始まる決まった言い方なので s は付けない / 原形で始まる決まった言い方なので過去形にはしない / 原形が主語 it の前に出た決まった言い方になる / ing 形で始めると、文の中心になる動詞がなくなる

r@cr-4 I hope you will recover soon.
> *May you recover soon. / You may have recovered soon. / May I help you recover soon? / You must recover before I leave.
= あなたが早く回復することを願っています。
~ I hope の願いを May の文にする
! May＋主語＋原形で「〜しますように」と願いを表せます。I hope you will 〜 をあらたまって言う形です。
- 回復を願うという同じ内容になる / 回復したかもしれないという推量になる / 回復を手伝う申し出になり、内容がちがう / 出発までに回復せよという命令になってしまう

d@sk-4 A: I’m leaving for my new job in Canada tomorrow. / B: ___
> May everything goes well for you! / May go everything well for you! / Everything may went well for you! / *May everything go well for you!
= A: 明日、新しい仕事のためにカナダへ出発するんだ。 B: 何もかもうまくいきますように！
~ 旅立つ人への願いを May で言う
! 願いは May＋主語＋原形の順です。everything は単数ですが、go は原形のままにします。
- 願いの May の文では動詞に s を付けない / 主語の everything は動詞の前に置く必要がある / may のうしろに過去形は置けず、願いの順でもない / May＋主語＋原形の正しい順になっている

o@sk-3 May [all your dreams come true in the] new year!
= 新しい年に、あなたの夢がすべてかないますように。
& your dreams all come true in the
~ May＋all your 名詞＋原形の並び
! May のうしろに主語の all your dreams を置き、原形の come true を続けます。

e@cb-3 Far {*is=>be} it {from me} to {criticize} {your plan}.
= あなたの計画を批判するつもりはまったくありません。
~ 決まった言い方 Far be it from me
! Far be it from me to 〜 は「〜するつもりは少しもない」という決まった言い方です。願いの文と同じく原形の be を使います。
- 決まった言い方なので原形の be にする必要がある / 「私から遠く」を表す語句として正しい / to のうしろの原形として正しい / criticize の目的語として正しい

# inversion|倒置・強調
c@kd-2 So thick ___ the fog that we couldn’t see the road ahead.
> did / had / were / *was
= 霧がとても濃かったので、私たちは前の道が見えませんでした。
~ So＋形容詞のうしろの be動詞の数
! The fog was so thick that 〜 の so thick を前に出した形です。主語の the fog は単数なので was です。
- thick は形容詞なので did とは組まない / 過去分詞がないので had は使えない / うしろの主語 the fog が単数なので合わない / 単数の the fog に合い、形容詞とも組む

r@cr-4 As soon as he left home, it began to rain.
> It had begun to rain long before he left home. / He left home as soon as the rain stopped. / *Scarcely had he left home when it began to rain. / He could hardly leave home because of the heavy rain.
= 彼が家を出るとすぐに、雨が降りだしました。
~ as soon as を Scarcely had 〜 when にする
! Scarcely had＋主語＋過去分詞＋when … は「〜するとすぐに…」です。雨が降りだしたのは家を出た直後です。
- 出るずっと前から降っていたことになる / 雨がやんでから出たことになり、内容がちがう / 出た直後に降りだしたという同じ内容になる / 雨で出られなかったことになり、内容がちがう

d@sk-4 A: Isn’t this cake wonderful? / B: Yes. ___
> Never I have tasted anything like it. / *Never have I tasted anything like it. / Never I tasted have anything like it. / Have never I tasted anything like it.
= A: このケーキ、すばらしくない？ B: うん。こんなケーキは今まで食べたことがないよ。
~ おどろきを Never have I で強めて答える
! Never を文の始めに出すと、have I tasted と疑問文の順になります。
- never が前に出たのに、ふつうの語順のままになっている / Never のうしろが疑問文の順で正しい / have の場所が主語のうしろの動詞より後ろになっている / Never は have の前、文の始めに置く必要がある

o@sk-3 At the foot [of the mountain lies a small] village.
= その山のふもとに小さな村があります。
~ 場所の語句＋lies＋主語の並び
! 場所の語句が前に出て、動詞 lies が主語 a small village の前に来ます。

e@cb-3 {Rarely} {*he eats=>does he eat} {out} {during} the week.
= 平日に彼が外食することはめったにありません。
~ Rarely のうしろに要る does
! 「めったに〜ない」の Rarely が前に出ると倒置になります。一般動詞なので does he eat とします。
- 「めったに〜ない」と否定を表す語として正しい / 否定の語が前に出たので does he eat にする必要がある / eat と組んで「外食する」となり正しい / 期間を表す前置詞として正しい

# emphasis|強調・倒置
c@kd-2 That everyone survived the accident was nothing ___ of a miracle.
> *short / less / far / little
= 全員がその事故で助かったのは、まさに奇跡でした。
~ nothing short of で強める
! nothing short of 〜 は「〜に足りないところがない」、つまり「まさに〜だ」と強めます。
- of と組んで「まさに〜だ」と強めている / nothing less のうしろは of でなく than になる / nothing far of という言い方はない / nothing little of という言い方はない

r@cr-4 He did nothing but complain about his job.
> He never complained about his job. / He did everything he could for his job. / He did anything but complain about his job. / *All he did was complain about his job.
= 彼は仕事の不平を言ってばかりいました。
~ do nothing but を All he did was にする
! do nothing but＋原形は「〜ばかりする」です。All he did was complain も「したのは不平を言うことだけ」となります。
- 不平を言わなかったことになり、反対の内容になる / 仕事のために全力をつくしたことになる / 不平だけは言わなかったとなり、反対の内容になる / 不平を言うことしかしなかったという同じ内容になる

d@sk-4 A: When did you find out the truth? / B: ___
> It was until last week that I didn’t find it out. / *It was not until last week that I found it out. / Not until last week I found it out. / It was not last week until that I found it out.
= A: いつ本当のことを知ったの？ B: 先週になってやっと知ったんだ。
~ 知った時を It was not until 〜 that で強める
! It was not until 〜 that … は「〜になって初めて…した」です。that のうしろは肯定の文にします。
- not の場所がちがい、強める形になっていない / 先週になって初めて知ったと正しく強めている / Not until を前に出すなら、did I find と倒置が必要になる / until と last week の順番が正しくない

o@sk-3 It was the silence that frightened me the most.
= 私がいちばんこわいと感じたのは、その静けさでした。
~ It was＋主語＋that＋動詞の並び
! 主語の the silence を It was と that ではさんで強めます。that のすぐうしろには動詞の frightened が来ます。

e@cb-3 What he needs {*are=>is} not {money} but {someone} {to talk to}.
= 彼に必要なのはお金ではなく、話し相手です。
~ What の文を主語にした強調の動詞
! What he needs は「彼に必要なもの」という1つのまとまりです。単数で受けるので is に直します。
- What の文が主語なので is にする必要がある / not のうしろで打ち消される名詞として正しい / but のうしろで強められる名詞として正しい / 「話す相手になる」と前の語を説明していて正しい

# relapp|関係詞応用
c@kd-2 He may lose his job, in ___ case he will have to move.
> that / what / *which / whose
= 彼は仕事を失うかもしれず、その場合は引っ越さなければなりません。
~ 前の文を受けて名詞に付く which
! in which case は「そしてその場合には」と、前の文の内容を受けて次の文につなぎます。which が case の前に付きます。
- that では、2つの文をつなぐ働きがない / what は前の文の内容を受けられない / 前の文を受けて、うしろの文につないでいる / 「だれの場合」となり、前の文を受けられない

r@cr-4 She has three sons, and all of them are doctors.
> *She has three sons, all of whom are doctors. / She has three sons, none of whom are doctors. / She has three sons who want to be doctors. / She has three sons, one of whom is a doctor.
= 彼女には3人の息子がいて、全員が医者です。
~ and all of them を all of whom にする
! and と them の働きを whom 1語にまとめます。前置詞 of のうしろなので目的格の whom です。
- 3人とも医者だという同じ内容になる / 医者が1人もいないとなり、反対の内容になる / 医者になりたいとなり、もう医者だという内容に合わない / 医者は1人だけとなり、全員という内容に合わない

d@sk-4 A: Who is Ms. Mori? / B: ___
> She’s the person to who I owe my success. / She’s the person whom I owe to my success. / She’s the person which I owe my success to. / *She’s the person to whom I owe my success.
= A: 森さんとはどなたですか。 B: 私が成功できたのはその方のおかげなのです。
~ 恩人を to whom I owe で説明する
! owe A to B で「A は B のおかげだ」です。to を前に出すと to whom I owe my success となります。
- 前置詞のうしろに主格の who は置けない / 成功のおかげで人があることになり、関係が逆になる / 人の the person を which で受けることはできない / 前置詞のうしろに whom を置いた正しい形になる

o@sk-3 The way in which he spoke made everyone laugh.
= 彼の話し方はみんなを笑わせました。
~ The way in which＋主語＋動詞の並び
! the way in which 〜 で「〜するしかた」です。The way から spoke までが主語になり、made が続きます。

e@cb-3 This is {the point} {*which=>on which} {we} {disagree}.
= これが、私たちの意見が合わない点です。
~ disagree on の on を残す関係代名詞
! 「〜について意見が合わない」は disagree on 〜 です。on を関係代名詞の前に出して on which とします。
- 「点」を表し、うしろから説明される名詞として正しい / disagree と組む on が要るので on which にする必要がある / うしろの動詞の主語として正しい / 「意見が合わない」を表す動詞として正しい

# comparison|高度比較
c@kd-2 He is ___ of a scholar than a politician.
> better / *more / rather / much
= 彼は政治家というより学者です。
~ 人の性質を比べる more of a
! more of A than B で「B というより A だ」です。うしろの than と組む比較級の more を使います。
- better of a という言い方で性質は比べられない / than と組んで、2つの性質を比べている / rather than とは言うが、rather of a とは言わない / 比較級ではないので than と組めない

r@cr-4 This problem is not as easy as it looks.
> This problem is easier than it looks. / This problem looks harder than it is. / *This problem is harder than it looks. / This problem looks as hard as it is.
= この問題は、見かけほど簡単ではありません。
~ not as easy as を比較級 harder にする
! 見かけほど簡単でないということは、見かけより難しいということです。harder than it looks で言いかえられます。
- 見かけより簡単となり、反対の内容になる / 実際より難しく見えるとなり、反対の内容になる / 見かけより難しいという同じ内容になる / 見かけどおり難しいとなり、内容がちがう

d@sk-4 A: Is your new apartment bigger? / B: Yes. ___
> It’s twice size of my old one. / It’s the size twice my old one was. / It’s size twice as my old one. / *It’s twice the size of my old one.
= A: 新しいアパートは前より広いの？ B: うん。前の2倍の広さだよ。
~ 広さを twice the size of で答える
! 「〜の2倍の大きさ」は twice the size of 〜 です。twice は the の前に置きます。
- size の前に the がなく、形がととのっていない / twice は the size の前に置く必要がある / the も of もなく、語の順番も合わない / twice＋the size of の正しい順になっている

o@sk-3 Few things give me as much pleasure as reading.
= 読書ほど私に喜びをあたえてくれるものはほとんどありません。
~ Few things＋as much 名詞 as の並び
! as much＋名詞＋as 〜 で「〜と同じくらい多くの…」です。主語が Few things なので「ほとんどない」となります。

e@cb-3 {The longer} {we wait}, {*harder=>the harder} it {will be}.
= 待てば待つほど、難しくなるでしょう。
~ 2つ目の比較級にも the を付ける
! the＋比較級 〜, the＋比較級 … の形です。2つ目にも the が要るので the harder に直します。
- 1つ目の「the＋比較級」として正しい / 比較級のうしろの主語と動詞として正しい / 2つ目も the harder にする必要がある / 先のことを表す動詞の形として正しい

# agreement|主語と動詞の一致
c@kd-2 Politics ___ a subject he never talks about at dinner.
> are / were / have been / *is
= 政治は、彼が夕食の席でけっして話さない話題です。
~ s で終わる politics の数
! politics は s で終わりますが、「政治」という1つの話題です。a subject と同じ単数なので is で受けます。
- 1つの話題を表すので、複数では受けない / 複数で受けていて、時も今の習慣に合わない / 複数の主語に合う形で、1つの話題に合わない / 1つの話題として単数で受けている

r@cr-4 Everyone in the room knew the answer.
> No one in the room knew the answer. / *There was no one in the room who didn’t know the answer. / Not everyone in the room knew the answer. / There was someone in the room who didn’t know the answer.
= 部屋にいた全員が答えを知っていました。
~ everyone を二重の否定で言いかえる
! 「知らない人は1人もいなかった」は「全員が知っていた」ということです。no one は was と単数で受けます。
- だれも知らなかったとなり、反対の内容になる / 知らない人がいなかったという同じ内容になる / 全員が知っていたわけではないとなり、内容がちがう / 知らない人がいたことになり、内容がちがう

d@sk-4 A: How did you hear the news about the storm? / B: ___
> They were on TV this morning. / A news was on TV this morning. / *It was on TV this morning. / Many news were on TV this morning.
= A: あらしのニュースはどうやって知ったの？ B: 今朝テレビでやっていたよ。
~ 数えられない news を it was で受ける
! news は s で終わっても数えられない名詞です。代名詞は it、動詞は was で受けます。
- news は数えられないので they では受けられない / news は数えられないので a を付けられない / news を it と単数の動詞で正しく受けている / news には many も複数の動詞も合わない

o@sk-3 Not [only he but also his parents are] against it.
= 彼だけでなく、彼の両親もそれに反対しています。
~ Not only A but also B＋動詞の並び
! Not only A but also B が主語のとき、動詞は近いほうの B に合わせます。his parents に合わせて are です。

e@cb-3 {Every} seat and table {*were=>was} {taken} {when} we arrived.
= 私たちが着いたとき、席もテーブルも全部うまっていました。
~ every A and B を単数で受ける
! every は「どの〜も」と1つずつ見るので、and で結んでも単数で受けます。were を was に直します。
- 「どの〜も」と1つずつ見る語として正しい / every の付いた主語なので was にする必要がある / 席が「取られている」ことを表す形として正しい / 時を表す接続詞として正しい

# determiners|限定詞・数量
c@kd-2 There is very ___ furniture in his room.
> *little / few / many / several
= 彼の部屋には家具がほとんどありません。
~ furniture に合う量の語
! furniture は数えられない名詞です。「ほとんどない」という量の少なさは little で表します。
- 数えられない名詞の少なさを表して正しい / 数えられる名詞の複数形に付く語なので合わない / 数えられる名詞の複数形に付き、is とも合わない / 「いくつかの」で、数えられない名詞には付かない

r@cr-4 Few people know about this beach.
> Quite a few people know about this beach. / Nobody knows about this beach. / Most people know about this beach. / *Not many people know about this beach.
= この浜辺のことを知っている人はほとんどいません。
~ a の付かない few を not many で言う
! a のない few は「ほとんどいない」と少なさを表します。not many people「多くない」と近い内容です。quite a few は「かなり多く」です。
- 「かなり多くの人」となり、反対の内容になる / 知る人が1人もいないことになり、言いすぎになる / 「ほとんどの人」となり、反対の内容になる / 知っている人が少ないという同じ内容になる

d@sk-4 A: Would you like to sit by the window or near the stage? / B: ___
> Both of will be fine. / *Either will be fine. / Every will be fine. / Each other will be fine.
= A: 窓のそばと舞台の近くでは、どちらの席がよろしいですか。 B: どちらでもかまいません。
~ 2つのどちらでもよいと either で答える
! 2つのうち「どちらでも」は either 1語で表せます。Either will be fine. で「どちらでもよい」です。
- of のうしろに them などの語が足りない / 2つのうちどちらでもよいと正しく答えている / every は名詞なしで主語になれない / 「おたがい」という意味で、主語にもなれない

o@sk-3 Half the apples in the box were rotten.
= 箱の中のりんごの半分がくさっていました。
~ Half＋the＋複数名詞＋動詞の並び
! half は the の前に置き、half the apples とします。動詞は apples に合わせて were です。

e@cb-3 {Most} {of} {*student=>the students} in my class {have} a bicycle.
= 私のクラスの生徒のほとんどが自転車を持っています。
~ of のうしろに要る the と複数形
! most of のうしろは、限られた範囲を表す the＋複数名詞です。student を the students に直します。
- 「ほとんど」と割合を表す語として正しい / 割合と全体の間に置く前置詞として正しい / most of のうしろなので the students にする必要がある / 複数の主語に合う現在形として正しい

# ellipsis|省略・代用
c@kd-2 My sister can play the piano much better than I ___.
> am / have / *can / was
= 姉は私よりずっと上手にピアノをひけます。
~ 前の can に合わせて残す助動詞
! than I can play the piano の play 以下を省いた形です。前の文の助動詞と同じ can を残します。
- 前の文に be動詞がないので合わない / 前の文に現在完了形がないので合わない / 前の文の can に合わせて正しく残している / 前の文に be動詞はなく、時も合わない

r@cr-4 This fish can be eaten even if it is not cooked.
> *This fish can be eaten even if uncooked. / This fish must be cooked before it is eaten. / This fish can be eaten only if cooked. / This fish cannot be eaten even if cooked.
= この魚は、火を通していなくても食べられます。
~ even if のうしろの it is を省く
! even if it is not cooked の it is を省き、not cooked を uncooked 1語にした形です。
- 火を通さなくても食べられるという同じ内容になる / 火を通す必要があるとなり、反対の内容になる / 火を通したときだけとなり、反対の内容になる / 火を通しても食べられないとなり、内容がちがう

d@sk-4 A: Why didn’t you join the ski trip last weekend? / B: ___
> I wanted, but I had a bad cold. / *I wanted to, but I had a bad cold. / I wanted it to, but I had a bad cold. / I wanted join, but I had a bad cold.
= A: どうして先週末のスキー旅行に参加しなかったの？ B: 参加したかったけれど、ひどい風邪をひいていたんだ。
~ 参加したかった気持ちを wanted to で止める
! wanted to join it の join it を省いて、to だけを残します。to がないと何をしたかったのかが分かりません。
- 目的語も to もなく、したかったことが分からない / くり返しを省いて to だけを正しく残している / 旅行に何かをしてほしかったことになってしまう / wanted のうしろに原形をそのまま置くことはできない

o@sk-3 Correct any mistakes, however small, before the deadline.
= どんなに小さくても、まちがいがあれば、しめ切りまでに直しなさい。
~ however small に they are を省く並び
! however small they are の they are を省いた形です。説明する any mistakes のすぐうしろに置きます。

e@cb-3 {He is} {taller} than he {*does=>was} {last year}.
= 彼は去年より背が高くなっています。
~ be動詞の文の代わりに残す was
! than he was tall last year の tall を省いた形です。前が be動詞の文で、去年のことなので was に直します。
- 今の背の高さを言う主語と動詞として正しい / than と組む比較級として正しい / 去年の be動詞の文なので was にする必要がある / 比べる時を表す語句として正しい

# usage|高度語法
c@kd-2 The news of his sudden retirement ___ as a great shock to his fans.
> went / got / made / *came
= 彼の突然の引退の知らせは、ファンに大きなショックをあたえました。
~ 知らせが届く気持ちを表す come as
! come as a shock to 〜 は「〜にとってショックな知らせになる」という決まった言い方です。過去形の came を使います。
- go は shock と組んで知らせの受け止め方を表さない / get は as a shock を続けて使えない / make は as を使わず、うしろに目的語を置く / 「ショックな知らせとなった」という決まった形になる

r@cr-4 She takes after her mother in many ways.
> She takes good care of her mother. / She always follows her mother. / *She resembles her mother in many ways. / She learned many things from her mother.
= 彼女は多くの点で母親に似ています。
~ take after を resemble で言いかえる
! take after 〜 は「（親など）に似ている」です。resemble は前置詞なしで「〜に似ている」となります。
- 「世話をする」となり、take after とは内容がちがう / 「あとについていく」となり、似ていることにならない / 多くの点で似ているという同じ内容になる / 母から学んだことになり、似ていることにならない

d@sk-4 A: Shall I help you with those bags? / B: ___
> *Thanks, but I can manage. / Thanks, but I can make. / Thanks, but I can handle with. / Thanks, but I can deal.
= A: そのかばんを持つのを手伝いましょうか。 B: ありがとう、でも自分で何とかできます。
~ 申し出を断る I can manage
! manage は目的語なしで「何とかやっていく」となります。手伝いを断るときに I can manage と言います。
- 「自分で何とかできる」とていねいに断っている / make は目的語がないと「作る」物が分からない / handle は with と組まず、目的語も足りない / deal は with＋名詞がないと「あつかう」とならない

o@sk-3 It goes without saying that health comes first.
= 健康が第一なのは言うまでもありません。
~ It goes without saying that の並び
! It goes without saying that 〜 は「〜は言うまでもない」という決まった言い方です。that のうしろに文を続けます。

w@ch-3 Please ___ in touch with me after you move. / You should always ___ your promises.
> get / make / hold / *keep
= 引っ越したあとも連絡を取りつづけてください。 約束はいつも守るべきです。
~ keep in touch と keep a promise に共通の1語
! 「連絡を取りつづける」は keep in touch、「約束を守る」は keep one’s promise です。両方に keep が入ります。
- get in touch とは言うが、約束を「守る」には使えない / make a promise は「約束する」で、in touch とも組まない / in touch とも組まず、約束を「守る」にも使わない / 2つの決まった言い方の両方に入る
`, 10)
