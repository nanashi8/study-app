// 入試をもとにした文法・語法の問題（準1級の20単元）。書き方は build.js。
import { examQuestions } from './build.js'

export const GRAMMAR_EXAM_PRE1 = examQuestions('pre1', `
# modal|助動詞
c@c5-1 You ___ as well throw your money away as lend it to him.
> can / would / *might / should
= 彼にお金を貸すくらいなら、捨てるほうがましです。
~ A するくらいなら B するほうがまし
! might as well A as B は「BするくらいならAするほうがましだ」です。実際にはしない極端な例を might で表します。
- can as well という言い方は使わない / would as well という言い方は使わない / 極端な例と比べて「〜するほうがまし」を表す / should as well という言い方は使わない

c@cr-2 The committee proposed that the rule ___ changed.
> to be / been / *be / being
= 委員会は、その規則を変えるよう提案しました。
~ 提案を表す動詞のうしろの原形
! propose「提案する」の that の中は、主語や時に関係なく原形（または should＋原形）です。原形の be を使います。
- that の中の主語のうしろに to＋原形は置けない / 過去分詞だけでは文の動詞にならない / 提案の内容を表す原形になっている / be動詞がないので文の動詞にならない

u@cs-4 I would ___ stay home than go out in this rain.
> prefer / better / *rather / sooner to
= この雨の中を出かけるより、家にいるほうがいいです。
~ setPhrase:…するより〜したいは would rather 〜 than
! would rather A than B は「BするよりAしたい」です。A と B には動詞の原形を置きます。
- prefer のうしろには原形の stay を置けない / had better の形で使い、would とは組まない / would rather A than B の決まった形になる / to が余分で、原形の stay につながらない

o@ch-4 You can’t be too careful when driving at night.
= 夜に運転するときは、いくら注意してもしすぎることはありません。
~ cannot 〜 too … の並び
! can’t be too careful は「注意しすぎることはできない→いくら注意してもよい」です。when driving で時を続けます。

o@cb-2 He may well be proud of his daughter’s success.
+ so
= 彼が娘の成功を誇りに思うのももっともです。
~ may well は「〜するのももっともだ」
! may well＋原形は「〜するのももっともだ」です。be proud of のうしろに his daughter’s success を続けます。

e@c5-3 {It is} {strange} that she {*should has=>should have} {refused} such a good offer.
= 彼女がそんなによい申し出を断ったとは不思議です。
~ 感情を表す should have＋過去分詞
! strange のうしろの should は「〜するとは」というおどろきを表します。助動詞のうしろなので should have とします。
- うしろの that を受ける主語と動詞で正しい / 「ふしぎだ」を表す補語の形容詞で正しい / 助動詞のうしろなので should have にする必要がある / have のうしろの過去分詞で正しい

e@cb-3 The doctor insisted that my father {*to stop=>stop} {smoking} {at once} {for} his health.
= 医者は、父が健康のためすぐに禁煙するよう強く求めました。
~ insist that の中の原形
! 「〜するよう強く求める」の insist では、that の中は〈主語＋原形〉です。to stop の to を取って stop とします。
- 要求の内容なので原形の stop にする必要がある / stop のうしろの ing 形で正しい / 「すぐに」を表す語句で正しい / 目的や理由を表す前置詞で正しい

r@cr-4 You need not have hurried.
> You didn’t hurry because it wasn’t necessary. / *You hurried, but it wasn’t necessary. / You should have hurried. / You must not hurry.
= 急ぐ必要はなかったのに。
~ need not have は「したが不要だった」
! need not have＋過去分詞は「する必要がなかったのに、してしまった」です。実際には急いだことになります。
- 急がなかったことになり、事実がちがう / 急いだが必要はなかったので同じ内容になる / 急ぐべきだったとなり、内容が反対になる / これからの禁止の話になり、内容がちがう

d@se-4 A: Shall we wait for the next bus? / B: It won’t come for an hour. ___
> We needn’t have walked. / We might as well as walk. / *We might as well walk. / We would rather to walk.
= A: 次のバスを待ちましょうか。 B: 1時間は来ませんよ。歩いたほうがいいでしょう。
~ might as well＋原形で提案する
! ほかによい方法がないとき「〜したほうがいいだろう」と言うのが might as well＋原形です。walk をすぐ続けます。
- 歩いたことが不要だったとなり、流れに合わない / as が余分で、形が正しくない / ほかに方法がないので歩こうと提案している / rather のうしろに to は付けない

f@ai-4 It is essential that every member ___ present at the meeting. (be)
> is being / been / *be / being
= 全員が会議に出席することが不可欠です。
~ essential のうしろの that の中
! essential「不可欠な」のように必要を表す形容詞のうしろの that では、動詞を原形にします。be のまま使います。
- 今の一時的なようすを表し、必要な内容に合わない / 過去分詞だけでは文の動詞にならない / 必要な内容を表す原形のまま使っている / be動詞がないので文の動詞にならない

# subjunctive|仮定法応用
c@c5-1 A true friend ___ have told you the truth.
> can / *would / must to / had
= 本当の友だちなら、あなたに真実を話したでしょう。
~ 主語にかくれた if
! 主語の A true friend に「本当の友だちなら」という仮定がふくまれています。過去のことなので would have told です。
- 「〜できる」の意味で、仮定の結果を表せない / 主語に条件をふくむ仮定の結果を表している / must のうしろに to は付けない / had のうしろに have は置けない

c@cr-2 ___ you should need any help, please let me know.
> Unless / Had / *If / Were
= 万一助けが必要でしたら、お知らせください。
~ should のある条件文のつなぎの語
! you should need とふつうの語順なので、倒置ではなく接続詞の If で始めます。If you should 〜 は「万一〜なら」です。
- 「助けが必要でないなら」となり、内容が合わない / うしろが倒置の形になっていないので合わない / 「万一〜なら」と条件を表している / うしろが倒置の形になっていないので合わない語

u@ri-4 He would be the last person ___ a lie.
> telling to / *to tell / told / for tell
= 彼は決してうそをつくような人ではないでしょう。
~ setPhrase:決して〜しない人は the last person to
! the last person to 〜 は「最も〜しそうにない人」です。last のうしろに to＋原形を置いて to tell とします。
- to の位置が正しくなく、a lie につながらない / the last person to で「決して〜しない人」になる / 「言われた」となり、a lie につながらない / 前置詞 for のうしろに原形は置けない

o@ch-4 Had it [not been for the map, we would] have been lost.
= その地図がなかったら、私たちは道に迷っていたでしょう。
~ if を省いた Had it not been for
! If it had not been for 〜「〜がなかったら」の if を省くと、Had が前に出て Had it not been for となります。

o@cb-2 I would rather you did not smoke here.
+ to
= ここではたばこをすわないでいただきたいのですが。
~ would rather＋主語＋過去形
! would rather のうしろに文を置くと、中の動詞は過去形になります。you did not smoke の順にします。

e@c5-3 {To hear} him {talk}, you {*will think=>would think} {he were} an expert.
= 彼が話すのを聞けば、専門家だと思うでしょう。
~ To＋原形にかくれた条件
! To hear him talk が「聞けば」という仮定を表します。will think を would think に直します。
- 「聞けば」と仮定を表す形で正しい / hear＋人のうしろの原形で正しい / 仮定の結果なので would think にする必要がある / 事実とちがうことを表す形で正しい

e@cb-3 I {was} {busy}; {otherwise} I {*will have gone=>would have gone} to the party with you.
= 忙しかったのです。そうでなければ、いっしょにパーティーへ行ったでしょう。
~ otherwise が表す過去の仮定
! otherwise は「忙しくなかったら」という過去の仮定です。would have gone に直します。
- 過去の状態を表す be動詞で正しい / 「忙しい」という状態を表す形容詞で正しい / 「そうでなければ」を表す副詞で正しい / 過去の仮定の結果なので would have gone にする必要がある

r@cr-4 With a little more care, you could have avoided the mistake.
> You were careful, so you avoided the mistake. / You will avoid the mistake if you are careful. / *You made the mistake because you were not careful enough. / You made the mistake though you were careful enough.
= もう少し注意していたら、その間違いは避けられたでしょう。
~ With にかくれた過去の仮定
! With 〜 が「もう少し注意していたら」という仮定です。実際には注意が足りず、間違えたことになります。
- 避けられたことになり、事実と反対になる / これからの話になり、時がちがう / 注意が足りずに間違えたという事実を表している / 十分に注意していたことになり、内容がちがう

d@ka-2 A: Thank you for helping me move yesterday. / B: Don’t mention it. ___
> You had done the same for me. / *You would have done the same for me. / You will have done the same yesterday. / You did the same if I moved.
= A: 昨日は引っこしを手伝ってくれてありがとう。 B: どういたしまして。あなただって同じことをしてくれたでしょう。
~ 立場が反対だったらという仮定
! 「立場が反対だったら」という仮定がかくれています。昨日のことなので would have done とします。
- 前に実際にしたという意味になり、仮定にならない / 立場が反対ならしてくれたはずだと伝えている / 未来の形と yesterday の時が合わない / if の中とうしろの形が合わない

f@ai-4 It is time the government ___ action on this issue. (take)
> takes / will take / taking / *took
= 政府がこの問題に対して行動を起こすべき時です。
~ It is time＋主語のうしろ
! It is time＋主語のうしろは過去形です。「もう起こしているべきなのに」という気持ちをふくみ、took とします。
- It is time＋主語のうしろは現在形にしない / It is time＋主語のうしろに will は使わない / be動詞がないので文の動詞にならない / まだしていないことを過去形で表している

# beto|be to構文
c@se-2 Not a sound was ___ in the empty house.
> to hear / hearing / *to be heard / to have heard
= だれもいない家では、物音一つ聞こえませんでした。
~ 可能を表す was to be＋過去分詞
! 否定の文で be to be＋過去分詞は「〜できない」を表します。音は聞かれる側なので to be heard です。
- 音が何かを聞く側になってしまう / 音が何かを聞いていることになってしまう / 「聞くことができる」という可能を表している / 音が何かを聞いた側になってしまう

c@ch-5 If the peace talks are ___, both sides must compromise.
> succeed / succeeding to / *to succeed / to be succeeded
= 和平の話し合いを成功させたいなら、両方の側がゆずり合わなければなりません。
~ if の中の are to と目的
! if の中の be to は「〜するためには・〜したいなら」です。自動詞の succeed を使い、are to succeed とします。
- are のうしろに原形はそのまま置けない / succeeding のうしろに to が余分になる / 「成功させたいなら」という意図を表している / 「あとをつがれる」などの意味になり合わない

u@ri-4 The blame is to be ___ on the whole system.
> taken / given / *placed / thrown at
= その責任は制度全体にあるとされるべきです。
~ verbNoun:責任を〜に負わせるは place blame on
! 「責任を〜に負わせる」は place（put）the blame on 〜 です。受け身なので is to be placed on となります。
- take the blame は「責任を負う」で、on とは組まない / give the blame の相手は on では表さない / place the blame on の受け身の形になっている / at が余分で、on につながらない

o@ch-4 The painting [is nowhere to be seen in] the museum.
= その絵は美術館のどこにも見当たりません。
~ 可能の否定を nowhere で表す
! nowhere to be seen は「どこにも見られない」です。絵は見られる側なので to be seen とします。

o@ka-3 They were never to meet each other again.
= 彼らは二度と会わない運命でした。
~ 運命を表す were never to
! were never to 〜 は「二度と〜しない運命だった」です。never は were と to の間に置きます。

e@c5-3 {These medicines} {are} {*to keep=>to be kept} {out of} the reach of children.
= これらの薬は子どもの手の届かない所に置かなければなりません。
~ 薬の注意書きの be to be＋過去分詞
! 薬は「置かれる」側です。義務を表す be to のうしろを受け身にして to be kept とします。
- 複数の主語として正しく使われている / 複数の主語に合う be動詞で正しい / 薬は置かれる側なので to be kept にする必要がある / 「〜の外に」を表す語句で正しい

e@gk-5 {The minister} {was} {*to visiting=>to have visited} Africa last month, but the trip {was canceled} due to illness.
= 大臣は先月アフリカを訪れるはずでしたが、病気のため中止になりました。
~ 実現しなかった予定の was to have
! 予定されていたのに実現しなかったことは was to have＋過去分詞で表します。to have visited に直します。
- 1人の大臣を表す主語で正しい / 過去の予定を表す be動詞で正しい / 実現しなかった予定なので to have visited にする必要がある / 旅行が「中止された」受け身の形で正しい

s@ai-5 You {are to} report to the office by nine.
> The couple are to marry in June. / Not a star was to be seen that night. / *All passengers are to remain seated. / He was never to return to his country.
= 9時までに事務所へ出頭しなさい。
~ be to の義務・予定・可能・運命を見分ける
! 下線の are to は「〜しなければならない」という義務・命令です。乗客への指示の文が同じ使い方です。
- 「結婚する予定だ」と予定を表す使い方 / 「見ることができなかった」と可能を表す使い方 / 「座ったままでいなければならない」と義務を表す / 「二度と帰らなかった」と運命を表す使い方

d@se-4 A: When will the new library open? / B: ___
> It is opening by April to be. / It was never to be opened. / *It is to open on April 1st. / It is to have opened tomorrow.
= A: 新しい図書館はいつ開きますか。 B: 4月1日に開く予定です。
~ 決まった予定を is to で答える
! 公に決まった予定なので is to open と答えます。日付 April 1st が質問の When に合っています。
- 語順が正しくなく、意味が通らない / 「決して開かなかった」となり、質問に合わない / 決まった予定の日を正しい形で答えている / 完了の形と tomorrow の時が合わない

f@ai-4 What is to be ___ about the shortage of teachers? (do)
> do / doing / did / *done
= 教師の不足について、何がなされるべきでしょうか。
~ What is to be のうしろの過去分詞
! What は「なされる」側です。is to be のうしろを done にすると「何がなされるべきか」となります。
- be のうしろに原形は置けない / What が何かをしている側になってしまう / be のうしろに過去形は置けない / 「なされるべき」という受け身を表している

# speech|話法
c@c5-1 He suggested that we ___ the matter later.
> discussed about / *discuss / will discuss / to discuss
= 彼は、その件はあとで話し合おうと提案しました。
~ 提案を伝える suggest that の中
! “Let’s discuss the matter later.” を suggest で伝えています。that の中は原形の discuss を使います。
- discuss のうしろに about は付けない / 提案の内容を表す原形になっている / 未来の事実を述べる形で、提案に合わない / 主語 we のうしろに to＋原形は置けない

c@se-2 She asked me ___ whether I was married.
> that / *directly / if / so
= 彼女は私に、結婚しているかどうかを直接たずねました。
~ whether の前に入る語の働き
! 質問の内容を伝えるつなぎの語は whether がもうあります。空所には asked を説明する副詞 directly が入ります。
- whether があるので、つなぎの語は重ねない / asked を説明する副詞で、文の形がくずれない / whether と同じ働きの語は重ねない / 「そのように」の意味で、ここに置くと文がつながらない

u@ri-4 He ___ me on my promotion.
> celebrated / *congratulated / praised to / blessed at
= 彼は私の昇進を祝ってくれました。
~ verbForm:人の〜を祝うは congratulate 人 on
! “Congratulations!” と言ったことは congratulate 人 on 物事 なので congratulated で伝えます。celebrate は人を目的語にしません。
- 出来事を祝う語で、人 on 〜 の形を作らない / congratulate 人 on の決まった形になる / to が余分で、me につながらない / at が余分で、me につながらない

o@ch-4 He said [that he would leave there the] next day.
= 彼は、次の日にそこを出発すると言いました。
~ 伝える文で変わる here と tomorrow
! “I will leave here tomorrow.” を伝えると、will は would、here は there、tomorrow は the next day になります。

o@cb-2 She begged me not to tell anyone the secret.
+ don’t
= 彼女は私に、だれにもその秘密を言わないでと頼みこみました。
~ beg 人 not to＋原形
! “Please don’t tell anyone.” を beg で伝えます。don’t は使わず、not to tell の形にします。

e@c5-3 He {asked} {me} {what} {*was I doing=>I was doing} there at that hour.
= 彼は私に、そんな時間にそこで何をしていたのかとたずねました。
~ 伝える疑問文の語順
! 質問を伝えるときは what のうしろを〈主語＋動詞〉の順にします。was I doing を I was doing に直します。
- 「たずねた」の過去形で正しい / たずねた相手を表す語で正しい / 質問の内容を始める疑問詞で正しい / 主語＋動詞の順の I was doing にする必要がある

e@cb-3 The guide {*explained us=>explained to us} {that} the temple {had been} {rebuilt} twice.
= 案内の人は、その寺は2回建て直されたと私たちに説明しました。
~ explain のうしろの人には to
! explain は explain us のように人をすぐ続けられません。explained to us と to を補います。
- explain のうしろの人には to を補う必要がある / 説明の内容を続ける接続詞で正しい / 説明した時より前のことを表して正しい / 「建て直された」の過去分詞で正しい

r@cr-4 “Don’t be late again,” the manager said to him.
> The manager asked him if he was late again. / The manager told him that he was not late. / *The manager warned him not to be late again. / The manager promised him not to be late again.
= 「二度と遅刻するな」と部長は彼に言いました。
~ 注意の言葉を warn で伝える
! 「二度と遅刻するな」という注意です。warn 人 not to 〜「〜しないように注意する」で伝えられます。
- たずねたことになり、内容がちがう / 遅刻していないと言ったことになり、内容がちがう / 遅刻しないよう注意したので同じ内容になる / 部長が約束したことになり、内容がちがう

d@cb-1 A: What did Lisa say about the party? / B: ___
> She said me she can’t come. / *She apologized for not being able to come. / She refused that she come. / She denied to come to it.
= A: パーティーのことをリサは何と言っていましたか。 B: 来られなくて申し訳ないと言っていました。
~ あやまった言葉を apologize for で伝える
! “I’m sorry I can’t come.” という言葉を伝えています。apologize for のうしろは not being able to とします。
- say のうしろに人をすぐ続けることはできない / 「申し訳ない」という言葉を正しく伝えている / refuse のうしろに that の文は続けない / deny のうしろに to＋原形は続けない

f@ai-4 He admitted ___ the window by accident. (break)
> to break / break / *breaking / broken
= 彼は、うっかり窓を割ったことを認めました。
~ admit のうしろの動詞の形
! “Yes, I broke it.” と認めたことを伝えています。admit は ing 形を目的語にするので breaking とします。
- admit のうしろに to＋原形はそのまま続けない / admit のうしろに原形は置けない / 「割ったこと」を認めたという形になる / 過去分詞だけでは目的語にならない

# partconst|分詞構文応用
c@c5-1 ___ said that, I still think he is right.
> Being / *Having / To have been / Had
= そうは言っても、私はやはり彼が正しいと思います。
~ Having said that は「そうは言っても」
! 前に言ったことを受けて「そうは言っても」と続ける言い方です。先に言ったことなので Having said とします。
- 自分が「言われた」側になってしまう / 先に言ったことを受けて「そうは言っても」となる / 形が長くなり、「言われた」側にもなってしまう / 倒置の仮定の形で、うしろの文と合わない

c@se-2 The thief ran away, ___ the door open.
> left / *leaving / to be left / leaves
= どろぼうはドアを開けたままにして逃げました。
~ あとに続く動作を表す分詞構文
! 逃げたときに、いっしょに起きた結果を続けています。どろぼうが「開けたままにする」側なので leaving です。
- 接続詞がないので過去形は続けられない / 「そして開けたままにした」と結果を続けている / どろぼうが「残される」側になってしまう / 接続詞がないので現在形は続けられない

u@ri-4 ___ into consideration his age, he did a good job.
> Taken / Put / *Taking / Making
= 年れいを考えに入れると、彼はよくやりました。
~ setPhrase:〜を考えに入れると は taking into consideration
! take 〜 into consideration は「〜を考えに入れる」です。目的語の his age があるので、能動の Taking にします。
- 目的語 his age があるので受け身の形は合わない / put into consideration という言い方は使わない / 「考えに入れると」という分詞構文になる / make into consideration という言い方は使わない

o@ch-4 Not knowing [which way to go, she asked] a policeman.
= どちらへ行けばよいか分からず、彼女は警官にたずねました。
~ Not knowing＋疑問詞＋to
! 否定の Not を knowing の前に置き、「どちらの道へ行くべきか」を which way to go の順で続けます。

o@cb-2 Written in haste, the letter contained many errors.
+ writing
= 急いで書かれたので、その手紙には間違いが多くありました。
~ 手紙が主語なら Written
! 主語の the letter は「書かれる」側なので、writing ではなく Written で始めます。in haste は「急いで」です。

e@c5-3 {*Walking=>While I was walking} {in the park}, a dog {suddenly} {barked at} me.
= 公園を歩いていると、犬が突然私にほえました。
~ 主語のちがう分詞構文に注意
! このままでは「歩いていた」のが a dog になります。While I was walking と主語を示す形に直します。
- 歩いていたのは私なので While I was walking にする必要がある / 場所を表す語句で使われていて正しい / 「突然」を表す副詞で正しい / 「〜にほえた」の形で正しい

e@ch-6 {*Impressing=>Impressed} {by} her speech, {the audience} {stood up} and clapped.
= 彼女のスピーチに感動して、聴衆は立ち上がって拍手しました。
~ 感動した側なら過去分詞
! 聴衆は「感動させられた」側で、うしろに by があります。Impressing を Impressed に直します。
- 感動させられた側なので Impressed にする必要がある / 感動させたものを表す前置詞で正しい / 分詞構文の主語にもなる名詞で正しい / 「立ち上がった」の過去形で正しい

r@cr-4 Turning to the left, you will find the bank.
> When you find the bank, turn to the left. / *If you turn to the left, you will find the bank. / You found the bank and turned to the left. / Though you turn to the left, you won’t find the bank.
= 左に曲がれば、銀行が見つかります。
~ 条件を表す分詞構文
! うしろが will find なので、Turning は「曲がれば」という条件です。If you turn と言いかえられます。
- 見つけてから曲がることになり、順番が反対になる / 「曲がれば見つかる」と条件を表し、同じ内容になる / 過去の話になり、時がちがう / 見つからないことになり、内容が反対になる

d@se-4 A: Did you enjoy the hike? / B: ___
> Tiring, the walk was enjoyed me. / *Yes. Though exhausted, we had a great time. / Yes. Exhausting though, it was us. / Exhaust as we, we enjoyed.
= A: ハイキングは楽しかったですか。 B: はい。くたくたでしたが、とても楽しかったです。
~ 接続詞を残した分詞構文
! though we were exhausted の we were を省いた形です。疲れた側なので過去分詞の exhausted を使います。
- 散歩が楽しまれたとなり、文がつながらない / 「疲れたけれども」を接続詞つきの形で表している / 語順が正しくなく、意味が通らない / 分詞の形になっておらず、文がつながらない

f@ai-4 ___ his homework, he turned on the TV. (finish)
> Finished / To finish / *Having finished / Finish
= 宿題を終えてから、彼はテレビをつけました。
~ 先に終わったことを表す分詞構文
! 宿題を終えたのはテレビをつける前です。先に終わったことをはっきり示すため Having finished とします。
- 彼が「終えられた」側になり、his homework につながらない / 「終えるために」となり、内容が合わない / テレビをつける前に終えたことを表している / 原形で始めると命令文になってしまう

# absolute|独立分詞構文
c@c5-1 ___ no bus service, we had to walk to the village.
> There was / Being / *There being / It being
= バスの便がなかったので、私たちは村まで歩かなければなりませんでした。
~ There is の文を分詞構文にする
! As there was no bus service を分詞構文にすると、there を残して There being no bus service となります。
- 接続詞がないので、文を2つ並べられない / 主語が「私たち」になり、意味が通らない / there を残した分詞構文で理由を表している / It は天気などに使い、「〜がある」を表せない

c@ch-5 Weather ___, the ceremony will be held outdoors.
> permits / permitted / *permitting / to permit
= 天候が許せば、式は屋外で行われます。
~ weather permitting は「天候が許せば」
! Weather permitting は If the weather permits を短くした決まった言い方です。天気が「許す」側なので ing 形です。
- 接続詞がないので現在形は続けられない / 天気が「許される」側になってしまう / 「天候が許せば」という条件を表している / この位置で条件を表すことはできない

u@ri-4 All things ___, this is the best choice.
> consider / *considered / considering of / to consider
= すべてを考え合わせると、これが最もよい選択です。
~ setPhrase:すべてを考え合わせると は all things considered
! all things considered は「すべてを考え合わせると」です。all things は「考えられる」側なので過去分詞にします。
- 接続詞がないので原形は続けられない / 「すべてが考えられると」という決まった形になる / of が余分で、文がつながらない / この決まった言い方では使わない形になる

o@ch-4 It being a holiday, all the shops were closed.
= 祝日だったので、店は全部閉まっていました。
~ 日を表す It を残す分詞構文
! 日や天気を表す It は、うしろの文の主語とちがうので残します。It being a holiday を先に置きます。

o@cb-2 The work done, we went out for dinner.
+ doing
= 仕事が終わったので、私たちは夕食に出かけました。
~ 名詞＋過去分詞の独立分詞構文
! 仕事は「される」側なので The work done とします。doing は使いません。コンマのあとに we went out を続けます。

e@c5-3 The sun {*have set=>having set}, we {started} {looking for} {a place} to camp.
= 日が沈んだので、私たちは野営する場所を探し始めました。
~ 接続詞のない文のつなぎ方
! 接続詞がないので、前の部分は分詞の形にします。have set を having set に直します。
- 接続詞がないので having set にする必要がある / 文の動詞になる過去形で正しい / start のうしろで「〜を探し始めた」となり正しい / 「野営する場所」を表す語句で正しい

e@ch-6 {Such} {*was=>being} the case, {we have} no choice {but} to wait.
= そういう事情なので、私たちは待つしかありません。
~ Such being the case の形
! Such being the case は「そういう事情なので」です。was では2つの文をつなげないので being にします。
- 前の事情を受ける主語で正しい / 接続詞がないので being にする必要がある / 文の主語と動詞で使われていて正しい / no choice but to で「〜するしかない」となり正しい

r@cr-4 Other things being equal, I prefer the smaller car.
> *If the other conditions are the same, I prefer the smaller car. / I prefer the smaller car because the cars are different. / The two cars are equal in size. / I like all cars equally.
= ほかの条件が同じなら、私は小さいほうの車が好きです。
~ other things being equal は条件
! other things being equal は「ほかの条件が同じなら」です。If the other conditions are the same と言いかえられます。
- ほかの条件が同じなら、と条件を表し同じ内容になる / 車がちがうことを理由にしていて、内容がちがう / 大きさが同じことになり、内容がちがう / どの車も同じように好きとなり、内容がちがう

d@ri-3 A: Will the boat trip start on time? / B: ___
> Yes, the weather permits it to start time. / *Yes, weather permitting. / Yes, permitting to weather. / Yes, with permitted weather.
= A: 船の旅は時間どおりに始まりますか。 B: はい、天気がよければ。
~ 会話の最後に条件を足す
! Yes と答えたあとに「天候が許せば」と条件を足しています。weather permitting をそのまま使えます。
- 語の並びが正しくなく、意味が通らない / 「天候が許せば」と短い決まった形で足している / 主語にあたる語の位置が正しくない / 天気が「許された」となり、意味が通らない

f@ai-4 Dinner ___ over, we moved to the living room. (be)
> was / be / *being / is
= 夕食が終わったので、私たちは居間へ移りました。
~ 独立分詞構文の be動詞
! 前の部分に接続詞がないので、Dinner を残したまま be を being にして理由を表します。
- 接続詞がないので過去形は続けられない / 接続詞がないので原形は続けられない / 主語を残した分詞構文で理由を表している / 接続詞がなく、時も過去と合わない

# with|付帯状況
c@c5-1 She fell asleep with the lights ___.
> turning on / *on / to turn on / lighting
= 彼女は明かりをつけたまま眠ってしまいました。
~ with＋物＋副詞
! with のうしろに〈物＋状態〉を置きます。明かりがついている状態は副詞の on だけで表せます。
- 明かりが何かをつけていることになってしまう / 「ついている」という状態を表している / 「これからつける」となり、状態を表せない / 明かりが何かを照らしている意味になり合わない

c@se-2 He stood there with his arms ___.
> folding / fold / *folded / to fold
= 彼は腕を組んでそこに立っていました。
~ 腕は「組まれる」側
! with＋物＋分詞では、物と動作の関係を考えます。腕は「組まれる」側なので過去分詞の folded です。
- 腕が何かを組んでいることになってしまう / with＋物のうしろに原形は置けない / 「腕を組んだ状態で」を表している / 「これから組む」となり、状態を表せない

u@ri-4 I can’t work with you ___ over my shoulder.
> look / looked / *looking / to look
= あなたに肩ごしに見られていては、仕事ができません。
~ verbForm:人が〜している状態では with 人 〜ing
! with＋人＋〜ing で「人が〜している状態で」です。you が「見る」側なので looking とします。
- with＋人のうしろに原形は置けない / you が「見られる」側になってしまう / 「あなたが見ている状態で」を表している / with＋人のうしろに to＋原形は置かない

o@ch-4 Don’t speak with your mouth full of food.
= 口に食べ物をいっぱい入れて話してはいけません。
~ with＋物＋形容詞の語句
! with your mouth のうしろに、状態を表す full of food を続けます。「口がいっぱいの状態で」となります。

o@cb-2 He was reading with his back against the wall.
+ on
= 彼は背中を壁にもたせかけて本を読んでいました。
~ with＋物＋前置詞の語句
! with his back のうしろに against the wall を置き「背中を壁に当てた状態で」を表します。on は使いません。

e@c5-3 {With} {the deadline} {*approached=>approaching}, everyone {is working} late.
= 締め切りが近づいているので、みんな遅くまで働いています。
~ 締め切りは「近づいてくる」側
! 締め切りは自分から近づく側で、今その途中です。approached を approaching に直します。
- 状態や理由を表す前置詞で正しい / with のうしろの「物」にあたる名詞で正しい / 近づいてくる側なので approaching にする必要がある / 今続いている動作を表して正しい

e@gk-5 She {sat} {on the sofa} {with} her legs {*crossing=>crossed} and her eyes shut.
= 彼女は足を組み、目を閉じてソファに座っていました。
~ 並んだ2つの状態をそろえる
! 足は「組まれる」側です。うしろの her eyes shut と同じく、過去分詞の crossed にそろえます。
- 過去の動作を表す動詞で正しい / すわる場所を表す語句で正しい / 状態を足す前置詞で正しい / 足は組まれる側なので crossed にする必要がある

r@cr-4 With so many people watching, he became nervous.
> Although no one was watching, he became nervous. / He watched many people nervously. / *He became nervous because many people were watching. / Many people became nervous watching him.
= とても多くの人が見ていたので、彼は緊張しました。
~ with＋人＋〜ing が理由になる文
! With so many people watching は「多くの人が見ている状態で」です。緊張した理由なので because で言いかえられます。
- だれも見ていないことになり、内容が反対になる / 彼が人々を見たことになり、関係が反対になる / 多くの人が見ていたことが理由で、同じ内容になる / 緊張した人がちがっている

d@tk-4 A: Is it hard to study at home? / B: Yes. ___
> I can concentrate with the TV off all day. / *I can’t concentrate with the TV on. / I can’t concentrate with turning the TV. / The TV can’t study with me on.
= A: 家で勉強するのは大変ですか。 B: はい。テレビがついていると集中できません。
~ 勉強の妨げを with＋物＋on で言う
! Yes のあとに、大変な理由を続けます。with the TV on は「テレビがついている状態で」です。
- 集中できることになり、Yes に合わない / テレビがついている状態を理由にしている / turning の位置が正しくなく、状態を表せない / テレビが勉強することになり、意味が通らない

f@ai-4 With his homework ___, Tom went out to play. (do)
> doing / to do / *done / did
= 宿題が終わったので、トムは遊びに出かけました。
~ 宿題は「される」側
! 宿題は「される」側で、もう終わっています。do を過去分詞の done にして、終わった状態を表します。
- 宿題が何かをしている意味になってしまう / 「これからする」となり、遊びに行く話に合わない / 「宿題が終えられた状態で」を表している / with＋物のうしろに過去形は置けない

# chainrel|連鎖関係詞
c@c5-1 The man ___ I thought was honest told a lie.
> whom / whose / *who / which
= 正直だと私が思っていた男性がうそをつきました。
~ I thought をはさんだ主格の who
! I thought を取り除くと was honest の主語が必要だと分かります。人を受ける主格の who を使います。
- was の主語になるので、目的格の形は合わない / うしろに持ち物を表す名詞が必要になる / was honest の主語になる正しい形 / 物を受ける語で、The man には使わない

c@cr-2 He is the only person ___ I believe can solve this problem.
> whom / *who / which / whose
= 彼は、この問題を解けると私が信じるただ1人の人です。
~ I believe をはさんで can の主語を見つける
! I believe をかっこに入れると、who can solve とつながります。can の主語なので who を選びます。
- can の主語になるので、目的格の形は合わない / can solve の主語になる正しい形 / 物を受ける語で、person には使わない / うしろに持ち物を表す名詞が必要になる

u@ri-4 She has a skill which I think is worth ___.
> to develop / *developing / developed / being developed to
= 彼女には、のばす価値があると私が思う技能があります。
~ adjPrep:〜する価値があるは be worth 〜ing
! which I think is worth のうしろは ing 形です。「される」側の意味でも developing のまま使います。
- worth のうしろに to＋原形は置けない / worth 〜ing で「〜する価値がある」になる / worth のうしろに過去分詞は置けない / worth のうしろは受け身にせず、to も要らない

o@ch-4 This is [the book which I thought you] would like.
= これは、あなたが気に入ると私が思った本です。
~ which＋I thought＋主語＋動詞
! would like の目的語が which です。which のすぐうしろに I thought をはさみ、you would like を続けます。

o@cb-2 Do what you believe to be right for everyone.
+ that
= みんなにとって正しいとあなたが信じることをしなさい。
~ what＋you believe＋to be の形
! believe A to be B の A が what になって前に出ています。what you believe to be right の順で、that は使いません。

e@c5-3 {The student} {*whom=>who} {everyone said} would win {came in} last.
= みんなが勝つと言っていた生徒が最下位でした。
~ 直前の語でなく動詞との関係を見る
! everyone said を取り除くと would win の主語が必要です。whom を who に直します。
- 主語の中心になる名詞で正しい / would win の主語になるので who にする必要がある / 関係代名詞のうしろにはさまる形で正しい / 「〜の順位になった」の過去形で正しい

e@ch-6 She {recommended} a restaurant {that} {she said} {*it was=>was} popular with local people.
= 彼女は、地元の人に人気だという店をすすめてくれました。
~ 関係代名詞と it を重ねない
! that が was の主語になっているので、同じ物を指す it は要りません。it was を was に直します。
- 「すすめた」の過去形で使われていて正しい / 店を受けて was の主語になる語で正しい / 関係代名詞のうしろにはさまる形で正しい / that が主語なので it を取って was にする必要がある

r@cr-4 He bought a painting which he thought was valuable.
> *He bought a painting because he believed it had great value. / He bought a valuable painting without thinking. / He thought about buying a painting. / He sold a painting which was valuable.
= 彼は、価値があると思った絵を買いました。
~ はさまった he thought を文に戻す
! he thought (that) the painting was valuable が元の形です。価値があると信じて買ったことになります。
- 価値があると信じて買ったので同じ内容になる / 考えずに買ったことになり、内容がちがう / 買うことを考えただけになり、内容がちがう / 売ったことになり、内容が反対になる

d@cb-1 A: Who’s going to be the next captain? / B: ___
> I’ll choose who do you think is best. / *I’ll choose the person who I think works hardest. / I’ll choose the person whom I think works hardest is. / I’ll choose I think who works.
= A: 次のキャプテンはだれになりますか。 B: いちばん努力していると私が思う人を選びます。
~ 選ぶ理由を who I think で言う
! the person のうしろに who (I think) works hardest を続けます。works の主語になるので who です。
- 疑問文の順が入り、文がつながらない / I think をはさんだ正しい関係詞の形になる / works の主語に合わず、最後の is も余分になる / 語順が正しくなく、意味が通らない

f@ai-4 There are some problems that I think ___ to be solved soon. (need)
> needs / *need / needing / to need
= すぐに解決される必要があると私が思う問題がいくつかあります。
~ はさまった I think を除いて数を合わせる
! need の主語は that が受ける some problems で複数です。I think に合わせず need のまま使います。
- 主語が複数の problems なので s は付けない / 複数の some problems に合う正しい形になる / be動詞がないので文の動詞にならない / that のうしろの動詞に to＋原形は使えない

# compound|複合関係詞
c@c5-1 I’ll give this ticket to ___ wants it.
> whomever / *whoever / whichever / who
= この切符は、ほしい人ならだれにでもあげます。
~ to のうしろでも動詞の主語なら whoever
! 前置詞 to につられず、うしろの wants の主語を考えます。「〜する人はだれでも」の whoever が合います。
- wants の主語になるので、目的格の形は合わない / wants の主語になり「だれでも」を表している / 物や選ぶ範囲に使い、人の「だれでも」に合わない / 「〜する人はだれでも」の意味を表せない

c@se-2 You may sit ___ you like.
> whatever / whoever / *wherever / however
= どこでも好きな所に座っていいですよ。
~ 場所の「どこでも」は wherever
! sit のうしろに「場所」が必要です。wherever you like は「どこでも好きな所に」となります。
- 物や事を表し、sit のうしろに合わない / 人を表し、sit のうしろに合わない / 「どこでも」と座る場所を表している / 「どのようにでも」と方法を表し、場所を表せない

u@ri-4 Feel free to call me ___ you need help.
> whatever / *whenever / no matter / however
= 助けが必要なときは、いつでも気軽に電話してください。
~ confusable:いつでもは whenever
! 「〜するときはいつでも」は whenever です。no matter だけではうしろに疑問詞が必要になります。
- 物や事を表し、「いつでも」を表せない / 「〜するときはいつでも」を1語で表している / うしろに when などの疑問詞が必要になる / 「どんなに〜でも」の意味で、時を表せない

o@ch-4 However hard I tried, I couldn’t open the door.
= どんなにがんばっても、ドアを開けられませんでした。
~ However hard を文の前に出す
! However は hard のすぐ前に置きます。However hard のうしろは I tried とふつうの語順です。

o@cb-2 Whoever breaks this rule will be punished.
+ who
= この規則を破る人はだれでも罰せられます。
~ Whoever のまとまりが主語になる文
! Whoever breaks this rule までが主語です。「〜する人はだれでも」は who だけでは表せません。

e@c5-3 {*No matter how=>No matter what} {happens}, I {will} always {be on} your side.
= 何が起ころうと、私はいつもあなたの味方です。
~ happens の主語になる疑問詞
! happens の主語が必要なので how は使えません。No matter what（＝Whatever）に直します。
- happens の主語になるので what にする必要がある / 主語に合う現在形で正しい / これからの気持ちを表して正しい / 「〜の味方である」の形で正しい

e@ch-6 {The prize} will {be given} {to} {*whomever=>whoever} finishes the race first.
= 賞は、最初にレースを走り終えた人に、だれであっても与えられます。
~ 前置詞につられない主格の形
! 前置詞 to につられず、うしろの finishes の主語を考えます。主語の働きをする whoever に直します。
- 与えられる物を表す主語で正しい / 賞が「与えられる」受け身の形で正しい / 賞を受け取る相手の前に置く前置詞で正しい / finishes の主語になるので whoever にする必要がある

r@cr-4 Whichever road you take, you will get to the station.
> You must choose the right road to the station. / Neither road goes to the station. / *It doesn’t matter which road you take; both go to the station. / Which road did you take to the station?
= どちらの道を行っても、駅に着きます。
~ whichever の譲歩を言いかえる
! Whichever road 〜 は「どちらの道を〜しても」です。どちらを選んでも結果は同じ、という内容になります。
- 正しい道を選ぶ必要があるとなり、内容がちがう / どちらも駅に行かないとなり、内容が反対になる / どちらの道でも駅に着くので同じ内容になる / 質問の文になり、内容がちがう

d@se-4 A: What time should I visit you? / B: ___ I’ll be home all day.
> However you like it is. / Whoever comes first. / *Whenever is convenient for you. / Wherever is quiet.
= A: 何時に伺えばいいですか。 B: いつでも都合のいいときに。一日中家にいますから。
~ 時間の質問に whenever で答える
! 何時かをたずねられ、一日中家にいると言っています。「いつでも都合のよいとき」の Whenever が合います。
- 語順が正しくなく、時の答えにもならない / 人の話になり、時の答えにならない / いつでもよいと答えて、あとの文に合う / 場所の話になり、時の答えにならない

f@ai-4 Whatever she ___, she does it with all her heart. (do)
> do / doing / *does / done
= 何をするにしても、彼女は心をこめてします。
~ whatever の中の動詞も主語に合わせる
! whatever の中の主語は she で、いつものことを言っています。do を does にします。
- 主語が she なので do は合わない / be動詞がないので文の動詞にならない / 主語の she に合う現在形になっている / 過去分詞だけでは文の動詞にならない

# whatever|whatever等
c@ch-5 ___ difficult the task may be, you should not give up.
> Whatever / *However / Whichever / How
= その仕事がどんなに難しくても、あきらめてはいけません。
~ 形容詞のすぐ前なら however
! すぐうしろに形容詞 difficult があります。「どんなに〜でも」と程度を表すのは However です。
- うしろに名詞や文が必要で、形容詞だけの前には置けない / 形容詞の前で「どんなに〜でも」を表している / 選ぶ範囲の名詞が必要で、形容詞の前に合わない / 「どんなに〜でも」という譲歩を表せない

c@c5-1 There is no doubt ___ about his honesty.
> however much / whichever / whoever / *whatever
= 彼の正直さについては、何の疑いもありません。
~ 否定を強める whatever
! no＋名詞のうしろの whatever は「まったく〜ない」と否定を強めます。at all と同じ働きです。
- うしろに主語と動詞が必要になる / 選ぶ意味の語で、否定を強める働きがない / 人を表す語で、否定を強める働きがない / no doubt のうしろで否定を強めている

u@ri-4 ___ it takes, I will finish this work.
> Whichever / However / *Whatever / Whenever
= どんなことをしてでも、この仕事を終えます。
~ setPhrase:どんなことをしてでもは whatever it takes
! whatever it takes は「何が必要であろうと」です。takes「必要とする」の目的語を whatever が表しています。
- 限られた中から選ぶ意味で、この言い方に使わない / うしろに形容詞か副詞が必要になる / takes の目的語になり、決まった言い方になる / 時を表し、takes の目的語にならない

o@ch-4 No matter what he says, don’t believe him.
= 彼が何と言おうと、信じてはいけません。
~ No matter what＋主語＋動詞
! No matter what は whatever と同じ働きです。he says とふつうの語順を続け、コンマのあとに命令文を置きます。

o@cb-2 Whatever the reason, you should not be late.
+ however
= 理由が何であれ、遅刻するべきではありません。
~ Whatever＋名詞で短く言う
! Whatever the reason (may be) と、うしろを省いた形です。名詞が続くので however ではなく whatever を使います。

e@c5-3 {*However=>Whatever} {efforts} you make, you {can’t} change {the past}.
= どんな努力をしても、過去を変えることはできません。
~ 名詞の前なら whatever
! すぐうしろが名詞の efforts です。形容詞や副詞の前に置く However ではなく Whatever を使います。
- 名詞の前なので Whatever にする必要がある / make の目的語になる名詞で正しい / 「〜できない」を表す形で正しい / 「過去」を表す語句で正しい

e@ch-6 {Whatever} {*may the result be=>the result may be}, I {will not} {regret} my decision.
= 結果がどうであれ、私は自分の決定を後悔しません。
~ whatever のうしろの語順
! whatever のうしろは疑問文の順にしません。the result may be と〈主語＋助動詞＋動詞〉にします。
- 「何が〜でも」を表す語で正しい / 主語を前に置いて the result may be にする必要がある / これからの意志の否定で正しい / 助動詞のうしろの原形で正しい

r@cr-4 However rich he is, he is not satisfied.
> He is not satisfied because he is not very rich. / *He is not satisfied no matter how rich he is. / He will be satisfied if he becomes rich. / He is so rich that he is satisfied.
= どんなに金持ちでも、彼は満足していません。
~ however を no matter how に言いかえる
! However＋形容詞は no matter how＋形容詞と同じ意味です。「どんなに金持ちでも満足していない」となります。
- 金持ちでないことになり、内容がちがう / 「どんなに〜でも」を別の形で表し、同じ内容になる / 金持ちになれば満足するとなり、内容がちがう / 満足していることになり、内容が反対になる

d@c5-2 A: What would you like for dinner? / B: ___ I’m not picky.
> Whoever you make. / No matter you make. / However is fine with me. / *Whatever you make is fine with me.
= A: 夕食は何がいいですか。 B: あなたが作る物なら何でもいいですよ。好ききらいはありませんから。
~ 「何でもいい」を whatever で答える
! 好ききらいがないので「何でもよい」です。Whatever you make が主語になり、is fine と続きます。
- 人を作ることになり、意味が通らない / no matter のうしろに疑問詞が足りない / however は is の主語になることができない / 「作る物は何でも」を主語にして正しく答えている

f@ai-4 No matter how hard it ___, the match will not be canceled. (rain)
> rain / *rains / raining / will rain
= どんなに激しく雨が降っても、試合は中止されません。
~ no matter how の中は現在形
! 未来のことでも、譲歩を表す no matter how の中では現在形を使います。主語が it なので rains です。
- 主語が it なので s が必要になる / 譲歩の中で主語 it に合う現在形になっている / be動詞がないので文の動詞にならない / 譲歩を表す中では will を使わない

# nounclause|名詞節
c@c5-1 The question ___ we should accept the offer was discussed.
> that / if / *whether / which
= その申し出を受けるべきかどうかという問題が話し合われました。
~ 名詞の内容を説明する whether
! the question の内容は「受けるべきかどうか」です。名詞のうしろで内容を説明するときは whether を使います。
- 決まった内容を表し、「かどうか」の問題に合わない / 名詞の内容を説明する位置では使わない / 「〜かどうか」と question の内容を説明している / うしろの文に足りない物がないので使えない

c@cr-2 He is intelligent in ___ he can learn from his mistakes.
> which / what / *that / it
= 彼は、自分の間違いから学べるという点でかしこいです。
~ in that は「〜という点で」
! in that 〜 は「〜という点で」という意味のまとまりです。前置詞のうしろに that が来る数少ない形です。
- うしろの文に足りない物がないので使えない / うしろの文に足りない物がないので使えない語 / in that で「〜という点で」と理由を限っている / うしろに文を続けることができない

u@ri-4 Keep in ___ that the deadline is Friday.
> head / heart / *mind / memory of
= 締め切りは金曜日だということを覚えておいてください。
~ setPhrase:〜を覚えておくは keep in mind that
! keep in mind that 〜 は「〜を心に留めておく」です。that 以下が覚えておく内容になります。
- keep in head という言い方は使わない / keep in heart という言い方は使わない / keep in mind で「覚えておく」になる / of が余分で、that につながらない

o@ch-4 It makes no [difference to me whether he comes] or not.
= 彼が来ても来なくても、私にはどうでもよいことです。
~ It makes no difference＋whether の形
! It は whether 以下を受けています。makes no difference「ちがいがない」のうしろに to me、whether の順です。

o@cb-2 What worries me is that she looks pale.
+ which
= 気がかりなのは、彼女の顔色が悪いことです。
~ What〜 is that… の組み立て
! What worries me「私を心配させること」が主語、that she looks pale がその内容です。which は使いません。

e@c5-3 {It is} not {clear} {*that=>how} the fire {started}.
= その火事がどのように始まったのかは、はっきりしていません。
~ 不明な内容を続ける疑問詞
! 「はっきりしない」のうしろには分からない内容が来ます。事実を表す that ではなく how に直します。
- うしろの名詞節を受ける主語と動詞で正しい / 「はっきりした」を表す補語の形容詞で正しい / 分からない内容なので how にする必要がある / 「始まった」の過去形で正しい

e@cb-3 I {have} {no doubt} {*what=>that} she will {succeed}.
= 彼女が成功することを、私は少しも疑っていません。
~ no doubt のうしろの that
! she will succeed は足りない物のない文です。what ではなく「〜ということ」の that を使います。
- 主語 I に合う現在形の動詞で正しい / 「疑いがない」を表す語句で正しい / うしろが完全な文なので that にする必要がある / 助動詞のうしろの原形で正しい

r@cr-4 I doubt whether he will keep his word.
> I am sure that he will keep his word. / *I don’t think it is certain that he will keep his word. / I don’t know what he said. / I believe every word he says.
= 彼が約束を守るかどうか疑わしいと思います。
~ doubt whether は「〜かどうか疑わしい」
! doubt whether は「確かだとは思わない」ということです。守ると信じているのではありません。
- 確信していることになり、内容が反対になる / 確かだとは思わないとなり、同じ内容になる / 何と言ったかの話になり、内容がちがう / すべて信じていることになり、内容が反対になる

d@se-4 A: Why don’t you trust that website? / B: ___
> The fact is what it has no author’s name. / *The trouble is that it doesn’t say who wrote it. / The trouble that is no name. / That the trouble is it.
= A: どうしてそのサイトを信用しないのですか。 B: 困ったことに、だれが書いたか載っていないんです。
~ The trouble is that で理由を言う
! The trouble is that 〜 は「困ったことに〜だ」です。say のうしろに who wrote it という名詞節も入っています。
- うしろが完全な文なので what は使えない / 信用しない理由を that 以下で正しく述べている / 文の動詞の位置が正しくなく、つながらない / 文が終わっておらず、答えにならない

f@ai-4 Whether the project will succeed ___ on your support. (depend)
> depend / depending / *depends / to depend
= その計画が成功するかどうかは、あなたの支えにかかっています。
~ whether 節を単数で受ける
! 主語は Whether から succeed までの1つのまとまりです。単数と考えて depends とします。
- 1つのまとまりは単数なので s が必要になる / be動詞がないので文の動詞にならない / whether 節を単数の主語として受けている / 文の動詞の位置に to＋原形は置けない

# apposition|同格
c@c5-1 There is a possibility ___ the meeting will be postponed.
> which / what / *that / of
= 会議が延期される可能性があります。
~ 可能性の内容を説明する that
! うしろは足りない物のない文です。possibility の内容を「〜という」と説明する同格の that を使います。
- うしろの文に足りない物がないので使えない / 前に名詞があり、うしろも完全な文なので使えない / 「〜という可能性」と内容を説明している / うしろに主語と動詞のある文は続けられない

c@cr-2 The news ___ he had resigned shocked everyone.
> which / about / whose / *that
= 彼が辞任したという知らせは、みんなにショックを与えました。
~ news の内容を続ける同格の that
! he had resigned は完全な文で、知らせの内容です。関係代名詞の which ではなく同格の that でつなぎます。
- うしろの文に足りない物がないので使えない / うしろに主語と動詞のある文は続けられない / うしろに持ち物を表す名詞が必要になる / 「〜という知らせ」と内容を説明している

u@ri-4 I had no idea ___ to do next.
> which / of / *what / that
= 次に何をすればよいのか、まったく分かりませんでした。
~ noun:何を〜するか分からないは no idea what to
! no idea のうしろに内容を続けます。do の目的語が足りないので what to do「何をすべきか」とします。
- 選ぶ物が示されていないので「どちら」は合わない / of のうしろに to＋原形は置けない / do の目的語になり「何をすべきか」を表す / that のうしろに to＋原形は置けない

o@ch-4 The idea of living abroad never occurred to me.
= 外国に住むという考えは、一度も浮かびませんでした。
~ 名詞＋of＋〜ing の同格
! The idea of living abroad が主語で、of は「〜という」です。never は動詞 occurred の前に置きます。

o@cb-2 There is no doubt that he is innocent.
+ which
= 彼が無実であることに疑いはありません。
~ no doubt のうしろの同格の that
! doubt の内容を that he is innocent で説明します。うしろが完全な文なので which は使いません。

e@c5-3 The rumor {*which=>that} the singer {is getting} married {spread} {quickly}.
= その歌手が結婚するといううわさはすぐに広まりました。
~ うしろが完全な文なら同格の that
! the singer is getting married に足りない物はありません。which を同格の that に直します。
- うわさの内容を説明するので that にする必要がある / 近い予定を表す形で正しい / 「広まった」の過去形で正しい / 「すぐに」を表し、動詞を説明する副詞で正しい

e@ch-6 {In spite of} {the fact} {*of=>that} it was raining, {they} went on playing.
= 雨が降っているにもかかわらず、彼らは試合を続けました。
~ the fact that に文を続ける
! it was raining という文が続くので、of ではなく that でつなぎます。the fact that 〜 は「〜という事実」です。
- 「〜にもかかわらず」を表す語句で正しい / in spite of のうしろに置く名詞で正しい / うしろに文が続くので that にする必要がある / 文の主語として正しく使われている

r@cr-4 The thought that he might fail made him anxious.
> He failed, and it made him anxious. / He was not worried about failing. / *He was anxious because he thought he might fail. / He thought that anxious people might fail.
= 失敗するかもしれないという思いが、彼を不安にさせました。
~ 同格の that を because he thought に直す
! The thought that 〜「〜という思い」が不安の原因です。he thought を使って理由の文に言いかえられます。
- 本当に失敗したことになり、内容がちがう / 心配していないことになり、内容が反対になる / 失敗するかもと思って不安になったので同じ内容になる / 不安な人についての考えになり、内容がちがう

d@ka-2 A: Is there any chance ___ / B: I’m afraid not. It’s fully booked.
> to we get a room? / which we can get a room? / *that we can get a room tonight? / what we get a room?
= A: 今夜部屋が取れる見込みはありますか。 B: 残念ですがありません。満室です。
~ Is there any chance that でたずねる
! chance の内容を that we can get 〜 で説明します。「〜という見込みはありますか」とていねいにたずねる形です。
- to のうしろに主語 we は置けない / うしろの文に足りない物がないので使えない / 見込みの内容を同格の that で説明している / 名詞 chance のうしろに what は続けない

f@ai-4 The fact that many young people don’t vote ___ a serious problem. (be)
> are / being / to be / *is
= 多くの若者が投票しないという事実は、深刻な問題です。
~ 同格の that 節をはさんだ主語と動詞
! 主語の中心は The fact で単数です。間の young people に合わせず、is とします。
- 間の young people に合わせてしまっている / 文の動詞が必要なので ing 形は使えない / 文の動詞の位置に to＋原形は置けない / 中心の The fact に合う単数の形になっている

# concession|譲歩
c@c5-1 Young ___ he is, he has a lot of experience.
> though he / *as / however / but
= 若いけれども、彼は経験が豊富です。
~ 形容詞＋as＋主語＋動詞
! Though he is young と同じ意味です。形容詞を前に出した〈形容詞＋as＋主語＋動詞〉で譲歩を表します。
- 主語の he が2つ重なってしまう / 形容詞を前に出した譲歩の形を作っている / 形容詞のうしろには置かず、前に置く語になる / Young と he is をつないで譲歩を表せない

c@se-2 ___ it rains or not, we will go on the hike.
> If / Unless / Although / *Whether
= 雨が降っても降らなくても、私たちはハイキングに行きます。
~ 譲歩を表す whether 〜 or not
! or not と組んで「〜であろうとなかろうと」という譲歩を表すのは whether です。
- 「もし〜なら」の条件で、どちらでもの意味にならない / 「〜しない限り」の意味で、or not と組まない / 「〜だけれども」の意味で、or not と組まない / 「降っても降らなくても」と譲歩を表している

u@ri-4 ___ all his faults, I still like him.
> In / *For / By / At
= いろいろ欠点はあっても、私はやはり彼が好きです。
~ preposition:〜にもかかわらずは for all
! for all 〜 は「〜にもかかわらず」です。with all 〜 も同じ意味で使われます。
- in all は「全部で」の意味で、譲歩を表せない / for all で「〜にもかかわらず」になる / by all は by all means などで使い、譲歩を表せない / at all は「少しも」の意味で、譲歩を表せない

o@ch-4 Much as I like you, I can’t marry you.
= あなたのことは大好きですが、結婚はできません。
~ Much as＋主語＋動詞
! Much を前に出した譲歩の形で「とても〜だけれども」です。Much as I like you を先にまとめます。

o@cb-2 Even if you apologize, she will not forgive you.
+ despite
= たとえあやまっても、彼女はあなたを許さないでしょう。
~ even if＋文
! うしろに you apologize と文が続くので、前置詞の despite は使えません。Even if でまとめます。

e@c5-3 {*Despite=>Although} the restaurant {is} {rather} expensive, it is always {full}.
= そのレストランはかなり高いのに、いつも満席です。
~ 前置詞の despite と接続詞の although
! the restaurant is 〜 と文が続いています。前置詞の Despite を接続詞の Although に直します。
- うしろに文が続くので Although にする必要がある / 単数の主語に合う動詞で正しい / 「かなり」を表す副詞で正しい / 「いっぱいの」を表す補語で正しい

e@ch-6 Try {*what=>as} he {might}, he {could not} {move} the rock.
= どんなにやってみても、彼はその岩を動かせませんでした。
~ 動詞の原形＋as＋主語＋助動詞
! Try as he might は「どんなにやってみても」です。動詞の原形を前に出し、as でつなぎます。
- 譲歩の決まった形なので as にする必要がある / 主語に続く助動詞で正しい / 過去に「できなかった」ことを表す形で正しい / could not のうしろの原形で正しい

r@cr-4 Granted that he was tired, he should have called us.
> He called us because he was tired. / He didn’t have to call us because he was tired. / *Even if he was tired, he was wrong not to call us. / He was not tired, so he should have called us.
= 彼が疲れていたとしても、電話するべきでした。
~ granted that は「〜だとしても」
! granted that 〜 は「仮に〜だと認めても」という譲歩です。電話しなかったのはよくない、という内容になります。
- 電話したことになり、内容が反対になる / 電話しなくてよいとなり、内容が反対になる / 疲れていても電話しないのはよくないとなり同じ内容 / 疲れていないことになり、内容がちがう

d@se-4 A: This coat is too expensive, isn’t it? / B: ___
> Expensive although it, I’ll buy. / *Expensive as it is, I think it’s worth buying. / As expensive it is as, I buy it. / Despite it is expensive, I’ll buy.
= A: このコート、高すぎますよね。 B: 確かに高いですが、買う価値があると思います。
~ 相手の意見を認めてから反対を言う
! 「高いけれども」と認めてから自分の考えを続けます。Expensive as it is が正しい順です。
- although の位置と主語の形が正しくない / 高いことを認めて、反対の考えを続けている / as の位置が正しくなく、意味が通らない / despite のうしろに文は続けられない

f@ai-4 Be it ever so humble, there ___ no place like home. (be)
> are / be / being / *is
= どんなに粗末でも、わが家にまさる所はありません。
~ Be it ever so 〜 のうしろの文の動詞
! Be it ever so humble は「どんなに粗末でも」という譲歩です。うしろの文は no place が主語なので is とします。
- no place は単数なので are は合わない / 譲歩の部分だけが原形で、文の動詞は原形にしない / 文の動詞が必要なので ing 形は使えない / 単数の no place に合う現在形になっている

# inversion|倒置
c@c5-1 No sooner ___ home than it began to rain.
> I had got / *had I got / did I got / I got
= 家に着くとすぐに、雨が降り始めました。
~ No sooner had＋主語＋過去分詞
! No sooner が文の始めに出ると、うしろは倒置です。先に起きたほうを過去完了にして had I got とします。
- No sooner が前にあるので倒置が必要になる / had を主語の前に出した正しい倒置になる / did のうしろに過去形は置けない / No sooner が前にあるので、ふつうの順にはしない

c@ch-5 Under no circumstances ___ this door.
> you should open / you open should / *should you open / should open you
= どんな事情があっても、このドアを開けてはいけません。
~ 否定の副詞句が前に出た倒置
! Under no circumstances は「どんな事情でも〜ない」という否定です。前に出ると should you open と倒置します。
- 否定の語句が前にあるので倒置が必要になる / 助動詞が動詞のうしろにあり、順番が正しくない / 助動詞を主語の前に出した正しい順になる / 主語は should と open の間に置く

u@ri-4 Hardly had he sat down ___ the phone rang.
> so / that / *when / then
= 彼が座るとすぐに電話が鳴りました。
~ confusable:hardly と組むのは when、no sooner と組むのは than
! Hardly had S 過去分詞 when 〜 で「Sが…するとすぐに〜」です。than は No sooner と組みます。
- 前の文の結果を言う語で、「〜するとすぐに」にはならない / hardly とは組み合わせて使わない / hardly と組んで「〜するとすぐに」になる / 接続詞ではないので、文をつなげない

o@ch-4 Not a single word did she say to me.
= 彼女は私に一言も言いませんでした。
~ 否定の目的語を前に出す
! Not a single word は say の目的語です。否定の語句が前に出たので did she say と倒置します。

o@cb-2 So great was his anger that he couldn’t speak.
+ such
= 彼の怒りはとても大きくて、口もきけませんでした。
~ So＋形容詞＋be動詞＋主語＋that
! So great を前に出すと、was his anger と動詞が先に来ます。形容詞の前なので such ではなく so を使います。

e@c5-3 {At no time} {*I realized=>did I realize} {that} the story {was} false.
= その話がうそだとは、一度も気づきませんでした。
~ At no time のうしろの語順
! At no time「一度も〜ない」が前に出ています。I realized を did I realize と倒置にします。
- 否定の意味を持つ語句で正しい / 否定の語句が前にあるので did I realize にする必要がある / 気づく内容を続ける接続詞で正しい / 過去にそろえた動詞で正しい

e@ch-6 {Among} the guests {*was=>were} {two} {former} presidents.
= 招待客の中に、2人の元大統領がいました。
~ 倒置の文で主語はうしろにある
! 主語はうしろの two former presidents で複数です。前の語句に合わせず、were とします。
- 「〜の中に」を表す前置詞で正しい / うしろの主語が複数なので were にする必要がある / 主語の数を表す語で正しい / 「元の」を表す形容詞で正しい

r@cr-4 Scarcely had the game started when it began to snow.
> It began to snow long after the game started. / The game started as soon as it began to snow. / *It began to snow immediately after the game started. / The game did not start because of the snow.
= 試合が始まるとすぐに、雪が降り始めました。
~ scarcely 〜 when の順番
! Scarcely had A when B は「AするとすぐにB」です。試合が先に始まり、すぐあとに雪が降りました。
- ずっとあとに降り始めたことになり、内容がちがう / 雪が先になり、順番が反対になる / 始まってすぐに降り始めたので同じ内容になる / 試合が始まらなかったことになり、内容がちがう

d@ri-3 A: I can’t stand this heat. / B: ___
> So can I. / Neither I can. / *Neither can I. / I can’t, too.
= A: この暑さには耐えられません。 B: 私もです。
~ can’t の文に「私も」と答える
! 前の文が can’t と否定なので「私も〜ない」です。Neither can I. と助動詞 can を主語の前に出します。
- 肯定の文に「私も」と言うときの形になる / neither が前にあるので倒置が必要になる / 否定の文に「私も」と正しい順で答えている / 否定の文に「〜もない」と言うときは too を使わない

f@ai-4 Only when you lose your health ___ you realize its value. (do)
> did / does / *do / doing
= 健康を失って初めて、その価値に気づくのです。
~ Only when のうしろの倒置と時
! lose が現在形で、いつでも言えることです。主語が you なので倒置に使う形は do です。
- 前の lose が現在形なので過去形は合わない / 主語が you なので does は合わない / 現在のことで、主語の you にも合っている / 倒置に使う助動詞の働きにならない

# emphasis|強調
c@c5-1 What on earth ___ doing here at this hour?
> you are / *are you / do you / you
= こんな時間に、いったいここで何をしているのですか。
~ on earth が入っても疑問文の語順
! on earth は疑問詞を強めるだけです。文の順はふつうの疑問文と同じで are you doing とします。
- 疑問文なので be動詞を主語の前に置く必要がある / 疑問文の正しい順で doing につながっている / doing があるので do ではなく be動詞が必要になる / be動詞がなく、疑問文にならない

c@ch-5 It was his attitude, not his words, ___ made her angry.
> who / what / *that / it
= 彼女を怒らせたのは、彼の言葉ではなく態度でした。
~ not をはさんだ強調構文
! It was と空所の間にある his attitude を強めています。not his words ははさまれた説明で、that でつなぎます。
- 強めているのは人ではないので使えない / 先行詞をふくむ語なので、この形では使わない / It was 〜 that で his attitude を強めている / 2つの部分をつなぐ働きがない

u@ri-4 This plan is ___ no means perfect.
> in / *by / at / for
= この計画は決して完ぺきではありません。
~ setPhrase:決して〜ないは by no means
! by no means は「決して〜ない」と否定を強めます。not を使わずに強い否定を表せます。
- in no means という言い方は使わない / by no means で「決して〜ない」になる / at no means という言い方は使わない / for no means という言い方は使わない

o@ch-4 It is not [the price but the quality that] matters.
= 大切なのは値段ではなく品質です。
~ It is not A but B that の形
! It is と that の間に not A but B をそのまま入れます。強めているのは B の the quality です。

o@cb-2 I myself [have seen the accident with my own] eyes.
+ me
= 私自身がこの目でその事故を見たのです。
~ myself と my own で強める
! 主語の I を myself で強め、my own eyes「自分自身の目」でさらに強めます。me は使いません。

e@c5-3 {It was} {in 1969} {*which=>that} {humans} first landed on the moon.
= 人類が初めて月に着陸したのは1969年でした。
~ 時の語句を強める that
! in 1969 という時の語句を強めています。うしろの文に足りない物はないので which ではなく that を使います。
- 強調構文の始まりとして正しい / 強める時の語句で使われていて正しい / 時の語句を強めているので that にする必要がある / うしろの文の主語で正しい

e@ch-6 {The exam} {was} {*very=>much} {more difficult} than I had expected.
= 試験は予想していたよりずっと難しかったです。
~ 比較級を very で強めない
! more difficult は比較級です。比較級を強めるのは much や far で、very は使えません。
- 1つに決まった試験を表す主語で正しい / 過去の話に合う be動詞で正しい / 比較級を強めるので much にする必要がある / 長い形容詞の比較級で正しい

r@cr-4 He is anything but a gentleman.
> He is nothing but a gentleman. / *He is not a gentleman at all. / He is almost a gentleman. / He is a gentleman in every way.
= 彼は決して紳士ではありません。
~ anything but と nothing but の区別
! anything but 〜 は「〜以外なら何でも→決して〜ではない」です。not 〜 at all と同じ内容になります。
- 「紳士にほかならない」となり、内容が反対になる / 「まったく紳士ではない」となり、同じ内容になる / ほとんど紳士だとなり、内容がちがう / あらゆる点で紳士だとなり、内容が反対になる

d@se-4 A: You never listen to me. / B: That’s not true. ___
> I do listening to you. / I did listens to you. / *I do listen to you. / I am listen to you.
= A: 私の話を全然聞いてくれないね。 B: そんなことはないよ。ちゃんと聞いているよ。
~ 相手の言葉に do で言い返す
! 相手の never を打ち消して「ちゃんと聞いている」と強めます。do のうしろは原形の listen です。
- 強める do のうしろに ing 形は置けない / 強める did のうしろに s の付いた形は置けない / 「確かに聞いている」と正しい形で強めている / be動詞のうしろに原形は置けない

w@ch-3 This is the ___ thing I need. / She was ___ surprised at the news.
> most / *very / much / same
= これはまさに私に必要な物です。彼女はその知らせにとてもおどろきました。
~ 名詞も形容詞も強める very
! the very＋名詞は「まさにその〜」、very＋形容詞は「とても」です。両方の空所に入る1語は very です。
- the most thing という言い方は使わない / 「まさにその」と「とても」の両方を表せる / the much thing という言い方は使わない / 2つ目の空所で surprised を強められない

# ellipsis|省略
c@c5-1 Come with me if you want ___.
> it / *to / so / that
= そうしたければ、いっしょに来てください。
~ くり返しをさける to
! if you want to (come with me) の、くり返しになる部分を省きます。to だけを残すのが正しい形です。
- 前の動作をくり返す代わりにならない / 前の動詞をくり返さず、to だけを残している / want のうしろで前の動作を受けられない / want のうしろで前の動作を受けられない語

c@se-2 “Will it rain tomorrow?” “I hope ___.”
> not it / don’t / *not / no so
= 「明日雨が降るでしょうか。」「降らないといいですね。」
~ that 節の代わりの not
! I hope that it will not rain. の that 以下を not 1語で表します。I hope not. は「そうでないといい」です。
- it が余分で、that 節の代わりにならない / hope のうしろに don’t だけは置けない / 否定の that 節の代わりを1語でしている / 否定の that 節の代わりにならない形

u@ri-4 There is little, if ___, hope of success.
> some / ever / *any / not
= 成功の見込みは、たとえあるとしても、ほとんどありません。
~ setPhrase:たとえあるとしてもは if any
! little, if any, は「たとえあるとしてもほとんどない」です。量や数には if any、回数には if ever を使います。
- 否定に近い文で「あるとしても」を表せない / 回数について言う語で、hope の量に合わない / if any で「たとえあるとしても」になる / if not は「〜でないにしても」で、流れに合わない

o@ch-4 When asked about his plans, he said nothing.
= 計画についてたずねられたとき、彼は何も言いませんでした。
~ When＋過去分詞（主語と be の省略）
! When he was asked の he was を省いた形です。When asked about his plans をまとめて先に置きます。

o@cb-2 Correct the errors in this report, if any.
+ something
= 間違いがあれば、この報告書の間違いを直しなさい。
~ 文の最後に置く if any
! if there are any (errors) を短くして if any とします。文の最後にコンマを付けて置きます。

e@c5-3 {While} {*stay=>staying} in London, I {visited} {many} museums.
= ロンドンに滞在している間、私は多くの美術館を訪れました。
~ While＋〜ing の省略
! While I was staying の I was を省いた形です。残るのは ing 形なので stay を staying に直します。
- 「〜している間」を表す接続詞で正しい / I was を省いた形なので staying にする必要がある / 過去の動作を表す動詞で正しい / 数えられる複数の名詞に合い正しい

e@ch-6 You may {stay} {here} if {you’d like} {*so=>to}.
= もしそうしたければ、ここにいてもいいですよ。
~ would like のうしろに残す語
! if you’d like to (stay here) の stay here を省きます。so ではなく to を残します。
- 助動詞のうしろの原形で正しい / 場所を表す副詞で使われていて正しい / 「〜したい」のていねいな形で正しい / くり返しを省いて to を残す必要がある

r@cr-4 If necessary, I will help you.
> I will help you because it is necessary. / *I will help you if it is necessary. / Helping you is not necessary. / You must help me if necessary.
= 必要なら、お手伝いします。
~ if necessary に it is を補う
! If necessary は If it is necessary の it is を省いた形です。補った文が同じ内容になります。
- 必要だと決まっていることになり、内容がちがう / 省かれた it is を補っていて、同じ内容になる / 必要ではないとなり、内容がちがう / 手伝う人が反対になっている

d@cg-3 A: Would you like to join our study group? / B: ___
> I’d love it to. / *I’d love to, but I have a part-time job. / I love join, but no. / I’d love, but I can’t to.
= A: 私たちの勉強会に入りませんか。 B: そうしたいのですが、アルバイトがあるんです。
~ I’d love to で止めて断る
! I’d love to (join) の動詞を省き、to で止めます。but のあとに断る理由を続けています。
- it が余分で、to の位置も正しくない / to で止めて、うしろに断る理由を続けている / love のうしろに原形は置けない / to の位置が正しくなく、形がくずれている

f@ai-4 Once ___, this lesson will never be forgotten. (learn)
> learning / learn / *learned / to learn
= 一度学べば、この教えは決して忘れられないでしょう。
~ Once のうしろに残る過去分詞
! Once it is learned の it is を省いた形です。教えは「学ばれる」側なので過去分詞の learned とします。
- 教えが何かを学ぶ側になってしまう / once のうしろに原形だけは置けない / 「学ばれれば」という受け身の形になっている / once のうしろに to＋原形は置けない

# agreement|一致
c@c5-1 The elderly ___ admitted free of charge on Mondays.
> is / be / *are / has
= お年寄りは、月曜日は無料で入れます。
~ the＋形容詞は「〜な人々」
! the elderly は「お年寄りの人々」という複数の意味です。動詞は are を使います。
- 人々を表す複数の主語なので is は合わない / 主語に合わせて形を変える必要がある / 「お年寄りの人々」という複数の意味に合う / うしろの admitted free につながらず、数も合わない

c@ch-5 Ten miles ___ a long way to walk.
> are / *is / have / were being
= 10マイルは歩くには長い道のりです。
~ 距離をひとまとまりで考える
! Ten miles は複数の形ですが、1つの距離として考えるので単数です。is を使います。
- 1つの距離と考えるので複数にはしない / 1つの距離としてまとめて受けている / うしろの a long way につながらない / 1つの距離で、進行形にする理由もない

u@ri-4 A number of students ___ absent yesterday.
> was / *were / has been / is
= 昨日、何人もの生徒が欠席しました。
~ confusable:a number of 〜 は複数、the number of 〜 は単数
! a number of students は「何人もの生徒」で複数なので were です。the number of なら「数」が主語で単数になります。
- 「数」が主語のときの単数の形になっている / 「何人もの生徒」という複数の主語に合う / 単数の形で、yesterday とも合わない / 単数の形で、時も合っていない

o@ch-4 Neither you nor I am responsible for this mistake.
= あなたにも私にも、この間違いの責任はありません。
~ neither A nor B の動詞は B に
! 動詞は近い B の I に合わせて am です。responsible for のうしろに this mistake を続けます。

o@cb-2 Two thirds of the land is covered with forest.
+ are
= その土地の3分の2は森におおわれています。
~ 分数＋of のうしろの名詞に合わせる
! 分数の動詞は of のうしろの名詞に合わせます。the land は単数なので are ではなく is とします。

e@c5-3 {The quality} of these apples {*are=>is} {not as good} {as} last year’s.
= これらのりんごの質は、去年のものほどよくありません。
~ 主語の中心は of の前
! 主語の中心は The quality で単数です。近くの apples に合わせず、is に直します。
- 主語の中心になる単数の名詞で正しい / 中心の The quality に合わせて is にする必要がある / 「〜ほどよくない」の前半で正しい / not as と組む語で正しい

e@cb-3 {The teacher}, {together with} {his students}, {*are=>is} planning a trip to Nara.
= 先生は、生徒たちといっしょに、奈良への旅行を計画しています。
~ together with は主語に数えない
! 主語は The teacher だけで、together with 〜 は付け足しです。単数なので is とします。
- 1人を表す、文の主語で正しい / 「〜といっしょに」を表す語句で正しい / 「彼の生徒たち」を表す複数の名詞で正しい / 主語は The teacher だけなので is にする必要がある

r@cr-4 Every boy and girl has a locker.
> Some boys and girls have lockers. / *All the boys and girls have their own lockers. / The boys and girls share one locker. / Either the boys or the girls have lockers.
= 男の子も女の子も、それぞれロッカーを持っています。
~ every A and B は1人ずつ全員
! every は「どの〜も」と1人ずつ考えるので has で受けます。内容は「全員がロッカーを持つ」です。
- 一部の人だけになり、内容がちがう / 全員が自分のロッカーを持つので同じ内容になる / 1つを共同で使うことになり、内容がちがう / どちらか一方だけになり、内容がちがう

d@tk-4 A: How much is the tour? / B: ___
> Fifty dollars are the price it. / *Fifty dollars is all you need. / Fifty dollars have the tour. / The tour are fifty dollars.
= A: そのツアーはいくらですか。 B: 50ドルだけで大丈夫です。
~ 金額を単数で受けて答える
! Fifty dollars は1つの金額と考えるので is で受けます。「必要なのは50ドルだけ」という答えです。
- 語順が正しくなく、動詞も金額に合わない / 1つの金額として単数で受け、質問に答えている / 金額がツアーを持つとなり、意味が通らない / 主語の The tour は単数なので are は合わない

f@ai-4 Either my parents or my sister ___ going to meet you. (be)
> are / be / being / *is
= 両親か姉のどちらかが、あなたを迎えに行きます。
~ either A or B の近い方に合わせる
! either A or B の動詞は B に合わせます。近い my sister は単数なので is とします。
- 前の my parents に合わせてしまっている / 主語に合わせて形を変える必要がある / 文の動詞が必要なので ing 形は使えない / 近い my sister に合う単数の形になっている

# comparison|比較構文
c@c5-1 I like him all the ___ for his faults.
> well / most / *better / good
= 欠点があるから、かえっていっそう彼が好きです。
~ all the＋比較級＋for
! all the＋比較級＋for 〜 は「〜だからいっそう…」です。like 〜 better の比較級 better を使います。
- 比較級ではないので「いっそう」を表せない / 最上級なので、この形には合わない / 「〜だからいっそう好き」を表す比較級になる / 形容詞のもとの形で、like を説明できない

c@cr-2 This room is three times ___ that one.
> larger as / as larger as / *the size of / large than
= この部屋はあの部屋の3倍の広さです。
~ 倍数＋the＋名詞＋of
! 「〜の3倍の広さ」は three times as large as のほかに、three times the size of 〜 とも言えます。
- 比較級と as を組み合わせることはできない / as と as の間に比較級は置けない / 倍数のうしろに「大きさ」の名詞を正しく置いている / than の前は比較級にする必要がある

u@ri-4 I know better ___ to believe such a story.
> as / that / *than / rather
= 私はそんな話を信じるほどおろかではありません。
~ setPhrase:〜するほどおろかではないは know better than to
! know better than to 〜 は「〜しないくらいの分別がある」です。比較級 better のうしろなので than を使います。
- better は比較級なので as とは組まない / うしろに to＋原形を続けられない / know better than to の決まった形になる / 比べる相手を続ける働きがない

o@ch-4 Tokyo is larger than any other city in Japan.
= 東京は日本のほかのどの都市よりも大きいです。
~ than any other＋単数名詞
! any other のうしろは単数の city です。「ほかのどの〜よりも」で最上級の意味になります。

o@cb-2 She earns twice as much money as I do.
+ more
= 彼女は私の2倍のお金をかせいでいます。
~ twice as much＋名詞＋as
! 「2倍の量の〜」は twice as much money as の順です。名詞 money を much のすぐうしろに置き、more は使いません。

e@c5-3 {He} {is} {*cleverer=>more clever} {than} honest.
= 彼は正直というより、抜け目がありません。
~ 同じ人の性質どうしを比べる more
! 1人の人の2つの性質を比べるときは、短い語でも er を付けず more A than B とします。cleverer を more clever に直します。
- 主語として正しく使われている / 主語に合う be動詞で正しい / 性質どうしの比較なので more clever にする必要がある / 2つ目の性質を続ける語で正しい

e@ch-6 This model {is} {*superior than=>superior to} {the old one} in {every} respect.
= この型は、あらゆる点で古い型よりすぐれています。
~ superior のうしろは than でなく to
! superior「すぐれた」は比べる相手を to で表します。superior than を superior to に直します。
- 単数の主語に合う動詞で正しい / 比べる相手は to で表すので superior to にする必要がある / 比べる相手の「古い型」を表して正しい / 単数の名詞の前に置く語で正しい

r@cr-4 He is no less busy than you are.
> He is less busy than you. / You are busy, but he is not busy. / *He is just as busy as you are. / Neither he nor you are busy.
= 彼はあなたに劣らず忙しいです。
~ no less 〜 than は「同じくらい〜」
! no less busy than は「あなたに負けないくらい忙しい」です。2人とも忙しいので as busy as で言いかえられます。
- 彼のほうが忙しくないとなり、内容がちがう / 彼が忙しくないとなり、内容が反対になる / 同じくらい忙しいとなり、同じ内容になる / 2人とも忙しくないとなり、内容が反対になる

d@se-4 A: How was the exam? / B: ___
> It was easier as I thought. / It was easy more than I thought it would be. / It was the easiest than any other exam before. / *It was much easier than I had expected.
= A: 試験はどうでしたか。 B: 思っていたよりずっと簡単でした。
~ 予想と比べて感想を言う
! 「思っていたよりずっと簡単」は much easier than I had expected です。予想したのは試験の前なので had を使います。
- 比較級と as を組み合わせることはできない / 語順が正しくなく、easy も比較級になっていない / 最上級と than を組み合わせることはできない / 比較級を much で強め、予想と正しく比べている

f@ai-4 The more carefully you read the text, the ___ you will understand it. (well)
> best / good / *better / well
= 注意して読めば読むほど、文章がよく理解できるでしょう。
~ the 比較級の2つ目に合う形
! 〈the＋比較級〉を2つ並べる文です。well の比較級は better なので the better とします。
- 最上級なので、前の比較級とそろわない / 形容詞で、比較級にもなっていない / 前とそろう well の正しい比較級になる / もとの形のままで、前とそろわない

# whale|クジラ構文
c@c5-1 A mushroom is ___ more a plant than a cat is.
> any / *no / not / much
= キノコが植物でないのは、ネコが植物でないのと同じです。
~ no more A than B は両方を否定
! no more 〜 than … は「…でないのと同様に〜でない」です。than のうしろにも否定の意味がふくまれます。
- any を使うなら、前に not が必要になる / 両方を否定する決まった形を作っている / not more 〜 than では「より以上ではない」の意味になる / 「ネコよりずっと植物に近い」となり、内容がちがう

c@ch-5 He has no ___ than 100 yen in his pocket.
> less / many / *more / most
= 彼はポケットに100円しか持っていません。
~ 少なさを強める no more than
! no more than は「〜しか（ない）」と少なさを強めます。only と同じ意味になります。
- 「100円も持っている」と多さを強める意味になる / 比較級ではないので than と組めない / 「〜しかない」と少なさを強めている / 最上級なので than と組めない

u@ri-4 She can’t drive a car, ___ less a truck.
> many / *much / very / more
= 彼女は車を運転できません。ましてトラックはなおさらです。
~ setPhrase:まして〜ないは much less
! 否定の文のあとの much less は「まして〜はなおさらない」です。still less とも言います。
- many less という言い方は使わない / 否定のあとで「まして〜ない」を表している / 比較級の less を very で強めることはできない / more less という言い方は使わない

o@ch-4 I am no more tired than you are.
= あなたが疲れていないのと同様に、私も疲れていません。
~ no more＋形容詞＋than
! no more tired than は2人とも疲れていないことを表します。than のうしろは肯定の形 you are のままです。

o@cb-2 He [paid no less than ten] thousand yen for it.
+ little
= 彼はそれに1万円も払いました。
~ 多さを強める no less than
! no less than は「〜も」と量の多さを強めます。金額 ten thousand yen の前に置き、little は使いません。

e@c5-3 {You} {are} {*not more=>no more} a genius {than} I am.
= 私が天才でないのと同様に、あなたも天才ではありません。
~ not more と no more のちがい
! 「…でないのと同様に〜でない」は no more A than B です。not more を no more に直します。
- 主語として正しく使われている / 主語に合う be動詞で正しい / 両方を否定する形なので no more にする必要がある / no more と組む語で正しい

e@ch-6 Sleep is {no} {less} necessary {to health} {*as=>than} good food is.
= 睡眠は、よい食べ物と同じように健康に必要です。
~ no less のうしろは than
! no less A than B は「Bと同様にA」です。less は比較級なので as ではなく than を使います。
- less と組んで決まった形を作り正しい / necessary の程度を表す比較級で正しい / 「健康にとって」を表す語句で正しい / less は比較級なので than にする必要がある

r@cr-4 I can no more swim than a stone can.
> I can swim better than a stone. / *I can’t swim at all, just like a stone. / A stone can swim more than I can. / I can swim, but not very well.
= 私は石と同じで、まったく泳げません。
~ ありえない例で「まったく〜ない」を強める
! 石が泳げないのは明らかです。それと同じだと言って「まったく泳げない」ことを強めています。
- 泳げることになり、内容が反対になる / 石と同じくまったく泳げないので同じ内容になる / 石が泳げることになり、意味が通らない / 少しは泳げることになり、内容がちがう

d@c5-2 A: How long will the repair take? / B: ___ You can wait here.
> No less than two weeks, I’m sorry. / *No more than ten minutes. / Not less ten minutes than. / No more ten minutes as.
= A: 修理にはどのくらいかかりますか。 B: ほんの10分です。ここでお待ちいただけます。
~ 短さを伝える no more than
! ここで待てるので短い時間です。no more than ten minutes は「ほんの10分」と短さを強めます。
- 2週間もかかるとなり、ここで待つ話に合わない / 短い時間だと伝えて、待てる話に合う / than の位置が正しくなく、意味が通らない / as とは組まず、than が必要になる

f@ai-4 He is not so much a scholar as he ___ a journalist. (be)
> are / being / be / *is
= 彼は学者というよりジャーナリストです。
~ not so much A as B の動詞
! as のうしろにも he が主語の文が続くので、be を is にします。「AというよりむしろB」の形です。
- 主語が he なので are は合わない / 文の動詞が必要なので ing 形は使えない / 主語に合わせて形を変える必要がある / 主語の he に合う現在形になっている

# prep|前置詞
c@c5-1 ___ hearing the news, she turned pale.
> By / In / *On / For
= その知らせを聞くとすぐに、彼女は青ざめました。
~ 〜するとすぐにを表す前置詞
! On＋〜ing は「〜するとすぐに」です。In＋〜ing は「〜するときに・〜する際に」の意味になります。
- by 〜ing は「〜することによって」と手段を表す / 「〜する際に」の意味で、すぐあとの変化に合わない / On 〜ing で「〜するとすぐに」になる / for 〜ing は理由や目的を表し、時を表せない

c@ch-5 The shop sells sugar ___ the kilogram.
> in / at / for / *by
= その店は砂糖をキログラム単位で売っています。
~ 単位を表す by the
! by the＋単位で「〜単位で」を表します。by the hour「1時間いくらで」も同じ使い方です。
- in kilograms の形なら使えるが、the とは合わない / 値段を表すときに使い、単位には使わない / 値段と交換することを表し、単位には使わない / by the kilogram で「キログラム単位で」になる

u@ri-4 He was absent on account ___ illness.
> for / to / *of / with
= 彼は病気のために欠席しました。
~ setPhrase:〜のためには on account of
! on account of 〜 は「〜のために」と理由を表します。because of 〜 と同じ働きで、うしろに名詞を置きます。
- on account for という言い方は使わない / on account to という言い方は使わない / on account of で「〜のために」になる / on account with という言い方は使わない

o@ch-4 The train was delayed owing to heavy snow.
= 大雪のために電車が遅れました。
~ owing to＋名詞で理由を言う
! owing to 〜 は「〜のために」です。was delayed のうしろに、理由の owing to heavy snow を続けます。

o@cb-2 He took [me by the arm and led] me out.
+ my
= 彼は私の腕をつかんで、外へ連れ出しました。
~ 人＋by the＋体の部分
! 「人の腕をつかむ」は take＋人＋by the arm です。先に人を置き、体の部分には my ではなく the を付けます。

e@c5-3 {We} must {*comply to=>comply with} {the rules} {of} the dormitory.
= 私たちは寮の規則に従わなければなりません。
~ comply のうしろの前置詞
! 「規則に従う」は comply with 〜 です。日本語の「に」につられて to を使わないようにします。
- 主語として正しく使われている / 従う物は with で表すので comply with にする必要がある / 従う内容を表す名詞で正しい / 「〜の」を表す前置詞で正しい

e@ch-6 She {accused} {him} {*for=>of} {stealing} her purse.
= 彼女は、財布を盗んだと彼を責めました。
~ accuse 人 of と blame 人 for
! 「人を〜で責める・訴える」は accuse 人 of 〜 です。for を使うのは blame です。
- 「責めた」の過去形で正しい / 責めた相手を表す目的語で正しい / accuse と組む前置詞なので of にする必要がある / 前置詞のうしろの ing 形で正しい

w@ch-3 The rumor turned ___ to be true. / We have run ___ of milk.
> around / away / *out / into
= そのうわさは本当だと分かりました。牛乳を切らしてしまいました。
~ turn out と run out に共通の1語
! turn out to be は「〜だと分かる」、run out of は「〜を切らす」です。両方に入る1語は out になります。
- turn around は「向きを変える」で、run around of とも言わない / turn away は「顔をそむける」で、run away of とも言わない / 「〜だと分かる」と「切らす」の両方を作れる / turn into は「〜に変わる」で、run into は「〜にぶつかる」

d@se-4 A: Why was the event so successful? / B: ___
> It was thanks for everyone helping us. / *It was thanks to all the volunteers. / Because of everyone helped. / It was due for the volunteers.
= A: どうして行事はそんなにうまくいったのですか。 B: ボランティアのみなさん全員のおかげです。
~ 成功の理由を thanks to で答える
! よい結果の理由を「〜のおかげ」と言うのは thanks to 〜 です。thanks for は相手へのお礼に使います。
- thanks for はお礼の言い方で、理由を表せない / 「〜のおかげで」とよい結果の理由を答えている / because of のうしろに文は続けられない / 理由を表すときは due to と to を使う

f@ai-4 In addition to ___ English, she teaches French. (teach)
> teach / *teaching / taught / be teaching
= 英語を教えることに加えて、彼女はフランス語も教えています。
~ in addition to のうしろの動詞
! in addition to の to は前置詞です。「〜することに加えて」なので teaching と ing 形にします。
- to が前置詞なので原形は置けない / 前置詞 to のうしろの正しい ing 形になる / 前置詞 to のうしろに過去形は置けない / to が前置詞なので原形の be は置けない
`)
