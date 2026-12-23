// 仲が深まると開く場面（書き方の型は build-hearts.js の side）。どちらの滞在にも6つずつ。
// 学んだ表現の使い直しだけで作る。滞在の日数は進まず、滞在を終える条件にも入れないので、
// 開かなくても全部の表現を学べる（tests/conversation-story-relations.test.mjs）。
import { say, side } from './build-hearts.js'

export const CONVERSATION_SIDES = Object.freeze([
  side({
    id: 'j-hill', stay: 'first', title: 'Emmaのひみつの丘', place: 'park', who: 'emma',
    after: ['j1-store', 'j2-late', 'j2-movie', 'j3-museum', 'j3-clothes'], needs: { emma: 6 },
    call: '放課後、Emmaにさそわれて、公園のおくにある小さな丘に登った。町が全部見わたせる。',
    steps: [
      [
        [['emma', 'Nobody knows this place. I come here when I want to draw.', 'だれも知らない場所なの。絵をかきたいときに来るんだ。']],
        say(['what-a'], 'Wow! What a beautiful place! I can see our school!', 'わあ！なんてきれいな所！学校が見える！', 'I love this view, too. It changes every day.', 'わたしも、このながめが大好き。毎日変わるんだよ。', '気に入ってくれた。ほかの人には、まだ教えてないんだ。', { emma: 1 }),
        say(['i-see', 'may-i'], 'I see. May I look at your pictures?', 'そうなんだ。絵を見てもいい？', 'Well... OK. I’ll show you my notebook.', 'うーん…いいよ。わたしのノートを見せてあげる。', 'どきどきする。でも、Soraになら見せられる。', { emma: 2 }),
        say(['forgot'], 'I’ll keep it a secret. Oh, I forgot to bring my pencils!', 'だれにも言わないよ。あ、えんぴつを持ってくるのを忘れちゃった！', 'You can use mine! Sit here.', 'わたしのを使って！ここに座って。', 'いっしょにかいてくれるの？一人より楽しそう。', { emma: 1 }),
      ],
      [
        [
          ['scene', '', 'Emmaのノートには、町の人たちの絵がならんでいた。'],
          ['emma', 'This notebook is only for people in this town. This is Mr. Olsen, and this is Leo. I’m too shy to show it to them.', 'このノートには、町の人だけをかいているの。これがオルセンさんで、これがLeo。はずかしくて、本人たちには見せられないんだ。'],
        ],
        say(['good-at'], 'You’re really good at drawing! Leo looks so happy here.', '絵が本当に上手だね！このLeo、すごくうれしそう。', 'That was after his first goal. I drew it that night.', '初めてゴールを決めたあとなの。その夜にかいたんだ。', 'Leoの顔に気づいてくれた。そこを見てほしかったんだ。', { emma: 1, 'emma-leo': 1 }),
        say(['which-better'], 'Which do you like better, Leo or Mr. Olsen?', 'Leoの絵とオルセンさんの絵、どっちが好き？', 'Leo... but please don’t tell him!', 'Leoかな…でも、本人には言わないで！', '言っちゃった。はずかしいけど、本当のこと。', { 'emma-leo': 2 }),
        say(['how-much', 'ill-take-it'], 'How much is Mr. Olsen? I’ll take it!', 'オルセンさんはおいくらですか。それ、ください！', 'Haha! He’s not for sale! But I’ll draw another one for you.', 'あははっ！売り物じゃないよ！でも、もう一枚かいてあげる。', '絵をほしいって言われたのは初めて。ちょっと自信がついたかも。', { emma: 2 }),
      ],
      [
        [['emma', 'There’s a small picture show in town next month. Should I join it?', '来月、町で小さな絵の展示会があるの。出してみようかな。']],
        say(['do-your-best'], 'Yes! Do your best, and I’ll come and see it!', 'うん！がんばって。見に行くからね！', 'If you’re there, I can do it.', 'Soraがいてくれたら、できそう。', '見に来てくれる人がいる。それだけで、かける気がする。', { emma: 2 }),
        say(['how-about-ing'], 'How about asking Ms. Reed first? She’ll help you.', '先にリード先生に聞いてみるのはどう？力になってくれるよ。', 'Good idea. I’ll show her this notebook tomorrow.', 'いい考えだね。明日、このノートを見せてみる。', '一人で決めなくていいんだ。先生にも見てもらおう。', { emma: 1 }),
        say(['shall-we'], 'Shall we join it together? I can draw... a very strange cat!', 'いっしょに出そうか。わたしがかけるのは…すごく変なねこ！', 'Haha! Then yours will be the most popular one!', 'あははっ！それなら、Soraの絵がいちばん人気になるよ！', '笑ったら、こわくなくなっちゃった。', { emma: 2 }),
      ],
    ],
    end: '夕焼けの中で、町の明かりが一つずつともっていった。',
  }),
  side({
    id: 'j-birthday', stay: 'first', title: 'Leoのないしょの計画', place: 'classroom', who: 'leo',
    after: ['j2-late', 'j2-science', 'j2-movie', 'j3-museum', 'j3-clock', 'j3-evening'], needs: { 'emma-leo': 4 },
    call: '休み時間、Leoが教室のすみから、そっと手まねきした。',
    steps: [
      [
        [['leo', 'Shh! Emma’s birthday is on Saturday. I want to do something special!', 'しーっ！土曜日はEmmaの誕生日なんだ。特別なことがしたいんだよ！']],
        say(['sounds-good', 'what-can-i-do'], 'That sounds good! What can I do?', 'いいね！わたしは何をすればいい？', 'You’re the best! I need your help with everything.', 'さすがSora！全部、手伝ってほしいんだ。', '一人じゃ無理だと思ってた。助かった！', { leo: 2 }),
        say(['what-kind'], 'What kind of present does she like?', 'Emmaは、どんなプレゼントが好き？', 'I don’t know! That’s why I’m asking you!', '分からないんだ！だから、きみに聞いてるんだよ！', 'よく考えたら、ぼくはEmmaの好きな物を知らないぞ。', { leo: 1, 'emma-leo': 1 }),
        say(['shall-i'], 'Shall I sing for her? I know one song... in Japanese!', '歌ってあげようか。一曲だけ知ってるよ…日本語でね！', 'Yes! And I’ll dance! ... No, no, let’s think again.', 'いいね！ぼくはおどるよ！…いやいや、考え直そう。', '歌っておどる？Emmaの前で？考えただけで汗が出る。', { leo: 1 }),
      ],
      [
        [['leo', 'I want to bake a cake, but my kitchen is too small.', 'ケーキを焼きたいんだけど、うちの台所はせますぎるんだ。']],
        say(['how-about-ing'], 'How about asking Mr. Olsen? He has a big kitchen.', 'オルセンさんにたのむのはどう？大きな台所があるよ。', 'Of course! He loves parties!', 'その手があった！あの人、パーティーが大好きだもんね！', 'Soraは、町の人とつながっているな。聞いてよかった。', { leo: 2 }),
        say(['would-you-like-to'], 'Would you like to use the Carters’ kitchen? I’ll ask them tonight.', 'カーター家の台所を使わない？今夜聞いてみるよ。', 'Really? Then Noah can help us, too!', '本当？それなら、Noahにも手伝ってもらえるね！', 'カーター家なら安心だ。Emmaも、あの家が好きだし。', { leo: 2 }),
        say(['good-at'], 'I’m good at eating cakes! That’s important, too, right?', 'わたしはケーキを食べるのが得意だよ！それも大事でしょう？', 'Haha! But you have to help me with the baking first!', 'ははっ！でも、先に焼くのを手伝ってもらうよ！', '楽しくなってきた。こげても、笑ってくれそうだ。', { leo: 1 }),
      ],
      [
        [['leo', 'And I wrote a card. It only says, “Happy birthday, Emma.” Is that OK?', 'それから、カードを書いたんだ。「Emma、誕生日おめでとう」だけなんだけど、いいかな。']],
        say(['thank-you-for'], 'Write one more line: “Thank you for being my friend.”', 'もう一行書こうよ。「友だちでいてくれてありがとう」って。', 'That’s a little embarrassing... OK, I’ll write it.', 'ちょっとはずかしいな…。よし、書くよ。', 'ずっと言いたかったことだ。カードなら、言えるかもしれない。', { 'emma-leo': 2 }),
        say(['thats-all-right'], 'That’s all right. She’ll be happy because it’s from you.', 'それで大丈夫。Leoからのカードだもの、喜ぶよ。', 'From me? ... Then I’ll write it again, more carefully.', 'ぼくからだから？…じゃあ、もっとていねいに書き直すよ。', '字は下手だけど、気持ちは伝わるかな。', { leo: 1, 'emma-leo': 1 }),
        say(['how-do-you-say'], 'How do you say “Happy birthday” in Spanish? Write that, too!', '「誕生日おめでとう」はスペイン語で何と言うの？それも書こう！', '“Feliz cumpleaños!” Wow, I know that one!', '“Feliz cumpleaños!” だよ。わあ、これは知ってた！', 'スペイン語が役に立つ日が来た！先生にも教えてあげよう。', { leo: 2 }),
      ],
    ],
    end: '土曜日、少しこげたケーキの前で、Emmaはだれよりも大きな声で笑っていた。',
  }),
  side({
    id: 'j-chess', stay: 'first', title: '日曜日のチェス', place: 'cafe', who: 'hill',
    after: ['j2-library', 'j2-science', 'j2-movie', 'j3-lost', 'j3-clock', 'j3-museum', 'j3-restaurant', 'j3-evening'], needs: { 'hill-olsen': 2 },
    call: '日曜日の午後、オルセンさんのカフェでは、いつものチェスが始まっていた。',
    steps: [
      [
        [
          ['olsen', 'You moved twice, Hill!', '今、2回動かしただろう、ヒル！'],
          ['hill', 'I did not! Sora, you were watching us, weren’t you?', '動かしてなんかいないよ！Sora、きみは見ていただろう？'],
        ],
        say(['pardon'], 'Pardon? I was looking at Daisy.', 'はい？わたしはDaisyを見ていました。', 'Haha! That’s a very polite answer!', 'ははっ！とても礼ぎ正しい答えだね！', 'どちらの味方もしない。うまくにげたな。', { hill: 1, 'hill-olsen': 1 }),
        say(['thats-right'], 'That’s right, Mr. Olsen. He moved twice.', 'そのとおりです、オルセンさん。2回動かしました。', 'Oh, you have good eyes! All right, I’ll move it back.', 'おや、よい目をしているね！分かった、もどすよ。', '正直な子だ。これは、ずるはできないな。', { hill: 1, olsen: 1 }),
        say(['just-a-moment'], 'Just a moment, please. I’ll ask the judge. Daisy!', '少々お待ちください。審判に聞いてみます。Daisy！', 'Daisy will say I’m right! ... Oh no, she went to Olsen!', 'Daisyなら、わたしが正しいと言うさ！…おや、オルセンのほうへ行ってしまった！', 'Daisyめ、クッキーにつられたな。だが、けんかはおしまいだ。', { 'hill-olsen': 2 }),
      ],
      [
        [
          ['scene', '', 'オルセンさんがコーヒーをいれに立つと、ヒルさんが声を小さくした。'],
          ['hill', 'We were in the same class sixty years ago. He was my first friend here.', '60年前、わたしたちは同じクラスだったんだ。この町で最初にできた友だちだよ。'],
        ],
        say(['what-a'], 'What a nice story! Did you ever tell him that?', 'なんてすてきなお話でしょう！それを本人に言ったことはありますか。', 'Of course not! He’d laugh at me for a week.', 'まさか！1週間は笑われるよ。', '言ったことはない。言うべきなのかもしれないな。', { 'hill-olsen': 2 }),
        say(['how-was'], 'How was school with him?', 'オルセンさんとの学校生活は、どうでしたか。', 'He was bad at math, but he never stopped smiling.', '算数は苦手だったが、いつもにこにこしていたよ。', 'あのころの教室が、目の前にうかんでくるよ。', { hill: 2 }),
        say(['i-see'], 'I see! So you’ve been fighting for sixty years!', 'なるほど！つまり、60年間けんかをしているんですね！', 'Haha! Yes! And I win every time!', 'ははっ！そうとも！毎回、わたしの勝ちだがね！', '60年か。数えたこともなかったよ。', { hill: 1, 'hill-olsen': 1 }),
      ],
      [
        [
          ['scene', '', 'オルセンさんが、湯気の立つカップを三つ運んできた。'],
          ['olsen', 'Sora, why don’t you play the next game?', 'Sora、次はきみもやってみないかい。'],
        ],
        say(['i-will-try'], 'I’ll try! Please teach me the rules first.', 'やってみます！先にルールを教えてください。', 'Gladly! And I’ll teach you the right ones, not Hill’s!', '喜んで！ヒルのルールではなく、正しいほうをね！', '教える相手ができた。来週の日曜日も、にぎやかになりそうだ。', { olsen: 2 }),
        say(['would-you-like-to'], 'Would you like to play as a team? You two against me!', 'チームでやりませんか。お二人対わたしで！', 'Hill and I, on the same team? That’s new. Let’s try it!', 'ヒルとわたしが同じチーム？それは初めてだ。やってみよう！', 'ヒルと組むのは、子どものとき以来だ。悪くないね。', { 'hill-olsen': 2 }),
        say(['sorry-i-cant'], 'I’m sorry, I can’t. I have to eat this cookie first!', 'ごめんなさい、できません。先にこのクッキーを食べないと！', 'Haha! No hurry! The cookies are free today.', 'ははっ！急がなくていいよ！今日のクッキーはごちそうするからね。', 'この子がいると、店が明るくなる。', { olsen: 1 }),
      ],
    ],
    end: 'その日のチェスは、日がくれるまで続いた。',
  }),
  side({
    id: 'j-camp', stay: 'first', title: '星の下のキャンプ', place: 'park', who: 'noah',
    after: ['j3-evening', 'j3-museum', 'j3-clock'], needs: { noah: 6 },
    call: '約束のキャンプの日。湖のそばにテントをはり終えると、空に星が出てきた。',
    steps: [
      [
        [['noah', 'It’s so dark here... Are you scared, Sora?', 'ここ、まっ暗だね…。Sora、こわい？']],
        say(['how-about-you'], 'A little. How about you?', '少しね。Noahは？', 'Me? No! ... Well, a little, too.', 'ぼく？こわくないよ！…うーん、ぼくも少し。', 'Soraもこわいんだ。じゃあ、ぼくだけじゃない。', { noah: 2 }),
        say(['what-a'], 'No. Look up! What a beautiful sky!', 'ううん。上を見て！なんてきれいな空！', 'Wow... I can’t count them all!', 'わあ…全部は数えられないよ！', '暗いから、星が見えるんだ。夜も悪くないな。', { noah: 1 }),
        say(['may-i'], 'May I sleep next to your robot tonight? Then I’ll be fine!', '今夜は、Noahのロボットのとなりでねてもいい？それなら平気！', 'OK, but he talks in his sleep!', 'いいよ。でも、ねごとを言うよ！', 'ロボットがたよりにされてる。ぼくもしっかりしなきゃ。', { noah: 2 }),
      ],
      [
        [
          ['scene', '', 'カーターさんが、たき火にまきを足した。'],
          ['noah', 'Dad, did you go camping when you were little?', 'お父さんも、小さいときキャンプに行った？'],
          ['tom', 'Yes, with my dad. I was so scared that I held his hand until morning.', 'ああ、父さんとね。こわくて、朝まで手をにぎっていたよ。'],
        ],
        say(['i-see'], 'I see! So that’s why you’re so kind to Noah.', 'なるほど！だから、Noahにそんなにやさしいんですね。', 'Maybe so. My dad is still my hero.', 'そうかもしれないな。父さんは、今でもわたしのヒーローだよ。', '父の手のぬくもりを、久しぶりに思い出したよ。', { tom: 2 }),
        say(['would-you-like'], 'Noah, would you like your dad’s hand tonight?', 'Noah、今夜はお父さんの手をかりる？', 'It’s right here, Noah. You can hold it anytime.', 'ここにあるよ、Noah。いつでもにぎっていいからね。', 'もう大きいと思っていたが、まだ小さな手だ。', { 'tom-noah': 2 }),
        say(['how-was'], 'Until morning? How was your dad’s arm the next day?', '朝まで？次の日、お父さんのうではどうでしたか。', 'Haha! He couldn’t hold his coffee cup!', 'ははっ！コーヒーのカップも持てなかったよ！', '父も、この話をしてよく笑っていたな。', { tom: 1, 'tom-noah': 1 }),
      ],
      [
        [['noah', 'Let’s come here again next year! You, too, Sora!', '来年もまた来ようよ！Soraもだよ！']],
        say(['id-love-to'], 'I’d love to! I’ll come back from Japan for this.', 'ぜひ来たい！このために、日本からもどってくるよ。', 'Then this will be your place! Don’t forget!', 'じゃあ、ここはSoraの場所だよ！忘れないでね！', '来年も、いっしょに来られる。日記に書いておこう。', { noah: 2 }),
        say(['thank-you-for'], 'Thank you for saying that. I’ll never forget this night.', 'そう言ってくれてありがとう。今夜のことは、ずっと忘れないよ。', 'I won’t forget it, either, not even when I’m old!', 'ぼくも忘れない。おじいさんになってもね！', 'ちょっとさびしい。でも、今日のことは、ぼくの宝物だ。', { noah: 2 }),
        say(['shall-i'], 'Shall I bring some Japanese ghosts next time?', '次は、日本のおばけを連れてこようか。', 'No! No ghosts! Dad, give me your hand!', 'やだ！おばけはだめ！お父さん、手をかして！', 'せっかくこわくなくなったのに！でも、笑っちゃった。', { noah: 1, 'tom-noah': 1 }),
      ],
    ],
    end: '三人で横になって、ねむくなるまで星を数えた。',
  }),
  side({
    id: 'j-album', stay: 'first', title: 'ホストマザーのアルバム', place: 'home', who: 'helen',
    after: ['j1-store', 'j1-party', 'j2-late', 'j2-movie', 'j3-clothes'], needs: { helen: 5 },
    call: '雨の日曜日。居間で、ホストマザーが古いアルバムを開いていた。',
    steps: [
      [
        [['helen', 'This is me in France. I was seventeen, and I didn’t speak any French.', 'これはフランスにいたころの私よ。17歳で、フランス語はまったく話せなかったの。']],
        say(['how-was'], 'How was your life there?', 'そこでの暮らしは、どうでしたか。', 'It was hard at first. I ate the same sandwich for a month!', '最初は大変だったわ。1か月、同じサンドイッチを食べていたの！', 'あのころの話をするのは、何年ぶりかしら。', { helen: 2 }),
        say(['me-too'], 'Me, too! I was just like you when I came here.', '私もです！ここへ来たときは、まったく同じでした。', 'I know. That’s why I wanted you to stay with us.', '分かっているわ。だから、うちに来てほしかったのよ。', 'この子を家にむかえた理由を、やっと話せたわ。', { helen: 2 }),
        say(['looks-good-on'], 'I love your hat! It looks good on you.', 'すてきなぼうしですね！よく似合っています。', 'Haha! My friends called me “the mushroom”!', 'ふふっ！友だちには「きのこ」ってよばれていたのよ！', 'あのぼうし、どこへしまったかしら。', { helen: 1 }),
      ],
      [
        [['helen', 'One day, I cried in a bakery because I couldn’t say “bread.”', 'ある日、「パン」が言えなくて、パン屋さんで泣いてしまったの。']],
        say(['what-happened'], 'Oh no! What happened then?', 'まあ！それからどうなったんですか。', 'The old baker came out and taught me ten words. He was so kind.', 'おじいさんの店主が出てきて、言葉を十個教えてくれたの。とても親切だったわ。', '続きを聞いてくれるのがうれしいわ。', { helen: 1 }),
        say(['forgot'], 'I forgot to say “please” to Mr. Olsen once. He just smiled.', 'オルセンさんに、一度「お願いします」を言い忘れたんです。にっこりしてくれました。', 'Kind people help us learn. We’re both lucky.', '親切な人たちが、私たちを育ててくれるのね。二人とも運がいいわ。', 'この子も、町の人に見守られているのね。', { helen: 2 }),
        say(['how-do-you-say'], 'How do you say “bread” in French? You know it now, right?', '「パン」はフランス語で何と言うんですか。もう分かりますよね？', '“Pain”! I’ll never forget that word!', '“Pain” よ！あの言葉は、絶対に忘れないわ！', '今なら笑って言えるわ。あの日の私に聞かせてあげたい。', { helen: 1 }),
      ],
      [
        [['helen', 'Your mother must think about you every day. What did you tell her about us?', 'お母さんは、毎日あなたのことを考えているでしょうね。うちのことを、何て話したの？']],
        say(['good-time'], 'I said, “I have a good time here every day. Don’t worry!”', '「ここで毎日楽しくすごしているよ。心配しないで！」って言いました。', 'Oh, Sora... Please give me a minute.', 'まあ、Sora…少しだけ待ってね。', 'なみだが出てしまったわ。お母さんにも、会ってみたい。', { helen: 2 }),
        say(['say-hello', 'shall-we'], 'She says hello to you. Shall we call her now?', '母が、よろしくと言っていました。今、電話しましょうか。', 'Now? Oh, my hair! ... All right, let’s do it!', '今？まあ、このかみじゃ！…いいわ、かけましょう！', 'ずっと話してみたかったの。どきどきするわね。', { helen: 2 }),
        say(['how-much'], 'I told her about your cookies. She asked, “How much are they?”', 'クッキーの話をしたら、「おいくら？」と聞かれました。', 'Haha! For her, they’re free! Let’s send her a box.', 'ふふっ！お母さんなら、ただよ！一箱送りましょう。', '家族が、海の向こうまで広がっていくみたい。', { helen: 1 }),
      ],
    ],
    end: '窓の外の雨は、いつのまにかやんでいた。',
  }),
  side({
    id: 'j-tea', stay: 'first', title: '先生たちの日本語教室', place: 'staffroom', who: 'bell',
    after: ['j3-clock', 'j4-meeting', 'j4-staffroom', 'j4-mail'], needs: { 'reed-bell': 2 },
    call: '職員室へプリントを届けに行くと、リード先生とベル先生が、日本語の本を広げていた。',
    steps: [
      [
        [['bell', 'Good timing, Sora! I say “hashi” means “bridge,” but Ms. Reed says “chopsticks”!', 'いいところに来たね、Sora！わたしは「はし」は橋のことだと言うんだが、リード先生は「おはし」だと言うんだ！']],
        say(['i-agree-with'], 'I agree with both of you. It has two meanings.', 'お二人に賛成です。意味が二つあるんです。', 'Two meanings? Then we’re both right!', '意味が二つ？それなら、二人とも正しいんだね！', '二人とも正しいとは。きげんよくお茶が飲めるな。', { 'reed-bell': 2 }),
        say(['in-my-opinion'], 'In my opinion, you need both. You eat with one and walk on the other!', 'わたしの考えでは、両方必要です。片方で食べて、もう片方の上を歩くんです！', 'Haha! I’ll never forget that!', 'ははっ！それは忘れないよ！', 'うまい教え方だ。授業で使わせてもらおう。', { bell: 2 }),
        say(['im-not-sure'], 'I’m not sure, but maybe you’re both hungry!', 'よく分かりませんが、お二人ともおなかがすいているのでは！', 'You’re right! Ms. Reed, where are the cookies?', 'そのとおりだ！リード先生、クッキーはどこですか。', 'そう言われると、おなかがすいてきた。', { bell: 1 }),
      ],
      [
        [
          ['scene', '', 'ベル先生が、奥へお茶をいれに行った。'],
          ['reed', 'He practices every night, you know. He even talks to the coffee machine in Japanese.', '毎ばん練習しているそうですよ。コーヒーの機械にまで、日本語で話しかけるんです。'],
        ],
        say(['what-think-of'], 'What do you think of his Japanese?', 'ベル先生の日本語を、どう思いますか。', 'It’s funny, but it gets better every day. I enjoy our lessons.', 'おもしろいけれど、毎日上手になっています。教えるのが楽しいですよ。', '楽しそうに学ぶ人を見ると、こちらまで元気になるの。', { 'reed-bell': 2 }),
        say(['thank-you-for'], 'He has a good teacher. Thank you for teaching me, too.', '先生がいいからですね。わたしにも教えてくださって、ありがとうございます。', 'Oh, Sora. That’s very sweet of you.', 'まあ、Sora。うれしいことを言ってくれますね。', '不意打ちだわ。今日はいい日ね。', { reed: 2 }),
        say(['would-you-like-me-to'], 'Would you like me to give him a test?', 'わたしがテストをしましょうか。', 'Yes! A very difficult one, please!', 'ええ！とても難しいのをお願いします！', 'いたずらの相談みたいで、わくわくするわ。', { reed: 1, 'reed-bell': 1 }),
      ],
      [
        [
          ['scene', '', 'ベル先生が、カップを三つ運んできた。'],
          ['bell', '“Dozo”! Did I say it right?', '「どうぞ」！これで合っているかな。'],
        ],
        say(['here-you-are'], 'Perfect! In English, we say, “Here you are.”', '完ぺきです！英語では “Here you are.” と言うんですよ。', 'Haha! Now you’re teaching me English!', 'ははっ！今度は英語を教えてくれるのか！', '先生が生徒で、生徒が先生だ。学校とは、いい所だな。', { bell: 2 }),
        say(['nice-try'], 'Nice try! Say it a little more slowly.', 'おしいです！もう少しゆっくり言ってみてください。', 'Do... o... zo! I feel like a singer!', 'ど…う…ぞ！歌手になった気分だよ！', 'まちがいを、笑って直してくれる。こわくないものだな。', { bell: 1 }),
        say(['looking-forward-to'], 'I’m looking forward to your first speech in Japanese!', '先生の、日本語での初めてのスピーチを楽しみにしています！', 'A speech? Ms. Reed, please help me!', 'スピーチ？リード先生、助けてください！', 'また一つ、宿題がふえてしまった。がんばるとするか。', { 'reed-bell': 2 }),
      ],
    ],
    end: '職員室に、三人の笑い声がひびいた。',
  }),
  side({
    id: 's-stage', stay: 'second', title: '本番の夜', place: 'hall', who: 'emma',
    after: ['s1-return', 's1-bench', 's1-chat', 's4-news', 's4-grace'], needs: { 'emma-leo': 4 },
    call: '学校の劇の本番の夜。始まる10分前、舞台のそでで、衣装を着たEmmaがふるえていた。',
    steps: [
      [
        [['emma', 'My mind is blank! What’s my first line?', '頭がまっ白！わたしの最初のせりふ、何だっけ？']],
        say(['calm-down'], 'Calm down. Take a deep breath with me.', '落ち着いて。いっしょに深呼吸しよう。', 'OK... one, two... Oh, I remember it now!', 'うん…1、2…。あ、思い出した！', 'Soraの声を聞いたら、言葉がもどってきた。', { emma: 2 }),
        say(['fingers-crossed'], 'You know it. I’ll keep my fingers crossed in the front row.', '分かっているはずだよ。いちばん前の席で、うまくいくように祈ってるね。', 'Then I’ll look for your face first.', 'じゃあ、最初にSoraの顔をさがすね。', '客席に味方がいる。それだけで、息ができる。', { emma: 2 }),
        say(['youre-kidding-me'], 'You’re kidding me! Even Leo knows your lines now!', 'うそでしょう！今じゃLeoだって、せりふを覚えてるのに！', 'Haha! That’s true! He’s better than me!', 'あははっ！本当だね！わたしより上手だもん！', 'Leoのまじめな顔を思い出したら、落ち着いてきた。', { 'emma-leo': 2 }),
      ],
      [
        [
          ['scene', '', 'カーテンのすきまから、花束をかかえたLeoが顔を出した。'],
          ['leo', 'I brought these for Emma, but I can’t stop... Achoo!', 'Emmaに持ってきたんだけど、止まらなくて…はっくしょん！'],
        ],
        say(['do-you-mind-if'], 'Do you mind if I hold them? You talk to Emma.', '花を持っててもいい？Leoは、Emmaと話して。', 'Thanks, Sora. ... Emma, you look great. Really.', 'ありがとう、Sora。…Emma、すごくいいよ。本当に。', '言えた。Soraが花を持ってくれたおかげだ。', { 'emma-leo': 2 }),
        say(['for-real'], 'For real? You carried them all the way here?', '本当に？ここまでずっとかかえてきたの？', 'Sure! It’s her big night. Achoo!', 'もちろん！Emmaの大事な夜だからね。はっくしょん！', '鼻はつらいけど、持ってきてよかった。', { leo: 1, 'emma-leo': 1 }),
        say(['no-worries'], 'No worries! If she forgets her lines, just say, “Achoo!”', '大丈夫！Emmaがせりふを忘れたら、「はっくしょん！」って言えばいいよ。', 'Haha! OK! That’s my role tonight!', 'ははっ！よし！それが今夜のぼくの役だ！', '役目ができた。Emmaも笑ってる。よし。', { leo: 1, 'emma-leo': 1 }),
      ],
      [
        [
          ['scene', '', '始まりのベルが鳴った。'],
          ['emma', 'It’s time! Say something to me, Sora!', '時間だ！Sora、何か言って！'],
        ],
        say(['hard-on-yourself'], 'Don’t be so hard on yourself. Just be you, Emma.', 'そんなに自分に厳しくしないで。いつものEmmaでいて。', 'Just be me. OK! Here I go!', 'いつものわたし。うん！行ってくるね！', 'わたしのままでいい。もう、こわくない。', { emma: 2 }),
        say(['cant-help-ing'], 'I can’t help smiling. I’m so proud of you.', '笑顔になっちゃうよ。Emmaのことが、すごくほこらしいんだ。', 'Don’t make me cry now! ... Thank you, Sora.', '今、泣かせないでよ！…ありがとう、Sora。', 'なみだをこらえるのが、いちばん大変かも。', { emma: 2 }),
        say(['grab-a-bite'], 'Go and have fun! Then let’s grab a bite, all of us!', '楽しんできて！終わったら、みんなで何か食べよう！', 'Burgers for everyone! See you after the show!', 'みんなでハンバーガーね！終わったら会おう！', '終わったあとの楽しみができた。さあ、行こう！', { emma: 1, 'emma-leo': 1 }),
      ],
    ],
    end: '幕が上がった。Emmaの声は、いちばん後ろの席まで届いた。',
  }),
  side({
    id: 's-notebook', stay: 'second', title: '20年前のノート', place: 'university', who: 'moore',
    after: ['s1-professor', 's1-physics', 's5-lecture'], needs: { 'moore-bell': 3 },
    call: 'ムーア教授の部屋で、ベル先生といっしょにお茶をいただいた。教授が、本だなから古いノートを出した。',
    steps: [
      [
        [['moore', 'This is Mr. Bell’s old notebook. I’ve kept it for twenty years.', 'これはベルさんの古いノートです。20年間、取っておいたんですよ。']],
        say(['would-it-be-all-right'], 'Would it be all right if I looked inside?', '中を見てもよろしいでしょうか。', 'By all means. His ideas were always interesting.', 'ぜひどうぞ。この人の考えは、いつもおもしろかったんですよ。', 'まじめな子ね。本人の顔が、もう赤いわ。', { moore: 2 }),
        say(['i-was-wondering-if'], 'I was wondering if you could tell me about him as a student.', '学生だったころのベル先生のことを、教えていただけないでしょうか。', 'He asked a hundred questions and answered none!', '質問は百回、答えはゼロ回でしたよ！', 'あのころの彼が、目の前にいるみたい。', { 'moore-bell': 2 }),
        say(['correct-me-if'], 'Correct me if I’m wrong, but is this a drawing of a cat?', 'まちがっていたらすみませんが、これはねこの絵ですか。', 'Haha! Yes! He drew one on every page!', 'ふふっ！ええ！どのページにもかいてあるんです！', 'そう、このねこよ。何度も笑わされたわ。', { moore: 1, 'moore-bell': 1 }),
      ],
      [
        [['bell', 'Please don’t read it, Sora! My grades were terrible!', '読まないでくれ、Sora！成績はひどかったんだ！']],
        say(['that-makes-sense'], 'That makes sense. That’s why you never give up on your students.', 'なるほど。だから、生徒のことを決してあきらめないんですね。', 'Well... yes. I know how they feel.', 'まあ…そうだね。気持ちが分かるんだ。', '見ぬかれていたか。苦手だった日々も、むだではなかったな。', { bell: 2 }),
        say(['not-necessarily'], 'Not necessarily. Look, there’s a star on this page!', 'そうとも限りませんよ。見てください、このページには星があります！', 'A star? ... I never noticed that one.', '星が？…これは気づかなかったな。', '20年たって気づくとは。教授は、見ていてくれたんだ。', { 'moore-bell': 2 }),
        say(['are-you-with-me'], 'Let me explain this page to you, Mr. Bell. Are you with me?', 'このページを説明しましょう、ベル先生。ついてきていますか。', 'Haha! I’m afraid you’ve lost me, Professor Sora!', 'ははっ！分からなくなってしまいました、Sora教授！', 'いつもの役目が、さかさまだ。', { bell: 1 }),
      ],
      [
        [['moore', 'I’d love to see you two teach a class together someday.', 'いつか、あなたたち二人の授業を見てみたいものです。']],
        say(['id-appreciate-it-if'], 'I’d appreciate it if you could sit in the front row.', 'いちばん前の席に座っていただけるとありがたいです。', 'I will. I’ll bring a notebook, and I’ll draw cats in it.', 'そうしましょう。ノートを持っていって、ねこの絵をかきますよ。', '教え子と、その教え子。こんなにうれしい教室はないわ。', { moore: 2 }),
        say(['certainly'], 'Certainly! But Mr. Bell has to speak more slowly.', 'かしこまりました！でも、ベル先生には、もっとゆっくり話してもらわないと。', 'I’ve told him that for twenty years!', 'それは、20年前から言っているんですよ！', 'ほら、やっぱりそうでしょう。みんな同じことを思うのね。', { moore: 1, 'moore-bell': 1 }),
        say(['piece-of-cake'], 'It’ll be a piece of cake... if there’s real cake!', 'お安いご用です…本物のケーキがあれば！', 'Then I’ll bake a chocolate cake for both of you!', 'それなら、お二人にチョコレートケーキを焼きましょう！', '何年ぶりに焼こうかしら。うでが鳴るわ。', { moore: 2 }),
      ],
    ],
    end: '帰り道、ベル先生は、古いノートを大事そうにかかえていた。',
  }),
  side({
    id: 's-pizza', stay: 'second', title: '約束のピザの夜', place: 'restaurant', who: 'ben',
    after: ['s3-lastday', 's4-debate'], needs: { 'ben-grant': 3 },
    call: '約束の金曜日。ピザの店に入ると、グラントさんとBenが、メニューを見ながら言い合っていた。',
    steps: [
      [
        [['ben', 'Mr. Grant wants pineapple on the pizza! Help me, Sora!', 'グラントさんが、ピザにパイナップルをのせたいって言うんだ！助けてよ、Sora！']],
        say(['i-see-your-point-but'], 'I see your point, but let’s try it once.', '言いたいことは分かりますが、一度ためしてみましょう。', 'Once? All right. But only on his half!', '一度だけ？分かったよ。でも、グラントさんの半分だけだよ！', '仕事の話より、むきになってしまった。', { 'ben-grant': 2 }),
        say(['works-for-me'], 'Half and half? That works for me.', '半分ずつはどうですか。わたしはそれで大丈夫です。', 'Perfect. You should run the company, Sora!', '完ぺきだね。会社を任せたいくらいだよ、Sora！', 'まとめるのがうまいなあ。さすが、うちのチームだ。', { ben: 2 }),
        say(['wont-happen-again'], 'Say, “It won’t happen again,” Mr. Grant!', '「二度とないようにします」と言ってください、グラントさん！', 'Haha! Look, he’s laughing! I’ve never seen that at work!', 'ははっ！見て、笑ってるよ！会社では見たことがないな！', '社長って、こんな顔で笑うんだ。', { 'ben-grant': 2 }),
      ],
      [
        [['grant', 'Ben will train all our new people from next month. He earned it.', '来月から、新しい人の研修は全部Benに任せます。実力ですよ。']],
        say(['cant-thank-enough'], 'He’s a great teacher. I can’t thank him enough.', 'とてもよい先生です。お礼の言いようもありません。', 'I know. He still talks about your first day.', '分かりますよ。今でも、きみの初日の話をしていますから。', 'Benも、教えながら育っていたんだな。', { ben: 1, 'ben-grant': 1 }),
        say(['in-person'], 'That’s wonderful! Did you tell him in person?', 'すばらしいです！本人に直接伝えましたか。', 'I did, this morning! He dropped his coffee.', '今朝、伝えましたよ！コーヒーを落としていました。', '伝えると、人はあんなにいい顔をするのか。', { 'ben-grant': 2 }),
        say(['in-charge-of'], 'Then who is in charge of the donuts?', 'では、ドーナツの担当はだれですか。', 'I am! That’s the most important job.', 'わたしです！いちばん大切な仕事ですよ。', '冗談に、まじめに答えてしまった。楽しい夜だ。', { grant: 2 }),
      ],
      [
        [['ben', 'Come back and work with us someday, Sora. I mean it.', 'いつか、またいっしょに働こうよ、Sora。本気だよ。']],
        say(['check-my-schedule'], 'Let me check my schedule... I’m free in four years!', '予定を確認しますね…4年後なら空いています！', 'Four years? I’ll write it on the calendar!', '4年後だね？カレンダーに書いておくよ！', '本気にするよ。机は、空けておくからね。', { ben: 2 }),
        say(['i-appreciate-it'], 'I really appreciate it, Ben. This team feels like family.', '本当にありがとうございます、Benさん。このチームは、家族みたいです。', 'It does. Even with pineapple.', 'そうだね。パイナップルがのっていてもね。', 'いつのまにか、ぼくにとってもそうなっていた。', { ben: 1, 'ben-grant': 1 }),
        say(['put-through', 'hold-the-line'], 'I’ll put you through to the future me. Please hold the line!', '未来のわたしにおつなぎします。切らずにお待ちください！', 'Haha! OK, I’ll wait. The line is never busy for you!', 'ははっ！うん、待ってるよ。きみからの電話なら、いつでも出るからね！', '最初の日から、もうこんなにたったのか。', { ben: 2 }),
      ],
    ],
    end: '帰るころには、パイナップルのピザは、ほとんどBenが食べていた。',
  }),
  side({
    id: 's-plan', stay: 'second', title: 'Noahのひみつの計画', place: 'home', who: 'noah',
    after: ['s1-physics', 's2-luggage', 's4-news', 's4-persuade', 's4-dayout'], needs: { noah: 3 },
    call: '夜、部屋のドアが小さくノックされた。開けると、Noahが貯金箱をかかえて立っていた。',
    steps: [
      [
        [['noah', 'I have a secret plan. I want to visit you in Japan!', 'ひみつの計画があるんだ。日本にいるSoraに会いに行きたい！']],
        say(['count-me-in'], 'Count me in! What’s the first step?', 'わたしも仲間に入れて！まず何をするの？', 'Money! I have forty-two dollars.', 'お金だよ！42ドルたまったんだ。', '笑わないで聞いてくれた。最初に話してよかった。', { noah: 2 }),
        say(['youre-kidding-me'], 'You’re kidding me! I’m so happy!', 'うそでしょう！すごくうれしい！', 'I’m not kidding! Look, I made a map!', '本気だよ！見て、地図を作ったんだ！', 'Soraが喜んでくれた。もっとがんばれるぞ。', { noah: 2 }),
        say(['purpose-of-visit'], 'What’s the purpose of your visit, sir?', 'お客さま、訪問の目的は何ですか。', 'Sushi! ... And you, of course!', 'おすし！…もちろん、Soraもだよ！', '空港の人のまねだ！ぼくも本当に、あの列にならぶんだ。', { noah: 1 }),
      ],
      [
        [['noah', 'But Mom will say no. She thinks I’m still a little kid.', 'でも、お母さんはだめって言うよ。まだ小さい子だと思ってるんだ。']],
        say(['have-my-word'], 'Promise to call her every day. Say, “You have my word.”', '毎日電話するって約束しようよ。「約束します」って言うの。', 'OK. And I’ll really do it, too.', '分かった。ちゃんと電話もするよ。', '子どもあつかいしないで、考えてくれてる。', { noah: 1, 'helen-noah': 1 }),
        say(['understand-your-concern'], 'Try this: “I understand your concern, but I’m ready.”', 'こう言ってみて。「心配は分かるけど、準備はできてるよ」。', 'Wow, that sounds so grown-up! I’ll write it down.', 'わあ、大人みたい！書いておこう。', 'この言い方なら、お母さんも聞いてくれるかも。', { 'helen-noah': 2 }),
        say(['piece-of-cake'], 'Cook dinner for her first. Then it’ll be a piece of cake!', '先に夕食を作ってあげて。そうすれば、かんたんだよ！', 'Haha! Then I’ll make a cake, too!', 'あははっ！じゃあ、ケーキも作るよ！', 'おいしい作戦だ！これなら、できそう。', { noah: 1, 'helen-noah': 1 }),
      ],
      [
        [['noah', 'I’ve never been on a plane alone. What if I get lost in Japan?', '一人で飛行機に乗ったことがないんだ。日本で迷子になったらどうしよう？']],
        say(['count-on-me'], 'You can count on me. I’ll be at the gate with your name on a paper.', 'わたしにまかせて。Noahの名前を書いた紙を持って、ゲートで待ってるよ。', 'Just like Mom did for you!', 'お母さんが、Soraにしたみたいにだね！', '今度は、Soraがぼくをむかえてくれるんだ。', { noah: 2 }),
        say(['no-worries'], 'No worries. I was scared, too, and look at me now!', '大丈夫。わたしもこわかったけど、今はほら、このとおり！', 'You were scared? You always look so brave!', 'Soraもこわかったの？いつも勇かんなのに！', 'Soraも同じだったんだ。ぼくにもできるかもしれない。', { noah: 2 }),
        say(['im-starving'], 'Just say “onaka ga suita.” It means “I’m starving!” Someone will feed you!', '「おなかがすいた」って言えばいいよ。“I’m starving!” という意味。だれかが食べさせてくれるから！', 'Haha! That’s the only Japanese I need!', 'あははっ！ぼくに必要な日本語は、それだけだね！', 'これさえ言えれば、どこへ行っても大丈夫な気がする！', { noah: 1 }),
      ],
    ],
    end: '次の朝、台所から、パンケーキのにおいと、Noahの大きな声が聞こえてきた。',
  }),
  side({
    id: 's-run', stay: 'second', title: '朝のグラウンド', place: 'field', who: 'leo',
    after: ['s1-friends', 's4-news', 's4-grace', 's4-dayout', 's4-field'], needs: { leo: 7 },
    call: '朝早いグラウンド。もう一度の選手選考が近づいて、Leoが一人で走っていた。',
    steps: [
      [
        [['leo', 'I couldn’t sleep last night. What if I fail again?', 'ゆうべ、ねむれなかったんだ。また落ちたらどうしよう？']],
        say(['not-the-end-of-the-world'], 'Then you’ll try again. It’s not the end of the world.', 'そうしたら、また受ければいいよ。この世の終わりじゃないんだから。', 'Yeah. I failed once, and I’m still running.', 'そうだね。一度落ちたけど、まだ走ってるしね。', 'そうだ。落ちても、朝はちゃんと来たんだ。', { leo: 2 }),
        say(['same-here'], 'Same here. I’m nervous for you, too!', 'わたしも。Leoのことで、どきどきしてるよ！', 'You, too? Haha! Now I feel a little better.', 'Soraも？ははっ！ちょっと楽になったよ。', '自分のことみたいに、心配してくれてる。', { leo: 2 }),
        say(['grab-a-bite'], 'You’re just hungry! Let’s grab a bite after this.', 'おなかがすいてるだけだよ！終わったら、何か食べに行こう。', 'Haha! Maybe you’re right! Pancakes, please!', 'ははっ！そうかも！パンケーキがいいな！', '何を心配していたのか、忘れそうだ。', { leo: 1 }),
      ],
      [
        [
          ['scene', '', 'Leoがベンチに座って、古いサッカーシューズのひもを結び直した。'],
          ['leo', 'My grandpa bought me these shoes. He came to all my games.', 'このシューズは、じいちゃんが買ってくれたんだ。試合は全部、見に来てくれたよ。'],
        ],
        say(['no-wonder'], 'No wonder you take such good care of them.', 'どうりで、そんなに大事にしているわけだね。', 'I clean them every night. I even talk to them.', '毎ばん、みがいてるんだ。話しかけたりもする。', '気づいてくれたのは、Soraが初めてだ。', { leo: 2 }),
        say(['must-be-annoying'], 'That must be a great memory. I’d love to meet him.', 'きっと、すてきな思い出だね。会ってみたいな。', 'You’d like him. He laughs louder than me!', '気が合うと思うよ。ぼくより大きな声で笑うんだ！', 'じいちゃんに、いい知らせを聞かせたい。', { leo: 2 }),
        say(['cant-help-ing'], 'I can’t help smelling them from here, Leo!', 'ここまでにおってくるんだけど、Leo！', 'Haha! Hey! That’s the smell of hard work!', 'ははっ！おい！これは努力のにおいだよ！', 'しんみりしてたのに、大笑いだ。', { leo: 1 }),
      ],
      [
        [['leo', 'OK, ten more laps. Say something, Sora!', 'よし、あと10周。何か言ってよ、Sora！']],
        say(['hang-in-there'], 'Hang in there! Emma and Grace are making a sign for you!', 'がんばって！EmmaとGraceが、応援の紙を作ってるよ！', 'For me? ... Then I have to run fast!', 'ぼくのために？…それなら、速く走らなきゃ！', 'みんなが見ていてくれる。足が軽くなった。', { 'emma-leo': 1, 'leo-grace': 1 }),
        say(['might-as-well'], 'I’m up anyway, so I might as well run with you!', 'どうせ起きてるし、いっしょに走ろうかな！', 'Great! Try to keep up, Sora!', 'いいね！ついてきてよ、Sora！', 'となりで走ってくれるのか。負けられないな。', { leo: 2 }),
        say(['way-to-go'], 'Way to go, Leo! ... I’m just practicing for the big day!', 'やったね、Leo！…これは本番の日のための練習！', 'Haha! Keep practicing! I want to hear it again!', 'ははっ！練習を続けて！また聞かせてもらうから！', '本番の日に、本当に聞かせてもらうからな。', { leo: 2 }),
      ],
    ],
    end: '1週間後、Leoから届いたメッセージは、たった一言だった。「受かった！」',
  }),
  side({
    id: 's-grandson', stay: 'second', title: 'ベンチの新しい友だち', place: 'park', who: 'hill',
    after: ['s1-return', 's1-friends', 's1-bench', 's1-stranger', 's4-grace', 's4-dayout'], needs: { hill: 3 },
    call: 'あたたかい日の公園。ヒルさんのベンチの前に、小さなベビーカーがとまっていた。',
    steps: [
      [
        [['hill', 'Sora! This is Jack, my grandson. He came all the way from Canada!', 'Sora！孫のJackだよ。はるばるカナダから来たんだ！']],
        say(['what-brings-you'], 'Hello, Jack! What brings you here?', 'こんにちは、Jack！どうしてここへ来たの？', 'He came to see Daisy! Look, he’s smiling at her.', 'Daisyに会いに来たのさ！ほら、笑いかけているよ。', '小さな子にも、ちゃんとあいさつしてくれる。', { hill: 2 }),
        say(['nice-weather'], 'Lovely weather for his first visit, isn’t it?', '初めて来た日に、いいお天気ですね。', 'It is! The whole town is smiling today.', 'そうだね！今日は町じゅうが笑っているよ。', 'この日を、ずっと待っていたんだ。天気まで味方してくれた。', { hill: 1 }),
        say(['by-any-chance'], 'He has your smile! Is he your twin, by any chance?', '笑った顔がそっくり！ひょっとして、ふたごですか。', 'Haha! Yes, my twin, eighty years younger!', 'ははっ！そうとも、80歳年下のふたごだ！', '似ていると言われるのが、こんなにうれしいとは。', { hill: 2 }),
      ],
      [
        [['hill', 'He goes home tomorrow. This week was too short.', 'この子は、明日帰るんだ。1週間は短すぎたよ。']],
        say(['must-be-annoying'], 'That must be hard. I’ll come and see you tomorrow.', 'それはつらいですね。明日、会いに来ます。', 'Then tomorrow won’t be so quiet. Thank you, Sora.', 'それなら、明日もそんなに静かではないね。ありがとう、Sora。', 'さびしくなる日のことを、先に考えてくれたんだな。', { hill: 2 }),
        say(['do-you-mind-if'], 'Do you mind if I take a picture of you two?', 'お二人の写真をとってもかまいませんか。', 'Please do! I’ll put it next to my wife’s picture.', 'ぜひたのむよ！妻の写真のとなりにかざろう。', '妻にも、この笑顔を見せてやりたいよ。', { hill: 2 }),
        say(['what-do-you-say-to'], 'What do you say to hiding his passport?', 'この子のパスポートをかくすのは、どうでしょう？', 'Haha! My daughter would be so angry!', 'ははっ！むすめに、ひどくおこられるよ！', '同じことを、わたしも考えていたとは言えないな。', { hill: 1 }),
      ],
      [
        [
          ['scene', '', 'Jackが、Daisyのしっぽをつかんで笑った。'],
          ['hill', 'You and I were strangers on this bench three years ago, Sora.', '3年前、このベンチで、きみとわたしは知らない者どうしだったね、Sora。'],
        ],
        say(['nice-talking-to-you'], 'It was nice talking to you that day. It still is.', 'あの日、お話しできてよかったです。今もそう思います。', 'It’s the best thing about this bench.', 'それが、このベンチのいちばんいいところさ。', 'あの日、声をかけてよかった。', { hill: 2 }),
        say(['same-here'], 'Same here! You were a stranger to me, too. Now you’re my oldest friend!', 'わたしもです！わたしにとっても、知らない人でした。今は、いちばん年上の友だちです！', 'Haha! And you’re my youngest one!', 'ははっ！きみは、いちばん若い友だちだよ！', '年のはなれた友だちが、人生にはいるものだ。', { hill: 2 }),
        say(['i-must-be-going'], 'Oh, I must be going... No, five more minutes with Jack!', 'あ、もう行かないと…。いえ、あと5分だけJackと！', 'Stay as long as you like! He wants to play with you.', '好きなだけいておくれ！この子も、きみと遊びたがっているよ。', 'うちの孫も、すっかり好かれたものだ。', { hill: 1 }),
      ],
    ],
    end: 'ベンチの前で、三人と一ぴきの写真をとった。',
  }),
])

const byId = new Map(CONVERSATION_SIDES.map((item) => [item.id, item]))
export const conversationSide = (id) => byId.get(id) ?? null
