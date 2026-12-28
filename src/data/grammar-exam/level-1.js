// 入試をもとにした文法・語法の問題（1級の12単元）。書き方は build.js。
import { examQuestions } from './build.js'

export const GRAMMAR_EXAM_1 = examQuestions('1', `
# tense|時制・相
c@c5-1 This is the third time you ___ me the same question.
> ask / are asking / *have asked / had asked
= あなたが私に同じ質問をするのは、これで3回目です。
~ This is the 〜 time のうしろの完了形
! This is the third time のうしろは「今までに3回」という経験なので have asked とします。
- 習慣を表す形で、これまでの回数を表せない / 今の動作だけを表し、これまでの回数を表せない / 今までに重ねた回数を表している / 過去の基準がなく、This is と時が合わない

c@cr-2 The moment I touched the plate, I knew I ___ a mistake.
> have made / *had made / make / would make
= 皿に触れたとたんに、しまったと思いました。
~ 気づいた時より前の誤り
! 気づいたのは過去で、誤りをしたのはその直前です。過去の基準より前のことなので had made とします。
- 今とつながる形で、過去の knew と時が合わない / 気づくより前にした誤りを表している / 習慣を表す現在形で、knew と時が合わない / これからすることになり、内容が合わない

u@cs-4 It will not be ___ before the snow melts.
> far / late / *long / soon
= まもなく雪がとけるでしょう。
~ setPhrase:まもなく〜するは It will not be long before
! It will not be long before 〜 は「〜するまでに長くはかからない→まもなく〜する」です。before の中は現在形です。
- 距離を表す語で、この言い方には使わない / 「遅い」の意味で、この言い方には使わない / 「長くかからない」から「まもなく」の意味になる / 「まもなくではない」となり、内容が反対になる

o@ch-4 I had hoped to see you before you left.
= 出発なさる前にお会いしたいと思っていたのですが。
~ 実現しなかった希望の had hoped
! had hoped to 〜 は「〜したいと思っていたのだが（できなかった）」です。before のうしろは過去形の you left です。

o@cb-2 I have been meaning to call you for weeks.
+ meant
= 何週間も前から、あなたに電話しようと思っていました。
~ 状態の動詞でも進行形にする場合
! mean to 〜「〜するつもりだ」は、続く気持ちを表すとき have been meaning to とします。meant は使いません。

e@c5-3 {Hardly a day} {*passed=>passes} without {my thinking} of {my hometown} these days.
= このごろは、ふるさとのことを思わない日はほとんどありません。
~ these days と動詞の時
! these days「このごろ」のことなので現在形にします。passed を passes に直します。
- 「ほとんど一日も〜ない」の主語で正しい / 「このごろ」のことなので passes にする必要がある / 意味上の主語が付いた動名詞で正しい / 「ふるさと」を表す語句で正しい

e@cb-3 {By} {the end of} this year, {the company} {*has existed=>will have existed} for a century.
= 今年の終わりで、その会社はちょうど100年続いたことになります。
~ 未来の期限までの継続
! 「今年の終わりまでに」という未来の基準があります。has existed を will have existed に直します。
- 「〜までには」と期限を表す前置詞で正しい / 「〜の終わり」を表す語句で正しい / 単数の主語として正しく使われている / 未来の基準までの継続なので will have existed にする必要がある

r@cr-4 I was to have met her at the airport.
> I met her at the airport as planned. / *I planned to meet her at the airport, but I didn’t. / I happened to meet her at the airport. / I must meet her at the airport.
= 私は空港で彼女に会うはずでした。
~ was to have は実現しなかった予定
! was to have＋過去分詞は「〜するはずだったが、しなかった」です。予定が実現しなかったことを表します。
- 予定どおりに会ったことになり、内容が反対になる / 会う予定が実現しなかったので同じ内容になる / たまたま会ったことになり、内容がちがう / これからの義務の話になり、内容がちがう

d@se-4 A: I heard you moved to Kobe. / B: Yes. ___
> I live there when I was two years. / It is two years I had lived there. / I will live there since two years. / *It’ll be two years next month since we came here.
= A: 神戸に引っこしたそうですね。 B: はい。来月で、ここに来て2年になります。
~ 期間を It will be 〜 since で言う
! 「来月で2年になる」は It will be two years next month since 〜 です。since の中は過去形の came です。
- 時の形が合わず、自分が2歳だという意味にもなる / 今までの期間なのに had が使われ、つなぎの語もない / 未来の形と since の組み合わせが合わない / 来月で2年になることを正しい形で伝えている

f@ai-4 By the time the firefighters arrived, the house had already ___ to the ground. (burn)
> burning / burn / *burned / being burned
= 消防士が着いたときには、家はもう焼け落ちていました。
~ had already のうしろの過去分詞
! 着いた時より前に終わっていた動作です。had のうしろを過去分詞の burned にします。
- been がないので ing 形は置けない / had のうしろに原形は置けない / 着くより前に焼け落ちたことを表している / had のうしろに being は置けない

# hedging|助動詞・推量
c@c5-1 There ___ to be some misunderstanding between us.
> is seemed / *seems / must / may
= 私たちの間には、何か誤解があるようです。
~ There seems to be でやわらかく言う
! There seems to be 〜 は「〜があるようだ」と断定をさける言い方です。うしろに to be が続くので seems を選びます。
- seem は「〜のようだ」の意味で、受け身にしない動詞になる / to be につながり「〜があるようだ」とやわらかく言う / 助動詞なのでうしろに to は続けられない / 助動詞なのでうしろに to を続けられない

c@cr-2 The results ___ well be explained by a difference in age.
> should have / *could / ought / are
= その結果は、年れいのちがいで十分に説明できるかもしれません。
~ could well は「十分に〜かもしれない」
! could well＋原形は「十分に〜する可能性がある」と控えめに推量します。うしろの be につながる could を選びます。
- have のうしろに原形の be は置けない / 可能性が十分あることを控えめに述べている / うしろに to が必要なので be につながらない / be動詞が重なってしまう

u@ri-4 The rumor is ___ to be true.
> possible / *unlikely / impossible of / probable
= そのうわさは本当ではなさそうです。
~ verbForm:〜しそうにないは be unlikely to
! 物事や人を主語にして to＋原形を続けられるのは likely と unlikely です。「本当ではなさそうだ」なので unlikely にします。
- possible は It is possible that の形で推量を表す / 物事を主語にして「〜しそうにない」を表せる / of が余分で、to be につながらない / probable は It is probable that の形で使う

o@ch-4 It would seem that the plan needs more time.
= その計画にはもっと時間が必要なように思われます。
~ It would seem that の控えめな言い方
! It seems that に would を加えると、さらに控えめになります。that のうしろは the plan needs と続けます。

o@cb-2 She might possibly have misunderstood what I said.
+ had
= 彼女は、もしかすると私の言ったことを誤解したのかもしれません。
~ might possibly have の並び
! 副詞 possibly は助動詞 might と have の間に置きます。助動詞のうしろなので had は使いません。

e@c5-3 It is {*probable for=>probable that} {the price of oil} {will rise} {again}.
= 石油の価格は、おそらくまた上がるでしょう。
~ probable のうしろは that＋文
! probable は It is probable that＋文の形で推量を表します。for を that に直します。
- うしろに文が続くので probable that にする必要がある / 「石油の値段」を表す主語で正しい / これからのことを表す動詞で正しい / 「また」を表す副詞で正しい

e@cb-3 He {*must be left=>must have left} already, {for} {his coat} is {not here}.
= コートがここにないので、彼はもう帰ったにちがいありません。
~ 根拠のある過去の推量
! 今コートがないことから、前に帰ったと推量しています。must have left に直します。
- 前のことの推量なので must have left にする必要がある / 根拠を付け足す接続詞で正しい / 根拠になる文の主語で正しい / 「ここにない」を表す語句で正しい

r@cr-4 I dare say you are tired.
> I am brave enough to say that you are tired. / *You are probably tired. / I don’t dare to say you are tired. / You must not be tired.
= おそらくお疲れでしょう。
~ I dare say は「おそらく」
! I dare say は「おそらく〜だろう」と相手のことを推量する言い方です。「あえて言う」と訳さないようにします。
- 「勇気を出して言う」となり、内容がちがう / 「おそらく疲れている」と推量していて同じ内容になる / 言う勇気がないとなり、内容がちがう / 疲れてはいけないとなり、内容がちがう

d@se-4 A: Is this painting by Monet? / B: ___ I’m not an expert, though.
> It must to be his. / It is certain being his. / *It could well be his. / It had be his.
= A: この絵はモネの作品ですか。 B: その可能性は十分あります。私は専門家ではありませんが。
~ 専門家でない人の控えめな答え
! 「専門家ではない」と言っているので、断定をさけた言い方が合います。It could well be 〜 は「十分〜でありうる」です。
- must のうしろに to は付けない / certain のうしろの形が正しくない / 可能性があると控えめに答えていて合う / had のうしろの形が正しくない

f@ai-4 The witness is likely to have ___ the two men. (confuse)
> confuse / *confused / confusing / be confused
= その目撃者は、2人の男性を取りちがえた可能性が高いです。
~ be likely to have のうしろ
! 前に取りちがえたことを今推量しています。to have のうしろなので過去分詞の confused とします。
- have のうしろに原形は置けない / 前にした可能性の高いことを表している / been がないので ing 形は置けない / have のうしろに原形の be は置けない

# subjunctive|仮定法・語法
c@c5-1 It is vital that he ___ informed of the decision.
> to be / being / *be / been
= 彼にその決定を知らせることが、きわめて重要です。
~ vital のうしろの原形
! vital「きわめて重要な」のうしろの that では、主語に関係なく動詞を原形にします。be informed とします。
- that の中の主語のうしろに to＋原形は置けない / be動詞の ing 形だけでは文の動詞にならない / 必要な内容を表す原形になっている / 過去分詞だけでは文の動詞にならない

c@cr-2 ___ it were not for your support, we could not continue.
> Were / Unless / *If / Had
= もしあなたの支えがなければ、私たちは続けられないでしょう。
~ if が残った形と倒置の形
! うしろが it were と〈主語＋動詞〉の順です。倒置していないので、接続詞の If で始めます。
- 前に出すなら were it と並び、were が2つにはならない / unless と not が重なり、内容が反対になる / うしろの it were not for につながる正しい形 / うしろに been がないので、had では始められない

u@ri-4 He treats me as ___ I were a child.
> like / *though / so / such
= 彼は、まるで私が子どもであるかのように扱います。
~ setPhrase:まるで〜のようには as though
! as though は as if と同じ「まるで〜のように」です。事実とちがうことなので I were と続いています。
- as like という言い方は使わない / as though で「まるで〜のように」になる / as so という言い方は使わない / as such は「そのようなものとして」で、文を続けない

o@ch-4 If only I had listened to my parents then!
= あのとき両親の言うことを聞いてさえいればなあ。
~ If only＋had＋過去分詞
! If only は I wish よりも強い後悔を表します。過去のことなので I had listened to と続けます。

o@cb-2 Should you change your mind, let us know immediately.
+ if
= 万一気が変わりましたら、すぐにお知らせください。
~ if を省いた Should you
! If you should change の if を省くと、should が前に出ます。Should you change の順なので if は使いません。

e@c5-3 {The judge} {ordered} that {the money} {*to be returned=>be returned} immediately.
= 裁判官は、その金を直ちに返すよう命じました。
~ order that の中は to のない原形
! order「命じる」の that の中は〈主語＋原形〉です。to be returned の to を取ります。
- 命じた人を表す主語で正しい / 過去に命じたことを表す動詞で正しい / that の中の主語になる名詞で正しい / that の中なので be returned にする必要がある

e@cb-3 {Had we} known {the truth}, we {*will not have signed=>would not have signed} {the contract}.
= 真実を知っていたら、私たちはその契約書に署名しなかったでしょう。
~ 倒置の仮定に合う結果の形
! Had we known は過去の事実とちがう仮定です。うしろは would not have signed にします。
- if を省いて had を前に出した形で正しい / known の目的語になる名詞で正しい / 過去の仮定の結果なので would not have signed にする必要がある / 署名した物を表す語句で正しい

r@cr-4 But for his quick action, the fire would have spread.
> He acted quickly, but the fire spread. / The fire spread because he didn’t act quickly. / *Because he acted quickly, the fire did not spread. / If he acts quickly, the fire will not spread.
= 彼のすばやい行動がなかったら、火は広がっていたでしょう。
~ But for の仮定を理由の文に直す
! 実際にはすばやく行動したので、火は広がりませんでした。But for の文を because の事実に直します。
- 火が広がったことになり、事実と反対になる / 行動しなかったことになり、事実と反対になる / すばやい行動のおかげで広がらなかった事実を表す / これからの話になり、時がちがう

d@ri-3 A: I’m thinking of quitting my job. / B: ___
> If I am you, I won’t. / If I had been you, I don’t. / *If I were you, I’d think it over. / Were I you if, I would.
= A: 仕事をやめようと思っているんです。 B: 私だったら、よく考えてみますね。
~ If I were you で助言する
! If I were you, I’d 〜 は「私があなたなら〜する」という助言です。今の仮定なので were と would を使います。
- 事実とちがう仮定なのに現在形になっている / 前とうしろの形がそろっていない / 今の仮定を正しい形で表し、助言になっている / 倒置と if が重なり、位置も正しくない

f@ai-4 Suppose you ___ the last person on Earth, what would you do? (be)
> are being / been / being / *were
= もしあなたが地球上の最後の1人だとしたら、何をしますか。
~ suppose のうしろの仮定の形
! うしろが would you do なので、事実とちがう仮定です。be は were にします。
- 今の一時的なようすを表し、仮定にならない / 過去分詞だけでは文の動詞にならない / be動詞の ing 形だけでは文の動詞にならない / 事実とちがう今の仮定を表している

# optative|祈願文
c@c5-1 ___ you both live long and happily!
> Can / *May / Do / Will
= お二人が末長く幸せに暮らされますように。
~ May＋主語＋原形の願い
! 〈May＋主語＋原形〉は「〜でありますように」という願いを表します。結婚式などの改まった場面で使います。
- 能力や許可をたずねる形になってしまう / 主語の前に出て、願いを表している / 質問の形になり、願いを表せない / 意志や未来をたずねる形になってしまう

c@cr-2 Heaven ___ that such a thing should happen!
> forbids / *forbid / forbidding / forbade to
= そんなことが絶対に起こりませんように。
~ 願いの文では原形を使う
! Heaven forbid は「（神が）禁じますように→起こりませんように」です。願いの文なので s を付けず forbid とします。
- 事実を述べる形になり、願いを表せない / 主語が単数でも原形のまま願いを表している / be動詞がないので文の動詞にならない / 過去の形になり、to も余分になる

u@ri-4 May you ___ in all your efforts!
> success / successful / *succeed / succeeding
= あなたの努力がすべて実りますように。
~ verbForm:願いを表す may 主語 のうしろは動詞の原形
! May you のうしろは動詞の原形です。「〜に成功する」は succeed in 〜 で、in all your efforts につながります。
- 名詞なので、文の動詞にならない / 形容詞なので、be がないと使えない / May you のうしろに置く動詞の原形になっている / be動詞がないので文の動詞にならない

o@ch-4 May the new year bring you much happiness.
= 新しい年があなたに多くの幸せをもたらしますように。
~ May＋主語＋bring 人 物
! May のうしろに主語 the new year、原形 bring を置きます。bring you much happiness は「人」「物」の順です。

o@cb-2 Long may our friendship continue!
+ does
= 私たちの友情が末長く続きますように。
~ Long を前に出した願いの文
! Long may＋主語＋原形は「末長く〜しますように」です。may を主語の前に置くので、does は使いません。

e@c5-3 {May} {your dreams} {*comes=>come} {true}!
= あなたの夢がかないますように。
~ 願いの文の動詞に s は付けない
! May で始まる願いの文では、動詞は原形です。comes の s を取って come とします。
- 願いを表して主語の前に出る語で正しい / 願いの文の主語として正しい語句 / 願いの文なので原形の come にする必要がある / come true で「かなう」となり正しい

e@cb-3 {Peace} {*is=>be} {with you} and {your people}!
= あなたと仲間の人々に平和がありますように。
~ 願いの文で原形のまま使う be
! Peace be with you は「平和があなたとともにありますように」という願いです。事実ではないので原形の be にします。
- 願いの文の主語として正しく使われている / 願いの文なので原形の be にする必要がある / 「あなたとともに」を表して正しい / and で並ぶ2つ目の相手で正しい

r@cr-4 May he rest in peace.
> He may be taking a rest. / He is allowed to rest. / *I hope that he will rest in peace. / He rested peacefully.
= 彼が安らかに眠られますように。
~ 願いの may と推量の may
! May he 〜 と may が前に出ているので願いの文です。I hope that he will 〜 と言いかえられます。
- 「休んでいるかもしれない」と推量になってしまう / 「休んでもよい」と許可になってしまう / 安らかに眠ることを願っていて、同じ内容になる / 過去の事実になり、願いを表していない

d@se-4 A: Today is our wedding anniversary. / B: Congratulations! ___
> You may have many happy years ago. / *May you have many more happy years together! / May have you happy many years! / Do you may have happy years?
= A: 今日は私たちの結婚記念日なんです。 B: おめでとうございます。これからも末長くお幸せに。
~ お祝いの言葉を May you で言う
! お祝いのあとに願いを続けています。May you have 〜 と may を主語の前に出し、原形の have を続けます。
- 推量の順で、ago とも合わず願いにならない / may を前に出し、これからの幸せを願っている / May のすぐ後ろは主語 you。have を先に置けない / 質問の形になり、助動詞も重なっている

f@ai-4 Long ___ the spirit of our team! (live)
> lives / living / to live / *live
= 私たちのチームの精神が、いつまでも続きますように。
~ 決まった願いの言葉の動詞
! Long live 〜! は「〜がいつまでも生き続けますように・〜ばんざい」です。願いの文なので live を原形のまま使います。
- 事実を述べる形になり、願いを表せない / be動詞がないので文の動詞にならない / to＋原形では願いの文を作れない / 願いを表す原形のまま使っている

# inversion|倒置・強調
c@c5-1 Not until the 1990s ___ widely used.
> the Internet became / became the Internet / *did the Internet become / the Internet did become
= 1990年代になって初めて、インターネットは広く使われるようになりました。
~ Not until＋時の語句のうしろ
! Not until the 1990s が前に出ると、うしろは倒置です。過去の一般動詞なので did the Internet become とします。
- 否定の語句が前にあるので倒置が必要になる / 一般動詞をそのまま主語の前には出せない / did を主語の前に出した正しい倒置になる / did が主語のうしろにあり、倒置になっていない

c@cr-2 ___ did the scientist know that her work would change the world.
> Few / *Little / A little / Less of
= その科学者は、自分の研究が世界を変えることになるとは少しも知りませんでした。
~ 倒置を起こす否定の副詞
! 動詞 know を打ち消して「少しも〜ない」とするのは副詞の Little です。前に出ると did the scientist know と倒置します。
- 数えられる名詞に使い、動詞を打ち消せない / 「少しも〜ない」と打ち消し、倒置を起こしている / 「少しは」と肯定の意味で、倒置を起こさない / of が余分で、文がつながらない

u@ri-4 In no ___ should this information be made public.
> way of / time / *case / place that
= どんな場合でも、この情報を公にしてはいけません。
~ setPhrase:決して〜ないは in no case
! in no case は「どんな場合でも〜ない」という強い否定です。文の始めに出るので should this information と倒置します。
- of が余分で、うしろの倒置につながらない / in no time は「すぐに」の意味になってしまう / in no case で「決して〜ない」と否定している / that が余分で、うしろの倒置につながらない

o@ch-4 Not once did he admit that he was wrong.
= 彼は一度も自分が間違っていたと認めませんでした。
~ Not once のうしろの倒置
! Not once「一度も〜ない」が前に出ているので did he admit と倒置します。that の中はふつうの順です。

o@cb-2 Only by working together can we solve this problem.
+ we’re
= 協力することによってのみ、私たちはこの問題を解決できます。
~ Only by 〜ing のうしろの倒置
! Only by working together を前に出したので can we solve と倒置します。we’re は動詞が重なるので使いません。

e@c5-3 {Nowhere} else {*you will find=>will you find} {such} kind {people}.
= これほど親切な人々は、ほかのどこにも見つからないでしょう。
~ Nowhere のうしろの助動詞の位置
! Nowhere「どこにも〜ない」が前に出ています。you will find を will you find と倒置にします。
- 否定の意味を持つ副詞で正しい / 否定の語が前にあるので will you find にする必要がある / 形容詞＋複数名詞の前に置く語で正しい / 「人々」を表す複数の名詞で正しい

e@cb-3 {On the wall} {*was hanging=>were hanging} {several} portraits {of} the founders.
= 壁には、創立者たちの肖像画がいくつか掛かっていました。
~ うしろにある主語の数
! 主語は、うしろの several portraits で複数です。was hanging を were hanging に直します。
- 前に出した場所の語句で正しい / うしろの主語が複数なので were hanging にする必要がある / 数えられる複数の名詞に合う語で正しい / 「〜の」を表す前置詞で正しい

r@cr-4 Never have I been so moved by a speech.
> *This speech moved me more than any other. / I have never been to a speech. / I was not moved by the speech. / I never give moving speeches.
= スピーチにこれほど感動したことはありません。
~ never 〜 so は「今までで最も」
! 「これほど感動したことは一度もない」は「今までで最も感動した」という意味です。比較級の文に言いかえられます。
- ほかのどのスピーチより感動したので同じ内容になる / スピーチに行ったことがないとなり、内容がちがう / 感動しなかったとなり、内容が反対になる / 自分がするスピーチの話になり、内容がちがう

d@cb-1 A: Did your brother apologize to you? / B: No. ___
> Not a word he said about it. / *Not a word did he say about it. / Not a word said he did about it. / He said not did a word.
= A: お兄さんはあなたにあやまりましたか。 B: いいえ。そのことについては一言も言いませんでした。
~ 不満を否定語の倒置で強める
! Not a word を前に出して「一言も」を強めています。うしろは did he say と倒置します。
- 否定の語句が前にあるのに倒置していない / 「一言も言わなかった」と正しい倒置で強めている / 動詞の順番が正しくなく、意味が通らない / did の位置が正しくなく、意味が通らない

f@ai-4 So loudly did he ___ that everyone turned around. (shout)
> shouted / shouting / *shout / shouts
= 彼がとても大声で叫んだので、みんなが振り向きました。
~ So＋副詞の倒置のうしろの動詞
! So loudly が前に出て did he と倒置しています。did があるので動詞は原形の shout です。
- did のうしろに過去形は置けない / did のうしろに ing 形は置けない / did he のうしろに置く正しい原形になる / did のうしろに s の付いた形は置けない

# emphasis|強調・倒置
c@c5-1 It ___ only when he got sick that he valued his health.
> is / *was / has / did
= 病気になって初めて、彼は健康の大切さを知りました。
~ It was only when 〜 that の時
! 強調構文の be動詞です。うしろの got と valued が過去なので It was とそろえます。
- うしろの got や valued と時がそろわない / 過去の内容にそろえた強調構文になっている / 強調構文は be動詞で作るので has は使わない / 強調構文は be動詞で作るので did は使わない

c@cr-2 Such ___ his surprise that he dropped his cup.
> did / were / *was / had
= 彼のおどろきはとても大きくて、カップを落としてしまいました。
~ Such＋be動詞＋主語＋that
! His surprise was such that 〜 の such を前に出した形です。主語 his surprise は単数なので was とします。
- 一般動詞がないので did は使えない / 主語の his surprise は単数なので合わない / such を前に出したあとの正しい be動詞になる / 過去分詞がないので had は使えない

u@ri-4 His explanation was ___ from satisfactory.
> apart / *far / away / distant
= 彼の説明は、満足できるものからはほど遠いものでした。
~ setPhrase:決して〜ないは far from
! far from 〜 は「〜からほど遠い→決して〜ではない」と否定を強めます。not at all に近い意味です。
- apart from は「〜は別として」の意味になる / far from で「決して〜ではない」になる / away from は実際の距離を表し、否定を強めない / distant from は実際の距離を表し、否定を強めない

o@ch-4 What little money he had was spent on books.
= 彼はわずかばかりのお金を、全部本に使いました。
~ what little＋名詞＋主語＋動詞
! what little money he had は「わずかだが持っていたお金すべて」です。これが主語になり was spent と続きます。

o@cb-2 It is precisely this point that I disagree with.
+ what
= 私が賛成できないのは、まさにこの点です。
~ 強める語句の前に precisely
! It is と that の間に this point を置き、precisely「まさに」でさらに強めます。what は使いません。

e@c5-3 {It was} not what he said {but} {the way} {*how=>that} he said it that hurt me.
= 私を傷つけたのは、彼が言ったことではなく、言い方でした。
~ the way と how は重ねない
! 「〜の仕方」は the way (that) か how のどちらか一方です。how を that に直します。
- 強調構文の始まりとして正しい / not A but B を作る語で正しい / 「仕方」を表す名詞で正しい / the way と重なるので that にする必要がある

e@cb-3 The findings {*does indicate=>do indicate} {that} {further} research {is needed}.
= その調査結果は、さらに研究が必要なことを確かに示しています。
~ 強める do を主語の数に合わせる
! 主語 The findings は複数です。動詞を強めるのは does ではなく do なので、do indicate とします。
- 主語が複数なので do indicate にする必要がある / 示す内容を続ける接続詞で正しい / 「さらなる」を表す形容詞で正しい / 「必要とされる」受け身の形で正しい

r@cr-4 The problem is far from being solved.
> The problem has almost been solved. / The problem was solved long ago. / *The problem has not been solved at all. / The problem is easy to solve.
= その問題は、解決にはほど遠い状態です。
~ far from を強い否定に直す
! far from being solved は「解決されることからほど遠い」です。not 〜 at all を使った強い否定と同じ内容です。
- ほとんど解決したことになり、内容が反対になる / 前に解決したことになり、内容が反対になる / まったく解決していないとなり、同じ内容になる / 解決しやすさの話になり、内容がちがう

d@se-4 A: Who told you that story? / B: ___
> It was Ken himself which told me so. / *It was none other than Ken himself. / It was no one but than Ken. / It was other none than Ken.
= A: その話はだれから聞いたのですか。 B: ほかでもないケン本人からです。
~ none other than で人を強める
! none other than 〜 は「ほかでもない〜」と、意外な人や有名な人を強める言い方です。himself でさらに強めています。
- 人を強めているので which は使えない / 「ほかでもない本人だ」と正しい形で強めている / but と than が重なり、形が正しくない / 語順が正しくなく、意味が通らない

f@ai-4 Among the documents ___ a letter written by the king himself. (be)
> were / *was / being / been
= その書類の中に、国王自身が書いた手紙が1通ありました。
~ 前に出した語句でなく主語に合わせる
! 主語はうしろの a letter で単数です。前の the documents に合わせず、was とします。
- 前の the documents に合わせてしまっている / うしろの主語 a letter に合う単数の形になる / 文の動詞が必要なので ing 形は使えない / 過去分詞だけでは文の動詞にならない

# relapp|関係詞応用
c@c5-1 The speed ___ which technology changes is amazing.
> in / on / *at / for
= 技術が変化する速さは、おどろくべきものです。
~ speed と組む前置詞
! 「〜の速さで」は at a speed です。その at を関係代名詞の前に出して at which とします。
- 速さを表すとき、speed とは組まない / speed と組んで速さを表すことはできない / at the speed の at が which の前に出ている / 「〜のために」の意味で、速さを表せない

c@cr-2 There are few cases ___ this rule does not apply.
> which / *where / what / whose
= この規則が当てはまらない場合はほとんどありません。
~ case を受ける where
! うしろは足りない物のない文です。case「場合」や situation「状況」も場所のように考え、where で受けます。
- うしろの文に足りない物がないので使えない / 「その場合に」の働きで、うしろの文をつなぐ / 前に cases があるので、先行詞をふくむ語は使えない / うしろに持ち物を表す名詞が必要になる

u@ri-4 Such books ___ you need are in the library.
> which / *as / that are / what
= あなたが必要とするような本は、図書館にあります。
~ setPhrase:〜するような…は such … as
! 先行詞に such が付くときは as を関係代名詞として使います。such books as you need で「あなたが必要とするような本」です。
- such の付いた名詞は which では受けない / such と組んで関係代名詞の働きをしている / are が余分で、文がつながらない / 前に books があるので、先行詞をふくむ語は使えない

o@ch-4 As is often the case, he arrived late again.
= よくあることですが、彼はまた遅れて来ました。
~ 文全体を受ける as
! as はあとの文全体を受ける関係代名詞です。As is often the case を「よくあることだが」と先に置きます。

o@cb-2 He offered me more money than was necessary.
+ what
= 彼は、必要以上のお金を私に差し出しました。
~ 関係代名詞の働きをする than
! than が was necessary の主語の働きもしています。more money than was necessary の順で、what は使いません。

e@c5-3 {The research}, {the results} {*of that=>of which} {were published} yesterday, took ten years.
= その研究は、結果が昨日発表されましたが、10年かかりました。
~ 前置詞のうしろの関係代名詞
! 前置詞のうしろやコンマのあとに、関係代名詞の that は置けません。of which に直します。
- 主語の中心になる名詞で正しい / 「その結果」を表す語句で正しい / 前置詞のうしろなので of which にする必要がある / 結果が「発表された」受け身の形で正しい

e@cb-3 {There was} {no one} {in the village} {*but didn’t know=>but knew} his name.
= その村で、彼の名前を知らない人はいませんでした。
~ 否定をふくむ関係代名詞の but
! no one 〜 but は「…しない人はいない」です。but が否定をふくむので didn’t は重ねず but knew とします。
- 「〜がいた」を表す形で正しい / 否定の意味を持つ主語で正しい / 場所を表す語句で使われていて正しい / but が否定をふくむので knew にする必要がある

r@cr-4 There is no rule that does not have exceptions.
> *Every rule has exceptions. / No rule has exceptions. / Some rules have no exceptions. / Exceptions are not rules.
= 例外のない規則はありません。
~ 二重の否定を every に直す
! 「例外を持たない規則はない」は「どの規則にも例外がある」という意味です。否定が2つで強い肯定になります。
- どの規則にも例外があるとなり、同じ内容になる / 例外がまったくないとなり、内容が反対になる / 例外のない規則もあるとなり、内容がちがう / 例外と規則のちがいの話になり、内容がちがう

d@se-4 A: Did the meeting go well? / B: No. We’ve reached a point ___
> which nobody agrees. / what nobody agrees. / *where nobody can agree on anything. / that nobody agrees on it.
= A: 会議はうまくいきましたか。 B: いいえ。だれも何にも賛成できない所まで来てしまいました。
~ a point where で状況を説明する
! point「段階・点」を場所のように考え、where で受けます。うしろは足りない物のない文です。
- うしろの文に足りない物がないので使えない / 前に a point があるので、先行詞をふくむ語は使えない / 「だれも賛成できない段階」と正しく説明している / that と it が重なり、文がつながらない

f@ai-4 She is the only one of the students who ___ fluent Arabic. (speak)
> speak / *speaks / speaking / to speak
= 彼女は、その学生たちの中でアラビア語を流ちょうに話すただ1人の人です。
~ the only one of 〜 who のうしろの動詞
! who が受けるのは the only one「ただ1人」で単数です。直前の students に合わせず speaks とします。
- 直前の students に合わせてしまっている / 先行詞の the only one に合う単数の形になる / be動詞がないので who のうしろの動詞にならない / who のうしろの動詞に to＋原形は使えない

# comparison|高度比較
c@c5-1 He is not ___ interested in politics as his sister.
> as more / *as / more / much
= 彼は、お姉さんほど政治に興味がありません。
~ not as 〜 as の1つ目
! うしろの as と組んで「…ほど〜ない」を作ります。interested の前に as を置き not as interested as とします。
- as と more を重ねることはできない / うしろの as と組んで「…ほど〜ない」を表している / 比較級なら、うしろは than になる / うしろの as と組むことができない

c@cr-2 The sequel is ___ inferior to the original.
> more / *decidedly / very much more / most
= その続編は、明らかに前の作品より劣っています。
~ inferior に more は付けない
! inferior to「〜より劣った」はそれだけで比較の意味を持ちます。more は付けず、副詞 decidedly「明らかに」で強めます。
- inferior がもう比較の意味を持つので重ねない / 副詞で「明らかに」と強めていて正しい / more をふくむので、比較の意味が重なってしまう / inferior がもう比較の意味を持つので最上級にしない

u@ri-4 I ___ reading to watching television.
> like / rather / *prefer / would better
= 私はテレビを見るより本を読むほうが好きです。
~ verbForm:BよりAが好きは prefer A to B
! prefer A to B は「BよりAが好きだ」です。than ではなく to で比べ、A と B の形を reading / watching とそろえます。
- like なら better than が必要になる / 副詞なので、文の動詞にならない / prefer A to B の決まった形になっている / would better という言い方は使わない

o@ch-4 The older he grew, the wiser he became.
= 年をとるにつれて、彼はかしこくなりました。
~ the 比較級＋主語＋動詞の対
! 〈the＋比較級＋主語＋動詞〉を2つ並べます。The older he grew と the wiser he became で形がそろいます。

o@cb-2 Nothing is more important than good health.
+ most
= 健康ほど大切なものはありません。
~ Nothing＋比較級＋than
! 「〜ほど…なものはない」は Nothing is more important than 〜 です。than があるので most は使いません。

e@c5-3 His salary is {much} {higher than} {*his colleagues=>those of his colleagues}, {which} makes them jealous.
= 彼の給料は同僚たちの給料よりずっと高く、それが同僚たちをうらやましがらせています。
~ 給料と人を比べない
! 比べるのは「給料」と「給料」です。同僚は複数なので those of his colleagues（同僚たちの給料）とします。
- 比較級を強める語で正しい / 給料の高さを比べる形で正しい / 給料どうしを比べるので those of を補う必要がある / 前の内容全体を受ける語で正しい

e@cb-3 {The project} {took} {twice} {*longer as=>as long as} we had planned.
= その計画は、予定の2倍の時間がかかりました。
~ 倍数のうしろの as 〜 as
! 「〜の2倍の長さ」は twice as long as です。longer と as を組み合わせることはできません。
- 「計画」を表す主語の名詞で正しい / 時間がかかったことを表す過去形で正しい / 「2倍」を表す語で正しい / 倍数のうしろなので as long as にする必要がある

r@cr-4 He is second to none in mathematics.
> He is the second best student in mathematics. / There are two students better than him. / *No one is better than he is at mathematics. / He is not good at mathematics.
= 彼は数学ではだれにも負けません。
~ second to none は「だれにも負けない」
! second to none は「だれの次でもない→だれにも負けない」です。「2番目」の意味ではありません。
- 2番目に得意だとなり、内容がちがう / 上に2人いることになり、内容がちがう / 彼より上の人はいないとなり、同じ内容になる / 得意でないことになり、内容が反対になる

d@se-4 A: Shall we take a taxi or walk? / B: ___
> I’d sooner to walk as take a taxi. / *I’d sooner walk than take a taxi. / I’d walk sooner to a taxi. / Sooner I walk than taxi me.
= A: タクシーに乗りますか、それとも歩きますか。 B: タクシーに乗るより歩きたいです。
~ would sooner A than B で選ぶ
! would sooner A than B は would rather A than B と同じ「BするよりAしたい」です。A と B は原形にします。
- to が余分で、as とも組まない / 原形をそろえて、歩くほうを選んでいる / 比べる物の形がそろっていない / 語順が正しくなく、意味が通らない

f@ai-4 The situation is getting ___ and worse. (bad)
> bad / badly / worst / *worse
= 状況はますます悪くなっています。
~ 比較級 and 比較級の不規則な形
! 「ますます〜」は比較級を and でくり返します。bad の比較級は worse なので worse and worse です。
- もとの形なので、うしろの worse とそろわない / 副詞なので、うしろの worse とそろわない / 最上級なので、うしろの worse とそろわない / うしろの worse とそろう正しい比較級になる

# agreement|主語と動詞の一致
c@c5-1 The number of applicants ___ risen sharply this year.
> have / *has / are / is
= 今年は志願者の数が急に増えました。
~ the number と完了形
! 主語の中心は The number で単数です。うしろの risen につながる完了形にするので has を選びます。
- 直前の applicants に合わせてしまっている / 中心の The number に合い、完了形を作っている / 直前の applicants に合わせ、risen にもつながらない / risen は「増えた」の意味で、受け身や is とは合わない

c@cr-2 What we need most ___ more teachers and smaller classes, not new buildings.
> being / to be / *is / been
= 私たちが最も必要としているのは、新しい建物ではなく、より多くの教師とより少人数のクラスです。
~ 長い主語のうしろの文の動詞
! What we need most が主語で、文の動詞がまだありません。1つのまとまりとして is で受けます。
- 文の動詞が必要なので ing 形は使えない / 文の動詞の位置に to＋原形は置けない / 主語のまとまりを受ける文の動詞になっている / 過去分詞だけでは文の動詞にならない

u@ri-4 Many a student ___ made this mistake.
> have / *has / are / were
= 多くの学生がこの間違いをしてきました。
~ setPhrase:多くの〜は many a＋単数名詞
! many a student は「多くの学生」の意味ですが、形は単数です。動詞も has と単数で受けます。
- 意味につられて複数にしてしまっている / many a＋単数名詞に合う単数の形になっている / 複数の形で、made にもつながらない / 複数の過去の形で、made にもつながらない

o@ch-4 One in five students works part-time after school.
= 5人に1人の学生が放課後にアルバイトをしています。
~ one in 〜 を単数で受ける
! 主語の中心は One です。five students の複数につられず works とし、part-time、after school の順に続けます。

o@cb-2 Slow and steady wins the race every time.
+ win
= ゆっくり着実に進む者が、いつも競争に勝ちます。
~ and で結んだ1つの考え
! Slow and steady は「着実に進むこと」という1つの考えです。単数で受けるので win ではなく wins とします。

e@c5-3 A series of accidents {*have=>has} {delayed} {the opening} {of the bridge}.
= 一連の事故のために、橋の開通が遅れています。
~ a series of は単数で受ける
! 主語の中心は A series「一連のもの」で単数です。accidents に合わせず has とします。
- 中心の A series に合わせて has にする必要がある / 「遅らせた」の過去分詞で正しい / 「開通」を表す名詞で正しい / 「橋の」と説明する語句で正しい

e@cb-3 {Not only} {the players} {but also} the coach {*were=>was} disappointed with the result.
= 選手たちだけでなく監督も、結果にがっかりしました。
~ but also のうしろに合わせる
! not only A but also B では動詞を B に合わせます。the coach は単数なので was とします。
- but also と組む語句で正しい / 1つ目の主語になる複数の名詞で正しい / not only と組む語句で正しい / B の the coach に合わせて was にする必要がある

r@cr-4 More than one person has complained about the noise.
> Only one person has complained about the noise. / *At least two people have complained about the noise. / No one has complained about the noise. / One more person will complain about the noise.
= 騒音について苦情を言った人は1人だけではありません。
~ more than one は形が単数、意味は2人以上
! more than one person は形に合わせて has で受けますが、意味は「2人以上」です。
- 1人だけになり、内容がちがう / 2人以上が苦情を言ったので同じ内容になる / だれも言っていないとなり、内容が反対になる / これからの話になり、内容がちがう

d@tk-4 A: How is the committee’s work going? / B: ___
> Neither of the plans have ready been. / *Each of the members has a different opinion. / Every members are busy. / All of the work are done.
= A: 委員会の仕事はどうですか。 B: 委員それぞれの意見がちがっているんです。
~ each of を単数で受けて答える
! Each of the members は1人ずつ考えるので has で受けます。every のうしろは単数、the work は数えられない名詞です。
- 語順が正しくなく、意味が通らない / each を単数で受けた正しい形で、ようすを伝えている / every のうしろは単数の名詞にする必要がある / work は数えられないので are では受けない

f@ai-4 The police ___ now looking for the missing child. (be)
> is / be / *are / being
= 警察は今、行方の分からない子どもを探しています。
~ the police は複数で受ける
! the police は「警察の人たち」という複数の意味で使います。動詞は are にします。
- the police は複数の人々を表すので is は合わない / 主語に合わせて形を変える必要がある / 警察の人たちという複数の意味に合っている / 文の動詞が必要なので being だけでは足りない

# determiners|限定詞・数量
c@c5-1 ___ of the information in this article is out of date.
> Many / *Much / A number / Few
= この記事の情報の多くは古くなっています。
~ 数えられない名詞の多さ
! information は数えられない名詞で、動詞も is です。「〜の多く」は Much of the information とします。
- 数えられる複数の名詞に使うので合わない / 数えられない名詞の多さを表し、is にも合う / 数えられる複数の名詞に使う語句になる / 数えられる複数の名詞に使い、意味もちがう

c@cr-2 There were trees on ___ side of the street.
> both / all / *either / every other of
= 通りの両側に木がありました。
~ side が単数なら either
! うしろが単数の side です。either side で「（2つの）どちらの側にも」となり、both なら sides と複数にします。
- うしろの名詞が sides と複数なら使える / 2つの側には使わず、名詞も複数になる / 単数の side に付いて「両側」を表している / of が余分で、side につながらない

u@ri-4 She visits her parents every ___ week.
> another / *other / two / second of
= 彼女は1週間おきに両親を訪ねます。
~ setPhrase:1週間おきには every other week
! every other week は「1週間おきに・2週間に1回」です。every two weeks とも言えますが、その場合は weeks と複数にします。
- every another という言い方は使わない / every other week で「1週間おきに」になる / two を使うなら weeks と複数にする必要がある / of が余分で、week につながらない

o@ch-4 Such a small amount of salt makes little difference.
= そんなに少しの塩では、ほとんどちがいがありません。
~ such a＋形容詞＋名詞が主語
! Such a small amount of salt が主語です。make little difference は「ほとんどちがいがない」という意味です。

o@cb-2 Quite a lot of the money was wasted.
+ many
= そのお金のかなり多くがむだに使われました。
~ quite a lot of を数えられない名詞に
! quite a lot of は「かなり多くの」で、数えられない money にも使えます。many は使えません。

e@c5-3 Most of {*furniture=>the furniture} {in this room} {was made} {by} my grandfather.
= この部屋の家具のほとんどは祖父が作りました。
~ most of のうしろの the
! most of のうしろには the や my の付いた名詞を置きます。furniture を the furniture に直します。
- most of のうしろなので the を補う必要がある / 「この部屋の中の」を表す語句で正しい / 家具が「作られた」受け身の形で正しい / 作った人を表す前置詞で正しい

e@cb-3 {The} committee {gave us} {*many=>a lot of} useful {advice}.
= 委員会は私たちに役に立つ助言をたくさんくれました。
~ advice に many は使わない
! advice は数えられない名詞なので many は使えません。数えられない名詞にも使える a lot of に直します。
- 1つに決まった委員会を表して正しい / 「私たちに与えた」を表す過去形と目的語で正しい / 数えられない名詞なので a lot of にする必要がある / 数えられないので s の付かない形で正しい

r@cr-4 Hardly any of the seats were empty.
> Most of the seats were empty. / All of the seats were empty. / *Almost all of the seats were taken. / Some seats were hard to sit on.
= 空いている席はほとんどありませんでした。
~ hardly any を almost all に直す
! hardly any は「ほとんど〜ない」です。空席がほとんどないので「ほとんどの席が埋まっていた」と同じ内容です。
- ほとんどが空席だったとなり、内容が反対になる / 全部が空席だったとなり、内容が反対になる / ほとんどの席が埋まっていたので同じ内容になる / 座りにくさの話になり、内容がちがう

d@se-4 A: How often does the bus come? / B: ___
> Each ten minute. / Every ten minute. / *Every ten minutes or so. / All ten minutes at a time.
= A: バスはどのくらいの間隔で来ますか。 B: 10分おきくらいです。
~ every＋数＋複数名詞の間隔
! 「10分おきに」は every ten minutes です。数が付くと名詞は複数になります。or so は「〜くらい」です。
- each に数は付けず、名詞の形も正しくない / 数が付くので minutes と複数にする必要がある / 「10分おきくらい」と間隔を正しく答えている / 語の組み合わせが正しくなく、意味が通らない

f@ai-4 Three quarters of the students in this school ___ by train. (come)
> comes / *come / coming / to come
= この学校の生徒の4分の3は電車で通っています。
~ 分数のうしろの名詞に合わせる
! 分数＋of の動詞は、of のうしろの名詞に合わせます。the students は複数なので come のままです。
- 直前の this school に合わせてしまっている / of のうしろの the students に合う複数の形になる / be動詞がないので文の動詞にならない / 文の動詞の位置に to＋原形は置けない

# ellipsis|省略・代用
c@c5-1 He works harder now than he ___ when he was young.
> was / does / *did / had been
= 彼は若いころより、今のほうが熱心に働きます。
~ worked の代わりをする did
! than he worked の worked をくり返す代わりに did を使います。when he was young と過去なので did です。
- 一般動詞 work の代わりに be動詞は使えない / 若いころの話なので現在形は合わない / worked の代わりをして、過去の時にも合う / work の代わりにならず、時も合わない

c@cr-2 Some students came by bus, and ___ on foot.
> other / *others / another / the other’s
= バスで来た生徒もいれば、歩いて来た生徒もいました。
~ came を省いた2つ目の文
! others (came) on foot と、くり返しの came を省いています。Some と対になる複数の代名詞は others です。
- うしろに名詞が必要な形なので使えない / Some と対になり、came を省いた主語になっている / 1人だけを表し、Some と対にならない / 持ち主を表す形で、主語にならない

u@ri-4 She is very kind and, what is ___, very wise.
> most / *more / much / many
= 彼女はとても親切で、そのうえとてもかしこいです。
~ setPhrase:そのうえは what is more
! what is more は「そのうえ・さらに」です。and のうしろにはさまれ、she is がくり返しをさけて省かれています。
- 最上級では「そのうえ」の意味にならない / what is more で「そのうえ」という意味になる / 比較級ではないので「そのうえ」にならない / 数を表す語で「そのうえ」にならない

o@ch-4 Seldom, if ever, does he speak in public.
= 彼が人前で話すことは、たとえあるとしてもめったにありません。
~ if ever をはさんだ倒置
! seldom, if ever, は「たとえあるとしてもめったに〜ない」です。否定の語が前に出たので does he speak と倒置します。

o@cb-2 I can go tomorrow if you want me to.
+ it
= お望みなら、私は明日行くことができます。
~ want 人 to で止める省略
! if you want me to (go) の go を省き、to で終わります。前の動作を受けるのは to なので it は使いません。

e@c5-3 {My opinion} {is different} {from} {*her=>hers}, but I respect it.
= 私の意見は彼女の意見とちがいますが、尊重しています。
~ her opinion の代わりの hers
! 比べているのは意見どうしです。her opinion の代わりになる hers「彼女のもの」に直します。
- 主語になる名詞の語句で正しい / 主語 My opinion に合う「ちがう」の形で正しい / different と組む前置詞で正しい / 「彼女の意見」を1語で表す hers にする必要がある

e@cb-3 If {*treating=>treated} {early}, {the disease} can {be cured}.
= 早く治療されれば、その病気は治すことができます。
~ if のうしろに残る過去分詞
! If it is treated の it is を省いた形です。病気は「治療される」側なので treated とします。
- 病気は治療される側なので treated にする必要がある / 「早く」を表す副詞で使われていて正しい / 主語になる名詞で正しく使われている / 「治される」という受け身の形で正しい

r@cr-4 “Are you going to accept the offer?” “I’m afraid not.”
> The speaker is afraid of the offer. / The speaker will be happy to accept the offer. / *The speaker is sorry to say that he or she will not accept the offer. / The speaker has not heard about the offer.
= 「その申し出を受けますか。」「残念ですが受けません。」
~ I’m afraid not に省かれた内容
! I’m afraid (that I will) not (accept it). を短くした形です。「残念ながら〜しない」という意味になります。
- 申し出をこわがっているとなり、内容がちがう / 喜んで受けるとなり、内容が反対になる / 残念だが受けないと言っていて同じ内容になる / 聞いていないとなり、内容がちがう

d@ri-3 A: Will your team win the final? / B: ___
> I hope it so do certainly. / I am hope so. / I hope to so. / *I certainly hope so.
= A: あなたのチームは決勝で勝つでしょうか。 B: ぜひそうなってほしいです。
~ that 節の代わりの so
! I hope that my team will win. の that 以下を so 1語で表します。certainly は hope の前に置きます。
- it と do が余分で、文がつながらない / hope は動詞なので am は要らない / to が余分で、so につながらない / so が前の内容を受けて、強い願いを表している

f@ai-4 Though ___ in the U.S., he speaks perfect Japanese. (raise)
> raise / *raised / raising / to raise
= アメリカで育てられましたが、彼は完ぺきな日本語を話します。
~ though のうしろの省略
! Though he was raised の he was を省いた形です。「育てられた」側なので過去分詞の raised とします。
- though のうしろに原形だけは置けない / 「育てられた」という受け身の形が残っている / 彼がだれかを育てている意味になってしまう / though のうしろに to＋原形は置けない

# usage|高度語法
c@c5-1 The typhoon ___ great damage to the crops.
> made / gave rise / *did / took
= その台風は作物に大きな被害を与えました。
~ damage と組む動詞
! 「〜に被害を与える」は do damage to 〜 です。過去の話なので did を選びます。
- make damage という言い方は使わない / give rise のうしろには to が必要になる / do damage to の過去の形になっている / take damage は「被害を受ける」で、向きが反対になる

c@cr-2 His lecture left a deep impression ___ the audience.
> at / *on / for / of
= 彼の講義は聴衆に深い印象を残しました。
~ impression と組む前置詞
! 「人に印象を残す」は leave an impression on 人 です。心の上に跡が残ると考えて on を使います。
- impression を受ける人を at では表さない / 印象を受ける人を表す正しい前置詞になる / impression を受ける人を for では表さない / 「〜についての印象」となり、受ける人を表せない

u@ri-4 I must ___ advantage of this chance to study abroad.
> make / give / *take / do
= 私は留学するこの機会を生かさなければなりません。
~ setPhrase:〜を利用するは take advantage of
! take advantage of 〜 は「〜をうまく利用する・生かす」です。機会にも、悪い意味で人にも使います。
- make advantage of という言い方は使わない / give 〜 an advantage は「有利にする」で、of とは組まない / take advantage of で「〜を生かす」になる / do advantage of という言い方は使わない

o@ch-4 The new law comes into effect in April.
= 新しい法律は4月に実施されます。
~ come into effect の形
! come into effect は「効力を持つ・実施される」という意味の自動詞の働きをします。受け身にはしません。

o@cb-2 Please bear in mind that smoking is prohibited here.
+ at
= ここは禁煙であることをお忘れなく。
~ bear in mind that＋文
! bear in mind that 〜 は「〜を覚えておく」です。that のうしろは smoking is prohibited here の順に並べます。

e@c5-3 The new system {allows} {users} {*accessing=>to access} {the data} from anywhere.
= 新しい仕組みのおかげで、利用者はどこからでもデータを使えます。
~ allow 人 のうしろの形
! allow 人 to 〜 は「人が〜するのを可能にする」です。accessing を to access に直します。
- 単数の主語に合う動詞で正しい / allow のうしろで「〜に」にあたる人を表して正しい / allow 人のうしろなので to access にする必要がある / 使う物を表す語句で正しい

e@cb-3 {The company} {is} {*consisted of=>made up of} five {departments} located in different cities.
= その会社は、ちがう都市にある5つの部門から成り立っています。
~ consist of は受け身にしない
! consist of 〜「〜から成る」は受け身にしません。is があるので made up of に直します。
- 単数の主語として正しく使われている / 単数の主語に合う be動詞で正しい / consist は受け身にしないので made up of にする必要がある / 「部門」を表す複数の名詞で正しい

w@ch-3 Can you ___ me a favor? / A little rest will ___ you good.
> make / give / *do / take
= お願いがあるのですが。少し休めば体によいでしょう。
~ do me a favor と do you good
! do 人 a favor は「人の頼みを聞く」、do 人 good は「人のためになる」です。両方に入る1語は do です。
- make me a favor という言い方は使わない / give you good という言い方は使わない / 「頼みを聞く」と「ためになる」の両方を作れる / take me a favor という言い方は使わない

d@ri-3 A: I failed the driving test again. / B: ___ You’ll pass next time.
> It serves for you just right. / *Don’t let it get you down. / Don’t get it you down. / Let you not get it.
= A: また運転免許の試験に落ちてしまいました。 B: そんなことで落ちこまないで。次は受かりますよ。
~ get 人 down で励ます
! get 人 down は「人を落ちこませる」です。Don’t let it get you down. は「それで落ちこまないで」という励ましです。
- 「いい気味だ」に近い言い方で、励ましに合わない / 「落ちこまないで」と励ましていて、あとの文に合う / 語順が正しくなく、意味が通らない / 語順が正しくなく、励ましにならない

f@ai-4 She is used to being ___ about her accent. (tease)
> tease / teasing / to tease / *teased
= 彼女は、なまりのことでからかわれることに慣れています。
~ used to being のうしろの過去分詞
! 彼女は「からかわれる」側です。being のうしろを過去分詞の teased にして受け身にします。
- being のうしろに原形は置けない / 彼女がからかっている側になってしまう / being のうしろに to＋原形は置けない / 「からかわれること」という受け身を表している
`)
