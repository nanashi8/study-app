// 入試をもとにした文法・語法の問題（5級の12単元）。書き方は build.js。
import { examQuestions } from './build.js'

export const GRAMMAR_EXAM_5 = examQuestions('5', `
# be|be動詞
c@ue8-6 One of my brothers ___ a doctor in Osaka.
> are / *is / am / be
= 私の兄弟の1人は大阪で医者をしています。
~ One of 〜 が主語なら単数の is
! 主語の中心は brothers ではなく One です。「〜のうちの1人」は1人なので、be動詞は is にします。
- brothers に合わせた形で、中心の One に合わない / 中心の One は単数なので is になる / am を使うのは主語が I のときだけ / 主語のある文で原形の be は使えない

c@ke8-1 These flowers in the garden ___ very beautiful now.
> is / am / *are / do
= 庭のこれらの花は今とてもきれいです。
~ 動詞の直前の名詞にまどわされない
! 主語は These flowers で複数です。直前の garden に合わせず、中心の flowers に合わせて are を選びます。
- 直前の garden に合わせた形で、主語に合わない / am は主語が I のときの形で、花には使えない / 中心の flowers が複数なので are になる / do は「〜する」の語で、beautiful とつなげない

c@kn6-3 Ken and I ___ in the same class, so we often study together.
> am / is / *are / was
= ケンと私は同じクラスなので、よくいっしょに勉強します。
~ A and I は「私たち」と考える
! Ken and I は we と同じ「私たち」なので、be動詞は are です。直前の I だけを見て am にしないようにします。
- 主語は I だけでなく、ケンもふくむ2人なので使えない / 主語が2人なので、1人のときの is は合わない / Ken and I は2人なので are を使う / 1人に使う形で、今の習慣の話とも合わない

u@ue7-6 Aya is good ___ playing the guitar.
> in / *at / for / to
= アヤはギターをひくのが上手です。
~ adjPrep:得意だは be good at
! 「〜が得意だ」は be good at 〜 で表します。at のあとには名詞か ing 形を置くので、at playing となります。
- 日本語の「〜において」につられた形で使わない / be good at で「〜が得意だ」を表す / be good for は「〜によい」で意味がちがう / be good to は「〜に親切だ」で意味がちがう

o@ue8-3 The students in this room are from Canada.
= この部屋にいる生徒たちはカナダ出身です。
~ 主語に場所の説明が付く be動詞の文
! 「この部屋にいる生徒たち」を The students in this room とまとめて主語にし、そのあとに are from Canada を続けます。

o@tg25-3 Is your father at home now?
+ does
= あなたのお父さんは今、家にいますか。
~ be動詞の疑問文に does は使わない
! 「〜にいますか」は be動詞の疑問文です。Is を文の始めに置き、主語 your father、場所 at home の順に続けます。does は使いません。

r@ue8-2 Mr. Brown is our English teacher. => Mr. Brown ___ us English.
> teach / *teaches / teaching / is teach
= ブラウン先生は私たちに英語を教えています。
~ 「〜の先生だ」を「〜を教える」に言いかえる
! 「私たちの英語の先生だ」は「私たちに英語を教える」と同じです。主語が3人称単数なので teaches とします。
- 主語が Mr. Brown なので、s のない形は合わない / 主語が3人称単数なので es を付けて teaches / be動詞なしの ing 形だけでは文の動詞にならない / is と動詞の原形を並べることはできない

r@ue7-2 Emi can swim well. => Emi is a good ___.
> swim / swimming / *swimmer / swims
= エミは上手に泳ぐことができます。
~ 「上手に〜する」を「よい〜する人だ」に言いかえる
! can swim well は「泳ぎのうまい人だ」と言いかえられます。a good のあとには人を表す名詞 swimmer を置きます。
- 動詞の形なので「泳ぐ人」を表せない / 「泳ぐこと」という意味で、エミという人とイコールにならない / 「泳ぐ人」を表す名詞で a good に続く / 動詞に s を付けた形で、a good のあとに置けない

d@tg25-4 A: Are you busy this afternoon? / B: ___ I have a piano lesson at three.
> *Yes, I am. / No, I’m not. / Yes, I do. / Yes, you are.
= A: 今日の午後はいそがしいですか。 B: はい、いそがしいです。3時にピアノのレッスンがあります。
~ Are you 〜? には I am で答える
! Are you 〜? は be動詞の疑問文なので Yes, I am. で答えます。あとに用事を言っているので、いそがしいと答えたと分かります。
- be動詞でたずねられ、用事もあるので合う / あとの「レッスンがある」と話が合わない / do は一般動詞の疑問文への答えに使う / 自分のことを答えるので主語は I になる

f@kt7-1 My grandparents ___ always kind to me. (be)
> is / *are / been / being
= 祖父母はいつも私にやさしいです。
~ be を主語に合わせて変える
! 主語 My grandparents は祖父と祖母の2人で複数です。今のことを言う文なので、be を are に変えます。
- 主語が1人のときの形なので合わない / 主語が複数の現在の文なので are になる / have などがないので過去分詞は使えない / ing 形だけでは文の動詞にならない

# verb|一般動詞・3単現
c@ke8-1 My sister ___ to school by bus every day.
> go / going / *goes / is go
= 姉は毎日バスで学校へ行きます。
~ every day の文で主語が3人称単数なら es
! 毎日の習慣なので現在形を使います。主語 My sister は3人称単数なので、go に es を付けて goes とします。
- 主語が3人称単数なので、そのままの形は使えない / be動詞がないので ing 形は文の動詞にならない / 3人称単数が主語の現在形なので goes になる / is と動詞の原形を並べることはできない

c@ue8-6 Tom and his brother ___ in this park after school.
> plays / playing / is playing / *play
= トムと弟は放課後にこの公園で遊びます。
~ 主語が2人なら s を付けない
! 主語は Tom and his brother の2人で複数です。直前の brother だけを見て plays とせず、play を選びます。
- 直前の brother だけに合わせた形で誤り / be動詞がないので ing 形は使えない / 主語が2人なので is は合わない / 主語が複数なので s を付けない

c@kn6-3 This train ___ at every station, so it takes a long time.
> stop / *stops / stopping / are stopping
= この電車は全部の駅に止まるので、時間がかかります。
~ 物が主語でも3人称単数
! This train は「それ」と言いかえられる3人称単数です。物が主語でも、現在形の動詞には s を付けて stops とします。
- 主語が3人称単数なので s が必要になる / 物の主語でも3人称単数なので s を付ける / be動詞がないので文の動詞にならない / 主語は1つの電車なので are は合わない

u@kn6-2 We ___ a school festival in October.
> do / make / *have / play
= 私たちの学校では10月に文化祭があります。
~ verbNoun:行事があるは have
! 行事や集まりが「ある・行う」は have で表します。have a school festival で「文化祭がある」という意味です。
- 宿題や仕事などを「する」ときに使う / 物を作るときの語で、行事には合わない / 行事が「ある」は have で表す / 競技や楽器に使う語で、行事には合わない

o@ue7-3 My uncle has two cats and a dog.
= おじはネコを2ひきと犬を1ぴき飼っています。
~ 飼っているを has で表す
! 主語 My uncle のあとに動詞 has を置き、飼っているものを two cats and a dog の順に and でつなぎます。
& uncle has a dog and two cats

o@tg26-3 She teaches math at our school.
+ teacher
= 彼女は私たちの学校で数学を教えています。
~ 「教えています」を動詞1語で言う
! 「教えています」は職業や習慣を表すので、現在形の teaches を使います。math、at our school の順に続け、teacher は使いません。

r@ue8-2 There are many temples in this city. => This city ___ many temples.
> have / is / *has / does
= この市にはたくさんの寺があります。
~ There are 〜 を has で言いかえる
! 「この市に寺がある」は「この市は寺を持っている」と言いかえられます。主語 This city は単数なので has です。
- 主語が単数の This city なので合わない / 「市は寺だ」という意味になってしまう / 主語が3人称単数なので have は has になる / 「する」の意味になり、寺とつながらない

r@tg25-2 Kumi is a good singer. => Kumi ___ well.
> sing / singer / is sing / *sings
= クミは歌が上手です。
~ 「上手な歌い手だ」を「上手に歌う」に言いかえる
! a good singer は「上手に歌う人」なので、動詞を使って sings well と言えます。主語が Kumi なので s を付けます。
- 主語が3人称単数なので s が必要になる / 人を表す名詞なので、文の動詞にならない / is と動詞の原形を並べることはできない / 主語が3人称単数の現在形なので合う

d@ke8-2 A: What does your brother do? / B: ___
> He is in his room. / *He works at a hospital. / He does it almost every day. / He is fifteen.
= A: お兄さんの仕事は何ですか。 B: 病院で働いています。
~ What does 〜 do? は仕事をたずねる
! What does your brother do? は、ふだん何をしている人かという仕事の質問です。働く場所を答えた文が合います。
- 今いる場所の答えで、Where の質問に合う / 仕事をたずねる質問に働く場所で答えている / 何をするのか分からず、質問の答えにならない / 年れいの答えで、How old の質問に合う

f@na8-2 My mother ___ English every morning on the train. (study)
> studys / *studies / studying / study
= 母は毎朝、電車で英語を勉強します。
~ y で終わる動詞の3単現
! 主語 My mother は3人称単数です。study は「子音字＋y」で終わるので、y を i に変えて es を付け、studies とします。
- s を付けるだけでは正しいつづりにならない / 子音字＋y なので y を i にして es を付ける / be動詞がないので文の動詞にならない / 主語が3人称単数なので es が必要になる

# negq|否定文・疑問文
c@ue8-6 My brother ___ like milk, but he likes cheese.
> don’t / isn’t / *doesn’t / not
= 弟は牛乳は好きではありませんが、チーズは好きです。
~ 3人称単数の一般動詞の否定
! 主語 My brother は3人称単数で、like は一般動詞です。否定文は doesn’t のあとに動詞の原形 like を置きます。
- I や you、複数の主語に使う形で合わない / be動詞の否定で、like といっしょに使えない / 主語が3人称単数で一般動詞の文なので合う / not だけを動詞の前に置くことはできない

c@ke8-1 ___ your grandparents work on their farm on Saturdays?
> Are / Does / Is / *Do
= おじいさんとおばあさんは土曜日に農場で働いていますか。
~ 複数の主語の疑問文は Do
! work は一般動詞なので、疑問文は Do か Does で始めます。主語 your grandparents は2人なので Do を使います。
- be動詞のあとに原形の work は続けられない / 主語が1人のときの形で、2人の主語に合わない / be動詞の疑問文なので work とは使えない / 複数の主語で一般動詞の疑問文なので合う

c@kn6-3 ___ this bus go to the city library?
> Is / *Does / Do / Are
= このバスは市立図書館へ行きますか。
~ 物が主語の一般動詞の疑問文
! 文の中に一般動詞の原形 go があるので、be動詞では始めません。主語 this bus は3人称単数なので Does を使います。
- 原形の go があるので be動詞は使えない / 主語が単数の物で一般動詞の文なので合う / 主語が複数のときの形で、this bus に合わない / 原形の go がある文に be動詞は使えない

u@ue7-6 Do you ___ breakfast every morning?
> do / *have / make up / play
= あなたは毎朝、朝食を食べますか。
~ verbNoun:朝食を食べるは have breakfast
! 「朝食を食べる」は eat のほかに have でも表せます。have breakfast のとき、breakfast の前に a は付けません。
- 食事を「する」という意味では使わない / have breakfast で「朝食を食べる」になる / 「作り上げる」などの意味で、食べる意味にならない / 競技や楽器に使う語で、食事には合わない

o@ue8-3 My father does not drink coffee at night.
= 父は夜にはコーヒーを飲みません。
~ does not のあとは原形
! 主語 My father のあとに does not を置き、動詞は原形の drink にします。そのあとに coffee、at night と続けます。

o@kn6-4 What time does the next train leave?
+ is
= 次の電車は何時に出ますか。
~ What time のあとは疑問文の語順
! 「何時」の What time を先に置き、does、主語 the next train、動詞の原形 leave の順に並べます。is は使いません。

r@ue8-2 Ms. Sato isn’t a math teacher. => Ms. Sato ___ math.
> isn’t teach / don’t teach / *doesn’t teach / not teaches
= 佐藤さんは数学の先生ではありません。
~ be動詞の否定を一般動詞の否定に言いかえる
! 「数学の先生ではない」は「数学を教えていない」と言えます。主語が3人称単数なので doesn’t teach とします。
- isn’t のあとに原形の動詞は置けない / 主語が3人称単数なので don’t は合わない / 3人称単数の否定なので doesn’t＋原形になる / not だけでは否定文を作れない

r@hk8-3 How many clubs does your school have? => How many clubs ___ at your school?
> do they / *are there / is there / have they
= あなたの学校にはクラブがいくつありますか。
~ have の疑問文を there are に言いかえる
! 「学校はクラブをいくつ持っているか」は「学校にクラブがいくつあるか」と同じです。clubs は複数なので are there を使います。
- they が何か分からず、at your school にも続かない / 複数のクラブが「ある」かを聞くので合う / clubs が複数なので is は合わない / 「持つ」の意味の have をそのまま前には出せない

d@mi7-1 A: Does Mike speak Japanese? / B: ___ He is learning it now.
> Yes, he is. / No, he isn’t there. / *Yes, a little. / No, I don’t.
= A: マイクは日本語を話しますか。 B: はい、少し。今習っているところです。
~ Does の質問に Yes, a little. と答える
! Does でたずねられたときは is では答えません。「少し話す」という意味の Yes, a little. なら、習っているという話ともつながります。
- Does の質問に is で答えることはできない / Does の質問に isn’t で答えることはできない / 「少し話す」と答えていて、あとの文に合う / たずねられているのはマイクなので I では答えない

f@na8-2 Does your aunt ___ in Kyoto? (live)
> lives / *live / living / lived
= おばさんは京都に住んでいますか。
~ Does のある文の動詞は原形
! 3人称単数の es は、文の始めの Does がもう表しています。主語のあとの動詞は s を付けず、原形の live にします。
- Does があるので、動詞にもう s は付けない / Does を使う疑問文では動詞を原形にする / be動詞がないので ing 形は使えない / Does を使う疑問文で過去形は使えない

# plural|名詞の複数形
c@ue8-6 There are three ___ in this town.
> library / librarys / *libraries / library’s
= この町には図書館が3つあります。
~ 子音字＋y の複数形
! three があるので複数形にします。library は「子音字＋y」で終わるので、y を i に変えて es を付け、libraries とします。
- three があるので単数形は使えない / y をそのままにして s は付けられない / y を i に変えて es を付けた正しい複数形 / 「図書館の」という意味で、数を表せない

c@ke8-1 A lot of ___ come to this park on Sundays.
> child / childs / childrens / *children
= 日曜日には、たくさんの子どもがこの公園に来ます。
~ 形が変わる複数形 children
! A lot of のあとに数えられる名詞を置くときは複数形にします。child の複数形は、s を付けずに children となります。
- a lot of があるので単数形は合わない / child に s を付けた形は使われない / children がもう複数なので s は重ねない / child の複数形は形が変わって children になる

c@kn6-3 I want to buy two ___ for my sisters.
> dictionary / a dictionary / *dictionaries / dictionarys
= 妹たちに辞書を2冊買いたいです。
~ two のあとは複数形
! two があるので、うしろの名詞は複数形にします。dictionary は y を i に変えて es を付け、dictionaries となります。
- two のあとに単数形は置けない / 「2」と「1つの」を並べることはできない / two に合う正しいつづりの複数形 / y をそのままにした誤ったつづり

u@kn6-2 I drink two ___ of milk every day.
> pieces / sheets / *glasses / pairs
= 私は毎日牛乳をコップ2はい飲みます。
~ noun:牛乳は two glasses of で数える
! 牛乳は数えられないので、入れ物の数で数えます。2はいなら two glasses of milk となり、milk には s を付けません。
- 紙やケーキなどの「切れ・枚」を数える語 / 紙などのうすい物を「枚」で数える語 / コップの数で飲み物の量を表している / くつなどの2つで1組の物を数える語

o@ue7-3 How many eggs do you need for this cake?
= このケーキには卵がいくつ必要ですか。
~ How many のあとに複数形を置く
! 数をたずねるときは、How many のすぐあとに複数形の eggs を置きます。そのあとは do you need と疑問文の順にします。

o@tg25-3 My sister has a lot of beautiful pictures.
+ much
= 姉は美しい写真をたくさん持っています。
~ a lot of＋形容詞＋複数形
! 「たくさんの」は a lot of で表し、beautiful pictures の前に置きます。much は数えられない名詞に使うので使いません。

r@ue8-2 We have seven days in a week. => A week ___ seven days.
> have / *has / is having / are
= 1週間は7日です。
~ 主語を入れかえても数に合わせる
! 主語が We から A week に変わりました。A week は3人称単数なので動詞は has です。うしろの days に合わせません。
- 主語が単数の A week なので合わない / 主語 A week に合わせて has にする / 「持っている」の have は進行形にしない / うしろの days に合わせた形で、主語に合わない

r@tg25-2 My father has only one brother. => My father doesn’t have two or more ___.
> brother / a brother / *brothers / brother’s
= 父には兄弟が1人だけいます。
~ two or more のあとは複数形
! 「1人だけいる」は「2人以上はいない」と言いかえられます。two or more のあとは2人以上なので、複数形 brothers にします。
- two or more があるので単数形は使えない / two or more と a は同時に使えない / 2人以上を表すので複数形にする / 「兄弟の」という意味で、人の数を表せない

d@ke8-2 A: How many classes do you have on Monday? / B: ___
> At nine. / *We have six. / It’s math. / For six hours a week.
= A: 月曜日は授業がいくつありますか。 B: 6つあります。
~ How many には数で答える
! How many classes は授業の数をたずねています。We have six. は six のあとの classes を省いた言い方で、数を答えています。
- 時刻の答えで、What time の質問に合う / 授業の数を答えていて、質問に合う / 教科の答えで、What の質問に合う / 1週間の時間の長さで、月曜日の授業の数ではない

f@kt7-1 Two ___ are waiting in front of the shop. (woman)
> woman / womans / *women / womens
= 2人の女性が店の前で待っています。
~ woman の複数形は women
! Two と are があるので複数形にします。woman は s を付けず、a を e に変えて women とします。
- Two と are があるので単数形は使えない / s を付けて複数にする名詞ではない / a が e に変わる、woman の正しい複数形 / women がもう複数なので s は重ねない

# article|冠詞
c@ke8-1 My mother works for ___ hour before breakfast.
> a / *an / the / two
= 母は朝食の前に1時間仕事をします。
~ h を読まない hour には an
! hour は h を発音せず、母音の音で始まります。a と an はつづりではなく音で選ぶので、an hour とします。
- 母音の音で始まる語の前では使わない / 母音の音で始まる hour には an を付ける / どの1時間か決まっていないので合わない / 2なら hours と複数形にする必要がある

c@ue8-6 I have a cat. ___ cat is white and very small.
> A / An / *The / It
= 私はネコを1ぴき飼っています。そのネコは白くてとても小さいです。
~ 2回目に出てくる名詞は the
! 1文目で a cat と紹介したネコの話を続けています。どのネコか分かっているので、2文目では The cat とします。
- はじめて出す名詞に使うので、2回目には合わない / 母音の音で始まる語に使うので cat に合わない / 前の文に出たネコなので The を付ける / 「それは」という代名詞で、cat の前に置けない

c@kn6-3 My brother plays ___ piano every evening.
> a / *the / an / at
= 兄は毎晩ピアノをひきます。
~ 楽器を演奏するときは the
! 「楽器を演奏する」と言うときは、play the piano のように楽器の名前の前に the を付けます。競技の名前には付けません。
- 「ピアノをひく」では a を使わない / play のあとの楽器には the を付ける / 母音の音で始まる語の前に使うので合わない / play at piano という言い方はしない

u@ue7-6 I usually go to ___ at ten.
> a bed / the bed / beds / *bed
= 私はふつう10時に寝ます。
~ setPhrase:寝るは go to bed
! 「寝る」は go to bed で、bed に a も the も付けません。家具のベッドではなく、寝るという目的を表すからです。
- 「1つのベッドへ行く」になり、寝る意味にならない / 家具のベッドの所へ行くという意味になる / 複数のベッドへ行くという意味になってしまう / 冠詞を付けない go to bed で「寝る」になる

o@ue8-3 The boy by the window is an old friend.
= 窓のそばの男の子は昔からの友だちです。
~ 形容詞が付くと a か an かが変わる
! 主語は「窓のそばの男の子」The boy by the window です。old は母音の音で始まるので、an old friend とまとめます。

o@tg26-3 She goes to school by bike.
+ a
= 彼女は自転車で学校へ行きます。
~ by のあとの乗り物に a は付けない
! 交通の手段は by bike のように、乗り物の名前に冠詞を付けずに言います。go to school にも a は付けないので、a は使いません。

r@ue7-2 My father drives to work. => My father goes to work by ___.
> a car / the car / *car / his car
= 父は車で仕事に行きます。
~ 「車で行く」を by car で言いかえる
! drive to work は「車を運転して仕事に行く」です。手段を by で表すときは、冠詞も his も付けず by car とします。
- 手段を表す by のあとに a は付けない / 手段を表す by のあとに the は付けない / 手段は by のあとに名前だけを置いて表す / by のあとでは his も付けず、in his car と言う

r@hk8-3 Mr. Lee teaches music. => Mr. Lee is ___ music teacher.
> an / the / *a / one of
= リー先生は音楽を教えています。
~ 職業を言うときは a
! 「〜の先生だ」と職業を言うときは、a を付けて a music teacher とします。music は m の音で始まるので an にはしません。
- music は母音の音で始まらないので合わない / ただ1人の決まった先生という意味になる / 職業を表すときは a を付ける / one of のあとには複数の名詞が必要になる

d@ue8-4 A: I’d like something to eat. / B: How about ___? It’s from my garden.
> a orange / an oranges / *an orange / orange a
= A: 何か食べる物がほしいです。 B: オレンジはどうですか。私の庭でとれたものです。
~ How about のあとの冠詞と名詞
! orange は母音の音で始まる数えられる名詞です。1つをすすめて It’s と受けているので、an orange とします。
- 母音の音で始まる orange に a は付けない / an は1つを表すので、複数形とは使えない / 1つのオレンジを正しい冠詞ですすめている / 冠詞は名詞のうしろに置けない

f@na8-2 It is ___ interesting story about space. (a)
> a / *an / the / any
= それは宇宙についてのおもしろい話です。
~ 次の語の音で a を an に変える
! 冠詞は名詞ではなく、すぐうしろの語の音で決めます。interesting は母音の音で始まるので、a を an に変えます。
- interesting の始めの音が母音なので合わない / すぐあとの interesting に合わせて an にする / はじめて紹介する話なので the は合わない / 肯定文で「1つの」という意味にはならない

# pronoun|代名詞
c@ue8-6 This isn’t my umbrella. It’s ___.
> she / her / *hers / him
= これは私のかさではありません。彼女のものです。
~ 「〜のもの」を1語で表す
! 「彼女のもの」は、うしろに名詞を置かない hers で表します。her なら her umbrella と名詞が必要です。
- 「彼女は」の形で、持ち主を表せない / うしろに umbrella などの名詞が必要になる / 1語で「彼女のもの」を表せる / 「彼を」の形で、持ち主を表せない

c@ke8-1 Mr. White is a good teacher. We all like ___ very much.
> he / his / *him / her
= ホワイト先生はよい先生です。私たちはみんな彼が大好きです。
~ 動詞のうしろは目的格
! like の目的語になるので「〜を」の形を使います。Mr. White は男性なので、he の目的格 him を選びます。
- 主語になる形なので、like のうしろに置けない / 「彼の」の形で、うしろに名詞が必要になる / like の目的語なので目的格の him になる / Mr. は男性に付けるので her は合わない

c@kn6-3 Look at that dog. ___ tail is very long.
> It’s / *Its / It / They
= あの犬を見て。しっぽがとても長いですよ。
~ It’s と Its を見分ける
! うしろの tail は犬のしっぽなので「その」の形が必要です。It’s は It is を短くした形なので、Its を選びます。
- It is の短い形で「それはしっぽは」となってしまう / 「その」を表し、うしろの tail につながる / 主語の形なので、名詞の前に置けない / 「彼らは」の形で、名詞の前に置けない

u@kn6-2 Tom is a friend of ___.
> my / I / me / *mine
= トムは私の友だちの1人です。
~ setPhrase:私の友だちの1人は a friend of mine
! 「私の友だちの1人」は a friend of mine と言います。of のあとに「私のもの」を表す mine を置く決まった形です。
- うしろに名詞がないので my は使えない / 主語の形なので、of のあとに置けない / この言い方では「〜のもの」の形を使う / of mine で「私の友だちのうちの」を表す

o@ue8-3 My uncle [sometimes sends us a big box of] apples.
= おじはときどき私たちにりんごを大きな箱で送ってくれます。
~ send＋人＋物の人は目的格
! 頻度の sometimes は動詞の前に置きます。sends のあとは「人」us、「物」a big box of apples の順にします。

o@tg25-3 Is this bike yours or your brother’s?
+ your
& this bike your brother’s or yours
= この自転車はあなたのものですか、それともお兄さんのものですか。
~ yours と人の名前の ’s を並べる
! Is this bike のあとに「あなたのもの」yours を置き、or でつないで your brother’s を続けます。your は1つ余ります。

r@ue8-2 This is my father’s car. => This car is my ___.
> father / *father’s / fathers / father his
= これは父の車です。
~ 「〜の車」を「〜のもの」に言いかえる
! 「父の車」を「この車は父のものだ」に言いかえます。「〜のもの」は father’s だけで表せるので、うしろに名詞は要りません。
- 「この車は父だ」という意味になってしまう / ’s だけで「父のもの」を表すことができる / 「父たち」という複数形で、持ち主を表せない / 名前のあとに his を足す言い方はない

r@hk8-3 Is that your notebook? => Is that notebook ___?
> your / you / *yours / you’re
= あれはあなたのノートですか。
~ your＋名詞を yours に言いかえる
! notebook が前に移ったので、うしろに名詞がありません。「あなたのもの」を1語で表す yours を使います。
- うしろに名詞がないので your は使えない / 「そのノートはあなたか」という意味になる / 1語で「あなたのもの」を表せる / you are の短い形で、持ち主を表せない

d@mi7-1 A: Whose cap is this? / B: ___
> It’s me. / *It’s my brother’s. / He is my big brother. / Yes, it’s mine.
= A: これはだれのぼうしですか。 B: 弟のものです。
~ Whose には持ち主で答える
! Whose は持ち主をたずねる語です。It’s my brother’s. は「弟のものだ」と持ち主を答えています。Yes や No では答えません。
- 「私のもの」と言うなら mine が必要になる / 持ち主を ’s で答えていて、質問に合う / 人を紹介する文で、持ち主の答えになっていない / Whose の質問に Yes では答えない

f@kt7-1 My grandmother often writes to my sister and ___. (I)
> I / my / *me / mine
= 祖母はよく姉と私に手紙を書いてくれます。
~ to のあとの A and me
! 前置詞 to のうしろなので目的格にします。my sister and が間にあっても形は変わらず、I を me にします。
- 主語の形なので、to のうしろには置けない / 「私の」の形で、うしろに名詞が必要になる / to のうしろなので目的格の me にする / 「私のもの」の意味になり、手紙の相手にならない

# demonstrative|指示語
c@ue8-6 ___ are the pictures from our school trip.
> This / That / It / *These
= これらは修学旅行の写真です。
~ are と複数名詞に合う指示語
! 動詞が are で、うしろの名詞も pictures と複数です。近くにある2つ以上の物をさす These を選びます。
- 1つの物をさすので、are とは使えない / 遠くの1つをさす語で、are とは使えない / 1つの物を受ける語で、are とは使えない / 近くの2つ以上の物をさし、are に合う

c@ke8-1 Look at ___ birds on the roof over there.
> this / that / these / *those
= 向こうの屋根の上のあの鳥たちを見て。
~ over there と複数名詞なら those
! birds が複数で、over there から遠くにいると分かります。遠くの複数をさす those が合います。
- 近くの1つをさす語で、birds に合わない / 1つをさす語なので、複数形の birds に合わない / 近くの物をさす語で、over there に合わない / 遠くの2つ以上をさすので、どちらにも合う

c@kn6-3 ___ is raining hard, so let’s stay home today.
> That / This / *It / There
= 雨がはげしく降っているので、今日は家にいましょう。
~ 天気の文の主語は it
! 天気や時刻、気温を言うときは it を主語にします。この it は「それ」とは訳さず、前に出た物をさす語でもありません。
- 遠くの物をさす語で、天気の主語にしない / 近くの物をさす語で、天気の主語にしない / 天気を言う文の主語には It を使う / There のあとには is と名詞を続ける

u@tg26-2 Hello. ___ is Ken. Can I speak to Mary?
> I / Here / It’s / *This
= もしもし。ケンです。メアリーと話せますか。
~ setPhrase:電話で名乗るは This is 〜.
! 電話で自分の名前を言うときは、I am ではなく This is Ken. と言うのが決まった言い方です。
- I のあとに is を続けることはできない / 「ここにケンがいる」という意味で、名乗れない / It is のあとにもう1つ is を重ねてしまう / 電話で名乗るときの決まった言い方になる

o@ue7-3 These old books on the desk are my grandfather’s.
= 机の上のこれらの古い本は祖父のものです。
~ These＋形容詞＋複数名詞
! 主語は「机の上のこれらの古い本」です。These old books の順にまとめ、on the desk を続けて、are my grandfather’s と結びます。

o@kn6-4 What is that tall building?
+ it
= あの高い建物は何ですか。
~ that を名詞の前に置く
! 「あの高い建物」は that tall building の順です。What is のうしろに主語としてそのまま置くので、it は使いません。

r@ue8-2 This is an old camera. => This ___.
> old camera is / *camera is old / is camera old / camera old is
= これは古いカメラです。
~ 「これは古い〜だ」を「この〜は古い」に言いかえる
! This を名詞の前に付けて This camera とすると「このカメラは」になります。うしろに is old を続けて camera is old とします。
- 「この古いカメラは」で終わり、何を言うのか続かない / 「このカメラは」を主語にした正しい順番になる / be動詞の前に camera を置く必要がある / 動詞の is は old の前に置く必要がある

r@tg25-2 Those boys are good soccer players. => Those boys play soccer ___.
> good / *well / nice / hardly
= あの男の子たちはサッカーが上手です。
~ good を well に言いかえる
! 「上手な選手だ」を「上手にプレーする」に言いかえます。動詞 play を説明するので、副詞の well を使います。
- 名詞を説明する語で、動詞 play を説明できない / 動詞 play を「上手に」と説明する副詞 / 名詞を説明する語で、動詞には使えない / 「ほとんど〜ない」の意味で、反対の内容になる

d@ue8-4 A: Is this your bag? / B: No, ___. Mine is over there.
> this isn’t it / *it isn’t / it doesn’t / they aren’t
= A: これはあなたのかばんですか。 B: いいえ、ちがいます。私のはあそこにあります。
~ Is this 〜? には it で答える
! Is this 〜? に答えるときは、this を it にかえて No, it isn’t. と言います。be動詞の質問なので doesn’t は使いません。
- No のあとの短い答えでは this をくり返さない / this を it にかえた、短い答えの決まった形 / be動詞の質問に doesn’t では答えない / かばんは1つなので they は合わない

f@kt7-1 I like ___ shoes in this picture. (this)
> this / that / *these / thises
= 私はこの写真のこのくつが好きです。
~ 複数名詞の前の this
! shoes は左右で1組の複数形です。名詞が複数のときは、前の this も複数の these に変えます。
- shoes が複数なので this のままでは合わない / 1つの物をさす語で、複数の shoes に合わない / this の複数形で、shoes に数が合う / this に es を付けた形は使われない

# wh|疑問詞
c@kn6-3 ___ bag is heavier, yours or mine?
> Who / When / *Which / Where
= あなたのかばんと私のかばんでは、どちらが重いですか。
~ 2つから選ぶときは Which
! 文の終わりに yours or mine と2つのものがあります。どちらかを選んで答えてもらうときは Which を使います。
- 人をたずねる語で、bag の前に置けない / 時をたずねる語で、bag の前に置けない / 2つのうち「どちらの」かばんかをたずねる / 場所をたずねる語で、bag の前に置けない

c@ue8-6 ___ is your new school? — It’s near the station.
> What / *Where / Who / When
= あなたの新しい学校はどこにありますか。— 駅の近くです。
~ 答えの文から疑問詞を決める
! 答えが near the station と場所になっています。場所をたずねる疑問詞は Where です。答えの文から先に考えます。
- 物の名前などをたずねる語で、場所の答えに合わない / 「駅の近く」と場所で答えているので合う / 人をたずねる語で、場所の答えに合わない / 時をたずねる語で、場所の答えに合わない

c@ke8-1 ___ do you go to the gym? — Twice a week.
> How long / How many / How far / *How often
= どれくらいの頻度でジムに行きますか。— 週に2回です。
~ 回数をたずねる How often
! 答えの Twice a week は「週に2回」という頻度です。頻度をたずねるときは How often を使います。
- 時間や物の長さをたずねる言い方 / うしろに複数の名詞が必要になる / きょりをたずねる言い方で、回数の答えに合わない / 「週に2回」という頻度の答えに合う

u@ue7-6 What ___ of music do you like?
> way / *kind / piece / part
= どんな種類の音楽が好きですか。
~ noun:どんな種類のは What kind of
! 「どんな種類の〜」は What kind of 〜 と言います。of のあとの名詞には、ふつう冠詞を付けません。
- 「方法・道」の意味で、種類をたずねられない / What kind of で種類をたずねることができる / 「1つ・1曲」の意味で、種類をたずねられない / 「部分」の意味で、音楽の種類の話にならない

o@ue8-3 How [long does it take from here to] the museum?
= ここから博物館までどのくらいかかりますか。
~ かかる時間をたずねる How long
! 時間の長さをたずねる How long を先に置き、does it take と続けます。場所は from here to the museum の順です。

o@kn6-4 What do you call this flower?
+ how
= この花を何と呼びますか。
~ 名前をたずねる What do you call
! 花の名前をたずねるので What を使います。「どう呼ぶか」と考えて how を使わないようにし、do you call this flower と続けます。

r@ue7-2 What is the price of this shirt? => How ___ is this shirt?
> many / *much / long / price
= このシャツの値段はいくらですか。
~ 値段を How much で言いかえる
! What is the price of 〜? は値段をたずねる文です。How を使うなら、値段は How much でたずねます。
- 数をたずねる語で、値段の質問にならない / How much で値段をたずねることができる / 長さをたずねる語で、値段の質問にならない / How のあとに名詞の price は続けない

r@tg25-2 Where are you from? => Which country do you ___ from?
> go / *come / are / live
= あなたはどこの出身ですか。
~ be from を come from に言いかえる
! 「〜の出身だ」は be from と come from の両方で言えます。do you があるので、一般動詞の原形 come を入れます。
- go from は「〜から行く」で、出身を表さない / come from で「〜の出身だ」を表す / do といっしょに be動詞は使えない / live from という言い方で出身は表せない

d@tg25-4 A: How do you come to school? / B: ___
> At eight o’clock. / *I walk. / I’m fine. / From Monday to Friday.
= A: あなたはどうやって学校に来ますか。 B: 歩いて来ます。
~ How の質問に手段で答える
! How do you come 〜? は交通の手段をたずねています。I walk. は「歩いて来る」という手段の答えになります。
- 時刻の答えで、What time の質問に合う / 「歩いて」という手段を答えていて合う / How are you? への答えで、手段ではない / 曜日の答えで、When の質問に合う

f@na8-2 Who ___ breakfast in your family? (make)
> make / *makes / making / does make
= あなたの家ではだれが朝食を作りますか。
~ Who が主語なら動詞に s
! Who が主語のときは do や does を使わず、動詞をすぐ続けます。Who は3人称単数と考えるので makes とします。
- Who は単数と考えるので s が必要になる / Who が主語なので、動詞に s を付ける / be動詞がないので文の動詞にならない / Who が主語のふつうの疑問文に does は使わない

# prep|前置詞
c@ue8-6 The summer vacation starts ___ July 20.
> at / in / *on / to
= 夏休みは7月20日に始まります。
~ 月だけなら in、日付があれば on
! 「7月に」なら in July ですが、20日と日付まで決まっています。特定の日には on を使うので on July 20 です。
- at は時刻などの短い点に使うので合わない / 月だけのときは in だが、日付があると合わない / 決まった日付なので on を使う / to は「〜へ・〜まで」で、始まる日を表さない

c@kn6-3 The post office is ___ the bank and the bookstore.
> among / *between / into / during
= 郵便局は銀行と書店の間にあります。
~ 2つの間は between A and B
! 「AとBの間に」は between A and B で表します。and で2つの建物が並んでいることが手がかりです。
- 3つ以上のものの中を表す語で、2つには合わない / between A and B で「AとBの間に」になる / 「〜の中へ」という動きを表すので合わない / 期間の「〜の間に」で、場所には使えない

c@ke8-1 I have a present ___ you. Please open it.
> of / by / *for / at
= あなたへのプレゼントがあります。開けてください。
~ 相手のためのものは for
! 「あなたのための、あなたへの」プレゼントなので for を使います。a present for you で相手を表します。
- 「あなたの」という持ち主の意味になり合わない / 「〜によって・〜のそばに」の意味で合わない / 「あなたのための」という相手を表す / 場所や時刻に使う語で、相手を表せない

u@ue8-6 We arrived ___ the station at noon.
> to / *at / in to / for
= 私たちは正午に駅に着きました。
~ phrasal:駅に着くは arrive at
! 「〜に着く」は、駅のような地点なら arrive at 〜 です。go to 〜 につられて to を使わないように気をつけます。
- go to とちがい、arrive には to を続けない / 駅のような地点に着くときは at を使う / 「中へ」の意味で、arrive のあとに置けない / 「〜に向かって」の意味で、着くことを表さない

o@ue7-3 The cat [is sleeping under the table in the kitchen].
& is sleeping in the kitchen under the table
= ネコは台所のテーブルの下でねています。
~ 小さい場所から大きい場所の順
! 英語では場所をせまい方から広い方へ並べます。「テーブルの下」under the table を先に、in the kitchen をあとに置きます。

o@tg26-3 She plays tennis with her friends on Sundays.
+ in
& plays tennis on Sundays with her friends
= 彼女は日曜日に友だちとテニスをします。
~ 相手は with、曜日は on
! 「友だちと」は with her friends、「日曜日に」は on Sundays です。曜日の前には on を使うので in は余ります。

r@ue8-2 Nancy walks to school. => Nancy goes to school ___ foot.
> by / *on / with / in
= ナンシーは歩いて学校へ行きます。
~ walk を on foot で言いかえる
! walk to school は go to school on foot と言いかえられます。乗り物の by とちがい、「歩いて」は on foot です。
- by は乗り物に使い、foot とは使わない / on foot で「歩いて」という意味になる / 道具を表す語で、foot とは使わない / in foot という言い方は使われない

r@tg25-2 My birthday is May 5. => I was born ___ May 5.
> at / in / *on / from
= 私の誕生日は5月5日です。
~ 誕生日を be born on で言いかえる
! 「誕生日は5月5日だ」は「5月5日に生まれた」と言いかえられます。日付の前なので on を使います。
- 時刻に使う語で、日付には使わない / 月や年だけのときの語で、日付があると合わない / 決まった日付の前なので on になる / 「〜から」の意味で、生まれた日を表さない

d@ue8-4 A: Where is my key? / B: ___
> It’s almost ten o’clock. / Yes, it is. / *It’s on your desk. / It’s for you.
= A: 私のかぎはどこですか。 B: あなたの机の上にあります。
~ Where には場所の前置詞で答える
! Where は場所をたずねる語です。on your desk と前置詞を使って場所を答えた文が合います。
- 時刻の答えで、What time の質問に合う / Where の質問に Yes では答えない / on を使って、かぎのある場所を答えている / だれのための物かの答えで、場所ではない

f@kt7-1 Thank you for ___ me with my homework. (help)
> help / helped / *helping / to help
= 宿題を手伝ってくれてありがとう。
~ 前置詞 for のうしろの動詞
! 前置詞のうしろに動詞を置くときは ing 形にします。Thank you for のあとも同じなので、helping になります。
- 前置詞のうしろに原形の動詞は置けない / 前置詞のうしろに過去形の動詞は置けない / 前置詞のうしろなので ing 形にする / 前置詞のうしろに to＋動詞は置けない

# progressive|現在進行形
c@ue8-6 Be quiet. The baby ___ now.
> sleeps / sleep / *is sleeping / sleeping
= 静かにして。赤ちゃんが今ねています。
~ now と今の動作
! now があり、今ねているところなので現在進行形にします。主語 The baby は単数なので is sleeping です。
- いつもの習慣を表す形で、今の動作に合わない / 主語が単数なのに s がなく、今の動作も表せない / 今している動作を is＋ing 形で表している / be動詞がないので、進行形にならない

c@ke8-1 What are you ___ for? — My train ticket.
> look / *looking / looks / looked
= 何をさがしているのですか。— 電車の切符です。
~ 疑問詞で始まる進行形の疑問文
! are you があるので、動詞は ing 形にして進行形を作ります。What are you looking for? で「何をさがしているのか」です。
- are があるので、原形の look は続かない / are と ing 形で現在進行形の疑問文になる / are があるので、s の付いた形は続かない / 「見られている」のような形になり意味が合わない

c@kn6-3 My sister ___ a lot of friends at her new school.
> is having / *has / have / having
= 妹には新しい学校にたくさんの友だちがいます。
~ 進行形にしない have
! 「友だちがいる」の have は状態を表すので進行形にしません。主語が3人称単数なので has を使います。
- 「持っている」という状態は進行形にしない / 状態を表すので、現在形の has を使う / 主語が3人称単数なので have は合わない / be動詞がなく、文の動詞にならない

u@ue7-6 My father is ___ a bath now.
> doing / going / *taking / making
= 父は今おふろに入っています。
~ verbNoun:おふろに入るは take a bath
! 「おふろに入る」は take a bath です。今しているところなので、take を ing 形にして is taking a bath とします。
- do a bath という言い方は使わない / go a bath という言い方は使わない / take a bath で「おふろに入る」になる / 「作る」の意味で、おふろには合わない

o@ue8-3 The girl [is waiting for her mother at the station].
& is waiting at the station for her mother
= その女の子は駅でお母さんを待っています。
~ 進行形＋for＋人＋場所
! is waiting のあとに、待つ相手を for her mother で置き、場所の at the station を最後に続けます。

o@tg25-3 What is your brother doing in his room?
+ does
= お兄さんは部屋で何をしていますか。
~ 進行形の疑問文に does は使わない
! 進行形の疑問文は be動詞を主語の前に出します。What is your brother doing の順にし、does は使いません。

r@ue7-2 My uncle is in the garden to plant flowers now. => My uncle is ___ flowers in the garden now.
> plant / plants / *planting / planted
= おじは今、花を植えるために庭にいます。
~ 今していることを進行形で言いかえる
! 「今、花を植えるために庭にいる」は「今、庭で花を植えている」とほぼ同じです。is のあとなので planting にします。
- is のうしろに動詞の原形は続けられない / is のうしろに s の付いた動詞は続けられない / is＋ing 形で、今している動作を表す / おじが「植えられる」という意味になってしまう

r@hk8-3 Look! It’s raining. => Look! Rain is ___ down.
> come / *coming / comes / came
= 見て。雨が降っています。
~ 雨が降っているの別の言い方
! It’s raining. は「雨が落ちてきている」と言いかえられます。is があるので come を ing 形にして coming とします。
- is のうしろに原形の come は続けられない / is coming down で「落ちてきている」になる / is のうしろに s の付いた動詞は続けられない / is のうしろに過去形は続けられない

d@ke8-2 A: Can you help me now? / B: Sorry, ___
> I help you nearly every day. / I can help you. / *I’m doing my homework. / I did it yesterday evening.
= A: 今、手伝ってくれますか。 B: ごめんなさい、宿題をしているところです。
~ 断る理由を進行形で言う
! Sorry と断っているので、あとには今できない理由が来ます。今していることを進行形で言った文が合います。
- 毎日の話で、断る理由になっていない / できると言っていて、Sorry と合わない / 今していることを言って断る理由にしている / 昨日の話で、今できない理由にならない

f@kt7-1 The children are ___ in the pool. (swim)
> swiming / *swimming / swim / swam
= 子どもたちはプールで泳いでいます。
~ m を重ねる ing 形
! are のうしろなので ing 形にします。swim は「短い母音＋子音字1つ」で終わるので、m を重ねて swimming とします。
- m を1つしか書いていない誤ったつづり / m を重ねて ing を付けた正しい形 / are のうしろに原形の動詞は続けられない / are のうしろに過去形は続けられない

# can|助動詞 can
c@ue8-6 My little sister can ___ to one hundred in English.
> counts / *count / counting / to count
= 妹は英語で100まで数えることができます。
~ can のうしろは主語に関係なく原形
! can のうしろは、主語が3人称単数でも必ず動詞の原形です。My little sister に合わせて s を付けず、count とします。
- can のうしろでは s を付けない / can のうしろなので動詞は原形にする / can のうしろに ing 形は置けない / can のうしろに to は入れない

c@kn6-3 It’s very dark in here. I ___ see anything.
> can / am not / *can’t / don’t can
= ここはとても暗いです。何も見えません。
~ 前の文から can’t を選ぶ
! 前の文に「とても暗い」とあるので、見えないという内容になります。anything ともいっしょに使える can’t を選びます。
- 「見える」となり、暗いという話に合わない / am not のうしろに原形の see は置けない / 暗くて「見ることができない」に合う / can の否定に don’t は使わない

c@ke8-1 ___ I use your pen? — Sure. Here you are.
> Do / Am / Will / *Can
= あなたのペンを使ってもいいですか。— いいですよ。はい、どうぞ。
~ 許可を求める Can I
! 答えが「いいですよ。どうぞ」なので、許可を求めています。Can I 〜? で「〜してもいいですか」となります。
- 「私はふだん使いますか」という意味になる / be動詞のあとに原形の use は続かない / 「私は使うでしょうか」となり、許可を求めない / Can I 〜? で許可を求めている

u@tg26-2 I can’t ___ you. Please speak louder.
> listen / *hear / sound / ask
= あなたの声が聞こえません。もっと大きな声で話してください。
~ confusable:聞こえるは hear
! 「自然に耳に入る・聞こえる」は hear です。listen は「注意して聞く」で、listen to 〜 と to も必要です。
- 人を続けるには to が必要で、意味も合わない / 声が「聞こえる」という意味で合う / 「〜に聞こえる」の意味で、人を目的語にしない / 「たずねる」の意味で、声の大きさの話に合わない

o@ue8-3 Can you tell me the way to the station?
= 駅への道を教えてくれませんか。
~ お願いの Can you tell me
! お願いの Can you を先に置き、tell のうしろに「人」me、「物」the way to the station の順に並べます。

o@tg26-3 My grandfather can use a computer very well.
+ is
= 祖父はコンピューターをとても上手に使えます。
~ can の文に be動詞は入れない
! can のすぐうしろに原形の use を置き、a computer、very well と続けます。can の文に is は入りません。

r@ue8-2 Bill is a good cook. => Bill can ___.
> cooks well / cook good / *cook well / good cook
= ビルは料理が上手です。
~ 「上手な人だ」を can 〜 well に言いかえる
! a good cook は「料理の上手な人」です。can のうしろを原形にし、動詞を説明する well を付けて cook well とします。
- can のうしろなので cooks とは言えない / 動詞を説明するには good でなく well を使う / 原形＋well で「上手に料理できる」になる / 動詞がないので can のうしろに置けない

r@tg25-2 Please open the window. => ___ open the window?
> Can I / Do you / *Can you / Are you
= 窓を開けてください。
~ Please の文を Can you で言いかえる
! Please 〜. は相手へのお願いです。疑問文にするなら Can you 〜? で「〜してくれませんか」となります。
- 自分が開けてよいかをたずねる文になる / ふだん開けるかをたずねる文になる / 相手にお願いする文になり、意味が同じ / be動詞のあとに原形の open は続かない

d@mi7-1 A: Can I try this on? / B: ___ The fitting room is over there.
> No, you can’t. / *Of course. / Yes, I can. / I’m sorry.
= A: これを試着してもいいですか。 B: もちろんです。試着室はあちらです。
~ Can I 〜? に Of course. で答える
! 試着室の場所を教えているので、許可したと分かります。Of course. は「もちろん、いいですよ」という答えです。
- 断っていて、試着室を案内する話に合わない / 許可を表し、あとの案内にもつながる / 試着するのは相手なので I では答えない / 断るときの言葉で、あとの案内に合わない

f@kt7-1 Can your brother ___ a car? (drive)
> drives / *drive / driving / drove
= お兄さんは車を運転できますか。
~ Can で始まる疑問文の動詞
! Can で始まる疑問文でも、主語のうしろの動詞は原形です。your brother に合わせて s を付けず、drive のままにします。
- Can があるので s は付けない / Can の疑問文なので動詞は原形にする / Can のあとの動詞に ing 形は使えない / Can のあとの動詞に過去形は使えない

# imperative|命令文
c@ue8-6 ___ kind to old people.
> Are / Do / *Be / Is
= お年寄りには親切にしなさい。
~ 形容詞で始まる内容の命令文は Be
! 命令文は動詞の原形で始めます。kind は形容詞で動詞がないので、be動詞の原形 Be を文の始めに置きます。
- 命令文では原形を使うので、Are にはならない / kind は動詞ではないので Do とは続かない / be動詞の原形で始める命令文になる / 命令文では原形を使うので、Is にはならない

c@ke8-1 ___ run in the hallway. It’s dangerous.
> Not / No / Doesn’t / *Don’t
= ろうかを走ってはいけません。危ないです。
~ 「〜するな」は Don’t＋原形
! 「〜してはいけない」という命令文は、主語に関係なく Don’t を文の始めに置き、うしろを動詞の原形にします。
- Not を命令文の始めに置くことはできない / No のうしろに動詞の原形は続けられない / 命令文では主語に合わせて形を変えない / Don’t＋原形で「〜するな」になる

c@kn6-3 ___ go out for lunch together, shall we?
> Don’t / Please / *Let’s / Be
= いっしょに昼ごはんを食べに出かけましょうよ。
~ shall we が付くのは Let’s の文
! together と shall we? があるので、いっしょにしようとさそう文です。Let’s＋動詞の原形で表します。
- 「出かけるな」となり、さそう文にならない / 相手だけに頼む文で、shall we とは合わない / 「いっしょに〜しよう」とさそう言い方 / be動詞のうしろに原形の go は続かない

u@ue7-6 Please ___ off your shoes here.
> put / *take / turn / get
= ここでくつをぬいでください。
~ phrasal:ぬぐは take off
! くつや服を「ぬぐ」は take off です。反対に「身に着ける」は put on で表します。
- put off は「延期する」で、ぬぐ意味ではない / take off で「ぬぐ」という意味になる / turn off は「電気などを消す」という意味 / get off は「乗り物から降りる」という意味

o@ue7-3 Don’t be late for the meeting tomorrow.
= 明日の会議におくれないようにしなさい。
~ Don’t be＋形容詞
! 「おくれる」は be late for 〜 です。否定の命令文なので Don’t のうしろに be を置き、late for the meeting と続けます。

o@tg25-3 Let’s not talk about the problem today.
+ don’t
= 今日はその問題について話すのはやめましょう。
~ 「〜しないでおこう」は Let’s not
! 「〜するのはやめよう」は Let’s のすぐうしろに not を置き、動詞の原形を続けます。don’t は使いません。

r@ue8-2 You must not be noisy here. => ___ quiet here.
> Don’t be / *Be / Do / Are
= ここではさわがしくしてはいけません。
~ 「さわぐな」を「静かに」に言いかえる
! 「さわがしくするな」は「静かにしなさい」と同じ意味です。形容詞 quiet の前に be動詞の原形 Be を置いて命令文にします。
- 「静かにするな」となり、意味が反対になる / Be quiet で「静かにしなさい」になる / quiet は形容詞なので Do のうしろに置けない / 命令文は原形で始めるので Are は使えない

r@tg25-2 You must finish your homework before dinner. => ___ your homework before dinner.
> Finishing / Finished / To finish / *Finish
= あなたは夕食の前に宿題を終えなければなりません。
~ You must を命令文に言いかえる
! You must 〜 は「〜しなさい」という命令文で言いかえられます。主語を取り、動詞の原形 Finish で始めます。
- ing 形で始めると命令文にならない / 過去形で始めると命令文にならない / to で始めると命令文にならない / 動詞の原形で始めて命令文になっている

d@ue8-4 A: Let’s play tennis after school. / B: ___ I have to go to the dentist.
> Yes, let’s. / *I’m sorry, I can’t. / That’s a good idea. / You’re welcome.
= A: 放課後にテニスをしましょう。 B: ごめんなさい、できません。歯医者に行かないといけないんです。
~ Let’s 〜 のさそいを断る
! あとに歯医者に行くという理由があるので、さそいを断ったと分かります。I’m sorry, I can’t. が断るときの言い方です。
- さそいを受ける答えで、あとの理由に合わない / 断る言葉で、歯医者に行くという理由に合う / 賛成する言葉で、あとの理由に合わない / お礼への返事で、さそいの答えにならない

f@na8-2 Never ___ up. You can do it! (give)
> gives / giving / *give / gave
= 決してあきらめないで。あなたならできます。
~ Never のうしろの動詞の形
! Never で始まる命令文も、うしろの動詞は原形です。give up で「あきらめる」なので、give のまま使います。
- 命令文では動詞に s を付けない / 命令文の動詞に ing 形は使えない / 命令文なので、Never のうしろは原形になる / 命令文の動詞に過去形は使えない
`)
